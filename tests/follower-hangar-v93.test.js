import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeGrowth,investAreaFollowerMaterials,areaFollowerUpgrade,battleUnits,setFollowerSlot,equipFollower} from '../src/games/star-breaker/core/growthV31.js';
import {SLOT_LAYOUTS,rollSlotLayout} from '../src/games/star-breaker/core/slotLayouts.js';
import {slotInventoryPage} from '../src/slotInventoryUiV85.js';
import {followerSlotChoices,groupedFollowers,materialAllocation} from '../src/followerHangarV93.js';

const stock=(copies=170)=>normalizeGrowth({ringLayouts:['classic-in','classic-out'],followers:[
 {id:'equipped-1',type:'red'},{id:'equipped-2',type:'red'},{id:'vet-3',type:'red',xp:200,stars:1},
 {id:'blast',type:'orange'},...Array.from({length:copies},(_,i)=>({id:'material-'+i,type:'red'}))],
 equipped:['equipped-1','equipped-2','blast'],formation:['equipped-1','blast',null,'equipped-2',null,null]});

test('five illustrated choices: same-area duplicate is marked and other area is independent',()=>{
 const p=stock(),choose=slot=>followerSlotChoices(p,slot);
 assert.equal(choose(1).length,5);
 assert.equal(choose(1)[0].other,0);
 assert.equal(choose(1)[0].enabled,false);
 assert.equal(choose(3)[0].selected,true);
 assert.equal(choose(3)[0].enabled,true);
 assert.equal(choose(4)[1].enabled,true); // an independent base choice needs no drawn copy
 const withoutOuter=normalizeGrowth({...p,equipped:['equipped-1','blast'],formation:['equipped-1','blast',null,null,null,null]});
 const outer=followerSlotChoices(withoutOuter,3)[0];
 assert.equal(outer.enabled,true);
 assert.equal(setFollowerSlot(withoutOuter,outer.id,3).formation[0],'equipped-1');
});

test('materials are grouped and spend once across independent area progress with actual battle rank',()=>{
 let p=stock(570);
 assert.equal(groupedFollowers(p).length,2);
 assert.equal(groupedFollowers(p)[0].quantity,573);
 assert.equal(materialAllocation(p,'red',0).available,570);
 p=investAreaFollowerMaterials(p,'red',0,460);
 p=investAreaFollowerMaterials(p,'red',1,70);
 assert.equal(materialAllocation(p,'red',0).available,40);
 assert.equal(areaFollowerUpgrade(p,'red',0).progress,460);
 assert.equal(areaFollowerUpgrade(p,'red',1).progress,70);
 p=investAreaFollowerMaterials(p,'red',0,40);
 assert.deepEqual(areaFollowerUpgrade(p,'red',0),{rank:1,progress:0});
 assert.deepEqual(areaFollowerUpgrade(p,'red',1),{rank:0,progress:70});
 p=investAreaFollowerMaterials(p,'red',1,30); // cannot double-spend the 40 red copies already used
 assert.equal(areaFollowerUpgrade(p,'red',1).progress,70);
 assert.deepEqual(battleUnits(normalizeGrowth(JSON.parse(JSON.stringify(p)))).filter(u=>u.type==='red').map(u=>[u.slot,u.stars]),[[0,1],[3,0]]);
 assert.ok(p.followers.some(x=>x.id==='vet-3'&&x.stars===1));
 assert.equal(p.ascensionMaterialsUsed,570);
});

test('investment cannot consume the sole representative or existing ascended units',()=>{
 const p=normalizeGrowth({followers:[{type:'red',id:'only'}]});
 assert.equal(materialAllocation(p,'red',0).available,0);
 assert.equal(investAreaFollowerMaterials(p,'red',0,1).followers.length,1);
});

test('single full circle is legacy-only, two and three sector variants still roll, all grades remain filterable',()=>{
 assert.equal(SLOT_LAYOUTS.find(i=>i.id==='full').weight,0);
 assert.ok(SLOT_LAYOUTS.find(i=>i.id==='balanced').weight>0);
 assert.equal(rollSlotLayout(()=>.99999),'mythic-cross');
 const p=normalizeGrowth({slotGachaV65:true,ringLayouts:['full',null],slotInventory:{full:2,starter:9}});
 assert.equal(p.ringLayouts[0],'full');
 assert.equal(slotInventoryPage(p.slotInventory,0,4).total,9);
 assert.equal(slotInventoryPage(p.slotInventory,0,12).total,2);
});

test('zero draws: five base choices are free in each area, stay in battle on reload and grant no materials',()=>{
 let p=normalizeGrowth({ringLayouts:['classic-in','classic-out'],followers:[]});
 assert.ok([0,3].every(slot=>followerSlotChoices(p,slot).filter(choice=>choice.enabled).length===5));
 for(const slot of [0,3])p=setFollowerSlot(p,followerSlotChoices(p,slot)[1].id,slot);
 p=normalizeGrowth(JSON.parse(JSON.stringify(p)));
 assert.deepEqual(battleUnits(p).map(u=>[u.slot,u.type]),[[0,'orange'],[3,'orange']]);
 assert.equal(followerSlotChoices(p,1)[1].enabled,false);
 assert.equal(followerSlotChoices(p,4)[1].enabled,false);
 assert.equal(materialAllocation(p,'orange',0).available,0);
 assert.equal(p.followers.length,0);
 assert.deepEqual(battleUnits(equipFollower(p,p.formation[0])).map(u=>[u.slot,u.type]),[[3,'orange']]);
});

test('promoted picker rows offer spare instances and report equipped copies without moving them',async()=>{
 const {promotedSlotCandidates}=await import('../src/followerHangarV93.js');
 const p=normalizeGrowth({ringLayouts:['classic-in','classic-out'],equipped:['installed'],formation:['installed',null,null,null,null,null],followers:[
  {id:'installed',type:'red',stars:2,levelXp:1600},{id:'best',type:'red',stars:2,levelXp:1700},
  {id:'spare',type:'red',stars:1,levelXp:550},{id:'standard',type:'red'}]});
 const rows=promotedSlotCandidates(p,3,'red');
 assert.deepEqual(rows.map(r=>[r.id,r.rank,r.fitted,r.enabled]),[['best',2,-1,true],['spare',1,-1,true],['installed',2,0,false]]);
 assert.equal(followerSlotChoices(p,3)[0].id,'best');
 assert.equal(setFollowerSlot(p,'spare',3).formation[0],'installed');
 assert.equal(setFollowerSlot(p,'spare',3).formation[3],'spare');
 if(p.ringLayouts[0])assert(promotedSlotCandidates(p,1,'red').every(r=>!r.enabled));
});

test('same-type picker includes unpromoted copies and never moves a fitted one',async()=>{
 const {slotFollowerCandidates}=await import('../src/followerHangarV93.js');
 const p=normalizeGrowth({ringLayouts:['classic-in','classic-out'],formation:['fitted',null,null,null,null,null],equipped:['fitted'],followers:[
  {id:'fitted',type:'red',stars:1},{id:'basic',type:'red',stars:0},{id:'other',type:'orange'}]});
 assert.deepEqual(slotFollowerCandidates(p,3,'red').map(r=>[r.id,r.rank,r.enabled]),[['basic',0,true],['fitted',1,false]]);
 assert.equal(setFollowerSlot(p,'basic',3).formation[0],'fitted');
});
