import test from 'node:test';
import assert from 'node:assert/strict';
import {layoutArcs,layoutSlotAt,normalizeSlotState,rotateRing} from '../src/games/star-breaker/core/slotLayouts.js';
import {normalizeGrowth} from '../src/games/star-breaker/core/growthV31.js';
import {sectorSlots} from '../src/games/star-breaker/core/combatModules.js';
import {snapshotFor} from '../api/arena.js';

const setup=()=>normalizeGrowth({slotPoolV96:true,ringLayouts:['starter','common-south'],slotInventory:{starter:1,'common-south':1}});
const tau=Math.PI*2;
const shortest=(a,b)=>((a-b+Math.PI)%tau+tau)%tau-Math.PI;
test('rotation keeps each layout, assignment and width, while moving its coverage by exactly 30 degrees',()=>{
 const before=setup(),after=rotateRing(before,0,1);
 assert.deepEqual(before.ringRotationSteps,[0,0]);
 assert.deepEqual(after.ringLayouts,before.ringLayouts);
 assert.deepEqual(after.formation,before.formation);
 assert.deepEqual(after.ringRotationSteps,[1,0]);
 const a=layoutArcs(before.ringLayouts,0)[0],b=layoutArcs(after.ringLayouts,0,after.ringRotationSteps)[0];
 assert.ok(Math.abs(shortest(b.angle,a.angle)-Math.PI/6)<1e-9);
 assert.deepEqual([b.slot,b.length],[a.slot,a.length]);
 assert.equal(layoutSlotAt(before.ringLayouts,a.lo+.1,0),0);
 assert.deepEqual(sectorSlots({campaign:{growth:after}},a.lo+.1,0),[]);
 assert.deepEqual(sectorSlots({campaign:{growth:after}},b.lo+.1,0),[0]);
});
test('rotations persist independently, wrap at 360 degrees and round-trip through the arena snapshot',()=>{
 let g=rotateRing(setup(),1,-1);
 assert.deepEqual(g.ringRotationSteps,[0,11]);
 assert.deepEqual(normalizeSlotState(g).ringRotationSteps,[0,11]);
 assert.deepEqual(snapshotFor({campaign:{growth:g}}).growth.ringRotationSteps,[0,11]);
 g=rotateRing(g,1,1);assert.deepEqual(g.ringRotationSteps,[0,0]);
 for(let i=0;i<12;i++)g=rotateRing(g,0,1);
 assert.deepEqual(g.ringRotationSteps,[0,0]);
 const empty=normalizeGrowth({});assert.equal(rotateRing(empty,1,1),empty);
});
