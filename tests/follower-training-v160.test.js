import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeGrowth,promoteTrainedFollower,followerLevelRequiredXp,FOLLOWER_MAX_LEVEL_XP,followerTraining,followerTrainingMaterials,trainFollower,battleUnits,abilityValues,followerSectorStats,setFollowerTrainingLock} from '../src/games/star-breaker/core/growthV31.js';
import {strongestFollower} from '../src/followerHangarV93.js';
import {convertSectorShots,sectorBands} from '../src/games/star-breaker/core/combatModules.js';
import {ringSlotMultiplier} from '../src/games/star-breaker/core/slotLayouts.js';
const unit=(id,type='red',extra={})=>({id,type,...extra});
test('30-level follower XP totals exactly 500 and increases at every level',()=>{
 const costs=Array.from({length:29},(_,i)=>followerLevelRequiredXp(i+2));
 assert.equal(FOLLOWER_MAX_LEVEL_XP,3500);
 assert.equal(costs.reduce((a,b)=>a+b,0),500);
 assert.deepEqual(costs.slice(20,24),[23,24,26,27]);
 assert.ok(costs.every((n,i)=>!i||n>costs[i-1]));
 assert.equal(followerTraining({levelXp:499}).level,29);
 assert.deepEqual(followerTraining({levelXp:500}),{total:500,level:30,xp:0,required:0,rank:0,maxLevel:30,xpCap:500,ready:true});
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

test('Lv.30 and Lv.50 are promotion gates; Lv.70 is final with no third promotion',()=>{
 const costs=Array.from({length:69},(_,i)=>followerLevelRequiredXp(i+2));
 assert.ok(costs.every((cost,i)=>!i||cost>costs[i-1]));
 assert.equal(costs.slice(29,49).reduce((a,b)=>a+b,0),1000);
 assert.equal(costs.slice(49).reduce((a,b)=>a+b,0),2000);
 const target=unit('target','yellow',{levelXp:500}), materials=Array.from({length:3001},(_,i)=>unit('new-'+i,i%2?'yellow':'orange'));
 let p=normalizeGrowth({followers:[target,...materials],formation:['target'],equipped:['target']});
 const ids=(start,end)=>materials.slice(start,end).map(u=>u.id);
 const state=()=>followerTraining(p.followers[0]);
 assert.deepEqual(trainFollower(p,'target',ids(0,1)),p);
 p=promoteTrainedFollower(p,'target',0);
 assert.equal(p.followers.length,3002);
 assert.equal(p.ascensionsDone,1);
 assert.equal(state().level,30);assert.equal(state().required,40);
 assert.deepEqual(promoteTrainedFollower(p,'target',0),p);
 assert.deepEqual(promoteTrainedFollower(p,'target',1),p);
 assert.deepEqual(trainFollower(p,'target',ids(0,1001)),p);
 p=trainFollower(p,'target',ids(0,1000));
 assert.equal(state().level,50);assert.equal(state().total,1500);assert.equal(state().ready,true);
 assert.deepEqual(trainFollower(p,'target',ids(1000,1001)),p);
 p=promoteTrainedFollower(p,'target',1);
 assert.equal(state().level,50);assert.equal(state().required,90);
 p=trainFollower(p,'target',ids(1000,3000));
 assert.equal(state().level,70);assert.equal(state().total,3500);assert.equal(state().ready,false);
 assert.deepEqual(promoteTrainedFollower(p,'target',2),p);
 assert.deepEqual(trainFollower(p,'target',ids(3000,3001)),p);
 assert.equal(p.ascensionsDone,2);
 assert.deepEqual(p.formation.slice(0,1),['target']);
 assert.equal(normalizeGrowth(JSON.parse(JSON.stringify(p))).followers[0].levelXp,3500);
});
