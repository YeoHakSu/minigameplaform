import ArenaGuideV204 from './ArenaGuideV204.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {ArenaPveCombat,PVE_CANVAS_SIZE,PVE_FRAME_SECONDS,PVE_TEST_RULES} from './arenaPveCombatV203.js';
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
const skillNames={
 ko:['충격파','중력장','궤도 지원','긴급 방벽','응급 복구','화력 증폭','속사 모드'],
 en:['Shockwave','Gravity Field','Orbital Support','Barrier','Repair','Amplify','Rapid Fire'],
 ja:['衝撃波','重力場','軌道支援','障壁','緊急修理','火力増幅','速射'],
 'zh-CN':['冲击波','重力场','轨道支援','紧急屏障','应急修复','火力增幅','速射'],
 es:['Onda de choque','Campo gravitatorio','Apoyo orbital','Barrera','Reparación','Amplificación','Fuego rápido'],
 fr:['Onde de choc','Champ gravitationnel','Appui orbital','Barrière','Réparation','Amplification','Tir rapide'],
 de:['Schockwelle','Gravitationsfeld','Orbitalhilfe','Barriere','Reparatur','Verstärkung','Schnellfeuer'],
 pt:['Onda de choque','Campo gravitacional','Suporte orbital','Barreira','Reparo','Amplificação','Tiro rápido'],
};
const skillOrder=['shockwave','gravity','orbital','barrier','repair','amplify','rapid'];
export default function ArenaPveV203({campaign,practice,seed,tutorial=false,locale='ko',onClose,onResult}){
 const [state,setState]=useState(null);
 const canvas=useRef(null),engine=useRef(null),input=useRef({}),result=useRef(null),callback=useRef(onResult);
 const setup=useRef({campaign,seed:Number.isInteger(seed)?seed:0});callback.current=onResult;
 const labels=words[locale]??words.en,names=skillNames[locale]??skillNames.en;
 useEffect(()=>{
  const e=new ArenaPveCombat(canvas.current,setup.current),actions=[];
  engine.current=e;e.locale=locale;
  let frame,last=null,carry=0,updated=-10,previousAim=270;
  const tick=now=>{
   if(last!==null)carry+=Math.min(.125,Math.max(0,(now-last)/1000));
   last=now;
   while(carry>=PVE_FRAME_SECONDS&&!e.state.gameOver){
    const a={frame:e.frame};
    if(input.current.aim!==undefined&&input.current.aim!==previousAim){a.aim=input.current.aim;previousAim=a.aim;}
    if(input.current.skill){a.skill=input.current.skill;delete input.current.skill;}
    if(a.aim!==undefined||a.skill)actions.push(a);
    e.step(a);carry-=PVE_FRAME_SECONDS;
   }
   e.render();
   if(e.frame-updated>=6||e.state.gameOver){setState(e.snapshot());updated=e.frame;}
   if(e.state.gameOver){
    const {cleared,damageRate}=e.snapshot();
    result.current={cleared,damageRate,actions};
    callback.current?.(result.current);
   }else frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(frame);engine.current=null;};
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
 const {cleared=0,hp=PVE_TEST_RULES.firstBossHp,maxHp=PVE_TEST_RULES.firstBossHp,seconds=PVE_TEST_RULES.seconds,skills=[],damageRate=0,done=false}=state??{};
 return <section className="sr72-arena-body sr203-pve">
  <header><b>{labels[0]} {cleared+1}</b><strong>{seconds.toFixed(1)} s</strong></header>
  <progress aria-label="HP" max={maxHp} value={hp}/><p>HP {hpLabel(hp,locale)} / {hpLabel(maxHp,locale)} · {(100*hp/maxHp).toFixed(1)}%</p>
  <div className="sr203-pve-field" tabIndex={0} aria-label={labels[6]} onKeyDown={keyAim}
    onPointerDown={e=>{e.currentTarget.setPointerCapture?.(e.pointerId);aimAt(e);}}
    onPointerMove={e=>{if(e.buttons||e.pointerType==='touch')aimAt(e);}}>
   <canvas ref={canvas} width={PVE_CANVAS_SIZE} height={PVE_CANVAS_SIZE}
     style={{display:'block',width:'100%',height:'auto'}} aria-hidden="true"/>
  </div>
  {!done&&skills.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:6,justifyContent:'center'}}>
   {skills.map(s=><button key={s.id} type="button" disabled={!s.ready}
     onClick={()=>{input.current.skill=s.id;}} style={{color:s.ink}}>
     {s.glyph} {names[skillOrder.indexOf(s.id)]}{s.remaining>0?' '+Math.ceil(s.remaining)+' s':''}
   </button>)}
  </div>}
  <p>{labels[1]} {cleared} · {labels[2]} {(100*damageRate).toFixed(2)}%</p>
  {done?<div className="sr203-guide"><strong>{labels[3]}</strong><button data-pve-tutorial-result onClick={()=>onClose(result.current)}>{labels[4]}</button></div>
   :<><small>{labels[6]} · {labels[7]}</small><button type="button" onClick={()=>onClose(null)}>{labels[5]}</button></>}
  {tutorial&&done&&<ArenaGuideV204 locale={locale} target="[data-pve-tutorial-result]" message="결과를 닫으면 시즌 안내로 넘어갑니다."/>}
 </section>;
}
