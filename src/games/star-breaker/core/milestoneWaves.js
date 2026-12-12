import {isHardCampaignStage,campaignStageDifficulty} from './balance.js';

// Keep the V60 encounter budget; milestones change how that budget attacks.
const WAVES=Object.freeze([
 Object.freeze({id:'cluster',label:'밀집 편대',hint:'폭발로 뭉친 적을 함께 공격',batch:3,primary:'normal'}),
 Object.freeze({id:'rush',label:'급습 편대',hint:'유도탄으로 방향을 바꾸는 빠른 적 추적',batch:1,primary:'fast',frequency:.70}),
 Object.freeze({id:'armor',label:'장갑 편대',hint:'탄막을 여러 번 적중시켜 보호막 제거',batch:1,primary:'tank',frequency:.36})
]);

export function campaignEnemyChapter(stage){return Math.ceil(Math.max(1,Math.floor(Number(stage)||1))/10);}
export function milestoneWave(stage,elapsed=0){
 const chapter=campaignEnemyChapter(stage);
 if(chapter<4||!isHardCampaignStage(stage))return null;
 // Showcase the newest formation, then cycle through earlier unlocks.
 const newest=Math.min(WAVES.length-1,chapter-4),phase=Math.floor(Math.max(0,elapsed)/20)%(newest+1);
 return WAVES[newest-phase];
}
export function campaignEnemyPool(stage){
 const chapter=campaignEnemyChapter(stage),difficulty=campaignStageDifficulty(stage);
 const rank=difficulty==='very-hard'?2:difficulty==='hard'?1:0;
 return {normal:true,fast:chapter>=4||chapter>=2&&rank>=4-chapter,
  tank:chapter>=5||chapter>=3&&rank>=5-chapter};
}
export function campaignEnemyType(stage,roll,progress){
 const pool=campaignEnemyPool(stage);
 if(pool.tank&&roll<.15+.13*progress)return 'tank';
 if(pool.fast&&roll<.20+.34*progress)return 'fast';
 return 'normal';
}
export function campaignEnemyVisible(enemy,width,height){
 const inset=Math.min(6,width/4,height/4);
 return !!enemy.isBoss||(enemy.x>=inset&&enemy.x<=width-inset&&enemy.y>=inset&&enemy.y<=height-inset);
}

// Tangential weave is added to steady forward motion; enemies never need to stop
// or cross the perimeter abruptly. Seed by entry side/offset, not time or RNG per frame.
export function rushWeave(age,phase){
 return 1.2*Math.sin(Math.max(0,age)*3.7+phase);
}

export function clusterEntry(position,index,min,max){
 const margin=Math.min(36,(max-min)*.22);
 const center=Math.max(min+margin,Math.min(max-margin,position));
 return [center+(index-1)*margin,30+(index===1?0:10)];
}
