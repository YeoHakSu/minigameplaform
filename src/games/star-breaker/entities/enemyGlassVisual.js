// Shared painted plates derived from the approved encounter sheet.
// A plate never contains a number or status: those stay live in Enemy.draw.
const bossColors={
  red:['#ff3856','#ffafbc','#3a0b17'],
  orange:['#ff8b30','#ffd0a1','#441b0b'],
  yellow:['#ffda43','#fff2af','#493602'],
  green:['#38de78','#b6ffd6','#073724'],
  blue:['#36a5ff','#b7e6ff','#0c274c'],
  indigo:['#6058ff','#c0c7ff','#171448'],
  purple:['#bd53ff','#edc0ff','#310e4b'],
};
// Text-free cutouts from the selected concept. The alpha includes the soft
// outer reflections; attack radii and all HUD data stay in the game engine.
const glassTextureUrls={
  'boss-red':new URL('../../../art/enemy-glass/boss-red.webp',import.meta.url).href,
  'boss-orange':new URL('../../../art/enemy-glass/boss-orange.webp',import.meta.url).href,
  'boss-yellow':new URL('../../../art/enemy-glass/boss-yellow.webp',import.meta.url).href,
  'boss-green':new URL('../../../art/enemy-glass/boss-green.webp',import.meta.url).href,
  'boss-blue':new URL('../../../art/enemy-glass/boss-blue.webp',import.meta.url).href,
  'boss-indigo':new URL('../../../art/enemy-glass/boss-indigo.webp',import.meta.url).href,
  'boss-purple':new URL('../../../art/enemy-glass/boss-purple.webp',import.meta.url).href,
  'normal':new URL('../../../art/enemy-glass/normal.webp',import.meta.url).href,
  'fast':new URL('../../../art/enemy-glass/fast.webp',import.meta.url).href,
  'shield':new URL('../../../art/enemy-glass/shield.webp',import.meta.url).href,
  'tank':new URL('../../../art/enemy-glass/tank.webp',import.meta.url).href,
  'cluster':new URL('../../../art/enemy-glass/cluster.webp',import.meta.url).href,
};
const textures=new Map();
if(typeof Image==='function'){
 for(const [key,url] of Object.entries(glassTextureUrls)){
  const image=new Image();image.decoding='async';image.src=url;textures.set(key,image);
 }
}
export function enemyGlassTextureKey(enemy){
 const {kind}=enemyGlassPalette(enemy);
 if(kind==='boss'){
  const key='boss-'+(enemy.colorId??'red');
  return Object.hasOwn(glassTextureUrls,key)?key:null;
 }
 return kind==='normal'&&enemy.milestoneVariant==='cluster'?'cluster':kind;
}
const loaded=key=>{
 const texture=textures.get(key);
 return texture?.complete&&texture.naturalWidth>0?texture:null;
};
const gray=['#a9b4c8','#f4fbff','#111823'];
const gold=['#ffb864','#fff0b7','#322218'];
const aqua=['#37cee8','#c9fbff','#092631'];
const slate=['#8e8cae','#d8d7ec','#141621'];
const atlas=new Map();
const tau=Math.PI*2;
const safeHex=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x)?x:null;

export function enemyGlassPalette(enemy){
  if(enemy.isBoss){
    const tint=safeHex(enemy.color);
    return {kind:'boss',palette:bossColors[enemy.colorId]??(tint?[tint,'#f2edff','#1c122d']:bossColors.red)};
  }
  if(enemy.type==='tank')return {kind:'tank',palette:slate};
  if(enemy.type==='fast')return {kind:'fast',palette:gold};
  return (enemy.trialArmor||0)>0?{kind:'shield',palette:aqua}:{kind:'normal',palette:gray};
}

function disc(ctx,r,fill,stroke=null,width=1){
  ctx.beginPath();ctx.arc(0,0,r,0,tau);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}
function gradient(ctx,x,y,rx,ry,r,stops){
 const g=ctx.createRadialGradient(x,y,0,rx,ry,r);
 for(const [o,c] of stops)g.addColorStop(o,c);return g;
}
function streak(ctx,x,y,sx,sy,paint){
  ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);disc(ctx,1,gradient(ctx,0,0,0,0,1,paint));ctx.restore();
}
function plate(ctx,kind,[ink,light,base]){
  const boss=kind==='boss';
  disc(ctx,boss?62:54,gradient(ctx,0,0,0,0,boss?62:54,[[.56,ink+'00'],[.69,ink+(boss?'a6':'64')],[.86,ink+'25'],[1,ink+'00']]));
  ctx.save();ctx.beginPath();ctx.arc(0,0,39,0,tau);ctx.clip();
  disc(ctx,39,gradient(ctx,0,5,0,2,47,[[0,base],[.47,base],[.91,ink],[1,light]]));
  disc(ctx,39,gradient(ctx,-7,-39,-7,-37,65,[[0,light+'bb'],[.47,ink+'42'],[1,ink+'00']]));
  ctx.restore();
  const rim=ctx.createLinearGradient(-35,-33,30,41);
  for(const [o,c] of [[0,'#ffffff'],[.22,light],[.5,ink],[.78,light],[1,'#ffffff']])rim.addColorStop(o,c);
  disc(ctx,39.2,null,rim,boss?2.1:1.65);
  ctx.beginPath();ctx.arc(0,0,38.6,3.54,4.35);ctx.lineCap='round';ctx.lineWidth=1.4;ctx.strokeStyle='#ffffffc4';ctx.stroke();
  if(boss){
    streak(ctx,-20,-32,17,7,[[0,'#ffffffaa'],[.4,light+'60'],[1,ink+'00']]);
    streak(ctx,0,39,20,7,[[0,'#fffafa'],[.29,light+'ad'],[1,ink+'00']]);
  }
}
function sprite(kind,palette){
  if(!globalThis.document?.createElement)return null;
  const key=kind+':'+palette[0];
  if(atlas.has(key))return atlas.get(key);
  // The palette is finite for current combat, and custom trial colors are bounded.
  const c=document.createElement('canvas');c.width=c.height=160;
  const ctx=c.getContext('2d');if(!ctx)return null;
  ctx.translate(80,80);ctx.scale(1.25,1.25);plate(ctx,kind,palette);
  if(atlas.size>=20)atlas.delete(atlas.keys().next().value);
  atlas.set(key,c);return c;
}
function poly(ctx,points,fill,stroke,width=1.5){
  ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
}
function tankPlates(ctx){
 const g=ctx.createLinearGradient(-40,-45,42,44);
 g.addColorStop(0,'#afbed1');g.addColorStop(.32,'#5f6b82');g.addColorStop(.63,'#292d3c');g.addColorStop(1,'#a8a9c0');
 for(const h of [-1,1])for(const v of [-1,1])poly(ctx,[[52,23],[37,37],[21,44],[26,32],[37,25],[41,10],[52,10]].map(([x,y])=>[x*h,y*v]),g,'#a4aec5');
 for(const h of [-1,1])poly(ctx,[[44,-5],[52,-5],[52,5],[44,5]].map(([x,y])=>[x*h,y]),'#262a3a','#78829c',1.3);
}
function fastWings(ctx,e){
 ctx.save();
 const angle=Math.hypot(e.motionX||0,e.motionY||0)>.001?Math.atan2(e.motionY,e.motionX):0;
 ctx.rotate(angle);
 const rush=e.milestoneVariant==='rush';
 ctx.lineCap='round';
 for(const [x,y,t] of [[-65,-7,1],[-76,1,2],[-61,8,1]]){
  const start=x-(rush?19:0),g=ctx.createLinearGradient(start,y,-37,y);
  g.addColorStop(0,'#ff984600');g.addColorStop(.76,'#ffa93f90');g.addColorStop(1,'#fff0c5e6');
  ctx.strokeStyle=g;ctx.lineWidth=t;ctx.beginPath();ctx.moveTo(start,y);ctx.lineTo(-37,y);ctx.stroke();
 }
 if(rush){
  ctx.strokeStyle='#85f7e6aa';ctx.beginPath();ctx.moveTo(-112,20);ctx.lineTo(-94,20);ctx.lineTo(-76,7);ctx.lineTo(-64,11);ctx.lineTo(-54,3);ctx.stroke();
 }
 ctx.restore();
}
export function drawEnemyGlassHull(ctx,enemy){
 const {kind,palette}=enemyGlassPalette(enemy),k=enemy.radius/40;
 ctx.save();ctx.translate(enemy.x,enemy.y);ctx.scale(k,k);
 const texture=loaded(enemyGlassTextureKey(enemy));
 if(kind==='fast')fastWings(ctx,enemy);
 if(texture){
  const reach=40*1.36;ctx.drawImage(texture,-reach,-reach,reach*2,reach*2);
 }else{
  if(kind==='tank')tankPlates(ctx);
  const picture=sprite(kind,palette);
  if(picture)ctx.drawImage(picture,-64,-64,128,128);else plate(ctx,kind,palette);
 }
 if(enemy.milestoneVariant==='armor'){
  ctx.strokeStyle='#ffbb75a0';ctx.lineWidth=1.8;ctx.beginPath();
  for(const h of [-1,1]){ctx.moveTo(h*59,-17);ctx.lineTo(h*66,-17);ctx.lineTo(h*66,17);ctx.lineTo(h*59,17);}
  ctx.stroke();
 }
 ctx.restore();
}
export function drawGlassShield(ctx,enemy){
 if(!(enemy.trialArmor>0))return;
 const r=enemy.radius,k=Math.max(.5,Math.min(1.25,r/32));
 ctx.save();ctx.translate(enemy.x,enemy.y);ctx.shadowColor='#68eaff';ctx.shadowBlur=8*k;
 if(enemyGlassTextureKey(enemy)!=='shield'||!loaded('shield')){
  disc(ctx,r+5*k,'#67d6f017','#38d6efb0',4.6*k);
  disc(ctx,r+5*k,null,'#cdfaff',1.55*k);
 }
 ctx.shadowBlur=0;
 ctx.translate(0,r+14*k);ctx.scale(k,k);
 ctx.beginPath();ctx.moveTo(-17,-6);ctx.lineTo(-9,-9);ctx.lineTo(-1,-6);ctx.lineTo(-1,0);ctx.quadraticCurveTo(-3,6,-9,9);ctx.quadraticCurveTo(-15,6,-17,0);ctx.closePath();
 ctx.fillStyle='#0d2937';ctx.fill();ctx.strokeStyle='#c2f9ff';ctx.lineWidth=1.8;ctx.stroke();
 ctx.font='bold 18px system-ui,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#bdf6ff';ctx.fillText(String(enemy.trialArmor),4,1);
 ctx.restore();
}
export function drawGlassFormationLinks(ctx,enemies){
 const packs=new Map();
 for(const e of enemies){
  if(!e.alive||e.milestoneVariant!=='cluster'||!e.visualPack)continue;
  const row=packs.get(e.visualPack)??[];
  row.push(e);packs.set(e.visualPack,row);
 }
 if(!packs.size)return;
 ctx.save();ctx.strokeStyle='#c6d9efaa';ctx.lineWidth=1.35;ctx.setLineDash([]);ctx.beginPath();
 for(const row of packs.values()){
  for(let i=1;i<row.length;i++){
   const a=row[i-1],b=row[i],d=Math.hypot(b.x-a.x,b.y-a.y);
   if(d>a.radius+b.radius&&d<240){ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);}
  }
 }
 ctx.stroke();ctx.restore();
}
