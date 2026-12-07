const BASE_AUTO_UPGRADE_MS=200;
const SPEEDS=[.5,1,2,3,4,5];

export function autoUpgradeIntervalMs(speed){
 return BASE_AUTO_UPGRADE_MS/(SPEEDS.includes(speed)?speed:1);
}

// Advance only one attempt per timer. A stalled event loop must not spend all
// the gold it would have spent across the time the app was not running.
export function startAutoUpgradeClock(state,getSpeed,tick,{now=()=>performance.now(),schedule=setTimeout,cancel=clearTimeout}={}){
 let timer,stopped=false;
 const arm=()=>{
  const interval=autoUpgradeIntervalMs(getSpeed());
  const left=state.lastAttempt===null?interval/2:interval-(now()-state.lastAttempt);
  timer=schedule(run,Math.max(0,Math.ceil(left)));
 };
 const run=()=>{
  if(stopped)return;
  state.lastAttempt=now();
  tick();
  if(!stopped)arm();
 };
 arm();
 return ()=>{stopped=true;cancel(timer);};
}
