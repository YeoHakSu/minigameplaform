import {GACHA_COST,equipmentAverageQuality,equipPart,normalizeGrowth} from './games/star-breaker/core/growthV31.js';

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
 let active=false,paused=false,timer=null,generation=0,due=null,remaining=0,phase='drawing';
 const startTimer=(delay,nextPhase)=>{
  remaining=delay;phase=nextPhase;due=now()+delay;
  const token=++generation;
  onDue(due,{delay,phase});
  timer=schedule(()=>{
   if(!active||paused||token!==generation)return;
   timer=null;
   if(phase==='result'){stop();return;}
   const again=onBatch(now());
   if(!active||token!==generation)return;
   if(again){arm();return;}
   // The last successful batch can be read briefly without charging again.
   if(finishDelay>0)startTimer(finishDelay,'result');
   else stop();
  },delay);
 };
 const arm=()=>startTimer(Math.max(0,Number(batchDelay())||0),'drawing');
 const clearTimer=()=>{
  generation++;if(timer!==null)cancel(timer);timer=null;
 };
 const stop=(notify=true)=>{
  clearTimer();active=false;paused=false;due=null;
  if(notify)onDue(null);
 };
 return {
  start(){if(active)return false;active=true;arm();return true;},
  stop,
  pause(){
   if(!active||paused)return false;
   paused=true;remaining=Math.max(0,due-now());clearTimer();due=null;
   onDue(null,{delay:remaining,phase:'paused'});return true;
  },
  resume(){
   if(!active||!paused)return false;
   paused=false;startTimer(remaining,phase);return true;
  },
  isRunning:()=>active,
  isPaused:()=>paused
 };
}

export const availableEquipmentDraws=(fragments,batch)=>Math.max(0,Math.min(batch,Math.floor(fragments/GACHA_COST)));

export function sortEquipmentEntries(items,equipped,sort='quality',byName=()=>0){
 return [...items].sort((a,b)=>
  Number(b.id===equipped)-Number(a.id===equipped)||
  (sort==='name'?byName(a,b)||b.quality-a.quality:equipmentAverageQuality(b)-equipmentAverageQuality(a))
 );
}


// This transaction uses the same synchronous live read/write as each draw tick.
// Do not derive the new save from dialog props, which may lag a draw render.
export function commitEquipmentSelection({getGrowth,commitGrowth,slot,id,unequip=false,now=Date.now()}){
 if(!Number.isInteger(slot)||slot<0||slot>=8||typeof id!=='string'||!id)return false;
 const current=normalizeGrowth(getGrowth(),now),equipped=current.partEquipped[slot];
 if(!current.partInventory[slot].some(item=>item.id===id)||(unequip?equipped!==id:equipped===id))return false;
 // Replacing a piece is not a sale; normal draw auto-sale still handles new rolls.
 const next=equipPart(current,slot,unequip?null:id,now);
 if(next.partEquipped[slot]===equipped)return false;
 commitGrowth(next);
 return true;
}
