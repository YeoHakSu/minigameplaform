import {test} from 'node:test';
import assert from 'node:assert/strict';
import {drawParts,normalizeGrowth} from '../src/games/star-breaker/core/growthV31.js';
import {gearResultOptions,gearMetric,gearOptionChanges,GEAR_RESULT_PAGE_SIZE} from '../src/equipmentResultsV66.js';

test('draw retains individual duplicate rolls in order and identifies versions auto-sold',()=>{
 const seed=normalizeGrowth({relicTickets:10,partSaleQuality:70,partAutoSale:true,relicLab:{batch:7,capacity:5}},0);
 const values=Array.from({length:10},(_,i)=>[0,.8,i===0?.5:.99]).flat();let at=0;
 const drawn=drawParts(seed,10,3000,()=>values[at++]);
 assert.equal(GEAR_RESULT_PAGE_SIZE,10);
 assert.equal(drawn.lastPartDraw.items.length,10);
 assert.equal(new Set(drawn.lastPartDraw.items.map(i=>i.id)).size,10);
 assert.ok(drawn.lastPartDraw.items.every(i=>i.slot===0&&i.key==='freeze'));
 assert.equal(drawn.lastPartDraw.items[0].sold,true);
 assert.equal(drawn.lastPartDraw.items[1].sold,false);
 assert.equal(drawn.partInventory[0].length,9);
 assert.deepEqual(normalizeGrowth(JSON.parse(JSON.stringify(drawn))).lastPartDraw,drawn.lastPartDraw);
});
test('freeze shows actual root duration and tier-correct on-hit chance, not quality',()=>{
 const rolled=gearResultOptions({slot:0,key:'freeze',quality:96})[0];
 const tier2=gearResultOptions({id:'x',key:'freeze',quality:96,stars:1})[0];
 assert.deepEqual(rolled,{key:'freeze',tier:1,quality:96,value:2.88});
 assert.deepEqual(tier2,{key:'freeze',tier:2,quality:96,value:4.32});
 assert.equal(gearMetric(rolled).number,'2.88%');
 assert.match(gearMetric(rolled).full,/−100%.*1초.*0.3초/);
});

test('rank preview pairs unchanged and changing effects while separately marking new options',()=>{
 const gear={id:'coils',key:'boss',quality:80,stars:1,secondaryKey:'freeze'};
 const before=gearResultOptions(gear),after=gearResultOptions({...gear,stars:2});
 const [original,added]=gearOptionChanges(before,after);
 assert.equal(gearMetric(original.before).number,'+14.4%');
 assert.equal(gearMetric(original.after).number,'+14.4%');
 assert.equal(added.before,null);
 assert.equal(gearMetric(added.after).number,'2.4%');
 const [upgraded]=gearOptionChanges(gearResultOptions({...gear,stars:0}),before);
 assert.equal(gearMetric(upgraded.before).number,'+9.6%');
 assert.equal(gearMetric(upgraded.after).number,'+14.4%');
});
