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
  multiplier:5+.5*capLevel(level.orbital)
});
export const skillResearchLevels=raw=>Object.fromEntries(BATTLE_SKILLS.map(skill=>[skill.tech,capLevel(raw?.[skill.tech])]));
const allowedEnemy=enemy=>enemy.alive&&!enemy.isComet;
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
    const targets=enemies.filter(enemy=>!(enemy.recruitShield>0));
    if(!targets.length)return false;
    targets.sort((a,b)=>Number(!!b.isBoss)-Number(!!a.isBoss)||
      Math.hypot(a.x-e.player.x,a.y-e.player.y)-Math.hypot(b.x-e.player.x,b.y-e.player.y));
    e.skills.pending={target:targets[0],at:time+.35,damage:Math.max(10,e.coreCombatStats.damage*effects.multiplier)};
    e.skills.visuals.push({id,time,target:targets[0]});
  }
  e.skills.readyAt[id]=time+skill.cooldown;
  return true;
}
export function tickBattleSkills(e){
  const time=e.state.elapsedTime;
  e.skills.visuals=e.skills.visuals.filter(f=>time-f.time<(f.duration??.65));
  const strike=e.skills.pending;
  if(!strike||time<strike.at)return;
  e.skills.pending=null;
  if(strike.target.alive&&e.enemies.includes(strike.target))e.buffDamage(strike.target,strike.damage,'궤도 지원');
}
export function saveBattleSkills(state,enemies){
  return {readyAt:{...state.readyAt},pending:state.pending?{at:state.pending.at,damage:state.pending.damage,target:enemies.indexOf(state.pending.target)}:null};
}
export function restoreBattleSkills(saved,enemies,now){
  const state=freshBattleSkills();
  for(const {id,cooldown} of BATTLE_SKILLS){
    const ready=saved?.readyAt?.[id];
    if(Number.isFinite(ready)&&ready>now)state.readyAt[id]=Math.min(ready,now+cooldown);
  }
  const p=saved?.pending,target=enemies[p?.target];
  if(target?.alive&&Number.isFinite(p.at)&&Number.isFinite(p.damage)&&p.damage>0)state.pending={...p,target};
  return state;
}
export function drawBattleSkills(ctx,e){
  for(const f of e.skills.visuals){
    const age=Math.max(0,e.state.elapsedTime-f.time),skill=BATTLE_SKILLS.find(v=>v.id===f.id);
    ctx.save();ctx.strokeStyle=skill.ink;ctx.shadowColor=skill.ink;ctx.shadowBlur=14;
    ctx.beginPath();
    if(f.id==='orbital'){
      const t=f.target, edge=t.x<e.width/2?-30:e.width+30;
      ctx.globalAlpha=age<.35?.28:Math.max(0,1-(age-.35)/.3);ctx.lineWidth=age<.35?2:8;
      ctx.moveTo(edge,-24);ctx.lineTo(t.x,t.y);
    }else{
      const shock=f.id==='shockwave',radius=shock?48+Math.hypot(e.width,e.height)*age:92+8*Math.sin(age*3);
      ctx.globalAlpha=shock?Math.max(0,.85-age/.65):.36;ctx.lineWidth=shock?5:2;
      ctx.arc(e.player.x,e.player.y,radius,0,2*Math.PI);
    }
    ctx.stroke();ctx.restore();
  }
}
