import {layoutArc,activeLayoutSlots,slotLayoutColor} from './slotLayouts.js';
import {sectorAngle,sectorBands,sectorSlots} from './combatModules.js';
import {FOLLOWER_BY_ID} from './growthV31.js';
import {followerVisualInk} from './followerGlyphs.js';
import {coreSize} from './betaConfig.js';
import {coreVisualTier} from "./balance.js";
// V21 stationary hexagonal defense base. Pure canvas geometry, no external assets.
import { COLORS, SHAPES, unitXpGoal } from "./Fleet.js";

export function portPosition(engine,index){
  const a=(engine.campaign?.growth?.ringLayouts?layoutArc(engine.campaign.growth.ringLayouts,index)?.angle:undefined)??sectorAngle(index),radius=sectorBands(engine)[index>=3?1:0].port;
  // Preserve the V20 firing origin radius: the new docking geometry is visual.
  return {x:engine.player.x+Math.cos(a)*radius,y:engine.player.y+Math.sin(a)*radius,a};
}
function poly(ctx,x,y,r,n=6,angle=-Math.PI/2){
  ctx.beginPath();for(let i=0;i<n;i++){const a=angle+i*Math.PI*2/n;const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();
}
function circle(ctx,x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);}
function metal(ctx,x,y,r){const g=ctx.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,'#8395b2');g.addColorStop(.27,'#34485f');g.addColorStop(.6,'#15283f');g.addColorStop(1,'#415976');return g;}
// Six logical sectors retain the exact combat angles; tiny gaps are visual only.
export function sectorPaint(e,i){
 const a=(e.campaign?.growth?.ringLayouts?layoutArc(e.campaign.growth.ringLayouts,i)?.angle:undefined)??sectorAngle(i),layer=i>=3?1:0,{inner,outer}=sectorBands(e)[layer],slots=sectorSlots(e,a,layer),units=e.fleet.units;
 const colors=[...new Set(slots.flatMap(slot=>{const m=FOLLOWER_BY_ID[units.find(u=>u.slot===slot)?.colorId];return m?((e.legacyFollowerPresentation||e.legacySectorPalette)&&m.a?[FOLLOWER_BY_ID[m.a].hex,FOLLOWER_BY_ID[m.b].hex]:[followerVisualInk(m.id)]):[];}))];
 return {a,layer,inner,outer,colors};
}
function wedge(ctx,x,y,inner,outer,lo,hi){
 ctx.beginPath();ctx.arc(x,y,outer,lo,hi);ctx.arc(x,y,inner,hi,lo,true);ctx.closePath();
}
export function drawBase(ctx,e){
 const {x,y}=e.player;
 ctx.save();
 const id=e.campaign?.growth?.ringLayouts, slots=id?activeLayoutSlots(id):[0,1,2,3,4,5];
 if(id&&e.showSectors!==false){ctx.save();ctx.globalAlpha=.35;ctx.strokeStyle='#8391a3';ctx.lineWidth=1.8;ctx.setLineDash?.([5,7]);for(const {outer} of sectorBands(e)){circle(ctx,x,y,outer-2);ctx.stroke();}ctx.restore();}
 if(e.showSectors!==false)for(const i of slots){
  const {a,layer,inner,outer,colors}=sectorPaint(e,i),arc=id?layoutArc(id,i):null,gap=arc?.length===12?0:.015,lo=(arc?.lo??a-Math.PI/3)+gap,hi=(arc?.hi??a+Math.PI/3)-gap,ink=id?[slotLayoutColor(i)]:colors.length?colors:['#7288a0'];
  // Flat translucent fill, no radial spokes or stripes. Fused abilities get distinct color blocks.
  for(let j=0;j<ink.length;j++){
   const left=lo+(hi-lo)*j/ink.length,right=lo+(hi-lo)*(j+1)/ink.length,c=ink[j];
   wedge(ctx,x,y,inner+2,outer-2,left,right);ctx.fillStyle=c;ctx.globalAlpha=colors.length?(layer?.23:.30):id?.13:.045;ctx.fill();
   ctx.strokeStyle=c;ctx.lineWidth=2.4;ctx.globalAlpha=colors.length?.82:id?.65:.25;ctx.beginPath();ctx.arc(x,y,outer-2,left,right);ctx.stroke();
  }
  ctx.globalAlpha=colors.length?.45:.18;ctx.strokeStyle=ink[0];ctx.lineWidth=1.15;wedge(ctx,x,y,inner+2,outer-2,lo,hi);ctx.stroke();
 }
 for(const i of slots){
  const p=portPosition(e,i),u=e.fleet.units.find(v=>v.slot===i),open=i<(e.slotCapacity??6);
  if(!u){ctx.globalAlpha=open?.45:.14;ctx.fillStyle='#93afc7';ctx.font='bold 22px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(open?'+':'·',p.x,p.y);}
  if(e.fleet.storageSelected>=0){ctx.globalAlpha=.8;poly(ctx,p.x,p.y,37);ctx.strokeStyle='#ffe0a0';ctx.lineWidth=2;ctx.stroke();}
 }
 ctx.restore();
}
export const CRAFT_BASE_DIAMETER = 86;
export const craftBodyDiameter = engine => CRAFT_BASE_DIAMETER * coreSize(
  engine.totalUpgradeLevel ?? Object.values(engine.shopLevels || {}).reduce((total, level) => total + level, 0)
);
export function drawCore(ctx,e,{showRelics=true}={}){
  const {x,y}=e.player,t=e.state.elapsedTime,rank=(e.coreTier??coreVisualTier(e.shopLevels))+Math.floor(Math.sqrt((e.campaign?.xp||0)/40)/20),tier=Math.min(5,rank),full=e.fleet.units.length===6;
  ctx.save();ctx.translate(x,y);
  const size=craftBodyDiameter(e)/CRAFT_BASE_DIAMETER,bodyScale=size*(rank?43/57:1);ctx.save();ctx.scale(bodyScale,bodyScale);
  if(rank===0){circle(ctx,0,0,43);ctx.fillStyle='#122944';ctx.fill();ctx.strokeStyle='#75c9ff';ctx.lineWidth=3;ctx.stroke();const g=ctx.createRadialGradient(0,0,0,0,0,31);g.addColorStop(0,'#d5ffff');g.addColorStop(.3,'#51dfff');g.addColorStop(1,'#144889');ctx.fillStyle=g;circle(ctx,0,0,30);ctx.fill();} 
  if(rank){ctx.save();ctx.rotate(t*.12);for(let j=0;j<Math.min(3,rank);j++){poly(ctx,0,0,63+j*4,3+(rank+j)%6,j*.16);ctx.strokeStyle=['#5deaff','#8aafff','#c99aff','#ffd46b','#fff0ae'][(rank+j-1)%5];ctx.lineWidth=2;ctx.stroke();}ctx.restore();}
  if(rank>0){
  circle(ctx,0,4,59);ctx.fillStyle='#040a14';ctx.fill();
  circle(ctx,0,0,57);ctx.fillStyle=metal(ctx,0,0,57);ctx.fill();ctx.strokeStyle='#7598bf';ctx.lineWidth=2;ctx.stroke();
  circle(ctx,0,0,47);ctx.fillStyle='#0c2037';ctx.fill();ctx.strokeStyle='#385d81';ctx.lineWidth=3;ctx.stroke();
  for(let i=0;i<3+rank%6;i++){
    ctx.save();ctx.rotate(i*Math.PI*2/(3+rank%6));ctx.beginPath();ctx.moveTo(-17,-53);ctx.lineTo(17,-53);ctx.lineTo(23,-43);ctx.lineTo(13,-36);ctx.lineTo(-13,-36);ctx.lineTo(-23,-43);ctx.closePath();ctx.fillStyle=metal(ctx,0,-45,25);ctx.fill();ctx.strokeStyle='#8da7c1';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle=tier>=2?'#ffd46b':'#7de9ff';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=7;ctx.fillRect(-4,-50,8,12);ctx.restore();
  }
  circle(ctx,0,0,35);ctx.strokeStyle='#319bfc';ctx.shadowColor='#38caff';ctx.shadowBlur=10;ctx.lineWidth=3;ctx.stroke();ctx.shadowBlur=0;
  const g=ctx.createRadialGradient(0,0,0,0,0,33);g.addColorStop(0,'#f1ffff');g.addColorStop(.15,'#b5ffff');g.addColorStop(.42,'#22c7ff');g.addColorStop(.8,'#1264d3');g.addColorStop(1,'#0a254b');ctx.fillStyle=g;circle(ctx,0,0,32);ctx.fill();
  ctx.save();ctx.rotate(t*.22);ctx.strokeStyle='rgba(180,250,255,.8)';ctx.lineWidth=1.5;poly(ctx,0,0,24);ctx.stroke();poly(ctx,0,0,15,3);ctx.stroke();ctx.restore();
  ctx.shadowColor='#7effff';ctx.shadowBlur=10+Math.sin(t*3)*2.8;ctx.fillStyle='#e5ffff';circle(ctx,0,0,7);ctx.fill();ctx.shadowBlur=0;ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('E'+rank,0,25);
  for(let j=0;j<tier;j++){circle(ctx,0,0,62+j*5);ctx.lineWidth=1.5;ctx.strokeStyle=['#54e8ff','#ae8dff','#ffcf72','#e7b1ff','#fff0ae'][j];ctx.stroke();}if(e.livesUsed>0){ctx.save();ctx.rotate(t*.5);ctx.strokeStyle='#c59aff';ctx.shadowColor='#b480ff';ctx.shadowBlur=12;ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(0,0,69+tier*5,i*2*Math.PI/3,i*2*Math.PI/3+Math.PI/3);ctx.stroke();}ctx.restore();}
  }
  ctx.restore();
  if(showRelics){
  const relics=['#ff526a','#ff9c45','#ffdf52','#56e58a','#4aa7ff','#be83ff','#e8c56c','#6ee7df','#a5b4fc','#f472b6'].map((c,i)=>['passive:'+(i+1),c]);for(let i=0;i<relics.length;i++){const [id,color]=relics[i],lit=e.lifeClaims?.has(id),a=-Math.PI/2+i*Math.PI*2/relics.length;if(!lit)continue;ctx.fillStyle=color;ctx.shadowBlur=0;circle(ctx,Math.cos(a)*(48*size),Math.sin(a)*(48*size),3);ctx.fill();}
  }
  if(e.livesUsed>0){ctx.strokeStyle='#c59aff';ctx.lineWidth=2;for(let i=0;i<Math.min(5,e.livesUsed);i++){circle(ctx,0,0,48+i*5);ctx.stroke();}}
  if(!e.autoAim||e.manualAim){ctx.strokeStyle='#a9efff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(Math.cos(e.aimAngle)*36,Math.sin(e.aimAngle)*36);ctx.lineTo(Math.cos(e.aimAngle)*62,Math.sin(e.aimAngle)*62);ctx.stroke();}
  ctx.restore();
}
export function drawDockedUnit(ctx,u,e){
  const p=portPosition(e,u.slot),c=COLORS[u.colorId].hex,n=SHAPES[u.shape]?.sides||3,tier=n-3,r=27+tier*3;
  ctx.save();ctx.translate(p.x,p.y);
  const angle=-Math.PI/2+(n===4?Math.PI/4:0);
  ctx.save();ctx.shadowColor=c;ctx.shadowBlur=8+tier*5;poly(ctx,0,0,r,n,angle);ctx.fillStyle='#142338';ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=2+tier*.6;ctx.stroke();ctx.restore();
  poly(ctx,0,0,r-4,n,angle);ctx.fillStyle=metal(ctx,0,0,r);ctx.fill();ctx.strokeStyle='#b2cce7';ctx.lineWidth=1.4;ctx.stroke();
  if(tier>=1){poly(ctx,0,0,r-8,n,angle);ctx.strokeStyle=c;ctx.lineWidth=2;ctx.stroke();}
  for(let i=0;i<n;i++){const a=angle+i*Math.PI*2/n;ctx.save();ctx.rotate(a+Math.PI/2);ctx.fillStyle=c;ctx.shadowColor=c;ctx.shadowBlur=4+tier*2;ctx.fillRect(-2,-r+6,4,5+tier*2);if(tier>=2){ctx.fillStyle='#f0faff';ctx.fillRect(-5,-r+14,10,2);}ctx.restore();}
  if(tier>=2){ctx.save();ctx.rotate(e.state.elapsedTime*.7);for(let i=0;i<n;i++){ctx.beginPath();ctx.arc(0,0,r+3,i*Math.PI*2/n,i*Math.PI*2/n+.25+tier*.07);ctx.strokeStyle=tier===3?'#fff0ad':c;ctx.lineWidth=2;ctx.stroke();}ctx.restore();}
  const g=ctx.createRadialGradient(0,0,0,0,0,r*.45);g.addColorStop(0,'#f4ffff');g.addColorStop(.35,c);g.addColorStop(1,'#122339');poly(ctx,0,0,r*.43,n,angle);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.stroke();
  if(tier===3){poly(ctx,0,0,r+7,n,angle);ctx.strokeStyle='#ffd77b';ctx.lineWidth=1.5;ctx.stroke();}
  ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const max=(u.level||1)>=10;ctx.fillStyle=max?'#ffd46b':'#e7f6ff';ctx.fillText(max?'MAX':'Lv.'+(u.level||1),0,48);
  const progress=max?1:Math.max(0,Math.min(1,(Number(u.xp)||0)/unitXpGoal(u)));ctx.fillStyle='#07111d';ctx.fillRect(-29,56,58,6);ctx.fillStyle=max?'#ffd46b':c;ctx.fillRect(-28,57,56*progress,4);
  if(e.fleet.units[e.fleet.selected]===u){poly(ctx,0,0,r+9,n,angle);ctx.strokeStyle='#efffff';ctx.lineWidth=2;ctx.stroke();}
  ctx.restore();
}
