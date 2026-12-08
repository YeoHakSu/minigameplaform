import React, { useRef, useState } from 'react';
import { localized, LANGUAGES, translate } from './i18n.jsx';
import { statResearchBonus } from './games/star-breaker/core/campaignV30.js';
import {battleSkillEffects,BATTLE_SKILLS} from './games/star-breaker/core/battleSkillsV88.js';
import {skillCopyV88,getSkillCopy} from './games/star-breaker/SkillPanelV88.jsx';
import { relicLabEffects } from './games/star-breaker/core/growthV31.js';
import { BATTLE_UPGRADE_BASE_CAP, LAB_SPEED_MILESTONES, speedTierForResearch } from './games/star-breaker/core/upgradeCapV61.js';
import { storageHours } from './games/star-breaker/core/economyV36.js';
import {
  LAB_DISCOUNT_STEP, LAB_START_GOLD_PER_LEVEL, LAB_TECHS, getLabTech, labPreview, labQuote, labTechLevel, labSpeedDungeonProgress, readLabSchedule,
  scheduleLabResearch, cancelQueuedLabResearch, stopLabResearch, finishLabWithStarCrystals
} from './games/star-breaker/core/labV50.js';
import { BETA_TOOLS_ENABLED } from './games/star-breaker/core/betaToolsV76.js';
import { instantResearchCrystalCost, starCrystalBalance } from './games/star-breaker/core/premiumV76.js';
import './ResearchV50.css';

const strings = {
  categorySkills: skillCopyV88.categorySkills,
  list: ['연구 항목','Research projects','研究項目','研究项目','Proyectos','Projets','Forschungen','Projetos'],
  current: ['현재 효과','Current effect','現在の効果','当前效果','Efecto actual','Effet actuel','Aktueller Effekt','Efeito atual'],
  nextEffect: ['다음 효과','Next effect','次の効果','下一级效果','Próximo efecto','Prochain effet','Nächster Effekt','Próximo efeito'],
  runningEffect: ['완료 후 효과','After completion','完了後の効果','完成后效果','Al completar','Après la fin','Nach Abschluss','Ao concluir'],
  reservedEffect: ['예약 효과','Queued effect','予約後の効果','预约效果','Efecto en cola','Effet en attente','Vorgemerkter Effekt','Efeito na fila'],
  nextTime: ['연구 소요 시간','Research duration','研究所要時間','研究所需时间','Duración de la investigación','Durée de recherche','Forschungsdauer','Tempo de pesquisa'],
  credit: ['저장된 연구 시간 단축','Saved research time credit','保存済みの研究短縮時間','已存储的研究加速时间','Crédito de investigación guardado','Crédit de recherche conservé','Gespeicherte Zeitgutschrift','Crédito de pesquisa guardado'],
  remaining: ['남은 시간','Time left','残り時間','剩余时间','Tiempo restante','Temps restant','Restzeit','Tempo restante'],
  autoStart: ['현재 연구가 끝나면 자동 시작','Starts automatically after the current research','現在の研究完了後、自動で開始','当前研究结束后自动开始','Empieza al terminar la investigación actual','Démarre à la fin de la recherche en cours','Startet nach Abschluss der laufenden Forschung','Começa ao concluir a pesquisa atual'],
  stop: ['중단','Stop','中止','停止','Detener','Arrêter','Stoppen','Parar'],
  stopTitle: ['연구를 중단할까요?','Stop research?','研究を中止しますか？','停止研究？','¿Detener la investigación?','Arrêter la recherche ?','Forschung stoppen?','Parar a pesquisa?'],
  stopBody: ['지금까지 진행한 시간이 사라집니다. 일반 연구에는 포인트가 들지 않습니다. 다음 연구 예약이 있으면 함께 취소됩니다.','Elapsed progress is lost. Standard research costs no points. Any queued research will also be canceled.','これまでの進捗は失われます。通常研究にポイントは不要です。次の研究を予約している場合は同時に取り消されます。','已用时间将丢失。普通研究无需点数，已预约的下一项研究也将取消。','Se pierde el progreso. La investigación normal no cuesta puntos. Si hay una investigación en cola, también se cancela.','La progression est perdue. La recherche normale ne coûte aucun point. La recherche en attente sera aussi annulé.','Der Fortschritt geht verloren. Reguläre Forschung kostet keine Punkte. Eine vorgemerkte Forschung wird ebenfalls storniert.','O progresso será perdido. A pesquisa normal não custa pontos. Uma pesquisa na fila também será cancelado.'],
  refundLegacy: ['이전 버전에서 낸 포인트는 골드로 돌려받습니다.','Points paid in earlier versions will be refunded as gold.','旧バージョンで支払ったポイントはゴールドで返還されます。','旧版本支付的点数将以金币退还。','Los puntos pagados en versiones anteriores se devuelven en oro.','Les points versés dans les anciennes versions sont remboursés en or.','In früheren Versionen gezahlte Punkte werden als Gold erstattet.','Pontos pagos em versões anteriores serão devolvidos em ouro.'],
  'relic:drawCooldown':['장비 뽑기 시간 단축','Faster gear draws','装備抽選時間短縮','缩短装备抽取时间','Extracción de equipo más rápida','Tirage d’équipement plus rapide','Schnellere Ausrüstungsziehung','Sorteio de equipamento mais rápido'],
  pierceChance: ['1회 관통 확률','Single-pierce chance','1回貫通の確率','单次穿透概率','Probabilidad de perforar una vez','Chance de transpercer une fois','Chance auf einmaliges Durchdringen','Chance de perfurar uma vez'],
  outerIntercept: ['외곽 요격 강화','Outer interception','外周迎撃強化','外围拦截强化','Intercepción exterior','Interception extérieure','Äußeres Abfangen','Interceptação externa'],
  instant: ['즉시 완료','Finish now','今すぐ完了','立即完成','Completar ahora','Terminer maintenant','Jetzt abschließen','Concluir agora'],
  premiumUnavailable: ['결제 연동 후 이용 가능','Available after billing is enabled','決済連携後に利用可能','支付启用后可用','Disponible al habilitar pagos','Disponible après activation des paiements','Nach Aktivierung der Zahlungen verfügbar','Disponível após ativar pagamentos'],
  categoryAll: ['전체','All','すべて','全部','Todo','Tout','Alle','Todos'],
  categoryCombat: ['전투','Combat','戦闘','战斗','Combate','Combat','Kampf','Combate'],
  categoryGear: ['장비','Equipment','装備','装备','Equipo','Équipement','Ausrüstung','Equipamento'],
  categoryOperations: ['운영','Operations','運用','运营','Gestión','Gestion','Betrieb','Gestão'],
  battleSpeed: ['전투 배속 해금','Battle speed unlock','戦闘倍速の解放','解锁战斗倍速','Desbloqueo de velocidad','Déblocage de vitesse','Kampftempo freischalten','Desbloqueio de velocidade'],
  upgradeCap: ['전투 강화 레벨 상한','Battle upgrade level cap','戦闘強化レベル上限','战斗强化等级上限','Límite de mejora en combate','Niveau max des améliorations en combat','Stufenlimit für Kampfverbesserungen','Limite de melhoria em combate'],
  'stat:goldGain': ['골드 획득','Gold from kills','撃破ゴールド獲得','击杀金币收益','Oro por bajas','Or des éliminations','Gold pro Abschuss','Ouro por abates'],
  speedGate: ['일일 던전 {n}/3종 클리어','Daily dungeons cleared {n}/3','デイリーダンジョン {n}/3種クリア','每日地下城通关 {n}/3种','Mazmorras diarias superadas {n}/3','Donjons quotidiens terminés {n}/3','Tagesverliese abgeschlossen {n}/3','Masmorras diárias concluídas {n}/3'],
  startGold: ['전투 시작 골드','Starting battle gold','戦闘開始時ゴールド','战斗初始金币','Oro inicial de combate','Or de départ en combat','Startgold im Kampf','Ouro inicial de combate'],
  active: ['연구 중', 'In progress', '研究中', '研究中', 'En curso', 'En cours', 'Läuft', 'Em andamento'],
  queued: ['다음 레벨 예약됨', 'Next level queued', '次のレベルを予約済み', '已预约下一级', 'Siguiente nivel en cola', 'Niveau suivant programmé', 'Nächste Stufe vorgemerkt', 'Próximo nível na fila'],
  queueOther: ['다음 연구로 예약','Queue next research','次の研究に予約','预约为下一项研究','Poner en cola','Programmer ensuite','Als Nächstes vormerken','Reservar próxima pesquisa'],
  nextBooked: ['다음 연구 예약됨','Next research queued','次の研究を予約済み','下一项研究已预约','Próxima investigación en cola','Prochaine recherche planifiée','Nächste Forschung vorgemerkt','Próxima pesquisa na fila'],
  booked: ['예약됨','Queued','予約済み','已预约','En cola','En attente','Vorgemerkt','Na fila'],
  completed: ['연구 완료','Research complete','研究完了','研究完成','Investigación completada','Recherche terminée','Forschung abgeschlossen','Pesquisa concluída'],
  dismiss: ['접기','Collapse','折りたたむ','收起','Contraer','Réduire','Einklappen','Recolher'],
  cancelTitle: ['예약을 취소할까요?','Cancel queued research?','予約を取り消しますか？','取消研究预约？','¿Cancelar la investigación en cola?','Annuler la recherche en attente ?','Vorgemerkte Forschung stornieren?','Cancelar a pesquisa na fila?'],
  cancelBody: ['현재 연구는 계속 진행됩니다.','The current research will keep running.','進行中の研究は続きます。','当前研究将继续。','La investigación actual continuará.','La recherche en cours continuera.','Die laufende Forschung wird fortgesetzt.','A pesquisa atual vai continuar.'],
  cancel: ['예약 취소','Cancel queue','予約取消','取消预约','Cancelar reserva','Annuler la réservation','Vormerkung stornieren','Cancelar reserva'],
  time: ['연구 시간 단축', 'Shorter research time', '研究時間短縮', '缩短研究时间', 'Menos tiempo de investigación', 'Temps de recherche réduit', 'Kürzere Forschungszeit', 'Menor tempo de pesquisa'],
  start: ['연구 시작', 'Start research', '研究を開始', '开始研究', 'Iniciar', 'Lancer', 'Starten', 'Iniciar'],
  queue: ['다음 레벨 예약', 'Queue next level', '次のレベルを予約', '预约下一级', 'Poner siguiente nivel en cola', 'Programmer le niveau suivant', 'Nächste Stufe vormerken', 'Reservar próximo nível'],
};
const attackResearchNotes = {
  pierceChance: ['최대 1회 · 기본탄이 일반 적을 맞힐 때','At most once, when a basic shot hits a normal enemy','最大1回：通常弾が一般敵に命中したとき','最多一次：基础弹命中普通敌人时','Hasta una vez al acertar a un enemigo normal con un disparo básico','Une seule fois lorsqu’un tir de base touche un ennemi normal','Höchstens einmal, wenn ein Basisschuss einen normalen Gegner trifft','Até uma vez quando um tiro básico atinge um inimigo comum'],
  outerIntercept: ['장착한 가장 바깥 부하 영역 밖에서 기본탄 피해만 증가','Boosts only basic-shot damage outside the outermost equipped follower ring','装備した最外周の部下エリアより外側で、通常弾のダメージのみ増加','仅提升已装备的最外层随从区域外的基础弹伤害','Solo aumenta el daño del disparo básico fuera del anillo equipado más externo','Augmente uniquement les dégâts du tir de base au-delà du dernier anneau équipé','Erhöht nur den Basisschaden außerhalb des äußersten ausgerüsteten Begleiterrings','Aumenta somente o dano básico fora do anel equipado mais externo']
};
const labFirst = [
  'stat:damage','stat:attackSpeed','stat:crit','stat:critDamage','pierceChance','outerIntercept',
  'stat:maxHp','stat:regen','startGold','stat:goldRate','stat:goldGain','battleSpeed','upgradeCap',
  'relic:quality','relic:extra','relic:batch','relic:drawCooldown','relic:capacity','relic:sale',
  'time','storage'
];
const categories = ['categoryAll','categoryCombat','categorySkills','categoryGear','categoryOperations'];
const categoryFor = id => id.startsWith('relic:') ? 'categoryGear'
  : id.startsWith('skill:') ? 'categorySkills'
  : ['storage','time'].includes(id) ? 'categoryOperations' : 'categoryCombat';
const labList = [...labFirst.map(getLabTech), ...LAB_TECHS.filter(tech=>!labFirst.includes(tech.id))];
const get = (key, locale) => strings[key][Math.max(0, LANGUAGES.findIndex(([code]) => code === locale))];
const techName = (tech, locale) => tech.id.startsWith('skill:')?getSkillCopy(tech.id.slice(6),locale):Object.hasOwn(strings, tech.id) ? get(tech.id, locale) : translate(tech.name, locale);
const clock = (millis, locale) => {
  const seconds = Math.max(0, Math.ceil(millis / 1000));
  const unit = (value, name) => value.toLocaleString(locale,{style:'unit',unit:name,unitDisplay:'narrow'});
  if (seconds >= 86400) {
    const days = Math.floor(seconds / 86400), hours = Math.floor(seconds % 86400 / 3600);
    return unit(days,'day') + (hours ? ' ' + unit(hours,'hour') : '');
  }
  if (seconds >= 3600) {
    const hours = Math.floor(seconds / 3600), minutes = Math.floor(seconds % 3600 / 60);
    return unit(hours,'hour') + (minutes ? ' ' + unit(minutes,'minute') : '');
  }
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
};
const names = {
  ...Object.fromEntries(BATTLE_SKILLS.map(skill=>[skill.tech,[skill.glyph,skill.ink]])),
  pierceChance: ['➳','#e7afff'], outerIntercept: ['◉','#8fdcff'],
  damage: ['⚔','#75d9ff'], attackSpeed: ['⚡','#75d9ff'], critDamage: ['✦','#d5a5ff'],
  crit: ['◎','#d5a5ff'], maxHp: ['⬟','#79e4ad'], regen: ['✚','#79e4ad'],
  upgradeCap: ['↑','#90dffc'], goldRate: ['◇','#ffd47c'], goldGain: ['◇','#f7ca86'], startGold: ['◇','#ffd47c'], battleSpeed: ['⏩','#75d9ff'], storage: ['▤','#6edfd5'], time: ['◷','#a6d3ff']
};
function effectLabel(campaign, tech, level, locale) {
  if(tech.id.startsWith('skill:')){
    const values=battleSkillEffects({[tech.id.slice(6)]:level}),number=n=>n.toLocaleString(locale,{maximumFractionDigits:1});
    if(tech.id==='skill:shockwave')return number(values.distance)+' px';
    if(tech.id==='skill:gravity')return values.duration.toLocaleString(locale,{style:'unit',unit:'second',unitDisplay:'narrow',maximumFractionDigits:1});
    return number(values.projectiles)+(locale==='ko'?'발':'');
  }
  if (tech.id === 'upgradeCap') return 'Lv.' + (BATTLE_UPGRADE_BASE_CAP + level).toLocaleString(locale);
  if (tech.id === 'battleSpeed') return '×' + (2+speedTierForResearch(level)).toLocaleString(locale);
  if (tech.id === 'startGold') return '+' + (level*LAB_START_GOLD_PER_LEVEL).toLocaleString(locale) + ' ◇';
  if (tech.id === 'storage') {
    const mins=Math.round(storageHours({...campaign,storageLevel:level})*60);
    return clock(mins*60000,locale);
  }
  if (tech.id === 'relic:drawCooldown') {
    const ms=relicLabEffects({...campaign.growth.relicLab,drawCooldown:level}).duration;
    return (ms/1000).toLocaleString(locale,{style:'unit',unit:'second',minimumFractionDigits:2,maximumFractionDigits:2});
  }
  if (tech.id === 'pierceChance') return '+' + level.toLocaleString(locale) + '%p';
  if (tech.id === 'outerIntercept') return '+' + level.toLocaleString(locale) + '%';
  if (tech.id === 'time') return '−' + level * LAB_DISCOUNT_STEP + '%';
  if (tech.id.startsWith('stat:')) {
    const value = Number((statResearchBonus(campaign,tech.key,level) * 100).toFixed(1));
    return '+' + value.toLocaleString(locale) + (['crit','critDamage'].includes(tech.key) ? '%p' : '%');
  }
  const effect = relicLabEffects({ ...campaign.growth.relicLab, [tech.key]: level });
  const labels = {
    quality: effect.quality + '%', extra: Number((effect.extra * 100).toFixed(1)).toLocaleString(locale) + '%',
    batch: translate(effect.batch + '개', locale), duration: translate((effect.duration / 1000).toLocaleString(locale, {minimumFractionDigits:2,maximumFractionDigits:2}) + '초', locale),
    capacity: translate(effect.capacity + '개', locale), sale: '×' + Number(effect.sale.toFixed(1)).toLocaleString(locale)
  };
  return labels[tech.key];
}
function ResearchDuration({millis, text, locale}) {
  return <small className="sr69-lab-duration" data-lab-duration={millis} title={text}><span aria-hidden="true">◷ </span>{clock(millis,locale)}</small>;
}
function Research({locale='ko', p, now=Date.now(), onChange, tab, askConfirm, onResearchUpdate}) {
  const state=useRef(p);
  const [category,setCategory]=useState('categoryAll');
  state.current=p;
  if (tab!=='upgrade') return null;
  const apply = update => {
    const next = update(state.current);
    if(next===state.current)return;
    state.current=next;
    onChange(next);
  };
  const commit=onResearchUpdate||apply;
  const choose=id=>commit(campaign=>scheduleLabResearch(campaign,id));
  const schedule = readLabSchedule(p);
  const { active, queued } = schedule;
  const stop=()=>{
    const live=readLabSchedule(state.current);
    if(!active||!askConfirm||live.active?.id!==active.id||live.active?.level!==active.level||live.active?.endsAt!==active.endsAt)return;
    const paid=live.active.paid+(live.queued?.paid||0);
    askConfirm(get('stopTitle',locale),get('stopBody',locale)+(paid?' '+get('refundLegacy',locale):''),()=>{
      commit(value=>stopLabResearch(value,active,Date.now()));
    },get('stop',locale));
  };
  const cancelReservation=()=>{
    if(!askConfirm||!queued||!active)return;
    const matches=value=>{
      const {active:current,queued:next}=readLabSchedule(value);
      return current?.id===active.id&&current.level===active.level&&current.endsAt===active.endsAt&&
        next?.id===queued.id&&next.level===queued.level;
    };
    if(!matches(state.current))return;
    askConfirm(get('cancelTitle',locale),get('cancelBody',locale)+(queued.paid?' '+get('refundLegacy',locale):''),()=>{
      commit(value=>matches(value)?cancelQueuedLabResearch(value):value);
    },get('cancel',locale));
  };
  const number=n=>n.toLocaleString(locale);
  const cost=active?instantResearchCrystalCost(active.endsAt-now):0;
  const balance=starCrystalBalance(p);
  const betaWalletActive=BETA_TOOLS_ENABLED&&Boolean(p.betaV76);
  const canFinish=betaWalletActive&&Boolean(askConfirm)&&cost>0&&balance>=cost&&active?.level<=getLabTech(active?.id)?.cap;
  const crystalName=locale==='ko'?'테스트 크리스탈':'Test Crystals';
  const finish=()=>{
    if(!active||!canFinish)return;
    const approval={...active,cost};
    const body=locale==='ko'
      ? `테스트 크리스탈 ${number(cost)}개를 사용합니다. 보유 ${number(balance)}개 → 사용 후 ${number(balance-cost)}개. 확인 시 남은 시간이 줄어 비용이 내려갈 수 있습니다.`
      : `Use ${number(cost)} test crystals. Balance: ${number(balance)} → ${number(balance-cost)}. The cost may decrease as time elapses.`;
    askConfirm(locale==='ko'?'연구를 즉시 완료할까요?':'Finish research now?',body,
      ()=>commit(value=>finishLabWithStarCrystals(value,approval,Date.now())),get('instant',locale));
  };
  const lvl=n=>'Lv.'+number(n);
  return <section className="sr67-lab" aria-label={get('list',locale)}>
    {p.growth.dungeonResearchMs>0&&<small className="sr67-lab-credit">{get('credit',locale)} · {clock(p.growth.dungeonResearchMs,locale)}</small>}
    <div className="sr74-lab-grid">
    <nav className="sr74-lab-categories" aria-label={get('list',locale)}>
      {categories.map(key=><button type="button" key={key} className="sr74-lab-category"
        aria-pressed={category===key} onClick={()=>setCategory(key)}>{get(key,locale)}</button>)}
    </nav>
    <div className="sr74-lab-items">
    {labList.filter(entry=>category==='categoryAll'||categoryFor(entry.id)===category).map(entry=>{
      const current=labTechLevel(p,entry.id);
      const running=active?.id===entry.id;
      const done=current>=entry.cap;
      const pending=queued?.id===entry.id&&!running;
      const reservation=running?queued:null;
      const preview=labPreview(p,entry.id);
      const quote=labQuote(p,entry.id);
      // A running row previews its in-progress upgrade, not a reserved extra level.
      const targetLevel=done?null:running?(active.legacySpeedGrant??active.level):preview?.level;
      const speedGate=entry.id==='battleSpeed'&&!running&&preview?.level===LAB_SPEED_MILESTONES[0]&&labSpeedDungeonProgress(p)<3;
      const showTarget=targetLevel>current;
      const [symbol,color]=names[entry.key||entry.id]||['◆','#80dfff'];
      const name=techName(entry,locale);
      return <article className="sr67-lab-item" key={entry.id} data-lab-tech={entry.id} data-lab-active={running||undefined} data-lab-pending={pending||undefined}>
        <div className="sr67-lab-line">
          <div className="sr67-lab-description">
            <div className="sr68-lab-title"><strong title={name}><i aria-hidden="true" style={{color}}>{symbol}</i>{name}</strong></div>
            <div className="sr67-lab-effects">
              <small data-lab-effect="current">{get('current',locale)}<b>{effectLabel(p,entry,current,locale)}</b></small>
              {showTarget&&<><span className="sr69-lab-arrow" aria-hidden="true">→</span>
              <small data-lab-effect="target">{get(running?'runningEffect':pending?'reservedEffect':'nextEffect',locale)}<b>{effectLabel(p,entry,targetLevel,locale)}</b></small></>}
            </div>
          </div>
          <b className="sr70-lab-level" data-lab-level={current} data-lab-max-level={entry.cap}>{lvl(Math.min(current,entry.cap))} / {number(entry.cap)}{done&&<small>MAX</small>}</b>
          <button type="button" className={'sr67-lab-action '+(running?'sr67-lab-stop':pending?'sr67-lab-booked':active?'sr67-lab-queue':'sr54-lab-primary')+(!active&&!done?' sr70-lab-start':'')}
            disabled={running||pending?!askConfirm:!quote} onClick={running?stop:pending?cancelReservation:()=>choose(entry.id)}>
            <span>{running?get('stop',locale):pending?get('booked',locale):done?translate('연구 완료',locale):speedGate?get('speedGate',locale).replace('{n}',labSpeedDungeonProgress(p)):get(active?'queueOther':'start',locale)}</span>
            {!running&&!done&&preview&&<ResearchDuration millis={preview.durationMs} text={get('nextTime',locale)} locale={locale}/>}
          </button>
        </div>
        {attackResearchNotes[entry.id]&&<small className="sr81-lab-attack-note">{attackResearchNotes[entry.id][Math.max(0, LANGUAGES.findIndex(([code])=>code===locale))]}</small>}
        {running&&<div className="sr67-lab-status" aria-label={get('active',locale)}>
          <div className="sr67-lab-run">
            <strong>{get('active',locale)} · {lvl(active.legacySpeedGrant??active.level)}</strong>
            <small>{get('remaining',locale)} <b data-lab-remaining>{clock(active.endsAt-now,locale)}</b></small>
          </div>
          <progress aria-label={get('active',locale)} max={active.durationMs} value={Math.min(active.durationMs,Math.max(0,active.durationMs-Math.max(0,active.endsAt-now)))}/>
          <div className="sr67-lab-controls">
            <button type="button" className="sr54-lab-instant" disabled={!canFinish} onClick={finish}>
              {get('instant',locale)} <small>{betaWalletActive?`${crystalName} ${number(cost)} / ${number(balance)}`:get('premiumUnavailable',locale)}</small>
            </button>
            {!reservation&&quote&&<button type="button" className="sr67-lab-queue sr69-lab-queue-action" onClick={()=>choose(entry.id)}><span>{get('queue',locale)} · {lvl(quote.level)}</span><ResearchDuration millis={quote.durationMs} text={get('nextTime',locale)} locale={locale}/></button>}
          </div>
          {reservation&&<div className="sr67-lab-run sr67-lab-reservation" data-lab-queue>
            <div><strong>{get(reservation.id===entry.id?'queued':'nextBooked',locale)} · {techName(getLabTech(reservation.id),locale)} {lvl(reservation.legacySpeedGrant??reservation.level)}</strong><small>{get('autoStart',locale)}{reservation.id===entry.id?' · '+clock(reservation.durationMs,locale):''}</small></div>
            <button type="button" className="sr67-lab-queue" disabled={!askConfirm} onClick={cancelReservation}>{get('cancel',locale)}</button>
          </div>}
        </div>}
      </article>;
    })}
    </div>
    </div>
  </section>;
}
export default localized(Research);
