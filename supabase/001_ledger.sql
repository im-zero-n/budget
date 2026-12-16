-- New, empty test project only. No personal data or production migrations.
begin;
create schema ledger_private;
revoke all on schema ledger_private from public, anon, authenticated;
create table ledger_private.members (
  uid uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  nickname text not null check (char_length(btrim(nickname)) between 1 and 12),
  active boolean not null default true,
  recovery_verified_at timestamptz
);
create table ledger_private.invites (
  token_hash bytea primary key check(octet_length(token_hash)=32),
  expires_at timestamptz not null,
  used_at timestamptz
);
revoke all on all tables in schema ledger_private from public, anon, authenticated;

-- Called by the trusted registration handler after creating the Auth identity.
create function public.claim_invite(p_hash bytea,p_uid uuid,p_username text,p_nickname text)
returns void language plpgsql security definer set search_path='' as $$
begin
  update ledger_private.invites set used_at=clock_timestamp()
    where token_hash=p_hash and used_at is null and expires_at>clock_timestamp();
  if not found then raise exception 'INVITE_INVALID'; end if;
  insert into ledger_private.members(uid,username,nickname)
    values(p_uid,lower(btrim(p_username)),btrim(p_nickname));
end $$;
revoke all on function public.claim_invite from public,anon,authenticated;
grant execute on function public.claim_invite to service_role;

create function ledger_private.active_uid() returns uuid
language sql stable security definer set search_path='' as $$
  select uid from ledger_private.members where uid=auth.uid() and active
$$;
revoke all on function ledger_private.active_uid from public,anon;
grant usage on schema ledger_private to authenticated;
grant execute on function ledger_private.active_uid to authenticated;

create table public.ledger_documents (
  owner_id uuid not null references ledger_private.members(uid) on delete cascade,
  doc_key text not null check(doc_key in ('settings','plan','categories') or doc_key ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  revision bigint not null check(revision>0),
  body jsonb not null check(jsonb_typeof(body)='object'),
  updated_at timestamptz not null default clock_timestamp(),
  primary key(owner_id,doc_key)
);
create table public.ledger_snapshots (
  owner_id uuid not null references ledger_private.members(uid) on delete cascade,
  snapshot_id uuid default gen_random_uuid(),
  created_at timestamptz not null default clock_timestamp(),
  body jsonb not null check(jsonb_typeof(body)='object'),
  primary key(owner_id,snapshot_id)
);
alter table public.ledger_documents enable row level security;
alter table public.ledger_snapshots enable row level security;
revoke all on public.ledger_documents, public.ledger_snapshots from public,anon,authenticated;
grant select on public.ledger_documents, public.ledger_snapshots to authenticated;
create policy own_document on public.ledger_documents for select to authenticated
  using(owner_id=(select ledger_private.active_uid()));
create policy own_snapshot on public.ledger_snapshots for select to authenticated
  using(owner_id=(select ledger_private.active_uid()));

-- Single document prototype. Multi-document mutations and restores require separate RPCs.
create table ledger_private.write_receipts (
  owner_id uuid not null references ledger_private.members(uid) on delete cascade,
  request_id uuid not null,
  fingerprint bytea not null,
  revision bigint not null,
  primary key(owner_id,request_id)
);
revoke all on ledger_private.write_receipts from public,anon,authenticated;
create function public.save_document(p_key text, p_expected bigint, p_body jsonb, p_request uuid)
returns bigint language plpgsql security definer set search_path='' as $$
declare
  actor uuid;
  previous ledger_private.write_receipts%rowtype;
  new_revision bigint;
  checksum bytea;
begin
  select uid into actor from ledger_private.members where uid=auth.uid() and active for update;
  if actor is null then raise exception 'NOT_AUTHORIZED'; end if;
  if p_request is null or p_expected is null or p_expected<0 or p_key is null
     or p_body is null or jsonb_typeof(p_body)<>'object' then raise exception 'INVALID_INPUT'; end if;
  checksum:=sha256(convert_to(jsonb_build_array(p_key,p_expected,p_body)::text,'UTF8'));
  select * into previous from ledger_private.write_receipts where owner_id=actor and request_id=p_request;
  if found then
    if previous.fingerprint<>checksum then raise exception 'REQUEST_MISMATCH'; end if;
    return previous.revision;
  end if;
  if p_expected=0 then
    insert into public.ledger_documents(owner_id,doc_key,revision,body)
      values(actor,p_key,1,p_body) on conflict do nothing returning revision into new_revision;
  else
    update public.ledger_documents set body=p_body,revision=revision+1,updated_at=clock_timestamp()
      where owner_id=actor and doc_key=p_key and revision=p_expected returning revision into new_revision;
  end if;
  if new_revision is null then raise exception 'STALE_VERSION'; end if;
  insert into ledger_private.write_receipts values(actor,p_request,checksum,new_revision);
  return new_revision;
end $$;
revoke all on function public.save_document from public,anon;
grant execute on function public.save_document to authenticated;
commit;
