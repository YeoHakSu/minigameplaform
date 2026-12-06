import { normalizeCampaign, STATS, STAT_RESEARCH } from './campaignV30.js';
import { RELIC_LAB } from './growthV31.js';
import { productionInfo } from './economyV36.js';
import { BATTLE_UPGRADE_BASE_CAP, LAB_UPGRADE_CAP_MAX_LEVEL, LAB_RESEARCH_MAX_LEVEL, legacyLabSpeedTier, normalizeUpgradeCapResearch } from './upgradeCapV61.js';

const SECOND = 1000;
const integer = (value, max) => Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(value))) : 0;
export const LAB_DISCOUNT_STEP = 3;
export const LAB_START_GOLD_CAP = LAB_RESEARCH_MAX_LEVEL;
export const LAB_START_GOLD_PER_LEVEL = 50;
export const LAB_TECHS = [
  { id: 'upgradeCap', name: '전투 강화 레벨 상한', cap: LAB_UPGRADE_CAP_MAX_LEVEL },
  { id: 'storage', name: '보상 저장 용량', cap: LAB_RESEARCH_MAX_LEVEL },
  ...STATS.map(([key, name]) => ({ id: 'stat:' + key, key, name, cap: LAB_RESEARCH_MAX_LEVEL, legacyCap: STAT_RESEARCH[key][0] })),
  { id: 'startGold', name: '전투 시작 골드', cap: LAB_START_GOLD_CAP },
  { id: 'battleSpeed', name: '전투 배속 해금', cap: LAB_RESEARCH_MAX_LEVEL },
  ...RELIC_LAB.filter(([key]) => key !== 'duration').map(([key, name, legacyCap]) => ({ id: 'relic:' + key, key, name, cap: LAB_RESEARCH_MAX_LEVEL, legacyCap })),
  { id: 'relic:drawCooldown', key: 'drawCooldown', name: '장비 뽑기 시간 단축', cap: LAB_RESEARCH_MAX_LEVEL },
  { id: 'time', name: '연구 시간 단축', cap: LAB_RESEARCH_MAX_LEVEL }
];
const byId = Object.fromEntries(LAB_TECHS.map(tech => [tech.id, tech]));
export const getLabTech = id => Object.hasOwn(byId, id) ? byId[id] : null;

function validJob(raw, withTime) {
  const tech = getLabTech(raw?.id);
  if (!tech || !Number.isInteger(raw.level) || raw.level < 1 || raw.level > Math.max(tech.cap,tech.legacyCap||0) ||
      !Number.isSafeInteger(raw.paid) || raw.paid < 0 ||
      !Number.isSafeInteger(raw.durationMs) || raw.durationMs < SECOND || raw.durationMs > 3600 * SECOND) return null;
  const { id, level, paid, durationMs } = raw;
  if (!withTime) return { id, level, paid, durationMs };
  if (!Number.isSafeInteger(raw.endsAt) || raw.endsAt < 0) return null;
  return { id, level, paid, durationMs, endsAt: raw.endsAt };
}
export function readLabSchedule(campaign) {
  const raw = campaign?.labV50;
  const active = validJob(raw?.active, true);
  const queued = validJob(raw?.queued, false);
  return {
    time: integer(raw?.time, LAB_RESEARCH_MAX_LEVEL),
    startGold: integer(raw?.startGold, LAB_START_GOLD_CAP),
    battleSpeed: integer(raw?.battleSpeed, LAB_RESEARCH_MAX_LEVEL),
    legacySpeedUnlock: legacyLabSpeedTier(raw),
    upgradeCap: normalizeUpgradeCapResearch(raw?.upgradeCap),
    active,
    queued: active && queued && queued.level === (queued.id === active.id
      ? active.level : labTechLevel(campaign, queued.id)) + 1 ? queued : null
  };
}
export function labTechLevel(campaign, id) {
  const tech = getLabTech(id);
  if (!tech) return 0;
  if (id === 'upgradeCap') return normalizeUpgradeCapResearch(campaign?.labV50?.upgradeCap);
  if (id === 'time' || id === 'startGold' || id === 'battleSpeed') return integer(campaign?.labV50?.[id], tech.cap);
  if (id === 'storage') return integer(campaign?.storageLevel, tech.cap);
  return integer(id.startsWith('stat:') ? campaign?.permanent?.[tech.key] : campaign?.growth?.relicLab?.[tech.key], Math.max(tech.cap,tech.legacyCap||0));
}
export const labBattleUpgradeCap = campaign => BATTLE_UPGRADE_BASE_CAP + labTechLevel(campaign, 'upgradeCap');
export const labStartingGold = campaign => LAB_START_GOLD_PER_LEVEL * labTechLevel(campaign, 'startGold');

function quote(id, currentLevel, timeLevel) {
  const factor = 100 - LAB_DISCOUNT_STEP * Math.min(LAB_RESEARCH_MAX_LEVEL, timeLevel);
  const baseSeconds = id === 'storage' ? 60 + 30 * currentLevel :
    id === 'time' ? 180 + 45 * currentLevel : 30 + 15 * currentLevel;
  return {
    id, level: currentLevel + 1,
    paid: 0,
    durationMs: SECOND * Math.max(1, Math.ceil(baseSeconds * factor / 100))
  };
}
// Preview uses precisely the same duration curve as the next order and works while another item is active.
export function labPreview(campaign, id) {
  const tech = getLabTech(id);
  if (!tech) return null;
  const { active, queued, time } = readLabSchedule(campaign);
  if (queued?.id === id) return queued;
  const running = active?.id === id;
  const level = Math.max(labTechLevel(campaign, id), running ? active.level : 0);
  // The timer reduction is already earned when a reserved job starts.
  const nextTimeLevel = active?.id === 'time' && active.level === time + 1 ? active.level : time;
  return level < tech.cap ? quote(id, level, nextTimeLevel) : null;
}

export function labQuote(campaign, id) {
  if (readLabSchedule(campaign).queued) return null;
  return labPreview(campaign, id);
}

function complete(campaign, job) {
  const tech = getLabTech(job.id);
  const level = labTechLevel(campaign, tech.id);
  // Never double-apply or skip levels if the persisted profile already includes a completion.
  if (job.level !== level + 1) return;
  if (job.id === 'time' || job.id === 'startGold' || job.id === 'battleSpeed' || job.id === 'upgradeCap') {
    campaign.labV50[job.id] = job.level;
  } else if (job.id === 'storage') {
    const { marks } = productionInfo(campaign, job.endsAt);
    // An interaction after this deadline may already have advanced a production
    // clock. Preserve it rather than making the same production claimable twice.
    campaign.production = Object.fromEntries(Object.entries(marks).map(([key, mark]) => [
      key, Math.max(mark, campaign.production?.[key] ?? 0)
    ]));
    campaign.storageLevel = job.level;
  } else if (job.id.startsWith('stat:')) {
    campaign.permanent[tech.key] = job.level;
  } else {
    campaign.growth.relicLab[tech.key] = job.level;
  }
}
export function settleLabResearch(raw, now = Date.now()) {
  const schedule = readLabSchedule(raw);
  if (!schedule.active || now < schedule.active.endsAt) return raw;
  const campaign = normalizeCampaign(raw);
  campaign.labV50 = schedule;
  while (schedule.active && now >= schedule.active.endsAt) {
    const finished = schedule.active;
    complete(campaign, finished);
    // Use the real, persisted deadline so the queued level progresses while offline.
    schedule.active = schedule.queued ? { ...schedule.queued, endsAt: finished.endsAt + schedule.queued.durationMs } : null;
    schedule.queued = null;
  }
  return campaign;
}
export function scheduleLabResearch(raw, id, now = Date.now()) {
  const settled = settleLabResearch(raw, now);
  const campaign = normalizeCampaign(settled);
  const ordered = labQuote(campaign, id);
  if (!ordered) return settled;
  const schedule = readLabSchedule(campaign);
  if (schedule.active) schedule.queued = ordered;
  else schedule.active = { ...ordered, endsAt: now + ordered.durationMs };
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
  // Pre-V59 queues may have paid research points. Refund their old payment in gold.
  campaign.growth.coins += schedule.queued.paid;
  campaign.labV50 = { ...schedule, queued: null };
  return campaign;
}
// Bind approval to this specific job. If it finished while the dialog was open,
// keep its earned level and allow any queued job to start as normal.
export function stopLabResearch(raw, approval, now = Date.now()) {
  const settled = settleLabResearch(raw, now);
  const schedule = readLabSchedule(settled), job = schedule.active;
  if (!job || !approval || job.id !== approval.id || job.level !== approval.level || job.endsAt !== approval.endsAt) return settled;
  const campaign = normalizeCampaign(settled);
  // Only old, still-pending point payments use the existing point-to-gold refund rule.
  const validStep = job.level === labTechLevel(settled, job.id) + 1;
  if (validStep) campaign.growth.coins += job.paid;
  const queued = schedule.queued;
  if (queued && (queued.id !== job.id || validStep)) campaign.growth.coins += queued.paid;
  campaign.labV50 = { ...schedule, active: null, queued: null };
  return campaign;
}
export const LAB_INSTANT_GOLD_PER_SECOND = 5;
export function labInstantQuote(campaign, now = Date.now()) {
 const job=readLabSchedule(campaign).active;
 if(!job||!Number.isSafeInteger(now)||job.endsAt<=now||job.level!==labTechLevel(campaign,job.id)+1)return null;
 return {id:job.id,level:job.level,endsAt:job.endsAt,maxGold:Math.ceil((job.endsAt-now)*LAB_INSTANT_GOLD_PER_SECOND/1000)};
}
export function finishLabResearchNow(raw,approval,now=Date.now()){
 const schedule=readLabSchedule(raw),job=schedule.active;
 if(!job||!approval||!Number.isSafeInteger(now)||!Number.isSafeInteger(approval.maxGold)||approval.maxGold<1||job.id!==approval.id||job.level!==approval.level||job.endsAt!==approval.endsAt)return raw;
 if(now>=job.endsAt)return settleLabResearch(raw,now);
 const live=labInstantQuote(raw,now),campaign=normalizeCampaign(raw);
 if(!live||live.maxGold>approval.maxGold||campaign.growth.coins<live.maxGold)return raw;
 campaign.growth.coins-=live.maxGold;campaign.labV50=schedule;
 complete(campaign,{...job,endsAt:now});
 schedule.active=schedule.queued?{...schedule.queued,endsAt:now+schedule.queued.durationMs}:null;schedule.queued=null;
 return campaign;
}
