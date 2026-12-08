import test from 'node:test';
import assert from 'node:assert/strict';
import {applyDungeonResearchCredit,labDuration,readLabSchedule,scheduleLabResearch,labBattleUpgradeCap} from '../src/games/star-breaker/core/labV50.js';
import {takeBattleSupplies} from '../src/games/star-breaker/core/economyV36.js';
import {bossEdgePosition} from '../src/games/star-breaker/core/bossEdgeV61.js';
import {relicLabEffects} from '../src/games/star-breaker/core/growthV31.js';
test('unused dungeon research time banks, then applies to active and queued work exactly once',()=>{
 const now=Date.UTC(2026,11,6,5);
 let data={growth:{dungeonResearchMs:20_000},storageLevel:1,labV50:{time:1}};
 data=applyDungeonResearchCredit(data,now);
 assert.equal(data.growth.dungeonResearchMs,20_000);
 data=scheduleLabResearch(data,'upgradeCap',now);
 assert.equal(data.growth.dungeonResearchMs,0);
 assert.equal(readLabSchedule(data).active.endsAt,now+labDuration('upgradeCap',1,1)-20_000);
 data=scheduleLabResearch(data,'upgradeCap',now+2_000);
 data=applyDungeonResearchCredit({...data,growth:{...data.growth,dungeonResearchMs:15_000+labDuration('upgradeCap',2,1)+readLabSchedule(data).active.endsAt-now}},now+3_000);
 assert.equal(labBattleUpgradeCap(data),12);
 assert.equal(data.growth.dungeonResearchMs,18_000);
 assert.equal(readLabSchedule(data).active,null);
});
test('workshop start gold stacks with a bought supply and is consumed once',()=>{
 const first=takeBattleSupplies({growth:{dungeonStartGold:300},consumables:{startGold:1}});
 assert.equal(first.boost.gold,400);
 assert.equal(takeBattleSupplies(first.campaign).boost.gold,0);
});
test('edge marker appears only while a living boss is completely outside',()=>{
 const b={isBoss:true,hp:50,x:-50,y:200,radius:48};
 assert.ok(bossEdgePosition(b,390,520).x>=18.99);
 assert.equal(bossEdgePosition({...b,x:-46},390,520),null);
 assert.equal(bossEdgePosition({...b,hp:0},390,520),null);
});
test('first quality research increases the minimum draw quality',()=>{
 assert.equal(relicLabEffects({quality:0}).quality,0);
 assert.equal(relicLabEffects({quality:1}).quality,1);
});
