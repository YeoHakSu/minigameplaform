import {waveArrival,waveTravel} from './rewardGravityV146.js';

const propagationRate=1; // Twice the V152 rate (.5). Pulse cadence is unchanged.
export const rewardSurfaceArrival=(distance)=>waveArrival(distance,0)/propagationRate;
const pulses=[[0,1],[680,.58],[1360,.31]];
export function rewardSurfaceWaves(elapsed,geometry,w,h){
 return pulses.map(([delay,gain])=>rewardSurfaceWave((elapsed-delay)*propagationRate,geometry,w,h,gain)).filter(Boolean);
}

export function rewardSurfaceWave(age,geometry,w,h,gain=1){
 if(!geometry?.flights||age<0||age>5000)return null;
 const {ring,tx,ty,scale}=geometry,radius=ring+waveTravel(age)*scale;
 const limit=Math.hypot(Math.max(tx,w-tx),Math.max(ty,h-ty));
 const depth=(14+Math.min(23,age*.010))*scale;
 if(radius-depth*2.15>limit)return null;
 const strength=(.28+.72*Math.min(1,age/180))*(1-age/5000)**1.37*gain;
 return {tx,ty,radius,depth,strength,limit,ring};
}

// One deforming water surface: a broad crest and a darker trough behind it.
export function paintRewardSurface(ctx,w,h,wave){
 if(!wave)return;
 const {tx,ty,radius,depth,strength,ring}=wave;
 const inner=Math.max(ring-2,radius-2.15*depth),outer=radius+.98*depth;
 if(outer<=inner)return;
 const field=ctx.createRadialGradient(tx,ty,inner,tx,ty,outer);
 const stops=[[-2.15,'rgba(0,0,0,0)'],[-1.64,'rgba(39,40,45,.13)'],[-1.19,'rgba(82,84,91,.18)'],[-.76,'rgba(0,0,0,.54)'],[-.38,'rgba(12,12,15,.36)'],[-.07,'rgba(8,8,11,.63)'],[.12,'rgba(116,118,125,.30)'],[.44,'rgba(55,56,62,.22)'],[.98,'rgba(0,0,0,0)']];
 field.addColorStop(0,'rgba(0,0,0,0)');
 for(const [offset,color] of stops){const p=(radius+offset*depth-inner)/(outer-inner);if(p>0&&p<1)field.addColorStop(p,color);}
 field.addColorStop(1,'rgba(0,0,0,0)');
 ctx.globalAlpha=strength;ctx.fillStyle=field;ctx.fillRect(0,0,w,h);
 // Small surface marks bend over the crest, then disappear into the sky.
 // Unlike radial outlines, these follow the height field, not the contour.
 const paths=[new Path2D(),new Path2D(),new Path2D()];
 const step=18, sample=6;
 function node(x,y){
  const dx=x-tx,dy=y-ty,d=Math.hypot(dx,dy),v=(d-radius)/depth;
  if(d<ring||v< -2.12||v>.96)return [x,y,0];
  const envelope=Math.min(1,(v+2.12)*1.6,(.96-v)*2.1);
  const crest=Math.exp(-((v-.04)**2)/.29),wake=Math.exp(-((v+1.25)**2)/.29);
  const lift=(crest-.56*Math.exp(-((v+.65)**2)/.18)+.51*wake)*strength;
  return [x+dx/Math.max(1,d)*lift*3,y+dy/Math.max(1,d)*lift*3-10*lift,envelope*(.24+.76*Math.max(crest,wake*.68))];
 }
 function segment(a,b){
  const k=Math.min(a[2],b[2]);if(k<.18)return;
  const path=paths[k>.68?2:k>.39?1:0];
  path.moveTo(a[0],a[1]);path.lineTo(b[0],b[1]);
 }
 for(let y=0;y<=h;y+=step){let prev=node(0,y);for(let x=sample;x<=w+sample;x+=sample){const next=node(x,y);segment(prev,next);prev=next;}}
 for(let x=0;x<=w;x+=step){let prev=node(x,0);for(let y=sample;y<=h+sample;y+=sample){const next=node(x,y);segment(prev,next);prev=next;}}
 ctx.lineWidth=.7;ctx.strokeStyle='#65666b';
 for(const [i,path] of paths.entries()){ctx.globalAlpha=strength*[.05,.12,.23][i];ctx.stroke(path);}

}

export function rippleRewardLight(x,y,wave){
 if(!wave)return [x,y];
 const dx=x-wave.tx,dy=y-wave.ty,d=Math.hypot(dx,dy),s=(d-wave.radius)/wave.depth;
 if(!d||d<wave.ring||s< -2.15||s>.98)return [x,y];
 const shift=(4.2*Math.exp(-((s-.12)**2)/.17)-3*Math.exp(-((s+.65)**2)/.22))*wave.strength;
 return [x+dx/d*shift,y+dy/d*shift];
}
