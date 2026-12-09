import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyOrbitArcs,satinArcBounds,paintSatinSector} from '../src/games/star-breaker/core/slotSurfaceV119.js';
test('satin slot keeps the same gap in drawing units at both radii',()=>{
 for(const r of [35,53,104,118,132,185,208,255]){
  const [lo,hi]=satinArcBounds(r,Math.PI/8,Math.PI*3/4,4);
  assert.ok(Math.abs(2*r*Math.sin(lo-Math.PI/8)-8)<1e-9);
  assert.ok(Math.abs(2*r*Math.sin(Math.PI*3/4-hi)-8)<1e-9);
 }
 assert.deepEqual(satinArcBounds(40,0,Math.PI*2),[0,Math.PI*2]);
 const bounds=satinArcBounds(3,0,.1);assert.ok(bounds[1]>bounds[0]);
});
test('only unoccupied slots receive dashed outlines',()=>{
 let dash=[], history=[],fills=0;
 const ctx={setLineDash(v){dash=v;},stroke(){history.push(dash);},fill(){fills++;},createRadialGradient(){return {addColorStop(){}}},createLinearGradient(){return {addColorStop(){}}}};
 for(const k of ['beginPath','arc','closePath','save','clip','fillRect','restore'])ctx[k]=()=>{};
 const base={x:0,y:0,inner:45,outer:100,lo:0,hi:2,color:'#75a9ed'};
 paintSatinSector(ctx,{...base,occupied:false});assert.deepEqual(history,[[4,5]]);assert.equal(fills,0);assert.deepEqual(dash,[]);
 history=[];
 paintSatinSector(ctx,{...base,occupied:true});assert.ok(history.length>=2);assert.ok(history.every(v=>v.length===0));assert.equal(fills,1);
});

test('unmounted bands and true layout gaps get a guide, fully covered bands do not',()=>{
 assert.deepEqual(emptyOrbitArcs([]),[[0,Math.PI*2]]);
 assert.deepEqual(emptyOrbitArcs([{start:9,length:6},{start:3,length:6}]),[]);
 const [gap]=emptyOrbitArcs([{start:10,length:4}]);
 assert.ok(gap[0]>-Math.PI/6&&gap[1]<Math.PI*7/6);
 assert.equal(emptyOrbitArcs([{start:2,length:2},{start:8,length:2}]).length,2);
});
