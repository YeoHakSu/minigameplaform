export const REWARD_GATHER_MS=2630;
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
export function makeRewardStars(){
 let seed=2376227;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
 const cells=Array.from({length:60},(_,i)=>i),stars=[];
 while(stars.length<765){
  for(let i=59;i>0;i--){const j=Math.floor(rand()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
  for(const cell of cells){
   const i=stars.length;
   const x=(15+(cell%6+rand())*125)/780,y=(71+(Math.floor(cell/6)+rand())*157.5)/1688;
   const a=rand(),b=rand(),c=rand(),d=rand(),e=rand();
   stars.push({x,y,a,b,c,d,e,blue:rewardStarBlue(i),small:Math.round((i+1)/3)>Math.round(i/3),ray:i%7===0});
   if(stars.length===765)break;
  }
 }
 return stars;
}
export function rewardFlight(star,distance){
 return {delay:970*star.b**1.75,duration:640+470*star.a+360*Math.min(1,distance/750)+170*star.e};
}
export function rewardPoint(star,x,y,tx,ty,p){
 const v=clampStar(p)**(1.30+.28*star.c),dx=x-tx,dy=y-ty,d=Math.hypot(dx,dy)||1;
 const bow=star.e<.75?0:Math.sin(Math.PI*v)*Math.min(4,d*.018)*(star.a<.5?-1:1);
 return [x+(tx-x)*v-dy/d*bow,y+(ty-y)*v+dx/d*bow];
}
