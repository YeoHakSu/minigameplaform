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
export default function SkillPanelV88({engine,locale='ko',disabled=false}){
  const [,redraw]=useReducer(n=>n+1,0);
  if(!engine||engine.campaignTrial||engine.state.gameOver)return null;
  return <div className="sr88-skills" role="group" aria-label={getSkillCopy('categorySkills',locale)}>
    {engine.skillStatus.map(skill=>{
      const name=getSkillCopy(skill.id,locale);
      const time=Math.ceil(skill.remaining);
      const seconds=time.toLocaleString(locale,{style:'unit',unit:'second',unitDisplay:'narrow'});
      return <button type="button" key={skill.id} data-skill={skill.id} disabled={disabled||!skill.ready}
        aria-label={name+' · '+(time?seconds:getSkillCopy(skill.hasTarget?'ready':'waiting',locale))} style={{'--skill-ink':skill.ink}}
        onClick={()=>{if(engine.activateSkill(skill.id))redraw();}}>
        <span aria-hidden="true">{skill.glyph}</span><strong>{name}</strong>{time>0&&<small>{seconds}</small>}
      </button>;
    })}
  </div>;
}
