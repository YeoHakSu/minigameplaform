import Projectile from '../entities/Projectile.js';
import {sectorBands,convertSectorShots,moduleHit} from './combatModules.js';
import {FOLLOWER_BY_ID} from './growthV31.js';
// This is a private canvas-only demonstration. No real game engine, saves, rewards or progression.
export function createPreviewDemo(e){
 e.enemies=[];e.weaponManager={projectiles:[]};e.state.gameOver=false;e.state.elapsedTime=0;e.runId='preview';
 e.demo={index:0,nextSpawn:.5,nextShot:.5,bursts:[]};
 e.fleet.pushEffect=v=>{if(e.demo.bursts.length<30)e.demo.bursts.push({...v,age:0});};
 e.buffDamage=t=>{t.alive=false;};
 return e;
}
export function stepPreviewDemo(e,dt){
 const d=e.demo,t=e.state.elapsedTime+=dt,outer=sectorBands(e)[1].outer;
 if(t>=d.nextSpawn&&e.enemies.length<2){
  const a=-Math.PI/2+(d.index++%6)*Math.PI/3+.10,r=outer+70;
  const enemy={x:Math.cos(a)*r,y:Math.sin(a)*r,radius:10,alive:true,takeDamage(){this.alive=false;}};
  e.enemies.push(enemy);d.nextSpawn=t+1.65;
 }
 for(const n of e.enemies){const r=Math.hypot(n.x,n.y)||1;if(r>outer+20){n.x-=n.x/r*22*dt;n.y-=n.y/r*22*dt;}}
 const list=e.weaponManager.projectiles,enemy=e.enemies.find(v=>v.alive);
 if(enemy&&t>=d.nextShot&&list.length<80){
  const p=new Projectile({x:0,y:0,target:enemy,damage:10,speed:340,radius:5,lifetime:1.6,color:'#75dfff'});
  Object.assign(p,{sectorPending:true,sectorLayer:0,sectorEffects:[]});list.push(p);d.nextShot=t+.7;
 }
 for(const p of list)p.update(dt,e.enemies);
 convertSectorShots(e);
 for(const p of [...list])for(const n of e.enemies){if(!n.alive||p.destroyed)continue;if(p.hit(n)){d.bursts.push({x:n.x,y:n.y,radius:20,color:p.color,age:0,duration:.3});moduleHit(e,n,p);}}
 e.enemies=e.enemies.filter(v=>v.alive);e.weaponManager.projectiles=list.filter(p=>!p.destroyed&&Math.hypot(p.x,p.y)<outer+90).slice(0,100);
 for(const b of d.bursts)b.age+=dt;d.bursts=d.bursts.filter(b=>b.age<b.duration).slice(-30);
}
export function drawPreviewDemo(ctx,e){
 ctx.save();ctx.lineCap='round';for(const n of e.enemies){ctx.fillStyle='#142436';ctx.strokeStyle='#d3deeb';ctx.lineWidth=2;ctx.beginPath();ctx.arc(n.x,n.y,n.radius,0,Math.PI*2);ctx.fill();ctx.stroke();}
 for(const p of e.weaponManager.projectiles){const colors=[...new Set((p.sectorEffects||[]).flatMap(v=>{const m=FOLLOWER_BY_ID[v.moduleId];return m?.a?[FOLLOWER_BY_ID[m.a].hex,FOLLOWER_BY_ID[m.b].hex]:m?[m.hex]:[];}))];if(!colors.length)colors.push(p.color);for(let i=0;i<colors.length;i++){ctx.strokeStyle=colors[i];ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p.x-p.dx*18*i/colors.length,p.y-p.dy*18*i/colors.length);ctx.lineTo(p.x-p.dx*18*(i+1)/colors.length,p.y-p.dy*18*(i+1)/colors.length);ctx.stroke();}}
 for(const b of e.demo.bursts){ctx.globalAlpha=.55*(1-b.age/b.duration);ctx.strokeStyle=b.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,Math.max(3,b.radius*Math.min(1,b.age/b.duration+.15)),0,Math.PI*2);ctx.stroke();}
 ctx.restore();
}
