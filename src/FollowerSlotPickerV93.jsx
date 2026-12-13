import {backdropDismiss} from './backdropDismissV101.js';
import React,{useEffect,useId,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {translate} from './i18n.jsx';
import {followerText} from './FollowerStringsV54.js';
import FollowerMedalPreview from './FollowerMedalPreview.jsx';
import {followerTraining,formationFollower} from './games/star-breaker/core/growthV31.js';
import useAndroidBack from './useAndroidBack.js';
import {followerSlotChoices,slotFollowerCandidates} from './followerHangarV93.js';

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
const PAGE_SIZE=50;
const rankLabel=(rank,locale)=>locale==='ko'?rank+'승급':'R'+rank;
export default function FollowerSlotPicker({growth,selection,locale,disabled,onClose,onAssign,onRemove,trainingFollower,starterActive=false}){
 const panel=useRef(null),id=useId(),latestClose=useRef(onClose);
 latestClose.current=onClose;
 const dialog=useRef(null),scroll=useRef(null);
 const [open,setOpen]=useState(null),[page,setPage]=useState(0),slotIndex=selection?.slot;
 const choices=useMemo(()=>selection?followerSlotChoices(growth,slotIndex,trainingFollower):[],[growth,slotIndex,trainingFollower,Boolean(selection)]);
 const expanded=open?.selection===selection?open.type:null;
 const counts=useMemo(()=>{
  const result=new Map();
  if(selection&&!starterActive&&!trainingFollower)for(const {type} of growth.followers)result.set(type,(result.get(type)??0)+1);
  return result;
 },[Boolean(selection),starterActive,trainingFollower,growth.followers]);
 const rows=useMemo(()=>expanded?slotFollowerCandidates(growth,slotIndex,expanded):[],[growth,slotIndex,expanded]);
 const pages=Math.max(1,Math.ceil(rows.length/PAGE_SIZE)),safePage=Math.min(page,pages-1);
 const closeList=()=>{dialog.current?.close();setOpen(null);};
 useAndroidBack(48,()=>{if(!expanded)return false;closeList();return true;});
 useEffect(()=>{if(expanded&&dialog.current&&!dialog.current.open)dialog.current.showModal();},[expanded]);
 useEffect(()=>{if(scroll.current)scroll.current.scrollTop=0;},[expanded,safePage]);
 useEffect(()=>{
  if(!selection)return;
  const cancel=event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();if(dialog.current?.open){dialog.current.close();setOpen(null);}else latestClose.current();}};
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
     const canExpand=Boolean(counts.get(type.id));
     return <div className="sr194-choice" key={type.id} data-selected={selected||undefined} data-expanded={expanded===type.id||undefined}>
      <button type="button" aria-label={name} aria-pressed={selected} title={name} disabled={disabled||(!canExpand&&!enabled)||Boolean(trainingFollower&&unitId!==trainingFollower)} aria-haspopup={canExpand?'dialog':undefined} data-follower-choice={type.id} onClick={()=>{if(canExpand){setPage(0);setOpen({selection,type:type.id});}else onAssign(type.id);}}>
       <FollowerMedalPreview type={type.id} rank={rank}/>
       <small>{typeName}</small>
       <span className="sr194-rank-line"><b data-promoted={rank>0||undefined}>{rankLabel(rank,locale)}</b><span>Lv.{level}</span></span>
       {other>=0&&<i aria-hidden="true">{other+1}</i>}
       {canExpand&&<span className="sr194-card-chevron" aria-hidden="true">⌄</span>}
      </button>

     </div>;
    })}
    <button type="button" aria-label={followerText('unequip',locale)} title={followerText('unequip',locale)} data-follower-remove disabled={disabled||!growth.formation[slot]} onClick={onRemove}>×</button>
   </div>
  </div>
  {expandedChoice&&<dialog ref={dialog} className="sr72-quick-dialog sr161-follower-material-modal sr-follower-type-dialog"
    aria-labelledby={id+'-type'} onCancel={event=>{event.preventDefault();closeList();}} {...backdropDismiss(closeList,true)}>
   <div className="sr72-quick-shell">
    <header><h2 id={id+'-type'}>{translate(expandedChoice.type.name,locale)} · {translate('선택',locale)}</h2>
     <button type="button" autoFocus aria-label={translate('닫기',locale)} onClick={closeList}>×</button></header>
    <div className="sr72-quick-pane sr-follower-type-pane">
     <p>{title} <b>{rows.length.toLocaleString(locale)}</b></p>
     <div className="sr160-training-dialog sr-follower-type-body">
      <div className="sr160-material-rows" ref={scroll}>
       <ul className="sr161-tile-grid">
        {rows.slice(safePage*PAGE_SIZE,(safePage+1)*PAGE_SIZE).map(row=>{
         const note=row.fitted===slot?copy[2]:row.fitted>=0?where(row.fitted):row.enabled?'':copy[3];
         const typeName=translate(expandedChoice.type.name,locale),label=[typeName,rankLabel(row.rank,locale),'Lv.'+row.level,note].filter(Boolean).join(' · ');
         return <li key={row.id}><button type="button" className="sr161-tile" disabled={disabled||!row.enabled} aria-label={label} title={label}
           data-follower-select-instance={row.id} data-fitted-slot={row.fitted>=0?row.fitted+1:undefined} onClick={()=>onAssign(expanded,row.id)}>
          <span className="sr161-portrait"><FollowerMedalPreview type={expanded} rank={row.rank}/>
           {row.rank>0&&<span className="sr161-rank">{row.rank}</span>}
           {row.fitted>=0&&<span className="sr161-mark">{row.fitted===slot?'✓':Math.floor(row.fitted/3)+1+'·'+(row.fitted%3+1)}</span>}
          </span>
          <strong>{typeName}</strong><small>Lv.{row.level}</small>
         </button></li>;
        })}
       </ul>
      </div>
     </div>
     {pages>1&&<nav className="sr169-material-pages">
      <button type="button" disabled={safePage===0} aria-label={translate('이전',locale)+' · '+safePage.toLocaleString(locale)} onClick={()=>setPage(safePage-1)}>‹</button>
      <span aria-live="polite">{safePage+1} / {pages}</span>
      <button type="button" disabled={safePage===pages-1} aria-label={translate('다음',locale)+' · '+(safePage+2).toLocaleString(locale)} onClick={()=>setPage(safePage+1)}>›</button>
     </nav>}
    </div>
   </div>
  </dialog>}
 </div>,document.body);
}
