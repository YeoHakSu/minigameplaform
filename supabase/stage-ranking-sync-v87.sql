-- Run only after setup.sql and arena-v72.sql in the same Supabase project.
-- Auto-update the clear count of players already opted in, not their public loadout.
begin;

create or replace function public.sr_stage_count(p_campaign jsonb)
returns integer language sql immutable security invoker set search_path = '' as $$
  with source as (
    select coalesce(nullif(p_campaign->'clear', 'null'::jsonb), p_campaign->'cleared') as stages
  ), numbers as (
    select case when jsonb_typeof(e.value) = 'number' then (e.value::text)::numeric end as n
    from source
    cross join lateral jsonb_array_elements(
      case when jsonb_typeof(stages) = 'array' then stages else '[]'::jsonb end
    ) as e(value)
  )
  select count(distinct n)::integer
  from numbers where n between 1 and 500 and trunc(n) = n;
$$;

create or replace function public.sr_sync_stage_rank_from_save()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  campaign jsonb := new.profile->'campaign';
  cleared integer;
begin
  if jsonb_typeof(campaign) is distinct from 'object'
    or (campaign ? 'betaV76' and campaign->'betaV76' <> 'false'::jsonb)
  then return new; end if;

  if exists (select 1 from public.sr_arena_v72_profiles where user_id = new.user_id and visible) then
    cleared := public.sr_stage_count(campaign);
    update public.sr_arena_v72_profiles
      set stage_count = cleared
      where user_id = new.user_id and visible and stage_count is distinct from cleared;
  end if;
  return new;
end;
$$;

revoke all on function public.sr_stage_count(jsonb), public.sr_sync_stage_rank_from_save() from public, anon, authenticated;

drop trigger if exists sr_sync_stage_rank_from_save on public.star_rush_saves;
create trigger sr_sync_stage_rank_from_save
after insert or update of profile on public.star_rush_saves
for each row execute function public.sr_sync_stage_rank_from_save();

with counts as (
  select s.user_id, public.sr_stage_count(s.profile->'campaign') as cleared
  from public.star_rush_saves s
  join public.sr_arena_v72_profiles p on p.user_id = s.user_id and p.visible
  where jsonb_typeof(s.profile->'campaign') = 'object'
    and (not ((s.profile->'campaign') ? 'betaV76') or s.profile #> '{campaign,betaV76}' = 'false'::jsonb)
)
update public.sr_arena_v72_profiles p
   set stage_count = counts.cleared
  from counts where p.user_id = counts.user_id and p.visible and p.stage_count is distinct from counts.cleared;

commit;
