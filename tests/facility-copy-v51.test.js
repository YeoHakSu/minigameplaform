import test from 'node:test';
import assert from 'node:assert/strict';
import {LANGUAGES,translate} from '../src/localeTextV49.js';
import {equipmentCompactRows} from '../src/localeEquipmentCompactV51.js';
import {dungeonResultRows} from '../src/localeDungeonResultsV51.js';
test('equipment naming and release copy are localized in all eight languages',()=>{
 assert.equal(translate('장비','ko'),'장비');
 assert.equal(translate('장비','en'),'Equipment');
 for(const [lang] of LANGUAGES.slice(1)){
  assert.doesNotMatch(translate('장비',lang)+translate('V51 · 무료 플레이',lang),/[\uac00-\ud7af]/u);
 }
});
test('compact equipment and clear/fail copy covers all supported locales',()=>{
 for(const row of [...equipmentCompactRows,...dungeonResultRows]){
  assert.equal(row.length,8);
  assert.ok(row.every(value=>typeof value==='string'&&value.trim()));
 }
 for(const [lang] of LANGUAGES){
  assert.notEqual(translate('일일 던전 클리어',lang),translate('일일 던전 실패',lang));
 }
});
