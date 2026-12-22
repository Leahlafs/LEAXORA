-- Integration fixtures only. Everything, including synthetic auth rows, is rolled back.
begin;
select set_config('leaxora.test_a', gen_random_uuid()::text, true);
select set_config('leaxora.test_b', gen_random_uuid()::text, true);
insert into auth.users(id, email) values
  (current_setting('leaxora.test_a')::uuid, current_setting('leaxora.test_a') || '@fixture.invalid'),
  (current_setting('leaxora.test_b')::uuid, current_setting('leaxora.test_b') || '@fixture.invalid');
select set_config('request.jwt.claims', jsonb_build_object('sub', current_setting('leaxora.test_a'), 'role', 'authenticated', 'is_anonymous', false)::text, true);
set local role authenticated;
do $$
declare payload jsonb := '{"version":1,"evidenceOrigin":"local-unverified","learning":{"schemaVersion":1,"revision":0,"entries":{},"last":null},"workshops":{"version":1,"revision":0,"entries":{},"attempts":[]}}';
  request_id uuid := gen_random_uuid(); result public.account_snapshots;
begin
  select * into result from public.save_account_snapshot(payload, 0, request_id);
  if result.revision <> 1 or result.user_id <> auth.uid() then raise exception 'Owner write failed'; end if;
  select * into result from public.save_account_snapshot(payload, 0, request_id);
  if result.revision <> 1 then raise exception 'Idempotency failed'; end if;
  begin
    perform public.save_account_snapshot(payload, 0, gen_random_uuid());
    raise exception 'Stale write accepted';
  exception when serialization_failure then null; end;
  select * into result from public.save_account_snapshot(payload, 1, gen_random_uuid());
  if result.revision <> 2 then raise exception 'Revision update failed'; end if;
end $$;
reset role;
select set_config('request.jwt.claims', jsonb_build_object('sub', current_setting('leaxora.test_b'), 'role', 'authenticated', 'is_anonymous', false)::text, true);
set local role authenticated;
do $$
declare affected integer;
begin
  if exists(select 1 from public.account_snapshots) then raise exception 'Cross-user read allowed'; end if;
  update public.account_snapshots set revision = revision + 1 where user_id = current_setting('leaxora.test_a')::uuid;
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'Cross-user update allowed'; end if;
  begin
    insert into public.account_snapshots(user_id, revision, request_id, payload)
      values(current_setting('leaxora.test_a')::uuid, 1, gen_random_uuid(), '{"version":1,"evidenceOrigin":"local-unverified","learning":{},"workshops":{}}');
    raise exception 'Cross-user insert allowed';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
select set_config('request.jwt.claims', '{}', true);
set local role anon;
do $$ begin
  begin perform 1 from public.account_snapshots; raise exception 'Anonymous read allowed';
  exception when insufficient_privilege then null; end;
  begin perform public.save_account_snapshot('{}', 0, gen_random_uuid()); raise exception 'Anonymous RPC allowed';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
select true as owner_access_idempotency_conflicts_and_isolation_passed;
