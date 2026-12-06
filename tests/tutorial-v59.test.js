import test from 'node:test';
import assert from 'node:assert/strict';
import {runSpeeds} from '../src/games/star-breaker/core/runProgress.js';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';

test('completed speed research unlocks sequentially and stage grants are grandfathered only',()=>{
 const available=(lvl,clear=[])=>runSpeeds(new Set(),false,{clear,labV50:{battleSpeed:lvl,speedModelV74:true}});
 assert.deepEqual(available(0),[.5,1,2]);
 assert.deepEqual(available(1),[.5,1,2,3]);
 assert.deepEqual(available(2),[.5,1,2,3,4]);
 assert.deepEqual(available(3),[.5,1,2,3,4,5]);
 assert.deepEqual(available(1,[30]),[.5,1,2,3]);
});
test('a stage clears when all seven bosses are defeated even if the final purple boss dies first',()=>{
 globalThis.window??={addEventListener(){},removeEventListener(){}};
 const e=new GameEngine({width:960,height:1200,getContext:()=>({})},{campaignStage:1});
 e.running=true;e.state.start();
 for(let i=0;i<7;i++){e.state.elapsedTime=60+i*30;e.spawnBoss();}
 const bosses=e.enemies.filter(x=>x.isBoss);assert.equal(bosses.length,7);
 e.defeatEnemy(bosses[6]);assert.equal(e.campaignWon,false);
 for(const boss of bosses.slice(0,6))e.defeatEnemy(boss);
 assert.equal(e.bossKills,7);assert.equal(e.campaignWon,true);assert.equal(e.state.gameOver,true);
});
