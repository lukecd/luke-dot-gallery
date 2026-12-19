begin;
set local lock_timeout = '5s';

insert into public.desk_apps (slug, name)
values ('mango-sky', 'Mango Sky')
on conflict (slug) do nothing;

insert into public.desk_app_features (app_id, feature_key, enabled)
select id, 'mailing_lists', true from public.desk_apps where slug = 'mango-sky'
on conflict (app_id, feature_key) do nothing;

insert into public.desk_mailing_lists (app_id, slug, name, consent_text, consent_copy_version, signup_enabled)
select id, 'launch', 'Mango Sky launch',
  'Sign up to hear when Mango Sky is available on the App Store.',
  'mango-sky-launch-v1', true
from public.desk_apps where slug = 'mango-sky'
on conflict (app_id, slug) do nothing;

-- Preserve existing settings and fail if they conflict with this signup.
do $$
begin
  if not exists (
    select 1 from public.desk_apps a
    join public.desk_app_features f on f.app_id = a.id and f.feature_key = 'mailing_lists' and f.enabled
    join public.desk_mailing_lists l on l.app_id = a.id and l.slug = 'launch'
    where a.slug = 'mango-sky' and a.name = 'Mango Sky' and a.archived_at is null
      and l.name = 'Mango Sky launch' and l.signup_enabled
      and l.consent_text = 'Sign up to hear when Mango Sky is available on the App Store.'
      and l.consent_copy_version = 'mango-sky-launch-v1'
  ) then raise exception 'Existing Mango Sky settings need review'; end if;
end $$;
commit;
