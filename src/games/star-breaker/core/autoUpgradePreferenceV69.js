export const AUTO_UPGRADE_PREFERENCE_KEY='super-rush-v69-auto-upgrade';

export function readAutoUpgradePreference(storage){
  try{return (storage??globalThis.localStorage)?.getItem(AUTO_UPGRADE_PREFERENCE_KEY)==='1';}
  catch{return false;}
}

export function writeAutoUpgradePreference(enabled,storage){
  try{(storage??globalThis.localStorage)?.setItem(AUTO_UPGRADE_PREFERENCE_KEY,enabled?'1':'0');}
  catch{}
  return Boolean(enabled);
}
