export const BOSS_AUTO_PREFERENCE_KEY='super-rush-auto-boss';

export function readBossAutoPreference(storage){
  try{return (storage??globalThis.localStorage)?.getItem(BOSS_AUTO_PREFERENCE_KEY)==='1';}
  catch{return false;}
}

export function writeBossAutoPreference(enabled,storage){
  try{(storage??globalThis.localStorage)?.setItem(BOSS_AUTO_PREFERENCE_KEY,enabled?'1':'0');}
  catch{}
  return Boolean(enabled);
}

export const BOSS_PRIORITY_PREFERENCE_KEY='super-rush-boss-priority';

// null distinguishes existing saves with a per-battle value from a global choice.
export function readBossPriorityPreference(storage){
  try{
    const value=(storage??globalThis.localStorage)?.getItem(BOSS_PRIORITY_PREFERENCE_KEY);
    return value==='1'?true:value==='0'?false:null;
  }catch{return null;}
}
export function writeBossPriorityPreference(enabled,storage){
  try{(storage??globalThis.localStorage)?.setItem(BOSS_PRIORITY_PREFERENCE_KEY,enabled?'1':'0');}
  catch{}
  return Boolean(enabled);
}
