import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanNickname,createArenaHandler,snapshotFor,stageCountFor,seasonFor} from '../api/arena.js';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {ringSlotLevel} from '../src/games/star-breaker/core/slotLayouts.js';

const a='11111111-1111-1111-1111-111111111111';
const b='22222222-2222-2222-2222-222222222222';
const requestId='33333333-3333-3333-3333-333333333333';
const env={SUPABASE_URL:'https://example.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'server-test-key'};
const publicA='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
const publicB='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
function res() {
  const out={headers:{},setHeader(k,v){this.headers[k]=v;},status(n){this.statusCode=n;return this;},json(p){this.body=p;return this;},end(){return this;}};
  return out;
}

test('arena opt-in nickname and distinct stage count keep suspicious or invalid input out',()=>{
  assert.equal(cleanNickname(' 베타  참가자 1 '),'베타 참가자 1');
  assert.equal(cleanNickname('secret@example.com'),null);
  assert.equal(cleanNickname('test\nname'),null);
  assert.equal(cleanNickname('x'.repeat(19)),null);
  assert.equal(stageCountFor({campaign:{clear:[1,1,2,0,500,501,'3']}}),3);
  assert.equal(seasonFor(Date.parse('2026-12-07T00:00:00+09:00')).id,0);
  assert.equal(seasonFor(Date.parse('2026-12-21T00:00:00+09:00')).id,1);
});

test('arena publication leaks no save IDs, arbitrary fields, or unequipped equipment',()=>{
  const profile={email:'private@domain.test',campaign:{clear:[1],privateToken:'secret',growth:{
    version:31,partsV48:true,slotGachaV65:true,ringLayouts:['starter',null],slotInventory:{starter:2},ringCopies:[1,0],
    slotLevels:{'starter:1':8},formation:['secretFollower'],equipped:['secretFollower'],
    followers:[{id:'secretFollower',type:'red',stars:1},{id:'privateOther',type:'yellow'}],
    partEquipped:['secretEquip'],partInventory:[[{id:'secretEquip',key:'guard',quality:77},{id:'secretInventory',key:'boss',quality:100}]],
    currency:100000,
  }}};
  const got=snapshotFor(profile);
  const raw=JSON.stringify(got);
  for(const token of ['secret','private','currency','clear']) assert.ok(!raw.includes(token),token);
  assert.deepEqual(got.growth.followers,[{id:'follower-1',type:'red',stars:1,xp:0}]);
  assert.deepEqual(got.growth.partInventory[0],[{id:'gear-1',key:'guard',quality:77,stars:0}]);
  assert.deepEqual(got.growth.slotLevels,{'starter:0':8});
  assert.equal(normalizeCampaign(got).growth.ringLayouts[1],null);
});

test('shared slot indexing preserves equipped ranks without leaking inventory, locks or currency',()=>{
 const source={campaign:{growth:{slotPoolV96:true,slotGachaV65:true,slotShards:999999,ringLayouts:['starter','twin'],ringCopies:[2,4],
  slotInventory:{starter:8,twin:6},slotLevels:{'starter:2':3,'twin:4':7,'starter:5':9},slotLocks:{'starter:5':true},slotReinforcementXp:{'starter:2':7}}}};
 const snapshot=snapshotFor(source),growth=normalizeCampaign(snapshot).growth;
 assert.deepEqual(growth.ringCopies,[0,0]);
 assert.deepEqual([ringSlotLevel(growth,0),ringSlotLevel(growth,1)],[3,7]);
 assert.equal(growth.slotInventory.starter,1);
 assert.equal(growth.slotInventory.twin,1);
 for(const key of ['slotLocks','slotShards','slotReinforcementXp'])assert.equal(snapshot.growth[key],undefined);
});

test('public arena snapshot preserves an intentionally empty inner ring and an upgraded outer ring',()=>{
 const team={campaign:{growth:{slotPoolV96:true,ringLayouts:[null,'mythic-cross'],ringCopies:[0,1],
  slotOuterUnlocked:true,slotInventory:{starter:10,'mythic-cross':3},slotLevels:{'mythic-cross:1':7}}}};
 const g=normalizeCampaign(snapshotFor(team)).growth;
 assert.deepEqual(g.ringLayouts,[null,'mythic-cross']);
 assert.equal(g.slotInventory.starter,0);
 assert.equal(g.slotInventory['mythic-cross'],1);
 assert.equal(ringSlotLevel(g,1),7);
});

test('native origin preflights and missing arena backend fails closed',async()=>{
  const h=createArenaHandler({env:{}});
  const key=res();
  await h({method:'OPTIONS',headers:{origin:'https://localhost'}},key);
  assert.equal(key.statusCode,204);
  assert.equal(key.headers['Access-Control-Allow-Origin'],'https://localhost');
  assert.match(key.headers['Access-Control-Allow-Headers'],/Authorization/);
  assert.equal(key.headers['Access-Control-Allow-Credentials'],undefined);
  const unknown=res();
  await h({method:'OPTIONS',headers:{origin:'https://not-our-site.example'}},unknown);
  assert.equal(unknown.headers['Access-Control-Allow-Origin'],undefined);
  const offline=res();
  await h({method:'GET',headers:{}},offline);
  assert.equal(offline.statusCode,503);
  assert.equal(offline.body.code,'UNAVAILABLE');
});

test('mutating arena RPCs require a verified bearer; ranked score does not come from client',async()=>{
  const calls=[];
  const result={winner:'first',elapsed:22,frames:[]};
  const client={
    from(){return {select(){return {eq(){return {maybeSingle:async()=>({data:{profile:{campaign:{clear:[1,2,5,15],arenaPresetsV203:{tutorial:6},xp:1}}}})}}}}}},
    auth:{async getUser(token){return token==='test-valid'?{data:{user:{id:a}}}:{error:true};}},
    async rpc(name,params){calls.push({name,params});
      if(name.endsWith('_pair')) return {data:{first:{id:publicA,rev:a,campaign:{xp:1}},second:{id:publicB,rev:b,campaign:{xp:2}}}};
      return {data:{id:a,result,rating:1016,opponent:{id:publicB,nickname:'Opponent'}}};
    },
  };
  const h=createArenaHandler({env,makeClient:()=>client,runMatch(x,y){
    assert.equal(x.campaign.xp,1);
    assert.deepEqual(x.campaign.growth.partEquipped,[]);
    assert.deepEqual(y,{campaign:{xp:2}});
    return result;
  }});
  const denied=res();
  await h({method:'POST',url:'/api/arena?action=match',headers:{},body:{requestId}},denied);
  assert.equal(denied.statusCode,401);
  assert.equal(calls.length,0);
  const ok=res();
  await h({method:'POST',url:'/api/arena?action=match',headers:{authorization:'Bearer test-valid'},
    body:{requestId,presetId:0,score:9999,result:{winner:'second'},userId:b}},ok);
  assert.equal(ok.statusCode,200);
  const {replayAppearance,...settling}=calls[1].params.p_result;
  assert.deepEqual(settling,result);
  assert.equal(replayAppearance.second.growth.ringLayouts[1],'classic-out');
  assert.equal(replayAppearance.second.growth.partEquipped,undefined);
  assert.equal(calls[1].params.p_user,a);
  assert.equal(ok.body.rating,1016);
});

test('public stage board projection never exposes extra database fields',async()=>{
  const row={id:publicA,nickname:'Pilot',rank:1,rating:1000,stageCount:4,email:'private',user_id:a,campaign:{private:true}};
  const h=createArenaHandler({env,makeClient:()=>({rpc:async()=>({data:{rows:[row],me:null,nearby:[]}})})});
  const out=res();
  await h({method:'GET',url:'/api/arena?action=leaderboard&board=stage',headers:{}},out);
  assert.equal(out.statusCode,200);
  assert.equal(out.body.verified,false);
  assert.equal(out.body.loadoutsVerified,false);
  assert.deepEqual(out.body.rows[0],{id:publicA,nickname:'Pilot',rank:1,rating:1000,stageCount:4,league:'bronze'});
});
