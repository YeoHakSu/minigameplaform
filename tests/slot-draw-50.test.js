import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeGrowth,drawRingLayouts} from '../src/games/star-breaker/core/growthV31.js';
import {GACHA_COST,slotDrawStatus} from '../src/games/star-breaker/core/slotLayouts.js';
const at=draws=>normalizeGrowth({slotPoolV96:true,slotShards:1000*GACHA_COST,slotDrawV96:{schema:101,tier:0,draws,totalDraws:draws}});
test('every 50 paid slot draws advances one level and preserves legacy lifetime counts',()=>{
 const status=(p,level,xp)=>{const d=slotDrawStatus(p);assert.equal(d.drawLevel,level);assert.equal(d.drawXp,xp);};
 const fortyNine=at(49);
 status(fortyNine,0,49);assert.equal(slotDrawStatus(fortyNine).drawXpTarget,50);
 const fifty=drawRingLayouts(fortyNine,1,()=>0).growth;
 status(fifty,1,0);
 status(drawRingLayouts(fifty,50,()=>0).growth,2,0);
 status(drawRingLayouts(at(0),500,()=>0).growth,10,0);
 const legacy=at(2499);
 status(legacy,30,0);assert.equal(slotDrawStatus(legacy).totalDraws,2499);assert.equal(slotDrawStatus(legacy).canPromote,true);
});
