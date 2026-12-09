import {test} from 'node:test';
import assert from 'node:assert/strict';
import {commitEquipmentSelection,createEquipmentDrawLoop} from '../src/equipmentDrawV50.js';
import {drawParts,relicLabEffects} from '../src/games/star-breaker/core/growthV31.js';
import {gearMetric} from '../src/equipmentResultsV66.js';

const gear=(id,quality)=>({id,quality,key:'boss',stars:0});
const partInventory=(list=[])=>[list,...Array.from({length:7},()=>[])];
function rolls(values){let next=0;return ()=>values[next++%values.length];}

test('live equip commits the exact item against current draw state, leaving draws and balances intact',()=>{
 const raw={partsV48:true,equipmentGachaV65:true,relicTickets:700,partAutoSale:true,partSaleQuality:50,partInventory:partInventory([gear('old',20),gear('chosen',95)]),partEquipped:['old']};
 let state=drawParts(raw,3,10_000,rolls([.25,.2,.99]));
 const before=state,originalItems=state.partInventory.flat().map(x=>x.id).sort();
 const loop=createEquipmentDrawLoop({now:()=>10_001,schedule:()=>1,cancel:()=>{},onBatch:()=>true});
 loop.start();
 const update={getGrowth:()=>state,commitGrowth:next=>{state=next;},slot:0,id:'chosen',now:10_002};
 assert.equal(commitEquipmentSelection(update),true);
 assert.equal(state.partEquipped[0],'chosen');
 assert.equal(state.partDraws,before.partDraws);
 assert.equal(state.partDrawUntil,before.partDrawUntil);
 assert.equal(state.partRecycled,before.partRecycled);
 assert.equal(state.relicTickets,before.relicTickets);
 assert.deepEqual(state.partInventory.flat().map(x=>x.id).sort(),originalItems);
 assert(loop.isRunning());
 assert.equal(commitEquipmentSelection({...update,id:'sold'}),false);
 assert.equal(commitEquipmentSelection({...update,id:'old',unequip:true}),false);
 assert.equal(commitEquipmentSelection({...update,id:'chosen',unequip:true}),false);
 assert.equal(commitEquipmentSelection({...update,id:null}),false);
 assert.equal(state.partEquipped[0],'chosen');
});

test('exact compare pin protects one unequipped item only until cleared',()=>{
 const inventory=[gear('equipped',100),gear('pinned',1),gear('other',2),gear('c',40),gear('d',50)];
 const raw={partsV48:true,equipmentGachaV65:true,relicTickets:500,partInventory:partInventory(inventory),partEquipped:['equipped']};
 const at=10_000,random=rolls([.01,.02,.98]);
 const pinned=drawParts(raw,1,at,random,{pinnedId:'pinned'});
 assert.equal(relicLabEffects(pinned.relicLab).capacity,5);
 assert(pinned.partInventory[0].some(x=>x.id==='pinned'));
 assert(!pinned.partInventory[0].some(x=>x.id==='other'));
 const released=drawParts(pinned,1,pinned.partDrawUntil,random);
 assert(!released.partInventory[0].some(x=>x.id==='pinned'));
 assert.equal(released.partEquipped[0],'equipped');
 assert.equal(released.relicTickets,400);
});

test('full batch reports paid and bonus rolls including both effect options, with no slicing',()=>{
 const raw={partsV48:true,equipmentGachaV65:true,relicTickets:1_000,partDrawPromotion:2,relicLab:{extra:30,batch:10},partInventory:partInventory([])};
 const regular=[.01,.02,.98,.97,.99],bonus=[.2,.02,.98,.97,.01,.2,.2,.98,.97];
 const batch=drawParts(raw,10,10_000,rolls([...regular,...bonus]));
 assert.equal(batch.lastPartDraw.count,10);
 assert.equal(batch.lastPartDraw.items.length,15);
 assert(batch.lastPartDraw.items.every(x=>x.secondaryKey&&Number.isFinite(x.secondaryQuality)));
 assert.equal(batch.relicTickets,500);
});

test('display caps precision without rounding the underlying equipment value',()=>{
 const option={key:'freeze',value:2.883};
 assert.equal(gearMetric(option).number,'2.9%');
 assert.equal(option.value,2.883);
 assert.equal(gearMetric({key:'guard',value:.024}).number,'−<0.1%');
 assert.equal(gearMetric({key:'freeze',value:0}).number,'0%');
});

test('equipment selection can fill empty legacy slots and only replace installed gear',()=>{
 const raw={partsV48:true,equipmentGachaV65:true,partInventory:partInventory([gear('first',50),gear('second',60)]),partEquipped:[]};
 let state=raw,commits=0;
 const change={getGrowth:()=>state,commitGrowth:next=>{state=next;commits++;},slot:0,now:1};
 assert.equal(commitEquipmentSelection({...change,id:'first'}),true);
 assert.equal(state.partEquipped[0],'first');
 assert.equal(commitEquipmentSelection({...change,id:'second'}),true);
 assert.equal(state.partEquipped[0],'second');
 assert.equal(commitEquipmentSelection({...change,id:'second',unequip:true}),false);
 assert.equal(state.partEquipped[0],'second');
 assert.equal(state.partInventory[0].length,2);
 assert.equal(commits,2);
});
