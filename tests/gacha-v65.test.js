import assert from 'node:assert/strict';
import test from 'node:test';
import {activeLayoutSlots,ringSlotLevel} from '../src/games/star-breaker/core/slotLayouts.js';
import {GACHA_COST,SLOT2_DUNGEON_TIER,normalizeGrowth,rewardDungeon,dungeonInfo,drawFollowerEgg,drawRingLayout,drawParts,exchangeSlotShards,dismantleRingLayout,equipSlotLayout} from '../src/games/star-breaker/core/growthV31.js';
import {takeBattleSupplies} from '../src/games/star-breaker/core/economyV36.js';
const now=Date.UTC(2026,11,6,12),save=(raw={})=>normalizeGrowth(raw,now);

test('new profile starts with only a ring-1 item, and v64 migration never loses paid equipped parts or doubles fragments',()=>{
 const fresh=save();
 assert.equal(fresh.slotOuterUnlocked,false);assert.deepEqual(fresh.ringLayouts,['starter',null]);
 assert.deepEqual(activeLayoutSlots(fresh.ringLayouts),[0]);
 const raw={version:31,slotTickets:5,relicTickets:7,ringLayouts:['full','full'],ringCopies:[1,0],
  slotInventory:{full:3},slotLevels:{'full:0':4,'full:1':5,'full:2':8},
  followers:[{id:'pilot',type:'homing'}],equipped:['pilot'],formation:[null,null,null,'pilot']};
 const migrated=save(raw);
 assert.equal(migrated.relicTickets,350);assert.equal(migrated.slotShards,250);
 assert.equal(migrated.formation[3],null);assert.equal(migrated.followers[0].id,'pilot');assert.deepEqual(migrated.ringCopies,[0,0]);
 assert.equal(migrated.slotInventory.full,3);assert.equal(migrated.outerSlotInventory,undefined);
 assert.equal(ringSlotLevel(migrated,0),5);assert.equal(migrated.slotLevels['full:2'],4);
 assert.equal(migrated.slotLevels['full:1'],8);assert.deepEqual(save(migrated),migrated);
});
test('outer-ring draw and equip require inventory or fragments only; tier four still grants a starter',()=>{
 const p=save({clears:[0,0,SLOT2_DUNGEON_TIER-1],slot2Shards:90,slotTickets:0});
 const early=drawRingLayout(p,()=>.9,now,1);assert.ok(early.id);assert.equal(early.growth.slotShards,40);
 assert.equal(drawRingLayout(early.growth,()=>0,now,1).id,null);
 const equipped=equipSlotLayout(early.growth,1,early.id,now);
 assert.equal(save(equipped).ringLayouts[1],early.id);
 const firstClear=rewardDungeon(equipped,18,'first-after-equip',now);
 assert.equal(firstClear.growth.ringLayouts[1],early.id);
 assert.equal(exchangeSlotShards(p,'toOuter',1,now).slotShards,90);
 assert.equal(rewardDungeon(p,18,'cannot-sweep',now,true).awarded,false);
 const result=rewardDungeon(p,18,'first4',now);
 assert.equal(result.reward.outerUnlocked,true);assert.equal(result.growth.ringLayouts[1],null);
 assert.equal(result.growth.slotInventory.starter,2);
 assert.equal(result.growth.slotShards,193);
 assert.equal(rewardDungeon(result.growth,18,'duplicate',now,true).reward.outerUnlocked,false);
 assert.equal(drawRingLayout(result.growth,()=>.999,now,1).growth.slotShards,143);
 assert.equal(drawRingLayout(result.growth,()=>.999,now,0).growth.slotShards,143);
});
test('old directional fields disappear; unified currency replaces exchange and slots cannot be dismantled',()=>{
 let p=save({...save(),slotOuterUnlocked:true,slotRewardFocus:'outer',slotFocusRemainder:2,clears:[0,0,4],slotShards:73});
 assert.equal(p.slotShards,73);assert.equal(p.slot2Shards,undefined);
 assert.equal(p.slotRewardFocus,undefined);assert.equal(p.slotFocusRemainder,undefined);
 for(let i=0;i<3;i++)p=rewardDungeon(p,18,'reward'+i,now+i*86400000,true).growth;
 assert.equal(p.slotShards,382);
 p=exchangeSlotShards(p,'toOuter',2,now);assert.equal(p.slotShards,382);
 p=exchangeSlotShards(p,'toInner',2,now);assert.equal(p.slotShards,382);
 const drawn=drawRingLayout(p,()=>0,now,0).growth;
 assert.equal(dismantleRingLayout(drawn,'starter',0,now,0).slotShards,332);
 const dismantled=dismantleRingLayout(drawn,'starter',0,now,1);
 assert.deepEqual(dismantled,drawn);
 assert.equal(equipSlotLayout(dismantled,0,'starter',now,1).ringCopies[0],0);
});
test('eggs and keys are independent and cost 50, gear and follower tickets use distinct tier curves',()=>{
 const p=save({...save(),followerEggShards:56,relicTickets:55});
 let d=drawFollowerEgg(p,()=>.9,now);
 assert.equal(d.received,'homing');assert.equal(d.growth.followerEggShards,6);assert.equal(d.growth.relicTickets,55);
 assert.equal(drawFollowerEgg(d.growth,()=>0,now).id,null);
 d=drawParts(d.growth,2,now,()=>0);
 assert.equal(d.relicTickets,5);assert.equal(d.followerEggShards,6);assert.equal(d.lastPartDraw.count,1);
 assert.equal(dungeonInfo(1).amount,9000);assert.equal(dungeonInfo(46).amount,13050);assert.equal(dungeonInfo(496).amount,53550);
 assert.equal(dungeonInfo(3).amount,100);assert.equal(dungeonInfo(48).amount,109);
 assert.equal(dungeonInfo(4).amount,100);assert.equal(dungeonInfo(49).amount,118);
});
test('previously earned starting gold survives retirement and does not stack on one battle',()=>{
 const p=rewardDungeon(save({clears:[0,0,0,0,9],dungeonStartGoldQueue:[30,75]}),50,'retired-workshop',now).growth;
 assert.deepEqual(p.dungeonStartGoldQueue,[30,75]);
 let r=takeBattleSupplies({growth:p});assert.equal(r.boost.gold,30);
 r=takeBattleSupplies(r.campaign);assert.equal(r.boost.gold,75);
 assert.equal(takeBattleSupplies(r.campaign).boost.gold,0);
});
