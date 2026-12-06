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
