-- V72 opt-in competitive arena. This migration does not change star_rush_saves.
begin;

create table if not exists public.sr_arena_v72_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  public_id uuid not null unique default gen_random_uuid(),
  nickname text not null check(char_length(nickname) between 2 and 18),
  visible boolean not null default true,
  campaign jsonb not null,
  stage_count integer not null check(stage_count between 0 and 500),
  revision uuid not null default gen_random_uuid(),
  updated_at timestamptz not null default now()
);
create table if not exists public.sr_arena_v72_ratings (
  season integer not null,
  user_id uuid not null references public.sr_arena_v72_profiles(user_id) on delete cascade,
  rating integer not null default 1000 check(rating between 100 and 5000),
  peak integer not null default 1000 check(peak between 100 and 5000),
  played integer not null default 0 check(played >= 0),
  wins integer not null default 0 check(wins >= 0),
  last_campaign jsonb,
  primary key(season,user_id)
);
create table if not exists public.sr_arena_v72_matches (
  id uuid primary key default gen_random_uuid(),
  challenger uuid not null references public.sr_arena_v72_profiles(user_id) on delete cascade,
  defender uuid not null references public.sr_arena_v72_profiles(user_id) on delete cascade,
  request_id uuid not null,
  season integer not null,
  result jsonb not null,
  rating_after integer not null check(rating_after between 100 and 5000),
  played_at timestamptz not null default now(),
  unique(challenger,request_id),
  check (challenger <> defender)
);
create index if not exists sr_arena_v72_stage_sorted on public.sr_arena_v72_profiles(stage_count desc,public_id) where visible;
create index if not exists sr_arena_v72_pts_sorted on public.sr_arena_v72_ratings(season,rating desc);
create index if not exists sr_arena_v72_match_times on public.sr_arena_v72_matches(challenger,played_at desc);
create index if not exists sr_arena_v72_match_reverse on public.sr_arena_v72_matches(defender,played_at desc);
alter table public.sr_arena_v72_profiles enable row level security;
alter table public.sr_arena_v72_ratings enable row level security;
alter table public.sr_arena_v72_matches enable row level security;
revoke all on public.sr_arena_v72_profiles,public.sr_arena_v72_ratings,public.sr_arena_v72_matches from public,anon,authenticated;
grant select,insert,update,delete on public.sr_arena_v72_profiles,public.sr_arena_v72_ratings,public.sr_arena_v72_matches to service_role;

create or replace function public.sr_arena_v72_season() returns integer
language sql stable security invoker set search_path = '' as $$
  select greatest(0,floor(extract(epoch from (statement_timestamp()-timestamptz '2026-12-06 15:00:00+00'))/1209600)::integer);
$$;

create or replace function public.sr_arena_v72_register(p_user uuid,p_nickname text,p_campaign jsonb,p_stage_count integer,p_season integer)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  p public.sr_arena_v72_profiles%rowtype;
  cur_rating integer;
begin
  if p_season <> public.sr_arena_v72_season() then raise exception 'MATCH_STALE'; end if;
  insert into public.sr_arena_v72_profiles as old(user_id,nickname,campaign,stage_count)
  values(p_user,p_nickname,p_campaign,p_stage_count)
  on conflict(user_id) do update set
    nickname=excluded.nickname,campaign=excluded.campaign,stage_count=excluded.stage_count,visible=true,
    revision=case when old.campaign is distinct from excluded.campaign or not old.visible
      then gen_random_uuid() else old.revision end,
    updated_at=now()
  returning * into p;
  select rating into cur_rating from public.sr_arena_v72_ratings where season=p_season and user_id=p_user;
  return jsonb_build_object('id',p.public_id,'nickname',p.nickname,'rating',coalesce(cur_rating,1000),'stageCount',p.stage_count);
end $$;

create or replace function public.sr_arena_v72_withdraw(p_user uuid)
returns void language sql security invoker set search_path = '' as $$
  update public.sr_arena_v72_profiles set visible=false,revision=gen_random_uuid(),updated_at=now()
  where user_id=p_user and visible;
$$;

create or replace function public.sr_arena_v72_board(p_user uuid,p_board text,p_season integer)
returns jsonb language sql stable security invoker set search_path = '' as $$
 with placed as (
   select p.user_id,p.public_id,p.nickname,p.stage_count,coalesce(r.rating,1000) as rating,
     rank() over (order by case when p_board='stage' then p.stage_count else r.rating end desc) as place
   from public.sr_arena_v72_profiles p
   left join public.sr_arena_v72_ratings r on r.user_id=p.user_id and r.season=p_season
   where p.visible and (p_board='stage' or r.played > 0)
 ), data as (
   select user_id,place,public_id,jsonb_build_object('id',public_id,'nickname',nickname,'rating',rating,
     'stageCount',stage_count,'rank',place) as row from placed
 ), mine as (
   select d.place,d.row from data d where d.user_id=p_user
 ), top_rows as (
   select * from data order by place,public_id limit 30
 ), nearby_rows as (
   select d.* from data d cross join mine m order by abs(d.place-m.place),d.place,d.public_id limit 5
 ), award as (
   select jsonb_build_object('season',season,'peak',peak,'played',played) as info
   from public.sr_arena_v72_ratings where user_id=p_user and season=p_season-1 and played>=3
 )
 select jsonb_build_object(
   'rows',coalesce((select jsonb_agg(row order by place,public_id) from top_rows),'[]'::jsonb),
   'nearby',coalesce((select jsonb_agg(row order by place,public_id) from nearby_rows),'[]'::jsonb),
   'me',coalesce((select row from mine),(select jsonb_build_object('id',p.public_id,'nickname',p.nickname,
     'rating',1000,'stageCount',p.stage_count,'rank',null) from public.sr_arena_v72_profiles p where p.user_id=p_user and p.visible)),
   'previousAward',(select info from award)
 );
$$;

create or replace function public.sr_arena_v72_public_profile(p_public_id uuid,p_season integer,p_board text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('id',p.public_id,'nickname',p.nickname,'rating',coalesce(r.rating,1000),'stageCount',p.stage_count,
    'campaign',case when p_board='arena' then coalesce(r.last_campaign,p.campaign) else p.campaign end)
  from public.sr_arena_v72_profiles p
  left join public.sr_arena_v72_ratings r on r.user_id=p.user_id and r.season=p_season
  where p.visible and p.public_id=p_public_id;
$$;

-- Server-only helper: an existing request is returned without awarding again.
create or replace function public.sr_arena_v72_existing(p_user uuid,p_request uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('settled',true,'id',m.id,'rating',m.rating_after,'result',m.result,
    'opponent',jsonb_build_object('id',p.public_id,'nickname',p.nickname))
  from public.sr_arena_v72_matches m
  join public.sr_arena_v72_profiles p on p.user_id=m.defender
  where m.challenger=p_user and m.request_id=p_request and p.visible;
$$;

create or replace function public.sr_arena_v72_pair(p_user uuid,p_request uuid,p_opponent uuid,p_season integer)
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

create or replace function public.sr_arena_v72_settle(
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
  if (select count(*) from public.sr_arena_v72_matches where challenger=p_user and played_at>now()-interval '24 hours')>=20 then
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
    'opponent',jsonb_build_object('id',b.public_id,'nickname',b.nickname));
end $$;

revoke execute on function public.sr_arena_v72_season() from public,anon,authenticated;
revoke execute on function public.sr_arena_v72_register(uuid,text,jsonb,integer,integer) from public,anon,authenticated;
revoke execute on function public.sr_arena_v72_withdraw(uuid) from public,anon,authenticated;
revoke execute on function public.sr_arena_v72_board(uuid,text,integer) from public,anon,authenticated;
revoke execute on function public.sr_arena_v72_public_profile(uuid,integer,text) from public,anon,authenticated;
revoke execute on function public.sr_arena_v72_existing(uuid,uuid) from public,anon,authenticated;
revoke execute on function public.sr_arena_v72_pair(uuid,uuid,uuid,integer) from public,anon,authenticated;
revoke execute on function public.sr_arena_v72_settle(uuid,uuid,uuid,integer,uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.sr_arena_v72_season(),
  public.sr_arena_v72_register(uuid,text,jsonb,integer,integer),public.sr_arena_v72_withdraw(uuid),
  public.sr_arena_v72_board(uuid,text,integer),public.sr_arena_v72_public_profile(uuid,integer,text),
  public.sr_arena_v72_existing(uuid,uuid),public.sr_arena_v72_pair(uuid,uuid,uuid,integer),
  public.sr_arena_v72_settle(uuid,uuid,uuid,integer,uuid,uuid,jsonb) to service_role;

commit;
