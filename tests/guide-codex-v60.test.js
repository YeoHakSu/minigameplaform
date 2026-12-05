import assert from 'node:assert/strict';
import test from 'node:test';
import {guideFollowerCodex} from '../src/games/star-breaker/core/guideFollowerCodexV60.js';

test('guide codex contains all five basic followers and no unearned discoveries',()=>{
 const rows=guideFollowerCodex({discoveries:['orange','orange','carpet','not-a-type'],followers:[{id:'current',type:'red'},{id:'legacy',type:'blue'}]});
 assert.deepEqual(rows.map(item=>item.id),['red','orange','yellow','green','homing']);
 assert.deepEqual(rows.filter(item=>item.discovered).map(item=>item.id),['red','orange','homing']);
 assert.ok(guideFollowerCodex(null).every(item=>!item.discovered));
});
