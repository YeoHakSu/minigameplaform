import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeGrowth,addFollower,equipSlotLayout,unequipSlotLayout,pickSlotGradeMaterials,slotUpgradeQuote,reinforceSlot} from '../src/games/star-breaker/core/growthV31.js';
import {SHARED_SLOT_MAX_STOCK,sameSlotLayoutType} from '../src/games/star-breaker/core/slotLayouts.js';

const now=Date.UTC(2026,11,8,12), save=p=>normalizeGrowth(p,now);

test('same-design migration releases only the outer assignment and preserves each copy, lock, XP, and follower',()=>{
 const p=save({slotPoolV96:true,ringLayouts:['balanced','classic-out'],ringCopies:[0,1],
  slotOuterUnlocked:true,slotInventory:{balanced:2,'classic-out':2},slotLevels:{'classic-out:1':6},
  slotReinforcementXp:{'classic-out:1':3},slotLocks:{'classic-out:1':true},
  followers:[{type:'red',id:'in'},{type:'orange',id:'out'}],equipped:['in','out'],formation:['in',null,null,'out']});
 assert.equal(sameSlotLayoutType('balanced','classic-out'),true);
 assert.deepEqual(p.ringLayouts,['balanced',null]);
 assert.deepEqual(p.equipped,['in']);assert.deepEqual(p.followers.map(u=>u.id),['in','out']);
 assert.equal(p.slotInventory['classic-out'],2);
 assert.equal(p.slotLevels['classic-out:1'],6);assert.equal(p.slotReinforcementXp['classic-out:1'],3);
 assert.equal(p.slotLocks['classic-out:1'],true);
 assert.deepEqual(equipSlotLayout(p,1,'classic-out',now,1),p);
 assert.deepEqual(save(JSON.parse(JSON.stringify(p))),p);
});

test('locked equipped copy can be unequipped in either ring and stays owned; emptiness survives reload',()=>{
 let p=save({slotPoolV96:true,ringLayouts:['starter','twin'],ringCopies:[1,1],
   slotOuterUnlocked:true,slotInventory:{starter:2,twin:2},slotLevels:{'starter:1':4,'twin:1':8},
   slotReinforcementXp:{'starter:1':2},slotLocks:{'starter:1':true,'twin:1':true}});
 p=addFollower(addFollower(p,'red'),'orange');
 const innerOff=unequipSlotLayout(p,0,now);
 assert.deepEqual(innerOff.ringLayouts,[null,'twin']);
 assert.deepEqual(innerOff.formation.slice(0,3),Array(3).fill(null));
 assert.deepEqual(innerOff.formation.slice(3),p.formation.slice(3));
 const allOff=unequipSlotLayout(innerOff,1,now);
 assert.deepEqual(allOff.ringLayouts,[null,null]);assert.deepEqual(allOff.equipped,[]);
 for(const key of ['slotInventory','slotLevels','slotLocks','slotReinforcementXp','followers'])assert.deepEqual(allOff[key],p[key]);
 assert.deepEqual(save(JSON.parse(JSON.stringify(allOff))),allOff);
});

test('grade-wide selection remains bounded by XP cap, excludes protected copies and leaves surplus in inventory',()=>{
 const p=save({slotPoolV96:true,ringLayouts:['balanced','starter'],ringCopies:[0,0],slotOuterUnlocked:true,
   slotInventory:{balanced:2,starter:SHARED_SLOT_MAX_STOCK,twin:350},slotLocks:{'starter:1':true}});
 const pre=pickSlotGradeMaterials(p,'balanced',0,4);
 assert.equal(pre.eligibleCount,SHARED_SLOT_MAX_STOCK+350-2);
 assert.equal(pre.materials.length,slotUpgradeQuote(p,'balanced',0).remainingToMax);
 assert.equal(pre.omittedCount,pre.eligibleCount-pre.materials.length);
 assert.ok(pre.materials.every(item=>item.id==='starter'&&item.copy>1));
 assert.equal(reinforceSlot(p,'balanced',0,[...pre.materials,{id:'twin',copy:0}],now).result,null);
 const done=reinforceSlot(p,'balanced',0,pre.materials,now);
 assert.equal(done.result.level,10);
 assert.equal(done.growth.slotInventory.starter,SHARED_SLOT_MAX_STOCK-pre.materials.length);
 assert.deepEqual(done.growth.slotLocks,{'starter:1':true});
});
