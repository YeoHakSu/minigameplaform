export function bossEdgePosition(boss,width,height){
 if(!boss.isBoss||boss.hp<=0)return null;
 const r=boss.radius;
 if(boss.x+r>=0&&boss.x-r<=width&&boss.y+r>=0&&boss.y-r<=height)return null;
 const cx=width/2,cy=height/2,dx=boss.x-cx,dy=boss.y-cy;
 const t=Math.max(0,Math.min((cx-19)/Math.max(.001,Math.abs(dx)),(cy-19)/Math.max(.001,Math.abs(dy))));
 return {x:cx+dx*t,y:cy+dy*t,a:Math.atan2(dy,dx)};
}
export function bossEdgeHealth(hp,maxHp){
 const maximum=Number.isFinite(maxHp)&&maxHp>0?maxHp:Math.max(1,hp||1);
 const current=Math.max(0,Math.ceil(Math.min(maximum,Number.isFinite(hp)?hp:0)));
 const compact=current>=1e9?[current/1e9,'B']:current>=1e6?[current/1e6,'M']:current>=1e4?[current/1e3,'K']:null;
 const text=compact?`${Math.floor(compact[0]*10)/10}${compact[1]}`:String(current);
 return {text,ratio:Math.min(1,Math.max(0,(hp||0)/maximum))};
}
const limit=(x,a,b)=>Math.max(a,Math.min(Math.max(a,b),x));
export function bossEdgeHealthPosition(pos,width,height,boxWidth,used=[]){
 const boxHeight=25,margin=4;
 const anchor={x:pos.x-Math.cos(pos.a)*30,y:pos.y-Math.sin(pos.a)*30};
 const x0=Math.cos(pos.a)>.5?anchor.x-boxWidth:Math.cos(pos.a)<-.5?anchor.x:anchor.x-boxWidth/2;
 const y0=Math.sin(pos.a)>.5?anchor.y-boxHeight:Math.sin(pos.a)<-.5?anchor.y:anchor.y-boxHeight/2;
 const vertical=Math.abs(Math.cos(pos.a))>=Math.abs(Math.sin(pos.a));
 for(const offset of [0,29,-29,58,-58,87,-87]){
  const x=limit(x0+(vertical?0:offset),margin,width-boxWidth-margin);
  const y=limit(y0+(vertical?offset:0),margin,height-boxHeight-margin);
  if(!used.some(p=>p.x<x+boxWidth+3&&p.x+p.w+3>x&&p.y<y+boxHeight+3&&p.y+p.h+3>y))return {x,y,w:boxWidth,h:boxHeight};
 }
 return {x:limit(x0,margin,width-boxWidth-margin),y:limit(y0,margin,height-boxHeight-margin),w:boxWidth,h:boxHeight};
}
export function drawBossEdges(ctx,enemies,width,height,camera){
 const used=[];
 for(const boss of enemies){
  if(!boss.isBoss)continue;
  const visual=camera?{...boss,x:boss.x*camera.scale+camera.x,y:boss.y*camera.scale+camera.y,radius:boss.radius*camera.scale}:boss;
  const pos=bossEdgePosition(visual,width,height);if(!pos)continue;
  const color=boss.color||'#e2b8ff',health=bossEdgeHealth(boss.hp,boss.maxHp);
  ctx.save();
  ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const box=bossEdgeHealthPosition(pos,width,height,Math.max(44,ctx.measureText(health.text).width+15),used);used.push(box);
  ctx.fillStyle='#091426';ctx.strokeStyle=color;ctx.lineWidth=1;ctx.fillRect(box.x,box.y,box.w,box.h);ctx.strokeRect(box.x,box.y,box.w,box.h);
  ctx.fillStyle='#fff3ed';ctx.fillText(health.text,box.x+box.w/2,box.y+10);
  ctx.fillStyle='#293246';ctx.fillRect(box.x+5,box.y+19,box.w-10,3);
  ctx.fillStyle=color;ctx.fillRect(box.x+5,box.y+19,(box.w-10)*health.ratio,3);
  ctx.restore();
  ctx.save();ctx.translate(pos.x,pos.y);ctx.rotate(pos.a);
  ctx.fillStyle='#091426';ctx.strokeStyle=color;ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-4,-6);ctx.lineTo(-4,6);ctx.closePath();ctx.fill();ctx.restore();
 }
}
