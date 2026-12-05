import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createEquipmentDrawLoop,sortEquipmentEntries} from '../src/equipmentDrawV50.js';
import {drawParts,normalizeGrowth} from '../src/games/star-breaker/core/growthV31.js';

function fakeTimers(){
 let time=0,next=0;
 const tasks=new Map();
 return {
  now:()=>time,
  schedule(fn,ms){tasks.set(++next,{at:time+ms,fn});return next;},
  cancel(id){tasks.delete(id);},
  advance(ms){const end=time+ms;while(true){const row=[...tasks].sort((a,b)=>a[1].at-b[1].at)[0];if(!row||row[1].at>end)break;tasks.delete(row[0]);time=row[1].at;row[1].fn();}time=end;},
  pending:()=>tasks.size,
 };
}
test('auto draw charges at 3000 ms intervals, stops immediately, and never charges on restart before delay',()=>{
 const clock=fakeTimers(),deadlines=[],calls=[];
 const loop=createEquipmentDrawLoop({...clock,onDue:next=>deadlines.push(next),onBatch:at=>{calls.push(at);return true;}});
 assert.equal(loop.start(),true);assert.equal(loop.start(),false);
 clock.advance(2999);assert.deepEqual(calls,[]);
 clock.advance(1);assert.deepEqual(calls,[3000]);
 clock.advance(3000);assert.deepEqual(calls,[3000,6000]);assert.equal(clock.pending(),1);
 loop.stop();assert.equal(clock.pending(),0);assert.equal(loop.isRunning(),false);
 clock.advance(6000);assert.deepEqual(calls,[3000,6000]);
 loop.start();clock.advance(1);loop.stop(false);clock.advance(5999);
 assert.deepEqual(calls,[3000,6000]);assert.deepEqual(deadlines,[3000,6000,9000,null,15000]);
});
test('real batch refuses extra charge when tickets run out and preserves compatible saves',()=>{
 const clock=fakeTimers();let p=normalizeGrowth({relicTickets:4},0),calls=0;
 const loop=createEquipmentDrawLoop({...clock,onBatch:at=>{calls++;p=drawParts(p,3,at,()=>.5);return p.relicTickets>0;}});
 loop.start();clock.advance(2999);assert.equal(p.relicTickets,4);
 clock.advance(1);assert.equal(p.relicTickets,1);assert.equal(p.lastPartDraw.count,3);
 clock.advance(3000);assert.equal(p.relicTickets,0);assert.equal(p.lastPartDraw.count,1);assert.equal(loop.isRunning(),false);
 clock.advance(9000);assert.equal(calls,2);assert.equal(p.partDraws,4);assert.ok(p.partInventory.flat().length>0);
});
test('mounted equipment remains first in both sorts; inventory source is not mutated',()=>{
 const parts=[{id:'z',quality:100},{id:'a',quality:2},{id:'m',quality:50}];
 assert.deepEqual(sortEquipmentEntries(parts,'a').map(x=>x.id),['a','z','m']);
 assert.deepEqual(sortEquipmentEntries(parts,'a','name',(a,b)=>a.id.localeCompare(b.id)).map(x=>x.id),['a','m','z']);
 assert.equal(parts[0].id,'z');
});
