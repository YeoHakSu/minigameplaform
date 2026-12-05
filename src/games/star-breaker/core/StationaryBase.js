import {sectorAngle,sectorBands,sectorSlots} from './combatModules.js';
import {FOLLOWER_BY_ID} from './growthV31.js';
import {coreSize} from './betaConfig.js';
import {SLOW_ZONE_RADIUS} from './recruitQueue.js';
import {coreVisualTier} from "./balance.js";
// V21 stationary hexagonal defense base. Pure canvas geometry, no external assets.
import { COLORS, SHAPES, unitXpGoal } from "./Fleet.js";

export function portPosition(engine,index){
  const a=sectorAngle(index),radius=sectorBands(engine)[index>=3?1:0].port;
  // Preserve the V20 firing origin radius: the new docking geometry is visual.
  return {x:engine.player.x+Math.cos(a)*radius,y:engine.player.y+Math.sin(a)*radius,a};
}
function poly(ctx,x,y,r,n=6,angle=-Math.PI/2){
  ctx.beginPath();for(let i=0;i<n;i++){const a=angle+i*Math.PI*2/n;const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();
}
function circle(ctx,x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);}
function metal(ctx,x,y,r){const g=ctx.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,'#8395b2');g.addColorStop(.27,'#34485f');g.addColorStop(.6,'#15283f');g.addColorStop(1,'#415976');return g;}
function glowLine(ctx,x,y,tx,ty,color,w=2){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=w;ctx.shadowColor=color;ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke();ctx.restore();}
export function drawBase(ctx,e){
  const {x,y}=e.player,full=e.fleet.units.length===6,active=e.recruitmentUnlocked;
  const points=Array.from({length:6},(_,i)=>portPosition(e,i));
  const field=ctx.createRadialGradient(x,y,20,x,y,230);field.addColorStop(0,'rgba(32,110,225,.16)');field.addColorStop(1,'rgba(20,80,200,0)');ctx.fillStyle=field;circle(ctx,x,y,230);ctx.fill();
  ctx.save();ctx.strokeStyle=full?'#55dfff':'#254c7e';ctx.globalAlpha=full?.8:.52;ctx.lineWidth=1.6;ctx.setLineDash([7,8]);circle(ctx,x,y,SLOW_ZONE_RADIUS);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;const t=e.state.elapsedTime;ctx.strokeStyle='#7bdbff';ctx.lineWidth=3;for(let age=t%1;age<2&&age<=t;age+=1){const phase=age/2;ctx.globalAlpha=.15*(1-phase);circle(ctx,x,y,Math.max(12,SLOW_ZONE_RADIUS*phase));ctx.stroke();}ctx.globalAlpha=1;
  if(e.showSectors!==false){const bands=sectorBands(e);ctx.save();for(let i=0;i<6;i++){const a=sectorAngle(i),lo=a-Math.PI/3,hi=a+Math.PI/3,{inner,outer}=bands[i>=3?1:0],u=e.fleet.units.find(v=>v.slot===i),m=FOLLOWER_BY_ID[u?.colorId],chip=e.campaign?.growth?.areaSlots?.[i],slots=sectorSlots(e,a,i>=3?1:0),colors=[...new Set(slots.flatMap(slot=>{const v=FOLLOWER_BY_ID[e.fleet.units.find(q=>q.slot===slot)?.colorId];return v?.a?[FOLLOWER_BY_ID[v.a].hex,FOLLOWER_BY_ID[v.b].hex]:v?[v.hex]:[];}))],c=colors[0]||'#75889f';ctx.save();ctx.beginPath();ctx.arc(x,y,outer,lo,hi);ctx.arc(x,y,inner,hi,lo,true);ctx.closePath();ctx.fillStyle=c;ctx.globalAlpha=u?.15:.065;ctx.fill();ctx.globalAlpha=u?.8:.30;ctx.strokeStyle=c;ctx.lineWidth=2.2;ctx.stroke();if(colors.length>1){ctx.clip();ctx.globalAlpha=.27;ctx.lineWidth=7;for(let k=-2*outer;k<2*outer;k+=9){ctx.strokeStyle=colors[((Math.round(k/9)%colors.length)+colors.length)%colors.length];ctx.beginPath();ctx.moveTo(x+k-outer,y-outer);ctx.lineTo(x+k+outer,y+outer);ctx.stroke();}}ctx.restore();if(chip==='expand'){ctx.save();ctx.globalAlpha=.38;ctx.strokeStyle=c;ctx.setLineDash([4,5]);ctx.beginPath();ctx.arc(x,y,outer+2,a-Math.PI*5/12,a+Math.PI*5/12);ctx.stroke();ctx.restore();}if(chip){ctx.fillStyle='#a4eaff';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText(chip==='triple'?'×3':chip==='double'?'×2':'+15°',x+Math.cos(a)*(outer-9),y+Math.sin(a)*(outer-9));}}ctx.restore();}


  for(let i=0;i<points.length;i++){
    const p=points[i],u=e.fleet.units.find(v=>v.slot===i),lit=Boolean(u),open=i<(e.slotCapacity??6),c=u?(FOLLOWER_BY_ID[u.colorId]?.hex||COLORS[u.colorId]?.hex||'#8da5bb'):open?'#8da5bb':'#526175';ctx.save();ctx.globalAlpha=open?1:.1;
    glowLine(ctx,x+Math.cos(p.a)*46,y+Math.sin(p.a)*46,p.x,p.y,c,lit?3:1.5);
    ctx.save();ctx.translate(p.x,p.y);if(!lit&&open)ctx.globalAlpha=.62;
    if(!lit){circle(ctx,0,0,25);ctx.strokeStyle=c;ctx.globalAlpha=.55;ctx.setLineDash([3,4]);ctx.lineWidth=1.4;ctx.stroke();ctx.setLineDash([]);}
    if(!lit){ctx.fillStyle=c;ctx.font='bold 22px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(open?'+':'·',0,0);}
    if(e.fleet.storageSelected>=0){poly(ctx,0,0,45);ctx.strokeStyle='#ffe0a0';ctx.lineWidth=2;ctx.stroke();}
    ctx.restore();ctx.restore();
  }
  ctx.restore();
}
export function drawCore(ctx,e,{showRelics=true}={}){
  const {x,y}=e.player,t=e.state.elapsedTime,rank=(e.coreTier??coreVisualTier(e.shopLevels))+Math.floor(Math.sqrt((e.campaign?.xp||0)/40)/20),tier=Math.min(5,rank),full=e.fleet.units.length===6;
  ctx.save();ctx.translate(x,y);
  const upgrades=e.totalUpgradeLevel??Object.values(e.shopLevels||{}).reduce((a,b)=>a+b,0);const size=coreSize(upgrades),bodyScale=size*(rank?43/57:1);ctx.save();ctx.scale(bodyScale,bodyScale);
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
  const relics=['#ff526a','#ff9c45','#ffdf52','#56e58a','#4aa7ff','#be83ff','#e8c56c','#6ee7df','#a5b4fc','#f472b6'].map((c,i)=>['passive:'+(i+1),c]);for(let i=0;i<relics.length;i++){const [id,color]=relics[i],lit=e.lifeClaims?.has(id),a=-Math.PI/2+i*Math.PI*2/relics.length;ctx.fillStyle=lit?color:'#26384d';ctx.shadowColor=lit?color:'transparent';ctx.shadowBlur=lit?8:0;circle(ctx,Math.cos(a)*88,Math.sin(a)*88,lit?5:3.5);ctx.fill();ctx.shadowBlur=0;}
  }
  if(e.livesUsed>0){ctx.strokeStyle='#c59aff';ctx.lineWidth=2;for(let i=0;i<Math.min(5,e.livesUsed);i++){circle(ctx,0,0,48+i*5);ctx.stroke();}}
  if(!e.autoAim||e.manualAim){ctx.strokeStyle='#a9efff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(Math.cos(e.aimAngle)*36,Math.sin(e.aimAngle)*36);ctx.lineTo(Math.cos(e.aimAngle)*62,Math.sin(e.aimAngle)*62);ctx.stroke();}
  if(full){circle(ctx,0,0,Math.min(83,65+tier*3));ctx.strokeStyle='#6deeff';ctx.shadowColor='#6deeff';ctx.shadowBlur=12;ctx.stroke();}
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
