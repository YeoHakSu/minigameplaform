import {BATTLE_UPGRADE_BASE_CAP,LAB_UPGRADE_CAP_MAX_LEVEL} from './upgradeCapV61.js';
export const DEFAULT_UPGRADE_ORDER = Object.freeze(['damage','attackSpeed','critDamage','crit','maxHp','regen','goldRate']);
export const ALL_UPGRADES = 'all';
export const UPGRADE_ORDER_STORAGE_KEY = 'super-rush-v61-upgrade-order';
export const UPGRADE_PLAN_STORAGE_KEY = 'super-rush-v63-upgrade-plan';
export const MAX_UPGRADE_PLAN_STEPS = 20;
export const MAX_UPGRADE_TARGET=BATTLE_UPGRADE_BASE_CAP+LAB_UPGRADE_CAP_MAX_LEVEL;
export const DEFAULT_UPGRADE_PLAN = Object.freeze([
  Object.freeze({id:'damage',target:7}),Object.freeze({id:'attackSpeed',target:3}),
  Object.freeze({id:'goldRate',target:2})
]);

export function normalizeUpgradeOrder(raw) {
  const known = new Set(DEFAULT_UPGRADE_ORDER);
  return [...new Set([...(Array.isArray(raw) ? raw.filter(key => known.has(key)) : []), ...DEFAULT_UPGRADE_ORDER])];
}
export function moveUpgradeOrder(raw, key, step) {
  const order = normalizeUpgradeOrder(raw), index = order.indexOf(key), target = index + step;
  if (index >= 0 && (step === -1 || step === 1) && target >= 0 && target < order.length)
    [order[index], order[target]] = [order[target], order[index]];
  return order;
}
export function orderedUpgradeItems(items, raw) {
  const byKey = new Map(items.map(item => [item.id, item]));
  return normalizeUpgradeOrder(raw).map(key => byKey.get(key)).filter(Boolean);
}
export function nextPriorityUpgrade(items, raw, gold) {
  return orderedUpgradeItems(items, raw).find(item => !item.locked && !item.capped && gold >= item.cost);
}

export function normalizeUpgradePlan(raw) {
  return (Array.isArray(raw) ? raw : []).filter(step=>(step?.id===ALL_UPGRADES||DEFAULT_UPGRADE_ORDER.includes(step?.id))&&
    Number.isInteger(step.target)&&step.target>=1&&step.target<=MAX_UPGRADE_TARGET).slice(0,MAX_UPGRADE_PLAN_STEPS)
    .map(({id,target,enabled})=>enabled===false?{id,target,enabled:false}:{id,target});
}

export function placeUpgradePlanStep(plan,from,to) {
  if(![from,to].every(index=>Number.isInteger(index)&&index>=0&&index<plan.length)||from===to)return plan;
  const next=plan.slice(),[step]=next.splice(from,1);
  next.splice(to,0,step);
  return next;
}

export function moveUpgradePlanStep(plan,index,direction) {
  return direction===-1||direction===1?placeUpgradePlanStep(plan,index,index+direction):plan;
}

export function readUpgradePlan(storage) {
  try {
    const saved=storage.getItem(UPGRADE_PLAN_STORAGE_KEY);
    if(saved!==null){const value=JSON.parse(saved);if(Array.isArray(value))return normalizeUpgradePlan(value);}
    const old=JSON.parse(storage.getItem(UPGRADE_ORDER_STORAGE_KEY));
    if(Array.isArray(old)&&old.length)return normalizeUpgradeOrder(old).map(id=>({id,target:1}));
  } catch {}
  return normalizeUpgradePlan(DEFAULT_UPGRADE_PLAN);
}

export function upgradePlanDecision(plan,items,gold) {
  const byId=new Map(items.map(item=>[item.id,item])),skipped=[];
  const level=item=>item?.battleLevel??item?.level;
  const cap=item=>item?.battleMax??item?.max;
  for(const [index,step] of plan.entries()){
    if(step.enabled===false)continue;
    if(step.id===ALL_UPGRADES){
      const eligible=[];
      for(const id of DEFAULT_UPGRADE_ORDER){
        const item=byId.get(id);
        const effectiveTarget=Math.min(step.target,cap(item)??step.target);
        if(level(item)>=effectiveTarget)continue;
        if(!item||item.locked||item.capped){
          skipped.push({index,id,target:effectiveTarget,max:cap(item)});
          continue;
        }
        eligible.push(item);
      }
      if(!eligible.length)continue;
      const lowest=(best,item)=>!best||level(item)<level(best)?item:best;
      const affordable=eligible.filter(item=>gold>=item.cost).reduce(lowest,null);
      return {kind:affordable?'buy':'wait',item:affordable??eligible.reduce(lowest,null),step,index,skipped};
    }
    const item=byId.get(step.id);
    if(level(item)>=step.target)continue;
    if(!item||item.locked||item.capped||step.target>cap(item)){
      skipped.push({index,...step,max:cap(item)});
      continue;
    }
    return {kind:gold>=item.cost?'buy':'wait',item,step,index,skipped};
  }
  return {kind:'done',skipped};
}
