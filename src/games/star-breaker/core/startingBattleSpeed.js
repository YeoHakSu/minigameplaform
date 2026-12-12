import {PUBLIC_BETA_ALL_SPEEDS} from './betaConfig.js';
import {runSpeeds} from './runProgress.js';

const speeds=campaign=>runSpeeds(null,PUBLIC_BETA_ALL_SPEEDS,campaign??{});
export const validStartingSpeed=(value,campaign)=>speeds(campaign).includes(value)?value:1;
export const startingBattleSpeed=campaign=>validStartingSpeed(campaign?.startingBattleSpeed,campaign);
export function nextStartingBattleSpeed(campaign){
 const choices=speeds(campaign),current=startingBattleSpeed(campaign);
 return choices[(choices.indexOf(current)+1)%choices.length];
}
export const battleOpeningSpeed=(campaign,{continuing,guided,trial}={})=>
 continuing||guided||trial?1:startingBattleSpeed(campaign);
