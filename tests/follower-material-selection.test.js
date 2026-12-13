import test from 'node:test';
import assert from 'node:assert/strict';
import {materialGroupSelected as pressed,toggleMaterialGroup as toggle} from '../src/followerMaterialSelection.js';
const barrage=['b1','b2'], ricochet=['r1','r2'], other=['e1'], all=[...barrage,...ricochet,...other];
test('type selection accumulates, and all tracks whether every eligible card is selected',()=>{
 let picked=toggle([],barrage);
 picked=toggle(picked,ricochet);
 assert.deepEqual(picked,[...barrage,...ricochet]);
 assert(pressed(barrage,new Set(picked)));
 assert(pressed(ricochet,new Set(picked)));
 assert(!pressed(all,new Set(picked)));
 picked=toggle(picked,other);
 assert(pressed(all,new Set(picked)));
 picked=toggle(picked,all);
 assert.deepEqual(picked,[]);
 picked=toggle(picked,all);
 assert.deepEqual(picked,all);
 picked=toggle(picked,barrage);
 assert.deepEqual(picked,[...ricochet,...other]);
 assert(!pressed(all,new Set(picked)));
});
test('individual tiles update group state, and an empty group never appears selected',()=>{
 const picked=toggle(all,['b2']);
 assert(!pressed(barrage,new Set(picked)));
 assert(pressed(ricochet,new Set(picked)));
 assert(!pressed([],new Set(picked)));
 assert.deepEqual(toggle(picked,barrage),['b1','r1','r2','e1','b2']);
});
