import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {LANGUAGES,translate} from '../src/localeTextV49.js';
const source=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
test('V115 preserves six lobby destinations, folds gear into hangar, and adds fleet',()=>{
 const menu=source('SpaceHubV32.jsx');
 const ids=[...menu.matchAll(/\{id:'([^']+)',name:/g)].map(m=>m[1]);
 assert.deepEqual(ids,['research','trial','guild','shop','followers','arena']);
 assert.match(menu,/drawState=d.id==='followers'\?equipmentDrawStatus/);
 const campaign=source('CampaignV30Panel.jsx');
 assert.match(campaign,/HANGAR_TABS.map/);
 assert.match(campaign,/onClick=\{showHangarLockNotice\}><LockKeyhole/);
 assert.match(campaign,/tab=\{facility==='followers'\?'followers':tab\}/);
});
test('V115 hangar and fleet labels are localized in every supported language',()=>{
 for(const [locale] of LANGUAGES){
  assert.ok(translate('격납고',locale));
  assert.ok(translate('함대',locale));
  if(locale!=='ko')assert.notEqual(translate('격납고',locale),'격납고');
 }
});
