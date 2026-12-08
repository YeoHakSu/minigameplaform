import GameEngine from './GameEngine.js';

// Read the same calculations as a new sortie, not a resume or a simulated battle.
export function hangarBaseStats(campaign){
 const canvas={width:320,height:480,getContext:()=>null};
 const engine=new GameEngine(canvas,{campaign,campaignStage:campaign?.selectedStage,readOnlyPreview:true});
 const {damage,attackSpeed,crit,critDamage}=engine.coreCombatStats;
 return {damage,attackSpeed,maxHp:engine.player.maxHp,regen:engine.healRate,crit,critDamage};
}
