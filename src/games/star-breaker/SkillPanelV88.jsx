import React,{useEffect,useId,useReducer,useRef,useState} from 'react';
import {LANGUAGES} from '../../i18n.jsx';
import useAndroidBack from '../../useAndroidBack.js';
import {orbitalLaunchSeconds} from './core/battleSkillsV88.js';
import './SkillPanelV88.css';

export const skillCopyV88={
  categorySkills:['스킬','Skills','スキル','技能','Habilidades','Compétences','Fähigkeiten','Habilidades'],
  shockwave:['충격파','Shockwave','衝撃波','冲击波','Onda de choque','Onde de choc','Schockwelle','Onda de choque'],
  gravity:['중력장','Gravity field','重力場','重力场','Campo gravitatorio','Champ gravitationnel','Gravitationsfeld','Campo gravitacional'],
  orbital:['궤도 지원','Orbital support','軌道支援','轨道支援','Apoyo orbital','Soutien orbital','Orbitale Unterstützung','Apoio orbital'],
  ready:['사용 가능','Ready','使用可能','可使用','Disponible','Prêt','Bereit','Disponível'],
  waiting:['대상 대기','Waiting for a target','対象待ち','等待目标','Esperando objetivo','En attente d’une cible','Wartet auf ein Ziel','Aguardando alvo'],
  inspect:['길게 누르면 상세 정보','Hold for details','長押しで詳細','长按查看详情','Mantén pulsado para ver detalles','Maintenez pour les détails','Für Details gedrückt halten','Pressione para ver detalhes'],
  close:['닫기','Close','閉じる','关闭','Cerrar','Fermer','Schließen','Fechar'],
  push:['밀어내는 거리','Push distance','押し出す距離','击退距离','Distancia de empuje','Distance de recul','Stoßweite','Distância de repulsão'],
  slow:['감속 지속시간','Slow duration','減速時間','减速持续时间','Duración de ralentización','Durée du ralentissement','Verlangsamungsdauer','Duração da lentidão'],
  normalSlow:['일반 적 이동속도 감소','Normal enemy movement slow','通常敵の移動速度低下','普通敌人移动减速','Ralentización de enemigos normales','Ralentissement des ennemis','Tempoverlust normaler Gegner','Lentidão de inimigos comuns'],
  bossSlow:['보스 이동속도 감소','Boss movement slow','ボスの移動速度低下','首领移动减速','Ralentización de jefes','Ralentissement des boss','Tempoverlust von Bossen','Lentidão de chefes'],
  count:['발사체 수','Projectile count','弾数','弹数','Número de proyectiles','Nombre de projectiles','Geschossanzahl','Número de projéteis'],
  spread:['발사 지속시간','Barrage duration','発射時間','发射持续时间','Duración de la ráfaga','Durée du barrage','Salvendauer','Duração da rajada'],
  damage:['탄당 피해','Damage per shot','1発のダメージ','单发伤害','Daño por disparo','Dégâts par tir','Schaden pro Schuss','Dano por disparo'],
  cooldown:['재사용 대기시간','Cooldown','クールダウン','冷却时间','Recarga','Temps de recharge','Abklingzeit','Recarga'],
  left:['남은 대기시간','Cooldown remaining','残り時間','剩余冷却时间','Recarga restante','Recharge restante','Verbleibende Abklingzeit','Recarga restante']
};
export const getSkillCopy=(key,locale)=>skillCopyV88[key]?.[Math.max(0,LANGUAGES.findIndex(([code])=>code===locale))]??key;
function SkillGlyph({id}){
  const art={
    shockwave:<><circle cx="12" cy="12" r="2"/><path d="M5 5a10 10 0 0 0 0 14m14-14a10 10 0 0 1 0 14M8 8a6 6 0 0 0 0 8m8-8a6 6 0 0 1 0 8"/></>,
    gravity:<><circle cx="12" cy="12" r="1.5"/><path d="M19 5l-4 4m.5-3H19v3.5M5 19l4-4m-.5 3H5v-3.5M8.5 4.8a8 8 0 0 0-3.7 7.9m10.7 6.5a8 8 0 0 0 3.7-7.9"/></>,
    orbital:<><path d="M17 3 7 15m13-10-8 9m2-12L6 11m6 5v2m-6-1-2 3m4-3 1 3m6-6 3 2"/><path d="M4 21h16"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{art[id]}</svg>;
}
export default function SkillPanelV88({engine,locale='ko',disabled=false,onInspectChange}){
  const [,redraw]=useReducer(n=>n+1,0);
  const [opened,setOpened]=useState(null),titleId=useId();
  const press=useRef(null),suppress=useRef(null),dialog=useRef(null),focusReturn=useRef(null);
  const blocked=useRef(false);
  blocked.current=disabled||Boolean(opened);
  const clearPress=()=>{if(press.current)clearTimeout(press.current.timer);press.current=null;};
  const inspect=(skill,button)=>{
    if(blocked.current)return;
    focusReturn.current=button;
    setOpened(skill.id);onInspectChange?.(true);
  };
  const dismiss=()=>{
    if(!opened)return;
    setOpened(null);onInspectChange?.(false);
    requestAnimationFrame(()=>focusReturn.current?.focus?.({preventScroll:true}));
  };
  useAndroidBack(130,()=>{if(!opened)return false;dismiss();return true;});
  useEffect(()=>()=>{if(press.current)clearTimeout(press.current.timer);},[]);
  useEffect(()=>{
    if(!opened)return;
    const modal=dialog.current;
    if(modal?.showModal){try{modal.showModal();}catch{modal.setAttribute('open','');}}
    else modal?.setAttribute('open','');
    return ()=>{if(modal?.open)modal.close?.();};
  },[opened]);
  const pointerDown=(event,skill)=>{
    if(disabled||opened||event.button!==0||!event.isPrimary)return;
    clearPress();
    suppress.current=null;
    const button=event.currentTarget,pointer=event.pointerId;
    const data={pointer,id:skill.id,x:event.clientX,y:event.clientY};
    button.setPointerCapture?.(pointer);
    data.timer=setTimeout(()=>{
      if(press.current!==data)return;
      press.current=null;suppress.current=skill.id;
      inspect(skill,button);
    },480);
    press.current=data;
  };
  const pointerMove=event=>{
    const start=press.current;
    if(start?.pointer!==event.pointerId||Math.hypot(event.clientX-start.x,event.clientY-start.y)<=12)return;
    suppress.current=start.id;
    clearPress();
  };
  const pointerEnd=event=>{if(press.current?.pointer===event.pointerId)clearPress();};
  if(!engine||engine.campaignTrial||engine.state.gameOver)return null;
  const selected=engine.skillStatus.find(skill=>skill.id===opened);
  const nameFor=key=>getSkillCopy(key,locale);
  const num=n=>n.toLocaleString(locale,{maximumFractionDigits:1});
  const sec=n=>n.toLocaleString(locale,{style:'unit',unit:'second',unitDisplay:'narrow',maximumFractionDigits:1});
  const effects=engine.skillEffects;
  const detailRows=!selected?[]:[
    ...({shockwave:[['push',num(effects.distance)+' px']],
      gravity:[['slow',sec(effects.duration)],['normalSlow','40%'],['bossSlow','25%']],
      orbital:[['count',num(effects.projectiles)],['spread',sec(orbitalLaunchSeconds(effects.projectiles))],['damage',num(engine.coreCombatStats.damage)]]
    }[selected.id]||[]),['cooldown',sec(selected.cooldown)],
    ...(selected.remaining>0?[['left',sec(Math.ceil(selected.remaining))]]:[])
  ];
  return <div className="sr88-skills" role="group" aria-label={getSkillCopy('categorySkills',locale)}>
    {engine.skillStatus.map(skill=>{
      const name=getSkillCopy(skill.id,locale);
      const time=Math.ceil(skill.remaining);
      const seconds=time.toLocaleString(locale,{style:'unit',unit:'second',unitDisplay:'narrow'});
      return <button type="button" key={skill.id} data-skill={skill.id} data-ready={skill.ready} disabled={disabled}
        title={name+' · '+nameFor('inspect')} aria-haspopup="dialog" aria-keyshortcuts="Shift+Enter"
        aria-label={name+' · '+(time?seconds:getSkillCopy(skill.hasTarget?'ready':'waiting',locale))} style={{'--skill-ink':skill.ink}}
        onPointerDown={event=>pointerDown(event,skill)} onPointerMove={pointerMove}
        onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd}
        onContextMenu={event=>{event.preventDefault();clearPress();suppress.current=skill.id;inspect(skill,event.currentTarget);}}
        onKeyDown={event=>{if(event.key==='Enter'&&event.shiftKey){event.preventDefault();inspect(skill,event.currentTarget);}}}
        onClick={event=>{
          const click=suppress.current;
          if(event.detail!==0&&click===skill.id){suppress.current=null;event.preventDefault();return;}
          if(!opened&&!disabled&&skill.ready&&engine.activateSkill(skill.id))redraw();
        }}>
        <SkillGlyph id={skill.id}/>{time>0&&<small aria-hidden="true">{time}</small>}
      </button>;
    })}
    {selected&&<dialog data-skill-inspect className="sr91-skill-inspect" aria-labelledby={titleId} ref={dialog}
      style={{'--skill-ink':selected.ink}} onCancel={event=>{event.preventDefault();dismiss();}}
      onPointerDown={event=>{if(event.target===event.currentTarget){event.preventDefault();dismiss();}}}>
      <div className="sr91-skill-inspect-inner">
        <h2 id={titleId}><SkillGlyph id={selected.id}/>{nameFor(selected.id)}</h2>
        <dl>{detailRows.map(([label,value])=><div key={label}><dt>{nameFor(label)}</dt><dd>{value}</dd></div>)}</dl>
        <button type="button" className="sr91-skill-close" onClick={dismiss}>{nameFor('close')}</button>
      </div>
    </dialog>}
  </div>;
}
