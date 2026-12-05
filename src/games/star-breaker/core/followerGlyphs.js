import {FOLLOWER_BY_ID} from './growthV31.js';

// Open monoline paths, centered on the unit. The SVG list and the battle canvas
// use the same path data, so the same ability reads the same way in both views.
const glyphs={
 red:[
  ['M',-12,5],['L',1,-9],['M',-6,10],['L',7,-4],['M',0,15],['L',13,1],
 ],
 orange:[
  ['M',0,-14],['L',0,14],['M',-14,0],['L',14,0],['M',-10,-10],['L',10,10],['M',-10,10],['L',10,-10],
 ],
 yellow:[
  ['M',-15,6],['L',-6,-9],['L',3,4],['L',14,-8],
 ],
 green:[
  ['M',0,15],['L',0,1],['M',0,1],['L',-13,-10],['M',0,1],['L',0,-13],['M',0,1],['L',13,-10],
 ],
 homing:[
  ['M',-13,10],['C',-3,13,8,4,9,-8],['M',10,-13],['L',10,-12.9],
 ],
 carpet:[
  ['M',-15,-3],['Q',0,-18,15,-3],['M',-12,3],['L',-12,5],['M',-6,7],['L',-6,9],['M',0,8],['L',0,11],
  ['M',6,7],['L',6,9],['M',12,3],['L',12,5],
 ],
 cross:[
  ['M',-13,-12],['L',13,12],['M',-13,12],['L',13,-12],
 ],
 multiply:[
  ['M',0,14],['L',0,6],['M',0,6],['L',-7,-1],['M',0,6],['L',7,-1],
  ['M',-7,-1],['L',-14,-10],['M',-7,-1],['L',-3,-12],
  ['M',7,-1],['L',3,-12],['M',7,-1],['L',14,-10],
 ],
 chainblast:[
  ['M',-15,13],['Q',-7,8,0,0],['Q',6,-6,10,-14],
  ['M',-13,7],['Q',-9,8,-9,13],['M',-9,-1],['Q',-2,-1,0,8],['M',-4,-12],['Q',6,-12,11,-1],
 ],
 cluster:[
  ['M',-4,-10],['L',-4,10],['M',-14,0],['L',6,0],['M',-11,-7],['L',3,7],['M',-11,7],['L',3,-7],
  ['M',10,-14],['L',10,-5],['M',6,-10],['L',14,-10],['M',10,7],['L',10,14],['M',7,10],['L',14,10],
 ],
 chainsplit:[
  ['M',-15,10],['L',-6,-8],['L',2,7],['L',13,-10],
  ['M',-6,-8],['L',-11,-14],['M',-6,-8],['L',0,-12],['M',2,7],['L',-2,14],['M',2,7],['L',9,13],
 ],
 seekvolley:[
  ['M',-15,11],['Q',-11,-6,12,-11],['M',-3,14],['Q',-3,0,12,-11],['M',11,15],['Q',9,1,12,-11],
 ],
 seekbomb:[
  ['M',-14,12],['C',-11,1,-1,5,6,-6],['M',6,-15],['L',6,3],['M',-3,-6],['L',15,-6],
  ['M',0,-12],['L',12,0],['M',0,0],['L',12,-12],
 ],
 seekchain:[
  ['M',-15,9],['Q',-11,-8,-6,-3],['Q',-1,0,1,8],['Q',4,-7,8,-8],['Q',11,-9,13,-13],
  ['M',-6,-3],['L',-5.9,-3],['M',1,8],['L',1.1,8],['M',13,-13],['L',13.1,-13],
 ],
 seeksplit:[
  ['M',0,15],['Q',-3,3,-8,-3],['L',-14,-5],['L',-14,-11],
  ['M',0,15],['Q',3,4,1,-4],['L',4,-9],['L',1,-14],
  ['M',0,15],['Q',5,5,10,1],['L',14,-2],['L',10,-6],
 ],
};

const fusedInk=Object.freeze({
 carpet:'#e28a70',cross:'#d9b37d',multiply:'#adb883',chainblast:'#e0c288',cluster:'#b4c990',
 chainsplit:'#8cc1a0',seekvolley:'#8ec5d9',seekbomb:'#bc9dc8',seekchain:'#9baedc',seeksplit:'#88c8bd',
});
export const followerGlyphCommands=Object.freeze(glyphs);
export const followerVisualInk=id=>fusedInk[id]||FOLLOWER_BY_ID[id]?.hex||'#b1cadb';
export const followerGlyphPath=id=>(glyphs[id]||[]).map(([cmd,...args])=>cmd+args.join(' ')).join(' ');
export function traceFollowerGlyph(ctx,id){
 const lines=glyphs[id];if(!lines)return false;
 ctx.beginPath();
 for(const [cmd,...args] of lines) {
  if(cmd==='M')ctx.moveTo(...args);
  else if(cmd==='L')ctx.lineTo(...args);
  else if(cmd==='Q')ctx.quadraticCurveTo(...args);
  else ctx.bezierCurveTo(...args);
 }
 return true;
}

export function followerShotType(projectile){
 // The most recent sector is also the latest visual conversion. A secondary
 // projectile can carry its origin even if its damage logic intentionally does not.
 for(let i=(projectile.sectorEffects?.length||0)-1;i>=0;i--){
  const id=projectile.sectorEffects[i]?.moduleId;
  if(FOLLOWER_BY_ID[id])return id;
 }
 return FOLLOWER_BY_ID[projectile.followerVisualId]?.id||FOLLOWER_BY_ID[projectile.moduleId]?.id||null;
}
export function drawFollowerPlasma(ctx,projectile,ink,r){
 const {x,y,dx,dy}=projectile;
 const len=Math.min(22,Math.max(10,2.6*r)),x0=x-dx*len,y0=y-dy*len;
 ctx.save();ctx.shadowBlur=0;
 const width=Math.max(1,Math.min(4,r*.62));
 ctx.strokeStyle=ink;ctx.lineCap='round';
 ctx.globalAlpha*=.28;ctx.lineWidth=width;
 ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x,y);ctx.stroke();
 ctx.globalAlpha*=2;ctx.lineWidth=width*.65;
 ctx.beginPath();ctx.moveTo((x0+x)/2,(y0+y)/2);ctx.lineTo(x,y);ctx.stroke();ctx.restore();
}
