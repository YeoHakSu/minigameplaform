import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {LANGUAGES,translate} from '../src/localeTextV49.js';
import {equipmentRows} from '../src/localeEquipmentV50.js';
import {dungeonRows} from '../src/localeDungeonsV50.js';
import {followerRows} from '../src/localeTermsV50.js';
test('equipment wording handles old saved copy and its new aliases in all supported languages',()=>{
 for(const [lang] of LANGUAGES){
  assert.equal(translate('유물 뽑기권',lang),translate('장비 뽑기권',lang));
  const phrase=translate('유물을 뽑아 이 부위를 채우세요.',lang);
  assert.doesNotMatch(phrase,/유물|遺物|遗物|relic|relikt|reliqu|relíqu/iu);
  assert.notEqual(phrase,'유물을 뽑아 이 부위를 채우세요.');
 }
 assert.equal(translate('유물이 발견됩니다.','ko'),'장비가 발견됩니다.');
});
test('new equipment, dungeon and fusion UI copy has eight populated languages',()=>{
 for(const row of [...equipmentRows,...dungeonRows,...followerRows]){
  assert.equal(row.length,8,String(row));
  for(const message of row)assert.ok(message.trim());
 }
});
test('public guide excludes unavailable equipment and retired revival cores',()=>{
 for(const file of ['guide.html','static-locales.js']){
  const text=readFileSync(new URL('../public/'+file,import.meta.url),'utf8');
  const guide=file==='guide.html'?text:text.slice(text.indexOf('const guide ='),text.indexOf('const terms ='));
  assert.doesNotMatch(guide,/장비|equipment|装備|装备|équipement|ausrüstung|equipamento/iu);
  assert.doesNotMatch(text,/V54|유물|복활 시련|revival trial|遺物|遗物/iu);
 }
});
