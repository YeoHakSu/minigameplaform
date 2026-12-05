import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
import {SHOP_ITEMS,MAX_SHOP_QUANTITY,shopBuy,shopBuyQuantity,shopMaxBuy,shopUsed} from '../src/games/star-breaker/core/economyV36.js';
import {normalizeGrowth,ASCEND_XP,spendFollowerXpTicket} from '../src/games/star-breaker/core/growthV31.js';

const now=Date.UTC(2026,11,5,4);
const base=(coins=10_000,extra={})=>normalizeCampaign({...extra,growth:{coins,...extra.growth}});

test('multiple follower EXP tickets buy without a selected follower, retain their denominations and persist',()=>{
 const p=base(6000,{growth:{followers:[{id:'resident',type:'red',xp:20}]}});
 const large=shopBuyQuantity(p,'xp5000',2,null,now);
 const both=shopBuyQuantity(large,'xp1000',3,null,now);
 assert.equal(both.growth.coins,2300);
 assert.equal(both.growth.followers[0].xp,20);
 assert.deepEqual(both.growth.xpTickets,{xp1000:3,xp5000:2});
 assert.deepEqual(normalizeCampaign(JSON.parse(JSON.stringify(both))).growth.xpTickets,both.growth.xpTickets);
 assert.deepEqual(p.growth.xpTickets,{xp1000:0,xp5000:0});
 assert.equal(shopBuy(base(),'xp1000',null,now).growth.xpTickets.xp1000,1);
});

test('only the chosen follower receives stored EXP, with no invalid spend or cap overrun',()=>{
 const p=base(6000,{growth:{followers:[{id:'target',type:'red',xp:ASCEND_XP-25},{id:'other',type:'green',xp:0}],xpTickets:{xp1000:2,xp5000:1}}});
 const invalid=spendFollowerXpTicket(p.growth,'absent','xp1000',now);
 assert.equal(invalid.xpTickets.xp1000,2);
 const spent=spendFollowerXpTicket(p.growth,'target','xp1000',now);
 assert.equal(spent.xpTickets.xp1000,1);
 assert.equal(spent.followers[0].xp,ASCEND_XP);
 assert.equal(spent.followers[1].xp,0);
 assert.equal(spendFollowerXpTicket(spent,'target','xp1000',now).xpTickets.xp1000,1);
 assert.equal(spendFollowerXpTicket(spent,'other','xp5000',now).followers[1].xp,5000);
 assert.equal(p.growth.followers[0].xp,ASCEND_XP-25);
 assert.deepEqual(normalizeGrowth({xpTickets:{xp1000:2.2,xp5000:-1}}).xpTickets,{xp1000:0,xp5000:0});
});

test('pay exact total and reject over-budget, over-limit, invalid count and color atomically',()=>{
 const p=base(2300,{currency:9});
 for(const [item,qty,color] of [['points',3,null],['relic',2,null],['xp5000',2,null],['xp1000',1.5,null],['xp1000',0,null],['chosenFollower',2,'purple']]){
  const rejected=shopBuyQuantity(p,item,qty,color,now);
  assert.equal(rejected.growth.coins,p.growth.coins);
  assert.equal(rejected.currency,p.currency);
  assert.deepEqual(rejected.growth.xpTickets,p.growth.xpTickets);
  assert.equal(rejected.shopDaily,p.shopDaily);
 }
 assert.equal(shopMaxBuy(p,'points',now),2);
 assert.equal(shopMaxBuy(p,'xp5000',now),1);
 const next=shopBuyQuantity(p,'points',2,null,now);
 assert.equal(next.growth.coins,700);
 assert.equal(next.currency,209);
 assert.equal(shopUsed(next,'points',now),2);
 assert.equal(shopMaxBuy(next,'points',now),0);
 assert.equal(shopMaxBuy({...next,growth:{...next.growth,coins:1600}},'points',now+86_400_000),2);
 assert.equal(shopMaxBuy(base(999_999_999),'xp1000',now),MAX_SHOP_QUANTITY);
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
 next=shopBuyQuantity(next,'stone',3,null,before+1000);
 assert.equal(next.growth.ascensionStones,3);
 next=shopBuyQuantity(next,'relic',1,null,before+1000);
 assert.equal(next.growth.relicTickets,100);
 assert.equal(next.growth.coins,5400);
 assert.equal(SHOP_ITEMS.find(v=>v.id==='xp5000').price,1400);
});
