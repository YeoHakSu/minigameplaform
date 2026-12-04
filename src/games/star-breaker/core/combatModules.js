import Projectile from '../entities/Projectile.js';
import {modulePower} from './campaignV30.js';
import {FOLLOWER_BY_ID,abilityValues} from './growthV31.js';
const MAX_SHOTS=320;
const living=e=>e.enemies.filter(v=>v.alive&&!v.isComet&&!(v.recruitShield>0));
const nearby=(e,t,r=280,visited=new Set())=>living(e).filter(v=>v!==t&&!visited.has(v)&&Math.hypot(v.x-t.x,v.y-t.y)<=r).sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y));
export function powers(e){const a={};for(const u of e.fleet.units)if(FOLLOWER_BY_ID[u.colorId])a[u.colorId]=(a[u.colorId]||0)+modulePower(u,e.campaign);return a;}
function shot(e,origin,target,damage,radius,color,meta={},visited=[]){const list=e.weaponManager.projectiles;if(list.length>=MAX_SHOTS||e.state.gameOver)return null;const p=new Projectile({x:origin.x,y:origin.y,target,damage,speed:meta.speed||720,radius,color,lifetime:2,piercing:0});Object.assign(p,meta,{moduleSecondary:true});for(const v of visited)p.hitTargets.add(v);list.push(p);return p;}
function aim(origin,angle,dist=300){return {x:origin.x+Math.cos(angle)*dist,y:origin.y+Math.sin(angle)*dist};}
function fan(e,origin,angle,n,damage,radius,color,meta,visited=[]){for(let i=0;i<Math.min(12,n);i++)shot(e,origin,aim(origin,angle+(i-(n-1)/2)*.25),damage,radius,color,meta,visited);}
export function fireModules(e,target,damage,weapon){
 const origin=e.player,angle=Math.atan2(target.y-origin.y,target.x-origin.x);
 for(const u of e.fleet.units){const m=FOLLOWER_BY_ID[u.colorId];if(!m)continue;const v=abilityValues(u,modulePower(u,e.campaign));if(Math.random()>v.chance)continue;const meta={moduleId:m.id,moduleData:v,moduleDepth:0,volley:e.runId+'-'+e.state.elapsedTime+'-'+u.slot,speed:weapon.projectileSpeed||720};
 switch(m.id){
 case 'red':fan(e,origin,angle,v.count,damage*.65*v.strength,weapon.radius,m.hex,meta);break;
 case 'blue':shot(e,origin,target,damage*v.heavy,Math.min(20,weapon.radius*(1.7+.2*v.stars)),m.hex,meta);break;
 case 'carpet':fan(e,origin,angle,v.count,damage*.65*v.strength,weapon.radius,m.hex,meta);break;
 case 'cross':{const mid=aim(origin,angle,120),n=Math.min(3,1+v.stars);for(const side of [-1,1]){const from=aim(origin,angle+side*Math.PI/2,26);shot(e,from,mid,damage*.65*v.strength,weapon.radius,m.hex,{...meta,crossSide:side});}e.crossBursts??=[];if(e.crossBursts.length<24)e.crossBursts.push({at:e.state.elapsedTime+Math.hypot(mid.x-origin.x,mid.y-origin.y)/meta.speed,mid,angle,n,damage:damage*v.strength,color:m.hex,meta});break;}
 case 'focus':{for(const side of [-1,1])e.fleet.pushEffect({kind:'laser',x:origin.x+side*20,y:origin.y,tx:origin.x,ty:origin.y,color:m.hex,duration:.18});shot(e,origin,target,damage*v.heavy*1.35,Math.min(24,weapon.radius*2.3),m.hex,meta);break;}
 default:shot(e,origin,target,damage*v.strength,['megabomb','accelerate','double'].includes(m.id)?weapon.radius*1.6:weapon.radius,m.hex,meta);
 }}
}
export function moduleHit(e,t,p){
 if(!p.moduleId||!p.moduleData||e.state.gameOver)return;
 const id=p.moduleId,v=p.moduleData,depth=p.moduleDepth||0,d=p.damage,m=FOLLOWER_BY_ID[id];if(!m)return;
 const visited=new Set(p.hitTargets);visited.add(t);const origin={x:t.x,y:t.y},angle=Math.atan2(p.dy,p.dx),meta={moduleId:id,moduleData:v,moduleDepth:depth+1,volley:p.volley,speed:p.speed};
 const blast=(r,mult,overlap=false)=>{e.fleet.pushEffect({kind:'blast',x:t.x,y:t.y,tx:t.x,ty:t.y,color:m.hex,radius:r,duration:.28});for(const n of nearby(e,t,r)){let k=mult;if(overlap){if(n.lastCarpet===p.volley)k*=1.5+.15*v.stars;n.lastCarpet=p.volley;}e.buffDamage(n,d*k,m.name);}};
 const split=(n,ratio,rad=4,nextMeta=meta)=>{const targets=nearby(e,t,400,visited);for(let i=0;i<Math.min(12,n);i++){const target=targets[i]||aim(origin,angle+(i-(n-1)/2)*.55,260);shot(e,origin,target,d*ratio,rad,m.hex,nextMeta,visited);}};
 const bounce=(ratio,rad=p.radius)=>{if(depth>=v.bounces)return;const next=nearby(e,t,330,visited)[0];if(next)shot(e,origin,next,d*ratio,rad,m.hex,meta,visited);};
 switch(id){
 case 'orange':blast(v.radius,.65);break;
 case 'yellow':bounce(.75);break;
 case 'green':if(depth===0)split(v.count,.42,Math.max(3,p.radius*.6),{...meta,moduleId:null});break;
 case 'carpet':blast(v.radius,.65,true);break;
 case 'multiply':if(depth<Math.min(3,v.depth))split(Math.min(5,v.count),.52);break;
 case 'chainblast':blast(Math.min(280,v.radius*(1+depth*.25)),.48);bounce(.85);break;
 case 'cluster':blast(v.radius*(depth===0?1:.65),.5);if(depth===0)split(v.count,.5,4);break;
 case 'megabomb':{const n=nearby(e,t,v.radius*1.3).length;blast(v.radius*1.3,Math.min(4,.6+n*(.12+.025*v.stars)));break;}
 case 'chainsplit':if(depth<=v.bounces){split(v.count,.25,4,{...meta,moduleId:null});bounce(.8);}break;
 case 'accelerate':bounce(1.20+.05*v.stars,Math.min(24,p.radius*1.2));break;
 case 'double':if(depth===0)split(2,.7,Math.max(6,p.radius*.72));else if(depth<=Math.min(3,v.depth))split(v.count,.48,Math.max(3,p.radius*.65));break;
 }
}
export function tickModules(e,dt){if(!e.crossBursts?.length)return;const ready=e.crossBursts.filter(b=>b.at<=e.state.elapsedTime);e.crossBursts=e.crossBursts.filter(b=>b.at>e.state.elapsedTime);for(const b of ready)fan(e,b.mid,b.angle,b.n,b.damage,5,b.color,{...b.meta,moduleId:null});}
export function drawModule(ctx,u,e){
 const m=FOLLOWER_BY_ID[u.colorId];if(!m)return;const n={triangle:3,square:4,pentagon:5,hexagon:6}[u.shape]||3,r=25+n-3,angle=-Math.PI/2+(n===4?Math.PI/4:0);
 ctx.save();ctx.translate(u.x,u.y);ctx.strokeStyle=m.hex;ctx.lineWidth=2.5;ctx.shadowColor=m.hex;ctx.shadowBlur=7;ctx.fillStyle='#172437';ctx.beginPath();for(let i=0;i<n;i++){const a=angle+i*Math.PI*2/n;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;
 ctx.fillStyle=m.hex;const index=['red','orange','yellow','green','blue'].indexOf(u.colorId);if(index===0){for(const x of [-8,0,8])ctx.fillRect(x-2,-10,4,20);}else if(index===1){ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.stroke();ctx.fillRect(-3,-3,6,6);}else if(index===2){ctx.beginPath();ctx.moveTo(-10,-7);ctx.lineTo(0,6);ctx.lineTo(10,-7);ctx.stroke();}else if(index===3){for(const x of [-8,0,8]){ctx.beginPath();ctx.arc(x,x===0?-6:5,3,0,Math.PI*2);ctx.fill();}}else if(index===4){ctx.fillRect(-7,-12,14,24);}else{ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText(m.name.slice(0,2),0,4);}
 ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('Lv.'+u.level,0,r+13);if(u.stars){ctx.fillStyle='#ffd966';ctx.fillText('★'+u.stars,0,-r-5);}ctx.restore();
}
