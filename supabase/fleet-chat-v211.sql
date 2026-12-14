-- Requires fleet-v115.sql and fleet-recruitment-v117.sql. Does not touch game saves or rankings.
begin;
create table if not exists sr_fleet_private.chat_messages (
  id bigint generated always as identity primary key,
  fleet_id bigint not null references sr_fleet_private.fleets(id) on delete cascade,
  author uuid not null references auth.users(id) on delete cascade,
  callsign text not null check (char_length(callsign) between 2 and 18),
  body text not null check (char_length(body) between 1 and 200),
  sent_at timestamptz not null default clock_timestamp()
);
create index if not exists sr_fleet_chat_by_fleet on sr_fleet_private.chat_messages(fleet_id,id desc);
create index if not exists sr_fleet_chat_by_author on sr_fleet_private.chat_messages(author,sent_at desc);
alter table sr_fleet_private.chat_messages enable row level security;
revoke all on sr_fleet_private.chat_messages from public, anon, authenticated;

create or replace function public.sr_fleet_chat_v211(p_action text, p_body text default null)
returns jsonb language plpgsql security definer set search_path = pg_catalog, pg_temp
as $body$
declare
  actor uuid := auth.uid();
  member sr_fleet_private.members%rowtype;
  message_body text;
begin
  if actor is null then raise exception 'FLEET_LOGIN_REQUIRED'; end if;
  if p_action is null or p_action not in ('read','send') then raise exception 'FLEET_CHAT_ACTION'; end if;
  if p_action='send' then
    -- One sender lock serializes simultaneous attempts, including reconnects.
    perform pg_advisory_xact_lock(hashtextextended(actor::text,211));
  end if;
  select * into member from sr_fleet_private.members where account_uuid=actor for share;
  if not found then raise exception 'FLEET_NO_MEMBER'; end if;
  if p_action='send' then
    if p_body is null or octet_length(p_body)>800 then raise exception 'FLEET_CHAT_LENGTH'; end if;
    message_body:=btrim(regexp_replace(p_body,'[[:cntrl:]]',' ','g'));
    if char_length(message_body) not between 1 and 200 then raise exception 'FLEET_CHAT_LENGTH'; end if;
    if exists(select 1 from sr_fleet_private.chat_messages
       where author=actor and sent_at>clock_timestamp()-interval '3 seconds') then
      raise exception 'FLEET_CHAT_RATE';
    end if;
    insert into sr_fleet_private.chat_messages(fleet_id,author,callsign,body)
    values(member.fleet_id,actor,member.callsign,message_body);
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id',m.id::text,'callsign',m.callsign,'text',m.body,
      'sentAt',m.sent_at,'self',m.author=actor) order by m.id)
    from (select id,author,callsign,body,sent_at from sr_fleet_private.chat_messages
       where fleet_id=member.fleet_id order by id desc limit 50) m
  ), '[]'::jsonb);
end
$body$;
revoke all on function public.sr_fleet_chat_v211(text,text) from public,anon,authenticated;
grant execute on function public.sr_fleet_chat_v211(text,text) to authenticated;
commit;
