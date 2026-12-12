import test from 'node:test';
import assert from 'node:assert/strict';
import {claimProduction, productionInfo, shopBuyQuantity, shopMaxBuy, takeBattleSupplies} from '../src/games/star-breaker/core/economyV36.js';
import {normalizeCampaign} from '../src/games/star-breaker/core/campaignV30.js';
const now=Date.UTC(2026,11,6,9);
test('all accrued base production credits both balances once with no lost partial minute',()=>{
 const p={growth:{coins:100,relicTickets:3,timeMark:now-155000},production:{gold:now-155000,relic:now-155000,bonusGold:now-155000}};
 assert.deepEqual(productionInfo(p,now).amount,{gold:120,follower:0});
 const q=claimProduction(p,now);
 assert.equal(q.growth.coins,220);assert.equal(q.growth.relicTickets,150);assert.equal(q.growth.followerEggShards,0);
 assert.deepEqual(productionInfo(q,now).amount,{gold:0,follower:0});
 assert.deepEqual(productionInfo(q,now+25000).amount,{gold:60,follower:0});
 assert.equal(productionInfo(q,now+1_045_000).amount.follower,1);
});
test('new shop bundles charge once and remain useful for existing progression',()=>{
 const p=normalizeCampaign({growth:{coins:2000},labV50:{active:{id:'stat:damage',level:1,paid:0,durationMs:65000,endsAt:now+65000}}});
 assert.equal(shopMaxBuy(p,'researchTime',now),2);
 const q=shopBuyQuantity(p,'researchTime',2,null,now);
 assert.equal(q.labV50.active.endsAt,now+5000);
 assert.equal(q.growth.coins,1760);
 assert.equal(shopBuyQuantity(q,'researchTime',1,null,now).growth.coins,1760);
 const r=shopBuyQuantity(q,'relicSmall',1,null,now);
 assert.equal(r.growth.relicTickets,1250);
 const s=shopBuyQuantity({...r,consumables:{startGold:1}},'startGoldLarge',1,null,now);
 const first=takeBattleSupplies(s);
 assert.equal(first.boost.gold,300);
 assert.equal(first.campaign.consumables.startGold,1);
 assert.equal(takeBattleSupplies(first.campaign).boost.gold,100);
});
