import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {SHOP_ITEMS,MAX_SHOP_QUANTITY,shopBuy,shopBuyQuantity,shopMaxBuy,shopUsed} from '../src/games/star-breaker/core/economyV36.js';
import {normalizeGrowth,ASCEND_XP,spendFollowerXpTicket} from '../src/games/star-breaker/core/growthV31.js';

const now=Date.UTC(2026,11,5,4);
const base=(coins=10_000,extra={})=>normalizeCampaign({...extra,growth:{coins,...extra.growth}});

test('XP tickets and Ascension Cores remain saved but no longer buy or spend',()=>{
 const p=base(6000,{growth:{ascensionStones:2,xpTickets:{xp1000:3,xp5000:2},followers:[{id:'legacy',type:'red',xp:5000}]}});
 for(const id of ['xp1000','xp5000','stone','points'])assert.equal(shopBuy(p,id,null,now).growth.coins,6000);
 assert.deepEqual(normalizeCampaign(JSON.parse(JSON.stringify(p))).growth.xpTickets,{xp1000:3,xp5000:2});
 const after=spendFollowerXpTicket(p.growth,'legacy','xp1000',now);
 assert.equal(after.followers[0].xp,5000);assert.equal(after.xpTickets.xp1000,3);assert.equal(after.ascensionStones,2);
});

test('pay exact total and reject over-budget, invalid quantity/color and daily excess atomically',()=>{
 const p=base(2300);
 for(const [item,qty,color] of [['relic',2,null],['startGold',12,null],['startGold',1.5,null],['startGold',0,null],['chosenFollower',1,'purple']]){
  const rejected=shopBuyQuantity(p,item,qty,color,now);
  assert.equal(rejected.growth.coins,p.growth.coins);assert.deepEqual(rejected.shopDaily,p.shopDaily);
 }
 assert.equal(shopMaxBuy(p,'relic',now),1);
 const next=shopBuyQuantity(p,'relic',1,null,now);
 assert.equal(next.growth.coins,800);assert.equal(next.growth.relicTickets,5000);
 assert.equal(shopUsed(next,'relic',now),1);assert.equal(shopMaxBuy(next,'relic',now),0);
 assert.equal(shopMaxBuy(base(999_999_999),'startGold',now),MAX_SHOP_QUANTITY);
});

test('one exact basic follower per KST day and other deterministic rewards scale',()=>{
 const before=Date.parse('2026-12-05T14:59:59Z');
 const p=base();
 assert.equal(shopBuyQuantity(p,'randomFollower',1,null,before).growth.followers.length,0);
 assert.equal(shopBuyQuantity(p,'chosenFollower',2,'homing',before).growth.followers.length,0);
 assert.equal(shopBuyQuantity(p,'chosenFollower',1,'seekvolley',before).growth.followers.length,0);
 let next=shopBuyQuantity(p,'chosenFollower',1,'homing',before);
 assert.deepEqual(next.growth.followers.map(v=>v.type),['homing']);
 assert.equal(shopMaxBuy(next,'chosenFollower',before),0);
 assert.equal(shopBuyQuantity(next,'chosenFollower',1,'red',before).growth.followers.length,1);
 next=shopBuyQuantity(next,'chosenFollower',1,'red',before+1000);
 assert.deepEqual(next.growth.followers.map(v=>v.type),['homing','red']);
 next=shopBuyQuantity(next,'relic',1,null,before+1000);
 assert.equal(next.growth.relicTickets,5000);
 assert.equal(next.growth.coins,6900);
});
