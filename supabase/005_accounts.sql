-- Stop old writers before cutover. No book rows or existing credentials are replaced.
begin;
alter table ledger_private.identities add column welcomed boolean not null default false,
 add column backup_at timestamptz, add column joined_at timestamptz not null default now();
-- Existing users have already started and do not need first-run onboarding.
update ledger_private.identities set welcomed=true;
grant insert(uid,username,nickname),update(nickname) on ledger_private.members to budget_auth_api;
revoke all on ledger_private.invites, ledger_private.actions from budget_auth_api;
revoke execute on function public.claim_invite from budget_auth_api,service_role;
-- The old document prototype isn't used by the session-based app.
revoke execute on function public.save_document from authenticated;
revoke select on public.ledger_documents,public.ledger_snapshots from authenticated;
create index sessions_expiry on ledger_private.sessions(expires_at);
create index throttle_expiry on ledger_private.throttles(expires_at);
commit;
