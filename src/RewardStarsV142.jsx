import {waveScale} from './rewardGravityV146.js';
import {rewardSurfaceWaves,rewardSurfaceArrival,paintRewardSurface,rippleRewardLight} from './rewardSurfaceWave.js';
import React,{useEffect,useRef} from 'react';
import {clampStar,makeRewardStars,rewardPoint,rewardFlight,rewardStarCount,REWARD_GATHER_MS} from './rewardStarsV142.js';
import './RewardStarsV142.css';

const all=makeRewardStars(1015),points=all.slice(0,765);
const extras=all.slice(765).map(o=>({...o,small:true,ray:false,extra:true}));
const extraLimit=100;
// The approved white highlight and faint extra stars, independent of reward amounts.
const option={large:.29,scale:1.23,white:.175,lift:.47};
const originalRays=points.filter(s=>s.ray&&!s.small).length;
const promote=option?new Set(points.map((s,i)=>({s,i,j:Math.imul(i+19,2654435761)>>>0}))
  .filter(({s})=>!s.ray&&!s.small).sort((a,b)=>a.j-b.j)
  .slice(0,Math.round(points.length*option.large)-originalRays).map(({i})=>i)):new Set();
const chosen=i=>i%3===((Math.imul(Math.floor(i/3),2654435761)>>>8)%3);
const gold='#ffc66a',blue='#55a6ff';
function sparkle(color,ray,white=0){
 const s=document.createElement('canvas');s.width=s.height=96;
 const ctx=s.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,46);
 if(white){g.addColorStop(0,'#ffffff');g.addColorStop(white,'#ffffff');g.addColorStop(white+(ray?.10:.064),color+'e0');}
 else{g.addColorStop(0,color===blue?'#e2f4ff':'#fffbef');g.addColorStop(.18,color+'da');}
 g.addColorStop(.48,color+'4c');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
 if(ray){ctx.fillStyle=color+'bf';ctx.beginPath();ctx.moveTo(48,17);ctx.quadraticCurveTo(50,46,68,48);
 ctx.quadraticCurveTo(50,50,48,79);ctx.quadraticCurveTo(46,50,28,48);ctx.quadraticCurveTo(46,46,48,17);ctx.fill();}
 if(ray&&white){
   const pin=ctx.createRadialGradient(48,48,0,48,48,2+white*72);
   pin.addColorStop(0,'#ffffff');pin.addColorStop(.46,'#ffffff');pin.addColorStop(1,'#ffffff00');
   ctx.fillStyle=pin;ctx.fillRect(26,26,44,44);
 }
 return s;
}
export default function RewardStarsV142({elapsed,claim,anchor,active,onGathered}){
 const ref=useRef(null),values=useRef({elapsed,claim,active});
 values.current={elapsed,claim,active};
 useEffect(()=>{
  const canvas=ref.current,ctx=canvas?.getContext('2d');if(!ctx)return;
  const white=option?.white??0;
  const sprites=[sparkle(gold,false,white*.70),sparkle(gold,true,white),sparkle(blue,false,white*.70),sparkle(blue,true,white)];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let handle=0,last=-Infinity,w=0,h=0,dpr=0,geometry=null;
  function fit(){
   const rect=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2);
   if(rect.width===w&&rect.height===h&&ratio===dpr)return;
   w=rect.width;h=rect.height;dpr=ratio;
   canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);
   geometry=null;
  }
  const backdrop=new ResizeObserver(fit);backdrop.observe(canvas);fit();
  const air=(o,t)=>[o.x*w+2*Math.sin(t*.00062+o.c*6.283),o.y*h+3.5*Math.cos(t*.00059+o.b*6.283)];
  function draw(t){
   const {elapsed,claim,active}=values.current,reducing=motion.matches;
   const gathering=!!claim&&!reducing&&t-claim.at<REWARD_GATHER_MS;
   const counting=!claim||t-claim.at>=REWARD_GATHER_MS;
   const base=active?rewardStarCount(gathering?claim.elapsed:counting?elapsed:0):0;
   const n=base+Math.round(extraLimit*base/points.length);
   const star=i=>i<base?points[i]:extras[i-base];
   if(n||geometry)ctx.clearRect(0,0,w,h);
   if(!n){geometry=null;if(gathering)onGathered.current?.();return;}
   if(gathering&&geometry?.at!==claim.at){
    const r=canvas.getBoundingClientRect(),a=anchor.current?.getBoundingClientRect();
    const ring=anchor.current?.closest("button")?.getBoundingClientRect().width/2||32;
    const tx=a?a.x+a.width/2-r.x:27,ty=a?a.y+a.height/2-r.y:136;
    const scale=waveScale(w,h);
    geometry={at:claim.at,tx,ty,ring,scale,flights:Array.from({length:n},(_,i)=>{
      const o=star(i), [ox,oy]=air(o,claim.at), distance=Math.hypot(ox-tx,oy-ty);
      return {...rewardFlight(o,distance),ox,oy,delay:rewardSurfaceArrival(Math.max(0,distance-ring)/scale)};
    })};
    geometry.finishAt=Math.max(...geometry.flights.map(({delay,duration})=>delay+duration));
   }
   if(!gathering)geometry={};
   const waves=gathering?rewardSurfaceWaves(t-claim.at,geometry,w,h):[];
   // Clear the canvas first, then publish the receipt after the last flight
   // (and its outgoing ripple) has finished; avoid waiting out the fallback.
   if(gathering&&t-claim.at>=geometry.finishAt&&waves.length===0){
    geometry=null;onGathered.current?.();return;
   }
   for(const wave of waves)paintRewardSurface(ctx,w,h,wave);
   const refraction=(x,y)=>waves.reduce((point,wave)=>rippleRewardLight(...point,wave),[x,y]);
   for(let i=0;i<n;i++){
    const o=star(i),flight=geometry.flights?.[i],m=flight?clampStar((t-claim.at-flight.delay)/flight.duration):0;
    if(m===1)continue;
    const [ox,oy]=flight?[flight.ox,flight.oy]:air(o,reducing?0:t);
    const [px,py]=m?rewardPoint(o,ox,oy,geometry.tx,geometry.ty,m):[ox,oy];
    const [x,y]=refraction(px,py);
    const ray=!o.small&&(o.ray||promote.has(i)),r=(.56+.82*o.d)*(o.extra?.45:o.small?.62:1)*(ray?5.4*(option?.scale??1):3.7);
    const alpha=(.46+.36*o.c+(reducing?0:.18*Math.sin(t*.00185+o.b*6.283)))*(o.extra?.46:o.small?.46:1)*(1-clampStar((m-.88)/.12));
    const lights=option&&!o.small?Math.min(1,alpha*(1+(ray?option.lift:chosen(i)?.26:option.lift*.18))):alpha;
    if(m>.05&&m<.97&&!o.small&&i%2===0){
     const [bx,by]=refraction(...rewardPoint(o,ox,oy,geometry.tx,geometry.ty,Math.max(0,m-47/flight.duration)));
     ctx.globalAlpha=lights*.29;ctx.strokeStyle=o.blue?blue:gold;ctx.lineWidth=ray?.84:.5;
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(bx,by);ctx.stroke();
    }
    ctx.globalAlpha=lights;ctx.drawImage(sprites[(o.blue?2:0)+(ray?1:0)],x-r,y-r,r*2,r*2);
   }
   ctx.globalAlpha=1;
  }
  function tick(t){if(t-last>=31){last=t;draw(t);}handle=requestAnimationFrame(tick);}
  function visibility(){cancelAnimationFrame(handle);if(!document.hidden)handle=requestAnimationFrame(tick);}
  document.addEventListener('visibilitychange',visibility);visibility();
  return ()=>{cancelAnimationFrame(handle);backdrop.disconnect();document.removeEventListener('visibilitychange',visibility);};
 },[anchor,onGathered]);
 return <canvas className="sr142-reward-stars" aria-hidden="true" ref={ref}/>;
}
