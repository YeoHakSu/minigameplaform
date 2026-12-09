-- Apply to the existing Super Rush Supabase project as database owner.
-- Isolated from saves/rankings; safe to re-run. No external writes.
begin;
create schema if not exists sr_fleet_private;
revoke all on schema sr_fleet_private from public, anon, authenticated;
create table if not exists sr_fleet_private.fleets(
 id bigint generated always as identity primary key,
 name text not null check (char_length(name) between 2 and 18),
 invite text not null unique default upper(substr(replace(gen_random_uuid()::text,'-',''),1,12))
);
create table if not exists sr_fleet_private.members(
 account_uuid uuid primary key references auth.users(id) on delete cascade,
 fleet_id bigint not null references sr_fleet_private.fleets(id) on delete cascade,
 callsign text not null check (char_length(callsign) between 2 and 18),
 role_name text not null check (role_name in ('leader','member')),
 unique(fleet_id,callsign)
);
create index if not exists sr_fleet_member_fleet on sr_fleet_private.members(fleet_id);
create unique index if not exists sr_fleet_one_leader on sr_fleet_private.members(fleet_id) where role_name='leader';
create table if not exists sr_fleet_private.activities(
 account_uuid uuid not null references auth.users(id) on delete cascade,
 fleet_id bigint references sr_fleet_private.fleets(id) on delete set null,
 day_key date not null,
 kind text not null check (kind in ('checkin','strike')),
 value_int integer not null check (value_int between 1 and 1000),
 primary key(account_uuid,day_key,kind)
);
create index if not exists sr_fleet_activity_week on sr_fleet_private.activities(fleet_id,day_key);
alter table sr_fleet_private.fleets enable row level security;
alter table sr_fleet_private.members enable row level security;
alter table sr_fleet_private.activities enable row level security;
revoke all on all tables in schema sr_fleet_private from public, anon, authenticated;
create or replace function public.sr_fleet_v115(
 p_action text, p_name text default null, p_callsign text default null, p_invite text default null
) returns jsonb
language plpgsql security definer set search_path = pg_catalog, pg_temp
as $$
declare
 actor uuid := auth.uid();
 today date := (statement_timestamp() at time zone 'Asia/Seoul')::date;
 week_from date := date_trunc('week',today::timestamp)::date;
 membership sr_fleet_private.members%rowtype;
 fleet sr_fleet_private.fleets%rowtype;
 roster jsonb;
 checkins bigint;
 hits bigint;
 damage integer := 0;
 boss_max integer := 6000;
 checked boolean;
 struck boolean;
begin
 if actor is null then raise exception 'FLEET_LOGIN_REQUIRED' using errcode='42501'; end if;
 if p_action is null or p_action not in ('read','create','join','leave','checkin','strike')
 then raise exception 'FLEET_BAD_ACTION'; end if;
 if p_action <> 'read' then
  perform pg_advisory_xact_lock(hashtextextended(actor::text,883761));
 end if;
 select * into membership from sr_fleet_private.members where account_uuid=actor;
 if p_action in ('create','join') then
  if membership.account_uuid is not null then raise exception 'FLEET_MEMBER_EXISTS'; end if;
  p_callsign := btrim(p_callsign);
  p_name := btrim(p_name);
  if p_callsign is null or p_callsign !~ '^[가-힣A-Za-z0-9][가-힣A-Za-z0-9 _-]{1,17}$'
   or (p_action='create' and (p_name is null or p_name !~ '^[가-힣A-Za-z0-9][가-힣A-Za-z0-9 _-]{1,17}$'))
  then raise exception 'FLEET_TEXT_INVALID'; end if;
  if p_action='create' then
   insert into sr_fleet_private.fleets(name) values(p_name) returning * into fleet;
  else
   if p_invite is null or p_invite !~ '^[A-Fa-f0-9]{12}$' then raise exception 'FLEET_CODE_INVALID'; end if;
   select * into fleet from sr_fleet_private.fleets where invite=upper(p_invite) for update;
   if fleet.id is null then raise exception 'FLEET_CODE_INVALID'; end if;
   if exists(select 1 from sr_fleet_private.members where fleet_id=fleet.id and callsign=p_callsign)
   then raise exception 'FLEET_CALLSIGN_TAKEN'; end if;
   if (select count(*) from sr_fleet_private.members where fleet_id=fleet.id)>=30 then raise exception 'FLEET_FULL'; end if;
  end if;
  insert into sr_fleet_private.members(account_uuid,fleet_id,callsign,role_name)
   values(actor,fleet.id,p_callsign,case p_action when 'create' then 'leader' else 'member' end)
   returning * into membership;
 elsif p_action<>'read' then
  if membership.account_uuid is null then raise exception 'FLEET_NO_MEMBER'; end if;
  select * into fleet from sr_fleet_private.fleets where id=membership.fleet_id for update;
  if p_action='leave' then
   if membership.role_name='leader' then
    if exists (select 1 from sr_fleet_private.members where fleet_id=fleet.id and account_uuid<>actor)
     then raise exception 'FLEET_LEADER'; end if;
    delete from sr_fleet_private.fleets where id=fleet.id;
   else
    delete from sr_fleet_private.members where account_uuid=actor;
   end if;
   return jsonb_build_object('fleet',null,'members','[]'::jsonb,'weekly',null);
  end if;
  if exists(select 1 from sr_fleet_private.activities where account_uuid=actor and day_key=today and kind=p_action)
  then raise exception 'FLEET_DAILY_LIMIT'; end if;
  if p_action='strike' then
   select coalesce(sum(value_int),0) into hits from sr_fleet_private.activities where fleet_id=fleet.id and day_key>=week_from and kind='strike';
   damage:=least(1000,greatest(0,boss_max-hits));
   if damage=0 then raise exception 'FLEET_BOSS_CLEARED'; end if;
  end if;
  insert into sr_fleet_private.activities(account_uuid,fleet_id,day_key,kind,value_int)
   values(actor,fleet.id,today,p_action,case p_action when 'strike' then damage else 1 end);
 end if;
 if membership.account_uuid is null then
  return jsonb_build_object('fleet',null,'members','[]'::jsonb,'weekly',null);
 end if;
 if fleet.id is null then select * into fleet from sr_fleet_private.fleets where id=membership.fleet_id; end if;
 select coalesce(jsonb_agg(jsonb_build_object('callsign',callsign,'role',role_name,'self',account_uuid=actor)
  order by (role_name='leader') desc,callsign),'[]'::jsonb) into roster
  from sr_fleet_private.members where fleet_id=fleet.id;
 select count(*) filter(where kind='checkin'),coalesce(sum(value_int) filter(where kind='strike'),0)
 into checkins,hits from sr_fleet_private.activities where fleet_id=fleet.id and day_key>=week_from;
 select coalesce(bool_or(kind='checkin'),false),coalesce(bool_or(kind='strike'),false)
 into checked,struck from sr_fleet_private.activities where account_uuid=actor and day_key=today;
 return jsonb_build_object(
  'fleet',jsonb_build_object('name',fleet.name,'inviteCode',fleet.invite),
  'members',roster,
  'weekly',jsonb_build_object('checkins',checkins,'checkinGoal',7,'bossHp',greatest(0,boss_max-hits),'bossMaxHp',boss_max,'checkedIn',checked,'struck',struck),
  'lastDamage',damage
 );
end;
$$;
revoke all on function public.sr_fleet_v115(text,text,text,text) from public, anon, authenticated;
grant execute on function public.sr_fleet_v115(text,text,text,text) to authenticated;
notify pgrst,'reload schema';
commit;
