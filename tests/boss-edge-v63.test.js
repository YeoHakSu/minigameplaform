import test from 'node:test';
import assert from 'node:assert/strict';
import {bossEdgeHealth,bossEdgeHealthPosition,bossEdgePosition,drawBossEdges} from '../src/games/star-breaker/core/bossEdgeV61.js';
const boss=(x,y,hp=73)=>({isBoss:true,x,y,radius:8,hp,maxHp:100,color:'#e44'});
test('offscreen bosses retain their marker and display remaining HP plus a proportional bar',()=>{
 assert.deepEqual(bossEdgeHealth(72.1,100),{text:'73',ratio:.721});
 assert.equal(bossEdgeHealth(15050,20000).text,'15K');
 assert.equal(bossEdgeHealth(3,100).text,'3');
 const seen=[];let ctx={measureText:t=>({width:t.length*7})};
 for(const name of ['save','restore','translate','rotate','beginPath','arc','fill','stroke','fillRect','strokeRect','fillText','moveTo','lineTo','closePath'])ctx[name]=(...p)=>seen.push([name,...p]);
 drawBossEdges(ctx,[boss(-100,160),boss(150,150),boss(500,100,0)],320,568);
 assert.equal(seen.filter(x=>x[0]==='fillText').length,1);
 assert.equal(seen.find(x=>x[0]==='fillText')[1],'73');
 assert.equal(seen.filter(x=>x[0]==='arc').length,1);
});
test('boss HP badges sit inside the canvas and separate crowded arrows',()=>{
 for(const b of [boss(-100,0),boss(400,100),boss(20,-100),boss(0,700)]){
  const pos=bossEdgePosition(b,320,568),a=bossEdgeHealthPosition(pos,320,568,50);
  assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=320&&a.y+a.h<=568);
  const c=bossEdgeHealthPosition(pos,320,568,50,[a]);
  assert.ok(a.x+a.w<=c.x||c.x+c.w<=a.x||a.y+a.h<=c.y||c.y+c.h<=a.y);
 }
});
