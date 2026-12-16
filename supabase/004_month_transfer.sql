-- Stop old writers before switching versions. Existing JSON rows convert on next full save.
begin;
revoke execute on function ledger_private.book from budget_auth_api;
create function ledger_private.book_v2(p_digest bytea,p_expected bigint,p_request uuid,p_body jsonb,p_partial boolean)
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
  if p_partial then
    if prior.body->'parts' is null
      or (prior.body#>'{meta,categories}') is distinct from (p_body#>'{meta,categories}')
      or exists(select 1 from jsonb_object_keys(p_body->'parts') as k where not ((prior.body->'parts') ? k))
      then return '{"status":409}'; end if;
    p_body:=jsonb_set(p_body,'{parts}',(prior.body->'parts') || (p_body->'parts'));
  end if;
  -- Each YYYY-MM key adds 10 bytes and a comma, except for the first comma.
  if (p_body->>'metaBytes')::bigint +
    (select sum((value->>'bytes')::bigint+11)-1 from jsonb_each(p_body->'parts')) > 8388608
    then return '{"status":413}'; end if;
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
revoke all on function ledger_private.book_v2 from public,anon,authenticated;
grant execute on function ledger_private.book_v2 to budget_auth_api;
commit;
