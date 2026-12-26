-- Optional, after 007. No automatic membership or new admin privileges.
begin;
create table ledger_private.towns (
 id uuid primary key default gen_random_uuid(),
 total int not null default 0,
 starters int check(starters between 2 and 10)
);
create table ledger_private.neighbors (
 uid uuid primary key references ledger_private.members(uid) on delete cascade,
 handle uuid not null unique default gen_random_uuid(),
 town uuid references ledger_private.towns(id), joined_at timestamptz,
 join_revision bigint, last_day date,
 code_hash text unique, until_at timestamptz,
 frame boolean not null default false,
 season int check(season between 0 and 3), sky int check(sky between 0 and 4)
);
create table ledger_private.pairs (
 sender uuid references ledger_private.neighbors(uid) on delete cascade,
 recipient uuid references ledger_private.neighbors(uid) on delete cascade,
 link_id uuid not null default gen_random_uuid(),
 accepted boolean not null default false,
 invite_by uuid, invite_town uuid references ledger_private.towns(id) on delete set null,
 check(sender<>recipient), primary key(sender,recipient)
);
create unique index one_pair on ledger_private.pairs(least(sender,recipient),greatest(sender,recipient));
create table ledger_private.blocks (
 blocker uuid references ledger_private.neighbors(uid) on delete cascade,
 target uuid references ledger_private.neighbors(uid) on delete cascade,
 primary key(blocker,target)
);
create table ledger_private.greetings (
 id uuid primary key default gen_random_uuid(),
 author uuid not null references ledger_private.neighbors(uid) on delete cascade,
 recipient uuid not null references ledger_private.neighbors(uid) on delete cascade,
 body text check(char_length(body) between 1 and 50),
 kind text not null check(kind in ('note','cheer','candy')),
 sent_at timestamptz not null default clock_timestamp(), sent_day date not null
);
create unique index one_greeting on ledger_private.greetings(author,recipient,kind,sent_day);
-- A hidden greeting still consumes the daily allowance across all recipients.
create unique index one_candy_per_day on ledger_private.greetings(author,sent_day) where kind='candy';
create index pair_notes on ledger_private.greetings(least(author,recipient),greatest(author,recipient),sent_at desc,id desc)
 where body is not null;
create index expired_greetings on ledger_private.greetings(sent_day) where body is null;
alter table ledger_private.towns enable row level security;
alter table ledger_private.neighbors enable row level security;
alter table ledger_private.pairs enable row level security;
alter table ledger_private.blocks enable row level security;
alter table ledger_private.greetings enable row level security;
revoke all on ledger_private.towns,ledger_private.neighbors,ledger_private.pairs,
 ledger_private.blocks,ledger_private.greetings from public,anon,authenticated,service_role,budget_auth_api;

-- Session-scoped interface. Inputs for earn and day are server-only.
create function ledger_private.social_action(p_digest bytea, op text, args jsonb, kday date)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid; other_id uuid; home uuid; destination uuid; rel ledger_private.pairs%rowtype;
 prior ledger_private.neighbors%rowtype; group_size int; goal int; tally int;
 result jsonb; revision_now bigint; is_friend boolean; paid boolean:=false;
begin
 -- Room writes lock the owner before acquiring the village lock. Take both
 -- owners in stable order first, including when two friends send simultaneously.
 if op='candySend' then
   perform m.uid from ledger_private.members m
     where m.uid in ((select s.uid from ledger_private.sessions s where s.digest=p_digest),
                     (select n.uid from ledger_private.neighbors n where n.handle=(args->>'peer')::uuid))
     order by m.uid for no key update;
 end if;
 select m.uid into actor from ledger_private.sessions s
 join ledger_private.identities i on i.uid=s.uid and i.epoch=s.epoch
 join ledger_private.members m on m.uid=s.uid
 where s.digest=p_digest and m.active and not i.resetting and s.expires_at>clock_timestamp()
 for update of m,i,s;
 if actor is null then return '{"status":401}'; end if;
 -- Serialize membership changes, daily credits and the tenth seat, even on first join.
 if op in ('earn','entitled') and not exists(select from ledger_private.neighbors where uid=actor)
 then return '{}'::jsonb; end if;
 if op='entitled' then
   return (select jsonb_build_object('frame',frame,'season',season,'sky',sky) from ledger_private.neighbors where uid=actor);
 end if;
 perform pg_advisory_xact_lock(807318);
 select coalesce((select revision from ledger_private.books where owner_id=actor),0) into revision_now;
 if op<>'earn' and (args->>'revision')::bigint is distinct from revision_now then return '{"status":409}'; end if;
 if op='list' then
   if not exists(select from ledger_private.personal_rooms where owner_id=actor) then return '{"status":403}'; end if;
   insert into ledger_private.neighbors(uid) values(actor) on conflict do nothing;
 end if;
 select * into prior from ledger_private.neighbors where uid=actor;
 if not found then return '{"status":403}'; end if;
 home:=prior.town;
 if op='request' then
  select uid into other_id from ledger_private.neighbors where code_hash=args->>'hash' and until_at>clock_timestamp();
 elsif args ? 'peer' then
  select uid into other_id from ledger_private.neighbors where handle=(args->>'peer')::uuid;
 end if;
 if other_id is not null then
  if actor=other_id or not exists(select from ledger_private.members where uid=other_id and active)
    or (op<>'unblock' and exists(select from ledger_private.blocks where (blocker,target) in ((actor,other_id),(other_id,actor))))
  then return '{"status":403}'; end if;
  select * into rel from ledger_private.pairs where (sender,recipient) in ((actor,other_id),(other_id,actor));
  is_friend:=coalesce(rel.accepted,false);
 end if;
 -- Keep today's send limits after deletion, without retaining message text.
 if op in ('send','erase','candySend','remove','block') then
   delete from ledger_private.greetings where body is null and sent_day<kday;
 end if;
 if op='code' then
   update ledger_private.neighbors set code_hash=args->>'hash',until_at=clock_timestamp()+interval '24 hours' where uid=actor;
 elsif op='request' then
   if other_id is null or rel.sender is not null then return '{"status":403}'; end if;
   insert into ledger_private.pairs(sender,recipient) values(actor,other_id);
   update ledger_private.neighbors set code_hash=null,until_at=null where uid=other_id;
 elsif op='accept' then
   if rel.recipient is distinct from actor or rel.accepted then return '{"status":403}'; end if;
   update ledger_private.pairs set accepted=true,link_id=gen_random_uuid() where sender=other_id and recipient=actor;
 elsif op in ('remove','block') then
   if rel.sender is null then return '{"status":403}'; end if;
   -- An old request cancellation or confirmation must not wipe a newer friendship.
   if rel.link_id is distinct from (args->>'link')::uuid then return '{"status":409}'; end if;
   if is_friend then
     update ledger_private.greetings set body=null
       where body is not null and sent_day>=kday
         and (author,recipient) in ((actor,other_id),(other_id,actor));
     delete from ledger_private.greetings where sent_day<kday
       and (author,recipient) in ((actor,other_id),(other_id,actor));
   end if;
   if op='block' then insert into ledger_private.blocks values(actor,other_id); end if;
   delete from ledger_private.pairs where sender=rel.sender and recipient=rel.recipient;
 elsif op='unblock' then
   delete from ledger_private.blocks where blocker=actor and target=other_id;
   if not found then return '{"status":403}'; end if;
 elsif op='theme' then
   update ledger_private.neighbors set season=(args->>'season')::int,sky=(args->>'sky')::int where uid=actor;
 elsif op='create' then
   if home is not null then return '{"status":409}'; end if;
   insert into ledger_private.towns default values returning id into home;
   update ledger_private.pairs set invite_by=null,invite_town=null where actor in(sender,recipient);
   update ledger_private.neighbors set town=home,joined_at=clock_timestamp(),join_revision=revision_now where uid=actor;
 elsif op='invite' then
   if home is null or is_friend is not true or exists(select from ledger_private.neighbors where uid=other_id and town is not null)
     or (select count(*) from ledger_private.neighbors where town=home)>=10 then return '{"status":403}'; end if;
   update ledger_private.pairs set invite_by=actor,invite_town=home where sender=rel.sender and recipient=rel.recipient;
 elsif op in ('join','decline') then
   destination:=rel.invite_town;
   if is_friend is not true or rel.invite_by is distinct from other_id or destination is null then return '{"status":403}'; end if;
   if op='join' then
     if home is not null or not exists(select from ledger_private.neighbors where uid=other_id and town=destination)
       or (select count(*) from ledger_private.neighbors where town=destination)>=10
       or exists(select from ledger_private.neighbors n join ledger_private.blocks b on
         (b.blocker,b.target) in ((n.uid,actor),(actor,n.uid)) where n.town=destination)
     then return '{"status":409}'; end if;
     home:=destination;
     update ledger_private.neighbors set town=home,joined_at=clock_timestamp(),join_revision=revision_now where uid=actor;
   end if;
   update ledger_private.pairs set invite_town=null,invite_by=null
    where actor in (sender,recipient) and (op='join' or other_id in (sender,recipient));
 elsif op='leave' then
   if home is null then return '{"status":409}'; end if;
   update ledger_private.pairs set invite_by=null,invite_town=null where invite_by=actor;
   update ledger_private.neighbors set town=null,joined_at=null,join_revision=null where uid=actor;
   delete from ledger_private.towns where id=home and not exists(select from ledger_private.neighbors where town=home);
   home:=null;
 elsif op='earn' then
   if home is not null and prior.last_day is distinct from kday and
    ((args->>'revision')::bigint>prior.join_revision or args->>'event'='manual') then
     select count(*) into group_size from ledger_private.neighbors where town=home;
     if group_size>=2 then
       update ledger_private.neighbors set last_day=kday where uid=actor;
       update ledger_private.towns set total=total+1,starters=coalesce(starters,group_size)
         where id=home returning total,starters into tally,goal;
       if tally=20*goal then update ledger_private.neighbors set frame=true where town=home; end if;
       paid:=true;
     end if;
   end if;
   return jsonb_build_object('credited',paid);
 elsif op in ('visit','send','erase','candySend') then
   if is_friend is not true then return '{"status":403}'; end if;
   if op='candySend' then
     insert into ledger_private.greetings(author,recipient,body,kind,sent_day)
       values(actor,other_id,'별사탕 5개를 보냈어요.','candy',kday) on conflict do nothing;
     if not found then return '{"status":429}'; end if;
     -- Only increase the recipient's wallet. Leave the layout version intact:
     -- room saves always read the latest locked balance and never accept client points.
     update ledger_private.personal_rooms r set profile=r.profile || jsonb_build_object(
       'points',(r.profile->>'points')::int+5,
       'history',jsonb_build_array(jsonb_build_array(to_char(kday,'YYYY-MM-DD')||' · 친구 선물',5))
          || ((r.profile->'history') - 39))
       where owner_id=other_id;
     if not found then raise exception 'Recipient room missing'; end if;
   elsif op='send' then
     if (args->>'kind') not in ('note','cheer') then return '{"status":400}'; end if;
     insert into ledger_private.greetings(author,recipient,body,kind,sent_day)
       values(actor,other_id,args->>'body',args->>'kind',kday) on conflict do nothing;
     if not found then return '{"status":429}'; end if;
   elsif op='erase' then
     update ledger_private.greetings set body=null where id=(args->>'message')::uuid and body is not null
       and (author,recipient) in ((other_id,actor),(actor,other_id));
     if not found then return '{"status":403}'; end if;
   end if;
   if op='erase' then
     delete from ledger_private.greetings where id=(args->>'message')::uuid and sent_day<kday;
   elsif op in ('send','candySend') then
     -- Both directions share one history. At most six new entries per pair per day.
     delete from ledger_private.greetings where id in (
       select id from ledger_private.greetings where body is not null
         and least(author,recipient)=least(actor,other_id) and greatest(author,recipient)=greatest(actor,other_id)
         order by sent_at desc,id desc offset 40
     );
   end if;
   select jsonb_build_object('name',m.nickname,'layout',r.profile->'layout',
     'candySent',exists(select from ledger_private.greetings where author=actor and kind='candy' and sent_day=kday),
     'candyHere',exists(select from ledger_private.greetings where author=actor and kind='candy' and sent_day=kday and recipient=other_id and body is not null),
     'notes',coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'mine',g.author=actor,'text',g.body,'kind',g.kind) order by g.sent_at desc,g.id desc)
       from (select * from ledger_private.greetings where body is not null
         and least(author,recipient)=least(actor,other_id) and greatest(author,recipient)=greatest(actor,other_id)
         order by sent_at desc,id desc limit 40) g),'[]'::jsonb))
    into result from ledger_private.neighbors n join ledger_private.members m using(uid)
    join ledger_private.personal_rooms r on r.owner_id=n.uid where n.uid=other_id;
   return coalesce(result,'{"status":403}'::jsonb);
 elsif op<>'list' then return '{"status":400}'; end if;

 select jsonb_build_object('season',me.season,'sky',me.sky,'frame',me.frame,
  'friends',coalesce((select jsonb_agg(jsonb_build_object('peer',n.handle,'name',m.nickname,
      'link',f.link_id,'state',case when f.accepted then 'friend' when f.sender=actor then 'out' else 'in' end,
      'invited',f.invite_town is not null and f.invite_by<>actor,
      'sent',f.invite_town is not null and f.invite_by=actor,
      'canInvite',f.accepted and n.town is null) order by m.nickname,n.handle)
    from ledger_private.pairs f join ledger_private.neighbors n on n.uid in (f.sender,f.recipient) and n.uid<>actor
    join ledger_private.members m on m.uid=n.uid and m.active where actor in(f.sender,f.recipient)),'[]'::jsonb),
  'blocked',coalesce((select jsonb_agg(jsonb_build_object('peer',n.handle,'name',m.nickname))
    from ledger_private.blocks b join ledger_private.neighbors n on n.uid=b.target join ledger_private.members m using(uid)
    where b.blocker=actor),'[]'::jsonb),
  'town',case when home is null then null else (select jsonb_build_object('total',t.total,'starters',t.starters,
    'today',coalesce(me.last_day=kday,false),
    'full',(select count(*)>=10 from ledger_private.neighbors where town=home),
    'people',(select jsonb_agg(jsonb_build_object('name',m.nickname,'self',n.uid=actor,'peer',n.handle,
      'roof',r.profile#>'{layout,roof}','pet',r.profile#>'{layout,pet}','gesture',r.profile#>'{layout,gesture}',
      'hat',r.profile#>'{layout,hat}','coat',r.profile#>'{layout,coat}')
      order by (n.uid=actor) desc,n.joined_at,n.handle)
     from ledger_private.neighbors n join ledger_private.members m using(uid) join ledger_private.personal_rooms r on r.owner_id=n.uid
     where n.town=home and m.active and not exists(select from ledger_private.blocks where
      (blocker,target) in ((n.uid,actor),(actor,n.uid)))))
    from ledger_private.towns t where t.id=home) end)
 into result from ledger_private.neighbors me where me.uid=actor;
 return result;
end $$;
revoke all on function ledger_private.social_action from public,anon,authenticated,service_role;
grant execute on function ledger_private.social_action to budget_auth_api;
commit;
