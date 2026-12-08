import Projectile from '../entities/Projectile.js';
import {leadTarget} from './projectileAim.js';
import {campaignEnemyVisible} from './milestoneWaves.js';

export const BATTLE_SKILLS=Object.freeze([
  {id:'shockwave',tech:'skill:shockwave',name:'충격파',cooldown:20,ink:'#f5ab62',glyph:'◉'},
  {id:'gravity',tech:'skill:gravity',name:'중력장',cooldown:30,ink:'#aaaeff',glyph:'◎'},
  {id:'orbital',tech:'skill:orbital',name:'궤도 지원',cooldown:25,ink:'#8febdb',glyph:'◈'}
]);
export const SKILL_RESEARCH_CAP=30;
const capLevel=n=>Math.max(0,Math.min(SKILL_RESEARCH_CAP,Math.floor(Number(n)||0)));
export const battleSkillEffects=level=>({
  distance:72+4*capLevel(level.shockwave),
  duration:3+.2*capLevel(level.gravity),
  projectiles:40+10*capLevel(level.orbital)
});
export const skillResearchLevels=raw=>Object.fromEntries(BATTLE_SKILLS.map(skill=>[skill.tech,capLevel(raw?.[skill.tech])]));
const allowedEnemy=enemy=>enemy.alive&&!enemy.isComet;
const orbitalTarget=enemy=>allowedEnemy(enemy)&&!(enemy.recruitShield>0);
const ORBITAL_TRAVEL=.72, ORBITAL_RADIUS=7, ORBITAL_PADDING=28;
export const orbitalLaunchSeconds=count=>5*(.5+count/100);
const ORBITAL_MAX_SPREAD=orbitalLaunchSeconds(340);
export const canUseBattleSkills=e=>!!(e.running&&!e.campaignTrial&&!e.state.gameOver&&!e.state.paused&&!e.planning&&!e.rewardOptions);
export const freshBattleSkills=()=>({readyAt:{},pending:null,visuals:[]});
export function battleSkillStatus(e){
  const enemies=e.enemies.filter(allowedEnemy);
  return BATTLE_SKILLS.map(skill=>{
    const remaining=Math.max(0,(e.skills?.readyAt[skill.id]??0)-e.state.elapsedTime);
    const hasTarget=skill.id==='orbital'?enemies.some(enemy=>!(enemy.recruitShield>0)):enemies.length>0;
    return {...skill,remaining,hasTarget,ready:canUseBattleSkills(e)&&hasTarget&&remaining<=0};
  });
}
function pushOut(e,enemy,distance){
  const dx=enemy.x-e.player.x,dy=enemy.y-e.player.y,length=Math.hypot(dx,dy);
  const angle=length?Math.atan2(dy,dx):-(Math.PI/2);
  enemy.x+=Math.cos(angle)*distance;enemy.y+=Math.sin(angle)*distance;
  if(enemy.isBoss){
    // Rebase at its new radius so the next real spiral tick never snaps it
    // back to the old trajectory, including bosses already touching the core.
    const arc=Math.max(Math.PI/3,(enemy.orbitArc??0)-(enemy.orbitTurn??0));
    const remaining=Math.max(100,(enemy.orbitDuration??0)-(enemy.orbitMotion??0))+distance;
    Object.assign(enemy,{orbitSpiralVersion:1,orbitStartRadius:Math.hypot(enemy.x-e.player.x,enemy.y-e.player.y),orbitStartAngle:angle,
      orbitArc:arc,orbitDuration:remaining,orbitMotion:0,orbitTurn:0,orbitPhase:'spiral'});
  }
}
function outsideRadius(e,dx,dy){
  const x=dx>0?e.width-e.player.x:e.player.x,y=dy>0?e.height-e.player.y:e.player.y;
  return Math.min(Math.abs(dx)>1e-8?x/Math.abs(dx):Infinity,Math.abs(dy)>1e-8?y/Math.abs(dy):Infinity)+ORBITAL_PADDING;
}
function nearestOrbitalTarget(e){
  let best=null,range=Infinity;
  for(const enemy of e.enemies){
    if(!orbitalTarget(enemy)||!campaignEnemyVisible(enemy,e.width,e.height))continue;
    const x=enemy.x-e.player.x,y=enemy.y-e.player.y,d=x*x+y*y;
    if(d<range){best=enemy;range=d;}
  }
  return best;
}
function launchOrbital(e,damage){
  const angle=Math.random()*2*Math.PI,dx=Math.cos(angle),dy=Math.sin(angle);
  const radius=outsideRadius(e,dx,dy),origin={x:e.player.x+dx*radius,y:e.player.y+dy*radius};
  const speed=radius/ORBITAL_TRAVEL,target=nearestOrbitalTarget(e);
  const aim=target?(target.isBoss&&e.predictOrbitalBossAim
    ?e.predictOrbitalBossAim(target,{...origin,radius:ORBITAL_RADIUS},speed)
    :leadTarget(origin,target,speed,1.5)):e.player;
  const distance=Math.hypot(aim.x-origin.x,aim.y-origin.y);
  if(distance<=1e-8||e.weaponManager.projectiles.length>=360)return;
  const shot=new Projectile({...origin,target:aim,damage,speed,radius:ORBITAL_RADIUS,color:'#8febdb',lifetime:distance/speed+.15,piercing:0});
  e.weaponManager.projectiles.push(Object.assign(shot,{orbitalShot:true,orbitalRings:0,sectorEffects:[]}));
}
export function recordOrbitalImpact(e,x,y){
  if(e.skills.visuals.length<32)e.skills.visuals.push({id:'orbitalImpact',time:e.state.elapsedTime,duration:.28,x,y});
}
export function activateBattleSkill(e,id,effects){
  const skill=BATTLE_SKILLS.find(skill=>skill.id===id),time=e.state.elapsedTime;
  if(!skill||!canUseBattleSkills(e)||(e.skills.readyAt[id]??0)>time)return false;
  const enemies=e.enemies.filter(allowedEnemy);
  if(!enemies.length)return false;
  if(id==='shockwave'){
    for(const enemy of enemies)pushOut(e,enemy,effects.distance);
    e.skills.visuals.push({id,time});
  }else if(id==='gravity'){
    for(const enemy of enemies)enemy.addStatusEffect({id:'gravityField',duration:effects.duration,value:enemy.isBoss?.25:.4});
    e.skills.visuals.push({id,time,duration:effects.duration});
  }else{
    if(!enemies.some(orbitalTarget))return false;
    e.skills.pending={model:93,startedAt:time,damage:e.coreCombatStats.damage,count:effects.projectiles,next:0};
  }
  e.skills.readyAt[id]=time+skill.cooldown;
  return true;
}
export function tickBattleSkills(e){
  const time=e.state.elapsedTime;
  e.skills.visuals=e.skills.visuals.filter(f=>time-f.time<(f.duration??.65));
  const strike=e.skills.pending;
  if(!strike)return;
  const step=orbitalLaunchSeconds(strike.count)/strike.count;
  while(strike.next<strike.count&&time+1e-9>=strike.startedAt+step*strike.next){
    launchOrbital(e,strike.damage);strike.next++;
  }
  if(strike.next===strike.count)e.skills.pending=null;
}
export function saveBattleSkills(state){
  return {readyAt:{...state.readyAt},pending:state.pending?{...state.pending}:null};
}
export function restoreBattleSkills(saved,enemies,now){
  const state=freshBattleSkills();
  for(const {id,cooldown} of BATTLE_SKILLS){
    const ready=saved?.readyAt?.[id];
    if(Number.isFinite(ready)&&ready>now)state.readyAt[id]=Math.min(ready,now+cooldown);
  }
  const p=saved?.pending;
  if(p?.model===93&&Number.isFinite(p.startedAt)&&p.startedAt<=now&&now-p.startedAt<=ORBITAL_MAX_SPREAD&&
    Number.isFinite(p.damage)&&p.damage>0&&Number.isInteger(p.count)&&p.count>=40&&p.count<=340&&p.count%10===0&&
    Number.isInteger(p.next)&&p.next>=0&&p.next<p.count){
    state.pending={model:93,startedAt:p.startedAt,damage:p.damage,count:p.count,next:p.next};
  }
  return state;
}
export function drawBattleSkills(ctx,e){
  for(const f of e.skills.visuals){
    const age=Math.max(0,e.state.elapsedTime-f.time),skill=BATTLE_SKILLS.find(v=>v.id===(f.id==='orbitalImpact'?'orbital':f.id));
    ctx.save();ctx.strokeStyle=skill.ink;ctx.shadowColor=skill.ink;ctx.shadowBlur=14;
    ctx.beginPath();
    if(f.id==='orbitalImpact'){
      ctx.globalAlpha=Math.max(0,1-age/.28);ctx.lineWidth=3;
      ctx.arc(f.x,f.y,8+age*100,0,2*Math.PI);
    }else{
      const shock=f.id==='shockwave',radius=shock?48+Math.hypot(e.width,e.height)*age:92+8*Math.sin(age*3);
      ctx.globalAlpha=shock?Math.max(0,.85-age/.65):.36;ctx.lineWidth=shock?5:2;
      ctx.arc(e.player.x,e.player.y,radius,0,2*Math.PI);
    }
    ctx.stroke();ctx.restore();
  }
}
