import {FollowerBulkControls} from './FollowerBulkDrawV79.jsx';
import React,{useEffect,useId,useLayoutEffect,useRef,useState} from 'react';
import {localized,translate} from './i18n.jsx';
import {SLOT_LAYOUTS,SLOT_GRADES,GACHA_COST,getSlotLayout,layoutArcs,slotLayoutColor,slotGrade,slotCopyKey,slotCoverage,slotMaterialXp,slotEnhanceCost,slotMultiplier,SLOT_REINFORCE_MAX,slotItemTier,sameSlotLayoutType} from './games/star-breaker/core/slotLayouts.js';
import './SlotLayoutsV56.css';
import useAndroidBack from './useAndroidBack.js';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';
import {slotInventoryPage} from './slotInventoryUiV85.js';

const TAU=2*Math.PI;
const collectionTints=['#91acce','#829ab9','#a0b8d3'];
export function SlotLayoutMap({ids,layer=null,selected=null,numbered=false,faceOnly=false,followerColors=null,collectionTint=false}){
 const point=(r,a)=>[120+r*Math.cos(a),110+r*Math.sin(a)].join(',');
 return <svg className={numbered?'sr41-orbit-map':'sr56-preview-map'} viewBox="0 0 240 220" aria-hidden="true">
  {(layer===null?[0,1]:[layer]).map(i=>{
   const outer=layer!==null?96:i?96:55,inner=layer!==null?69:i?62:30,r=(inner+outer)/2;
   return <g key={i}>
    <circle cx="120" cy="110" r={r} fill="none" stroke="#8997ad" strokeOpacity=".55" strokeWidth="2.5" strokeDasharray="5 5"/>
    {layoutArcs(ids,i).map(({slot,lo,hi,angle,length})=>{
     const start=lo+.014,end=hi-.014,large=length>6?1:0,c=collectionTint?collectionTints[slot%3]:followerColors?(followerColors[slot]||'#698299'):slotLayoutColor(slot);
     const d='M'+point(outer,start)+' A'+outer+','+outer+' 0 '+large+' 1 '+point(outer,end)
      +' L'+point(inner,end)+' A'+inner+','+inner+' 0 '+large+' 0 '+point(inner,start)+' Z';
     return <g key={slot} data-formation-slot={numbered?slot+1:undefined} data-sector-color={c}>
      {length===12
       ?<circle cx="120" cy="110" r={r} fill="none" stroke={c} strokeOpacity={numbered?(selected===slot?.86:.58):.9} strokeWidth={outer-inner}/>
       :<path d={d} fill={c} fillOpacity={numbered?(selected===slot?.86:.58):.9} stroke={c} strokeWidth={selected===slot?2.5:1}/>}
      {!faceOnly&&<text x={120+r*Math.cos(angle)} y={114+r*Math.sin(angle)} textAnchor="middle" fill={numbered?'#fff':'#0a172b'} fontSize={numbered?'13':'14'} fontWeight="bold">{numbered?slot+1:length}</text>}
     </g>;
    })}
    {layer!==null&&Array.from({length:12},(_,k)=>{const a=k*TAU/12-Math.PI/2,[x1,y1]=point(outer+3,a).split(','),[x2,y2]=point(outer+(k===0?9:6),a).split(',');return <line key={k} x1={x1} x2={x2} y1={y1} y2={y2} stroke={k===0?'#edd6a4':'#8796ac'} strokeWidth={k===0?2.5:1.2}/>;})}
   </g>;
  })}
  {layer===null&&<path d="M120 8v9" stroke="#edd6a4" strokeWidth="2.5"/>}
  <circle cx="120" cy="110" r={numbered?18:5} fill={numbered?'#18537b':'#e4cc97'} stroke={numbered?'#75dcff':'none'} strokeWidth="2"/>
  {numbered&&<circle cx="120" cy="110" r="8" fill="#78e2ff"/>}
 </svg>;
}
const areaNames={
 ko:['1번 슬롯','2번 슬롯'],en:['Area 1','Area 2'],ja:['エリア 1','エリア 2'],'zh-CN':['区域 1','区域 2'],
 es:['Área 1','Área 2'],fr:['Zone 1','Zone 2'],de:['Bereich 1','Bereich 2'],pt:['Área 1','Área 2'],
};
export function SlotAreaSelector({locale='ko',layer,onLayerChange,current=[],copies=[],levels,outerLevels,hideLevels=false,summaries}){
 const labels=hideLevels&&locale==='ko'?['1번 영역','2번 영역']:areaNames[locale]??areaNames.en;
 return <div className="sr57-ring-options sr85-ring-options" role="group" aria-label={translate('장착할 영역',locale)}>
  {labels.map((label,i)=><button key={i} type="button" data-ring-index={i} aria-pressed={i===layer} onClick={()=>onLayerChange(i)}>
   <strong>{label}</strong>
   {summaries&&<small>{summaries[i]}</small>}
   {!hideLevels&&current[i]&&<small>Lv.{(i?outerLevels:levels)?.[slotCopyKey(current[i],copies[i])]||0}</small>}
  </button>)}
 </div>;
}
const isOwned=(stock,id,copy)=>Number.isInteger(copy)&&copy>=0&&copy<(stock?.[id]??0);
const copyText={
 ko:{equipped:'장착 슬롯',lock:'잠금',unlock:'잠금 해제',empty:'빈 슬롯',equip:n=>n+'번에 장착',drawLv:'뽑기 레벨',promotion:'승급',tier:n=>n+'단계',max:'최고 단계',reinforce:'강화',materials:'강화 재료 선택',pending:'선택한 재료는 강화에 사용되며 되돌릴 수 없습니다.',selected:'선택',xp:'강화 경험치',confirm:'재료 사용',noMaterials:'사용 가능한 재료가 없습니다.'},
 en:{equipped:'Equipped slots',lock:'Lock',unlock:'Unlock',empty:'Empty',equip:n=>'Equip in '+n,drawLv:'Draw level',promotion:'Promote',tier:n=>'Tier '+n,max:'Max tier',reinforce:'Reinforce',materials:'Select materials',pending:'The selected slots will be consumed. This cannot be undone.',selected:'Selected',xp:'Reinforcement XP',confirm:'Use materials',noMaterials:'No eligible materials.'},
 ja:{equipped:'装着中',lock:'ロック',unlock:'ロック解除',empty:'空きスロット',equip:n=>n+'番に装着',drawLv:'抽選レベル',promotion:'昇格',tier:n=>n+'段階',max:'最高段階',reinforce:'強化',materials:'強化素材を選択',pending:'選択したスロットは消費され、元に戻せません。',selected:'選択',xp:'強化経験値',confirm:'素材を使う',noMaterials:'使用できる素材はありません。'},
 'zh-CN':{equipped:'已装备槽位',lock:'锁定',unlock:'解锁',empty:'空槽位',equip:n=>'装备到 '+n+' 号位',drawLv:'抽取等级',promotion:'升阶',tier:n=>n+' 阶',max:'最高阶',reinforce:'强化',materials:'选择强化材料',pending:'选中的槽位将被消耗，此操作无法撤销。',selected:'已选',xp:'强化经验',confirm:'使用材料',noMaterials:'没有可用材料。'},
 es:{equipped:'Ranuras equipadas',lock:'Bloquear',unlock:'Desbloquear',empty:'Ranura vacía',equip:n=>'Equipar en '+n,drawLv:'Nivel de sorteo',promotion:'Ascender',tier:n=>'Rango '+n,max:'Rango máximo',reinforce:'Reforzar',materials:'Elegir materiales',pending:'Las ranuras seleccionadas se consumirán. No se puede deshacer.',selected:'Seleccionados',xp:'EXP de refuerzo',confirm:'Usar materiales',noMaterials:'No hay materiales disponibles.'},
 fr:{equipped:'Emplacements équipés',lock:'Verrouiller',unlock:'Déverrouiller',empty:'Emplacement vide',equip:n=>'Équiper en '+n,drawLv:'Niveau de tirage',promotion:'Promouvoir',tier:n=>'Rang '+n,max:'Rang maximal',reinforce:'Renforcer',materials:'Choisir les matériaux',pending:'Les emplacements choisis seront consommés. Cette action est irréversible.',selected:'Sélection',xp:'EXP de renfort',confirm:'Utiliser les matériaux',noMaterials:'Aucun matériau disponible.'},
 de:{equipped:'Ausgerüstete Slots',lock:'Sperren',unlock:'Entsperren',empty:'Freier Slot',equip:n=>'In '+n+' ausrüsten',drawLv:'Ziehungsstufe',promotion:'Aufsteigen',tier:n=>'Rang '+n,max:'Höchster Rang',reinforce:'Verstärken',materials:'Material auswählen',pending:'Die gewählten Slots werden verbraucht. Das ist nicht rückgängig zu machen.',selected:'Ausgewählt',xp:'Verstärkungs-EP',confirm:'Material verwenden',noMaterials:'Kein geeignetes Material.'},
 pt:{equipped:'Espaços equipados',lock:'Bloquear',unlock:'Desbloquear',empty:'Espaço vazio',equip:n=>'Equipar em '+n,drawLv:'Nível de sorteio',promotion:'Promover',tier:n=>'Grau '+n,max:'Grau máximo',reinforce:'Reforçar',materials:'Escolher materiais',pending:'Os espaços escolhidos serão consumidos. Não é possível desfazer.',selected:'Selecionados',xp:'EXP de reforço',confirm:'Usar materiais',noMaterials:'Nenhum material disponível.'},
};
const oddsCopy={
 ko:['확률 보기','등급별 확률','해금 조건','다음 해금','다음 승급','최대 레벨'],
 en:['View odds','Odds by grade','Unlock requirement','Next unlock','Next promotion','Max level'],
 ja:['確率を見る','等級別の確率','解放条件','次の解放','次の昇格','最大レベル'],
 'zh-CN':['查看概率','各品质概率','解锁条件','下次解锁','下次升阶','最高等级'],
 es:['Ver probabilidades','Probabilidades por grado','Requisito','Próximo desbloqueo','Próximo ascenso','Nivel máximo'],
 fr:['Voir les probabilités','Probabilités par grade','Condition','Prochain déblocage','Prochaine promotion','Niveau maximal'],
 de:['Chancen anzeigen','Chancen je Rang','Voraussetzung','Nächste Freischaltung','Nächster Aufstieg','Höchststufe'],
 pt:['Ver probabilidades','Probabilidades por grau','Requisito','Próximo desbloqueio','Próxima promoção','Nível máximo'],
};
function LockGlyph({unlocked=false}){return <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6"/><path d={unlocked?"M5 7V5a3 3 0 0 1 6 0":"M5 7V5a3 3 0 0 1 6 0v2"} stroke="currentColor" strokeWidth="1.6"/></svg>;}
export function HangarDrawControls({locale,balance,price,batch,onCount,disabled,onDraw,follower=false}){
 const t=key=>translate(key,locale),total=batch*price,form=n=>(Number(n)||0).toLocaleString(locale);
 const priceLabel=t(follower?'부하 호출 · 칩 {count}개':'부하 슬롯 뽑기 · 조각 {count}개').replace('{count}',form(total));
 return <div className="sr101-hangar-draw-controls">
  <b className="sr101-draw-wallet" aria-label={t(follower?'부하 호출 칩':'부하 슬롯 조각')}>◇ {form(balance)}</b>
  <button type="button" className="sr101-hangar-draw-primary" data-slot-draw={!follower||undefined}
   data-follower-egg-draw={follower||undefined} aria-label={priceLabel} disabled={disabled||balance<total} onClick={()=>onDraw(batch)}>
   <span>{follower?t('부하 뽑기'):locale==='ko'?'부하 슬롯 뽑기':priceLabel.split(' · ')[0]}</span><small>◇ {form(total)}</small>
  </button>
  <FollowerBulkControls locale={locale} balance={balance} price={price} count={batch} onCount={onCount} disabled={disabled}/>
 </div>;
}
function SlotLayouts({open=false,locale='ko',current=[],copies=[],levels,stock,locks,shards=0,drawStatus,drawOdds=[],getUpgradeQuote,duplicateQuote,batchQuote,onDuplicateReinforce,onBatchReinforce,onEquip,canEquip,onUnequip,pickGradeMaterials,equipDisplaces,onToggleLock,onDraw,onPromote,onReinforce,followerColors,disabled,drawCost=GACHA_COST}){
 const [batch,setBatch]=useState(1),[detail,setDetail]=useState(null),[grade,setGrade]=useState(null),[confirmArea,setConfirmArea]=useState(null);
 const [quick,setQuick]=useState(null),[bulkReview,setBulkReview]=useState(null),[bulkStatus,setBulkStatus]=useState(null);
 const [groupId,setGroupId]=useState(null),[copyPage,setCopyPage]=useState(0),[targetArea,setTargetArea]=useState(null),[gradeHint,setGradeHint]=useState(null);
 const [picking,setPicking]=useState(false),[materials,setMaterials]=useState([]),[confirmMaterials,setConfirmMaterials]=useState(false),[materialPage,setMaterialPage]=useState(0);
 const [gradeOpen,setGradeOpen]=useState(false),[oddsOpen,setOddsOpen]=useState(false);
 const filterRef=useRef(null),filterButton=useRef(null),oddsButton=useRef(null),filterId=useId();
 const listRef=useRef(null),materialList=useRef(null),lastFocus=useRef(null),returnToList=useRef(false);
 const t=key=>translate(key,locale),count=n=>(Number(n)||0).toLocaleString(locale),c=copyText[locale]??copyText.en;
 const [oddsLabel,oddsTitle,unlockLabel,nextLabel,,maxLevelLabel]=oddsCopy[locale]??oddsCopy.en;
 const gradeName=g=>t(SLOT_GRADES[g]?.name??'전체');
 const nextGrade=drawOdds.find(row=>!row.unlocked);
 const percent=new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:9});
 const probability=value=>percent.format(value||0);
 const unlockInfo=row=>c.tier(row.unlockTier)+' · Lv.'+count(row.unlockLevel);
 const itemText=item=>t(item.name)+(slotItemTier(item)?' · '+c.tier(slotItemTier(item)):'');
 const closeFilter=()=>{setGradeOpen(false);filterButton.current?.focus({preventScroll:true});};
 useAndroidBack(49,()=>{if(!open||!gradeOpen)return false;closeFilter();return true;});
 const closeOdds=()=>{setOddsOpen(false);requestAnimationFrame(()=>oddsButton.current?.focus({preventScroll:true}));};
 const area=locale==='ko'?['1번 영역','2번 영역']:areaNames[locale]??areaNames.en;
 const inventory=stock??{};
 const pinned=[0,1].map(i=>({item:current[i]&&isOwned(inventory,current[i],copies[i]??0)?getSlotLayout(current[i]):null,copy:copies[i]??0}));
 const omit=pinned.flatMap(({item,copy})=>item?[{id:item.id,copy}]:[]);
 const groups=SLOT_LAYOUTS.filter(item=>inventory[item.id]>0&&(grade===null||slotCoverage(item)===grade))
  .sort((a,b)=>slotItemTier(b)-slotItemTier(a)||slotCoverage(b)-slotCoverage(a));
 const groupedCopies=groupId?slotInventoryPage({[groupId]:inventory[groupId]},copyPage):null;
 const ko=locale==='ko';
 const canUseArea=(i,id,copy)=>typeof canEquip!=='function'||canEquip(i,id,copy);
 const lockedByOtherArea=(i,id)=>sameSlotLayoutType(current[1-i],id);
 const levelFor=(id,copy)=>levels?.[slotCopyKey(id,copy)]??0;
 const bestLevels=new Map();
 for(const [key,value] of Object.entries(levels??{})){
  const [id,copy]=key.split(':');
  if(isOwned(inventory,id,Number(copy))&&value>(bestLevels.get(id)?.level??0))bestLevels.set(id,{copy:Number(copy),level:value});
 }
 const beginChoose=i=>{setDetail(null);setConfirmArea(null);setTargetArea(i);setGrade(null);listRef.current?.focus({preventScroll:true});};
 const closeGroup=()=>{setGroupId(null);requestAnimationFrame(()=>lastFocus.current?.focus({preventScroll:true}));};
 useAndroidBack(46,()=>{if(!open||targetArea===null)return false;setTargetArea(null);return true;});
 const quickItem=quick?getSlotLayout(quick.id):null,quickQuote=quickItem?duplicateQuote?.(quick.id,quick.copy):null;
 const closeQuick=()=>{setQuick(null);requestAnimationFrame(()=>lastFocus.current?.focus({preventScroll:true}));};
 const isLocked=(id,copy)=>locks?.[slotCopyKey(id,copy)]===true;
 const detailItem=detail&&isOwned(inventory,detail.id,detail.copy)?getSlotLayout(detail.id):null;
 const detailKey=detailItem?slotCopyKey(detail.id,detail.copy):null;
 const detailGrade=detailItem&&slotGrade(detailItem);
 const detailLevel=detailKey?(levels?.[detailKey]||0):0;
 const equippedArea=detailItem?pinned.findIndex(({item,copy})=>item?.id===detail.id&&copy===detail.copy):-1;
 const detailLocked=detailItem&&isLocked(detail.id,detail.copy);
 const quote=detailItem?getUpgradeQuote?.(detail.id,detail.copy):null;
 const canMaterial=(id,copy)=>Boolean(detail&&isOwned(inventory,id,copy)&&!isLocked(id,copy)&&
  !(id===detail.id&&copy===detail.copy)&&!omit.some(p=>p.id===id&&p.copy===copy));
 const lockOmissions=picking?Object.entries(locks??{}).flatMap(([key,v])=>{const [id,raw]=key.split(':');return v?[{id,copy:Number(raw)}]:[]}):[];
 const materialSheet=picking?slotInventoryPage(inventory,materialPage,null,[...omit,detail,...lockOmissions]):null;
 const chosen=materials.filter(m=>canMaterial(m.id,m.copy));
 const materialTotal=chosen.reduce((sum,m)=>sum+slotMaterialXp(getSlotLayout(m.id)),0);
 const projected=quote&&picking?{level:quote.level,xp:quote.xp+materialTotal}:null;
 for(;projected&&projected.level<SLOT_REINFORCE_MAX&&projected.xp>=slotEnhanceCost(projected.level);projected.level++)projected.xp-=slotEnhanceCost(projected.level);
 const viewDetail=(event,item,copy)=>{if(event?.currentTarget)lastFocus.current=event.currentTarget;setGroupId(null);setDetail({id:item.id,copy});setConfirmArea(null);setPicking(false);setMaterials([]);setGradeHint(null);setConfirmMaterials(false);};
 const back=()=>{if(detail)returnToList.current=true;setDetail(null);setConfirmArea(null);setPicking(false);setMaterials([]);setGradeHint(null);setConfirmMaterials(false);};
 const goBack=()=>{if(confirmArea!==null)setConfirmArea(null);else if(confirmMaterials)setConfirmMaterials(false);else if(picking){setPicking(false);setMaterials([]);}else back();};
 const equip=layer=>{if(!canUseArea(layer,detail.id,detail.copy))return;onEquip(layer,detail.id,detail.copy);setTargetArea(null);back();};
 const requestEquip=layer=>{if(equipDisplaces?.(layer,detail.id,detail.copy))setConfirmArea(layer);else equip(layer);};
 useLayoutEffect(()=>{if(open&&!detailItem&&returnToList.current){returnToList.current=false;
   const node=lastFocus.current;
   if(node?.isConnected)node.focus({preventScroll:true});else listRef.current?.focus({preventScroll:true});
  }},[open,detailItem]);
 useLayoutEffect(()=>{if(!open&&detail)setDetail(null);},[open,detail]);
 useEffect(()=>{
  if(!open){setGradeOpen(false);setOddsOpen(false);setGroupId(null);setTargetArea(null);setQuick(null);setBulkReview(null);setBulkStatus(null);}
 },[open]);
 useEffect(()=>{
  if(!open||!gradeOpen)return;
  const outside=e=>{if(!filterRef.current?.contains(e.target))setGradeOpen(false);};
  const escape=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeFilter();}};
  document.addEventListener('pointerdown',outside,true);
  document.addEventListener('keydown',escape,true);
  return ()=>{document.removeEventListener('pointerdown',outside,true);document.removeEventListener('keydown',escape,true);};
 },[open,gradeOpen]);
 const selectGrade=key=>{closeFilter();setGrade(key);if(listRef.current)listRef.current.scrollTop=0;};
 const pageTo=(next,material=false)=>{(material?setMaterialPage:setCopyPage)(next);const el=material?materialList.current:listRef.current;if(el)el.scrollTop=0;};
 const pager=(s,material=false)=>s.pages>1&&<div className="sr72-pager"><button type="button" disabled={s.index===0} onClick={()=>pageTo(s.index-1,material)} aria-label={t('이전')}>‹</button><span>{s.index+1} / {s.pages}</span><button type="button" disabled={s.index+1===s.pages} onClick={()=>pageTo(s.index+1,material)} aria-label={t('다음')}>›</button></div>;
 const tile=({item,copy,key},material=false)=>{
  const {id,name}=item,g=slotGrade(item),locked=isLocked(id,copy),selected=material&&chosen.some(v=>v.id===id&&v.copy===copy);
  const xp=material?slotMaterialXp(item):0,level=levels?.[key]??0,areaIndex=pinned.findIndex(p=>p.item?.id===id&&p.copy===copy);
  return <button type="button" key={key} className="sr85-slot-copy sr96-slot-frame" data-slot-layout={id} data-slot-copy={copy} data-slot-grade={slotCoverage(item)} data-slot-locked={locked||undefined}
   aria-pressed={material?selected:undefined} style={{'--layout-ink':g.color}}
   aria-label={t(g.name)+' · '+t(name)+' · #'+(copy+1)+(locked?' · '+c.lock:'')+(material?' · +'+xp+' XP'+(level?' · Lv.'+level:''):'')}
   aria-haspopup={!material?'dialog':undefined} disabled={material&&!canMaterial(id,copy)}
   onClick={e=>{if(material){setGradeHint(null);setMaterials(values=>selected?values.filter(m=>m.id!==id||m.copy!==copy):values.length<2000?[...values,{id,copy}]:values);}else viewDetail(null,item,copy);}}>
   <SlotLayoutMap ids={[id,id]} layer={0} faceOnly followerColors={[]}/>{locked&&<LockGlyph/>}{material&&<span className="sr96-material-xp">+{xp}</span>}{(!material||level>0)&&<span className="sr96-material-level">Lv.{level}{!material&&areaIndex>=0?' · '+(areaIndex+1):''}</span>}
  </button>;
 };
 const hasMaterial=Boolean(quote?.canUpgrade);
 const title=picking?c.materials:detailItem?t(detailItem.name):t('부하 슬롯');
 return <>
  <section className="sr96-slot-window" data-slot-window aria-label={t('보유 슬롯')}>
   <div className="sr94-slot-equipped" role="group" aria-label={c.equipped}>
    {pinned.map(({item,copy},i)=><button type="button" key={i} className={item?'sr96-slot-frame':undefined} data-slot-pinned={i+1}
     style={item?{'--layout-ink':slotGrade(item).color}:undefined} data-slot-grade={item?slotCoverage(item):undefined}
     aria-haspopup={item?'dialog':undefined} aria-pressed={targetArea===i} data-slot-locked={item&&isLocked(item.id,copy)||undefined} data-empty={!item||undefined} onClick={e=>{if(item){setTargetArea(null);viewDetail(e,item,copy);}else beginChoose(i);}}>
      {item&&<SlotLayoutMap ids={[item.id,item.id]} layer={i} faceOnly followerColors={followerColors??[]}/>}
      <span><b>{area[i]}</b><small>{item?itemText(item):ko?'+ 장착':'+ Equip'}</small>{item&&<small data-slot-pinned-level>{c.reinforce} Lv.{count(levels?.[slotCopyKey(item.id,copy)]??0)}</small>}</span>
      {item&&isLocked(item.id,copy)&&<LockGlyph/>}
    </button>)}
   </div>
   <div className="sr97-slot-filter-line">
    {targetArea!==null&&<div className="sr99-slot-choose" role="status"><b>{area[targetArea]} {ko?'장착할 슬롯 선택':'· Choose a slot'}</b><button type="button" onClick={()=>setTargetArea(null)}>{t('취소')}</button></div>}
    <div className="sr97-slot-filter" ref={filterRef}>
     <button type="button" data-slot-filter ref={filterButton} aria-expanded={gradeOpen} aria-controls={filterId} aria-label={t('등급')+' · '+gradeName(grade)} onClick={()=>setGradeOpen(v=>!v)}>{gradeName(grade)} <span aria-hidden="true">▾</span></button>
     {gradeOpen&&<div className="sr97-slot-filter-menu" id={filterId} role="group" aria-label={t('등급')}>
      {[null,...Object.keys(SLOT_GRADES).map(Number)].map(id=><button key={id??'all'} type="button" data-slot-filter-grade={id??'all'} aria-pressed={grade===id} onClick={()=>selectGrade(id)}>{gradeName(id)}</button>)}
     </div>}
    </div>
   </div>
   <div className="sr94-slot-list" ref={listRef} tabIndex={-1} aria-label={t('보유 슬롯')}>
    <div className="sr99-slot-catalog">
    {groups.map(item=>{const id=item.id,g=slotGrade(item),total=inventory[id],upgrade=duplicateQuote?.(id),rank=upgrade?.level??bestLevels.get(id)?.level??0,mounted=pinned.findIndex(p=>p.item?.id===id),tier=slotItemTier(item),blocked=targetArea!==null&&(lockedByOtherArea(targetArea,id)||Array.from({length:Math.min(total,2)},(_,i)=>i).every(copy=>!canUseArea(targetArea,id,copy)));
     const available=upgrade?.available??0,needed=upgrade?.needed??0;
     return <button key={id} type="button" data-slot-group={id} data-slot-tier={tier} style={{'--layout-ink':g.color}}
      aria-label={t(g.name)+' · '+itemText(item)+' · '+count(total)+(mounted>=0?' · '+area[mounted]:'')} aria-haspopup="dialog"
      disabled={blocked} onClick={e=>{lastFocus.current=e.currentTarget;setCopyPage(0);
       if(targetArea===null&&upgrade){setQuick({id,copy:upgrade.copy,message:null});return;}
       if(total===1)viewDetail(e,item,0);else setGroupId(id);
      }}>
       <span className="sr99-slot-disc"><SlotLayoutMap ids={[id,id]} layer={0} faceOnly collectionTint/>{mounted>=0&&<b className="sr99-slot-mounted">{mounted+1} ✓</b>}{tier>0&&<b className="sr100-slot-tier" aria-label={c.tier(tier)}>{tier===2?'Ⅱ':'Ⅰ'}</b>}</span>
       <span className="sr99-slot-meta"><span>Lv.{rank}</span><b data-slot-held-needed title={ko?'보유 개수 / 강화에 필요한 개수':'Owned / needed to reinforce'}>{count(total)+'/'+(needed?count(needed):'MAX')}</b>{!!needed&&<progress aria-label={ko?'사용 가능한 강화 재료':'Eligible duplicate materials'} value={Math.min(available,needed)} max={needed}/>}</span>
     </button>;
    })}
    </div>
    {groups.length===0&&<small className="sr99-slot-empty">{ko?'보유한 슬롯이 없습니다.':'No slots owned.'}</small>}
   </div>
   <div className="sr101-hangar-draw" data-hangar-draw="slots" role="group">
    {drawStatus&&<div className="sr101-slot-progress">
     <div className="sr101-slot-progress-inner">
      <div className="sr101-slot-progress-text">
       <b data-slot-draw-level>{c.drawLv} Lv.{count(drawStatus.drawLevel)}</b>
       <span>{c.tier(drawStatus.drawTier)} <i aria-hidden="true">·</i> <b data-slot-draw-count>{drawStatus.drawXpTarget?count(drawStatus.drawXp)+' / '+count(drawStatus.drawXpTarget):maxLevelLabel}</b></span>
      </div>
      <progress aria-label={c.drawLv} value={drawStatus.drawXpTarget?drawStatus.drawXp:1} max={drawStatus.drawXpTarget||1}/>
     </div>
     {drawOdds.length>0&&<button type="button" data-slot-view-odds ref={oddsButton} aria-haspopup="dialog" onClick={()=>setOddsOpen(true)}>{oddsLabel}</button>}
    </div>}
    {drawStatus&&nextGrade&&<small data-slot-next-unlock>{nextLabel} · {gradeName(nextGrade.grade)} Lv.{count(nextGrade.unlockLevel)}</small>}
    <div className="sr101-slot-extra">
     {batchQuote&&<button type="button" className="sr101-slot-batch" data-slot-batch-reinforce disabled={disabled} onClick={()=>{setBulkStatus(null);setBulkReview(batchQuote());}}>{ko?'일괄 강화':'Batch reinforce'}</button>}
     {drawStatus?.canPromote&&<button type="button" data-slot-promote disabled={disabled||!onPromote} onClick={onPromote}>{c.promotion}</button>}
    </div>
    <HangarDrawControls locale={locale} balance={shards} price={drawCost} batch={batch} onCount={setBatch} onDraw={onDraw} disabled={disabled}/>
   </div>
  </section>
  <FacilityQuickDialog open={open&&oddsOpen} onClose={closeOdds} title={oddsTitle} locale={locale}>
   <div className="sr97-slot-odds-list" data-slot-odds>
    {drawOdds.map(row=><section key={row.grade} data-slot-odds-grade={row.grade} data-unlocked={row.unlocked}>
     <h3 style={{color:SLOT_GRADES[row.grade]?.color}}><span>{gradeName(row.grade)}</span><strong>{probability(row.probability)}</strong></h3>
     {!row.unlocked&&<small>{unlockLabel}: {unlockInfo(row)}</small>}
     <ul>{row.outcomes.map(item=><li key={item.id} data-slot-odds-layout={item.id}>
      <SlotLayoutMap ids={[item.id,item.id]} layer={0} faceOnly followerColors={[]}/>
      <span>{itemText(getSlotLayout(item.id))}</span><strong>{probability(item.probability)}</strong>
     </li>)}</ul>
    </section>)}
   </div>
  </FacilityQuickDialog>
  <FacilityQuickDialog open={open&&Boolean(quickItem)} onClose={closeQuick} title={quickItem?itemText(quickItem):c.reinforce} locale={locale} hideHeaderClose>
   {quickItem&&quickQuote&&<div className="sr100-slot-quick" data-slot-quick-reinforce>
    <div className="sr99-slot-disc sr100-slot-quick-icon" style={{'--layout-ink':slotGrade(quickItem).color}}>
     <SlotLayoutMap ids={[quick.id,quick.id]} layer={0} faceOnly followerColors={[]}/>
    </div>
    <b>Lv.{quickQuote.level}{quickQuote.used>0?' → Lv.'+quickQuote.nextLevel:''}</b>
    <small>{quickQuote.needed?(ko?'사용 가능 ':'Available ')+count(quickQuote.available)+' / '+count(quickQuote.needed):(ko?'최대 강화':'Max reinforcement')}</small>
    {quick.message&&<small role="status" data-slot-quick-result>{quick.message}</small>}
    <button type="button" className="sr100-slot-commit" data-slot-quick-commit autoFocus disabled={disabled||!quickQuote.used||!onDuplicateReinforce} onClick={()=>{
     const next=onDuplicateReinforce(quick.id,quick.copy,quickQuote);
     if(next)setQuick({id:quick.id,copy:next.copy,message:ko?count(next.used)+'개 사용 · Lv.'+next.nextLevel:'Used '+count(next.used)+' · Lv.'+next.nextLevel});
    }}>{c.reinforce}</button>
    <button type="button" className="sr100-slot-close" onClick={closeQuick}>{t('닫기')}</button>
   </div>}
  </FacilityQuickDialog>
  <FacilityQuickDialog open={open&&Boolean(bulkReview)} onClose={()=>setBulkReview(null)} title={ko?'일괄 강화':'Batch reinforce'} locale={locale} hideHeaderClose>
   {bulkReview&&<div className="sr100-slot-quick sr100-slot-batch-sheet">
    {bulkStatus?<b role="status">{bulkStatus}</b>:bulkReview.total>0?<><b>{ko?'슬롯 '+count(bulkReview.rows.length)+'종 · 재료 '+count(bulkReview.total)+'개 사용':count(bulkReview.rows.length)+' designs · Use '+count(bulkReview.total)+' materials'}</b>
     <div className="sr100-slot-batch-preview">{bulkReview.rows.map(row=><div key={row.id}><span>{itemText(getSlotLayout(row.id))}</span><b>Lv.{row.level} → {row.nextLevel} · −{count(row.used)}</b></div>)}</div>
     <button type="button" className="sr100-slot-commit" data-slot-batch-commit disabled={disabled||!onBatchReinforce} onClick={()=>{
      const result=onBatchReinforce(bulkReview);
      if(result)setBulkStatus(ko?count(result.rows.length)+'종 강화 완료 · '+count(result.total)+'개 사용':'Reinforced '+count(result.rows.length)+' designs · Used '+count(result.total));
      else {setBulkReview(batchQuote());}
     }}>{c.reinforce}</button></>:<small>{ko?'강화할 수 있는 슬롯이 없습니다.':c.noMaterials}</small>}
    <button type="button" className="sr100-slot-close" onClick={()=>setBulkReview(null)}>{t('닫기')}</button>
   </div>}
  </FacilityQuickDialog>
  <FacilityQuickDialog open={open&&Boolean(groupId)} onClose={closeGroup} title={t(getSlotLayout(groupId)?.name??'부하 슬롯')} locale={locale}>
   {groupedCopies&&<><p className="sr99-slot-copy-heading">{ko?'장착하거나 강화할 슬롯을 선택하세요.':'Select an individual slot to equip or reinforce.'}</p>{pager(groupedCopies)}
    <div className="sr85-slot-copy-grid">{groupedCopies.copies.map(entry=>tile(entry))}</div></>}
  </FacilityQuickDialog>
  <FacilityQuickDialog open={open&&Boolean(detailItem)} onClose={goBack} title={title} locale={locale}>
  {detailItem&&<article className="sr96-slot-detail" data-slot-detail={detailKey} data-equipped={equippedArea>=0} data-slot-grade={slotCoverage(detailItem)} style={{'--layout-ink':detailGrade.color}}>
   {!picking&&<>
    <button type="button" className="sr96-detail-lock" data-slot-lock aria-pressed={detailLocked} title={detailLocked?c.unlock:c.lock} aria-label={detailLocked?c.unlock:c.lock} disabled={disabled||!onToggleLock} onClick={()=>onToggleLock(detail.id,detail.copy,!detailLocked)}><LockGlyph unlocked={!detailLocked}/></button>
    <div className="sr96-slot-diagram sr96-slot-frame" data-slot-grade={slotCoverage(detailItem)}>
     <SlotLayoutMap ids={[detail.id,detail.id]} layer={Math.max(0,equippedArea)} faceOnly followerColors={equippedArea>=0?(followerColors??[]):[]}/>
    </div>
    <div className="sr96-slot-grade-label"><b>{t(detailGrade.name)}</b>{equippedArea>=0&&<small>{area[equippedArea]} · {t('장착 중')}</small>}</div>
    {!!quote&&<div className="sr96-slot-reinforce">
     <span>Lv.{detailLevel} · ×{slotMultiplier(detailLevel).toFixed(1)} <small>{quote.cost>0?count(quote.xp)+' / '+count(quote.cost)+' XP':'MAX'}</small></span>
     <button type="button" data-slot-reinforce disabled={disabled||!hasMaterial||!onReinforce||!(quote.cost>0)} onClick={()=>{setMaterials([]);setGradeHint(null);setMaterialPage(0);setPicking(true);}}>{c.reinforce}</button>
    </div>}
   </>}
   {confirmArea!==null?<div className="sr94-slot-confirm" role="group" aria-label={t('부하 슬롯 교체')}>
    <p role="status">{t('이 슬롯에 들어가지 않는 부하는 보유 목록으로 돌아갑니다.')}</p>
    <button type="button" onClick={()=>setConfirmArea(null)}>{t('취소')}</button>
    <button type="button" data-slot-equip-confirm disabled={disabled} onClick={()=>equip(confirmArea)}>{t('교체')}</button>
   </div>:!picking&&<div className="sr96-slot-detail-actions">
    {equippedArea>=0?<><button type="button" data-slot-replace onClick={()=>beginChoose(equippedArea)}>{t('교체')}</button>
     <button type="button" data-slot-unequip disabled={disabled||!onUnequip} onClick={()=>{onUnequip(equippedArea);back();}}>{ko?'장착 해제':'Unequip'}</button></>:
    (targetArea===null?[0,1]:[targetArea]).map(i=><button type="button" key={i} data-slot-equip={i+1} disabled={disabled||!canUseArea(i,detail.id,detail.copy)} onClick={()=>requestEquip(i)}>
     {!canUseArea(i,detail.id,detail.copy)?(ko?(2-i)+'번에 같은 종류 장착 중':'Same type in area '+(2-i)):c.equip(i+1)}
    </button>)}
   </div>}
   {picking&&<>
    <div className="sr96-reinforce-summary"><b>{c.selected} {count(chosen.length)}</b><span>{c.xp} +{count(materialTotal)}</span></div>
    {!confirmMaterials&&<><div className="sr99-material-grades" role="group" aria-label={ko?'등급별 재료 선택':'Select materials by grade'}>
     {Object.keys(SLOT_GRADES).map(Number).map(g=>{const active=chosen.some(m=>slotCoverage(getSlotLayout(m.id))===g);
      return <button type="button" key={g} aria-pressed={active} disabled={!pickGradeMaterials} onClick={()=>{
       if(active){setMaterials(values=>values.filter(m=>slotCoverage(getSlotLayout(m.id))!==g));setGradeHint(null);return;}
       const result=pickGradeMaterials(detail.id,detail.copy,g,chosen);
       setMaterials(result.materials);
       setGradeHint(result.omittedCount?ko?'최대 강화에 필요한 재료까지만 선택했습니다.':'Only materials needed for max level were selected.':!result.eligibleCount?c.noMaterials:null);
      }}>{gradeName(g)}</button>;})}
    </div>{gradeHint&&<small className="sr99-material-hint" role="status">{gradeHint}</small>}<div className="sr96-material-list" ref={materialList} tabIndex={-1}>
      {pager(materialSheet,true)}
      <div className="sr85-slot-copy-grid">{materialSheet.copies.filter(entry=>canMaterial(entry.item.id,entry.copy)).map(entry=>tile(entry,true))}</div>
      {!hasMaterial&&<p>{c.noMaterials}</p>}
    </div></>}
    {confirmMaterials?<div className="sr94-slot-confirm" role="group" aria-label={c.confirm}>
     <p role="status">{c.pending}{projected&&<strong data-slot-reinforce-preview>Lv.{detailLevel} · ×{slotMultiplier(detailLevel).toFixed(1)} → Lv.{projected.level} · ×{slotMultiplier(projected.level).toFixed(1)}{projected.level<SLOT_REINFORCE_MAX&&<small> {count(projected.xp)}/{count(slotEnhanceCost(projected.level))} XP</small>}</strong>}</p>
     <button type="button" onClick={()=>setConfirmMaterials(false)}>{t('취소')}</button>
     <button type="button" data-slot-commit-reinforce disabled={disabled||!chosen.length} onClick={()=>{if(onReinforce?.(detail.id,detail.copy,chosen))back();}}>{c.confirm}</button>
    </div>:<div className="sr96-slot-detail-actions">
     <button type="button" onClick={goBack}>{t('취소')}</button>
     <button type="button" data-slot-review-reinforce disabled={disabled||!chosen.length} onClick={()=>setConfirmMaterials(true)}>{c.reinforce}</button>
    </div>}
   </>}
  </article>}
 </FacilityQuickDialog></>;
}
export default localized(SlotLayouts);
