begin;
set local lock_timeout = '5s';

insert into public.desk_apps(slug, name) values ('catch-the-light', 'Catch the Light')
on conflict (slug) do nothing;
insert into public.desk_app_features(app_id, feature_key, enabled)
select id, feature_key, true from public.desk_apps
cross join (values ('mailing_lists'), ('feedback')) as feature(feature_key)
where slug = 'catch-the-light' on conflict (app_id, feature_key) do nothing;
insert into public.desk_mailing_lists(app_id, slug, name, consent_text, consent_copy_version, signup_enabled)
select id, 'updates', 'Catch the Light updates',
  'I’d like occasional updates about Catch the Light and other apps by Luke Cassady-Dorion.',
  'catch-the-light-creator-updates-v1', true
from public.desk_apps where slug = 'catch-the-light'
on conflict (app_id, slug) do nothing;

-- Preserve any existing settings; refuse an incompatible registration instead of replacing consent text.
do $$
begin
  if not exists (
    select 1 from public.desk_apps a
    join public.desk_app_features f on f.app_id = a.id and f.feature_key = 'feedback' and f.enabled
    join public.desk_app_features m on m.app_id = a.id and m.feature_key = 'mailing_lists' and m.enabled
    join public.desk_mailing_lists l on l.app_id = a.id and l.slug = 'updates'
    where a.slug = 'catch-the-light' and a.name = 'Catch the Light' and a.archived_at is null
      and l.signup_enabled and l.consent_copy_version = 'catch-the-light-creator-updates-v1'
      and l.consent_text = 'I’d like occasional updates about Catch the Light and other apps by Luke Cassady-Dorion.'
  ) then raise exception 'Existing Catch the Light settings need review'; end if;
end $$;

create or replace function public.desk_subscribe_with_creator_updates(
  p_app_slug text, p_list_slug text, p_email text, p_name text,
  p_source text, p_consent_copy_version text, p_submission_id uuid default null
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare subscription uuid;
begin
  subscription := public.desk_subscribe_to_list(
    p_app_slug, p_list_slug, p_email, p_name, p_source, p_consent_copy_version, p_submission_id
  );
  if p_list_slug = 'updates' and (
    (p_app_slug = 'sow' and p_consent_copy_version = 'sow-creator-updates-v1') or
    (p_app_slug = 'relaxation-station' and p_consent_copy_version = 'relaxation-station-creator-updates-v1') or
    (p_app_slug = 'ramble-patch' and p_consent_copy_version = 'ramble-patch-creator-updates-v1') or
    (p_app_slug = 'catch-the-light' and p_consent_copy_version = 'catch-the-light-creator-updates-v1')
  ) then
    perform public.desk_subscribe_to_list(
      'sp-stories', 'updates', p_email, p_name, p_source || ':' || p_app_slug,
      'luke-app-updates-v1', null
    );
  end if;
  return subscription;
end;
$$;
revoke all on function public.desk_subscribe_with_creator_updates(text,text,text,text,text,text,uuid) from public, anon, authenticated;
grant execute on function public.desk_subscribe_with_creator_updates(text,text,text,text,text,text,uuid) to service_role;

-- Reuse the existing message and consent RPCs in one transaction. No new public table or anonymous grants.
create function public.desk_submit_catch_the_light_contact(
  p_email text, p_name text, p_message text, p_subscribe boolean, p_consent_version text
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  email text := lower(btrim(p_email));
  name text := btrim(coalesce(p_name, ''));
  message text := btrim(coalesce(p_message, ''));
  message_id uuid;
begin
  if email is null or length(email) > 254 or email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or length(name) > 100 or length(message) > 5000 or p_subscribe is null
    or (message = '' and not p_subscribe) then
    raise exception 'Invalid submission' using errcode = '22023';
  end if;
  if p_subscribe and p_consent_version is distinct from 'catch-the-light-creator-updates-v1' then
    raise exception 'Signup wording changed; reload the form' using errcode = '22023';
  end if;
  if message <> '' then
    message_id := public.desk_add_app_message('catch-the-light', email, name, message);
  end if;
  if p_subscribe then
    perform public.desk_subscribe_with_creator_updates(
      'catch-the-light', 'updates', email, name, 'catch-the-light-website', p_consent_version, null);
  end if;
  return jsonb_build_object('messageSaved', message_id is not null, 'subscribed', p_subscribe);
end;
$$;
revoke all on function public.desk_submit_catch_the_light_contact(text,text,text,boolean,text) from public, anon, authenticated;
grant execute on function public.desk_submit_catch_the_light_contact(text,text,text,boolean,text) to service_role;
commit;
