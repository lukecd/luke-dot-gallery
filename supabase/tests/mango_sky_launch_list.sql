-- Run only against a local test database.
begin;
set local role service_role;
do $$
declare
  address text := gen_random_uuid()::text || '@example.invalid';
begin
  begin
    perform public.desk_subscribe_with_creator_updates('mango-sky', 'launch', address, '', 'hosted-signup', 'stale', null);
    raise exception 'Wrong consent version accepted';
  exception when sqlstate '22023' then null; end;

  for i in 1..2 loop
    perform public.desk_subscribe_with_creator_updates('mango-sky', 'launch', address, '', 'hosted-signup', 'mango-sky-launch-v1', null);
  end loop;

  if (select count(*) from public.desk_mailing_subscriptions s
      join public.desk_people p on p.id = s.person_id where p.email = address) <> 1
    then raise exception 'Expected exactly one subscription after repeated signup'; end if;
  if not exists (select 1 from public.desk_mailing_subscriptions s
      join public.desk_people p on p.id = s.person_id
      join public.desk_mailing_lists l on l.id = s.list_id
      join public.desk_apps a on a.id = l.app_id
      where p.email = address and s.status = 'subscribed' and l.slug = 'launch' and a.slug = 'mango-sky')
    then raise exception 'Missing Mango Sky launch subscription'; end if;
end $$;
rollback;
