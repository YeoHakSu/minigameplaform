import {isHardCampaignStage} from './balance.js';

// Keep the V60 encounter budget; milestones change how that budget attacks.
const WAVES=Object.freeze([
 Object.freeze({id:'cluster',label:'밀집 편대',hint:'폭발·분열로 뭉친 적을 함께 공격',batch:3,primary:'normal'}),
 Object.freeze({id:'rush',label:'급습 편대',hint:'유도탄으로 방향을 바꾸는 빠른 적 추적',batch:1,primary:'fast',frequency:.70}),
 Object.freeze({id:'armor',label:'장갑 편대',hint:'탄막을 여러 번 적중시켜 보호막 제거',batch:1,primary:'tank',frequency:.36})
]);

export function milestoneWave(stage){
 return isHardCampaignStage(stage)?WAVES[(stage/10-1)%WAVES.length]:null;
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
