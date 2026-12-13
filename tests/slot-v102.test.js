import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeGrowth,drawRingLayouts,promoteSlotDraw,canEquipSlotLayout,equipSlotLayout,unequipSlotLayout,duplicateSlotQuote,reinforceSlotDuplicates} from '../src/games/star-breaker/core/growthV31.js';
import {slotDrawOdds,slotDrawStatus,slotDrawLevelThreshold,rollSlotLayout} from '../src/games/star-breaker/core/slotLayouts.js';

const now=Date.UTC(2026,11,8),save=p=>normalizeGrowth(p,now);
const at=(tier,draws,rest={})=>save({slotPoolV96:true,slotShards:8000,slotDrawV96:{schema:101,tier,draws,totalDraws:draws},...rest});

test('each promotion tier opens new rarities gradually and reaches 41 percent at Lv.50',()=>{
 for(let tier=0;tier<=2;tier++){
  for(const [i,unlock] of [3,5,10,18].entries()){
   for(let offset=-1;offset<=3;offset++){
    const p=at(tier,slotDrawLevelThreshold(unlock+offset,tier));
    assert.equal(slotDrawOdds(p)[i+1].probability,[0,.005,.009,.013,.017][offset+1]);
   }
  }
  for(const lv of [0,7,9,12,17,18,25,50]){
   const p=at(tier,slotDrawLevelThreshold(lv,tier)),rows=slotDrawOdds(p);
   if(lv===50)assert.ok(rows.every(x=>x.outcomes.every(i=>Math.abs(i.probability-x.probability/4)<1e-12)));
   for(const row of rows){
    const offset=rows.filter(x=>x.grade<row.grade).reduce((sum,x)=>sum+x.probability,0);
    if(row.unlocked)assert.equal(rollSlotLayout(()=>offset+row.probability/8,p),row.outcomes[0].id);
   }
  }
 }
 const previous=at(0,0,{slotDrawV96:{schema:101,tier:0,draws:0,totalDraws:0,legacyCoverage:8}});
 assert.deepEqual(slotDrawOdds(previous).map(x=>Math.round(x.probability*100)),[98,1,1,0,0]);
});
test('crossing a promotion threshold never spends without exact clamped opt-in; max odds remain drawable',()=>{
 const p=at(0,1820),blocked=drawRingLayouts(p,50,()=>0,now);
 assert.deepEqual(blocked.growth,p);assert.deepEqual(blocked.ids,[]);
 assert.deepEqual(drawRingLayouts(p,7,()=>0,now).ids,[]);
 assert.deepEqual(drawRingLayouts(p,6,()=>0,now,0,{clamped:true}).ids,[]);
 const exact=drawRingLayouts(p,7,()=>0,now,0,{clamped:true});
 assert.equal(exact.ids.length,7);assert.equal(exact.growth.slotShards,p.slotShards-350);
 assert.equal(slotDrawStatus(exact.growth).tierDraws,1827);
 assert.equal(slotDrawStatus(exact.growth).canPromote,true);
 assert.equal(drawRingLayouts(exact.growth,1,()=>.99,now).ids[0],'mythic-cross');
 assert.equal(slotDrawStatus(promoteSlotDraw(exact.growth,now)).tierDraws,0);
 const final=drawRingLayouts(at(2,1866),50,()=>0,now);
 assert.equal(final.ids.length,50);
});
test('first draw adds the only equip instance while subsequent pulls are materials, including in the same batch',()=>{
 const p=at(0,0,{ringLayouts:[null,null]});
 const d=drawRingLayouts(p,10,()=>0,now);
 assert.equal(d.outcomes[0].duplicate,false);assert.ok(d.outcomes.slice(1).every(x=>x.duplicate===true));
 assert.equal(d.growth.slotInventory.starter,10);
 assert.equal(canEquipSlotLayout(d.growth,0,'starter',0),true);
 assert.equal(canEquipSlotLayout(d.growth,0,'starter',1),false);
});
test('old equipped instance remains primary through reinforcement, unequip, reload and cross-tier checks',()=>{
 const p=at(1,500,{ringLayouts:['starter',null],ringCopies:[5,0],slotInventory:{starter:33,'starter-ascended':2},
  slotLevels:{'starter:5':1,'starter:2':8},slotLocks:{'starter:3':true},slotReinforcementXp:{'starter:5':2}});
 assert.equal(p.slotPrimaryV102.starter,5);
 assert.equal(canEquipSlotLayout(p,1,'starter-ascended'),false);
 const q=duplicateSlotQuote(p,'starter'),done=reinforceSlotDuplicates(p,'starter',5,q,now);
 assert.equal(done.result.used,20);assert.equal(done.growth.slotInventory.starter,13);
 const off=save(JSON.parse(JSON.stringify(unequipSlotLayout(done.growth,0,now))));
 assert.equal(off.slotPrimaryV102.starter,done.result.copy);
 const on=equipSlotLayout(off,0,'starter',now);
 assert.equal(on.ringCopies[0],done.result.copy);
 assert.equal(on.slotLevels['starter:'+on.ringCopies[0]],2);
 assert.ok(Object.values(on.slotLevels).includes(8));
 assert.equal(Object.values(on.slotLocks).includes(true),true);
});

test('mythic roll is blocked before level 18 on legacy draws without deleting an owned mythic',()=>{
 const gate=slotDrawLevelThreshold(18,2);
 const p=at(2,gate-1,{slotDrawV96:{schema:101,tier:2,draws:gate-1,totalDraws:9999,legacyCoverage:12},
   slotInventory:{'mythic-anchor':1},ringLayouts:['mythic-anchor',null]});
 assert.equal(p.slotInventory['mythic-anchor'],1);
 assert.equal(p.ringLayouts[0],'mythic-anchor');
 assert.equal(slotDrawStatus(p).maxCoverage,10);
 assert.equal(slotDrawOdds(p).at(-1).probability,0);
 assert.doesNotMatch(rollSlotLayout(()=>.999999,p),/mythic/);
 const next=at(2,gate);
 assert.equal(slotDrawOdds(next).at(-1).probability,.005);
 assert.match(rollSlotLayout(()=>.999999,next),/mythic/);
});
