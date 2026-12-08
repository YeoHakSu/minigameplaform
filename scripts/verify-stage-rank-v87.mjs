// Isolated in-memory PostgreSQL via PGlite. No network, credentials, or deployed database.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { createArenaHandler, stageCountFor } from '../api/arena.js';

const db=new PGlite();
const players=Array.from({length:4},(_,i)=>`00000000-0000-4000-8000-00000000000${i+1}`);
const [a,b,hidden,unlisted]=players;
const sql=async path=>db.exec(await readFile(new URL('../supabase/'+path,import.meta.url),'utf8'));
const scalar=async (q,p=[])=>Object.values((await db.query(q,p)).rows[0])[0];

async function save(id, campaign) {
 await db.transaction(async tx=>{
   await tx.exec('set local role authenticated');
   await tx.query("select set_config('request.jwt.claim.sub',$1,true)",[id]);
   await tx.query("insert into public.star_rush_saves(user_id,profile) values ($1,$2) on conflict(user_id) do update set profile=excluded.profile",[id,JSON.stringify({campaign})]);
 });
}
function res(){return {setHeader(){},status(n){this.code=n;return this;},json(body){this.body=body;return this;},end(){return this;}};}
try {
 await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
 create schema auth; create table auth.users (id uuid primary key);
 create function auth.uid() returns uuid language sql stable as
 $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to authenticated;`);
 for(const id of players) await db.query('insert into auth.users values ($1)',[id]);
 await sql('setup.sql'); await sql('arena-v72.sql');
 const season=await scalar('select public.sr_arena_v72_season()');
 const profile='public.sr_arena_v72_profiles';
 const select=`select stage_count,revision,campaign,nickname,visible,updated_at from ${profile} where user_id=$1`;
 for(const [id,name] of [[a,'Pilot One'],[b,'Pilot Two'],[hidden,'Hidden Player']]) {
   await db.query("select public.sr_arena_v72_register($1,$2,$3,1,$4)",[id,name,JSON.stringify({xp:4}),season]);
   await save(id,{clear:[1,2]});
 }
 await db.query("select public.sr_arena_v72_withdraw($1)",[hidden]);
 await save(unlisted,{clear:[500]});
 const before=(await db.query(select,[a])).rows[0];
 assert.equal(before.stage_count,1);
 await sql('stage-ranking-sync-v87.sql');
 assert.equal(await scalar(`select stage_count from ${profile} where user_id=$1`,[a]),2);
 const testStageShape={clear:[1,1,2,3,0,501,5.5,'45',true,{},[4]],betaV76:false};
 assert.equal(await scalar("select public.sr_stage_count($1::jsonb)",[JSON.stringify(testStageShape)]),stageCountFor({campaign:testStageShape}));
 assert.equal(await scalar("select public.sr_stage_count($1::jsonb)",[JSON.stringify({clear:null,cleared:[499,500]})]),2);
 assert.equal(await scalar("select public.sr_stage_count($1::jsonb)",[JSON.stringify({clear:{bad:true},cleared:[1]})]),0);
 const client={
   auth:{async getUser(token){return token==='fake-a'?{data:{user:{id:a}}}:token==='fake-b'?{data:{user:{id:b}}}:{error:true};}},
   async rpc(name,args){
     try{
       if(!/^sr_arena_v72_[a-z_]+$/.test(name))throw Error('Unsupported test RPC');
       const vals=Object.values(args).map(v=>v && typeof v==='object'?JSON.stringify(v):v);
       const data=await scalar(`select public.${name}(${vals.map((_,i)=>'$'+(i+1)).join(',')})`,vals);
       return {data};
     }catch(error){return {error};}
   }
 };
 const handler=createArenaHandler({env:{SUPABASE_URL:'https://example.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'local-test-only'},
    now:()=>Date.now(),makeClient:()=>client,runMatch:()=>({winner:'first',elapsed:19.4,frames:[]})});
 async function request(url,token,method='GET',body){
   const response=res();
   await handler({method,url,headers:token?{authorization:'Bearer '+token}:{},body},response);
   assert.equal(response.code,200,JSON.stringify(response.body));return response.body;
 }
 const pre=await request('/api/arena?action=leaderboard&board=stage','fake-a');
 assert.equal(pre.me.stageCount,2);
 const expectedOpponent=pre.rows.find(x=>x.nickname==='Pilot Two');
 const match={requestId:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',opponentId:expectedOpponent.id};
 assert.equal((await request('/api/arena?action=match','fake-a','POST',match)).rating,1016);
 assert.equal((await request('/api/arena?action=match','fake-a','POST',match)).rating,1016);
 await save(a,testStageShape);
 await save(b,{clear:[1,2,3,4,5],betaV76:true});
 await save(hidden,{clear:[1,2,3,4]});
 const current=await request('/api/arena?action=leaderboard&board=stage','fake-b');
 assert.deepEqual(current.rows.map(p=>[p.nickname,p.stageCount,p.rank]),[['Pilot One',3,1],['Pilot Two',2,2]]);
 assert.deepEqual((await request('/api/arena?action=leaderboard&board=arena','fake-b')).rows.map(p=>p.rating),[1016,984]);
 assert.deepEqual((await db.query(select,[a])).rows[0],{...before,stage_count:3});
 assert.equal(await scalar(`select stage_count from ${profile} where user_id=$1`,[hidden]),1);
 assert.equal(await scalar(`select count(*)::int from ${profile} where user_id=$1`,[unlisted]),0);
 assert.equal(await scalar("select has_function_privilege('authenticated','public.sr_stage_count(jsonb)','execute')"),false);
 console.log('Two separate test accounts: stage 1→2 backfill→3 after a normal save, anonymous board works, other account sees stage rank, ratings 1016/984 unchanged, request replay idempotent; beta/hidden/unregistered excluded.');
} finally {await db.close();}
