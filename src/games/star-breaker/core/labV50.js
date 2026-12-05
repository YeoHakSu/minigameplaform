import { normalizeCampaign, STATS, STAT_RESEARCH, upgradePrice } from './campaignV30.js';
import { RELIC_LAB } from './growthV31.js';
import { productionInfo, storagePrice } from './economyV36.js';

const SECOND = 1000;
const integer = (value, max) => Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(value))) : 0;
export const LAB_DISCOUNT_STEP = 3;
export const LAB_START_GOLD_CAP = 10;
export const LAB_START_GOLD_PER_LEVEL = 50;
export const LAB_TECHS = [
  { id: 'storage', name: '보상 저장 용량', cap: 16 },
  ...STATS.map(([key, name]) => ({ id: 'stat:' + key, key, name, cap: STAT_RESEARCH[key][0] })),
  { id: 'startGold', name: '전투 시작 골드', cap: LAB_START_GOLD_CAP },
  ...RELIC_LAB.filter(([key]) => key !== 'duration').map(([key, name, cap]) => ({ id: 'relic:' + key, key, name, cap })),
  { id: 'time', name: '연구 시간 단축', cap: 10 },
  { id: 'cost', name: '연구 비용 절감', cap: 10 }
];
const byId = Object.fromEntries(LAB_TECHS.map(tech => [tech.id, tech]));
export const getLabTech = id => Object.hasOwn(byId, id) ? byId[id] : null;

function validJob(raw, withTime) {
  const tech = getLabTech(raw?.id);
  if (!tech || !Number.isInteger(raw.level) || raw.level < 1 || raw.level > tech.cap ||
      !Number.isSafeInteger(raw.paid) || raw.paid < 1 ||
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
    time: integer(raw?.time, 10), cost: integer(raw?.cost, 10),
    startGold: integer(raw?.startGold, LAB_START_GOLD_CAP),
    active,
    queued: active && queued?.id === active.id && queued.level === active.level + 1 ? queued : null
  };
}
export function labTechLevel(campaign, id) {
  const tech = getLabTech(id);
  if (!tech) return 0;
  if (id === 'time' || id === 'cost' || id === 'startGold') return integer(campaign?.labV50?.[id], tech.cap);
  if (id === 'storage') return integer(campaign?.storageLevel, tech.cap);
  return integer(id.startsWith('stat:') ? campaign?.permanent?.[tech.key] : campaign?.growth?.relicLab?.[tech.key], tech.cap);
}
export const labStartingGold = campaign => LAB_START_GOLD_PER_LEVEL * labTechLevel(campaign, 'startGold');

function quote(campaign, id, currentLevel, future = false) {
  const lab = readLabSchedule(campaign);
  const factor = (value, tech) => 100 - LAB_DISCOUNT_STEP * Math.min(10, value + Number(future && id === tech));
  const basePrice = id === 'storage' ? storagePrice(currentLevel) :
    id === 'time' || id === 'cost' ? 75 + 25 * currentLevel : upgradePrice(currentLevel);
  const baseSeconds = id === 'storage' ? 60 + 30 * currentLevel :
    id === 'time' || id === 'cost' ? 180 + 45 * currentLevel : 30 + 15 * currentLevel;
  return {
    id, level: currentLevel + 1,
    paid: Math.max(1, Math.ceil(basePrice * factor(lab.cost, 'cost') / 100)),
    durationMs: SECOND * Math.max(1, Math.ceil(baseSeconds * factor(lab.time, 'time') / 100))
  };
}
export function labQuote(campaign, id) {
  const tech = getLabTech(id);
  if (!tech) return null;
  const { active, queued } = readLabSchedule(campaign);
  const level = labTechLevel(campaign, id);
  if (active && (active.id !== id || queued)) return null;
  const currentLevel = active ? Math.max(level, active.level) : level;
  return currentLevel < tech.cap ? quote(campaign, id, currentLevel, Boolean(active)) : null;
}

function complete(campaign, job) {
  const tech = getLabTech(job.id);
  const level = labTechLevel(campaign, tech.id);
  // Never double-apply or skip levels if the persisted profile already includes a completion.
  if (job.level !== level + 1) return;
  if (job.id === 'time' || job.id === 'cost' || job.id === 'startGold') {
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
  if (!ordered || campaign.currency < ordered.paid) return settled;
  const schedule = readLabSchedule(campaign);
  campaign.currency -= ordered.paid;
  if (schedule.active) schedule.queued = ordered;
  else schedule.active = { ...ordered, endsAt: now + ordered.durationMs };
  campaign.labV50 = schedule;
  return campaign;
}
export function cancelQueuedLabResearch(raw, now = Date.now()) {
  const settled = settleLabResearch(raw, now);
  const schedule = readLabSchedule(settled);
  if (!schedule.queued) return settled;
  const campaign = normalizeCampaign(settled);
  campaign.currency += schedule.queued.paid;
  campaign.labV50 = { ...schedule, queued: null };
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
