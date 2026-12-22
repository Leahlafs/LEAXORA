-- Private, unverified local progress copies. No credentials or student fixtures.
create table public.account_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null check (revision between 1 and 9007199254740991),
  request_id uuid not null,
  payload jsonb not null check (
    jsonb_typeof(payload) = 'object'
    and payload ?& array['version', 'evidenceOrigin', 'learning', 'workshops']
    and payload @> '{"version":1,"evidenceOrigin":"local-unverified"}'::jsonb
    and jsonb_typeof(payload->'learning') = 'object'
    and jsonb_typeof(payload->'workshops') = 'object'
    and octet_length(payload::text) <= 7000000
  ),
  updated_at timestamptz not null default now()
);
alter table public.account_snapshots enable row level security;
revoke all on public.account_snapshots from public, anon, authenticated;
grant select, insert, update on public.account_snapshots to authenticated;
create policy owner_select on public.account_snapshots for select to authenticated
  using ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous'), 'false') <> 'true');
create policy owner_insert on public.account_snapshots for insert to authenticated
  with check ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous'), 'false') <> 'true');
create policy owner_update on public.account_snapshots for update to authenticated
  using ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous'), 'false') <> 'true')
  with check ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous'), 'false') <> 'true');

create function public.guard_account_snapshot() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'INSERT' and new.revision <> 1 then raise exception 'Invalid initial revision' using errcode = '23514'; end if;
  if tg_op = 'UPDATE' and (new.user_id <> old.user_id or new.revision <> old.revision + 1) then
    raise exception 'Invalid revision transition' using errcode = '23514';
  end if;
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
revoke all on function public.guard_account_snapshot() from public, anon, authenticated;
create trigger guard_account_snapshot before insert or update on public.account_snapshots
for each row execute function public.guard_account_snapshot();

create function public.save_account_snapshot(p_payload jsonb, p_expected bigint, p_request_id uuid)
returns setof public.account_snapshots
language plpgsql security invoker set search_path = '' as $$
declare current_copy public.account_snapshots;
begin
  if auth.uid() is null or coalesce(auth.jwt()->>'is_anonymous', 'false') = 'true' then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_expected < 0 or p_expected >= 9007199254740991 or p_expected is null or p_request_id is null then
    raise exception 'Invalid request' using errcode = '22023';
  end if;
  select * into current_copy from public.account_snapshots where user_id = auth.uid() for update;
  if not found and p_expected = 0 then
    insert into public.account_snapshots(user_id, revision, request_id, payload)
      values(auth.uid(), 1, p_request_id, p_payload) on conflict(user_id) do nothing returning * into current_copy;
    if found then return next current_copy; return; end if;
    select * into current_copy from public.account_snapshots where user_id = auth.uid() for update;
  end if;
  if current_copy.user_id is null then raise exception 'Revision conflict' using errcode = '40001'; end if;
  if current_copy.request_id = p_request_id and current_copy.payload = p_payload then return next current_copy; return; end if;
  if current_copy.revision <> p_expected or current_copy.request_id = p_request_id then
    raise exception 'Revision conflict' using errcode = '40001';
  end if;
  update public.account_snapshots set payload = p_payload, revision = revision + 1, request_id = p_request_id
    where user_id = auth.uid() returning * into current_copy;
  return next current_copy;
end;
$$;
revoke all on function public.save_account_snapshot(jsonb, bigint, uuid) from public, anon;
grant execute on function public.save_account_snapshot(jsonb, bigint, uuid) to authenticated;
comment on table public.account_snapshots is 'Private user-owned local-unverified copies; not server-accredited learning results.';
