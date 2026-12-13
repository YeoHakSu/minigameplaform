import {DAILY_REWARD_GOLD_TECH,DAILY_REWARD_FOLLOWER_TECH,DAILY_REWARD_TECHS,DAILY_REWARD_CAP,DAILY_FOLLOWER_REWARD_CAP,dailyRewardCost,dailyRewardLevel,dailyRewardResearchMinutes,recordDailyRewardRate} from './dailyRewardResearch.js';
import {getBattleSkillLoadout,setBattleSkillEquipped} from './skillLoadoutV109.js';
import {FOLLOWER_DRAW_DISCOUNT_TECH,FOLLOWER_DRAW_EXTRA_TECH,SLOT_DRAW_DISCOUNT_TECH,SLOT_DRAW_EXTRA_TECH,DRAW_RESEARCH_TECHS,FOLLOWER_GACHA_RESEARCH_CAP,followerDrawResearchLevel} from './followerDrawResearch.js';
import {coreBaseDamage, coreEvolutionHp} from './balance.js';
import {totalUpgradeLevel, upgradeCooldown} from './betaConfig.js';
import {recordLabCompletion} from './labInboxV112.js';
import { normalizeCampaign, STATS, STAT_RESEARCH } from './campaignV30.js';
import {BATTLE_SKILLS,skillResearchLevels} from './battleSkillsV88.js';
import { RELIC_LAB, EQUIPMENT_BATCH_RESEARCH_MAX, EQUIPMENT_COOLDOWN_RESEARCH_MAX, EQUIPMENT_CAPACITY_RESEARCH_MAX, EQUIPMENT_QUALITY_RESEARCH_MAX, EQUIPMENT_SALE_RESEARCH_MAX, normalizeRelicLab, researchBaseDiscountMs } from './growthV31.js';
import { productionInfo } from './economyV36.js';
import { LAB_ATTACK_RESEARCH_MAX, normalizeLabAttackResearch, BATTLE_UPGRADE_BASE_CAP, LAB_UPGRADE_CAP_MAX_LEVEL, LAB_RESEARCH_MAX_LEVEL, LAB_BATTLE_SPEED_MAX, LAB_TIME_MAX_LEVEL, labSpeedResearchLevel, speedTierForResearch, migrateLabSpeedState, legacySpeedRemainingFraction, normalizeUpgradeCapResearch } from './upgradeCapV61.js';

import { BETA_TOOLS_ENABLED } from './betaToolsV76.js';
import { instantResearchCrystalCost, starCrystalBalance, debitStarCrystals } from './premiumV76.js';

const SECOND = 1000;
const MINUTE = 60;
const HOUR = 60 * MINUTE;
// Base times before the support research discount.
const speedSeconds = [48, 84, 120].map(hours => hours * HOUR);
const secondsPerLevelByCap = Object.freeze({10:432*MINUTE, 15:4*HOUR, 20:6*HOUR});
const defaultResearchMinutes = Object.freeze([
  1,3,5,10,15,20,28,37,48,60,75,95,120,150,180,
  220,270,330,400,480,600,780,990,1230,1500,1800,2100,2400,2670,2880
]);
const defaultResearchSeconds = level => MINUTE*(defaultResearchMinutes[level-1]??(2880+144*(level-30)));
const attackResearchIds=['pierceChance','outerIntercept'];
const isAttackResearch = id => attackResearchIds.includes(id);
const isSkillResearch = id => id.startsWith('skill:');
const storesLevelInLab = id => id.startsWith('boost:') || DAILY_REWARD_TECHS.includes(id) || id === 'time' || id === 'startGold' || id === 'upgradeCap' || DRAW_RESEARCH_TECHS.includes(id) || isAttackResearch(id) || isSkillResearch(id);
const maxDurationMs = 10 * 24 * HOUR * SECOND;
const integer = (value, max) => Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(value))) : 0;
export const LAB_DISCOUNT_STEP = 1;
export const LAB_START_GOLD_CAP = 50;
export const LAB_BATTLE_START_STAT_KEYS = Object.freeze(['damage','attackSpeed','critDamage','crit','maxHp','regen','goldRate']);
const labStatCap = () => 50;
export const RESEARCH_CRIT_CHANCE_STEP=.004,BATTLE_CRIT_DAMAGE_STEP=.05;
const FIELD_CRIT_CHANCE_STEP=.01;
export function battleCritChanceFromLevels(level,startingLevel){
 const total=Math.max(0,Number(level)||0);
 const starting=Math.max(0,Math.min(total,Number(startingLevel)||0));
 return starting*RESEARCH_CRIT_CHANCE_STEP+(total-starting)*FIELD_CRIT_CHANCE_STEP;
}
export const LAB_COMBAT_BOOST_IDS=Object.freeze(LAB_BATTLE_START_STAT_KEYS.map(key=>'boost:'+key));
export function labCombatBoostValue(key,level){
 const lv=integer(level,50);
 if(key==='crit')return RESEARCH_CRIT_CHANCE_STEP*lv;
 if(key==='critDamage')return BATTLE_CRIT_DAMAGE_STEP*lv;
 return (100+lv)/100;
}
export const labCombatBoosts=campaign=>Object.fromEntries(LAB_BATTLE_START_STAT_KEYS.map(key=>[key,labCombatBoostValue(key,labTechLevel(campaign,'boost:'+key))]));
export function labStartingGoldAt(level) {
  const lv=integer(level,LAB_START_GOLD_CAP);
  return [25,50,75,100,125].reduce((gold,step,index)=>gold+Math.min(10,Math.max(0,lv-10*index))*step,0);
}
export const OUTER_SLOT_RESEARCH='outerSlotUnlock';
const outerSlotTech = Object.freeze({id:OUTER_SLOT_RESEARCH,name:'2번 영역 해금',cap:1});
export const LAB_TECHS = [
  { id: 'upgradeCap', name: '전투 강화 레벨 상한', cap: LAB_UPGRADE_CAP_MAX_LEVEL },
  { id: DAILY_REWARD_GOLD_TECH, name: '일일 보상 골드 증가', cap: DAILY_REWARD_CAP },
  { id: DAILY_REWARD_FOLLOWER_TECH, name: '일일 보상 부하 뽑기권 증가', cap: DAILY_FOLLOWER_REWARD_CAP },
  { id: 'storage', name: '보상 저장 시간', cap: LAB_RESEARCH_MAX_LEVEL },
  ...STATS.map(([key, name]) => ({ id: 'stat:' + key, key, name, cap: labStatCap(key), legacyCap: STAT_RESEARCH[key][0] })),
  ...STATS.filter(([key])=>LAB_BATTLE_START_STAT_KEYS.includes(key)).map(([key,name])=>({id:'boost:'+key,key,name,cap:50})),
  { id: 'startGold', name: '전투 시작 골드', cap: LAB_START_GOLD_CAP },
  { id: 'battleSpeed', name: '전투 배속 해금', cap: LAB_BATTLE_SPEED_MAX },
  { id: 'pierceChance', name: '1회 관통 확률', cap: LAB_ATTACK_RESEARCH_MAX },
  { id: 'outerIntercept', name: '외곽 요격 강화', cap: LAB_ATTACK_RESEARCH_MAX },
  ...BATTLE_SKILLS.map(skill=>({id:skill.tech,name:skill.name,cap:skill.cap,...(skill.id==='repair'?{legacyCap:31}:{})})),
  ...RELIC_LAB.filter(([key]) => key !== 'duration').map(([key, name, legacyCap]) => ({ id: 'relic:' + key, key, name, cap: key==='batch'?EQUIPMENT_BATCH_RESEARCH_MAX:key==='capacity'?EQUIPMENT_CAPACITY_RESEARCH_MAX:key==='quality'?EQUIPMENT_QUALITY_RESEARCH_MAX:key==='sale'?EQUIPMENT_SALE_RESEARCH_MAX:LAB_RESEARCH_MAX_LEVEL, legacyCap })),
  { id: 'relic:drawCooldown', key: 'drawCooldown', name: '장비 뽑기 시간 단축', cap: EQUIPMENT_COOLDOWN_RESEARCH_MAX, legacyCap: 20 },
  { id: FOLLOWER_DRAW_DISCOUNT_TECH, name: '부하 뽑기 할인', cap: FOLLOWER_GACHA_RESEARCH_CAP },
  { id: FOLLOWER_DRAW_EXTRA_TECH, name: '부하 추가 뽑기 확률', cap: FOLLOWER_GACHA_RESEARCH_CAP },
  { id: SLOT_DRAW_DISCOUNT_TECH, name: '부하 슬롯 뽑기 할인', cap: FOLLOWER_GACHA_RESEARCH_CAP },
  { id: SLOT_DRAW_EXTRA_TECH, name: '부하 슬롯 추가 뽑기 확률', cap: FOLLOWER_GACHA_RESEARCH_CAP },
  { id: 'time', name: '연구 시간 단축', cap: LAB_TIME_MAX_LEVEL }
];
const byId = Object.fromEntries([...LAB_TECHS,outerSlotTech].map(tech => [tech.id, tech]));
export const getLabTech = id => Object.hasOwn(byId, id) ? byId[id] : null;

// Render only these explicit edges. A visual neighbor is not a prerequisite.
const tree = (id, rows, paths) => Object.freeze({
  id, rows:Object.freeze(rows.map(row=>Object.freeze(row))),
  paths:Object.freeze(paths.map(path=>Object.freeze(path)))
});
export const FIRST_SKILL_RESEARCH='skill:orbital';
const linearTree = (id, sequence) => tree(id,sequence.map(tech=>[tech]),[sequence]);
export const LAB_TREE = Object.freeze([
  tree('combat', [
    ['startGold'], ['stat:maxHp'], ['stat:damage'], ['stat:attackSpeed'],
    ['stat:crit','pierceChance'], ['stat:critDamage','outerIntercept'],
    ['stat:regen'], ['stat:goldRate'], ['stat:goldGain'], ['battleSpeed'],
  ], [
    ['stat:maxHp','stat:damage'],
    ['startGold','stat:damage','stat:attackSpeed','stat:crit','stat:critDamage','stat:regen','stat:goldRate','stat:goldGain','battleSpeed'],
    ['stat:attackSpeed','pierceChance','outerIntercept','stat:regen'],
  ]),
  linearTree('equipment', ['relic:batch','relic:drawCooldown','relic:capacity','relic:sale','relic:quality','relic:extra']),
  linearTree('skills', [FIRST_SKILL_RESEARCH,...BATTLE_SKILLS.map(skill=>skill.tech).filter(id=>id!==FIRST_SKILL_RESEARCH)]),
  linearTree('followers', DRAW_RESEARCH_TECHS),
  tree('lab', [['time'],['upgradeCap'],['storage'],[DAILY_REWARD_GOLD_TECH],[DAILY_REWARD_FOLLOWER_TECH]], [['time','upgradeCap','storage']]),
  tree('combatBoosts', LAB_COMBAT_BOOST_IDS.map(id=>[id]), [])
]);
// Each displayed row is gated by Lv.1 completion of the preceding row.
const oldBattle=LAB_TREE[0].rows;
const startingRows=oldBattle.map(row=>row.filter(id=>id.startsWith('stat:')&&LAB_BATTLE_START_STAT_KEYS.includes(id.slice(5)))).filter(row=>row.length);
const combatRows=oldBattle.map(row=>row.map(id=>id.startsWith('stat:')&&LAB_BATTLE_START_STAT_KEYS.includes(id.slice(5))?'boost:'+id.slice(5):id));
export const LAB_DISPLAY_TREES=Object.freeze([
 tree('combat',combatRows,[]),tree('starting',startingRows,[]),
 ...LAB_TREE.filter(tab=>tab.id!=='combat'&&tab.id!=='combatBoosts')
   .map(tab=>tab.id==='followers'?tree(tab.id,[...tab.rows,[OUTER_SLOT_RESEARCH]],[]):tab)
]);
const graph = new Map();
for(const {rows} of LAB_DISPLAY_TREES)for(let i=1;i<rows.length;i++){
 for(const id of rows[i])graph.set(id,rows[i-1]);
}
const noPrerequisites = Object.freeze([]);
export const labPrerequisites = id => graph.get(id)??noPrerequisites;
// UI connectors are direct edges; access is the entire path. An old save may
// own a descendant without all of the ancestors introduced later.
const ancestors = new Map([...LAB_TECHS,outerSlotTech].map(({id})=>{
  const visited=new Set([id]),ordered=[];
  const visit=node=>{
    for(const parent of labPrerequisites(node)){
      if(visited.has(parent))continue;
      visited.add(parent);
      visit(parent);
      ordered.push(parent);
    }
  };
  visit(id);
  return [id,Object.freeze(ordered)];
}));
export const labAncestorPrerequisites = id => ancestors.get(id)??noPrerequisites;
export function labMissingPrerequisites(campaign,id){
  // Do not revalidate persisted jobs through this gate. Only new orders go
  // through labQuote; settlement keeps earlier earned levels and deadlines.
  return labAncestorPrerequisites(id).filter(parent=>labTechLevel(campaign,parent)<1);
}
// A running first level can unlock reservation of the next row, never an
// immediate start or access through a skipped ancestor.
export function labOrderMissingPrerequisites(campaign,id){
 const missing=labMissingPrerequisites(campaign,id),active=readLabSchedule(campaign).active;
 return active?.level===1&&labPrerequisites(id).includes(active.id)
  ?missing.filter(parent=>parent!==active.id):missing;
}
export function labTechCanOrder(campaign,id){
 return Boolean(getLabTech(id))&&(id!==OUTER_SLOT_RESEARCH||Boolean(campaign?.growth?.outerResearchRequired))&&!labOrderMissingPrerequisites(campaign,id).length;
}
export const labTechUnlocked = (campaign,id) => Boolean(getLabTech(id))&&(id!==OUTER_SLOT_RESEARCH||Boolean(campaign?.growth?.outerResearchRequired))&&!labMissingPrerequisites(campaign,id).length;


function validJob(raw, withTime) {
  const tech = getLabTech(raw?.id);
  if (!tech || !Number.isInteger(raw.level) || raw.level < 1 || raw.level > Math.max(tech.cap,tech.legacyCap||0) ||
      !Number.isSafeInteger(raw.paid) || raw.paid < 0 ||
      !Number.isSafeInteger(raw.durationMs) || raw.durationMs < SECOND || raw.durationMs > maxDurationMs) return null;
  const { id, level, paid, durationMs } = raw;
  const grant = id==='battleSpeed' && Number.isInteger(raw.legacySpeedStep) && raw.legacySpeedStep>=1 && raw.legacySpeedStep<=20 ? {legacySpeedStep:raw.legacySpeedStep} : (raw.effectsV76===true?{effectsV76:true}:{});
  if (!withTime) return { id, level, paid, durationMs, ...grant,
    ...(labPrerequisites(id).includes(raw.requiresCompletionOf)?{requiresCompletionOf:raw.requiresCompletionOf}:{}) };
  if (!Number.isSafeInteger(raw.endsAt) || raw.endsAt < 0) return null;
  return { id, level, paid, durationMs, endsAt: raw.endsAt, ...grant };
}
export function readLabSchedule(campaign) {
  const raw = migrateLabSpeedState(campaign?.labV50, campaign?.clear);
  const active = validJob(raw.active, true);
  const queued = validJob(raw.queued, false);
  return {
    ...Object.fromEntries(DAILY_REWARD_TECHS.map(id=>[id,dailyRewardLevel(raw?.[id],id)])),
    time: integer(raw?.time, LAB_TIME_MAX_LEVEL),
    startGold: integer(raw?.startGold, LAB_START_GOLD_CAP),
    battleSpeed: raw.battleSpeed,
    legacyStageSpeedMask: raw.legacyStageSpeedMask,
    speedModelV74: true,
    speedResearchV77: true,
    speedResearchV109: true,
    legacySpeedResearch: raw.legacySpeedResearch,
    speedResearch: raw.speedResearch,
    upgradeCap: normalizeUpgradeCapResearch(raw?.upgradeCap),
    ...normalizeLabAttackResearch(raw),
    ...skillResearchLevels(raw),
    ...Object.fromEntries(LAB_COMBAT_BOOST_IDS.map(id=>[id,integer(raw?.[id],50)])),
    ...Object.fromEntries(DRAW_RESEARCH_TECHS.map(id=>[id,followerDrawResearchLevel(raw?.[id])])),
    active,
    queued: active && queued && (
      queued.level === (queued.id === active.id
        ? active.level : labTechLevel(campaign, queued.id)) + 1
      || (active.id==='battleSpeed' && queued.id==='battleSpeed' && active.legacySpeedStep && queued.legacySpeedStep>active.legacySpeedStep)
    ) ? queued : null
  };
}
export function labTechLevel(campaign, id) {
  const tech = getLabTech(id);
  if (!tech) return 0;
  if (id === OUTER_SLOT_RESEARCH) return Number(Boolean(campaign?.growth?.slotOuterUnlocked));
  if (id === 'upgradeCap') return normalizeUpgradeCapResearch(campaign?.labV50?.upgradeCap);
  if (id === 'battleSpeed') return labSpeedResearchLevel(campaign?.labV50);
  if (storesLevelInLab(id)) return integer(campaign?.labV50?.[id], tech.cap);
  if (id === 'storage') return integer(campaign?.storageLevel, tech.cap);
  return integer(id.startsWith('stat:') ? campaign?.permanent?.[tech.key] : campaign?.growth?.relicLab?.[tech.key], Math.max(tech.cap,tech.legacyCap||0));
}
export const labBattleStartingLevels = campaign => Object.fromEntries(
  LAB_BATTLE_START_STAT_KEYS.map(key=>[key,Math.min(labStatCap(key),labTechLevel(campaign,'stat:'+key))])
);
// A fresh battle with the researched starting levels and no gear, followers,
// or temporary effects. HP includes the starting core evolution, if any.
export function labBattleStartingStat(campaign, key, targetLevel) {
  if (!LAB_BATTLE_START_STAT_KEYS.includes(key)) return null;
  const level = integer(targetLevel,labStatCap(key));
  switch (key) {
    case 'damage': return coreBaseDamage(level);
    case 'attackSpeed': return 1/upgradeCooldown(level);
    case 'crit': return Math.min(1,level*RESEARCH_CRIT_CHANCE_STEP);
    case 'critDamage': return 1+level*BATTLE_CRIT_DAMAGE_STEP;
    case 'regen': return level*.3;
    case 'goldRate': return level/10;
    case 'maxHp': {
      const levels = {...labBattleStartingLevels(campaign), maxHp:level};
      return 100+20*level+coreEvolutionHp(Math.floor(totalUpgradeLevel(levels)/100));
    }
  }
}
export const labBattleUpgradeCap = campaign => BATTLE_UPGRADE_BASE_CAP + labTechLevel(campaign, 'upgradeCap');
export const labStartingGold = campaign => labStartingGoldAt(labTechLevel(campaign, 'startGold'));
export const labAttackResearch = campaign => ({
  pierceChance: labTechLevel(campaign, 'pierceChance') / 100,
  outerIntercept: labTechLevel(campaign, 'outerIntercept') / 100
});

export function labDuration(id, nextLevel, timeLevel=0) {
  const tech=getLabTech(id);
  if (!tech || !Number.isInteger(nextLevel) || nextLevel<1 || nextLevel>tech.cap) return 0;
  const seconds = id===DAILY_REWARD_GOLD_TECH ? dailyRewardResearchMinutes(nextLevel)*MINUTE : id===OUTER_SLOT_RESEARCH ? 6*HOUR : id==='battleSpeed' ? speedSeconds[nextLevel-1] : Object.hasOwn(secondsPerLevelByCap,tech.cap)
    ? secondsPerLevelByCap[tech.cap]*nextLevel : defaultResearchSeconds(nextLevel);
  const factor = 100 - LAB_DISCOUNT_STEP * integer(timeLevel, LAB_TIME_MAX_LEVEL);
  return Math.ceil(seconds*SECOND*factor/100);
}
function quote(id, currentLevel, timeLevel, lab) {
  return {
    id, level: currentLevel + 1,
    paid: DAILY_REWARD_TECHS.includes(id)?dailyRewardCost(currentLevel+1):0,
    durationMs: Math.max(SECOND,Math.ceil(labDuration(id,currentLevel+1,timeLevel)*(id==='battleSpeed'?legacySpeedRemainingFraction(lab,currentLevel+1):1)))
  };
}
// Preview uses precisely the same duration curve as the next order and works while another item is active.
export function labPreview(campaign, id) {
  const tech = getLabTech(id);
  if (!tech) return null;
  const { active, queued, time } = readLabSchedule(campaign);
  if (queued?.id === id) return queued;
  const running = active?.id === id;
  if(id==='battleSpeed'&&running&&active.legacySpeedStep)return null;
  const level = Math.max(labTechLevel(campaign, id), running ? active.level : 0);
  // The timer reduction is already earned when a reserved job starts.
  const nextTimeLevel = active?.id === 'time' && active.level === time + 1 ? active.level : time;
  return level < tech.cap ? quote(id, level, nextTimeLevel, campaign?.labV50) : null;
}

export function labQuote(campaign, id) {
  if (readLabSchedule(campaign).queued || !labTechCanOrder(campaign,id)) return null;
  let preview=labPreview(campaign,id);
  if(preview?.paid>(campaign.growth?.coins??0))preview=null;
  return preview;
}

function complete(campaign, job) {
  const tech = getLabTech(job.id);
  const level = labTechLevel(campaign, tech.id);
  // Never double-apply or skip levels if the persisted profile already includes a completion.
  if (job.id === 'battleSpeed' && job.legacySpeedStep) {
    const lab=campaign.labV50;
    const advanced = job.legacySpeedStep > lab.legacySpeedResearch;
    lab.legacySpeedResearch=Math.max(lab.legacySpeedResearch,job.legacySpeedStep);
    const tier=[10,15,20].filter(step=>lab.legacySpeedResearch>=step).length;
    lab.speedResearch=Math.max(lab.speedResearch,tier);
    lab.battleSpeed=Math.max(lab.battleSpeed,tier);
    if (advanced) recordLabCompletion(campaign);
    return;
  }
  if (job.level !== level + 1) return;
  if (job.id === 'battleSpeed') {
    const lab=campaign.labV50;
    lab.speedResearch=job.level;
    lab.battleSpeed=Math.max(lab.battleSpeed,speedTierForResearch(job.level));
  } else if (job.id === OUTER_SLOT_RESEARCH) {
    campaign.growth.slotOuterUnlocked=true;
  } else if (DAILY_REWARD_TECHS.includes(job.id)) {
    campaign.dailyRewardRatesV190=recordDailyRewardRate(campaign.dailyRewardRatesV190,job.id,job.endsAt,job.level);
    campaign.labV50[job.id]=job.level;
  } else if (storesLevelInLab(job.id)) {
    campaign.labV50[job.id] = job.level;
  } else if (job.id === 'storage') {
    const { marks } = productionInfo(campaign, job.endsAt);
    // An interaction after this deadline may already have advanced a production
    // clock. Preserve it rather than making the same production claimable twice.
    campaign.production = Object.fromEntries(Object.entries(marks).map(([key, mark]) => [
      key, Math.max(mark, campaign.production?.[key] ?? 0)
    ]));
    campaign.storageLevel = job.level;
    if (job.effectsV76) campaign.labEffectsV77.storage=Math.max(campaign.labEffectsV77.storage,Math.min(20,job.level));
  } else if (job.id.startsWith('stat:')) {
    campaign.permanent[tech.key] = job.level;
    if (job.effectsV76 && tech.key!=='goldGain') campaign.labEffectsV77.stats[tech.key]=job.level;
  } else {
    campaign.growth.relicLab[tech.key] = job.level;
    if (job.effectsV76 && Object.hasOwn(campaign.growth.relicLab.earnedV76||{},tech.key)) campaign.growth.relicLab.earnedV76[tech.key]=job.level;
  }
  recordLabCompletion(campaign);
}
// Flat Research Base reduction is permanent and applies once per job,
// after the percent is already built into the quoted duration.
export const labEffectiveDuration=(campaign,job)=>Math.max(SECOND,job.durationMs-researchBaseDiscountMs(campaign));
const startLabJob=(campaign,job,now)=>({...job,endsAt:now+labEffectiveDuration(campaign,job)});
export function applyNewResearchBaseDiscount(previous,raw,now=Date.now()){
 const extra=researchBaseDiscountMs(raw)-researchBaseDiscountMs(previous);
 const settled=settleLabResearch(raw,now);
 if(extra<=0||settled!==raw)return settled;
 const schedule=readLabSchedule(settled),job=schedule.active;
 if(!job)return settled;
 // Do not advance a guided tutorial job that needs its explicit finish tap.
 if((settled.firstSkillResearchGuide==='running'&&job.id===FIRST_SKILL_RESEARCH&&job.endsAt===settled.firstSkillTrainingEndsAt)||
   (job.id==='startGold'&&job.level===1&&job.endsAt===settled.firstResearchTrainingEndsAt))return settled;
 const endsAt=Math.min(job.endsAt,Math.max(now+SECOND,job.endsAt-extra));
 if(endsAt===job.endsAt)return settled;
 return {...settled,labV50:{...schedule,active:{...job,endsAt}}};
}
export function settleLabResearch(raw, now = Date.now()) {
  const schedule = readLabSchedule(raw);
  if (!schedule.active || now < schedule.active.endsAt) return raw;
  const campaign = normalizeCampaign(raw);
  campaign.labV50 = schedule;
  while (schedule.active && now >= schedule.active.endsAt) {
    const finished = schedule.active;
    complete(campaign, finished);
    if(campaign.firstSkillResearchGuide==='running'&&finished.id===FIRST_SKILL_RESEARCH&&finished.level===1&&
      finished.endsAt===campaign.firstSkillTrainingEndsAt&&labTechLevel(campaign,finished.id)>=1){
      const skill=FIRST_SKILL_RESEARCH.slice(6);
      const equipped=setBattleSkillEquipped(campaign,skill,true);
      const practicing=getBattleSkillLoadout(equipped).includes(skill);
      Object.assign(campaign,equipped,{firstSkillResearchGuide:'done',firstSkillTrainingEndsAt:null,
        firstSkillBattleGuide:practicing?'pending':null,firstSkillBattlePracticeId:skill,firstSkillResearchExitGuide:practicing});
    }
    // Use the real, persisted deadline so the queued level progresses while offline.
    const next=schedule.queued;
    const canStart=!next?.requiresCompletionOf||labTechUnlocked(campaign,next.id);
    if(next&&!canStart)campaign.growth.coins+=next.paid;
    schedule.active = next&&canStart ? startLabJob(campaign,next,finished.endsAt) : null;
    schedule.queued = null;
  }
  return campaign;
}
// An isolated beta-save shortcut. It never spends balances, benefits or
// unused dungeon credits, and never leaves jobs queued against maxed tracks.
export function maxBetaLabResearch(raw, now=Date.now()) {
  if (!BETA_TOOLS_ENABLED || !raw?.betaV76) return raw;
  const campaign=normalizeCampaign(settleLabResearch(raw,now));
  const schedule=readLabSchedule(campaign);
  campaign.labV50={...schedule,active:null,queued:null};
  campaign.production=productionInfo(campaign,now).marks;
  for(const id of DAILY_REWARD_TECHS)campaign.dailyRewardRatesV190=recordDailyRewardRate(campaign.dailyRewardRatesV190,id,now,DAILY_REWARD_CAP);
  if(campaign.growth.outerResearchRequired)campaign.growth.slotOuterUnlocked=true;
  for (const tech of LAB_TECHS) {
    const {id,key,cap}=tech;
    if (id==='battleSpeed') {
      campaign.labV50.speedResearch=cap;
      campaign.labV50.battleSpeed=speedTierForResearch(cap);
    } else if (storesLevelInLab(id)) {
      campaign.labV50[id]=cap;
    } else if (id==='storage') {
      campaign.storageLevel=cap;
    } else if (id.startsWith('stat:')) {
      campaign.permanent[key]=cap;
    } else {
      campaign.growth.relicLab[key]=Math.max(cap,labTechLevel(campaign,id));
    }
  }
  return campaign;
}
// Reset only the isolated beta save. Do not settle, charge, or refund pending
// jobs: already-applied time credits stay spent and unused credits stay banked.
export function resetBetaLabResearch(raw,now=Date.now()) {
  if (!BETA_TOOLS_ENABLED || !raw?.betaV76) return raw;
  const campaign=normalizeCampaign(raw);
  campaign.labV50={
    time:0,startGold:0,upgradeCap:0,battleSpeed:0,speedResearch:0,
    ...normalizeLabAttackResearch(),
    ...skillResearchLevels(),
    legacyStageSpeedMask:0,speedModelV74:true,speedResearchV77:true,speedResearchV109:true,legacySpeedResearch:0,
    active:null,queued:null
  };
  for (const [key] of STATS) campaign.permanent[key]=0;
  campaign.storageLevel=0;
  for(const id of DAILY_REWARD_TECHS)campaign.dailyRewardRatesV190=recordDailyRewardRate(campaign.dailyRewardRatesV190,id,now,0);
  campaign.labEffectsV77={
    stats:Object.fromEntries(Object.keys(campaign.labEffectsV77.stats).map(key=>[key,0])),
    storage:0
  };
  campaign.growth.relicLab=normalizeRelicLab();
  campaign.research=Object.fromEntries(Object.keys(campaign.research).map(key=>[key,0]));
  campaign.job=null;
  return campaign;
}
// Sandbox-only direct adjustment. An edited track's outdated orders must
// not overwrite the test level, but other jobs retain their timers and order.
export function stepBetaLabResearch(raw,id,delta,now=Date.now()) {
  const tech=getLabTech(id);
  if (!BETA_TOOLS_ENABLED || !raw?.betaV76 || !tech || (delta!==1&&delta!==-1)) return raw;
  const settled=settleLabResearch(raw,now);
  const current=Math.min(tech.cap,labTechLevel(settled,id));
  const next=integer(current+delta,tech.cap);
  if(next===current)return settled;
  const campaign=normalizeCampaign(settled);
  const schedule=readLabSchedule(campaign);
  const {active,queued}=schedule;
  if(active?.id===id){
    schedule.active=queued&&queued.id!==id?{...queued,endsAt:now+queued.durationMs}:null;
    schedule.queued=null;
  }else if(queued?.id===id){
    schedule.queued=null;
  }
  campaign.labV50=schedule;
  if(id===OUTER_SLOT_RESEARCH){
    if(next&&campaign.growth.outerResearchRequired)campaign.growth.slotOuterUnlocked=true;
  }else if(id==='battleSpeed'){
    schedule.speedResearch=next;
    schedule.battleSpeed=speedTierForResearch(next);
    schedule.legacySpeedResearch=[0,10,15,20][next];
    schedule.legacyStageSpeedMask=0;
  }else if(DAILY_REWARD_TECHS.includes(id)){
    campaign.dailyRewardRatesV190=recordDailyRewardRate(campaign.dailyRewardRatesV190,id,now,next);
    schedule[id]=next;
  }else if(storesLevelInLab(id)){
    schedule[id]=next;
  }else if(id==='storage'){
    campaign.production=productionInfo(campaign,now).marks;
    campaign.storageLevel=next;
    campaign.labEffectsV77.storage=0;
  }else if(id.startsWith('stat:')){
    campaign.permanent[tech.key]=next;
    if(Object.hasOwn(campaign.labEffectsV77.stats,tech.key))campaign.labEffectsV77.stats[tech.key]=0;
  }else{
    const lab=campaign.growth.relicLab;
    lab[tech.key]=next;
    if(Object.hasOwn(lab.earnedV76,tech.key))lab.earnedV76[tech.key]=0;
    if(id==='relic:drawCooldown')lab.duration=0;
  }
  return campaign;
}
export function scheduleLabResearch(raw, id, now = Date.now()) {
  const settled = settleLabResearch(raw, now);
  const campaign = normalizeCampaign(settled);
  const ordered = labQuote(campaign, id);
  if (!ordered) return settled;
  campaign.growth.coins -= ordered.paid;
  const schedule = readLabSchedule(campaign);
  if (schedule.active) {
    const projected=labMissingPrerequisites(campaign,id).includes(schedule.active.id);
    schedule.queued=projected?{...ordered,requiresCompletionOf:schedule.active.id}:ordered;
  }
  else schedule.active = startLabJob(campaign,ordered,now);
  campaign.labV50 = schedule;
  return applyDungeonResearchCredit(campaign,now);
}
export function applyDungeonResearchCredit(raw, now=Date.now()) {
  let campaign=settleLabResearch(raw,now);
  if(!campaign?.growth?.dungeonResearchMs||!readLabSchedule(campaign).active) return campaign;
  campaign=normalizeCampaign(campaign);
  while(campaign.growth.dungeonResearchMs>0){
    const schedule=readLabSchedule(campaign),job=schedule.active;
    if(!job)break;
    const spent=Math.min(campaign.growth.dungeonResearchMs,job.endsAt-now);
    campaign.growth.dungeonResearchMs-=spent;
    job.endsAt-=spent;campaign.labV50=schedule;
    if(job.endsAt>now)break;
    campaign=settleLabResearch(campaign,now);
  }
  return campaign;
}
export function cancelQueuedLabResearch(raw, now = Date.now()) {
  const settled = settleLabResearch(raw, now);
  const schedule = readLabSchedule(settled);
  if (!schedule.queued) return settled;
  const campaign = normalizeCampaign(settled);
  // Return gold paid for the queued job, including migrated pre-V59 point payments.
  campaign.growth.coins += schedule.queued.paid;
  campaign.labV50 = { ...schedule, queued: null };
  return campaign;
}
// Bind approval to this specific job. If it finished while the dialog was open,
// keep its earned level and allow any queued job to start as normal.
export const stopsLabReservation=(campaign,job)=>job?.level===1&&labTechLevel(campaign,job.id)===0;
export function stopLabResearch(raw, approval, now = Date.now()) {
  const settled = settleLabResearch(raw, now);
  const schedule = readLabSchedule(settled), job = schedule.active;
  if (!job || !approval || job.id !== approval.id || job.level !== approval.level || job.endsAt !== approval.endsAt) return settled;
  const campaign = normalizeCampaign(settled);
  // Only the stopped order is refunded; a reserved order is already paid for.
  const earned = labTechLevel(settled, job.id);
  const validStep = job.level === earned + 1 || job.legacySpeedStep>schedule.legacySpeedResearch;
  if (validStep) campaign.growth.coins += job.paid;
  let next = schedule.queued;
  if(next&&stopsLabReservation(campaign,job)){
    campaign.growth.coins+=next.paid;
    next=null;
  }
  if (next?.id === job.id && !next.legacySpeedStep && next.level !== earned + 1) {
    // A second order for the same track cannot skip the abandoned level.
    const order = quote(next.id,earned,schedule.time,schedule);
    const paid = Math.min(next.paid,order.paid);
    campaign.growth.coins += next.paid - paid;
    next = {...next,level:order.level,durationMs:order.durationMs,paid};
  } else if (next && job.id === 'time' && validStep && !next.legacySpeedStep) {
    // A stopped time-reduction level was never earned.
    const level = labTechLevel(settled,next.id);
    if (next.durationMs === quote(next.id,level,job.level,schedule).durationMs) {
      next = {...next,durationMs:quote(next.id,level,schedule.time,schedule).durationMs};
    }
  }
  const nextEndsAt = next ? startLabJob(campaign,next,now).endsAt : 0;
  // A same-tick restart must not reuse the approval identity of the old order.
  const sameApproval = next?.id === job.id && next.level === job.level && nextEndsAt === job.endsAt;
  campaign.labV50 = { ...schedule, active: next ? {...next,endsAt:nextEndsAt+Number(sameApproval)} : null, queued: null };
  return applyDungeonResearchCredit(campaign,now);
}

// The job and quoted maximum cost are bound to the
// confirmation; elapsed time can lower the price, never raise it.
export function finishLabWithStarCrystals(raw, approval, now = Date.now()) {
  if (!Number.isSafeInteger(now) || now < 0) return raw;
  const settled = settleLabResearch(raw, now);
  const schedule = readLabSchedule(settled), job = schedule.active;
  if (!job || !approval || job.id !== approval.id || job.level !== approval.level ||
      job.endsAt !== approval.endsAt || (job.level !== labTechLevel(settled, job.id) + 1 && !(job.legacySpeedStep>schedule.legacySpeedResearch))) return settled;
  const cost = instantResearchCrystalCost(job.endsAt - now);
  const balance = starCrystalBalance(settled);
  if (!cost || !Number.isSafeInteger(approval.cost) || cost > approval.cost || cost > balance) return settled;
  const campaign = debitStarCrystals(normalizeCampaign(settled),cost);
  if(!campaign)return settled;
  schedule.active = { ...job, endsAt: now };
  campaign.labV50 = schedule;
  return applyDungeonResearchCredit(campaign, now);
}
