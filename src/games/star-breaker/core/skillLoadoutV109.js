import {battleSkillResearchUnlocked} from './battleSkillsV88.js';

export const BATTLE_SKILL_SLOTS=3;

export const isLoadoutSkillUnlocked=battleSkillResearchUnlocked;

export function getBattleSkillLoadout(campaign){
 const selected=Array.isArray(campaign?.battleSkillLoadout)
  ?campaign.battleSkillLoadout:[];
 return [...new Set(selected)].filter(id=>isLoadoutSkillUnlocked(campaign,id)).slice(0,BATTLE_SKILL_SLOTS);
}

export function setBattleSkillEquipped(campaign,id,equipped){
 if(!campaign||!isLoadoutSkillUnlocked(campaign,id))return campaign;
 const selected=getBattleSkillLoadout(campaign);
 const has=selected.includes(id);
 if(Boolean(equipped)===has||equipped&&selected.length>=BATTLE_SKILL_SLOTS)return campaign;
 return {...campaign,battleSkillLoadout:equipped?[...selected,id]:selected.filter(value=>value!==id)};
}
