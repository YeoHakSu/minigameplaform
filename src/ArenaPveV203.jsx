import React from 'react';
import ArenaGuideV204 from './ArenaGuideV204.jsx';
import StarBreaker from './games/star-breaker/StarBreaker.jsx';
import './ArenaPveViewportV205.css';

const words={
 ko:['처치','마지막 보스 피해','전투 종료','나가기'],
 en:['Defeated','Damage to last boss','Battle complete','Exit'],
 ja:['撃破','最後のボスへのダメージ','戦闘終了','退出'],
 'zh-CN':['击败','对最后首领的伤害','战斗结束','退出'],
 es:['Derrotados','Daño al último jefe','Combate terminado','Salir'],
 fr:['Vaincus','Dégâts au dernier boss','Combat terminé','Quitter'],
 de:['Besiegt','Schaden am letzten Boss','Kampf beendet','Verlassen'],
 pt:['Derrotados','Dano ao último chefe','Combate concluído','Sair'],
};
export default function ArenaPveV203({campaign,practice,seed,tutorial=false,locale='ko',onClose,onResult,battleSettings,profile}){
 const labels=words[locale]??words.en;
 const renderResult=(score,leave)=><>
  <div className="sr205-match-result-layer"><div className="sr72-arena-outcome sr205-match-result" role="dialog" aria-modal="true" aria-label={labels[2]}>
   <strong>{labels[2]}</strong>
   <p>{labels[0]} {score.cleared} · {labels[1]} {(100*score.damageRate).toFixed(2)}%</p>
   <button type="button" data-pve-tutorial-result data-arena-primary onClick={()=>leave(score)}>{labels[3]}</button>
  </div></div>
  {tutorial&&<ArenaGuideV204 locale={locale} target="[data-pve-tutorial-result]" message="나가기를 누르면 시즌 안내로 넘어갑니다."/>}
 </>;
 return <StarBreaker {...battleSettings} locale={locale} stageNumber={1} autoStart profile={{...profile,campaign}}
  arenaPve={{seed:Number.isInteger(seed)?seed:0,tutorial,practice,onResult,onClose,renderResult}}
  onExit={()=>onClose(null,true)} onProfile={patch=>{if(typeof patch.autoSkillsEnabled==='boolean')battleSettings?.onSkillAuto?.(patch.autoSkillsEnabled);}}/>;
}
