import {GACHA_COST} from './games/star-breaker/core/growthV31.js';

// A batch is charged only when its delay has fully elapsed. The timer and
// running flag are intentionally session-only, not part of a save.
export const EQUIPMENT_DRAW_INTERVAL=3000;

export function createEquipmentDrawLoop({
 onBatch,
 onDue=()=>{},
 now=Date.now,
 schedule=(fn,delay)=>setTimeout(fn,delay),
 cancel=id=>clearTimeout(id),
 batchDelay=()=>EQUIPMENT_DRAW_INTERVAL,
 finishDelay=0,
}){
 let active=false,timer=null,generation=0;
 const arm=()=>{
  const delay=Math.max(0,Number(batchDelay())||0),next=now()+delay,token=generation;
  onDue(next,{delay,phase:'drawing'});
  timer=schedule(()=>{
   if(!active||token!==generation)return;
   timer=null;
   const again=onBatch(now());
   if(!active||token!==generation)return;
   if(again){arm();return;}
   // The last successful batch can be read briefly without charging again.
   if(finishDelay>0){onDue(now()+finishDelay,{delay:finishDelay,phase:'result'});timer=schedule(()=>{if(active&&token===generation)stop();},finishDelay);}
   else stop();
  },delay);
 };
 const stop=(notify=true)=>{
  generation++;active=false;
  if(timer!==null)cancel(timer);
  timer=null;
  if(notify)onDue(null);
 };
 return {
  start(){if(active)return false;active=true;generation++;arm();return true;},
  stop,
  isRunning:()=>active
 };
}

export const availableEquipmentDraws=(fragments,batch)=>Math.max(0,Math.min(batch,Math.floor(fragments/GACHA_COST)));

export function sortEquipmentEntries(items,equipped,sort='quality',byName=()=>0){
 return [...items].sort((a,b)=>
  Number(b.id===equipped)-Number(a.id===equipped)||
  (sort==='name'?byName(a,b):0)||b.quality-a.quality
 );
}
