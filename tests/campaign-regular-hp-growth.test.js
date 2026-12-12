import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {stageScale} from '../src/games/star-breaker/core/campaignV30.js';
import {campaignEnemyTier,campaignPressure,ENEMY_BASE_HP,enemyScales,FIRST_BOSS_TIME,BOSS_INTERVAL} from '../src/games/star-breaker/core/balance.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const engine=(stage,trial=0)=>new GameEngine({width:390,height:844,getContext:()=>({})},{campaignStage:stage,campaignTrial:trial});
test('every campaign stage keeps its opening HP and softens only the later HP growth by 20%',()=>{
 let last=[];
 for(let stage=1;stage<=500;stage++){
  const now=[];
  for(let kills=0;kills<=6;kills++){
   const base=stageScale(stage).hp*campaignPressure(stage).enemyHp;
   const old=enemyScales(FIRST_BOSS_TIME+kills*BOSS_INTERVAL,FIRST_BOSS_TIME);
   const next=campaignEnemyTier(kills).scales;
   assert.deepEqual(next,{...old,hp:1+(old.hp-1)*.8});
   const hp=Math.max(1,Math.round(base*next.hp));
   if(kills===0)assert.equal(hp,Math.max(1,Math.round(base*old.hp)));
   if(stage>1)assert.ok(hp>=last[kills]);
   if(kills>0)assert.ok(hp>=now[kills-1]);
   now.push(hp);
   if([1,2,3,100,500].includes(stage)){
    const g=engine(stage);g.bossKills=kills;g.spawnEnemy({type:'normal'});
    assert.equal(g.enemies.at(-1).hp,hp*ENEMY_BASE_HP.normal);
   }
  }
  last=now;
 }
});

test('hard and very hard brackets only multiply spawn density',async()=>{
 const {campaignDifficultySpawnFactor,campaignBaseRegularDensity}=await import('../src/games/star-breaker/core/balance.js');
 for(let ch=1;ch<=50;ch++){
  const step=Math.min(5,Math.ceil(ch/2));
  for(const [suffix,amount] of [[1,1],[5,(10+step)/10],[10,(10+2*step)/10]]){
   const stage=(ch-1)*10+suffix,factor=campaignDifficultySpawnFactor(stage);
   const early=Math.min(99,stage-1)/99,late=Math.max(0,stage-100)/400;
   const p=campaignPressure(stage);
   assert.equal(factor,amount);
   assert.equal(p.density,campaignBaseRegularDensity(stage)*amount);
   assert.equal(p.enemyHp,1+.75*early**1.6+.70*late);
   assert.equal(p.bossHp,1+.42*early**1.6+.45*late);
  }
 }
});
