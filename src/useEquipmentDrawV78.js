import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {GACHA_COST,PARTS,drawParts,normalizeGrowth,relicLabEffects} from './games/star-breaker/core/growthV31.js';
import {commitEquipmentSelection,createEquipmentDrawLoop} from './equipmentDrawV50.js';
import {nativeAndroidApp,watchAppBackground} from './androidLifecycle.js';

function unavailable(){return typeof document!=='undefined'&&document.hidden;}

// Never persisted: each app launch starts idle, and a foreground menu
// navigation neither charges the current batch nor resets its remaining time.
export function useEquipmentDrawV78({getCampaign,commitGrowth,paused=false,sessionKey}){
 const [due,setDue]=useState(null),[reveal,setReveal]=useState(null),[liveResult,setLiveResult]=useState(null);
 const [finalReveal,setFinalReveal]=useState(false),[status,setStatus]=useState('idle');
 const live=useRef(null),timer=useRef(null),hasDrawn=useRef(false),background=useRef(false),pinned=useRef(null);
 live.current={getCampaign,commitGrowth,paused};
 if(!timer.current)timer.current=createEquipmentDrawLoop({
  batchDelay(){
   const at=Date.now(),current=normalizeGrowth(live.current.getCampaign()?.growth,at);
   return Math.max(relicLabEffects(current.relicLab).duration,current.partDrawUntil-at);
  },
  finishDelay:3000,
  onDue(next,cycle){
   if(cycle?.phase==='paused'){setDue(null);setStatus('paused');return;}
   setDue(next===null?null:{due:next,...cycle});
   setStatus(next===null?(hasDrawn.current?'complete':'idle'):'drawing');
   if(next===null)setFinalReveal(false);
  },
  onBatch(at){
   // The browser can deliver a pending timeout before its visibility handler.
   if(live.current.paused||background.current||unavailable()){timer.current.pause();return false;}
   const current=normalizeGrowth(live.current.getCampaign()?.growth,at);
   if(current.relicTickets<GACHA_COST)return false;
   const next=drawParts(current,relicLabEffects(current.relicLab).batch,at,Math.random,{pinnedId:pinned.current?.id});
   if(!next.lastPartDraw?.count)return false;
   const oldIds=new Set(current.partInventory.flatMap(items=>items.map(item=>item.id)));
   const retained=next.partInventory.flatMap((items,slot)=>items.filter(item=>!oldIds.has(item.id)).map(item=>({item,slot})));
   const novel=retained.find(({item})=>!current.partDiscoveries.includes(item.key)),shown=novel||retained[0];
   hasDrawn.current=true;
   setReveal({at,icon:shown?PARTS[shown.slot][0]:null,novel:!!novel});
   setFinalReveal(next.relicTickets<GACHA_COST);setLiveResult(next.lastPartDraw);
   live.current.commitGrowth(next);
   return next.relicTickets>=GACHA_COST;
  }
 });
 useLayoutEffect(()=>{
  timer.current.stop(false);hasDrawn.current=false;pinned.current=null;
  setDue(null);setReveal(null);setLiveResult(null);setFinalReveal(false);setStatus('idle');
  return ()=>{timer.current.stop(false);pinned.current=null;};
 },[sessionKey]);
 const sync=()=>{if(live.current.paused||background.current||unavailable())timer.current.pause();else timer.current.resume();};
 useLayoutEffect(sync,[paused]);
 useEffect(()=>watchAppBackground({doc:document,win:window,app:nativeAndroidApp},hidden=>{
  background.current=hidden;sync();
 }),[]);
 useEffect(()=>{
  if(!reveal)return;
  const id=setTimeout(()=>setReveal(null),620);
  return ()=>clearTimeout(id);
 },[reveal]);
 return {
  running:status==='drawing'||status==='paused',status,due,reveal,liveResult,finalReveal,
  start(){if(live.current.paused||background.current||unavailable()||timer.current.isRunning())return false;setLiveResult(null);hasDrawn.current=false;return timer.current.start();},
  stop(){timer.current.stop();setReveal(null);},
  pinSelection(id){
   const token=typeof id==='string'&&id?{id}:null;
   pinned.current=token;
   return ()=>{if(token&&pinned.current===token)pinned.current=null;};
  },
  equip(slot,id,unequip){
   return commitEquipmentSelection({
    getGrowth:()=>live.current.getCampaign()?.growth,
    commitGrowth:growth=>live.current.commitGrowth(growth),
    slot,id,unequip,
   });
  },
  acknowledge(){setStatus(s=>s==='complete'?'idle':s);},
 };
}
