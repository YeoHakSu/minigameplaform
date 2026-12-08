import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RELEASE_VERSION} from '../src/releaseVersion.js';

test('all visible release labels use the same source',()=>{
 assert.match(RELEASE_VERSION,/^V[1-9]\d*$/);
 for(const [file,usage] of [['EntryV34.jsx',/sr34-entry-version">\{RELEASE_VERSION\}/],['CampaignV30Panel.jsx',/<small>\{RELEASE_VERSION\}\{p\.betaV76/],['App.jsx',/version:RELEASE_VERSION\+/]]){
  const code=readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
  assert.match(code,/from '\.\/releaseVersion\.js'/);
  assert.match(code,usage);
 }
});
