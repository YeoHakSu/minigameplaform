import {keepEnteredBossVisible,BOSS_SWEEP_SCALE,migrateBossAngularRate} from './bossEntryV138.js';
import Projectile from '../entities/Projectile.js';
import {leadTarget} from './projectileAim.js';
import {campaignEnemyVisible} from './milestoneWaves.js';

export const SKILL_RESEARCH_CAP=30;
export const BATTLE_SKILLS=Object.freeze([
  {id:'shockwave',tech:'skill:shockwave',name:'충격파',cap:30,cooldown:20,ink:'#f5ab62',glyph:'◉'},
  {id:'gravity',tech:'skill:gravity',name:'중력장',cap:30,cooldown:30,ink:'#aaaeff',glyph:'◎'},
  {id:'orbital',tech:'skill:orbital',name:'궤도 지원',cap:30,cooldown:25,ink:'#8febdb',glyph:'◈'},
  {id:'barrier',tech:'skill:barrier',name:'긴급 방벽',cap:30,cooldown:30,ink:'#56bdff',glyph:'⬡',effect:true},
  {id:'repair',tech:'skill:repair',name:'응급 복구',cap:30,cooldown:45,ink:'#60f19b',glyph:'✚',effect:true},
  {id:'amplify',tech:'skill:amplify',name:'화력 증폭',cap:30,cooldown:30,ink:'#ff677e',glyph:'✦',effect:true},
  {id:'rapid',tech:'skill:rapid',name:'속사 모드',cap:30,cooldown:30,ink:'#ffde56',glyph:'ϟ',effect:true}
]);
const timedSkills=BATTLE_SKILLS.filter(skill=>skill.effect);
const capLevel=(n,cap=SKILL_RESEARCH_CAP)=>Math.max(0,Math.min(cap,Math.floor(Number(n)||0)));
export function battleSkillEffectAt(id,rawLevel){
  const level=capLevel(rawLevel);
  const tierDuration=level===0?0:level<=10?5:level<=20?8:12;
  if(id==='barrier')return {duration:level===0?0:(30+2*(level-1))/10};
  if(id==='repair')return {duration:level===0?0:10,rate:level===0?0:(10+level)/200};
  if(id==='amplify')return {duration:tierDuration,multiplier:level===0?1:(19+level)/10};
  if(id==='rapid')return {duration:tierDuration,rate:level/200};
  return null;
}
export const battleSkillEffects=(level={})=>({
  distance:72+4*capLevel(level.shockwave),
  duration:3+.2*capLevel(level.gravity),
  projectiles:40+10*capLevel(level.orbital),
  ...Object.fromEntries(timedSkills.map(({id})=>[id,battleSkillEffectAt(id,level[id])]))
});
export const skillResearchLevels=raw=>Object.fromEntries(BATTLE_SKILLS.map(skill=>[skill.tech,capLevel(raw?.[skill.tech],skill.cap)]));
export const battleSkillResearchUnlocked=(campaign,id)=>{
 const skill=BATTLE_SKILLS.find(s=>s.id===id);
 return Boolean(skill&&capLevel(campaign?.labV50?.[skill.tech],skill.cap)>=1);
};
const allowedEnemy=enemy=>enemy.alive&&!enemy.isComet;
const orbitalTarget=(e,enemy)=>allowedEnemy(enemy)&&!(enemy.recruitShield>0)&&
  (e.canTargetEnemy?.(enemy)??(enemy.isBoss===true||(e.targetVisible?.(enemy)??campaignEnemyVisible(enemy,e.width,e.height))));
const ORBITAL_TRAVEL=.72, ORBITAL_RADIUS=7, ORBITAL_PADDING=28;
export const orbitalLaunchSeconds=count=>5*(.5+count/100);
const ORBITAL_MAX_SPREAD=orbitalLaunchSeconds(340);
export const canUseBattleSkills=e=>!!(e.running&&!e.state.gameOver&&!e.state.paused&&!e.planning&&!e.rewardOptions);
export const BATTLE_SKILL_OPENING_COOLDOWN=5;
export const freshBattleSkills=(loadout=[])=>({
  readyAt:Object.fromEntries(loadout.map(id=>[id,BATTLE_SKILL_OPENING_COOLDOWN])),pending:null,visuals:[],active:{}
});
export const hasCastBattleSkill=(state,id)=>(state?.readyAt?.[id]??0)>BATTLE_SKILL_OPENING_COOLDOWN;
export const activeBattleSkill=(e,id)=>{
  const active=e.skills?.active?.[id];
  return active&&active.endsAt>e.state.elapsedTime?active:null;
};
const skillTarget=(skill,e,enemies)=>skill.effect
  ?e.player.alive&&(skill.id!=='repair'||e.player.hp<e.player.maxHp)
  :skill.id==='orbital'?enemies.some(enemy=>orbitalTarget(e,enemy)):enemies.length>0;
export function battleSkillStatus(e){
  const enemies=e.enemies.filter(allowedEnemy);
  return BATTLE_SKILLS.map(skill=>{
    const readyAt=e.skills?.readyAt[skill.id]??0;
    const remaining=Math.max(0,readyAt-e.state.elapsedTime);
    const cooldownDuration=readyAt===BATTLE_SKILL_OPENING_COOLDOWN?BATTLE_SKILL_OPENING_COOLDOWN:skill.cooldown;
    const hasTarget=skillTarget(skill,e,enemies);
    const unlocked=battleSkillResearchUnlocked(e.campaign,skill.id);
    const activeRemaining=Math.max(0,(activeBattleSkill(e,skill.id)?.endsAt??0)-e.state.elapsedTime);
    const equipped=e.skillLoadout?.includes(skill.id)??true;
    return {...skill,remaining,cooldownDuration,hasTarget,unlocked,equipped,activeRemaining,ready:equipped&&unlocked&&canUseBattleSkills(e)&&hasTarget&&remaining<=0};
  });
}
export function pushOut(e,enemy,distance){
  if(enemy.pushOutward){enemy.pushOutward(distance);return;}
  const dx=enemy.x-e.player.x,dy=enemy.y-e.player.y,length=Math.hypot(dx,dy);
  const angle=length?Math.atan2(dy,dx):-(Math.PI/2);
  enemy.x+=Math.cos(angle)*distance;enemy.y+=Math.sin(angle)*distance;
  if(enemy.isBoss){
    keepEnteredBossVisible(enemy,e.view);
    // Rebase at its new radius so the next real spiral tick never snaps it
    // back to the old trajectory, including bosses already touching the core.
    migrateBossAngularRate(enemy);
    const arc=Math.max(Math.PI/3*BOSS_SWEEP_SCALE,(enemy.orbitArc??0)-(enemy.orbitTurn??0));
    const remaining=Math.max(100,(enemy.orbitDuration??0)-(enemy.orbitMotion??0))+distance;
    Object.assign(enemy,{orbitSpiralVersion:1,orbitRatesV159:true,orbitStartRadius:Math.hypot(enemy.x-e.player.x,enemy.y-e.player.y),orbitStartAngle:Math.atan2(enemy.y-e.player.y,enemy.x-e.player.x),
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
    if(!orbitalTarget(e,enemy))continue;
    const x=enemy.x-e.player.x,y=enemy.y-e.player.y,d=x*x+y*y;
    if(d<range){best=enemy;range=d;}
  }
  return best;
}
function launchOrbital(e,damage){
  const angle=(e.battleRandom?e.battleRandom():Math.random())*2*Math.PI,dx=Math.cos(angle),dy=Math.sin(angle);
  const radius=outsideRadius(e,dx,dy),origin={x:e.player.x+dx*radius,y:e.player.y+dy*radius};
  const speed=radius/ORBITAL_TRAVEL,target=nearestOrbitalTarget(e);
  const aim=target?(target.isBoss&&e.predictOrbitalBossAim
    ?e.predictOrbitalBossAim(target,{...origin,radius:ORBITAL_RADIUS},speed)
    :leadTarget(origin,target,speed,1.5)):e.player;
  const distance=Math.hypot(aim.x-origin.x,aim.y-origin.y);
  if(distance<=1e-8||e.weaponManager.projectiles.length>=360)return;
  const shot=new Projectile({...origin,target:aim,damage,speed,radius:ORBITAL_RADIUS,color:'#8febdb',lifetime:distance/speed+.15,piercing:0});
  e.weaponManager.projectiles.push(Object.assign(shot,{orbitalShot:true,orbitalRings:0,sectorEffects:[]}));
  e.playProjectileLaunchSound?.('orbital');
}
export function recordOrbitalImpact(e,x,y){
  if(e.skills.visuals.length<32)e.skills.visuals.push({id:'orbitalImpact',time:e.state.elapsedTime,duration:.28,x,y});
}
export function activateBattleSkill(e,id,effects){
  const skill=BATTLE_SKILLS.find(skill=>skill.id===id),time=e.state.elapsedTime;
  if(!skill||!battleSkillResearchUnlocked(e.campaign,id)||e.skillLoadout&&!e.skillLoadout.includes(id)||!canUseBattleSkills(e)||(e.skills.readyAt[id]??0)>time)return false;
  const enemies=e.enemies.filter(allowedEnemy);
  if(!skillTarget(skill,e,enemies))return false;
  if(skill.effect){
    const effect=effects[id];
    if(!effect?.duration)return false;
    e.skills.active[id]={...effect,endsAt:time+effect.duration};
  }else if(id==='shockwave'){
    for(const enemy of enemies)pushOut(e,enemy,effects.distance);
    e.skills.visuals.push({id,time});
  }else if(id==='gravity'){
    for(const enemy of enemies)enemy.addStatusEffect({id:'gravityField',duration:effects.duration,value:enemy.isBoss?.25:.4});
    e.skills.visuals.push({id,time,duration:effects.duration});
  }else{
    e.skills.pending={model:93,startedAt:time,damage:e.coreCombatStats.damage,count:effects.projectiles,next:0};
  }
  e.skills.readyAt[id]=time+skill.cooldown;
  return true;
}
export function tickBattleSkills(e,dt=0){
  const time=e.state.elapsedTime, repair=e.skills.active?.repair;
  if(repair&&dt>0&&e.player.alive){
    const duration=Math.max(0,Math.min(time,repair.endsAt)-Math.max(time-dt,repair.endsAt-repair.duration));
    if(duration>0)e.player.heal(duration*e.player.maxHp*repair.rate);
  }
  for(const {id} of timedSkills){
    if(e.skills.active?.[id]?.endsAt<=time)delete e.skills.active[id];
  }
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
  return {readyAt:{...state.readyAt},pending:state.pending?{...state.pending}:null,active:Object.fromEntries(Object.entries(state.active||{}).map(([id,effect])=>[id,{...effect}]))};
}
export function restoreBattleSkills(saved,enemies,now,effects={},loadout){
  const state=freshBattleSkills();
  for(const {id,cooldown} of BATTLE_SKILLS){
    if(loadout&&!loadout.includes(id))continue;
    const ready=saved?.readyAt?.[id];
    if(Number.isFinite(ready)&&ready>now)state.readyAt[id]=Math.min(ready,now+cooldown);
  }
  for(const {id} of timedSkills){
    if(loadout&&!loadout.includes(id))continue;
    const endsAt=saved?.active?.[id]?.endsAt, effect=effects[id];
    if(effect?.duration&&Number.isFinite(endsAt)&&endsAt>now){
      state.active[id]={...effect,endsAt:Math.min(endsAt,now+effect.duration)};
    }
  }
  const p=!loadout||loadout.includes('orbital')?saved?.pending:null;
  if(p?.model===93&&Number.isFinite(p.startedAt)&&p.startedAt<=now&&now-p.startedAt<=ORBITAL_MAX_SPREAD&&
    Number.isFinite(p.damage)&&p.damage>0&&Number.isInteger(p.count)&&p.count>=40&&p.count<=340&&p.count%10===0&&
    Number.isInteger(p.next)&&p.next>=0&&p.next<p.count){
    state.pending={model:93,startedAt:p.startedAt,damage:p.damage,count:p.count,next:p.next};
  }
  return state;
}
export function drawBattleSkills(ctx,e){
  for(const [i,skill] of timedSkills.entries()){
    const effect=activeBattleSkill(e,skill.id);
    if(!effect)continue;
    const t=e.state.elapsedTime, radius=57+9*i;
    ctx.save();ctx.strokeStyle=skill.ink;ctx.shadowColor=skill.ink;ctx.shadowBlur=10;
    ctx.globalAlpha=.64;ctx.lineWidth=2.8;ctx.beginPath();
    const arc=(t*1.6+i)*Math.PI;
    if(skill.id==='barrier')ctx.arc(e.player.x,e.player.y,radius,0,2*Math.PI);
    else for(let k=0;k<3;k++){const start=arc+k*2*Math.PI/3;ctx.arc(e.player.x,e.player.y,radius,start,start+1.1);ctx.stroke();ctx.beginPath();}
    ctx.stroke();ctx.restore();
  }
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
