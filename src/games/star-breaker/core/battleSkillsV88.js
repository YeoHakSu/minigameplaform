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
const ORBITAL_TRAVEL=.72, ORBITAL_RADIUS=7, ORBITAL_PADDING=32;
export const orbitalLaunchSeconds=count=>.5+count/100;
const ORBITAL_MAX_SPREAD=orbitalLaunchSeconds(340);
const clamp01=value=>Math.max(0,Math.min(1,value));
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
function orbitalPoint(e,strike,progress){
  const radius=strike.radius*(1-progress);
  return {x:e.player.x+strike.dx*radius,y:e.player.y+strike.dy*radius};
}
function contactFraction(from,to,target){
  const dx=to.x-from.x,dy=to.y-from.y,ox=from.x-target.x,oy=from.y-target.y;
  const radius=ORBITAL_RADIUS+(target.radius||0),c=ox*ox+oy*oy-radius*radius;
  if(c<=0)return 0;
  const a=dx*dx+dy*dy,b=ox*dx+oy*dy,disc=b*b-a*c;
  if(a<=0||disc<0||b>=0)return Infinity;
  const t=(-b-Math.sqrt(disc))/a;
  return t>=0&&t<=1?t:Infinity;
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
    const count=effects.projectiles,launchSeconds=orbitalLaunchSeconds(count);
    const pellets=Array.from({length:count},(_,i)=>{
      const angle=Math.random()*2*Math.PI,dx=Math.cos(angle),dy=Math.sin(angle);
      return {dx,dy,radius:outsideRadius(e,dx,dy),delay:i*launchSeconds/count,progress:0};
    });
    e.skills.pending={startedAt:time,damage:e.coreCombatStats.damage,pellets};
  }
  e.skills.readyAt[id]=time+skill.cooldown;
  return true;
}
export function tickBattleSkills(e){
  const time=e.state.elapsedTime;
  e.skills.visuals=e.skills.visuals.filter(f=>time-f.time<(f.duration??.65));
  const strike=e.skills.pending;
  if(!strike)return;
  const enemies=e.enemies.filter(orbitalTarget);
  const remaining=[];
  for(const pellet of strike.pellets){
    if(e.state.gameOver)break;
    const progress=clamp01((time-strike.startedAt-pellet.delay)/ORBITAL_TRAVEL);
    if(progress<=pellet.progress){remaining.push(pellet);continue;}
    const from=orbitalPoint(e,pellet,pellet.progress),to=orbitalPoint(e,pellet,progress);
    const minX=Math.min(from.x,to.x),maxX=Math.max(from.x,to.x),minY=Math.min(from.y,to.y),maxY=Math.max(from.y,to.y);
    let hit=null,first=Infinity;
    for(const enemy of enemies){
      if(!enemy.alive)continue;
      const r=ORBITAL_RADIUS+(enemy.radius||0);
      if(enemy.x<minX-r||enemy.x>maxX+r||enemy.y<minY-r||enemy.y>maxY+r)continue;
      const contact=contactFraction(from,to,enemy);
      if(contact<first){first=contact;hit=enemy;}
    }
    if(hit){
      if(e.skills.visuals.length<32)e.skills.visuals.push({id:'orbitalImpact',time,duration:.28,x:from.x+(to.x-from.x)*first,y:from.y+(to.y-from.y)*first});
      e.orbitalStrikeDamage(hit,strike.damage);
    }else if(progress<1){pellet.progress=progress;remaining.push(pellet);}
  }
  if(remaining.length)strike.pellets=remaining;
  else e.skills.pending=null;
}
export function saveBattleSkills(state){
  return {readyAt:{...state.readyAt},pending:state.pending?{...state.pending,pellets:state.pending.pellets.map(p=>({...p}))}:null};
}
export function restoreBattleSkills(saved,enemies,now){
  const state=freshBattleSkills();
  for(const {id,cooldown} of BATTLE_SKILLS){
    const ready=saved?.readyAt?.[id];
    if(Number.isFinite(ready)&&ready>now)state.readyAt[id]=Math.min(ready,now+cooldown);
  }
  const p=saved?.pending;
  if(p&&Number.isFinite(p.startedAt)&&p.startedAt<=now&&now-p.startedAt<=ORBITAL_TRAVEL+ORBITAL_MAX_SPREAD&&
    Number.isFinite(p.damage)&&p.damage>0&&Array.isArray(p.pellets)){
    const pellets=p.pellets.slice(0,340).filter(s=>s&&Number.isFinite(s.radius)&&s.radius>0&&
      Number.isFinite(s.delay)&&s.delay>=0&&s.delay<=ORBITAL_MAX_SPREAD&&
      Number.isFinite(s.progress)&&s.progress>=0&&s.progress<1&&Math.abs(Math.hypot(s.dx,s.dy)-1)<1e-6);
    if(pellets.length)state.pending={startedAt:p.startedAt,damage:p.damage,pellets:pellets.map(pellet=>({...pellet}))};
  }
  return state;
}
export function drawBattleSkills(ctx,e){
  const strike=e.skills.pending;
  if(strike){
    ctx.save();ctx.strokeStyle='#8febdb';ctx.lineWidth=2.5;
    ctx.beginPath();
    for(const pellet of strike.pellets){
      if(pellet.progress<=0)continue;
      const head=orbitalPoint(e,pellet,pellet.progress),tail=orbitalPoint(e,pellet,pellet.progress-23/pellet.radius);
      ctx.moveTo(tail.x,tail.y);ctx.lineTo(head.x,head.y);
    }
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
