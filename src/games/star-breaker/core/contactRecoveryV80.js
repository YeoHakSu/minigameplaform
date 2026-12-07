export const BASE_CONTACT_RECOVERY=.5;
export const TRIAL_CONTACT_RECOVERY=.4;

// This tuning trial is restricted to the two requested campaign stages.
// Dungeon contact, revive invulnerability and every other stage are unchanged.
export function campaignContactRecovery(stage,dungeon){
 return !dungeon&&(stage===200||stage===400)?TRIAL_CONTACT_RECOVERY:BASE_CONTACT_RECOVERY;
}
