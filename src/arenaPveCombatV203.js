import GameEngine from './games/star-breaker/core/GameEngine.js';
import Enemy from './games/star-breaker/entities/Enemy.js';
import {sectorBands} from './games/star-breaker/core/combatModules.js';
import {battleView,battleShotReach} from './games/star-breaker/core/battleCamera.js';
import {BATTLE_SKILLS,tickBattleSkills} from './games/star-breaker/core/battleSkillsV88.js';

// Temporary tuning for the tutorial/balance test; these are not season design.
export const PVE_TEST_RULES=Object.freeze({seconds:30,firstBossHp:100,hpGrowth:1.28,hz:60});
export const PVE_TEST_FRAMES=PVE_TEST_RULES.seconds*PVE_TEST_RULES.hz;
export const PVE_FRAME_SECONDS=1/PVE_TEST_RULES.hz;
export const PVE_CANVAS_SIZE=640;
const TAU=Math.PI*2, WIDTH=22, SHRINK=35, TRAVEL=100, SKILLS=new Set(BATTLE_SKILLS.map(s=>s.id));
const hpAt=cleared=>Math.min(Number.MAX_SAFE_INTEGER,Math.round(PVE_TEST_RULES.firstBossHp*PVE_TEST_RULES.hpGrowth**cleared));
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const seeded=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let x=Math.imul(seed^seed>>>15,1|seed);x^=x+Math.imul(x^x>>>7,61|x);return ((x^x>>>14)>>>0)/4294967296;};

function circleTimes(x,y,dx,dy,r0,r1) {
 const dr=r1-r0,a=dx*dx+dy*dy-dr*dr,b=2*(x*dx+y*dy-r0*dr),c=x*x+y*y-r0*r0;
 if(Math.abs(a)<1e-10)return Math.abs(b)<1e-10?[]:[-c/b];
 const det=b*b-4*a*c;if(det<0)return [];
 const d=Math.sqrt(det);return [(-b-d)/(2*a),(-b+d)/(2*a)];
}
class RingBoss extends Enemy {
 constructor(x,y,index,minInner){
  super(x,y,'boss');
  Object.assign(this,{isBoss:true,isArenaRing:true,cx:x,cy:y,inner:minInner+TRAVEL,prevInner:minInner+TRAVEL,minInner,maxInner:minInner+TRAVEL,bossIndex:index,damage:0,maxHp:hpAt(index),hp:hpAt(index),color:'#fb997b'});
 }
 update(dt,_target,_speed,slow=0){
  this.prevInner=this.inner;
  const rooted=this.statusEffects.some(v=>v.id==='root');
  const multiplier=1-clamp(Math.max(slow,...this.statusEffects.filter(v=>['slow','brake','gravityField'].includes(v.id)).map(v=>Number(v.value)||0)),0,.9);
  if(!rooted)this.inner=Math.max(this.minInner,this.inner-SHRINK*dt*multiplier);
  this.updateStatusEffects(dt);
 }
 pushOutward(distance){this.inner=Math.min(this.maxInner,this.inner+distance);this.prevInner=this.inner;}
 projectileContactTime(p){
  const s=p.sweptSegment,rb=p.radius,inn=this.inner-rb,out=this.inner+WIDTH+rb;
  if(!s){const r=Math.hypot(p.x-this.cx,p.y-this.cy);return r>=inn&&r<=out?1:null;}
  const x=s.startX-this.cx,y=s.startY-this.cy,dx=s.endX-s.startX,dy=s.endY-s.startY;
  const inn0=this.prevInner-rb,out0=this.prevInner+WIDTH+rb;
  const r=Math.hypot(x,y);if(r>=inn0&&r<=out0)return 0;
  const crossings=r<inn0?circleTimes(x,y,dx,dy,inn0,inn):circleTimes(x,y,dx,dy,out0,out);
  return crossings.filter(t=>t>=0&&t<=1).sort((a,b)=>a-b)[0]??null;
 }
 placeProjectileImpact(p){
  const s=p.sweptSegment,t=this.projectileContactTime(p)??1;
  const x=s?s.startX+(s.endX-s.startX)*t:p.x,y=s?s.startY+(s.endY-s.startY)*t:p.y;
  const angle=Math.atan2(y-this.cy,x-this.cx),r=clamp(Math.hypot(x-this.cx,y-this.cy),this.inner,this.inner+WIDTH);
  this.x=this.cx+Math.cos(angle)*r;this.y=this.cy+Math.sin(angle)*r;
 }
 draw(ctx){
  ctx.save();
  const r=this.inner+WIDTH/2,flash=this.hitAt&&performance.now()-this.hitAt<115;
  const ink=ctx.createLinearGradient(this.cx-r,this.cy-r,this.cx+r,this.cy+r);
  ink.addColorStop(0,flash?'#ffe7ce':'#ffbd77');ink.addColorStop(1,flash?'#ff9f9e':'#b93e68');
  ctx.strokeStyle=ink;ctx.lineWidth=WIDTH;ctx.shadowBlur=15;ctx.shadowColor='#eb637799';
  ctx.beginPath();ctx.arc(this.cx,this.cy,r,0,TAU);ctx.stroke();
  ctx.shadowBlur=0;ctx.strokeStyle='#ffc0a3';ctx.globalAlpha=.62;ctx.lineWidth=2;
  for(const rim of [this.inner,this.inner+WIDTH]){ctx.beginPath();ctx.arc(this.cx,this.cy,rim,0,TAU);ctx.stroke();}
  ctx.restore();
 }
}

const noEquipment=(campaign={})=>({...campaign,gear:[],growth:{...campaign.growth,partsV48:true,partInventory:[],partEquipped:[]}});
export class ArenaPveCombat extends GameEngine {
 constructor(canvas,{campaign,seed=0}={}){
  super(canvas??{width:PVE_CANVAS_SIZE,height:PVE_CANVAS_SIZE,getContext:()=>null},
   {campaign:noEquipment(campaign),campaignStage:1,readOnlyPreview:true,battleRandom:seeded(seed),battleNumberDisplay:{gold:false,damage:true}});
  this.frame=0;this.manualAim=true;this.recruitUnlockedAt=null;this.customProjectileBodies=true;
  // The standard camera offsets its core for the campaign HUD; this square
  // arena viewport has no HUD overlay, so it is centered on both axes.
  this.camera.y=(1-this.camera.scale)*this.height/2;
  this.view=battleView(this.width,this.height,this.camera);
  this.weaponManager.weapons.laser.range=battleShotReach(this.view);
  this.player.takeDamage=()=>false;this.player.alive=true;
  this.minRingInner=sectorBands(this).at(-1).outer+12;
  this.enemies=[this.newBoss()];
  this.running=true;this.state.start();
 }
 newBoss(){return new RingBoss(this.player.x,this.player.y,this.bossKills,this.minRingInner);}
 // No campaign rewards: only the arena result is recorded.
 awardEnemy(enemy){
  if(!enemy.isArenaRing||enemy.rewardGiven||enemy.alive)return;
  enemy.rewardGiven=true;this.bossKills++;
 }
 get finalThreatLevel(){return 0;}
 predictOrbitalBossAim(enemy){return enemy.isArenaRing?this.player:enemy;}
 // Unlike the preview, each of these advances the same skill, projectile,
 // slot conversion, follower, and damage pipeline used in campaign combat.
 step(action){
  if(this.state.gameOver)return false;
  if(action?.aim!==undefined)this.aimAngle=action.aim*Math.PI/180;
  if(action?.skill)this.activateSkill(action.skill);
  this.state.elapsedTime=(this.frame+1)/PVE_TEST_RULES.hz;
  tickBattleSkills(this,PVE_FRAME_SECONDS);
  for(const enemy of this.enemies)enemy.update(PVE_FRAME_SECONDS,this.player,1,this.relicEffects.slow);
  this.damageEffects=this.damageEffects.filter(e=>this.state.elapsedTime-e.time<.65);
  this.advanceBattleProjectiles(PVE_FRAME_SECONDS);
  // Spawn once at the end of the frame that killed the ring. Other pellets
  // from its damage loop cannot spill over into a future boss.
  if(!this.enemies[0]?.alive)this.enemies=[this.newBoss()];
  this.frame++;
  if(this.frame>=PVE_TEST_FRAMES){this.running=false;this.state.end();}
  return true;
 }
 // Only the paint viewport changes shape. The server still replays the same square simulation.
 renderViewport(pixelWidth,pixelHeight){
  const ctx=this.ctx,canvas=this.canvas;
  if(!ctx||!canvas||pixelWidth<1||pixelHeight<1)return;
  if(canvas.width!==pixelWidth)canvas.width=pixelWidth;
  if(canvas.height!==pixelHeight)canvas.height=pixelHeight;
  const {width,height,camera}=this,scale=Math.min(pixelWidth,pixelHeight)/PVE_CANVAS_SIZE;
  try{
   this.width=pixelWidth/scale;this.height=pixelHeight/scale;
   this.camera={...camera,x:camera.x+(this.width-width)/2,y:camera.y+(this.height-height)/2};
   ctx.save();ctx.scale(scale,scale);this.render();
  }finally{ctx.restore();this.width=width;this.height=height;this.camera=camera;}
 }
 render(){
  super.render();
  if(this.state.gameOver)return;
  const ctx=this.ctx,c=this.camera,angle=this.aimAngle;
  const d0=36,d1=48,dx=Math.cos(angle),dy=Math.sin(angle);
  ctx.save();ctx.translate(c.x,c.y);ctx.scale(c.scale,c.scale);
  ctx.strokeStyle='#b7f3ff';ctx.shadowColor='#69d4ff';ctx.shadowBlur=8;
  ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();
  ctx.moveTo(this.player.x+d0*dx,this.player.y+d0*dy);
  ctx.lineTo(this.player.x+d1*dx,this.player.y+d1*dy);ctx.stroke();ctx.restore();
 }
 snapshot(){
  const boss=this.enemies[0],hp=Math.max(0,boss.hp),maxHp=boss.maxHp;
  return {cleared:this.bossKills,hp,maxHp,damageRate:clamp((maxHp-hp)/maxHp,0,1),radius:boss.inner,
   seconds:(PVE_TEST_FRAMES-this.frame)/PVE_TEST_RULES.hz,skills:this.skillStatus.filter(s=>s.equipped&&s.unlocked),done:this.state.gameOver};
 }
}
export function normalizePveActions(actions){
 if(!Array.isArray(actions)||actions.length>PVE_TEST_FRAMES)throw new TypeError('PVE_INPUT_INVALID');
 let last=-1;
 return actions.map(action=>{
  const {frame,aim,skill}=action??{};
  if(!Number.isInteger(frame)||frame<=last||frame>=PVE_TEST_FRAMES||
    (aim===undefined&&skill===undefined)||(aim!==undefined&&(!Number.isInteger(aim)||aim<0||aim>359))||
    (skill!==undefined&&!SKILLS.has(skill)))throw new TypeError('PVE_INPUT_INVALID');
  last=frame;return {frame,...(aim===undefined?{}:{aim}),...(skill===undefined?{}:{skill})};
 });
}
export function replayArenaPve({campaign,seed,actions}={}){
 if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw new TypeError('PVE_SEED_INVALID');
 const inputs=normalizePveActions(actions),engine=new ArenaPveCombat(null,{campaign,seed});
 for(let i=0;engine.frame<PVE_TEST_FRAMES;){
  const action=inputs[i];engine.step(action?.frame===engine.frame?inputs[i++]:null);
 }
 const {cleared,damageRate}=engine.snapshot();
 return {cleared,damageRate};
}
