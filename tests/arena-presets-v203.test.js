import test from 'node:test';
import assert from 'node:assert/strict';
import {initArenaPresets,presetRows,presetCampaign,renamePreset,addPreset,choosePreset,selectedPreset,editPreset,advanceArenaGuide} from '../src/arenaPresetsV203.js';
import {initialPve,stepPve,pveRecord,pveHp} from '../src/arenaPvePracticeV203.js';
test('three presets copy the existing arrangement; additional two are optional',()=>{
 const raw={clear:[1,2,3,4,5,6],growth:{ringLayouts:['starter',null],ringRotationSteps:[0,0]}};
 const c=initArenaPresets(raw);
 assert.deepEqual(presetRows(c).map(x=>x.name),['스테이지','PvP','PvE']);
 assert.deepEqual(presetRows(c)[0].layout,presetRows(c)[1].layout);
 assert.deepEqual(presetRows(c)[1].layout,presetRows(c)[2].layout);
 assert.equal(initArenaPresets(c),c);
 const more=addPreset(addPreset(c));assert.equal(presetRows(more).length,5);assert.equal(addPreset(more),more);
 assert.equal(selectedPreset(choosePreset(c,'pve',1),'pve'),1);
 assert.equal(presetRows(renamePreset(c,1,'공격'))[1].name,'공격');
 assert.equal(advanceArenaGuide(c,0).arenaPresetsV203.tutorial,1);
 const alternate=presetCampaign(c,1);
 const modified=editPreset(c,1,{...alternate,growth:{...alternate.growth,ringRotationSteps:[1,0],coins:123}});
 assert.deepEqual(modified.growth.ringRotationSteps,[0,0]);
 assert.equal(modified.growth.coins,123);
 assert.deepEqual(presetCampaign(modified,1).growth.ringRotationSteps,[1,0]);
});
test('ring creates exactly one next boss without overflow; final HP damage fraction is used',()=>{
 const s=stepPve(initialPve(),100000,0.1);
 assert.equal(s.cleared,1);assert.equal(s.hp,pveHp(1));assert.equal(s.age,0);
 const next=stepPve(s,pveHp(1)/2,1);
 assert.equal(pveRecord(next).cleared,1);assert.equal(pveRecord(next).damageRate,0.5);
});
