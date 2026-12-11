const TIMES=[0,1,4,8,15,24],COUNTS=[0,77,185,311,509,765];
export const clampStar=(v)=>Math.max(0,Math.min(1,v));
export function rewardStarCount(ms){
 const h=Math.max(0,Math.min(24,(Number(ms)||0)/3600000));
 for(let i=1;i<TIMES.length;i++){
  if(h<=TIMES[i])return Math.round(COUNTS[i-1]+(COUNTS[i]-COUNTS[i-1])*(h-TIMES[i-1])/(TIMES[i]-TIMES[i-1]));
 }
 return 765;
}
export const rewardStarBlue=i=>Math.round((i+1)*.3)>Math.round(i*.3);
export function makeRewardStars(limit=765){
 let seed=2376227;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
 const cells=Array.from({length:60},(_,i)=>i),stars=[];
 while(stars.length<limit){
  for(let i=59;i>0;i--){const j=Math.floor(rand()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
  for(const cell of cells){
   const i=stars.length;
   const x=(15+(cell%6+rand())*125)/780,y=(71+(Math.floor(cell/6)+rand())*157.5)/1688;
   const a=rand(),b=rand(),c=rand(),d=rand(),e=rand();
   stars.push({x,y,a,b,c,d,e,blue:rewardStarBlue(i),small:Math.round((i+1)/3)>Math.round(i/3),ray:i%7===0});
   if(stars.length===limit)break;
  }
 }
 return stars;
}
// Cover the furthest visible star at half wave speed and its full flight.
export const REWARD_GATHER_MS=14000;
const fastFactor=.70;
const group=star=>star.d<.30?0:star.d<.60?1:2;
const linger=star=>clampStar((star.b-.28)/.72)**1.55;
export function rewardFlight(star,distance){
 const g=group(star);
 return {delay:0,duration:([.95,1,1.06][g]*(820+470*star.a+360*Math.min(1,distance/750)+170*star.e)+[700,1650,2550][g]*linger(star))/([.90,1,1.10][g]*[fastFactor,1.10,1.10][g])};
}
export function rewardProgress(star,p){
 const q=clampStar(p),g=group(star);
 const a=[.28,.49,.735][g]*(.94+.12*star.c)+[.05,.09,.15][g]*linger(star);
 return q*(1-a+a*q);
}
export function rewardPoint(star,x,y,tx,ty,p){
 const v=rewardProgress(star,p),dx=x-tx,dy=y-ty,d=Math.hypot(dx,dy)||1;
 const bow=star.e<.75?0:Math.sin(Math.PI*v)*Math.min(4,d*.018)*(star.a<.5?-1:1);
 return [x+(tx-x)*v-dy/d*bow,y+(ty-y)*v+dx/d*bow];
}
