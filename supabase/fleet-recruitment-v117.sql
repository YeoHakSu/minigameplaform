-- Apply after fleet-v115.sql. Existing fleets remain invite-only until opted in.
begin;
alter table sr_fleet_private.fleets add column if not exists recruiting boolean not null default false;

create or replace function public.sr_fleet_recruitment_v117(
 p_action text, p_query text default null, p_fleet_id text default null,
 p_callsign text default null, p_recruiting boolean default null
) returns jsonb
language plpgsql security definer set search_path = pg_catalog, pg_temp
as $$
declare
 actor uuid := auth.uid();
 membership sr_fleet_private.members%rowtype;
 target sr_fleet_private.fleets%rowtype;
 result jsonb;
begin
 if actor is null then raise exception 'FLEET_LOGIN_REQUIRED' using errcode='42501'; end if;
 if p_action not in ('list','join','setting','set') or p_action is null then raise exception 'FLEET_BAD_ACTION'; end if;
 if p_action in ('join','set') then
  perform pg_advisory_xact_lock(hashtextextended(actor::text,883761));
 end if;
 select * into membership from sr_fleet_private.members where account_uuid=actor;
 if p_action='setting' then
  if membership.role_name is distinct from 'leader' then raise exception 'FLEET_NO_MEMBER'; end if;
  return jsonb_build_object('recruiting',(select recruiting from sr_fleet_private.fleets where id=membership.fleet_id));
 elsif p_action='set' then
  if membership.role_name is distinct from 'leader' then raise exception 'FLEET_NO_MEMBER'; end if;
  if p_recruiting is null then raise exception 'FLEET_BAD_ACTION'; end if;
  update sr_fleet_private.fleets set recruiting=p_recruiting where id=membership.fleet_id;
  return jsonb_build_object('recruiting',p_recruiting);
 end if;

 if membership.account_uuid is not null then raise exception 'FLEET_MEMBER_EXISTS'; end if;
 if p_action='list' then
  select coalesce(jsonb_agg(jsonb_build_object('id',found.id::text,'name',found.name,'memberCount',found.member_count)
   order by found.name,found.id),'[]'::jsonb)
   into result
  from (
   select f.id,f.name,count(m.account_uuid) as member_count from sr_fleet_private.fleets f
   join sr_fleet_private.members m on m.fleet_id=f.id
   where f.recruiting and strpos(lower(f.name),lower(left(btrim(coalesce(p_query,'')),18)))>0
   group by f.id,f.name having count(m.account_uuid)<30
   order by f.name,f.id limit 30
  ) found;
  return result;
 end if;
 p_callsign:=btrim(p_callsign);
 if p_callsign is null or p_callsign !~ '^[가-힣A-Za-z0-9][가-힣A-Za-z0-9 _-]{1,17}$' then raise exception 'FLEET_TEXT_INVALID'; end if;
 if p_fleet_id is null or p_fleet_id !~ '^[1-9][0-9]{0,18}$' then raise exception 'FLEET_NOT_RECRUITING'; end if;
 select * into target from sr_fleet_private.fleets where id::numeric=p_fleet_id::numeric for update;
 if target.id is null or not target.recruiting then raise exception 'FLEET_NOT_RECRUITING'; end if;
 if (select count(*) from sr_fleet_private.members where fleet_id=target.id)>=30 then raise exception 'FLEET_FULL'; end if;
 if exists(select 1 from sr_fleet_private.members where fleet_id=target.id and callsign=p_callsign) then raise exception 'FLEET_CALLSIGN_TAKEN'; end if;
 insert into sr_fleet_private.members(account_uuid,fleet_id,callsign,role_name) values(actor,target.id,p_callsign,'member');
 return public.sr_fleet_v115('read');
end;
$$;
revoke all on function public.sr_fleet_recruitment_v117(text,text,text,text,boolean) from public, anon, authenticated;
grant execute on function public.sr_fleet_recruitment_v117(text,text,text,text,boolean) to authenticated;
notify pgrst,'reload schema';
commit;
