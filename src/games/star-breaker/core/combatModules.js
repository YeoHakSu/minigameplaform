import {layoutArc} from './slotLayouts.js';
import {layoutSlotAt,ringSlotMultiplier} from './slotLayouts.js';
import Projectile from '../entities/Projectile.js';
import {predictBossIntercept} from '../entities/Enemy.js';
import {leadTarget} from './projectileAim.js';
import {followerVisualInk,traceFollowerGlyph} from './followerGlyphs.js';
import {coreSize} from './betaConfig.js';
import {modulePower} from './campaignV30.js';
import {FOLLOWER_BY_ID,abilityValues,followerRank,brakeSlow,BRAKE_DURATION} from './growthV31.js';
const MAX_SHOTS=320;
const BRAKE_MODULES=new Set(['green','multiply','cluster','chainsplit','seeksplit']);
const living=e=>e.enemies.filter(v=>v.alive&&!v.isComet&&!(v.recruitShield>0));
const nearby=(e,t,r=280,visited=new Set())=>living(e).filter(v=>v!==t&&!visited.has(v)&&Math.hypot(v.x-t.x,v.y-t.y)<=r).sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y));
export function powers(e){const a={};for(const u of e.fleet.units)if(FOLLOWER_BY_ID[u.colorId])a[u.colorId]=(a[u.colorId]||0)+modulePower(u,e.campaign);return a;}
function shot(e,origin,target,damage,radius,color,meta={},visited=[]){const list=e.weaponManager.projectiles;if(list.length>=MAX_SHOTS||e.state.gameOver)return null;const p=new Projectile({x:origin.x,y:origin.y,target,damage,speed:meta.speed||720,radius,color,lifetime:2,piercing:0});Object.assign(p,meta,{moduleSecondary:true});for(const v of visited)p.hitTargets.add(v);list.push(p);return p;}
function aim(origin,angle,dist=300){return {x:origin.x+Math.cos(angle)*dist,y:origin.y+Math.sin(angle)*dist};}
function fan(e,origin,angle,n,damage,radius,color,meta,visited=[]){for(let i=0;i<Math.min(12,n);i++){const k=(i-(n-1)/2)*8,o={x:origin.x-Math.sin(angle)*k,y:origin.y+Math.cos(angle)*k};shot(e,o,aim(o,angle),damage,radius,color,meta,visited);}}
// Three inner ports and three staggered outer ports. Geometry shared by UI and combat.
export const sectorAngle=slot=>-Math.PI/2+(slot%3)*2*Math.PI/3+(slot>=3?Math.PI/3:0);
export function sectorForAngle(angle,layer=0){const offset=-Math.PI/2+(layer?Math.PI/3:0),n=Math.floor((angle-offset+Math.PI/3)/(2*Math.PI/3));return layer*3+((n%3)+3)%3;}
export function sectorBands(e){const extra=Math.max(0,coreSize(Object.values(e.shopLevels||{}).reduce((a,b)=>a+b,0))-1)*30;const factor=e.previewGeometry?1:.9;return [{inner:(56+extra)*factor,outer:(118+extra)*factor,port:(87+extra)*factor},{inner:(132+extra)*factor,outer:(208+extra)*factor,port:(170+extra)*factor}];}
export function sectorRadius(e,layer=0){return sectorBands(e)[layer].inner;}
export function sectorSlots(engine,angle,layer){const slot=engine.campaign?.growth?.ringLayouts?layoutSlotAt(engine.campaign.growth.ringLayouts,angle,layer,engine.campaign.growth.ringRotationSteps):sectorForAngle(angle,layer);return slot===undefined?[]:[slot];}
// The smallest configured enemy diameter is 18; two lanes leave no gap.
export function parallelSpacing(n,radius=5){return Math.max(2*radius+2,16.56*Math.sqrt(2/Math.max(2,n)));}
// Plain family metadata survives snapshots. Restore rejoins each volley’s
// object identity so subsequent sectors count it once across all live lanes.
export function restoreParallelFamilies(e){
 const groups=new Map();
 let last=0;
 for(const p of e.weaponManager.projectiles){
  const family=p.parallelFamily;
  if(!Number.isSafeInteger(family?.id)||family.id<1||!Number.isInteger(family.count)||family.count<1||family.count>23||!Array.isArray(family.layers)){
   delete p.parallelFamily;continue;
  }
  if(!groups.has(family.id))groups.set(family.id,family);
  p.parallelFamily=groups.get(family.id);
  last=Math.max(last,family.id);
 }
 e.parallelFamilyCounter=last;
}
function parallel(e,p,count,damage,meta){
 Object.assign(p,{damage,homingDelay:.08});
 let group=p.parallelFamily;
 if(!group){
  e.parallelFamilyCounter=(e.parallelFamilyCounter||0)+1;
  group={id:e.parallelFamilyCounter,count:1,layers:[0,0,0]};
  p.parallelFamily=group;
 }
 // A volley receives one multishot contribution per ring, even when its
 // edge lanes cross neighboring sectors. A stronger sector can top it up.
 const layer=p.sectorLayer||0,previous=group.layers[layer]||0;
 const requested=Math.min(11,count-1);
 if(requested<=previous)return;
 group.layers[layer]=requested;
 const list=e.weaponManager.projectiles,oldCount=group.count;
 const extra=Math.max(0,Math.min(requested-previous,23-oldCount,MAX_SHOTS-list.length));
 if(!extra)return;
 const total=oldCount+extra,spacing=parallelSpacing(total,p.radius),inset=Math.floor(extra/2);
 const {x,y,dx,dy}=p,angle=Math.atan2(dy,dx),oldOffset=p.parallelOffset||0;
 const at=(q,index)=>{
  const offset=(index-(total-1)/2)*spacing,shift=offset-(q.parallelOffset||0);
  return {x:q.x-q.dy*shift,y:q.y+q.dx*shift,parallelCount:total,parallelIndex:index,parallelOffset:offset};
 };
 const original={x,y,dx,dy,parallelOffset:oldOffset};
 const existing=oldCount===1?[p]:list.filter(q=>!q.destroyed&&q.parallelFamily===group);
 for(const q of existing){
  const adjusted=at(q,(q.parallelIndex||0)+inset);
  if(q.orbitalShot)q.shiftSweptPath?.(adjusted.x-q.x,adjusted.y-q.y);
  Object.assign(q,adjusted);
 }
 group.count=total;
 for(let i=0;i<extra;i++){
  const index=i<inset?i:i+oldCount,o=at(original,index);
  const q=shot(e,o,aim(o,angle),damage,p.radius,p.color,{...meta,parallelCount:total,parallelIndex:index,parallelOffset:o.parallelOffset,sectorPending:p.sectorPending,sectorLayer:p.sectorLayer,orbitalShot:p.orbitalShot,orbitalRings:p.orbitalRings,sectorEffects:[...(p.sectorEffects||[])],lifetime:p.lifetime,homing:p.homing,homingTurnRate:p.homingTurnRate,homingDelay:.08},p.hitTargets||[]);
  if(q){q.dx=dx;q.dy=dy;q.parallelFamily=group;}
 }
}
function applySector(e,p,slot){const u=e.fleet.units.find(v=>v.slot===slot),m=FOLLOWER_BY_ID[u?.colorId];if(!m)return;const potency=ringSlotMultiplier(e.campaign?.growth,Math.floor(slot/3)),v=abilityValues(u,modulePower(u,e.campaign)*potency);v.brakeSlow=Math.min(.65,v.brakeSlow*potency);v.homingTurnRate=Math.min(12,v.homingTurnRate*potency);const angle=Math.atan2(p.dy,p.dx),origin={x:p.x,y:p.y},damage=p.damage,rad=p.radius,meta={moduleId:m.id,followerVisualId:m.id,moduleData:v,moduleDepth:0,volley:e.runId+'-'+e.state.elapsedTime+'-'+slot,speed:p.speed};p.sectorEffects=[...(p.sectorEffects||[]),meta];Object.assign(p,meta,{color:m.hex,damage:damage*(m.id==='homing'?potency:v.strength)});e.moduleSeen?.add(m.id);
 if(m.id==='homing'||m.a==='homing'||m.b==='homing'){p.homing=true;p.homingTurnRate=Math.max(p.homingTurnRate||0,v.homingTurnRate);}
 if(['red','carpet','cross','multiply','seekvolley'].includes(m.id)){parallel(e,p,v.count,damage*.65*v.strength,meta);}

}
export function convertSectorShots(e){const list=e.weaponManager.projectiles,bands=sectorBands(e);for(let layer=0;layer<2;layer++){for(const p of [...list]){if(!p.sectorPending||p.destroyed||(p.sectorLayer||0)!==layer||Math.hypot(p.x-e.player.x,p.y-e.player.y)<bands[layer].inner)continue;p.sectorLayer=layer+1;p.sectorPending=layer===0;const slots=sectorSlots(e,Math.atan2(p.y-e.player.y,p.x-e.player.x),layer);let active=[p];for(const slot of slots){const before=list.length;for(const q of active)applySector(e,q,slot);active=[...active,...list.slice(before)];}}}}
function entersRadius(s,p,r){
 const x=s.startX-p.x,y=s.startY-p.y,dx=s.endX-s.startX,dy=s.endY-s.startY;
 const c=x*x+y*y-r*r,a=dx*dx+dy*dy,b=x*dx+y*dy,d=b*b-a*c;
 if(c<=0||a<=0||b>=0||d<0)return null;
 const time=c/(-b+Math.sqrt(d));
 return time<=1?time:null;
}
export function convertOrbitalShots(e){
 const list=e.weaponManager.projectiles,bands=sectorBands(e);
 for(const layer of [1,0]){
  for(const p of [...list]){
   const s=p.orbitalShot&&!p.destroyed&&!(p.orbitalRings&(1<<layer))&&p.sweptSegment;
   if(!s)continue;
   const time=entersRadius(s,e.player,bands[layer].outer);
   if(time===null)continue;
   // First contact wins if the enemy intercepts the pellet before the ring.
   if(e.enemies.some(enemy=>{
    if(!enemy.alive||enemy.isComet||enemy.recruitShield>0)return false;
    const hit=p.contactTime(enemy);return hit!==null&&hit<=time;
   }))continue;
   p.orbitalRings|=1<<layer;p.sectorLayer=layer+1;
   const angle=Math.atan2(s.startY+(s.endY-s.startY)*time-e.player.y,s.startX+(s.endX-s.startX)*time-e.player.x);
   for(const slot of sectorSlots(e,angle,layer)){
    applySector(e,p,slot);
   }
  }
 }
}
export function moduleHit(e,t,p){
 const effects=p.sectorEffects?.length?p.sectorEffects:[p];
 // The two rings can tag the same hit. Resolve their strongest brake once, so
 // reversing ring order cannot change either strength or the downstream chain.
 const brake=effects.reduce((strongest,effect)=>{
  if(!BRAKE_MODULES.has(effect.moduleId)||!effect.moduleData)return strongest;
  const v=effect.moduleData;return Math.max(strongest,v.brakeSlow??brakeSlow(v.stars));
 },p.brakePayload||0);
 if(brake>0&&t.alive&&!t.isComet&&!(t.recruitShield>0)&&!e.state.gameOver){
  t.addStatusEffect?.({id:'brake',duration:BRAKE_DURATION,value:brake});
 }
 for(const effect of effects)applyModuleHit(e,t,{...p,...effect,brakePayload:brake,sectorEffects:null});
}
function applyModuleHit(e,t,p){
 if(!p.moduleId||!p.moduleData||e.state.gameOver)return;
 const id=p.moduleId,v=p.moduleData,depth=p.moduleDepth||0,d=p.damage,m=FOLLOWER_BY_ID[id];if(!m)return;
 const visited=new Set(p.hitTargets);visited.add(t);const origin={x:t.x,y:t.y},angle=Math.atan2(p.dy,p.dx),meta={moduleId:id,followerVisualId:id,moduleData:v,moduleDepth:depth+1,volley:p.volley,speed:p.speed,homing:!!p.homing,homingTurnRate:p.homingTurnRate||0,...(p.brakePayload?{brakePayload:p.brakePayload}:{})};
 const blast=(r,mult,overlap=false)=>{e.fleet.pushEffect({kind:'blast',x:t.x,y:t.y,tx:t.x,ty:t.y,color:m.hex,radius:r,duration:.28});for(const n of nearby(e,t,r)){let k=mult;if(overlap){if(n.lastCarpet===p.volley)k*=1.5+.15*v.stars;n.lastCarpet=p.volley;}e.buffDamage(n,d*k,m.name);}};
 const bounce=(ratio,rad=p.radius)=>{
  if(depth>=v.bounces)return;
  const next=nearby(e,t,330,visited)[0];
  if(!next)return;
  const speed=meta.speed||720;
  const point=next.isBoss&&e.player
   ?predictBossIntercept(next,{...origin,radius:rad},speed,e.relicEffects?.slow,e.player,e.view)
   :leadTarget(origin,next,speed,.85);
  const q=shot(e,origin,point,d*ratio,rad,m.hex,{...meta,ricochetShot:true},visited);
  if(q?.homing)q.homingTarget=next;
 };
 switch(id){
 case 'seekbomb':case 'orange':blast(v.radius,.65);break;
 case 'cross':case 'seekchain':case 'yellow':bounce(.75);break;
 case 'carpet':blast(v.radius,.65,true);break;
 case 'chainblast':blast(Math.min(280,v.radius*(1+depth*.25)),.48);bounce(.85);break;
 case 'cluster':blast(v.radius,.5);break;
 case 'chainsplit':bounce(.8);break;
 }
}
export function tickModules(e,dt){convertSectorShots(e);convertOrbitalShots(e);if(!e.crossBursts?.length)return;const ready=e.crossBursts.filter(b=>b.at<=e.state.elapsedTime);e.crossBursts=e.crossBursts.filter(b=>b.at>e.state.elapsedTime);for(const b of ready)fan(e,b.mid,b.angle,b.n,b.damage,5,b.color,{...b.meta,moduleId:null});}
// Original geometric silhouettes and ability colors, simplified for small screens.
function glyph(ctx,id,c,x=0,y=0,scale=1){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=2.4;ctx.lineCap='round';ctx.lineJoin='round';
 if(id==='red'){for(const xx of [-8,0,8])ctx.fillRect(xx-1.7,-10,3.4,20);}
 else if(id==='orange'){ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.stroke();ctx.fillRect(-2.7,-2.7,5.4,5.4);}
 else if(id==='yellow'){ctx.beginPath();ctx.moveTo(-10,-6);ctx.lineTo(0,6);ctx.lineTo(10,-6);ctx.stroke();}
 else if(id==='green'){for(const xx of [-5,5]){ctx.beginPath();ctx.moveTo(xx+3,-7);ctx.lineTo(xx-3,0);ctx.lineTo(xx+3,7);ctx.stroke();}}
 else if(id==='homing'){ctx.beginPath();ctx.moveTo(-8,7);ctx.quadraticCurveTo(10,9,3,-9);ctx.lineTo(-3,-4);ctx.moveTo(3,-9);ctx.lineTo(9,-4);ctx.stroke();}
 ctx.restore();
}
function drawLegacyModule(ctx,u,hideRankLabel=false){
 const m=FOLLOWER_BY_ID[u.colorId];if(!m)return;const n={triangle:3,square:4,pentagon:5,hexagon:6}[u.shape]||3,r=25+n-3,angle=-Math.PI/2+(n===4?Math.PI/4:0),c=m.a?FOLLOWER_BY_ID[m.a].hex:m.hex,d=m.b?FOLLOWER_BY_ID[m.b].hex:c;
 ctx.save();ctx.translate(u.x,u.y);
 const outline=()=>{ctx.beginPath();for(let i=0;i<n;i++){const a=angle+i*Math.PI*2/n;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();};
 outline();ctx.fillStyle='#101c2b';ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=2.6;ctx.shadowBlur=3;ctx.shadowColor=c;ctx.stroke();ctx.shadowBlur=0;
 if(m.a){
  // Fill two halves inside the silhouette and draw the two original symbols side by side.
  ctx.save();outline();ctx.clip();ctx.globalAlpha=.24;ctx.fillStyle=c;ctx.fillRect(-r,-r,r,2*r);ctx.fillStyle=d;ctx.fillRect(0,-r,r,2*r);ctx.restore();
  glyph(ctx,m.a,c,-6,3,.52);glyph(ctx,m.b,d,6,3,.52);
 }else glyph(ctx,m.id,c,0,2,1);
 ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle='#0a1421';ctx.lineWidth=3;
 if(u.stars&&!hideRankLabel){ctx.fillStyle='#ffd966';ctx.fillText('★'+followerRank(u.stars),0,-r-7);}
 ctx.restore();
}

const previewMedal=typeof Image==='function'?new Image():null;
if(previewMedal)previewMedal.src=new URL('../../../art/orbital-metal/medallion.webp',import.meta.url).href;
export function drawModule(ctx,u,e,hideRankLabel=false){
 if(e?.legacyFollowerPresentation)return drawLegacyModule(ctx,u,hideRankLabel);
 const id=u.colorId;if(!FOLLOWER_BY_ID[id])return;
 const r=25+({triangle:3,square:4,pentagon:5,hexagon:6}[u.shape]||3)-3;
 const ink=followerVisualInk(id);
 ctx.save();ctx.translate(u.x,u.y);
 const band=sectorBands(e)[u.slot>=3?1:0];
 const span=layoutArc(e.campaign?.growth?.ringLayouts,u.slot)?.length??4;
 const clearance=Math.min((band.outer-band.inner)*.41,band.port*Math.sin(Math.min(6,span)*Math.PI/12)*.83);
 const badge=Math.min(26,clearance);
 ctx.save();
 ctx.beginPath();ctx.arc(0,0,badge,0,Math.PI*2);ctx.clip();
 const shade=ctx.createRadialGradient(-badge*.38,-badge*.7,0,0,0,badge*1.12);
 shade.addColorStop(0,'#32363a');shade.addColorStop(.75,'#0c1116');shade.addColorStop(1,'#030509');
 ctx.fillStyle=shade;ctx.fillRect(-badge,-badge,badge*2,badge*2);
 if(previewMedal?.complete&&previewMedal.naturalWidth)ctx.drawImage(previewMedal,-badge*1.12,-badge*1.12,badge*2.24,badge*2.24);
 ctx.restore();
 ctx.save();ctx.scale(badge*.034,badge*.034);
 if(traceFollowerGlyph(ctx,id)){
  ctx.strokeStyle=ink;ctx.lineWidth=2.75;ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor=ink;ctx.shadowBlur=2;ctx.stroke();ctx.shadowBlur=0;
 }
 ctx.restore();
 ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle='#0a1421';ctx.lineWidth=3;
 if(u.stars&&!hideRankLabel){ctx.fillStyle='#ffd966';ctx.fillText('★'+followerRank(u.stars),0,-r-4);}
 ctx.restore();
}
