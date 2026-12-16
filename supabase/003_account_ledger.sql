-- Apply after 002_auth. One atomic revision for all months, categories and plan.
begin;
create table ledger_private.books (
  owner_id uuid primary key references ledger_private.members(uid) on delete cascade,
  revision bigint not null check(revision>0),
  request_id uuid not null,
  body jsonb not null check(jsonb_typeof(body)='object')
);
alter table ledger_private.books enable row level security;
revoke all on ledger_private.books from public,anon,authenticated,budget_auth_api;

-- Only the function owner can access books. Caller supplies no account identifier.
create function ledger_private.book(p_digest bytea,p_expected bigint,p_request uuid,p_body jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid; prior ledger_private.books%rowtype;
begin
  select m.uid into actor from ledger_private.sessions s
    join ledger_private.identities i on i.uid=s.uid and i.epoch=s.epoch
    join ledger_private.members m on m.uid=i.uid
    where s.digest=p_digest and m.active and not i.resetting and s.expires_at>clock_timestamp()
    for update of m,i,s;
  if actor is null then return '{"status":401}'; end if;
  select * into prior from ledger_private.books where owner_id=actor;
  if p_expected is null then
    return jsonb_build_object('username',(select username from ledger_private.members where uid=actor),'revision',coalesce(prior.revision,0),'body',prior.body);
  end if;
  if p_request is null or p_body is null or p_expected<0 then return '{"status":400}'; end if;
  if prior.request_id=p_request and prior.revision=p_expected+1 and prior.body=p_body then
    return jsonb_build_object('revision',prior.revision);
  end if;
  if prior.request_id=p_request or coalesce(prior.revision,0)<>p_expected then
    return '{"status":409}';
  end if;
  insert into ledger_private.books values(actor,p_expected+1,p_request,p_body)
    on conflict(owner_id) do update set revision=excluded.revision,request_id=excluded.request_id,body=excluded.body;
  return jsonb_build_object('revision',p_expected+1);
end $$;
revoke all on function ledger_private.book from public,anon,authenticated;
grant execute on function ledger_private.book to budget_auth_api;
commit;
