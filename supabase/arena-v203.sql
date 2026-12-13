-- V203 independent PvP/PvE season standings. Stage ranking and save triggers unchanged.
-- Existing 14-day window is retained. Placement: TEST rule, top/bottom 20%;
-- no movement with fewer than 5 distinct players in the same league cohort.
begin;

create table if not exists public.sr_arena_v203_standings (
 mode text not null check(mode in ('pvp','pve')),
 season integer not null,
 user_id uuid not null references public.sr_arena_v72_profiles(user_id) on delete cascade,
 league int not null check(league between 0 and 4),
 rating int not null default 1000 check(rating between 100 and 5000),
 cleared int not null default 0 check(cleared between 0 and 1000),
 damage_bp int not null default 0 check(damage_bp between 0 and 10000),
 played int not null default 0 check(played>=0),
 primary key(mode,season,user_id)
);
create index if not exists sr_arena_v203_standings_board on public.sr_arena_v203_standings(mode,season,league,rating desc,cleared desc,damage_bp desc);
create table if not exists public.sr_arena_v203_pve_runs (
 id uuid primary key default gen_random_uuid(),
 season int not null,
 user_id uuid not null references public.sr_arena_v72_profiles(user_id) on delete cascade,
 campaign jsonb not null check(pg_column_size(campaign)<=50000),
 seed bigint not null check(seed between 0 and 4294967295),
 seconds int not null check(seconds between 10 and 120),
 started_at timestamptz not null default statement_timestamp(),
 finished_at timestamptz,
 result jsonb
);
create index if not exists sr_arena_v203_pve_runs_user on public.sr_arena_v203_pve_runs(user_id,started_at desc);
alter table public.sr_arena_v203_standings enable row level security;
alter table public.sr_arena_v203_pve_runs enable row level security;
revoke all on public.sr_arena_v203_standings,public.sr_arena_v203_pve_runs from public,anon,authenticated;
grant select,insert,update,delete on public.sr_arena_v203_standings,public.sr_arena_v203_pve_runs to service_role;

-- Preview ticket balance: independent five PvE admissions per KST day.
-- A run is the ticket debit; finishing, abandoning or closing the app never debits twice.
create or replace function public.sr_arena_v205_pve_tickets(p_user uuid)
returns int language sql stable security invoker set search_path='' as $$
 select greatest(0,5-count(*)::int) from public.sr_arena_v203_pve_runs
 where user_id=p_user and started_at>=date_trunc('day',statement_timestamp() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul';
$$;

create or replace function public.sr_arena_v203_placement(p_mode text,p_user uuid,p_season int)
returns jsonb language sql stable security invoker set search_path='' as $$
 with prior as (
  select * from public.sr_arena_v203_standings
  where mode=p_mode and user_id=p_user and season<p_season and played>0 order by season desc limit 1
 ), cohort as (
  select s.user_id, rank() over(order by s.rating desc,s.cleared desc,s.damage_bp desc) as place,
  count(*) over() as cohort_size,
  count(*) over(partition by s.rating,s.cleared,s.damage_bp) as tied
  from public.sr_arena_v203_standings s join prior p on (s.mode,s.season,s.league)=(p.mode,p.season,p.league)
  where s.played>0
 )
 select coalesce((
  select jsonb_build_object('league',greatest(0,least(4,p.league+case
    when c.cohort_size<5 then 0
    when c.place+c.tied-1<=floor(c.cohort_size*0.2) then 1
    when c.place>c.cohort_size-floor(c.cohort_size*0.2) then -1 else 0 end)),
    'previousLeague',p.league,'season',p.season,'rank',c.place,'played',p.played)
  from prior p join cohort c on c.user_id=p.user_id
 ),jsonb_build_object('league',0));
$$;

create or replace function public.sr_arena_v203_record_pvp()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
 insert into public.sr_arena_v203_standings(mode,season,user_id,league,rating,played)
 select 'pvp',new.season,u.user_id,(public.sr_arena_v203_placement('pvp',u.user_id,new.season)->>'league')::int,
  u.rating,1
 from public.sr_arena_v72_ratings u
 where u.season=new.season and u.user_id in (new.challenger,new.defender)
 on conflict(mode,season,user_id) do update set rating=excluded.rating,played=sr_arena_v203_standings.played+1;
 return null;
end $$;
drop trigger if exists sr_arena_v203_record_pvp on public.sr_arena_v72_matches;
create trigger sr_arena_v203_record_pvp after insert on public.sr_arena_v72_matches
 for each row execute function public.sr_arena_v203_record_pvp();

create or replace function public.sr_arena_v203_board(p_user uuid,p_mode text,p_season integer,p_league int)
returns jsonb language sql stable security invoker set search_path='' as $$
 with league as (
  select coalesce(p_league,(select league from public.sr_arena_v203_standings where mode=p_mode and season=p_season and user_id=p_user),
       (public.sr_arena_v203_placement(p_mode,p_user,p_season)->>'league')::int,0) as value
 ), placed as (
  select s.*,p.public_id,p.nickname,p.stage_count,
   rank() over(partition by s.league order by s.rating desc,s.cleared desc,s.damage_bp desc) as place
  from public.sr_arena_v203_standings s join public.sr_arena_v72_profiles p using(user_id)
  where s.mode=p_mode and s.season=p_season and s.played>0 and p.visible
 ), data as (
  select user_id,public_id,place,league,jsonb_build_object('id',public_id,'nickname',nickname,'rating',rating,'rank',place,
    'leagueIndex',league,'stageCount',stage_count,'cleared',cleared,'damageRate',damage_bp/10000.0,'played',played) as row from placed
 ), mine as (
  select * from data where user_id=p_user
 ), top_rows as (
  select d.* from data d,league l where d.league=l.value order by place,public_id limit 30
 ), nearby_rows as (
  select d.* from data d join mine m on m.league=d.league order by abs(d.place-m.place),d.place,d.public_id limit 5
 )
 select jsonb_build_object(
  'rows',coalesce((select jsonb_agg(row order by place,public_id) from top_rows),'[]'::jsonb),
  'nearby',coalesce((select jsonb_agg(row order by place,public_id) from nearby_rows),'[]'::jsonb),
  'me',coalesce((select row from mine),(select jsonb_build_object('id',p.public_id,'nickname',p.nickname,'rating',1000,
    'leagueIndex',(public.sr_arena_v203_placement(p_mode,p_user,p_season)->>'league')::int,
    'stageCount',p.stage_count,'rank',null,'cleared',0,'damageRate',0,'played',0)
   from public.sr_arena_v72_profiles p where p.user_id=p_user and p.visible)),
  'previousAward',nullif(public.sr_arena_v203_placement(p_mode,p_user,p_season),jsonb_build_object('league',0)),
  'remaining',case when p_mode='pvp' then greatest(0,5-(select count(*)::int from public.sr_arena_v72_matches m
    where m.challenger=p_user and m.played_at>=date_trunc('day',statement_timestamp() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul')) when p_mode='pve' then public.sr_arena_v205_pve_tickets(p_user) end
 );
$$;

-- Test PvE calendar is intentionally independent from the existing PvP epoch.
create or replace function public.sr_arena_v203_pve_season()
returns integer language sql stable security invoker set search_path='' as $$
 select greatest(0,floor(extract(epoch from (statement_timestamp()-timestamptz '2026-12-13 15:00:00+00'))/1209600)::integer);
$$;

create or replace function public.sr_arena_v203_profile(p_id uuid,p_mode text,p_season integer)
returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('id',p.public_id,'nickname',p.nickname,'stageCount',p.stage_count,
  'rating',coalesce(s.rating,1000),'leagueIndex',coalesce(s.league,(public.sr_arena_v203_placement(p_mode,p.user_id,p_season)->>'league')::int),
  'cleared',coalesce(s.cleared,0),'damageRate',coalesce(s.damage_bp,0)/10000.0,
  'campaign',case when p_mode='pve' then coalesce((
   select campaign from public.sr_arena_v203_pve_runs r
   where r.user_id=p.user_id and r.season=p_season and r.finished_at is not null and r.result ? 'cleared'
   order by (r.result->>'cleared')::int desc,(r.result->>'damageRate')::numeric desc,r.finished_at limit 1
  ),p.campaign) else coalesce(rating.last_campaign,p.campaign) end)
 from public.sr_arena_v72_profiles p
 left join public.sr_arena_v203_standings s on s.mode=p_mode and s.season=p_season and s.user_id=p.user_id
 left join public.sr_arena_v72_ratings rating on rating.season=p_season and rating.user_id=p.user_id and p_mode='pvp'
 where p.visible and p.public_id=p_id;
$$;

create or replace function public.sr_arena_v203_pve_begin(p_user uuid,p_season int,p_campaign jsonb,p_seed bigint,p_seconds int)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare entry public.sr_arena_v203_pve_runs%rowtype;
begin
 if p_season<>public.sr_arena_v203_pve_season() then raise exception 'MATCH_STALE'; end if;
 perform 1 from public.sr_arena_v72_profiles where user_id=p_user and visible for update;
 if not found then raise exception 'NOT_REGISTERED'; end if;
 select * into entry from public.sr_arena_v203_pve_runs where user_id=p_user and season=p_season and finished_at is null
   and started_at>statement_timestamp()-interval '3 minutes' order by started_at desc limit 1;
 if found then raise exception 'PVE_ACTIVE'; end if;
 if public.sr_arena_v205_pve_tickets(p_user)=0 then raise exception 'DAILY_LIMIT'; end if;
 insert into public.sr_arena_v203_pve_runs(user_id,season,campaign,seed,seconds)
 values(p_user,p_season,p_campaign,p_seed,p_seconds) returning * into entry;
 return jsonb_build_object('runId',entry.id,'campaign',entry.campaign,'seed',entry.seed,'seconds',entry.seconds,'remaining',public.sr_arena_v205_pve_tickets(p_user));
end $$;

create or replace function public.sr_arena_v205_pve_abandon(p_user uuid,p_run uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare current_result jsonb;
begin
 select result into current_result from public.sr_arena_v203_pve_runs
  where id=p_run and user_id=p_user for update;
 if not found then raise exception 'MATCH_STALE'; end if;
 if current_result is not null then return current_result; end if;
 current_result:=jsonb_build_object('abandoned',true);
 update public.sr_arena_v203_pve_runs set finished_at=statement_timestamp(),result=current_result
  where id=p_run and user_id=p_user;
 return current_result;
end $$;

create or replace function public.sr_arena_v203_pve_get(p_user uuid,p_run uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare entry public.sr_arena_v203_pve_runs%rowtype;
begin
 select r.* into entry from public.sr_arena_v203_pve_runs r join public.sr_arena_v72_profiles p using(user_id)
  where r.id=p_run and r.user_id=p_user and p.visible;
 if not found or entry.season<>public.sr_arena_v203_pve_season() then raise exception 'MATCH_STALE'; end if;
 if entry.result is not null then return jsonb_build_object('result',entry.result); end if;
 if entry.seconds<60 and entry.started_at + make_interval(secs=>entry.seconds) > statement_timestamp() then raise exception 'PVE_EARLY'; end if;
 if entry.started_at <= statement_timestamp()-interval '3 minutes' then raise exception 'MATCH_STALE'; end if;
 return jsonb_build_object('runId',entry.id,'campaign',entry.campaign,'seed',entry.seed,'seconds',entry.seconds,'startedAt',entry.started_at);
end $$;

create or replace function public.sr_arena_v203_pve_finish(p_user uuid,p_run uuid,p_cleared int,p_damage_bp int)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare entry public.sr_arena_v203_pve_runs%rowtype; payload jsonb; standing public.sr_arena_v203_standings%rowtype;
begin
 -- Lock in the same order as begin; only the owner may settle their run.
 perform 1 from public.sr_arena_v72_profiles where user_id=p_user and visible for update;
 if not found then raise exception 'NOT_REGISTERED'; end if;
 perform 1 from public.sr_arena_v203_pve_runs where id=p_run and user_id=p_user for update;
 payload:=public.sr_arena_v203_pve_get(p_user,p_run);
 if payload ? 'result' then return payload->'result'; end if;
 select * into entry from public.sr_arena_v203_pve_runs where id=p_run and user_id=p_user;
 insert into public.sr_arena_v203_standings(mode,season,user_id,league,cleared,damage_bp,played)
 values('pve',entry.season,p_user,(public.sr_arena_v203_placement('pve',p_user,entry.season)->>'league')::int,p_cleared,p_damage_bp,1)
 on conflict(mode,season,user_id) do update set
   cleared=greatest(sr_arena_v203_standings.cleared,excluded.cleared),
   damage_bp=case when excluded.cleared>sr_arena_v203_standings.cleared then excluded.damage_bp
    when excluded.cleared=sr_arena_v203_standings.cleared then greatest(sr_arena_v203_standings.damage_bp,excluded.damage_bp)
    else sr_arena_v203_standings.damage_bp end,
   played=sr_arena_v203_standings.played+1
 returning * into standing;
 payload:=jsonb_build_object('cleared',p_cleared,'damageRate',p_damage_bp/10000.0,'record',jsonb_build_object(
   'cleared',standing.cleared,'damageRate',standing.damage_bp/10000.0,'leagueIndex',standing.league));
 update public.sr_arena_v203_pve_runs set finished_at=statement_timestamp(),result=payload where id=p_run;
 return payload;
end $$;

create or replace function public.sr_arena_v203_pair(p_user uuid,p_request uuid,p_opponent uuid,p_season integer)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  ev jsonb;
  a public.sr_arena_v72_profiles%rowtype;
  b public.sr_arena_v72_profiles%rowtype;
  rating_a integer;
begin
  if p_season <> public.sr_arena_v72_season() then raise exception 'MATCH_STALE'; end if;
  select * into a from public.sr_arena_v72_profiles where user_id=p_user and visible;
  if not found then raise exception 'NOT_REGISTERED'; end if;
  ev:=public.sr_arena_v72_existing(p_user,p_request);
  if ev is not null then return ev; end if;
  if exists(select from public.sr_arena_v72_matches where challenger=p_user and request_id=p_request) then
    raise exception 'NO_OPPONENT';
  end if;
  if exists(select from public.sr_arena_v72_matches where challenger=p_user and played_at>now()-interval '25 seconds') then
    raise exception 'COOLDOWN';
  end if;
  if (select count(*) from public.sr_arena_v72_matches where challenger=p_user
      and played_at>=date_trunc('day',statement_timestamp() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul'
    )>=5 then raise exception 'DAILY_LIMIT'; end if;
  rating_a:=coalesce((select rating from public.sr_arena_v72_ratings where season=p_season and user_id=p_user),1000);
  select p.* into b from public.sr_arena_v72_profiles p
  left join public.sr_arena_v72_ratings r on r.user_id=p.user_id and r.season=p_season
  where p.visible and p.user_id<>p_user and (p_opponent is null or p.public_id=p_opponent)
    and abs(coalesce(r.rating,1000)-rating_a)<=350
    and not exists(select from public.sr_arena_v72_matches m
      where ((m.challenger=p_user and m.defender=p.user_id) or (m.challenger=p.user_id and m.defender=p_user))
        and m.played_at>now()-interval '6 hours')
  order by abs(coalesce(r.rating,1000)-rating_a),p.updated_at desc,p.public_id limit 1;
  if not found then raise exception 'NO_OPPONENT'; end if;
  return jsonb_build_object(
    'first',jsonb_build_object('id',a.public_id,'rev',a.revision,'campaign',a.campaign),
    'second',jsonb_build_object('id',b.public_id,'rev',b.revision,'campaign',b.campaign)
  );
end $$;

create or replace function public.sr_arena_v203_settle(
  p_user uuid,p_request uuid,p_opponent uuid,p_season integer,p_first_rev uuid,p_second_rev uuid,p_result jsonb
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  a public.sr_arena_v72_profiles%rowtype;
  b public.sr_arena_v72_profiles%rowtype;
  b_user uuid;
  a_rating integer;
  b_rating integer;
  actual numeric;
  expected numeric;
  delta integer;
  rating_next integer;
  other_next integer;
  previous jsonb;
  mid uuid;
begin
  if p_season <> public.sr_arena_v72_season() then raise exception 'MATCH_STALE'; end if;
  if p_result is null or p_result->>'winner' is null or p_result->>'winner' not in ('first','second','draw')
      or pg_column_size(p_result)>500000 then raise exception 'MATCH_STALE'; end if;
  select user_id into b_user from public.sr_arena_v72_profiles where public_id=p_opponent;
  if not found or b_user=p_user then raise exception 'NO_OPPONENT'; end if;
  -- Stable lock order across both players serializes overlapping settlements.
  perform 1 from public.sr_arena_v72_profiles where user_id in (p_user,b_user) order by user_id for update;
  select * into a from public.sr_arena_v72_profiles where user_id=p_user and visible;
  if not found then raise exception 'NOT_REGISTERED'; end if;
  select * into b from public.sr_arena_v72_profiles where user_id=b_user and visible;
  if not found then raise exception 'NO_OPPONENT'; end if;
  previous:=public.sr_arena_v72_existing(p_user,p_request);
  if previous is not null then return previous; end if;
  if exists(select from public.sr_arena_v72_matches where challenger=p_user and request_id=p_request) then
    raise exception 'NO_OPPONENT';
  end if;
  if a.revision is distinct from p_first_rev or b.revision is distinct from p_second_rev then raise exception 'MATCH_STALE'; end if;
  if exists(select from public.sr_arena_v72_matches where challenger=p_user and played_at>now()-interval '25 seconds') then
    raise exception 'COOLDOWN';
  end if;
  if exists(select from public.sr_arena_v72_matches where
      ((challenger=p_user and defender=b.user_id) or (challenger=b.user_id and defender=p_user))
      and played_at>now()-interval '6 hours') then raise exception 'ALREADY_PLAYED'; end if;
  if (select count(*) from public.sr_arena_v72_matches where challenger=p_user and played_at>=date_trunc('day',statement_timestamp() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul')>=5 then
    raise exception 'DAILY_LIMIT';
  end if;
  insert into public.sr_arena_v72_ratings(season,user_id) values(p_season,a.user_id),(p_season,b.user_id) on conflict do nothing;
  select rating into a_rating from public.sr_arena_v72_ratings where season=p_season and user_id=a.user_id;
  select rating into b_rating from public.sr_arena_v72_ratings where season=p_season and user_id=b.user_id;
  if abs(a_rating-b_rating)>350 then raise exception 'NO_OPPONENT'; end if;
  actual:=case p_result->>'winner' when 'first' then 1 when 'second' then 0 else 0.5 end;
  expected:=1/(1+power(10::numeric,(b_rating-a_rating)/400::numeric));
  delta:=case when actual=0.5 then 0 else round(32*(actual-expected))::integer end;
  rating_next:=greatest(100,least(5000,a_rating+delta));
  other_next:=greatest(100,least(5000,b_rating-delta));
  update public.sr_arena_v72_ratings set rating=rating_next,peak=greatest(peak,rating_next),
    played=played+1,wins=wins+case when actual=1 then 1 else 0 end,last_campaign=a.campaign
    where season=p_season and user_id=a.user_id;
  update public.sr_arena_v72_ratings set rating=other_next,peak=greatest(peak,other_next),
    played=played+1,wins=wins+case when actual=0 then 1 else 0 end,last_campaign=b.campaign
    where season=p_season and user_id=b.user_id;
  insert into public.sr_arena_v72_matches(challenger,defender,request_id,season,result,rating_after)
    values(a.user_id,b.user_id,p_request,p_season,p_result,rating_next) returning id into mid;
  return jsonb_build_object('settled',true,'id',mid,'rating',rating_next,'result',p_result,
    'leagueIndex',(select league from public.sr_arena_v203_standings where mode='pvp' and season=p_season and user_id=p_user),
    'remaining',greatest(0,5-(select count(*)::int from public.sr_arena_v72_matches where challenger=p_user and played_at>=date_trunc('day',statement_timestamp() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul')),
    'opponent',jsonb_build_object('id',b.public_id,'nickname',b.nickname));
end $$;

revoke execute on function public.sr_arena_v205_pve_tickets(uuid),public.sr_arena_v205_pve_abandon(uuid,uuid),public.sr_arena_v203_placement(text,uuid,int),
  public.sr_arena_v203_record_pvp(),
  public.sr_arena_v203_board(uuid,text,int,int),
  public.sr_arena_v203_pve_begin(uuid,int,jsonb,bigint,int),
  public.sr_arena_v203_pve_get(uuid,uuid),
  public.sr_arena_v203_pve_finish(uuid,uuid,int,int),
  public.sr_arena_v203_pve_season(),public.sr_arena_v203_profile(uuid,text,int),
  public.sr_arena_v203_pair(uuid,uuid,uuid,int),public.sr_arena_v203_settle(uuid,uuid,uuid,int,uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.sr_arena_v205_pve_tickets(uuid),public.sr_arena_v205_pve_abandon(uuid,uuid),public.sr_arena_v203_placement(text,uuid,int),
  public.sr_arena_v203_record_pvp(),
  public.sr_arena_v203_board(uuid,text,int,int),
  public.sr_arena_v203_pve_begin(uuid,int,jsonb,bigint,int),
  public.sr_arena_v203_pve_get(uuid,uuid),
  public.sr_arena_v203_pve_finish(uuid,uuid,int,int),
  public.sr_arena_v203_pve_season(),public.sr_arena_v203_profile(uuid,text,int),
  public.sr_arena_v203_pair(uuid,uuid,uuid,int),public.sr_arena_v203_settle(uuid,uuid,uuid,int,uuid,uuid,jsonb) to service_role;

commit;
