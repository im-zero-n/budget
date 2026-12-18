-- Apply before the server update. No administrator is selected automatically.
begin;
create table ledger_private.registration (
 singleton boolean primary key default true check (singleton),
 owner_uid uuid references ledger_private.members(uid) on delete set null,
 paused boolean not null default false,
 revision integer not null default 0
);
insert into ledger_private.registration default values;
revoke all on ledger_private.registration from public, anon, authenticated, service_role, budget_auth_api;
grant select, update(paused,revision) on ledger_private.registration to budget_auth_api;
commit;
