-- Apply after 001_ledger.sql. Nothing here is exposed through the browser Data API.
begin;
create table ledger_private.identities (
  uid uuid primary key references ledger_private.members(uid) on delete cascade,
  auth_alias text unique not null,
  verified_address text,
  epoch bigint not null default 0,
  resetting boolean not null default false,
  reset_started_at timestamptz
);
create table ledger_private.sessions (
  digest bytea primary key check(octet_length(digest)=32),
  uid uuid not null references ledger_private.identities(uid) on delete cascade,
  epoch bigint not null,
  expires_at timestamptz not null
);
create index sessions_owner on ledger_private.sessions(uid);
create table ledger_private.actions (
  digest bytea primary key check(octet_length(digest)=32),
  uid uuid not null references ledger_private.identities(uid) on delete cascade,
  purpose text not null check (purpose in ('verify','reset')),
  address text,
  expires_at timestamptz not null,
  check ((purpose='verify')=(address is not null)),
  unique(uid,purpose)
);
create table ledger_private.throttles (
  bucket bytea primary key,
  hits integer not null default 1,
  expires_at timestamptz not null
);
revoke all on all tables in schema ledger_private from public,anon,authenticated;
-- Revocation is permanent for issued credentials even when a member is later reactivated.
create function ledger_private.revoke_sessions() returns trigger language plpgsql
security definer set search_path='' as $$
begin
  update ledger_private.identities set epoch=epoch+1 where uid=old.uid;
  delete from ledger_private.sessions where uid=old.uid;
  delete from ledger_private.actions where uid=old.uid;
  return new;
end $$;
revoke all on function ledger_private.revoke_sessions() from public,anon,authenticated;
create trigger revoke_member after update of active on ledger_private.members
for each row when (old.active and not new.active) execute function ledger_private.revoke_sessions();
-- Dedicated NOLOGIN role for the test backend. Grant to its private DB login separately.
create role budget_auth_api nologin noinherit;
grant usage on schema ledger_private to budget_auth_api;
grant select on ledger_private.members,ledger_private.invites to budget_auth_api;
grant update(recovery_verified_at) on ledger_private.members to budget_auth_api;
grant insert on ledger_private.invites to budget_auth_api;
grant select,insert,update,delete on ledger_private.identities,ledger_private.sessions,
  ledger_private.actions,ledger_private.throttles to budget_auth_api;
grant execute on function public.claim_invite to budget_auth_api;
commit;
