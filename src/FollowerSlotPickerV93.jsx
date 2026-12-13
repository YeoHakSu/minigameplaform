import {backdropDismiss} from './backdropDismissV101.js';
import React,{useEffect,useId,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {translate} from './i18n.jsx';
import {followerText} from './FollowerStringsV54.js';
import FollowerMedalPreview from './FollowerMedalPreview.jsx';
import {followerTraining,formationFollower} from './games/star-breaker/core/growthV31.js';
import {followerSlotChoices,promotedSlotCandidates} from './followerHangarV93.js';

const texts={
 ko:['승급 부하','장착 가능','이 칸에 장착 중','장착 불가','번 영역','번 칸 장착 중'],
 en:['Promoted followers','Available','Equipped here','Unavailable','Area','Slot'],
 ja:['昇格済み','装備可能','ここに装備中','装備不可','エリア','枠'],
 'zh-CN':['已晋升随从','可装配','已装配于此','不可装配','区域','槽位'],
 es:['Ascendidos','Disponible','En este espacio','No disponible','Área','Espacio'],
 fr:['Promus','Disponible','Équipé ici','Indisponible','Zone','Emplacement'],
 de:['Befördert','Verfügbar','Hier ausgerüstet','Nicht verfügbar','Bereich','Platz'],
 pt:['Promovidos','Disponível','Equipado aqui','Indisponível','Área','Espaço'],
};
const rankLabel=(rank,locale)=>locale==='ko'?rank+'승급':'R'+rank;
export default function FollowerSlotPicker({growth,selection,locale,disabled,onClose,onAssign,onRemove,trainingFollower}){
 const panel=useRef(null),id=useId(),latestClose=useRef(onClose);
 latestClose.current=onClose;
 const [open,setOpen]=useState(null),slotIndex=selection?.slot;
 const choices=useMemo(()=>selection?followerSlotChoices(growth,slotIndex,trainingFollower):[],[growth,slotIndex,trainingFollower,Boolean(selection)]);
 const ranked=useMemo(()=>selection&&!trainingFollower?new Map(choices.map(({type})=>[type.id,promotedSlotCandidates(growth,slotIndex,type.id)])):new Map(),[growth,slotIndex,trainingFollower,choices]);
 const expanded=open?.selection===selection?open.type:null;
 useEffect(()=>{
  if(!selection)return;
  const cancel=event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();latestClose.current();}};
  const resize=()=>latestClose.current();
  document.addEventListener('keydown',cancel,true);window.addEventListener('resize',resize);
  panel.current?.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
  return ()=>{
   document.removeEventListener('keydown',cancel,true);window.removeEventListener('resize',resize);
   if(selection.anchor?.isConnected)selection.anchor.focus({preventScroll:true});
  };
 },[selection]);
 if(!selection)return null;
 const {slot,x,y}=selection,copy=texts[locale]??texts.en;
 const area=Math.floor(slot/3)+1,number=slot%3+1;
 const title=locale==='ko'?area+'번 영역 · '+number+'번 칸':'Area '+area+' · Slot '+number;
 const parentWidth=document.documentElement.clientWidth||window.innerWidth,parentHeight=window.innerHeight;
 const width=Math.min(324,parentWidth-20),left=Math.max(10,Math.min(x-width/2,parentWidth-width-10));
 const above=y+145>parentHeight&&y>parentHeight/2;
 const edge=above?Math.min(parentHeight-8,Math.max(130,y-13)):Math.max(8,Math.min(y+13,parentHeight-145));
 const maxHeight=above?edge-8:parentHeight-edge-8;
 const position=above?{bottom:parentHeight-edge}:{top:edge};
 const expandedChoice=choices.find(choice=>choice.type.id===expanded);
 const where=index=>locale==='ko'?`${Math.floor(index/3)+1}${copy[4]} · ${index%3+1}${copy[5]}`:`${copy[4]} ${Math.floor(index/3)+1} · ${copy[5]} ${index%3+1}`;
 return createPortal(<div className="sr93-follower-picker-layer" {...backdropDismiss(onClose)}>
  <div className="sr93-follower-picker sr194-follower-picker" role="group" aria-labelledby={id} ref={panel} data-picker-slot={slot+1} style={{left,...position,width,maxHeight,'--pointer':Math.max(12,Math.min(x-left,width-12))+'px'}} data-above={above||undefined}>
   <strong id={id}>{title}</strong>
   <div className="sr93-follower-picker-options">
    {choices.map(({type,selected,enabled,other,id:unitId})=>{
     const unit=formationFollower(growth,unitId),{rank,level}=followerTraining(unit);
     const typeName=translate(type.name,locale),stats=rankLabel(rank,locale)+' · Lv.'+level;
     const note=other>=0?where((area-1)*3+other):!enabled?copy[3]:'';
     const name=typeName+' · '+stats+(note?' · '+note:'');
     const canExpand=Boolean(ranked.get(type.id)?.length);
     return <div className="sr194-choice" key={type.id} data-selected={selected||undefined} data-expanded={expanded===type.id||undefined}>
      <button type="button" aria-label={name} aria-pressed={selected} title={name} disabled={disabled||!enabled||Boolean(trainingFollower&&unitId!==trainingFollower)} data-follower-choice={type.id} onClick={()=>onAssign(type.id)}>
       <FollowerMedalPreview type={type.id} rank={rank}/>
       <small>{typeName}</small>
       <span className="sr194-rank-line"><b data-promoted={rank>0||undefined}>{rankLabel(rank,locale)}</b><span>Lv.{level}</span></span>
       {other>=0&&<i aria-hidden="true">{other+1}</i>}
      </button>
      {canExpand?<button type="button" className="sr194-expand" data-expand-promoted={type.id} aria-label={typeName+' · '+copy[0]} aria-expanded={expanded===type.id} aria-controls={id+'-promoted'} onClick={()=>setOpen(expanded===type.id?null:{selection,type:type.id})}>{expanded===type.id?'⌃':'⌄'}</button>:<span className="sr194-expand-space" aria-hidden="true"/>}
     </div>;
    })}
    <button type="button" aria-label={followerText('unequip',locale)} title={followerText('unequip',locale)} data-follower-remove disabled={disabled||!growth.formation[slot]} onClick={onRemove}>×</button>
   </div>
   {expandedChoice&&<div className="sr194-promoted" id={id+'-promoted'}>
    <h3>{translate(expandedChoice.type.name,locale)} · {copy[0]} <small>{ranked.get(expanded).length}</small></h3>
    <div className="sr194-promoted-scroll">
    {ranked.get(expanded).map(row=><button key={row.id} type="button" disabled={disabled||!row.enabled} data-promoted-instance={row.id} onClick={()=>onAssign(expanded,row.id)}>
      <FollowerMedalPreview type={expanded} rank={row.rank}/>
      <span><b>{rankLabel(row.rank,locale)}</b> · Lv.{row.level}</span>
      <small>{row.fitted===slot?copy[2]:row.fitted>=0?where(row.fitted):row.enabled?copy[1]:copy[3]}</small>
    </button>)}
    </div>
   </div>}
  </div>
 </div>,document.body);
}
