// Isolated PostgreSQL verification; does not contact any configured database.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {PGlite}=await import(process.env.SR_PGLITE_IMPORT??'@electric-sql/pglite');
const db=new PGlite();
try {
 const sql=name=>readFile(new URL('../supabase/'+name,import.meta.url),'utf8');
 await db.exec('create schema auth; create table auth.users(id uuid primary key); create role anon; create role authenticated; create role service_role bypassrls;');
 await db.exec(await sql('arena-v72.sql'));
 const migration=await sql('arena-v203.sql');
 await db.exec(migration);
 await db.exec(migration); // safe reapply
 const run=(text,values=[])=>db.query(text,values);
 const val=async(text,values)=>Object.values((await run(text,values)).rows[0])[0];
 const season=await val('select public.sr_arena_v72_season()');
 const pveSeason=await val('select public.sr_arena_v203_pve_season()');
 const users=Array.from({length:8},(_,i)=>'10000000-0000-0000-0000-'+String(i+1).padStart(12,'0'));
 const [a,b,c,d,e,f,g,h]=users;
 for (const [i,user] of users.entries()) {
  await run('insert into auth.users values($1)',[user]);
  await val('select public.sr_arena_v72_register($1,$2,$3,$4,$5)',[user,'Pilot '+i,{},i,season]);
 }
 const privilege=await val("select has_function_privilege('authenticated','public.sr_arena_v203_pve_finish(uuid,uuid,integer,integer)','execute')");
 assert.equal(privilege,false);
 assert.equal((await val("select public.sr_arena_v203_board($1,'pve',$2,null)",[a,pveSeason])).me.leagueIndex,0);
 const replay=await val('select public.sr_arena_v203_pve_begin($1,$2,$3,$4,$5)',[a,pveSeason,{},1,30]);
 await assert.rejects(val('select public.sr_arena_v203_pve_get($1,$2)',[a,replay.runId]),/PVE_EARLY/);
 await assert.rejects(val('select public.sr_arena_v203_pve_get($1,$2)',[b,replay.runId]),/MATCH_STALE/);
 await assert.rejects(val('select public.sr_arena_v203_pve_begin($1,$2,$3,$4,$5)',[a,pveSeason,{},1,30]),/PVE_ACTIVE/);
 await run("update public.sr_arena_v203_pve_runs set started_at=now()-interval '31 seconds' where id=$1",[replay.runId]);
 const record=await val('select public.sr_arena_v203_pve_finish($1,$2,$3,$4)',[a,replay.runId,4,1200]);
 assert.equal(record.cleared,4);
 assert.deepEqual(await val('select public.sr_arena_v203_pve_finish($1,$2,$3,$4)',[a,replay.runId,5,9999]),record);
 const pve=await val("select public.sr_arena_v203_board($1,'pve',$2,null)",[a,pveSeason]);
 assert.equal(pve.rows[0].damageRate,.12);
 assert.equal(pve.rows[0].played,1);
 const settlePve=async(player,cleared,damage)=>{
  const runRow=await val('select public.sr_arena_v203_pve_begin($1,$2,$3,$4,$5)',[player,pveSeason,{},1,30]);
  await run("update public.sr_arena_v203_pve_runs set started_at=now()-interval '31 seconds' where id=$1",[runRow.runId]);
  return val('select public.sr_arena_v203_pve_finish($1,$2,$3,$4)',[player,runRow.runId,cleared,damage]);
 };
 assert.equal((await settlePve(a,3,9900)).record.cleared,4);
 await settlePve(b,4,1300);
 await settlePve(c,3,9999);
 await settlePve(d,4,1200);
 const pveSorted=(await val("select public.sr_arena_v203_board($1,'pve',$2,null)",[a,pveSeason])).rows;
 assert.deepEqual(pveSorted.map(row=>[row.cleared,row.damageRate,row.rank]),[[4,.13,1],[4,.12,2],[4,.12,2],[3,.9999,4]]);
 const pveDetail=await val("select public.sr_arena_v203_profile($1,'pve',$2)",[pveSorted[0].id,pveSeason]);
 assert.equal(pveDetail.damageRate,.13);

 assert.equal((await val("select public.sr_arena_v203_board($1,'pvp',$2,null)",[a,season])).rows.length,0);
 assert.equal((await val("select public.sr_arena_v72_board($1,'stage',$2)",[a,season])).rows.length,8);
 for (const [i,user] of users.slice(0,5).entries()) {
  await run("insert into public.sr_arena_v203_standings(mode,season,user_id,league,rating,played) values('pvp',$1,$2,1,$3,1)",[season-1,user,1200-i*20]);
 }
 assert.equal(await val("select (public.sr_arena_v203_placement('pvp',$1,$2)->>'league')::int",[a,season]),2);
 assert.equal(await val("select (public.sr_arena_v203_placement('pvp',$1,$2)->>'league')::int",[e,season]),0);
 assert.equal(await val("select (public.sr_arena_v203_placement('pve',$1,$2)->>'league')::int",[a,pveSeason]),0);
 const own=await val('select public_id from public.sr_arena_v72_profiles where user_id=$1',[a]);
 const publicF=await val('select public_id from public.sr_arena_v72_profiles where user_id=$1',[f]);
 const result={winner:'first',elapsed:22,frames:[]};
 const req='30000000-0000-0000-0000-000000000001';
 const pair=await val('select public.sr_arena_v203_pair($1,$2,$3,$4)',[a,req,publicF,season]);
 assert.equal(pair.first.id,own);
 const settled=await val('select public.sr_arena_v203_settle($1,$2,$3,$4,$5,$6,$7)',[a,req,publicF,season,pair.first.rev,pair.second.rev,result]);
 assert.equal(settled.leagueIndex,2);
 assert.equal(settled.remaining,4);
 assert.equal((await val("select public.sr_arena_v203_board($1,'pvp',$2,null)",[a,season])).rows[0].id,own);
 for (const [i,opponent] of [b,c,d,e].entries()) {
  await run("insert into public.sr_arena_v72_matches(challenger,defender,request_id,season,result,rating_after,played_at) values($1,$2,$3,$4,$5,1000,date_trunc('day',statement_timestamp() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul')",
   [a,opponent,'20000000-0000-0000-0000-'+String(i+1).padStart(12,'0'),season,result]);
 }
 const current=await val("select public.sr_arena_v203_board($1,'pvp',$2,null)",[a,season]);
 assert.equal(current.remaining,0);
 await run("update public.sr_arena_v72_matches set played_at=case when statement_timestamp()-interval '31 seconds' < date_trunc('day',statement_timestamp() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul' then played_at else statement_timestamp()-interval '31 seconds' end where challenger=$1",[a]);
 await assert.rejects(val('select public.sr_arena_v203_pair($1,gen_random_uuid(),$2,$3)',[a,publicF,season]),/DAILY_LIMIT|COOLDOWN/);
 console.log('V203 migration: reapply, permissions, independent rankings, season placement, ranked playback timing, idempotency, and 5/day verified');
} finally { await db.close(); }
