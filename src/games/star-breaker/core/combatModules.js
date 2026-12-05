import Projectile from '../entities/Projectile.js';
import {followerVisualInk,traceFollowerGlyph} from './followerGlyphs.js';
import {coreSize} from './betaConfig.js';
import {modulePower} from './campaignV30.js';
import {FOLLOWER_BY_ID,abilityValues} from './growthV31.js';
const MAX_SHOTS=320;
const living=e=>e.enemies.filter(v=>v.alive&&!v.isComet&&!(v.recruitShield>0));
const nearby=(e,t,r=280,visited=new Set())=>living(e).filter(v=>v!==t&&!visited.has(v)&&Math.hypot(v.x-t.x,v.y-t.y)<=r).sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y));
export function powers(e){const a={};for(const u of e.fleet.units)if(FOLLOWER_BY_ID[u.colorId])a[u.colorId]=(a[u.colorId]||0)+modulePower(u,e.campaign);return a;}
function shot(e,origin,target,damage,radius,color,meta={},visited=[]){const list=e.weaponManager.projectiles;if(list.length>=MAX_SHOTS||e.state.gameOver)return null;const p=new Projectile({x:origin.x,y:origin.y,target,damage,speed:meta.speed||720,radius,color,lifetime:2,piercing:0});Object.assign(p,meta,{moduleSecondary:true});for(const v of visited)p.hitTargets.add(v);list.push(p);return p;}
function aim(origin,angle,dist=300){return {x:origin.x+Math.cos(angle)*dist,y:origin.y+Math.sin(angle)*dist};}
function fan(e,origin,angle,n,damage,radius,color,meta,visited=[]){for(let i=0;i<Math.min(12,n);i++){const k=(i-(n-1)/2)*8,o={x:origin.x-Math.sin(angle)*k,y:origin.y+Math.cos(angle)*k};shot(e,o,aim(o,angle),damage,radius,color,meta,visited);}}
// Three inner ports and three staggered outer ports. Geometry shared by UI and combat.
export const sectorAngle=slot=>-Math.PI/2+(slot%3)*2*Math.PI/3+(slot>=3?Math.PI/3:0);
export function sectorForAngle(angle,layer=0){const offset=-Math.PI/2+(layer?Math.PI/3:0),n=Math.floor((angle-offset+Math.PI/3)/(2*Math.PI/3));return layer*3+((n%3)+3)%3;}
export function sectorBands(e){const extra=Math.max(0,coreSize(Object.values(e.shopLevels||{}).reduce((a,b)=>a+b,0))-1)*30;return [{inner:56+extra,outer:118+extra,port:87+extra},{inner:132+extra,outer:208+extra,port:170+extra}];}
export function sectorRadius(e,layer=0){return sectorBands(e)[layer].inner;}
export function sectorSlots(e,angle,layer){const primary=sectorForAngle(angle,layer),base=layer*3,chips=e.campaign?.growth?.areaSlots||[],out=[primary],next=base+(primary-base+1)%3,prev=base+(primary-base+2)%3;if(chips[primary]==='double'||chips[primary]==='triple')out.push(next);if(chips[primary]==='triple')out.push(prev);for(let i=base;i<base+3;i++)if(chips[i]==='expand'&&Math.abs(Math.atan2(Math.sin(angle-sectorAngle(i)),Math.cos(angle-sectorAngle(i))))<=Math.PI*5/12&&!out.includes(i))out.push(i);return out;}
// The smallest configured enemy diameter is 18; two lanes leave no gap.
export function parallelSpacing(n,radius=5){return Math.max(2*radius+2,16.56*Math.sqrt(2/Math.max(2,n)));}
function parallel(e,p,count,damage,meta){
 const angle=Math.atan2(p.dy,p.dx),n=Math.min(12,Math.max(1,count)),oldCount=p.parallelCount||1,oldIndex=p.parallelIndex||0,total=oldCount*n,spacing=parallelSpacing(total,p.radius),oldOffset=p.parallelOffset||0,ox=p.x,oy=p.y,dx=p.dx,dy=p.dy;
 const lane=i=>{const index=oldIndex*n+i,offset=(index-(total-1)/2)*spacing,shift=offset-oldOffset;return {x:ox-dy*shift,y:oy+dx*shift,parallelCount:total,parallelIndex:index,parallelOffset:offset};};
 const first=lane(0);Object.assign(p,first,{damage,homingDelay:.08});for(let i=1;i<n;i++){const o=lane(i),q=shot(e,o,aim(o,angle),damage,p.radius,p.color,{...meta,parallelCount:o.parallelCount,parallelIndex:o.parallelIndex,parallelOffset:o.parallelOffset,sectorPending:p.sectorPending,sectorLayer:p.sectorLayer,sectorEffects:[...(p.sectorEffects||[])],lifetime:p.lifetime,homing:p.homing,homingTurnRate:p.homingTurnRate,homingDelay:.08},p.hitTargets||[]);if(q){q.dx=dx;q.dy=dy;}}
}
function applySector(e,p,slot){const u=e.fleet.units.find(v=>v.slot===slot),m=FOLLOWER_BY_ID[u?.colorId];if(!m)return;const v=abilityValues(u,modulePower(u,e.campaign)),angle=Math.atan2(p.dy,p.dx),origin={x:p.x,y:p.y},damage=p.damage,rad=p.radius,meta={moduleId:m.id,followerVisualId:m.id,moduleData:v,moduleDepth:0,volley:e.runId+'-'+e.state.elapsedTime+'-'+slot,speed:p.speed};p.sectorEffects=[...(p.sectorEffects||[]),meta];Object.assign(p,meta,{color:m.hex,damage:damage*(m.id==='homing'?1:v.strength)});e.moduleSeen?.add(m.id);
 if(m.id==='homing'||m.a==='homing'||m.b==='homing'){p.homing=true;p.homingTurnRate=Math.max(p.homingTurnRate||0,v.homingTurnRate);}
 if(['red','carpet','cross','multiply','seekvolley'].includes(m.id)){parallel(e,p,v.count,damage*.65*v.strength,meta);}

}
export function convertSectorShots(e){const list=e.weaponManager.projectiles,bands=sectorBands(e);for(let layer=0;layer<2;layer++){for(const p of [...list]){if(!p.sectorPending||p.destroyed||(p.sectorLayer||0)!==layer||Math.hypot(p.x-e.player.x,p.y-e.player.y)<bands[layer].inner)continue;p.sectorLayer=layer+1;p.sectorPending=layer===0;const slots=sectorSlots(e,Math.atan2(p.y-e.player.y,p.x-e.player.x),layer);let active=[p];for(const slot of slots){const before=list.length;for(const q of active)applySector(e,q,slot);active=[...active,...list.slice(before)];}}}}
export function moduleHit(e,t,p){const effects=p.sectorEffects;if(effects?.length){for(const effect of effects)applyModuleHit(e,t,{...p,...effect,sectorEffects:null});}else applyModuleHit(e,t,p);}
function applyModuleHit(e,t,p){
 if(!p.moduleId||!p.moduleData||e.state.gameOver)return;
 const id=p.moduleId,v=p.moduleData,depth=p.moduleDepth||0,d=p.damage,m=FOLLOWER_BY_ID[id];if(!m)return;
 const visited=new Set(p.hitTargets);visited.add(t);const origin={x:t.x,y:t.y},angle=Math.atan2(p.dy,p.dx),meta={moduleId:id,followerVisualId:id,moduleData:v,moduleDepth:depth+1,volley:p.volley,speed:p.speed,homing:!!p.homing,homingTurnRate:p.homingTurnRate||0};
 const blast=(r,mult,overlap=false)=>{e.fleet.pushEffect({kind:'blast',x:t.x,y:t.y,tx:t.x,ty:t.y,color:m.hex,radius:r,duration:.28});for(const n of nearby(e,t,r)){let k=mult;if(overlap){if(n.lastCarpet===p.volley)k*=1.5+.15*v.stars;n.lastCarpet=p.volley;}e.buffDamage(n,d*k,m.name);}};
 const split=(n,ratio,rad=4,nextMeta=meta)=>{const targets=nearby(e,t,400,visited);for(let i=0;i<Math.min(12,n);i++){const target=targets[i]||aim(origin,angle+(i-(n-1)/2)*.55,260);shot(e,origin,target,d*ratio,rad,m.hex,nextMeta,visited);}};
 const bounce=(ratio,rad=p.radius)=>{if(depth>=v.bounces)return;const next=nearby(e,t,330,visited)[0];if(next)shot(e,origin,next,d*ratio,rad,m.hex,meta,visited);};
 switch(id){
 case 'seekbomb':case 'orange':blast(v.radius,.65);break;
 case 'cross':case 'seekchain':case 'yellow':bounce(.75);break;
 case 'seeksplit':case 'green':if(depth===0)split(v.count,.42,Math.max(3,p.radius*.6),{...meta,moduleId:null});break;
 case 'carpet':blast(v.radius,.65,true);break;
 case 'multiply':if(depth<Math.min(3,v.depth))split(Math.min(5,v.count),.52);break;
 case 'chainblast':blast(Math.min(280,v.radius*(1+depth*.25)),.48);bounce(.85);break;
 case 'cluster':blast(v.radius*(depth===0?1:.65),.5);if(depth===0)split(v.count,.5,4);break;
 case 'chainsplit':if(depth<=v.bounces){split(v.count,.25,4,{...meta,moduleId:null});bounce(.8);}break;
 }
}
export function tickModules(e,dt){convertSectorShots(e);if(!e.crossBursts?.length)return;const ready=e.crossBursts.filter(b=>b.at<=e.state.elapsedTime);e.crossBursts=e.crossBursts.filter(b=>b.at>e.state.elapsedTime);for(const b of ready)fan(e,b.mid,b.angle,b.n,b.damage,5,b.color,{...b.meta,moduleId:null});}
// Original geometric silhouettes and ability colors, simplified for small screens.
function glyph(ctx,id,c,x=0,y=0,scale=1){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=2.4;ctx.lineCap='round';ctx.lineJoin='round';
 if(id==='red'){for(const xx of [-8,0,8])ctx.fillRect(xx-1.7,-10,3.4,20);}
 else if(id==='orange'){ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.stroke();ctx.fillRect(-2.7,-2.7,5.4,5.4);}
 else if(id==='yellow'){ctx.beginPath();ctx.moveTo(-10,-6);ctx.lineTo(0,6);ctx.lineTo(10,-6);ctx.stroke();}
 else if(id==='green'){for(const xx of [-7,0,7]){ctx.beginPath();ctx.arc(xx,xx===0?-6:5,3,0,Math.PI*2);ctx.fill();}}
 else if(id==='homing'){ctx.beginPath();ctx.moveTo(-8,7);ctx.quadraticCurveTo(10,9,3,-9);ctx.lineTo(-3,-4);ctx.moveTo(3,-9);ctx.lineTo(9,-4);ctx.stroke();}
 ctx.restore();
}
function drawLegacyModule(ctx,u){
 const m=FOLLOWER_BY_ID[u.colorId];if(!m)return;const n={triangle:3,square:4,pentagon:5,hexagon:6}[u.shape]||3,r=25+n-3,angle=-Math.PI/2+(n===4?Math.PI/4:0),c=m.a?FOLLOWER_BY_ID[m.a].hex:m.hex,d=m.b?FOLLOWER_BY_ID[m.b].hex:c;
 ctx.save();ctx.translate(u.x,u.y);
 const outline=()=>{ctx.beginPath();for(let i=0;i<n;i++){const a=angle+i*Math.PI*2/n;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();};
 outline();ctx.fillStyle='#101c2b';ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=2.6;ctx.shadowBlur=3;ctx.shadowColor=c;ctx.stroke();ctx.shadowBlur=0;
 if(m.a){
  // Fill two halves inside the silhouette and draw the two original symbols side by side.
  ctx.save();outline();ctx.clip();ctx.globalAlpha=.24;ctx.fillStyle=c;ctx.fillRect(-r,-r,r,2*r);ctx.fillStyle=d;ctx.fillRect(0,-r,r,2*r);ctx.restore();
  glyph(ctx,m.a,c,-6,3,.52);glyph(ctx,m.b,d,6,3,.52);
 }else glyph(ctx,m.id,c,0,2,1);
 ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle='#0a1421';ctx.lineWidth=3;ctx.strokeText('Lv.'+u.level,0,r+8);ctx.fillStyle='#e7f5ff';ctx.fillText('Lv.'+u.level,0,r+8);
 if(u.stars){ctx.fillStyle='#ffd966';ctx.fillText('★'+u.stars,0,-r-7);}
 ctx.restore();
}

export function drawModule(ctx,u,e){
 if(e?.legacyFollowerPresentation)return drawLegacyModule(ctx,u);
 const id=u.colorId;if(!FOLLOWER_BY_ID[id])return;
 const r=25+({triangle:3,square:4,pentagon:5,hexagon:6}[u.shape]||3)-3;
 const ink=followerVisualInk(id);
 ctx.save();ctx.translate(u.x,u.y);
 if(traceFollowerGlyph(ctx,id)){
  ctx.strokeStyle=ink;ctx.lineWidth=2.7;ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor=ink;ctx.shadowBlur=3;ctx.stroke();ctx.shadowBlur=0;
 }
 ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle='#0a1421';ctx.lineWidth=3;
 ctx.strokeText('Lv.'+u.level,0,r+4);ctx.fillStyle='#e7f5ff';ctx.fillText('Lv.'+u.level,0,r+4);
 if(u.stars){ctx.fillStyle='#ffd966';ctx.fillText('★'+u.stars,0,-r-4);}
 ctx.restore();
}
