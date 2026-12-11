import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeGrowth,followerLevelRequiredXp,FOLLOWER_MAX_LEVEL_XP,followerTraining,followerTrainingMaterials,trainFollower,battleUnits,abilityValues,followerSectorStats,setFollowerTrainingLock} from '../src/games/star-breaker/core/growthV31.js';
import {strongestFollower} from '../src/followerHangarV93.js';
import {convertSectorShots,sectorBands} from '../src/games/star-breaker/core/combatModules.js';
import {ringSlotMultiplier} from '../src/games/star-breaker/core/slotLayouts.js';
const unit=(id,type='red',extra={})=>({id,type,...extra});
test('30-level follower XP totals exactly 500 and increases at every level',()=>{
 const costs=Array.from({length:29},(_,i)=>followerLevelRequiredXp(i+2));
 assert.equal(FOLLOWER_MAX_LEVEL_XP,500);
 assert.deepEqual(costs.slice(20,24),[23,24,26,27]);
 assert.ok(costs.every((n,i)=>!i||n>costs[i-1]));
 assert.equal(followerTraining({levelXp:499}).level,29);
 assert.deepEqual(followerTraining({levelXp:500}),{total:500,level:30,xp:0,required:0});
});
test('spare duplicates remain distinct, cross-type XP works and protects saved assets',()=>{
 const materials=Array.from({length:501},(_,i)=>unit('copy-'+i,i%2?'red':'orange'));
 const raw={ringLayouts:['full',null],followers:[unit('target','homing'),unit('placed'),unit('locked','red',{locked:true}),unit('trained','red',{levelXp:3}),unit('promoted','red',{stars:1}),...materials],
  formation:['placed'],equipped:['placed'],areaFollowerUpgrades:[{red:{rank:2,progress:11}}]};
 const p=normalizeGrowth(raw),picked=materials.slice(0,500).map(u=>u.id);
 assert.equal(followerTrainingMaterials(p,'target').length,501);
 for(const list of [['target'],['placed'],['trained'],['locked'],['promoted'],['copy-1','copy-1'],['copy-1','missing'],materials.map(u=>u.id)])assert.equal(trainFollower(p,'target',list).followers.length,p.followers.length);
 const result=trainFollower(p,'target',picked),saved=normalizeGrowth(JSON.parse(JSON.stringify(result)));
 assert.deepEqual(saved.followers.map(u=>u.id),['target','placed','locked','trained','promoted','copy-500']);
 assert.equal(followerTraining(saved.followers[0]).level,30);
 assert.deepEqual(saved.areaFollowerUpgrades,p.areaFollowerUpgrades);
 assert.deepEqual(saved.formation,p.formation);
 assert.deepEqual(trainFollower(saved,'target',['copy-500']),saved);
 assert.ok(followerTrainingMaterials(setFollowerTrainingLock(saved,'locked',false),'target').some(u=>u.id==='locked'));
 assert.equal([...saved.followers].sort(strongestFollower)[0].id,'promoted');
});
test('the combat collision and detailed preview share exact damage (including homing), preserve old follower bonus',()=>{
 for(const type of ['homing','orange']){
  const base={ringLayouts:['full',null],followers:[unit('placed',type,{xp:30,stars:1})],equipped:['placed'],formation:['placed'],areaFollowerUpgrades:[{[type]:{rank:2,progress:11}}]};
  const p=normalizeGrowth(base),u=battleUnits(p)[0],potency=ringSlotMultiplier(p,0),old=type==='homing'?potency:abilityValues(u,potency).strength;
  assert.equal(followerSectorStats(u,p,0).multiplier,old);
  const advanced=normalizeGrowth({...p,followers:[{...p.followers[0],levelXp:500}]}),advancedUnit=battleUnits(advanced)[0];
  const shot={x:0,y:-200,dx:0,dy:-1,damage:100,sectorPending:true,sectorLayer:0};
  const engine={player:{x:0,y:0},fleet:{units:[advancedUnit]},campaign:{growth:advanced},weaponManager:{projectiles:[shot]},state:{elapsedTime:1}};
  assert.ok(sectorBands(engine)[0].inner<200);
  convertSectorShots(engine);
  const multiplier=followerSectorStats(advancedUnit,advanced,0).multiplier;
  assert.ok(multiplier>old);
  assert.equal(shot.damage,100*multiplier);
 }
});
