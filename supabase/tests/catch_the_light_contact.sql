-- Run after the Catch the Light migration in an isolated database. All writes roll back.
begin;
do $$
begin
  if has_function_privilege('anon', 'public.desk_submit_catch_the_light_contact(text,text,text,boolean,text)', 'EXECUTE')
    or has_function_privilege('authenticated', 'public.desk_submit_catch_the_light_contact(text,text,text,boolean,text)', 'EXECUTE')
    then raise exception 'Public clients can call the private RPC'; end if;
  if (select prosecdef from pg_proc where oid='public.desk_submit_catch_the_light_contact(text,text,text,boolean,text)'::regprocedure)
    then raise exception 'RPC bypasses invoker permissions'; end if;
  if not has_function_privilege('service_role', 'public.desk_submit_catch_the_light_contact(text,text,text,boolean,text)', 'EXECUTE')
    then raise exception 'Service permission missing'; end if;
end $$;
set local role service_role;
select public.desk_submit_catch_the_light_contact('contact-only@example.invalid', 'Original Name', 'A question', false, null);
select public.desk_submit_catch_the_light_contact('contact-only@example.invalid', '', 'Another question', false, null);
select public.desk_submit_catch_the_light_contact('signup-only@example.invalid', '', '', true, 'catch-the-light-creator-updates-v1');
select public.desk_submit_catch_the_light_contact('both@example.invalid', '', 'A question and updates', true, 'catch-the-light-creator-updates-v1');
do $$
begin
  if exists(select 1 from public.desk_mailing_subscriptions s join public.desk_people p on p.id=s.person_id where p.email='contact-only@example.invalid')
    then raise exception 'Message implied marketing consent'; end if;
  if (select display_name from public.desk_people where email='contact-only@example.invalid') <> 'Original Name'
    then raise exception 'Empty optional name erased an existing name'; end if;
  if exists(select 1 from public.desk_app_messages m join public.desk_people p on p.id=m.person_id where p.email='signup-only@example.invalid')
    then raise exception 'Signup created an empty message'; end if;
  if (select count(*) from public.desk_mailing_subscriptions s join public.desk_people p on p.id=s.person_id
    join public.desk_mailing_lists l on l.id=s.list_id join public.desk_apps a on a.id=l.app_id
    where p.email in ('signup-only@example.invalid','both@example.invalid') and s.status='subscribed' and a.slug in ('catch-the-light','sp-stories')) <> 4
    then raise exception 'App and creator consent were not both saved'; end if;
  if (select count(*) from public.desk_app_messages m join public.desk_people p on p.id=m.person_id
    join public.desk_apps a on a.id=m.app_id where a.slug='catch-the-light' and p.email='both@example.invalid') <> 1
    then raise exception 'Combined message missing or in the wrong app'; end if;
  begin
    perform public.desk_submit_catch_the_light_contact('empty@example.invalid', '', '', false, null);
    raise exception 'Empty submission accepted';
  exception when sqlstate '22023' then null; end;
  begin
    perform public.desk_submit_catch_the_light_contact('stale@example.invalid', '', 'Do not save', true, 'stale');
    raise exception 'Stale consent accepted';
  exception when sqlstate '22023' then null; end;
  if exists(select 1 from public.desk_people where email in ('empty@example.invalid','stale@example.invalid'))
    then raise exception 'Invalid submission persisted'; end if;
end $$;
-- A later unchecked submission does not unsubscribe or record fresh marketing consent.
create temporary table prior_consent as select count(*) as count from public.desk_mailing_consent_events;
select public.desk_submit_catch_the_light_contact('both@example.invalid', '', 'A later support question', false, null);
do $$
begin
  if (select count(*) from public.desk_mailing_consent_events) <> (select count from prior_consent)
    then raise exception 'Unchecked box created consent history'; end if;
  if (select count(*) from public.desk_mailing_subscriptions s join public.desk_people p on p.id=s.person_id where p.email='both@example.invalid' and s.status='subscribed') <> 2
    then raise exception 'Unchecked box changed existing memberships'; end if;
end $$;
-- Failure on the creator membership must roll back the person, message and app membership too.
update public.desk_mailing_lists l set signup_enabled=false from public.desk_apps a where l.app_id=a.id and a.slug='sp-stories';
do $$
begin
  begin
    perform public.desk_submit_catch_the_light_contact('rollback@example.invalid', 'Rollback', 'Do not keep this', true, 'catch-the-light-creator-updates-v1');
    raise exception 'Disabled creator list accepted';
  exception when sqlstate '22023' then null; end;
  if exists(select 1 from public.desk_people where email='rollback@example.invalid')
    then raise exception 'Partial submission survived rollback'; end if;
end $$;
rollback;
