import {displayAmount} from "../../walletAmountsV58.js";
import React,{useEffect,useId,useReducer,useRef,useState} from 'react';
import {LANGUAGES} from '../../i18n.jsx';
import {createPortal} from 'react-dom';
import useAndroidBack from '../../useAndroidBack.js';
import {craftBodyDiameter} from './core/StationaryBase.js';
import {battleSkillEffectAt,orbitalLaunchSeconds} from './core/battleSkillsV88.js';
import './SkillPanelV88.css';

export const skillCopyV88={
  categorySkills:['스킬','Skills','スキル','技能','Habilidades','Compétences','Fähigkeiten','Habilidades'],
  shockwave:['충격파','Shockwave','衝撃波','冲击波','Onda de choque','Onde de choc','Schockwelle','Onda de choque'],
  gravity:['중력장','Gravity field','重力場','重力场','Campo gravitatorio','Champ gravitationnel','Gravitationsfeld','Campo gravitacional'],
  orbital:['궤도 지원','Orbital support','軌道支援','轨道支援','Apoyo orbital','Soutien orbital','Orbitale Unterstützung','Apoio orbital'],
  barrier:['긴급 방벽','Emergency barrier','緊急バリア','紧急屏障','Barrera de emergencia','Barrière d’urgence','Notbarriere','Barreira de emergência'],
  repair:['응급 복구','Emergency repair','緊急修復','紧急修复','Reparación de emergencia','Réparation d’urgence','Notreparatur','Reparo de emergência'],
  amplify:['화력 증폭','Firepower boost','火力増幅','火力增幅','Aumento de potencia','Puissance accrue','Feuerkraftschub','Bônus de poder de fogo'],
  rapid:['속사 모드','Rapid-fire mode','速射モード','速射模式','Modo de fuego rápido','Tir rapide','Schnellfeuermodus','Modo de disparo rápido'],
  auto:['스킬 자동 사용','Auto skills','スキル自動使用','自动释放技能','Habilidades automáticas','Compétences automatiques','Automatische Skills','Habilidades automáticas'],
  active:['효과 적용 중','Effect active','効果中','效果生效中','Efecto activo','Effet actif','Effekt aktiv','Efeito ativo'],
  locked:['연구소에서 Lv.1 연구 후 사용','Research Lv.1 to unlock','研究所でLv.1を研究','研究所研究至Lv.1后解锁','Investiga Nv.1 para desbloquear','Recherchez le Niv.1','Forschung Stufe 1 nötig','Pesquise Nv.1 para liberar'],
  duration:['지속시간','Duration','持続時間','持续时间','Duración','Durée','Dauer','Duração'],
  immunity:['받는 피해','Incoming damage','被ダメージ','所受伤害','Daño recibido','Dégâts reçus','Erlittener Schaden','Dano recebido'],
  immune:['모두 차단','Fully blocked','全て無効','全部免疫','Bloqueado por completo','Bloqués','Vollständig blockiert','Bloqueado'],
  heal:['초당 최대 체력 회복','Max HP healed per second','毎秒最大HP回復','每秒恢复最大生命值','PS máx. recuperados / s','PV max soignés / s','Max. LP je Sekunde','PV máx. curados por segundo'],
  attack:['본체 공격력 보너스','Core attack bonus','本体攻撃力ボーナス','机体攻击加成','Bonificación de ataque','Bonus d’attaque','Kernangriffsbonus','Bônus de ataque do núcleo'],
  fireRate:['본체 공격 속도 보너스','Core fire rate bonus','本体攻撃速度ボーナス','机体攻速加成','Bonificación de cadencia','Bonus de cadence','Feuerratenbonus','Bônus de cadência'],
  ready:['사용 가능','Ready','使用可能','可使用','Disponible','Prêt','Bereit','Disponível'],
  waiting:['대상 대기','Waiting for a target','対象待ち','等待目标','Esperando objetivo','En attente d’une cible','Wartet auf ein Ziel','Aguardando alvo'],
  inspect:['길게 누르면 상세 정보','Hold for details','長押しで詳細','长按查看详情','Mantén pulsado para ver detalles','Maintenez pour les détails','Für Details gedrückt halten','Pressione para ver detalhes'],
  close:['닫기','Close','閉じる','关闭','Cerrar','Fermer','Schließen','Fechar'],
  hull:['본체 지름','core diameter','本体の直径','机体直径','diámetro del núcleo','diamètre du noyau','Kerndurchmesser','diâmetro do núcleo'],
  push:['밀어내는 거리','Push distance','押し出す距離','击退距离','Distancia de empuje','Distance de recul','Stoßweite','Distância de repulsão'],
  slow:['감속 지속시간','Slow duration','減速時間','减速持续时间','Duración de ralentización','Durée du ralentissement','Verlangsamungsdauer','Duração da lentidão'],
  normalSlow:['일반 적 이동속도 감소','Normal enemy movement slow','通常敵の移動速度低下','普通敌人移动减速','Ralentización de enemigos normales','Ralentissement des ennemis','Tempoverlust normaler Gegner','Lentidão de inimigos comuns'],
  bossSlow:['보스 이동속도 감소','Boss movement slow','ボスの移動速度低下','首领移动减速','Ralentización de jefes','Ralentissement des boss','Tempoverlust von Bossen','Lentidão de chefes'],
  orbitalHelp:['가까운 적을 향해 일정 간격으로 발사합니다. 지나간 부하 영역의 특성이 적용됩니다.','Fires at regular intervals toward the nearest enemy and gains follower effects from crossed zones.','近い敵に一定間隔で発射し、通過したスロットの効果を得ます。','按固定间隔朝最近的敌人发射，并获得经过区域的随从效果。','Dispara a intervalos regulares al enemigo más cercano y adquiere los efectos de las zonas atravesadas.','Tire à intervalles réguliers vers l’ennemi le plus proche et bénéficie des effets des zones traversées.','Feuert regelmäßig auf den nächsten Gegner und übernimmt die Effekte durchquerter Zonen.','Dispara em intervalos regulares contra o inimigo mais próximo e recebe efeitos das áreas atravessadas.'],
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
    barrier:<><path d="m12 2 8 3v7c0 4-4 7-8 10-4-3-8-6-8-10V5z"/><path d="m8.5 12 2.2 2.2 4.8-5"/></>,
    repair:<><circle cx="12" cy="12" r="9"/><path d="M12 7v10M7 12h10"/></>,
    amplify:<><path d="m12 2 2.3 7.7 7.7 2.3-7.7 2.3-2.3 7.7-2.3-7.7L2 12l7.7-2.3z"/><path d="m4 4 2 2m12 12 2 2"/></>,
    rapid:<><path d="m14 3-7 10h5l-2 8 8-11h-5z"/><path d="M2 8h5M2 16h5m11-9h4m-4 10h4"/></>,
    orbital:<><path d="M17 3 7 15m13-10-8 9m2-12L6 11m6 5v2m-6-1-2 3m4-3 1 3m6-6 3 2"/><path d="M4 21h16"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{art[id]}</svg>;
}
export default function SkillPanelV88({engine,locale='ko',disabled=false,practice,practiceSkill,onActivate,onAutoToggle,onQueueSkill,manualOnly=false}){
  const [,redraw]=useReducer(n=>n+1,0);
  const [opened,setOpened]=useState(null),titleId=useId();
  const press=useRef(null),suppress=useRef(false),tooltip=useRef(null),row=useRef(null);
  const available=useRef(false);
  available.current=Boolean(!disabled&&engine&&!engine.state.gameOver);
  const clearPress=()=>{if(press.current)clearTimeout(press.current.timer);press.current=null;};
  const inspect=(id,button,kind)=>{
    if(!available.current)return;
    const rect=button.getBoundingClientRect();
    const width=Math.min(232,window.innerWidth-16);
    const left=Math.max(8,Math.min(window.innerWidth-width-8,rect.left+rect.width/2-width/2));
    setOpened({id,kind,width,left,bottom:window.innerHeight-rect.top+7,maxHeight:Math.max(80,rect.top-15)});
  };
  const dismiss=()=>{clearPress();setOpened(null);};
  useAndroidBack(130,()=>{if(!opened)return false;dismiss();return true;});
  useEffect(()=>()=>{if(press.current)clearTimeout(press.current.timer);},[]);
  useEffect(()=>{if(disabled||engine?.state.gameOver)dismiss();},[disabled,engine?.state.gameOver]);
  const inspecting=Boolean(opened);
  useEffect(()=>{
    if(!inspecting)return;
    const tip=tooltip.current;
    const hide=()=>dismiss();
    const hideOnBackground=()=>{if(document.hidden)hide();};
    tip?.addEventListener('dismiss-skill-tip',hide);
    window.addEventListener('resize',hide);
    window.addEventListener('blur',hide);
    document.addEventListener('visibilitychange',hideOnBackground);
    return ()=>{tip?.removeEventListener('dismiss-skill-tip',hide);window.removeEventListener('resize',hide);window.removeEventListener('blur',hide);document.removeEventListener('visibilitychange',hideOnBackground);};
  },[inspecting]);
  const pointerDown=(event,skill)=>{
    if(disabled||event.button!==0||!event.isPrimary||press.current)return;
    clearPress();setOpened(null);suppress.current=false;
    const button=event.currentTarget,pointer=event.pointerId;
    const data={pointer,id:skill.id,x:event.clientX,y:event.clientY};
    button.setPointerCapture?.(pointer);
    data.timer=setTimeout(()=>{
      if(press.current!==data||!available.current)return;
      data.held=true;suppress.current=true;
      inspect(skill.id,button,'pointer');
    },480);
    press.current=data;
  };
  const pointerMove=event=>{
    const start=press.current;
    if(start?.pointer!==event.pointerId)return;
    if(start.held){
      // Captured pointer events stay on the first button. Hit-test the finger's
      // actual position instead, and leave the current tip up between buttons.
      const button=document.elementFromPoint(event.clientX,event.clientY)?.closest('button[data-skill]');
      const id=button?.dataset.skill;
      if(button?.parentElement===row.current&&id!==start.id){
        start.id=id;
        inspect(id,button,'pointer');
      }
      return;
    }
    if(Math.hypot(event.clientX-start.x,event.clientY-start.y)<=12)return;
    suppress.current=true;clearPress();
  };
  const pointerEnd=event=>{
    const start=press.current;
    if(start?.pointer!==event.pointerId)return;
    if(start.held||event.type!=='pointerup')suppress.current=true;
    dismiss();
  };
  if(!engine||engine.state.gameOver)return null;
  const statuses=engine.skillStatus;
  const equipped=engine.skillLoadout.map(id=>statuses.find(skill=>skill.id===id));
  const selected=equipped.find(skill=>skill?.id===opened?.id);
  const nameFor=key=>getSkillCopy(key,locale);
  const num=n=>n.toLocaleString(locale,{maximumFractionDigits:1});
  const sec=n=>n.toLocaleString(locale,{style:'unit',unit:'second',unitDisplay:'narrow',maximumFractionDigits:1});
  const effects=engine.skillEffects;
  const timed=selected?.effect?(selected.unlocked?effects[selected.id]:battleSkillEffectAt(selected.id,1)):null;
  const percent=n=>n.toLocaleString(locale,{style:'percent',maximumFractionDigits:1});
  const points=n=>'+'+num(n*100)+'%p';
  const detailRows=!selected?[]:[
    ...({shockwave:[['push',nameFor('hull')+' ×'+num(effects.distance/craftBodyDiameter(engine))]],
      gravity:[['slow',sec(effects.duration)],['normalSlow','40%'],['bossSlow','25%']],
      orbital:[['count',num(effects.projectiles)],['spread',sec(orbitalLaunchSeconds(effects.projectiles))],['damage',displayAmount(engine.coreCombatStats.damage,locale)]]
    }[selected.id]||[]),
    ...(timed?[['duration',sec(timed.duration)],
      ...(selected.id==='barrier'?[['immunity',nameFor('immune')]]:selected.id==='repair'?[['heal',percent(timed.rate)]]
        :selected.id==='amplify'?[['attack','×'+timed.multiplier.toLocaleString(locale,{minimumFractionDigits:1,maximumFractionDigits:1})]]
        :[['fireRate',points(timed.rate)]])]:[]),
    ['cooldown',sec(selected.cooldown)],
    ...(selected.activeRemaining>0?[['active',sec(Math.ceil(selected.activeRemaining))]]:[]),
    ...(selected.remaining>0?[['left',sec(Math.ceil(selected.remaining))]]:[])
  ];
  return <div className="sr88-skills" ref={row} role="group" aria-label={getSkillCopy('categorySkills',locale)}>
    {Array.from({length:3},(_,i)=>equipped[i]).map((skill,index)=>{
      if(!skill)return <span className="sr109-empty-skill" aria-hidden="true" key={'empty-'+index}><i/></span>;
      const name=getSkillCopy(skill.id,locale);
      const time=Math.ceil(skill.remaining);
      const seconds=sec(time);
      const cooling=skill.remaining>0;
      const fill=Math.max(0,Math.min(100,100*(1-skill.remaining/skill.cooldownDuration)));
      return <button type="button" key={skill.id} data-skill={skill.id} data-skill-practice-focus={practice==='cast'&&skill.id===practiceSkill||undefined} data-inspecting={selected?.id===skill.id||undefined} data-ready={skill.ready} data-cooling={cooling} data-active={skill.activeRemaining>0} data-locked={!skill.unlocked||undefined} disabled={disabled}
        title={name+' · '+nameFor('inspect')} aria-keyshortcuts="Shift+Enter" aria-describedby={selected?.id===skill.id?titleId:undefined}
        aria-label={name+' · '+(!skill.unlocked?nameFor('locked'):skill.activeRemaining>0?nameFor('active'):time?seconds:getSkillCopy(skill.hasTarget?'ready':'waiting',locale))} style={{'--skill-ink':skill.ink}}
        onPointerDown={event=>pointerDown(event,skill)} onPointerMove={pointerMove}
        onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd}
        onContextMenu={event=>event.preventDefault()}
        onBlur={()=>{if(opened?.kind==='keyboard')dismiss();}}
        onKeyDown={event=>{if(event.key==='Enter'&&event.shiftKey){event.preventDefault();inspect(skill.id,event.currentTarget,'keyboard');}else if(event.key==='Escape'&&opened){event.stopPropagation();dismiss();}}}
        onClick={event=>{
          if((event.detail!==0||event.nativeEvent.pointerType)&&suppress.current){suppress.current=false;event.preventDefault();return;}
          if(!opened&&!disabled&&skill.ready&&(onQueueSkill?onQueueSkill(skill.id):engine.activateSkill(skill.id))){redraw();onActivate?.(skill.id);}
        }}>
        <span className="sr109-skill-face" aria-hidden="true">
        {cooling&&<svg className="sr100-skill-cooldown" aria-hidden="true" viewBox="0 0 44 44">
          <circle cx="22" cy="22" r="20" pathLength="100"/>
          <circle cx="22" cy="22" r="20" pathLength="100" transform="rotate(-90 22 22)" strokeDasharray={fill+' 100'}/>
        </svg>}
        {skill.ready&&!disabled&&<span className="sr100-skill-ready-flare" aria-hidden="true"/>}
        <SkillGlyph id={skill.id}/>
        {!skill.unlocked&&<small aria-hidden="true" className="sr101-skill-lock"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="2.2" y="5.5" width="7.6" height="5.3" rx="1"/><path d="M4 5.5V3.4a2 2 0 0 1 4 0v2.1"/></svg></small>}
        {time>0&&<small aria-hidden="true">{Math.ceil(skill.activeRemaining)||time}</small>}
        </span>
        <span className="sr122-skill-label" aria-hidden="true">{name}</span>
      </button>;
    })}
    {!manualOnly&&<button type="button" className="sr-auto-skill" aria-label={nameFor('auto')} title={nameFor('auto')}
      data-skill-practice-focus={practice==='auto'||undefined} aria-pressed={engine.autoSkills} disabled={disabled||practice==='cast'||!equipped.some(skill=>skill?.unlocked)}
      onClick={()=>{engine.autoSkills=!engine.autoSkills;redraw();onAutoToggle?.(engine.autoSkills);}}>
      <span>AUTO</span><b aria-hidden="true">{engine.autoSkills?'ON':'OFF'}</b>
    </button>}
    {selected&&createPortal(<div id={titleId} data-skill-inspect className="sr93-skill-tooltip" role="tooltip" ref={tooltip}
      style={{'--skill-ink':selected.ink,left:opened.left,width:opened.width,bottom:opened.bottom,maxHeight:opened.maxHeight}}>
        <h2><SkillGlyph id={selected.id}/>{nameFor(selected.id)}</h2>
        {!selected.unlocked&&<p>{nameFor('locked')}</p>}
        {selected.id==='orbital'&&<p>{nameFor('orbitalHelp')}</p>}
        <dl>{detailRows.map(([label,value])=><div key={label}><dt>{nameFor(label)}</dt><dd>{value}</dd></div>)}</dl>
    </div>,document.body)}
  </div>;
}
