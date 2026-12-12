import {test} from 'node:test';
import assert from 'node:assert/strict';
import {campaignEnemyPool,campaignEnemyType,milestoneWave} from '../src/games/star-breaker/core/milestoneWaves.js';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
test('campaign unlocks fast enemies and armored enemies one chapter apart',()=>{
 for(let stage=1;stage<=500;stage++){
  const ch=Math.ceil(stage/10),veryHard=stage%10===0,hard=stage%10===5;
  const expected={normal:true,
   fast:ch>=4||(ch===2&&veryHard)||(ch===3&&(hard||veryHard)),
   tank:ch>=5||(ch===3&&veryHard)||(ch===4&&(hard||veryHard))};
  assert.deepEqual(campaignEnemyPool(stage),expected,String(stage));
  for(const progress of [0,.5,1]){
   const pool=new Set(Array.from({length:100},(_,i)=>campaignEnemyType(stage,(i+.5)/100,progress)));
   assert.deepEqual(['normal','fast','tank'].map(k=>pool.has(k)),Object.values(expected));
  }
 }
});
test('cluster formations keep three ships and may contain unlocked ships in their wings',()=>{
 const random=Math.random;
 for(const [draw,wing] of [[.17,'fast'],[.05,'tank']]){
  const g=new GameEngine({width:390,height:650,getContext:()=>({})},{campaignStage:35});
  try{Math.random=()=>draw;g.spawnCampaignWave(milestoneWave(35));}finally{Math.random=random;}
  assert.deepEqual(g.enemies.map(e=>e.type),[wing,'normal',wing]);
  assert.ok(g.enemies.every(e=>e.milestoneVariant==='cluster'));
 }
});
