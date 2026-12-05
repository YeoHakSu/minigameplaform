import test from 'node:test';
import assert from 'node:assert/strict';
import {LANGUAGES,translate,trialBossLabel} from '../src/localeTextV49.js';
import {homeRows} from '../src/localeHomeV49.js';
import {facilityRows} from '../src/localeFacilitiesV49.js';
import {battleRows} from '../src/localeBattleV49.js';

test('V49 catalogs provide a nonblank translation for all eight columns',()=>{
 assert.equal(LANGUAGES.length,8);
 for(const [key,...values] of [...homeRows,...facilityRows,...battleRows]){
  assert.ok(key);assert.equal(values.length,7,key);
  for(const value of values)assert.ok(value?.trim(),key);
 }
});

test('V49 translates destructive warnings and key actions as whole messages',()=>{
 const warning='모든 저장 기록과 성장 상태가 삭제됩니다. 복구할 수 없습니다.';
 for(const [locale] of LANGUAGES.slice(1)){
  for(const text of [warning,'게임 초기화','보상 수령','전투 시작','연구소','상점','부하 격납고','전투 통계']){
   const value=translate(text,locale);
   assert.doesNotMatch(value,/[가-힣]/,locale+': '+text+' → '+value);
  }
 }
 assert.equal(translate(warning,'ko'),warning);
 assert.equal(translate('게임 초기화','en'),'Reset game');
 assert.equal(translate('전혀 모르는 미검수문장입니다','en'),'전혀 모르는 미검수문장입니다');
 assert.notEqual(translate('MAIN MENU','ko'),'MAIN MENU');
 assert.equal(translate('유물 뽑기권','ko'),'장비 뽑기권');
});

test('V49 keeps a full stage message and maps Chinese Simplified boss names',()=>{
 for(const [locale] of LANGUAGES.slice(1)){
  const result=translate('스테이지 7 클리어',locale);
  assert.doesNotMatch(result,/[가-힣]/,locale+': '+result);
  assert.match(result,/7/);
 }
 assert.equal(trialBossLabel('zh-CN'),'试炼首领');
});
