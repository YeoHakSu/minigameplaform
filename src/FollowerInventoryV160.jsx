import React,{memo,useMemo,useRef,useState} from 'react';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';
import FollowerMedalPreview from './FollowerMedalPreview.jsx';
import {translate} from './i18n.jsx';
import {followerText} from './FollowerStringsV54.js';
import {materialGroupSelected,toggleMaterialGroup} from './followerMaterialSelection.js';
import {strongestFollower} from './followerHangarV93.js';
import {BASIC,FOLLOWER_BY_ID,promoteTrainedFollower,areaFollowerUpgrade,followerRank,followerSectorStats,followerTraining,followerTrainingDamage,followerTrainingMaterials,followerStoredTrainingXp,setFollowerTrainingLock,trainFollower} from './games/star-breaker/core/growthV31.js';
import './FollowerInventoryV160.css';

const words={
 ko:['보유 부하','보유한 부하가 없습니다.','부하 상세','부하 강화','슬롯 통과 피해','레벨 추가 피해','다음 레벨','잠금','잠금 해제','승급 가능','강화 재료','전체','선택 해제','사용','다음 경험치','최대 레벨','장착 전 기준','누적 경험치','다른 종류의 부하도 강화 재료로 사용할 수 있습니다.','사용할 재료가 없습니다.'],
 en:['Owned followers','No followers yet.','Follower details','Enhance follower','Damage after slot','Level damage bonus','Next level','Lock','Unlock','Promotion ready','Materials','All','Clear selection','Use','Next level EXP','Max level','Before equipping','Total EXP','Followers of other types can also be used as materials.','No available materials.'],
 ja:['所持フォロワー','フォロワーがいません。','フォロワー詳細','フォロワー強化','スロット通過ダメージ','レベル追加ダメージ','次のレベル','ロック','ロック解除','昇格可能','強化素材','すべて','選択解除','使用','次のレベルの経験値','最大レベル','装備前の値','累計経験値','異なる種類のフォロワーも素材にできます。','使用できる素材がありません。'],
 'zh-CN':['已拥有随从','暂无随从。','随从详情','强化随从','穿过槽位后的伤害','等级伤害加成','下一级','锁定','解锁','可晋升','强化材料','全部','取消选择','使用','下一级经验','最高等级','未装备时','累计经验','不同类型的随从也可用作材料。','暂无可用材料。'],
 es:['Seguidores','Todavía no hay seguidores.','Detalles','Mejorar seguidor','Daño tras la ranura','Daño adicional por nivel','Nivel siguiente','Bloquear','Desbloquear','Ascenso disponible','Materiales','Todos','Quitar selección','Usar','EXP al nivel siguiente','Nivel máximo','Sin equipar','EXP total','También puedes usar otros tipos de seguidores.','No hay materiales disponibles.'],
 fr:['Adeptes','Aucun adepte pour le moment.','Détails','Améliorer l’adepte','Dégâts après passage','Bonus de dégâts du niveau','Niveau suivant','Verrouiller','Déverrouiller','Promotion possible','Matériaux','Tous','Effacer la sélection','Utiliser','EXP au niveau suivant','Niveau max.','Avant équipement','EXP totale','Les autres types d’adeptes peuvent aussi servir de matériaux.','Aucun matériau disponible.'],
 de:['Begleiter','Noch keine Begleiter.','Details','Begleiter verbessern','Schaden nach Durchflug','Stufen-Schadensbonus','Nächste Stufe','Sperren','Entsperren','Beförderung möglich','Material','Alle','Auswahl löschen','Verwenden','EP bis zur nächsten Stufe','Max. Stufe','Nicht ausgerüstet','Gesamt-EP','Auch andere Begleitertypen können als Material dienen.','Kein Material verfügbar.'],
 pt:['Seguidores','Ainda não há seguidores.','Detalhes','Melhorar seguidor','Dano após entrar no espaço','Bônus de dano por nível','Próximo nível','Bloquear','Desbloquear','Promoção disponível','Materiais','Todos','Limpar seleção','Usar','EXP para o próximo nível','Nível máximo','Antes de equipar','EXP total','Outros tipos de seguidores também podem ser usados como materiais.','Sem materiais disponíveis.'],
};
const materialsUsed={
 ko:n=>'사용 '+n+'기',en:n=>n+' used',ja:n=>n+'体使用','zh-CN':n=>'使用 '+n+' 个',
 es:n=>n+' se usan',fr:n=>n+' utilisés',de:n=>n+' verwendet',pt:n=>n+' usados',
};
const lex=locale=>words[locale]??words.en;
const percent=(n,locale,sign=false)=>new Intl.NumberFormat(locale,{style:'percent',signDisplay:sign?'exceptZero':'auto',maximumFractionDigits:1}).format(n);
const name=(type,locale)=>translate(FOLLOWER_BY_ID[type]?.name,locale);

function FollowerTile({unit,locale,placed=false,selected=false}){
 const rank=followerRank(unit.stars);
 return <>
  <span className="sr161-portrait"><FollowerMedalPreview type={unit.type} rank={rank}/>
   {rank>0&&<b className="sr161-rank">{rank}</b>}
   {unit.locked&&<span className="sr161-lock" role="img" aria-label={lex(locale)[7]}><svg viewBox="0 0 12 12" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5.1" width="8" height="5.3" rx="1.2"/><path d="M3.8 5.1V3.8a2.2 2.2 0 0 1 4.4 0v1.3M6 7.4v.9"/></svg></span>}
   {(placed||selected)&&<b className="sr161-mark" aria-label={placed?translate('장착 중',locale):undefined}>✓</b>}
  </span>
  <strong>{name(unit.type,locale)}</strong><small>Lv.{followerTraining(unit).level}</small>
 </>;
}
function FollowerHero({unit,locale,meta,previewLevel,children}){
 const rank=followerRank(unit.stars),level=followerTraining(unit).level;
 return <header className="sr160-training-hero"><FollowerMedalPreview type={unit.type} rank={rank}/>
  <span className="sr161-hero-copy"><strong>{name(unit.type,locale)} {rank>0&&<em>{locale==='ko'?rank+'승급':['','Ⅰ','Ⅱ'][rank]}</em>}</strong>
   <small>{previewLevel==null?'Lv.'+level:<span data-target-level-preview aria-live="polite">Lv.{level}{previewLevel!==false&&<> → <b>Lv.{previewLevel}</b></>}</span>}{meta?' · '+meta:''}</small></span>{children}
 </header>;
}
export default memo(function FollowerInventory({growth,locale,onInspect}){
 const t=lex(locale),[kind,setKind]=useState(null),scrollRef=useRef(null);
 const units=useMemo(()=>[...growth.followers].sort(strongestFollower),[growth.followers]);
 const visible=useMemo(()=>kind===null?units:units.filter(unit=>unit.type===kind),[units,kind]);
 const placed=useMemo(()=>new Set(growth.formation.filter(Boolean)),[growth.formation]);
 const choose=type=>{if(kind!==type){setKind(type);if(scrollRef.current)scrollRef.current.scrollTop=0;}};
 return <section className="sr-follower-catalog" aria-label={t[0]}>
  <div className="sr-follower-catalog-filters" role="group" aria-label={t[0]}>
   {[null,...BASIC.map(model=>model.id)].map(type=><button key={type??'all'} type="button"
    data-follower-filter={type??'all'} aria-pressed={type===kind} onClick={()=>choose(type)}>{type===null?t[11]:name(type,locale)}</button>)}
  </div>
  <div className="sr95-follower-scroll sr160-follower-inventory" ref={scrollRef}>
   {visible.length===0?<p className="sr99-slot-empty">{t[1]}</p>:<ul className="sr161-tile-grid">{visible.map(unit=><li key={unit.id}>
    <button type="button" className="sr161-tile" data-follower-instance={unit.id} aria-haspopup="dialog" onClick={()=>onInspect(unit.id)}>
     <FollowerTile unit={unit} locale={locale} placed={placed.has(unit.id)}/>
    </button>
   </li>)}</ul>}
  </div>
 </section>;
});

export function FollowerTrainingDialog({id,growth,locale,disabled,training,onTraining,onClose,change}){
 const unit=growth.followers.find(u=>u.id===id),t=lex(locale);
 return <FacilityQuickDialog centeredClose className={training?"sr161-follower-material-modal":"sr161-follower-detail-modal"} open={Boolean(unit)} title={t[training?3:2]} locale={locale} onClose={onClose}>
  {unit&&(training?<Materials key={id} {...{unit,growth,locale,disabled,change}} onDone={()=>onTraining(false)}/>:
   <Details {...{unit,growth,locale,disabled,change}} onTraining={()=>onTraining(true)}/>)}
 </FacilityQuickDialog>;
}
function Details({unit,growth,locale,disabled,onTraining,change}){
 const t=lex(locale),training=followerTraining(unit),slot=growth.formation.indexOf(unit.id),area=slot<0?null:Math.floor(slot/3);
 const fitted=area===null?unit:{...unit,trainingRank:training.rank,stars:Math.max(unit.stars,areaFollowerUpgrade(growth,unit.type,area).rank)};
 const multiplier=followerSectorStats(fitted,growth,area).multiplier;
 const nextXp=followerStoredTrainingXp(training.rank,training.total+training.required-training.xp);
 const next=training.required?followerSectorStats({...fitted,levelXp:nextXp},growth,area).multiplier:null;
 return <section className="sr160-training-dialog" data-follower-detail={unit.id}>
  <FollowerHero unit={unit} locale={locale} meta={area===null?'':locale==='ko'?(area+1)+'번 영역 장착 중':translate('장착 중',locale)}>
   <button type="button" className="sr161-lock-action" disabled={disabled} aria-pressed={Boolean(unit.locked)}
    onClick={()=>change(current=>setFollowerTrainingLock(current,unit.id,!unit.locked))}>{t[unit.locked?8:7]}</button>
  </FollowerHero>
  <p>{followerText('effect_'+unit.type,locale)||translate(FOLLOWER_BY_ID[unit.type].role,locale)}</p>
  <dl className="sr160-follower-stats">
   <div><dt>{t[4]}{area===null&&<small>{t[16]}</small>}</dt><dd>{percent(multiplier,locale)}{next!==null&&<small>{t[6]} · {percent(next,locale)}</small>}</dd></div>
   <div><dt>{t[5]}</dt><dd>{percent(followerTrainingDamage(unit)-1,locale,true)}</dd></div>
  </dl>
  <div className="sr160-exp"><span>{t[14]}</span><strong>{training.required?training.xp+" / "+training.required+" EXP":t[15]}</strong></div>
  <progress value={training.required?training.xp:1} max={training.required||1} aria-label={t[14]}/>
  {training.ready?<button className="sr160-primary" type="button" data-follower-promote disabled={disabled}
   onClick={()=>change(current=>{
    const next=promoteTrainedFollower(current,unit.id,training.rank);
    return next.followers.find(u=>u.id===unit.id)?.stars===training.rank+1?next:current;
   })}>{locale==='ko'?(training.rank+1)+'승급':t[9]}</button>:
   <button className="sr160-primary" type="button" data-follower-train disabled={disabled||!training.required} onClick={onTraining}>{training.required?translate('강화',locale):t[15]}</button>}
 </section>;
}
function Materials({unit,growth,locale,disabled,change,onDone}){
 const t=lex(locale),[picked,setPicked]=useState([]),[page,setPage]=useState(0),scrollRef=useRef(null);
 const current=followerTraining(unit),capacity=current.xpCap-current.total;
 const {inventory,live,byKind}=useMemo(()=>{
  const inventory=followerTrainingMaterials(growth,unit.id).sort(strongestFollower);
  const live=new Set(),byKind=new Map([[null,[]]]);
  for(const item of inventory){
   live.add(item.id);
   byKind.get(null).push(item.id);
   if(!byKind.has(item.type))byKind.set(item.type,[]);
   byKind.get(item.type).push(item.id);
  }
  return {inventory,live,byKind};
 },[growth,unit.id]);
 const active=picked.filter(id=>live.has(id)), used=active.slice(0,capacity);
 const selected=new Set(active),preview=followerTraining({...unit,levelXp:followerStoredTrainingXp(current.rank,current.total+used.length)});
 const pageSize=40,pageCount=Math.max(1,Math.ceil(inventory.length/pageSize)),pageNumber=Math.min(page,pageCount-1);
 const visible=inventory.slice(pageNumber*pageSize,(pageNumber+1)*pageSize);
 const go=delta=>{setPage(pageNumber+delta);if(scrollRef.current)scrollRef.current.scrollTop=0;};
 const toggle=ids=>setPicked(previous=>toggleMaterialGroup(previous.filter(id=>live.has(id)),ids));
 return <section className="sr160-training-dialog" data-follower-materials={unit.id}>
  <div className="sr161-target">
  <FollowerHero unit={unit} locale={locale} meta={locale==="ko"?"강화 대상":undefined} previewLevel={used.length>0?preview.level:false}/>
  <div className="sr160-exp"><span>{t[14]}</span><strong>{preview.required?preview.xp+' / '+preview.required+' EXP':t[15]}</strong></div>
  <progress value={preview.required?preview.xp:1} max={preview.required||1} aria-label={t[14]}/>
  <div className="sr160-exp"><span>{t[17]}</span><strong data-selected-exp>{preview.total} / {current.xpCap} EXP{used.length>0?' (+'+used.length+')':''}</strong></div>
  <div className="sr160-material-nudge">{t[18]}</div>
  </div>
  <div className="sr160-material-select" role="group" aria-label={t[10]}>
   {[null,...BASIC.map(m=>m.id)].map(type=>{
    const ids=byKind.get(type)??[];
    return <button key={type??'all'} data-select-material-type={type??'all'} type="button" disabled={disabled||!ids.length||capacity<=0}
     aria-pressed={materialGroupSelected(ids,selected)} onClick={()=>toggle(ids)}>{type?name(type,locale):t[11]}</button>;
   })}
  </div>
  <div className="sr160-material-rows" ref={scrollRef}>
   {inventory.length===0?<p>{t[19]}</p>:<ul className="sr161-tile-grid">{visible.map(material=><li key={material.id}>
    <button type="button" className="sr161-tile" data-follower-material={material.id} aria-pressed={selected.has(material.id)}
     disabled={disabled||capacity<=0}
     onClick={()=>toggle([material.id])}>
     <FollowerTile unit={material} locale={locale} selected={selected.has(material.id)}/>
    </button>
   </li>)}</ul>}
  </div>
  {pageCount>1&&<div className="sr169-material-pages" role="group" aria-label={t[10]}>
   <button type="button" data-material-page="prev" disabled={pageNumber<=0} onClick={()=>go(-1)}>‹</button>
   <span aria-live="polite">{pageNumber+1} / {pageCount}</span>
   <button type="button" data-material-page="next" disabled={pageNumber>=pageCount-1} onClick={()=>go(1)}>›</button>
  </div>}
  <div className="sr161-selection-summary"><span>{locale==="ko"?"선택 "+active.length+"기":t[13]+" "+active.length}{active.length>used.length&&' · '+(materialsUsed[locale]??materialsUsed.en)(used.length)}</span><b data-preview-level>Lv. {current.level} → {preview.level}</b></div>
  <div className="sr160-material-actions">
   <button type="button" disabled={!active.length} onClick={()=>setPicked([])}>{t[12]}</button>
   <button type="button" className="sr160-primary" data-apply-training disabled={disabled||!used.length} onClick={()=>{
    if(change(now=>{
     const next=trainFollower(now,unit.id,used);
     return next.followers.length===now.followers.length-used.length?next:now;
    }))onDone();
   }}>{locale==='ko'?'강화 적용':translate('강화',locale)}</button>
  </div>
 </section>;
}
