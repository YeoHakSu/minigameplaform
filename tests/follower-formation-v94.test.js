import test from 'node:test';
import assert from 'node:assert/strict';
import {focusedFormationBands} from '../src/followerFormationGeometryV94.js';
test('default rings have equal emphasis; switching focus keeps both hit regions separate',()=>{
 const reference=[{inner:32,outer:69,port:51},{inner:77,outer:128,port:102}];
 const size=b=>b.outer-b.inner;
 const all=[null,0,1].map(v=>focusedFormationBands(reference,v));
 assert.equal(size(all[0][0]),size(all[0][1]));
 for(const focus of [0,1]){
  assert.ok(size(all[focus+1][focus])>size(all[0][focus]));
  assert.ok(size(all[focus+1][1-focus])<size(all[0][1-focus]));
 }
 for(const v of all){assert.ok(v[0].outer<v[1].inner);assert.deepEqual(v.map(x=>x.port),[51,102]);}
 assert.deepEqual(reference,[{inner:32,outer:69,port:51},{inner:77,outer:128,port:102}]);
});
