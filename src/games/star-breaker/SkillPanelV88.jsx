import React,{useReducer} from 'react';
import {LANGUAGES} from '../../i18n.jsx';
import './SkillPanelV88.css';

export const skillCopyV88={
  categorySkills:['스킬','Skills','スキル','技能','Habilidades','Compétences','Fähigkeiten','Habilidades'],
  shockwave:['충격파','Shockwave','衝撃波','冲击波','Onda de choque','Onde de choc','Schockwelle','Onda de choque'],
  gravity:['중력장','Gravity field','重力場','重力场','Campo gravitatorio','Champ gravitationnel','Gravitationsfeld','Campo gravitacional'],
  orbital:['궤도 지원','Orbital support','軌道支援','轨道支援','Apoyo orbital','Soutien orbital','Orbitale Unterstützung','Apoio orbital'],
  ready:['사용 가능','Ready','使用可能','可使用','Disponible','Prêt','Bereit','Disponível'],
  waiting:['대상 대기','Waiting for a target','対象待ち','等待目标','Esperando objetivo','En attente d’une cible','Wartet auf ein Ziel','Aguardando alvo']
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
export default function SkillPanelV88({engine,locale='ko',disabled=false}){
  const [,redraw]=useReducer(n=>n+1,0);
  if(!engine||engine.campaignTrial||engine.state.gameOver)return null;
  return <div className="sr88-skills" role="group" aria-label={getSkillCopy('categorySkills',locale)}>
    {engine.skillStatus.map(skill=>{
      const name=getSkillCopy(skill.id,locale);
      const time=Math.ceil(skill.remaining);
      const seconds=time.toLocaleString(locale,{style:'unit',unit:'second',unitDisplay:'narrow'});
      return <button type="button" key={skill.id} data-skill={skill.id} disabled={disabled||!skill.ready}
        title={name} aria-label={name+' · '+(time?seconds:getSkillCopy(skill.hasTarget?'ready':'waiting',locale))} style={{'--skill-ink':skill.ink}}
        onClick={()=>{if(engine.activateSkill(skill.id))redraw();}}>
        <SkillGlyph id={skill.id}/>{time>0&&<small aria-hidden="true">{time}</small>}
      </button>;
    })}
  </div>;
}
