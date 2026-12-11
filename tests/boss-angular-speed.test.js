import test from 'node:test';
import assert from 'node:assert/strict';
import Enemy,{fitBossOrbit} from '../src/games/star-breaker/entities/Enemy.js';
const core={x:0,y:0,radius:17},r=500;
const make=sign=>Object.assign(new Enemy(r,0,'boss'),{isBoss:true,radius:52,speed:70,spiralDirection:sign});
const radius=b=>Math.hypot(b.x,b.y);
const near=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,`${a} vs ${b}`);
test('boss approaches at 75% and sweeps at 50% at corresponding phases',()=>{
 for(const direction of [-1,1]){
  const b=make(direction),contact=core.radius+b.radius;
  let frame=0;
  while(b.orbitPhase!=='done'&&frame<3000){
   b.update(1/60,core);frame++;
   const p=Math.min(1,(frame*b.speed*.8*.75/60)/1080);
   const expectedRadius=p===1?contact-1e-7:r+(contact-r)*(p+Math.sin(Math.PI*p)*.25/Math.PI);
   const oldAngle=8*Math.PI*Math.log(r/expectedRadius)/Math.log(r/contact);
   near(radius(b),expectedRadius);
   near(b.orbitTurn,oldAngle*(.5/.75));
  }
  assert.equal(b.orbitPhase,'done');
  assert.equal(frame,Math.ceil(1080/(70*.8*.75/60)));
 }
});
test('pre-entry direct approach is 75% and older mid-orbit saves do not jump',()=>{
 const off=Object.assign(new Enemy(-120,230,'boss'),{isBoss:true,radius:52,speed:70,enteringView:true});
 const target={x:180,y:230,radius:17};
 off.update(.1,target,1,0,{left:0,right:360,top:0,bottom:460});
 near(off.x,-120+70*.8*.75*.1);near(off.y,230);assert.equal(off.enteringView,true);
 for(const direction of [-1,1]){
  const b=make(direction),motion=280,d=.25,s=motion/1080,rr=r+(69-r)*(s+Math.sin(Math.PI*s)*d/Math.PI);
  const oldTurn=8*Math.PI*Math.log(r/rr)/Math.log(r/69);
  Object.assign(b,{orbitSpiralVersion:1,orbitStartRadius:r,orbitStartAngle:.3,orbitArc:8*Math.PI,orbitDuration:1080,orbitMotion:motion,orbitTurn:oldTurn,orbitPhase:'spiral',
    x:Math.cos(.3+direction*oldTurn)*rr,y:Math.sin(.3+direction*oldTurn)*rr});
  const pose=[b.x,b.y];fitBossOrbit(b,core);fitBossOrbit(b,core);
  assert.deepEqual([b.x,b.y],pose);near(b.orbitMotion,motion);near(b.orbitArc,(16/3)*Math.PI);
  near(b.orbitStartAngle+direction*b.orbitTurn,.3+direction*oldTurn);
  b.update(1/60,core);assert.ok(Math.hypot(b.x-pose[0],b.y-pose[1])<3);
 }
});
