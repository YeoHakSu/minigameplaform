import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeCampaign, statResearchBonus } from '../src/games/star-breaker/core/campaignV30.js';
import { getLabTech, LAB_TECHS, labDuration, labBattleStartingLevels, labPreview, readLabSchedule } from '../src/games/star-breaker/core/labV50.js';
import { instantResearchCrystalCost } from '../src/games/star-breaker/core/premiumV76.js';

const minute=60_000, day=1440*minute;
test('28 tracks have the advertised complete V114 base time and instant crystal ceiling',()=>{
 const counts={3:1,10:2,15:1,20:1,30:12,40:1,50:10};
 const first={3:2*day,10:432*minute,15:240*minute,20:360*minute,30:6_048_000,40:6_048_000,50:6_048_000};
 const final={3:5*day,10:3*day,15:2.5*day,20:5*day,30:2.1*day,40:2.8*day,50:3.5*day};
 const seen={};
 let gross=0, crystal=0;
 for (const {id,cap} of LAB_TECHS) {
   seen[cap]=(seen[cap]||0)+1;
   assert.equal(labDuration(id,1),first[cap],id);
   assert.equal(labDuration(id,cap),Math.round(final[cap]),id);
   assert.equal(labDuration(id,cap+1),0,id);
   for(let lv=1;lv<=cap;lv++){
     const ms=labDuration(id,lv);
     assert.equal(ms,id==='battleSpeed'?[2,3.5,5][lv-1]*day:first[cap]*lv);
     assert.equal(labDuration(id,lv,20),ms*.8);
     gross+=ms;
     crystal+=instantResearchCrystalCost(ms);
   }
 }
 assert.deepEqual(seen,counts);
 assert.equal(gross/day,1456.5);
 assert.equal(gross/(10*minute),209736);
 assert.equal(crystal,210194);
});

test('legacy research durations above five days persist; scoped display caps preserve old earned data',()=>{
 const now=1_766_000_000_000;
 const active={id:'stat:damage',level:76,paid:0,durationMs:6*day,endsAt:now+4*day};
 const queued={id:'stat:damage',level:77,paid:0,durationMs:7*day};
 const p=normalizeCampaign({permanent:{damage:75,regen:83,goldGain:50},labV50:{speedResearchV109:true,speedResearchV77:true,active,queued}});
 assert.equal(p.permanent.damage,75);
 assert.deepEqual(labBattleStartingLevels(p),{damage:50,attackSpeed:0,critDamage:0,crit:0,maxHp:0,regen:30,goldRate:0});
 assert.equal(statResearchBonus(p,'goldGain'),.5);
 assert.deepEqual(readLabSchedule(p).active,active);
 assert.deepEqual(labPreview(p,'stat:damage'),queued);
 assert.equal(getLabTech('stat:goldGain').cap,50);
});
