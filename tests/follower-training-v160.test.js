import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeGrowth,promoteTrainedFollower,followerLevelRequiredXp,FOLLOWER_MAX_LEVEL_XP,followerTraining,followerTrainingMaterials,followerTrainingDamage,trainFollower,battleUnits,abilityValues,followerSectorStats,setFollowerTrainingLock} from '../src/games/star-breaker/core/growthV31.js';
import {strongestFollower} from '../src/followerHangarV93.js';
import {convertSectorShots,sectorBands} from '../src/games/star-breaker/core/combatModules.js';
import {ringSlotMultiplier} from '../src/games/star-breaker/core/slotLayouts.js';
const unit=(id,type='red',extra={})=>({id,type,...extra});
test('Lv.10 follower XP totals exactly 500 and increases at every level',()=>{
 const costs=Array.from({length:9},(_,i)=>followerLevelRequiredXp(i+2));
 assert.equal(FOLLOWER_MAX_LEVEL_XP,3500);
 assert.equal(costs.reduce((a,b)=>a+b,0),500);
 assert.ok(costs.every((n,i)=>!i||n>costs[i-1]));
 assert.equal(followerTraining({levelXp:499}).level,9);
 assert.deepEqual(followerTraining({levelXp:500}),{total:500,level:10,xp:0,required:0,rank:0,maxLevel:10,xpCap:500,ready:true});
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
 assert.equal(followerTraining(saved.followers[0]).level,10);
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
  assert.equal(followerTraining(u).rank,1);
  assert.ok(Math.abs(followerSectorStats(u,p,0).multiplier-old*1.11)<1e-12);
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

test('Lv.10 and Lv.20 promote to Lv.1; Lv.30 is final with the exact requested multipliers',()=>{
 const caps=[10,20,30], totals=[500,1000,2000];
 for(const [rank,cap] of caps.entries()){
  const costs=Array.from({length:cap-1},(_,i)=>followerLevelRequiredXp(i+2,rank));
  assert.ok(costs.every((cost,i)=>!i||cost>costs[i-1]));
  assert.equal(costs.reduce((a,b)=>a+b,0),totals[rank]);
 }
 const target=unit('target','yellow',{levelXp:500}), materials=Array.from({length:3001},(_,i)=>unit('new-'+i,i%2?'yellow':'orange'));
 let p=normalizeGrowth({followers:[target,...materials],formation:['target'],equipped:['target']});
 const ids=(start,end)=>materials.slice(start,end).map(u=>u.id);
 const state=()=>followerTraining(p.followers[0]);
 const damage=()=>followerTrainingDamage(p.followers[0]);
 assert.equal(damage(),1.10);
 assert.deepEqual(trainFollower(p,'target',ids(0,1)),p);
 p=promoteTrainedFollower(p,'target',0);
 assert.equal(p.followers.length,3002);
 assert.equal(p.ascensionsDone,1);
 assert.equal(state().level,1);assert.equal(state().total,0);assert.equal(damage(),1.11);
 assert.deepEqual(promoteTrainedFollower(p,'target',0),p);
 assert.deepEqual(promoteTrainedFollower(p,'target',1),p);
 assert.deepEqual(trainFollower(p,'target',ids(0,1001)),p);
 p=trainFollower(p,'target',ids(0,1000));
 assert.equal(state().level,20);assert.equal(state().total,1000);assert.equal(state().ready,true);
 assert.equal(damage(),1.30);
 assert.deepEqual(trainFollower(p,'target',ids(1000,1001)),p);
 p=promoteTrainedFollower(p,'target',1);
 assert.equal(state().level,1);assert.equal(state().total,0);assert.equal(damage(),1.31);
 p=trainFollower(p,'target',ids(1000,3000));
 assert.equal(state().level,30);assert.equal(state().total,2000);assert.equal(state().ready,false);
 assert.equal(damage(),1.60);
 assert.deepEqual(promoteTrainedFollower(p,'target',2),p);
 assert.deepEqual(trainFollower(p,'target',ids(3000,3001)),p);
 assert.equal(p.ascensionsDone,2);
 assert.deepEqual(p.formation.slice(0,1),['target']);
 const saved=normalizeGrowth(JSON.parse(JSON.stringify(p)));
 assert.equal(saved.followers[0].levelXp,3500);
 assert.equal(followerTrainingDamage(saved.followers[0]),1.60);
 assert.equal(followerTrainingDamage(unit('base')),1.01);
 assert.equal(followerTrainingDamage(unit('level2','red',{levelXp:followerLevelRequiredXp(2)})),1.02);
});
