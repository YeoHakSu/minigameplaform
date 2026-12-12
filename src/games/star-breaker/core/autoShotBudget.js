import {bodyInBattleView} from './battleCamera.js';

// Only auto-fired shots enter the budget. Never save target references or
// treat a prediction as an actual hit.
const autoTargets=new WeakMap();
export function rememberAutoShot(shot,target){
 if(target)autoTargets.set(shot,target);
}

// Predict entry into a moving circle using relative velocity. Return null if
// there is no reliable entry before the projectile expires.
function approachTime(shot,enemy,max,radiusScale=1) {
 const x=shot.x-enemy.x,y=shot.y-enemy.y;
 const vx=shot.dx*shot.speed-(Number.isFinite(enemy.motionX)?enemy.motionX:0);
 const vy=shot.dy*shot.speed-(Number.isFinite(enemy.motionY)?enemy.motionY:0);
 const radius=(shot.radius+enemy.radius)*radiusScale;
 const c=x*x+y*y-radius*radius;
 if(c<=0)return 0;
 const a=vx*vx+vy*vy,b=x*vx+y*vy,d=b*b-a*c;
 if(!(a>0)||b>=0||d<0)return null;
 const t=c/(-b+Math.sqrt(d));
 return t<=max?t:null;
}

export function autoTargetsCovered(projectiles,visibleEnemies,view){
 const enemies=new Set(visibleEnemies);
 const damage=new Map(),covered=new Set();
 for(const shot of projectiles){
  const enemy=autoTargets.get(shot);
  if(!enemies.has(enemy)||covered.has(enemy)||enemy.trialArmor>0||shot.destroyed||shot.hitTargets?.size||!(shot.lifetime>0))continue;
  // Fast-changing paths are only counted when a hit is imminent; a healing
  // boss can change its HP before arrival, so keep firing normally.
  if(enemy.isBoss&&enemy.colorId==='green')continue;
  if(shot.homing&&shot.homingTarget!==enemy)continue;
  const curved=shot.homing||enemy.isBoss||enemy.milestoneVariant==='rush';
  const limit=Math.min(shot.lifetime,curved ? .22 : 1.65);
  const arrival=approachTime(shot,enemy,limit,curved ? .72 : .88);
  if(arrival===null)continue;
  if(view&&!enemy.isBoss&&!bodyInBattleView({
    x:enemy.x+(Number.isFinite(enemy.motionX)?enemy.motionX:0)*arrival,
    y:enemy.y+(Number.isFinite(enemy.motionY)?enemy.motionY:0)*arrival,radius:enemy.radius
  },view))continue;
  if(visibleEnemies.some(other=>other!==enemy&&approachTime(shot,other,arrival)!==null))continue;
  // Use damage already rolled on fire. Ignore extra damage that depends on
  // future sectors, bonus hits, temporary weaknesses, or proc chances.
  const guaranteed=shot.sectorPending?Math.min(shot.damage,shot.researchBaseDamage??shot.damage):shot.damage;
  if(!(guaranteed>0))continue;
  const total=(damage.get(enemy)||0)+guaranteed;
  if(total>=enemy.hp)covered.add(enemy);
  else damage.set(enemy,total);
 }
 return covered;
}
