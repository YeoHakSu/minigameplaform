import React,{useState} from 'react';
import FacilityQuickDialog from './FacilityQuickDialog.jsx';
import FollowerMedalPreview from './FollowerMedalPreview.jsx';
import {translate} from './i18n.jsx';
import {followerText} from './FollowerStringsV54.js';
import {strongestFollower} from './followerHangarV93.js';
import {BASIC,FOLLOWER_BY_ID,FOLLOWER_MAX_LEVEL_XP,areaFollowerUpgrade,followerRank,followerSectorStats,followerTraining,followerTrainingDamage,followerTrainingMaterials,setFollowerTrainingLock,trainFollower} from './games/star-breaker/core/growthV31.js';
import './FollowerInventoryV160.css';

const words={
 ko:['보유 부하','보유한 부하가 없습니다.','부하 상세','부하 강화','슬롯 통과 피해','레벨 추가 피해','다음 레벨','잠금','잠금 해제','승급 가능','강화 재료','전체','선택 해제','사용','다음 경험치','최대 레벨','장착 전 기준','누적 경험치','다른 종류의 부하도 강화 재료로 사용할 수 있습니다.','사용할 재료가 없습니다.'],
 en:['Owned followers','No followers yet.','Follower details','Enhance follower','Damage after slot','Level damage bonus','Next level','Lock','Unlock','Promotion ready','Materials','All','Clear selection','Use','Next level EXP','Max level','Before equipping','Total EXP','Followers of other types can also be used as materials.','No available materials.'],
 ja:['所持フォロワー','フォロワーがいません。','フォロワー詳細','フォロワー強化','スロット通過ダメージ','レベル追加ダメージ','次のレベル','ロック','ロック解除','昇格可能','強化素材','すべて','選択解除','使用','次のレベルの経験値','最大レベル','装備前の値','累計経験値','異なる種類のフォロワーも素材にできます。','使用できる素材がありません。'],
 zh:['已拥有随从','暂无随从。','随从详情','强化随从','穿过槽位后的伤害','等级伤害加成','下一级','锁定','解锁','可晋升','强化材料','全部','取消选择','使用','下一级经验','最高等级','未装备时','累计经验','不同类型的随从也可用作材料。','暂无可用材料。'],
 es:['Seguidores','Todavía no hay seguidores.','Detalles','Mejorar seguidor','Daño tras la ranura','Daño adicional por nivel','Nivel siguiente','Bloquear','Desbloquear','Ascenso disponible','Materiales','Todos','Quitar selección','Usar','EXP al nivel siguiente','Nivel máximo','Sin equipar','EXP total','También puedes usar otros tipos de seguidores.','No hay materiales disponibles.'],
 fr:['Adeptes','Aucun adepte pour le moment.','Détails','Améliorer l’adepte','Dégâts après passage','Bonus de dégâts du niveau','Niveau suivant','Verrouiller','Déverrouiller','Promotion possible','Matériaux','Tous','Effacer la sélection','Utiliser','EXP au niveau suivant','Niveau max.','Avant équipement','EXP totale','Les autres types d’adeptes peuvent aussi servir de matériaux.','Aucun matériau disponible.'],
 de:['Begleiter','Noch keine Begleiter.','Details','Begleiter verbessern','Schaden nach Durchflug','Stufen-Schadensbonus','Nächste Stufe','Sperren','Entsperren','Beförderung möglich','Material','Alle','Auswahl löschen','Verwenden','EP bis zur nächsten Stufe','Max. Stufe','Nicht ausgerüstet','Gesamt-EP','Auch andere Begleitertypen können als Material dienen.','Kein Material verfügbar.'],
 pt:['Seguidores','Ainda não há seguidores.','Detalhes','Melhorar seguidor','Dano após entrar no espaço','Bônus de dano por nível','Próximo nível','Bloquear','Desbloquear','Promoção disponível','Materiais','Todos','Limpar seleção','Usar','EXP para o próximo nível','Nível máximo','Antes de equipar','EXP total','Outros tipos de seguidores também podem ser usados como materiais.','Sem materiais disponíveis.'],
};
const lex=locale=>words[locale]??words.en;
const percent=(n,locale,sign=false)=>new Intl.NumberFormat(locale,{style:'percent',signDisplay:sign?'exceptZero':'auto',maximumFractionDigits:1}).format(n);
const name=(type,locale)=>translate(FOLLOWER_BY_ID[type]?.name,locale);

function UnitText({unit,locale}){
 return <><FollowerMedalPreview type={unit.type}/><span className="sr160-unit-text"><strong>{name(unit.type,locale)}</strong><small>Lv. {followerTraining(unit).level}</small></span></>;
}
export default function FollowerInventory({growth,locale,onInspect}){
 const t=lex(locale),units=[...growth.followers].sort(strongestFollower);
 const placed=new Set(growth.formation.filter(Boolean));
 return <section className="sr95-follower-scroll sr160-follower-inventory" aria-label={t[0]}>
  <header>{t[0]} <b>{units.length.toLocaleString(locale)}</b></header>
  {units.length===0?<p>{t[1]}</p>:<ul>{units.map(unit=><li key={unit.id}>
   <button type="button" data-follower-instance={unit.id} aria-haspopup="dialog" onClick={()=>onInspect(unit.id)}>
    <UnitText unit={unit} locale={locale}/>
    <span className="sr160-unit-status">
     {followerRank(unit.stars)>0&&<span className="sr160-promoted">{['','Ⅰ','Ⅱ'][followerRank(unit.stars)]}</span>}
     {unit.locked&&<span aria-label={t[7]}>▣</span>}
     {placed.has(unit.id)&&<span className="sr160-equipped">{translate('장착 중',locale)}</span>}
    </span>
   </button>
  </li>)}</ul>}
 </section>;
}

export function FollowerTrainingDialog({id,growth,locale,disabled,training,onTraining,onClose,change}){
 const unit=growth.followers.find(u=>u.id===id),t=lex(locale);
 return <FacilityQuickDialog open={Boolean(unit)} title={t[training?3:2]} locale={locale} onClose={onClose}>
  {unit&&(training?<Materials key={id} {...{unit,growth,locale,disabled,change}} onDone={()=>onTraining(false)}/>:
   <Details {...{unit,growth,locale,disabled,change}} onTraining={()=>onTraining(true)}/>)}
 </FacilityQuickDialog>;
}
function Details({unit,growth,locale,disabled,onTraining,change}){
 const t=lex(locale),training=followerTraining(unit),slot=growth.formation.indexOf(unit.id),area=slot<0?null:Math.floor(slot/3);
 const fitted=area===null?unit:{...unit,stars:Math.max(unit.stars,areaFollowerUpgrade(growth,unit.type,area).rank)};
 const multiplier=followerSectorStats(fitted,growth,area).multiplier;
 const nextXp=training.total+training.required-training.xp;
 const next=training.required?followerSectorStats({...fitted,levelXp:nextXp},growth,area).multiplier:null;
 return <section className="sr160-training-dialog" data-follower-detail={unit.id}>
  <header className="sr160-training-hero"><UnitText unit={unit} locale={locale}/>
   <button type="button" disabled={disabled} aria-pressed={Boolean(unit.locked)}
    onClick={()=>change(current=>setFollowerTrainingLock(current,unit.id,!unit.locked))}>{t[unit.locked?8:7]}</button>
  </header>
  <p>{followerText('effect_'+unit.type,locale)||translate(FOLLOWER_BY_ID[unit.type].role,locale)}</p>
  <dl className="sr160-follower-stats">
   <div><dt>{t[4]}{area===null&&<small>{t[16]}</small>}</dt><dd>{percent(multiplier,locale)}{next!==null&&<small>{t[6]} · {percent(next,locale)}</small>}</dd></div>
   <div><dt>{t[5]}</dt><dd>{percent(followerTrainingDamage(unit)-1,locale,true)}</dd></div>
  </dl>
  <div className="sr160-exp"><span>{t[17]}</span><strong>{training.total} / {FOLLOWER_MAX_LEVEL_XP} EXP</strong></div>
  <progress value={training.total} max={FOLLOWER_MAX_LEVEL_XP} aria-label={t[17]}/>
  <button className="sr160-primary" type="button" data-follower-train disabled={disabled||!training.required} onClick={onTraining}>{training.required?translate('강화',locale):t[unit.stars<2?9:15]}</button>
 </section>;
}
function Materials({unit,growth,locale,disabled,change,onDone}){
 const t=lex(locale),[picked,setPicked]=useState([]);
 const current=followerTraining(unit),capacity=FOLLOWER_MAX_LEVEL_XP-current.total;
 const inventory=followerTrainingMaterials(growth,unit.id).sort(strongestFollower);
 const live=new Set(inventory.map(u=>u.id)),active=picked.filter(id=>live.has(id)).slice(0,capacity);
 const selected=new Set(active),preview=followerTraining({...unit,levelXp:current.total+active.length});
 const setKind=kind=>{
  const desired=inventory.filter(u=>!kind||u.type===kind).slice(0,capacity).map(u=>u.id);
  setPicked(desired.length===active.length&&desired.every(id=>selected.has(id))?[]:desired);
 };
 return <section className="sr160-training-dialog" data-follower-materials={unit.id}>
  <header className="sr160-training-hero"><UnitText unit={unit} locale={locale}/><b data-preview-level>Lv. {current.level} → {preview.level}</b></header>
  <div className="sr160-exp"><span>{t[14]}</span><strong>{preview.required?preview.xp+' / '+preview.required+' EXP':t[15]}</strong></div>
  <progress value={preview.required?preview.xp:1} max={preview.required||1} aria-label={t[14]}/>
  <div className="sr160-exp"><span>{t[17]}</span><strong data-selected-exp>{preview.total} / {FOLLOWER_MAX_LEVEL_XP} EXP{active.length>0?' (+'+active.length+')':''}</strong></div>
  <div className="sr160-material-nudge">{t[18]}</div>
  <div className="sr160-material-select" role="group" aria-label={t[10]}>
   {[null,...BASIC.map(m=>m.id)].map(type=>{
    const ids=inventory.filter(u=>!type||u.type===type).slice(0,capacity).map(u=>u.id);
    return <button key={type??'all'} data-select-material-type={type??'all'} type="button" disabled={disabled||!ids.length}
     aria-pressed={!!ids.length&&ids.length===active.length&&ids.every(id=>selected.has(id))} onClick={()=>setKind(type)}>{type?name(type,locale):t[11]}</button>;
   })}
  </div>
  <div className="sr160-material-rows">
   {inventory.length===0?<p>{t[19]}</p>:<ul>{inventory.map(material=><li key={material.id}>
    <button type="button" data-follower-material={material.id} aria-pressed={selected.has(material.id)}
     disabled={disabled||(!selected.has(material.id)&&active.length>=capacity)}
     onClick={()=>setPicked(selected.has(material.id)?active.filter(id=>id!==material.id):[...active,material.id])}>
     <UnitText unit={material} locale={locale}/><span className="sr160-check">{selected.has(material.id)?'✓':'+'}</span>
    </button>
   </li>)}</ul>}
  </div>
  <div className="sr160-material-actions">
   <button type="button" disabled={!active.length} onClick={()=>setPicked([])}>{t[12]}</button>
   <button type="button" className="sr160-primary" data-apply-training disabled={disabled||!active.length} onClick={()=>{
    if(change(now=>{
     const next=trainFollower(now,unit.id,active);
     return next.followers.length===now.followers.length-active.length?next:now;
    }))onDone();
   }}>{translate('강화',locale)} · {t[13]} {active.length}</button>
  </div>
 </section>;
}
