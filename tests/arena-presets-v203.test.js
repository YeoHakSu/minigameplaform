import test from 'node:test';
import assert from 'node:assert/strict';
import {initArenaPresets,presetRows,presetCampaign,renamePreset,limitPresetName,addPreset,copyPreset,choosePreset,selectedPreset,editPreset,advanceArenaGuide} from '../src/arenaPresetsV203.js';
import {initialPve,stepPve,pveRecord,pveHp} from '../src/arenaPvePracticeV203.js';
test('three presets copy the existing arrangement; additional two are optional',()=>{
 const raw={clear:Array.from({length:15},(_,i)=>i+1),growth:{ringLayouts:['starter',null],ringRotationSteps:[0,0]}};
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
test('renaming retains numbered identity, arena selection and all arrangements; blank name is a no-op',()=>{
 const base=choosePreset(initArenaPresets({clear:Array.from({length:15},(_,i)=>i+1),growth:{}}),'pvp',1);
 const next=renamePreset(base,1,'  보스전 덱  ');
 assert.equal(presetRows(next)[1].id,1);
 assert.equal(presetRows(next)[1].name,'보스전 덱');
 assert.deepEqual(presetRows(base).map(x=>x.layout),presetRows(next).map(x=>x.layout));
 assert.equal(selectedPreset(next,'pvp'),1);
 assert.equal(renamePreset(next,1,'  '),next);
});
test('copy replaces the selected arrangement without renaming either preset',()=>{
 let c=initArenaPresets({clear:Array.from({length:15},(_,i)=>i+1),growth:{ringLayouts:['starter',null]}});
 const v=presetCampaign(c,1);
 c=editPreset(c,1,{...v,growth:{...v.growth,ringRotationSteps:[2,0]}});
 const next=copyPreset(c,2,1);
 assert.deepEqual(presetRows(next)[2].layout,presetRows(next)[1].layout);
 assert.equal(presetRows(next)[2].name,'PvE');
 assert.deepEqual(next.growth,c.growth);
 assert.equal(copyPreset(next,1,1),next);
});

test('new preset names allow eight complete characters and preserve existing long names until edited',()=>{
 for(const name of ['가나다라마바사아자차','あいうえおかきくけこ','甲乙丙丁戊己庚辛壬癸','ABCDEFGHIJ','áéíóúñçßœü','a\u0301'.repeat(10),'🚀'.repeat(10)]){
  const parts=Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(name),v=>v.segment);
  assert.equal(limitPresetName(name),parts.slice(0,8).join(''));
 }
});
