import test from 'node:test';
import assert from 'node:assert/strict';
import {createArenaHandler} from '../api/arena.js';
import {PVE_TEST_RULES,replayArenaPve} from '../src/arenaPveCombatV203.js';

const user='11111111-1111-1111-1111-111111111111';
const runId='33333333-3333-3333-3333-333333333333';
const publicId='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
const env={SUPABASE_URL:'https://example.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'server-test-key'};
const profile={campaign:{clear:[1,2,5,15],arenaPresetsV203:{tutorial:6,rows:[
 {id:0},{id:2,layout:{formation:['owned'],ringLayouts:['starter',null],ringCopies:[0,0],ringRotationSteps:[1,0]}}]},
 battleSkillLoadout:['orbital'],
 labV50:{'skill:orbital':1,'boost:damage':12,pierceChance:4,active:{secret:'untrusted'}},
 growth:{followers:[{id:'owned',type:'red',xp:0,stars:0}],slotPoolV96:true,slotInventory:{starter:1},slotGachaV65:true,
   ringLayouts:['starter',null],formation:[],equipped:[],partsV48:true,partInventory:[[{id:'hidden-gear',key:'first',quality:30}]],partEquipped:['hidden-gear']}}};
function setup(rpc,testProfile=profile) {
 const calls=[];
 const client={
  from(){return {select(){return {eq(){return {maybeSingle:async()=>({data:{profile:testProfile}})}}}}}},
  auth:{async getUser(token){return token==='valid'?{data:{user:{id:user}}}:{error:true};}},
  async rpc(name,params){calls.push({name,params});return rpc(name,params);}
 };
 const handler=createArenaHandler({env,makeClient:()=>client});
 return {calls,request:async(action,body,token='valid')=>{
  const res={setHeader(){},status(status){this.statusCode=status;return this;},json(v){this.body=v;return this;}};
  await handler({method:body?'POST':'GET',url:'/api/arena?action='+action,body,headers:token?{authorization:'Bearer '+token}:{}},res);
  return res;
 }};
}
test('ranked PvE locks cloud preset and canonical settings, never trusts supplied score',async()=>{
 let begin;
 const h=setup((name,p)=>{
  assert.equal(p.p_user,user);
  if(name.endsWith('_begin')){
   begin={runId,campaign:p.p_campaign,seed:p.p_seed,seconds:p.p_seconds,startedAt:new Date(Date.now()-65_000).toISOString()};
   return {data:begin};
  }
  if(name.endsWith('_get'))return {data:begin};
  assert.match(name,/_finish$/);
  return {data:{cleared:p.p_cleared,damageRate:p.p_damage_bp/10000}};
 });
 const start=await h.request('pveBegin',{presetId:2,seed:0,campaign:{xp:999999},score:999});
 assert.equal(start.statusCode,200);
 assert.equal(start.body.seconds,PVE_TEST_RULES.seconds);
 assert.ok(Number.isInteger(start.body.seed));
 assert.equal(start.body.campaign.growth.ringRotationSteps[0],1);
 assert.equal(start.body.campaign.growth.formation[0],'follower-1');
 assert.deepEqual(start.body.campaign.growth.partEquipped,[]);
 assert.equal(start.body.campaign.labV50['boost:damage'],12);
 assert.equal(start.body.campaign.labV50.active,undefined);
 assert.ok(!JSON.stringify(start.body).includes('hidden-gear'));
 const actions=[{frame:0,aim:30},{frame:500,aim:140}];
 const finish=await h.request('pveFinish',{runId,actions,cleared:1000,damageRate:1,userId:publicId});
 const actual=replayArenaPve({campaign:begin.campaign,seed:begin.seed,actions});
 assert.deepEqual(finish.body,{cleared:actual.cleared,damageRate:Math.round(actual.damageRate*10000)/10000});
 assert.equal(h.calls.at(-1).params.p_run,runId);
});
test('ranked PvE rejects anonymous players, tutorial players and malformed controls before any writes',async()=>{
 const h=setup(()=>assert.fail('unexpected db RPC'),{...profile,campaign:{...profile.campaign,arenaPresetsV203:{...profile.campaign.arenaPresetsV203,tutorial:4}}});
 assert.equal((await h.request('pveBegin',{presetId:2},null)).statusCode,401);
 assert.equal((await h.request('pveBegin',{presetId:2})).body.code,'ARENA_TUTORIAL');
 for(const actions of [[{frame:0,aim:-1}],[{frame:0,aim:90},{frame:0,aim:100}],[{frame:PVE_TEST_RULES.hz*PVE_TEST_RULES.seconds,aim:1}],[{frame:0,aim:1,score:4}],[{frame:1,skill:'invented'}]])
  assert.equal((await h.request('pveFinish',{runId,actions})).body.code,'BAD_REPLAY');
 assert.deepEqual(h.calls,[]);
});
test('season leaderboards keep PvE scores, PvP retries and legacy stage independent',async()=>{
 const h=setup((name,p)=>({data:{remaining:2,rows:[{id:publicId,nickname:'Pilot',rank:1,rating:1190,leagueIndex:1,stageCount:4,cleared:7,damageRate:.2,private:'hidden'}]}}));
 const pvp=await h.request('leaderboard&board=arena');
 const pve=await h.request('leaderboard&board=pve');
 const stage=await h.request('leaderboard&board=stage');
 assert.equal(h.calls[0].params.p_mode,'pvp');
 assert.equal(h.calls[1].params.p_mode,'pve');
 assert.equal(h.calls[2].name,'sr_arena_v72_board');
 assert.equal(pvp.body.remaining,2);
 assert.equal(pve.body.remaining,2);
 assert.equal(pve.body.rows[0].cleared,7);
 assert.equal(pve.body.rows[0].damageRate,.2);
 assert.equal(pve.body.rows[0].league,'silver');
 assert.equal(pve.body.rows[0].private,undefined);
 assert.equal(stage.body.verified,false);
});

test('PvE exit calls only the signed-in user’s abandon RPC, never settlement',async()=>{
 const h=setup((name,p)=>{
  assert.equal(name,'sr_arena_v205_pve_abandon');
  assert.deepEqual(p,{p_user:user,p_run:runId});
  return {data:{abandoned:true}};
 });
 assert.equal((await h.request('pveAbandon',{runId},null)).statusCode,401);
 assert.equal((await h.request('pveAbandon',{runId:'bad'})).statusCode,400);
 assert.deepEqual((await h.request('pveAbandon',{runId,userId:publicId})).body,{abandoned:true});
 assert.equal(h.calls.length,1);
});

test('ranked PvE cannot settle before the recorded speed allows',async()=>{
 const h=setup((name)=>{
  assert.match(name,/_get$/);
  return {data:{campaign:{},seed:1,seconds:60,startedAt:new Date(Date.now()-5_000).toISOString()}};
 });
 const r=await h.request('pveFinish',{runId,actions:[{frame:0,speed:2}]});
 assert.equal(r.body.code,'PVE_EARLY');
 assert.equal(h.calls.length,1);
});
