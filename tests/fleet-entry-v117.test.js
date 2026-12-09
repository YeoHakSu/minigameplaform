import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
const file=(name)=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
test('landing exposes creation and recruitment, but membership alone exposes internal tabs',()=>{
 const jsx=file('src/FleetV115.jsx');
 assert.match(jsx,/\{fleet&&<nav className="fleet115-tabs"/);
 assert.match(jsx,/\{fleet&&tab==='quests'/);
 assert.match(jsx,/\{fleet&&tab==='versus'/);
 assert.match(jsx,/함대 창설<\/button><button[^\n]+>함대 가입<\/button>/);
 assert.match(jsx,/call\('list',\{query:search\}\)/);
 assert.match(jsx,/초대 코드로 가입/);
});
test('recruitment is opt-in, searchable without exposing membership or invitation details',()=>{
 const sql=file('supabase/fleet-recruitment-v117.sql');
 assert.match(sql,/recruiting boolean not null default false/);
 const listing=sql.slice(sql.indexOf("if p_action='list'"),sql.indexOf('p_callsign:='));
 assert.match(listing,/memberCount/);
 assert.match(listing,/where f.recruiting/);
 assert.doesNotMatch(listing,/invite|callsign/);
 assert.match(sql,/for update;/i);
 assert.match(sql,/grant execute.+to authenticated/i);
});
