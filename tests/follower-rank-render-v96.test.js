import test from 'node:test';
import assert from 'node:assert/strict';
import {drawModule} from '../src/games/star-breaker/core/combatModules.js';

test('hangar can hide the rank label while both standard combat drawing and legacy drawing keep it by default',()=>{
 for(const legacyFollowerPresentation of [false,true]){
  const labels=[], strokes=[];
  const ctx=new Proxy({},{
   get:(target,key)=>target[key]??{
    fillText:(text)=>labels.push(text),
    createRadialGradient:()=>({addColorStop(){}}),
    stroke:()=>strokes.push('glyph'),
   }[key]??(()=>null),
  });
  const e={legacyFollowerPresentation},u={colorId:'red',shape:'triangle',stars:2,x:0,y:0};
  drawModule(ctx,u,e);
  const strokesWithLabel=strokes.length;
  assert.deepEqual(labels,['★2']);
  labels.length=0;strokes.length=0;
  drawModule(ctx,u,e,true);
  assert.deepEqual(labels,[]);
  assert.equal(strokes.length,strokesWithLabel);
 }
});
