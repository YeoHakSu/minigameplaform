import {AUTO_UPGRADE_PREFERENCE_KEY,readAutoUpgradePreference,writeAutoUpgradePreference} from './autoUpgradePreferenceV69.js';
import {sectorBands,sectorSlots} from './combatModules.js';

export const AI_MODES=['manual','plan','ai'];
export const AI_PROFILES=['balanced','safe','economy','attack','boss'];
export const AI_SETTINGS_KEY='super-rush-v92-upgrade-settings';
const isMember=(options,value,fallback)=>options.includes(value)?value:fallback;
export const nextUpgradeMode=mode=>AI_MODES[(AI_MODES.indexOf(mode)+1)%AI_MODES.length];
export function readUpgradeSettings(storage){
 try{
  const s=storage??globalThis.localStorage;
  const raw=JSON.parse(s?.getItem(AI_SETTINGS_KEY)??'null');
  return {mode:isMember(AI_MODES,raw?.mode,readAutoUpgradePreference(s)?'plan':'manual'),profile:isMember(AI_PROFILES,raw?.profile,'balanced')};
 }catch{return {mode:readAutoUpgradePreference(storage)?'plan':'manual',profile:'balanced'};}
}
export function writeUpgradeSettings(next,storage){
 const settings={mode:isMember(AI_MODES,next?.mode,'manual'),profile:isMember(AI_PROFILES,next?.profile,'balanced')};
 try{
  const s=storage??globalThis.localStorage;
  s?.setItem(AI_SETTINGS_KEY,JSON.stringify(settings));
  writeAutoUpgradePreference(settings.mode==='plan',s);
 }catch{}
 return settings;
}
export const upgradeSettingsStorageEvent=key=>key===null||key===AI_SETTINGS_KEY||key===AUTO_UPGRADE_PREFERENCE_KEY;

export const freshAiUpgradeObservation=()=>({sample:null,seen:new WeakMap(),leaks:[],samples:[],risk:'quiet'});
const rangeOf=(e,dx,dy,bands)=>{
 const angle=Math.atan2(dy,dx);
 const slots=new Set([0,1].flatMap(layer=>sectorSlots(e,angle,layer)));
 const active=e.fleet?.units??[];
 const outer=active.some(u=>u.slot>=3&&slots.has(u.slot));
 const inner=active.some(u=>u.slot<3&&slots.has(u.slot));
 return outer?bands[1].inner:inner?bands[0].inner:bands[0].outer;
};
// Use simulation time, not wall time. Only a live incoming enemy crossing a
// line is logged, and each enemy is counted once in this battle.
export function observeAiUpgradeBattle(e,m,profile){
 const now=e.state.elapsedTime, p=e.player;
 if(m.sample?.time===now)return m.sample;
 if(m.sample&&now-m.sample.time<.22)return m.sample;
 const bands=sectorBands(e);
 let approaching=0,inside=0,bossCount=0,bossDanger=false,bossSlow=false,contact=0;
 const w=e.width,h=e.height, limits=profile==='safe'?{leaks:1,queue:2}:{leaks:2,queue:3};
 for(const enemy of e.enemies){
  if(!enemy.alive||enemy.isComet||enemy.recruitShield>0||enemy.x<0||enemy.y<0||enemy.x>w||enemy.y>h)continue;
  const dx=enemy.x-p.x,dy=enemy.y-p.y,dist=Math.hypot(dx,dy);
  const gap=dist-(p.radius+enemy.radius), line=rangeOf(e,dx,dy,bands);
  const radial=dist>0?-(dx*(enemy.motionX||0)+dy*(enemy.motionY||0))/dist:0;
  const prev=m.seen.get(enemy)??{distance:dist,time:now,hp:enemy.hp,bossSample:now,crossed:false};
  if(enemy.isBoss){
   bossCount++;
   bossDanger ||= gap<=14||(radial>0&&gap/radial<1.3);
   if(now-prev.bossSample>=2.5){
    prev.slow=prev.hp-enemy.hp<enemy.maxHp*.08;
    prev.hp=enemy.hp;prev.bossSample=now;
   }
   bossSlow ||= Boolean(prev.slow);
  }else{
   if(dist<line+14&&gap>0)inside++;
   if(radial>6&&(dist-line)/radial<2.2&&gap>0)approaching++;
   if(!prev.crossed&&dist<=line+6&&prev.distance>line+6&&radial>6){
    m.leaks.push(now);prev.crossed=true;
   }
  }
  if(gap<=10)contact++;
  prev.distance=dist;m.seen.set(enemy,prev);
 }
 m.leaks=m.leaks.filter(t=>t>=now-3.5);
 m.samples=m.samples.filter(s=>s.time>=now-3);
 const hpRatio=p.hp/Math.max(1,p.maxHp);
 const old=m.samples[0];
 const netLoss=old&&now-old.time>=1.2?(old.hpRatio-hpRatio)/(now-old.time):0;
 const queued=approaching>=limits.queue&&inside>=1;
 const queuedTwice=queued&&m.sample?.queued;
 const leakRisk=m.leaks.length>=limits.leaks&&(inside>0||approaching>0||contact>0);
 const critical=(hpRatio<=.42&&(contact>0||netLoss>.035))||(hpRatio<=.67&&netLoss>0&&hpRatio/netLoss<7);
 const risk=critical?'survival':leakRisk||queuedTwice||bossDanger?'pressure':'quiet';
 m.samples.push({time:now,hpRatio});
 m.risk=risk;
 return m.sample={time:now,queued,risk,bossCount,bossSlow,hpRatio,normalKills:Math.max(0,e.state.kills-e.bossKills)};
}

const OFFENSE=['damage','attackSpeed','crit','critDamage'];
const DEFENSE=['maxHp','regen'];
const focusFor={
 balanced:{damage:1.4,attackSpeed:1.34,crit:1.05,critDamage:1,maxHp:1.13,regen:1,goldRate:1.06},
 safe:{damage:1.3,attackSpeed:1.22,crit:1,critDamage:.94,maxHp:1.62,regen:1.48,goldRate:.9},
 economy:{damage:1.25,attackSpeed:1.19,crit:.95,critDamage:.94,maxHp:1.04,regen:.85,goldRate:2.06},
 attack:{damage:1.65,attackSpeed:1.57,crit:1.28,critDamage:1.17,maxHp:.86,regen:.8,goldRate:.81},
 boss:{damage:1.56,attackSpeed:1.28,crit:1.04,critDamage:1.22,maxHp:.89,regen:.82,goldRate:.79},
};
export function decideAiUpgrade({shop,gold,profile='balanced',signal={}}){
 const all=shop.filter(i=>!i.capped&&!i.locked&&Number.isFinite(i.cost)&&i.cost>0);
 const selected=focusFor[isMember(AI_PROFILES,profile,'balanced')];
 const score=i=>{
  let w=selected[i.id]??0;
  if(i.id==='goldRate'&&(signal.bossCount||signal.time>40))w*=profile==='economy'?.46:.57;
  if(i.id==='critDamage'&&!shop.some(a=>a.id==='crit'&&a.level>=2))w*=.68;
  if(i.id==='regen'&&signal.hpRatio>.9)w*=.65;
  return w/((1+i.level*.33)*Math.pow(i.cost,.32));
 };
 const ordered=ids=>all.filter(i=>ids.includes(i.id)).sort((a,b)=>score(b)-score(a));
 const offense=ordered(OFFENSE),defense=ordered(DEFENSE);
 const fire=offense.filter(i=>i.id==='damage'||i.id==='attackSpeed');
 const strongest=fire.length?fire:offense;
 const defenseFirst=defense.find(i=>i.id==='maxHp');
 const buy=(items,reason,reserve=0)=>{
  const item=items.find(i=>i.cost<=gold-reserve);
  return item?{item,reason,reserve}:{item:null,reason:'saving',reserve};
 };
 const opening=shop.filter(i=>i.id==='damage'||i.id==='attackSpeed').reduce((n,i)=>n+i.level,0)<2;
 // Never block emergency purchases with the reserve, or spend an opening
 // attack opportunity on an economy upgrade.
 if(signal.risk==='survival'){
  if(defenseFirst&&defenseFirst.cost<=gold)return buy([defenseFirst],'survival');
  const immediate=buy(strongest,'pressure');
  return immediate.item?immediate:buy(defense,'survival');
 }
 if(signal.risk==='pressure'){
  const attack=buy([...strongest,...offense],'pressure');
  return attack.item?attack:buy(defense,'survival');
 }
 if(opening&&strongest.length)return buy(strongest,'opening');
 if(signal.bossCount&&(profile==='boss'||signal.bossSlow)&&offense.length)return buy(offense,'boss');
 const reserveCandidates=strongest.length?strongest:defense;
 const reserve=signal.normalKills>=3&&reserveCandidates.length?Math.min(...reserveCandidates.map(i=>i.cost)):0;
 const regular=all.sort((a,b)=>score(b)-score(a));
 return buy(regular,profile==='economy'?'economy':'routine',reserve);
}
