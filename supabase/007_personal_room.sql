-- Optional. Keep PERSONAL_ROOM off until this migration and the isolation tests pass.
begin;
create table ledger_private.personal_rooms (
  owner_id uuid primary key references ledger_private.members(uid) on delete cascade,
  profile jsonb not null check (jsonb_typeof(profile)='object')
);
alter table ledger_private.personal_rooms enable row level security;
revoke all on ledger_private.personal_rooms from public,anon,authenticated,service_role,budget_auth_api;

-- Resolve the owner from a live session, never a caller-supplied member id.
-- Serialize even the first purchase against the member lock taken by book_v2.
create function ledger_private.room_state(p_digest bytea, p_profile jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid;
begin
  select m.uid into actor from ledger_private.sessions s
    join ledger_private.identities i on i.uid=s.uid and s.epoch=i.epoch
    join ledger_private.members m on m.uid=s.uid
    where s.digest=p_digest and s.expires_at>clock_timestamp() and m.active and not i.resetting
    for update of m,i,s;
  if actor is null then return '{"status":401}'; end if;
  if p_profile is not null then
    insert into ledger_private.personal_rooms(owner_id,profile) values(actor,p_profile)
      on conflict(owner_id) do update set profile=excluded.profile;
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('revision',coalesce((select revision from ledger_private.books where owner_id=actor),0),
    'profile',(select profile from ledger_private.personal_rooms where owner_id=actor));
end $$;
revoke all on function ledger_private.room_state from public,anon,authenticated,service_role;
grant execute on function ledger_private.room_state to budget_auth_api;
commit;
