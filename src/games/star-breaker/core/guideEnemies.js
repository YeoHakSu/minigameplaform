import {campaignStageDifficulty} from './balance.js';
import {STAGE_COUNT} from './campaignV30.js';
import {campaignEnemyPool,milestoneWave} from './milestoneWaves.js';

export const GUIDE_ENEMY_KINDS = Object.freeze(['normal','fast','tank','cluster','rush','armor']);
export const GUIDE_ENEMY_DIFFICULTIES = Object.freeze(['normal','hard','very-hard']);
export const guideEnemyStageLabel = stage => Math.ceil(stage/10)+'-'+((stage-1)%10+1);

export function firstGuideEnemyStages(limit=STAGE_COUNT){
 const first=Object.fromEntries(GUIDE_ENEMY_KINDS.map(kind=>[kind,{}]));
 for(let stage=1;stage<=limit;stage++){
  const difficulty=campaignStageDifficulty(stage);
  const pool=campaignEnemyPool(stage);
  for(const kind of ['normal','fast','tank'])if(pool[kind])first[kind][difficulty]??=stage;
  // At a chapter's first featured stage, phase zero introduces its new formation.
  // The earlier formations return in later phases; scanning phase zero is
  // sufficient to find the first campaign stage of each featured formation.
  const wave=milestoneWave(stage,0);
  if(wave)first[wave.id][difficulty]??=stage;
 }
 return first;
}
