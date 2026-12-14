import {campaignStageDifficulty} from './balance.js';
import {rewardCampaignDungeon} from './betaDungeonV97.js';
import {FOLLOWERS,FUSIONS,normalizeGrowth,applyBattleProgress,collectTime,dungeonInfo,RELIC_LAB,normalizeRelicLab} from './growthV31.js';
import {skillResearchLevels} from './battleSkillsV88.js';
import {getBattleSkillLoadout} from './skillLoadoutV109.js';
import { LAB_RESEARCH_MAX_LEVEL, migrateLabSpeedState, normalizeUpgradeCapResearch } from './upgradeCapV61.js';
// Persistent progression, stage difficulty, and attack module definitions.
export const STAGE_COUNT=500,SLOT_COUNT=6,TEST_ALL_STAGES=false;
export const STATS=[['damage','공격력'],['attackSpeed','공격속도'],['critDamage','치명타 피해'],['crit','치명타 확률'],['maxHp','최대 체력'],['regen','체력 회복'],['goldRate','골드 생산'],['goldGain','골드 획득']];
export const STAT_RESEARCH={damage:[100,.01],attackSpeed:[100,.01],critDamage:[100,.01],crit:[50,.004],maxHp:[100,.02],regen:[100,.01],goldRate:[100,.02],goldGain:[50,.02]};
export const MODULES=FOLLOWERS;
export const MODULE_BY_ID=Object.fromEntries(MODULES.map(m=>[m.id,m]));
export const GRADES=['일반','고급','희귀','영웅','전설','신화'];
export const RESEARCH=[['damage','고밀도 에너지'],['attackSpeed','초전도 장치'],['module','모듈 최적화']];
export const SYNERGIES=FUSIONS.map(v=>[v.a,v.b,v.name]);
const nat=n=>Math.max(0,Math.floor(Number(n)||0)),cap=(n,m)=>Math.min(m,nat(n)),uniq=a=>[...new Set(Array.isArray(a)?a:[])];
export const stageNumber=n=>Math.max(1,cap(n,STAGE_COUNT));
export const stageScale=n=>campaignReferenceScale(stageNumber(n));
// The same curve can benchmark dungeon tiers beyond the playable campaign.
export const campaignReferenceScale=s=>{const early=Math.min(s,50)-1,late=Math.max(0,s-50);return {hp:1.04**early*(1+late/40)**1.6,damage:1.03**early*(1+late/65)**1.25};};
const previousStats = Object.fromEntries(STATS.filter(([k])=>k!=='goldGain').map(([k])=>[k,STAT_RESEARCH[k][0]]));
function legacyLabEffects(profile){
 const legacy=profile.labEffectsV77;
 return {
  stats:Object.fromEntries(Object.entries(previousStats).map(([key,max])=>[key,cap(legacy ? legacy.stats?.[key] : profile.permanent?.[key],max)])),
  storage:cap(legacy ? legacy.storage : profile.storageLevel,20),
 };
}
// Research keeps historical bonuses unless the track has an explicit retune.
const RETUNED_LAB_PER_LEVEL={maxHp:.01,regen:.005,goldRate:.01,goldGain:.01};
export function statResearchBonus(profile,key,level=profile?.permanent?.[key]){
 const row=STAT_RESEARCH[key];if(!row)return 0;
 if(key==='damage'||key==='attackSpeed')return cap(level,row[0])/50;
 if(key==='critDamage')return Math.max(cap(level,LAB_RESEARCH_MAX_LEVEL)*.10,cap(profile?.labEffectsV77?.stats?.[key]??profile?.permanent?.[key],row[0])*row[1]);
 if(Object.hasOwn(RETUNED_LAB_PER_LEVEL,key))return cap(level,row[0])*RETUNED_LAB_PER_LEVEL[key];
 const legacy=key==='goldGain'?0:(profile?.labEffectsV77?.stats?.[key]??(!profile?.labEffectsV77 ? profile?.permanent?.[key] : 0));
 return Math.max(cap(level,row[0])*20/35,cap(legacy,row[0]))*row[1];
}
export function normalizeCampaign(raw={}){
 const p=raw||{},clear=uniq(uniq(p.clear??p.cleared).map(stageNumber)).sort((a,b)=>a-b),slots=Array.from({length:SLOT_COUNT},(_,i)=>cap(p.slots?.[i],100)),gear=Array.from({length:7},(_,i)=>Array.from({length:6},(_,j)=>nat(p.gear?.[p.version!==31&&p.gear?.length===8&&i>=4?i+1:i]?.[j])));
 const labEffectsV77=legacyLabEffects(p);
 const equipped=gear.map(row=>row.findLastIndex(n=>n>0));
 return {...p,version:31,battleSkillLoadout:getBattleSkillLoadout(p),growth:normalizeGrowth(p.growth),labV50:{...migrateLabSpeedState(p.labV50,clear),...skillResearchLevels(p.labV50),upgradeCap:normalizeUpgradeCapResearch(p.labV50?.upgradeCap)},selectedStage:stageNumber(p.selectedStage??(()=>{let n=1;while(n<STAGE_COUNT&&clear.includes(n))n++;return n;})()),...(p.version!==31&&p.gear?.length===8?{legacyPiercingGear:p.gear[4],legacyPiercingLevel:p.permanent?.piercing||0}:{}),...(p.version===1&&!p.legacyV29?{legacyV29:{...p}}:{}),clear,slots,gear,equipped,labEffectsV77,permanent:Object.fromEntries(STATS.map(([k])=>[k,cap(p.permanent?.[k],STAT_RESEARCH[k][0])])),storageLevel:cap(p.storageLevel,LAB_RESEARCH_MAX_LEVEL),currency:p.researchCurrencyMigratedV59?0:nat(p.currency)+nat(p.researchData),tickets:nat(p.tickets),researchData:0,research:Object.fromEntries(RESEARCH.map(([k])=>[k,cap(p.research?.[k],30)])),job:p.job&&RESEARCH.some(([k])=>k===p.job.id)&&Number.isFinite(p.job.end)?p.job:null,modules:uniq(p.modules).filter(id=>MODULE_BY_ID[id]),combos:uniq(p.combos),bestHitDamage:Number.isFinite(p.bestHitDamage)?nat(p.bestHitDamage):0,runs:nat(p.runs),kills:nat(p.kills),bosses:nat(p.bosses),seconds:nat(p.seconds),trials:nat(p.trials),rewarded:uniq(p.rewarded),bests:p.bests||{},day:p.day||'',daily:{...(p.daily||{})},week:p.week||'',weekly:{...(p.weekly||{})}};
}
export function stageLimit(raw){return TEST_ALL_STAGES?STAGE_COUNT:unlockedStage(raw);}
export function unlockedStage(raw){const p=normalizeCampaign(raw);let n=1;while(n<STAGE_COUNT&&p.clear.includes(n))n++;return n;}
export function bonuses(raw){const p=normalizeCampaign(raw),r={};for(const [k] of STATS)r[k]=statResearchBonus(p,k);r.module=0;return r;}
export const upgradePrice=level=>15+15*nat(level);
export const modulePower=(u,p={})=>1;
export const activeCombos=ids=>FUSIONS.filter(m=>ids.includes(m.id)).map(m=>m.name);
export const dayKey=now=>new Date(now+9*3600000).toISOString().slice(0,10),weekKey=now=>String(Math.floor((now+9*3600000+3*86400000)/604800000));
const stageClearModes=['normal','hard','very-hard'];
function recordedClearModes(campaign,stage){
 const recorded=campaign.stageClearModesV192?.[stage];
 // Older saves have one intrinsic difficulty per stage. They already earned
 // that clear; no migration credit or replay award should be generated.
 return Array.isArray(recorded)?recorded.filter(mode=>stageClearModes.includes(mode)):
  campaign.clear.includes(stage)?[campaignStageDifficulty(stage)]:[];
}
export const SLOT_DRAW_CHAPTER_MILESTONE = Object.freeze({stage:100, tickets:1000});
function stageClearDrawRewards(growth,difficulty,bonusSlots=0){
 const room=key=>Math.max(0,Number.MAX_SAFE_INTEGER-nat(growth[key]));
 const follower=Math.min(50,room('followerEggShards'));
 const slot=Math.min((difficulty==='normal'?0:50)+bonusSlots,room('slotShards'));
 return follower||slot?{follower,slot}:null;
}
function addTimedMissions(p,now,update){
 const day=dayKey(now),week=weekKey(now);
 return {...p,day,week,daily:update(p.day===day?p.daily:{}),weekly:update(p.week===week?p.weekly:{})};
}
export function sweepCampaignDungeon(raw,id,runId,now=Date.now()){
 const p=normalizeCampaign(raw),result=rewardCampaignDungeon(p,id,runId,now,true);
 if(!result.awarded)return {...result,campaign:p};
 const next={...p,growth:result.growth,...(result.betaV76?{betaV76:result.betaV76}:{})};
 return {...result,campaign:next.betaV76?next:addTimedMissions(next,now,o=>({...o,dungeons:missionProgressValue(o,'dungeons')+1}))};
}
export function missionProgressValue(period,id){
 return nat(id==='dungeons'?(period?.dungeons??period?.trials):period?.[id]);
}
export function finishCampaign(raw,run,now=Date.now()){
 return finishCampaignWithReceipt(raw,run,now).campaign;
}
export function finishCampaignWithReceipt(raw,run,now=Date.now()){
 const p=normalizeCampaign(raw);
 if(!run?.id||p.rewarded.includes(run.id))return {campaign:p,stageDrawRewards:null};
 // Failed dungeon battles and voluntary exits add time, not clears or loot.
 if(run.missionTimeOnly||(run.trialId&&!run.won)){
  const seconds=cap(run.seconds,900);
  if(!seconds)return {campaign:p,stageDrawRewards:null};
  const campaign=addTimedMissions({...p,seconds:p.seconds+seconds,rewarded:[...p.rewarded,run.id]},now,o=>({...o,seconds:nat(o.seconds)+seconds}));
  return {campaign,stageDrawRewards:null};
 }
 p.growth=applyBattleProgress(p.growth,run.growthRun,now);
 const stage=stageNumber(run.stage),trial=!!run.trialId,won=!!run.won,kills=nat(run.kills),bosses=cap(run.bosses,7),seconds=cap(run.seconds,900),ids=uniq(run.modules).filter(id=>MODULE_BY_ID[id]),combos=Array.isArray(run.combos)?uniq(run.combos).filter(n=>SYNERGIES.some(v=>v[2]===n)):activeCombos(ids),newClear=won&&!trial&&!p.clear.includes(stage)&&stage<=stageLimit(p);
 const clearGold=won&&!trial?(newClear?12:5):0,tickets=0;
 let dungeonAwarded=false;
 if(won&&trial){const d=rewardCampaignDungeon(p,run.trialId,run.id,now);p.growth=d.growth;if(d.awarded){dungeonAwarded=!p.betaV76;p.lastDungeonReward=d.reward;if(d.betaV76)p.betaV76=d.betaV76;}}
 if(!trial)p.growth.coins+=clearGold;
 let stageDrawRewards=null;
 if(won&&!trial&&stage<=stageLimit(p)){
  const difficulty=stageClearModes.includes(run.difficulty)?run.difficulty:campaignStageDifficulty(stage);
  const clearedModes=recordedClearModes(p,stage);
  if(!clearedModes.includes(difficulty)){
   p.stageClearModesV192={...p.stageClearModesV192,[stage]:[...clearedModes,difficulty]};
   const bonusSlots=newClear&&stage===SLOT_DRAW_CHAPTER_MILESTONE.stage?SLOT_DRAW_CHAPTER_MILESTONE.tickets:0;
   stageDrawRewards=stageClearDrawRewards(p.growth,difficulty,bonusSlots);
   if(stageDrawRewards){p.growth.followerEggShards+=stageDrawRewards.follower;p.growth.slotShards+=stageDrawRewards.slot;}
  }
 }
 const day=dayKey(now),week=weekKey(now),d=p.day===day?p.daily:{},w=p.week===week?p.weekly:{},add=o=>({...o,runs:nat(o.runs)+1,kills:nat(o.kills)+kills,clears:nat(o.clears)+(won&&!trial?1:0),trials:nat(o.trials)+(won&&trial?1:0),dungeons:missionProgressValue(o,'dungeons')+Number(dungeonAwarded),bosses:nat(o.bosses)+bosses,seconds:nat(o.seconds)+seconds});
 return {stageDrawRewards,campaign:{...p,selectedStage:trial?p.selectedStage:stageNumber(stage+(won?1:0)),clear:newClear?[...p.clear,stage].sort((a,b)=>a-b):p.clear,tickets:p.tickets+tickets,researchData:0,modules:uniq([...p.modules,...ids]),combos:uniq([...p.combos,...combos]),bestHitDamage:!trial&&!p.betaV76&&Number.isFinite(run.bestHitDamage)?Math.max(p.bestHitDamage,nat(run.bestHitDamage)):p.bestHitDamage,runs:p.runs+1,kills:p.kills+kills,bosses:p.bosses+bosses,seconds:p.seconds+seconds,trials:p.trials+(won&&trial?1:0),rewarded:[...p.rewarded,run.id],bests:won&&!trial?{...p.bests,[stage]:Math.min(p.bests[stage]||Infinity,seconds||1)}:p.bests,day,daily:add(d),week,weekly:add(w)}};
}
export function upgrade(raw,kind,id){const p=normalizeCampaign(raw),level=kind==='slot'?p.slots[id]:p.permanent[id];if(!Number.isInteger(level)||level>=(kind==='slot'?100:STAT_RESEARCH[id]?.[0]||0)||p.currency<upgradePrice(level))return p;p.currency-=upgradePrice(level);if(kind==='slot')p.slots[id]++;else p.permanent[id]++;return p;}
export function drawGear(raw,random=Math.random){const p=normalizeCampaign(raw);if(p.tickets<1)return p;const i=Math.min(6,Math.floor(random()*7)),r=random(),g=r<.72?0:r<.92?1:r<.985?2:r<.998?3:4;p.tickets--;p.gear[i][g]++;return {...normalizeCampaign(p),lastDraw:[i,g]};}
export function mergeGear(raw,i,g){const p=normalizeCampaign(raw);if(!p.gear[i]||g<0||g>=5||p.gear[i][g]<3)return p;p.gear[i][g]-=3;p.gear[i][g+1]++;return normalizeCampaign(p);}
export function settleResearch(raw,now=Date.now()){const p=normalizeCampaign(raw);if(p.job&&now>=p.job.end){p.research[p.job.id]=Math.min(30,p.research[p.job.id]+1);p.job=null;}return p;}
export function beginResearch(raw,id,now=Date.now()){const p=settleResearch(raw,now),n=p.research[id];if(p.job||!Number.isInteger(n)||n>=30)return p;p.job={id,end:now+(10+5*n)*60000};return p;}
const dailyMissions=[['kills',300,1000],['bosses',20,5,'follower'],['seconds',600,1000],['dungeons',8,5,'slot']];
const weeklyTargets={kills:1500,bosses:20,seconds:3600,dungeons:50};
export const MISSION_GOALS={daily:dailyMissions,weekly:dailyMissions.map(([id,,reward,kind])=>[id,weeklyTargets[id],reward*5,...(kind?[kind]:[])])};
export const MISSION_COMPLETION_BONUS={daily:['allComplete',4,10,'slot'],weekly:['allComplete',4,50,'slot']};
export function completedMissionCount(p,period){
 return (MISSION_GOALS[period]??[]).filter(([id,target])=>missionProgressValue(p[period],id)>=target).length;
}
export function missionRewardAvailable(p,period,[id,target],now){
 const current=period==='daily'?p.day===dayKey(now):period==='weekly'&&p.week===weekKey(now);
 if(!current||p[period]?.['claimed_'+id])return false;
 return (id==='allComplete'?completedMissionCount(p,period):missionProgressValue(p[period],id))>=target;
}
const periodRewards=(period)=>[...(MISSION_GOALS[period]??[]),...(MISSION_COMPLETION_BONUS[period]?[MISSION_COMPLETION_BONUS[period]]:[])];
export function availableMissionRewards(p,now=Date.now()){
 return Object.keys(MISSION_GOALS).flatMap(period=>periodRewards(period).filter(goal=>missionRewardAvailable(p,period,goal,now)));
}
export function claimMission(raw,period,id,now=Date.now()){
 const p=normalizeCampaign(raw),o=p[period],g=periodRewards(period).find(v=>v[0]===id);
 if(!g||!missionRewardAvailable(p,period,g,now))return p;
 const key={follower:'followerEggShards',slot:'slotShards'}[g[3]]??'coins';
 p.growth[key]=Math.min(Number.MAX_SAFE_INTEGER,nat(p.growth[key])+g[2]);
 o['claimed_'+id]=true;
 return p;
}

export function upgradeRelicLab(raw,id){const p=normalizeCampaign(raw),row=RELIC_LAB.find(v=>v[0]===id);if(!row)return p;const l=normalizeRelicLab(p.growth.relicLab),lv=l[id];if(lv>=row[2]||p.currency<upgradePrice(lv))return p;p.currency-=upgradePrice(lv);l[id]++;p.growth.relicLab=l;return p;}
export function claimAllMissions(raw,now=Date.now()){let p=normalizeCampaign(raw);for(const period of Object.keys(MISSION_GOALS))for(const [id] of periodRewards(period))p=claimMission(p,period,id,now);return p;}
