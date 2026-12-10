import React,{useEffect,useRef} from 'react';
import {clampStar,makeRewardStars,rewardPoint,rewardFlight,rewardStarCount,REWARD_GATHER_MS} from './rewardStarsV142.js';
import './RewardStarsV142.css';

const points=makeRewardStars();
const gold='#ffc66a',blue='#55a6ff';
function sparkle(color,ray){
 const s=document.createElement('canvas');s.width=s.height=96;
 const ctx=s.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,46);
 g.addColorStop(0,color===blue?'#e2f4ff':'#fffbef');g.addColorStop(.18,color+'da');
 g.addColorStop(.48,color+'4c');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
 if(ray){ctx.fillStyle=color+'bf';ctx.beginPath();ctx.moveTo(48,17);ctx.quadraticCurveTo(50,46,68,48);
 ctx.quadraticCurveTo(50,50,48,79);ctx.quadraticCurveTo(46,50,28,48);ctx.quadraticCurveTo(46,46,48,17);ctx.fill();}
 return s;
}
export default function RewardStarsV142({elapsed,claim,anchor,active}){
 const ref=useRef(null),values=useRef({elapsed,claim,active});
 values.current={elapsed,claim,active};
 useEffect(()=>{
  const canvas=ref.current,ctx=canvas?.getContext('2d');if(!ctx)return;
  const sprites=[sparkle(gold,false),sparkle(gold,true),sparkle(blue,false),sparkle(blue,true)];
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
  const air=(o,t)=>[o.x*w+2*Math.sin(t*.00062+o.c*6.283),o.y*h+2.5*Math.cos(t*.00059+o.b*6.283)];
  function draw(t){
   const {elapsed,claim,active}=values.current,reducing=motion.matches;
   const gathering=!!claim&&!reducing&&t-claim.at<REWARD_GATHER_MS;
   const counting=!claim||t-claim.at>=REWARD_GATHER_MS;
   const n=active?rewardStarCount(gathering?claim.elapsed:counting?elapsed:0):0;
   if(n||geometry)ctx.clearRect(0,0,w,h);
   if(!n){geometry=null;return;}
   if(gathering&&geometry?.at!==claim.at){
    const r=canvas.getBoundingClientRect(),a=anchor.current?.getBoundingClientRect();
    const tx=a?a.x+a.width/2-r.x:27,ty=a?a.y+a.height/2-r.y:136;
    geometry={at:claim.at,tx,ty,flights:points.slice(0,n).map(o=>rewardFlight(o,Math.hypot(o.x*w-tx,o.y*h-ty)))};
   }
   if(!gathering)geometry={};
   for(let i=0;i<n;i++){
    const o=points[i],flight=geometry.flights?.[i],m=flight?clampStar((t-claim.at-flight.delay)/flight.duration):0;
    if(m===1)continue;
    const [ox,oy]=air(o,reducing?0:flight?Math.min(t,claim.at+flight.delay):t);
    const [x,y]=m?rewardPoint(o,ox,oy,geometry.tx,geometry.ty,m):[ox,oy];
    const ray=!o.small&&o.ray,r=(.56+.82*o.d)*(o.small?.62:1)*(ray?5.4:3.7);
    const alpha=(.46+.36*o.c+(reducing?0:.18*Math.sin(t*.00185+o.b*6.283)))*(o.small?.46:1)*(1-clampStar((m-.88)/.12));
    if(m>.05&&m<.97&&!o.small&&i%2===0){
     const [bx,by]=rewardPoint(o,ox,oy,geometry.tx,geometry.ty,Math.max(0,m-47/flight.duration));
     ctx.globalAlpha=alpha*.29;ctx.strokeStyle=o.blue?blue:gold;ctx.lineWidth=ray?.84:.5;
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(bx,by);ctx.stroke();
    }
    ctx.globalAlpha=alpha;ctx.drawImage(sprites[(o.blue?2:0)+(ray?1:0)],x-r,y-r,r*2,r*2);
   }
   ctx.globalAlpha=1;
  }
  function tick(t){if(t-last>=31){last=t;draw(t);}handle=requestAnimationFrame(tick);}
  function visibility(){cancelAnimationFrame(handle);if(!document.hidden)handle=requestAnimationFrame(tick);}
  document.addEventListener('visibilitychange',visibility);visibility();
  return ()=>{cancelAnimationFrame(handle);backdrop.disconnect();document.removeEventListener('visibilitychange',visibility);};
 },[anchor]);
 return <canvas className="sr142-reward-stars" aria-hidden="true" ref={ref}/>;
}
