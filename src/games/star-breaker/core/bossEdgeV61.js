export function bossEdgePosition(boss,width,height){
 if(!boss.isBoss||boss.hp<=0)return null;
 const r=boss.radius;
 if(boss.x+r>=0&&boss.x-r<=width&&boss.y+r>=0&&boss.y-r<=height)return null;
 const cx=width/2,cy=height/2,dx=boss.x-cx,dy=boss.y-cy;
 const t=Math.min((cx-19)/Math.max(.001,Math.abs(dx)),(cy-19)/Math.max(.001,Math.abs(dy)));
 return {x:cx+dx*t,y:cy+dy*t,a:Math.atan2(dy,dx)};
}
export function drawBossEdges(ctx,enemies,width,height){
 for(const boss of enemies){
  const pos=bossEdgePosition(boss,width,height);if(!pos)continue;
  ctx.save();ctx.translate(pos.x,pos.y);ctx.rotate(pos.a);
  ctx.fillStyle='#091426';ctx.strokeStyle=boss.color||'#e2b8ff';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-4,-6);ctx.lineTo(-4,6);ctx.closePath();ctx.fill();ctx.restore();
 }
}
