import useAndroidBack from './useAndroidBack.js';
import ArenaGuideV204 from './ArenaGuideV204.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {ArenaPveCombat,PVE_CANVAS_SIZE,PVE_FRAME_SECONDS,PVE_TEST_RULES} from './arenaPveCombatV203.js';
import SkillPanelV88 from './games/star-breaker/SkillPanelV88.jsx';
import './ArenaPveViewportV205.css';
import {hpLabel} from './games/star-breaker/core/balance.js';

const words={
 ko:['보스','처치','마지막 보스 피해','전투 종료','결과 닫기','나가기','터치하거나 드래그하여 공격 방향을 조절하세요.','임시 테스트 밸런스'],
 en:['Boss','Defeated','Damage to final boss','Battle complete','Close results','Exit','Tap or drag to aim.','Temporary test balance'],
 ja:['ボス','撃破','最後のボスへのダメージ','戦闘終了','結果を閉じる','退出','タップまたはドラッグで照準を操作。','暫定テスト設定'],
 'zh-CN':['首领','击败','对最后首领的伤害','战斗结束','关闭结果','退出','轻触或拖动可调整瞄准方向。','临时测试平衡'],
 es:['Jefe','Derrotados','Daño al último jefe','Combate terminado','Cerrar resultados','Salir','Toca o arrastra para apuntar.','Equilibrio provisional'],
 fr:['Boss','Vaincus','Dégâts au dernier boss','Combat terminé','Fermer les résultats','Quitter','Touchez ou faites glisser pour viser.','Équilibrage de test'],
 de:['Boss','Besiegt','Schaden am letzten Boss','Kampf beendet','Ergebnis schließen','Verlassen','Tippen oder ziehen zum Zielen.','Vorläufige Testwerte'],
 pt:['Chefe','Derrotados','Dano ao último chefe','Combate concluído','Fechar resultados','Sair','Toque ou arraste para mirar.','Balanceamento provisório'],
};
export default function ArenaPveV203({campaign,practice,seed,tutorial=false,locale='ko',onClose,onResult}){
 const [state,setState]=useState(null),[intro,setIntro]=useState(tutorial?0:2);
 const guidePaused=useRef(tutorial),pointer=useRef(null);
 const canvas=useRef(null),engine=useRef(null),input=useRef({}),result=useRef(null),callback=useRef(onResult);
 const setup=useRef({campaign,seed:Number.isInteger(seed)?seed:0});callback.current=onResult;
 const labels=words[locale]??words.en;
 useEffect(()=>{
  const e=new ArenaPveCombat(canvas.current,setup.current),actions=[];
  engine.current=e;e.locale=locale;
  let frame,last=null,carry=0,updated=-10,previousAim=270;
  let pixelWidth=PVE_CANVAS_SIZE,pixelHeight=PVE_CANVAS_SIZE;
  const resize=()=>{
   const field=canvas.current;if(!field)return;
   const dpr=Math.min(2,window.devicePixelRatio||1);
   pixelWidth=Math.round(field.clientWidth*dpr);pixelHeight=Math.round(field.clientHeight*dpr);
  };
  const observer=new ResizeObserver(resize);
  observer.observe(canvas.current);resize();
  const tick=now=>{
   if(last!==null&&!guidePaused.current)carry+=Math.min(.125,Math.max(0,(now-last)/1000));
   last=now;
   while(!guidePaused.current&&carry>=PVE_FRAME_SECONDS&&!e.state.gameOver){
    const a={frame:e.frame};
    if(input.current.aim!==undefined&&input.current.aim!==previousAim){a.aim=input.current.aim;previousAim=a.aim;}
    if(input.current.skill){a.skill=input.current.skill;delete input.current.skill;}
    if(a.aim!==undefined||a.skill)actions.push(a);
    e.step(a);carry-=PVE_FRAME_SECONDS;
   }
   e.renderViewport(pixelWidth,pixelHeight);
   if(e.frame-updated>=6||e.state.gameOver){setState(e.snapshot());updated=e.frame;}
   if(e.state.gameOver){
    const {cleared,damageRate}=e.snapshot();
    result.current={cleared,damageRate,actions};
    callback.current?.(result.current);
   }else frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);
  return()=>{observer.disconnect();cancelAnimationFrame(frame);engine.current=null;};
 },[]);
 function aimAt(e){
  const c=e.currentTarget.getBoundingClientRect();
  const x=e.clientX-c.left-c.width/2,y=e.clientY-c.top-c.height/2;
  if(Math.hypot(x,y)<2)return;
  const a=Math.atan2(y,x);
  input.current.aim=(Math.round(a*180/Math.PI)+360)%360;
 }
 function keyAim(e){
  const directions={ArrowRight:0,ArrowDown:90,ArrowLeft:180,ArrowUp:270};
  if(Object.hasOwn(directions,e.key)){e.preventDefault();input.current.aim=directions[e.key];}
 }
 const {cleared=0,hp=PVE_TEST_RULES.firstBossHp,maxHp=PVE_TEST_RULES.firstBossHp,seconds=PVE_TEST_RULES.seconds,damageRate=0,done=false}=state??{};
 useAndroidBack(115,()=>{onClose(done?result.current:null,!done);return true;});
 const hpPercent=Math.max(0,Math.min(100,100*hp/maxHp));
 const left=Math.ceil(seconds),timer=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
 const queueSkill=id=>{if(input.current.skill)return false;input.current.skill=id;return true;};
 const dismiss=()=>{if(intro===1)guidePaused.current=false;setIntro(intro+1);};
 const release=e=>{if(pointer.current===e.pointerId)pointer.current=null;};
 return <section className="tower-screen sr100-battle sr122-thumb-fan sr139-metallic-hud tower-active sr205-pve-battle" aria-label="PvE">
  <div className="tower-shell sr205-pve-shell" lang={locale}>
   <header className="tower-top sr205-pve-top">
    <div className="tower-vitals sr93-vitals">
     <div className="sr93-hp-time">
      <div className="tower-hp sr205-pve-boss-hp" role="meter" aria-label={labels[0]} aria-valuemin={0} aria-valuemax={maxHp} aria-valuenow={hp}>
       <div style={{width:hpPercent+'%'}}/>
       <span className="v52-hp-value">{labels[0]} {cleared+1} · {hpLabel(hp,locale)} / {hpLabel(maxHp,locale)} · {hpPercent.toFixed(1)}%</span>
      </div>
      <div className="sr-battle-clock-line"><time>{timer}</time><span className="sr-battle-stage-label">PvE · {labels[1]} {cleared}</span></div>
     </div>
     {!done&&<button type="button" className="tower-pause-button sr89-top-button sr93-menu-button" onClick={()=>onClose(null,true)}>{labels[5]}</button>}
    </div>
   </header>
   <div className="sr205-pve-play">
    <canvas ref={canvas} width={PVE_CANVAS_SIZE} height={PVE_CANVAS_SIZE} tabIndex={0}
      aria-label={labels[6]} onKeyDown={keyAim}
      onPointerDown={e=>{if(pointer.current!==null)return;pointer.current=e.pointerId;e.currentTarget.setPointerCapture?.(e.pointerId);aimAt(e);}}
      onPointerMove={e=>{if(pointer.current===e.pointerId)aimAt(e);}}
      onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}/>
   </div>
   <div className="fleet-controls sr205-pve-dock">
    <div className="sr89-battle-dock" data-skills="true">
     <SkillPanelV88 engine={engine.current} locale={locale} onQueueSkill={queueSkill} manualOnly disabled={intro<2}/>
    </div>
    <small>{labels[7]}</small>
   </div>
  </div>
  {done&&<div className="sr205-match-result-layer"><div className="sr72-arena-outcome sr205-match-result" role="dialog" aria-modal="true" aria-label={labels[3]}>
   <strong>{labels[3]}</strong><p>{labels[1]} {cleared} · {labels[2]} {(100*damageRate).toFixed(2)}%</p>
   <button type="button" data-pve-tutorial-result data-arena-primary onClick={()=>onClose(result.current)}>{labels[5]}</button>
  </div></div>}
  {tutorial&&intro<2&&<ArenaGuideV204 locale={locale} message={intro===0
   ?"제한 시간 안에 링 보스를 최대한 많이 처치하세요.\n처치 수가 같으면 마지막 보스에게 준 피해 비율이 높은 쪽이 앞섭니다."
   :"정식 PvE에서 전투 중 나가면 즉시 포기 처리되고 티켓 1장이 소모됩니다.\n이 연습 전투는 티켓을 쓰지 않으며 랭킹에 반영되지 않습니다."} onDismiss={dismiss}/>}
  {tutorial&&done&&<ArenaGuideV204 locale={locale} target="[data-pve-tutorial-result]" message="나가기를 누르면 시즌 안내로 넘어갑니다."/>}
 </section>;
}
