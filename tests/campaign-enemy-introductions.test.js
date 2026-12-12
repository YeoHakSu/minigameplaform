import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import {campaignEnemyIntroductions} from '../src/games/star-breaker/core/campaignEnemyIntroductions.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const game=(stage,campaignTrial=0)=>new GameEngine({width:390,height:650,getContext:()=>({})},{campaignStage:stage,campaignTrial});
const opened={20:['fast'],25:['fast'],30:['tank'],35:['tank','cluster'],40:['cluster'],45:['rush'],50:['rush'],55:['armor'],60:['armor']};
test('campaign enemy opening is fixed to two numbered stages per special kind',()=>{
 for(let stage=1;stage<=500;stage++)assert.deepEqual(campaignEnemyIntroductions(stage),opened[stage]??[]);
});
test('each fresh attempt spawns and announces the real featured enemies on the first frame',()=>{
 for(const [stage,kinds] of Object.entries(opened))for(let run=0;run<2;run++){
  const g=game(Number(stage));g.state.start();
  g.update(1/60);
  assert.deepEqual(g.takeOpeningEnemyNotice(),kinds);
  assert.equal(g.state.paused,false);
  assert.equal(g.enemies.length,kinds.includes('cluster')?3:1);
  assert.ok(g.enemies.every(e=>!g.targetVisible(e)));
  for(const kind of kinds)assert.ok(g.enemies.some(e=>e.type===kind||e.milestoneVariant===kind));
  if(kinds.includes('armor'))assert.equal(g.enemies[0].trialArmor,3);
  g.update(1/60);
  assert.equal(g.takeOpeningEnemyNotice(),null);
 }
});
test('opening notice is not replayed on resume and never activates in dungeons or other stages',()=>{
 for(const [stage,trial] of [[21,0],[65,0],[55,1]]){
  const g=game(stage,trial);g.state.start();g.update(.01);
  assert.equal(g.takeOpeningEnemyNotice(),null);
 }
 const g=game(55);g.state.start();g.update(.01);
 const loaded=game(55);loaded.restore(g.snapshot());loaded.resume();loaded.update(.01);
 assert.equal(loaded.takeOpeningEnemyNotice(),null);
 assert.equal(loaded.enemies.length,1);
});
