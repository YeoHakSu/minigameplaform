import test from 'node:test';
import assert from 'node:assert/strict';
import {productionInfo,claimProduction,productionDisplayMinutes} from '../src/games/star-breaker/core/economyV36.js';
test('claimed time disappears immediately; display starts at just the newly elapsed minute',()=>{
 const now=Date.UTC(2026,11,12,6),t=now-12*60000,p={production:{gold:t,bonusGold:t,relic:t}};
 const time=(s,n)=>{const d=productionInfo(s,n);return productionDisplayMinutes(s,Math.max(d.used,d.elapsed.relic),n);};
 assert.equal(time(p,now),12);
 const next=claimProduction(p,now);
 assert.equal(next.productionClaimedAtV168,now);
 assert.equal(time(next,now),0);
 assert.equal(time(JSON.parse(JSON.stringify(next)),now+59999),0);
 assert.equal(time(next,now+60000),1);
 assert.equal(time(next,now+120000),2);
 assert.equal(productionInfo(p,now).amount.gold,720);
 assert.equal(productionInfo(p,now).amount.follower,0);
});
