import {PUBLIC_BETA_ALL_SPEEDS} from './games/star-breaker/core/betaConfig.js';
import React, { useRef } from 'react';
import { localized, LANGUAGES, translate } from './i18n.jsx';
import { STAT_RESEARCH } from './games/star-breaker/core/campaignV30.js';
import { relicLabEffects } from './games/star-breaker/core/growthV31.js';
import { BATTLE_UPGRADE_BASE_CAP, labSpeedTier, legacyLabSpeedTier } from './games/star-breaker/core/upgradeCapV61.js';
import { storageHours } from './games/star-breaker/core/economyV36.js';
import {
  LAB_DISCOUNT_STEP, LAB_START_GOLD_PER_LEVEL, LAB_TECHS, getLabTech, labQuote, labTechLevel, readLabSchedule,
  scheduleLabResearch, cancelQueuedLabResearch, labInstantQuote, finishLabResearchNow
} from './games/star-breaker/core/labV50.js';
import './ResearchV50.css';

const strings = {
  instant: ['즉시 완료','Finish now','今すぐ完了','立即完成','Completar ahora','Terminer maintenant','Jetzt abschließen','Concluir agora'],
  cap: ['최대 {gold}골드를 사용합니다. 남은 시간이 줄면 실제 비용도 낮아집니다.','Spend up to {gold} gold. The cost falls as time runs down.','最大{gold}ゴールドを使います。残り時間が減ると費用も下がります。','最多消耗 {gold} 金币。剩余时间越少，费用越低。','Se gastarán hasta {gold} de oro. El coste baja con el tiempo restante.','Dépensez jusqu’à {gold} pièces d’or. Le coût baisse avec le temps restant.','Kostet bis zu {gold} Gold. Bei kürzerer Restzeit sinken die Kosten.','Gaste até {gold} de ouro. O custo diminui com o tempo restante.'],
  battleSpeed: ['전투 배속 해금','Battle speed unlock','戦闘倍速の解放','解锁战斗倍速','Desbloqueo de velocidad','Déblocage de vitesse','Kampftempo freischalten','Desbloqueio de velocidade'],
  upgradeCap: ['전투 강화 레벨 상한','Battle upgrade level cap','戦闘強化レベル上限','战斗强化等级上限','Límite de mejora en combate','Niveau max des améliorations en combat','Stufenlimit für Kampfverbesserungen','Limite de melhoria em combate'],
  upgradeCapHint: ['전투 중 강화할 수 있는 최대 레벨이 오릅니다. 시작 레벨은 그대로입니다.','Raises the maximum level of upgrades during battle. Starting levels stay the same.','戦闘中に強化できる上限レベルが上がります。開始レベルは変わりません。','提高战斗中的强化等级上限。初始等级不变。','Aumenta el nivel máximo de las mejoras en combate. El nivel inicial no cambia.','Augmente le niveau max des améliorations en combat. Le niveau de départ ne change pas.','Erhöht das Stufenlimit für Verbesserungen im Kampf. Die Startstufe bleibt gleich.','Aumenta o nível máximo das melhorias em combate. O nível inicial não muda.'],
  capNotes:['공격속도는 Lv.20, 치명타 확률은 Lv.25까지 전투에서 강화할 수 있습니다.','Combat caps: attack speed Lv.20, critical chance Lv.25.','戦闘中の上限：攻撃速度Lv.20、クリティカル率Lv.25。','战斗强化上限：攻速 Lv.20，暴击率 Lv.25。','Límites en combate: velocidad de ataque Nv.20 y crítico Nv.25.','Limites en combat : vitesse niv.20 et chance critique niv.25.','Kampflimit: Angriffstempo St.20, Krit-Chance St.25.','Limites em combate: velocidade Nv.20, chance crítica Nv.25.'],
  betaSpeed:['베타에서는 연구 없이 5배속까지 사용 가능','Up to 5× without research in beta','ベータ版では研究なしで5倍速まで利用可能','测试期间无需研究即可使用最高5倍速','Hasta 5× sin investigar en la beta','Jusqu’à 5× sans recherche en bêta','In der Beta bis 5× ohne Forschung','Até 5× sem pesquisa na versão beta'],
  speedMilestones:['배속 해금: Lv.1에서 3배속, Lv.10에서 4배속, Lv.20에서 5배속','Speed unlocks: 3× at Lv.1, 4× at Lv.10, 5× at Lv.20','Lv.1で3倍、Lv.10で4倍、Lv.20で5倍を解放','1级解锁3倍速，10级解锁4倍速，20级解锁5倍速','Velocidad: 3× en niv. 1, 4× en niv. 10, 5× en niv. 20','Vitesses : 3× niv. 1, 4× niv. 10, 5× niv. 20','Tempo: 3× auf St. 1, 4× auf St. 10, 5× auf St. 20','Velocidade: 3× no Nv.1, 4× no Nv.10, 5× no Nv.20'],
  startGold: ['전투 시작 골드','Starting battle gold','戦闘開始時ゴールド','战斗初始金币','Oro inicial de combate','Or de départ en combat','Startgold im Kampf','Ouro inicial de combate'],
  intro: ['게임을 종료해도 연구는 계속됩니다. 진행 중인 연구의 다음 레벨 1개를 예약할 수 있습니다.', 'Research continues offline. You can queue one more level of the active project.', 'オフラインでも研究は継続します。進行中の研究の次のレベルを1つ予約できます。', '离线期间研究也会继续。可预约当前研究的下一级。', 'La investigación continúa sin conexión. Puedes poner en cola un nivel más del proyecto activo.', 'La recherche continue hors ligne. Vous pouvez programmer un niveau supplémentaire du projet en cours.', 'Forschung läuft offline weiter. Du kannst eine weitere Stufe des laufenden Projekts vormerken.', 'A pesquisa continua offline. Você pode colocar mais um nível da pesquisa ativa na fila.'],
  idle: ['진행 중인 연구 없음', 'No research in progress', '進行中の研究なし', '没有正在进行的研究', 'Sin investigación en curso', 'Aucune recherche en cours', 'Keine laufende Forschung', 'Nenhuma pesquisa em andamento'],
  active: ['연구 중', 'In progress', '研究中', '研究中', 'En curso', 'En cours', 'Läuft', 'Em andamento'],
  queued: ['다음 레벨 예약됨', 'Next level queued', '次のレベルを予約済み', '已预约下一级', 'Siguiente nivel en cola', 'Niveau suivant programmé', 'Nächste Stufe vorgemerkt', 'Próximo nível na fila'],
  cancel: ['예약 취소','Cancel queue','予約取消','取消预约','Cancelar reserva','Annuler la réservation','Vormerkung stornieren','Cancelar reserva'],
  time: ['연구 시간 단축', 'Shorter research time', '研究時間短縮', '缩短研究时间', 'Menos tiempo de investigación', 'Temps de recherche réduit', 'Kürzere Forschungszeit', 'Menor tempo de pesquisa'],
  planning: ['연구 효율', 'Research efficiency', '研究効率', '研究效率', 'Eficiencia de investigación', 'Efficacité de recherche', 'Forschungseffizienz', 'Eficiência de pesquisa'],
  start: ['연구 시작', 'Start research', '研究を開始', '开始研究', 'Iniciar investigación', 'Lancer la recherche', 'Forschung starten', 'Iniciar pesquisa'],
  queue: ['다음 레벨 예약', 'Queue next level', '次のレベルを予約', '预约下一级', 'Poner siguiente nivel en cola', 'Programmer le niveau suivant', 'Nächste Stufe vormerken', 'Reservar próximo nível'],
  blocked: ['다른 연구 진행 중', 'Another project is active', '別の研究が進行中', '另一项研究正在进行', 'Otro proyecto está en curso', 'Un autre projet est en cours', 'Ein anderes Projekt läuft', 'Outro projeto está em andamento'],
};
const get = (key, locale) => strings[key][Math.max(0, LANGUAGES.findIndex(([code]) => code === locale))];
const techName = (tech, locale) => Object.hasOwn(strings, tech.id) ? get(tech.id, locale) : translate(tech.name, locale);
const clock = millis => {
  const seconds = Math.max(0, Math.ceil(millis / 1000));
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
};
const names = {
  damage: ['⚔','#75d9ff'], attackSpeed: ['⚡','#75d9ff'], critDamage: ['✦','#d5a5ff'],
  crit: ['◎','#d5a5ff'], maxHp: ['⬟','#79e4ad'], regen: ['✚','#79e4ad'],
  upgradeCap: ['↑','#90dffc'], goldRate: ['◇','#ffd47c'], startGold: ['◇','#ffd47c'], battleSpeed: ['⏩','#75d9ff'], storage: ['▤','#6edfd5'], time: ['◷','#a6d3ff']
};
function effectLabel(campaign, tech, level, locale) {
  if (tech.id === 'upgradeCap') return 'Lv.' + (BATTLE_UPGRADE_BASE_CAP + level).toLocaleString(locale);
  if (tech.id === 'battleSpeed') return '×' + (2+labSpeedTier({...campaign.labV50,legacySpeedUnlock:legacyLabSpeedTier(campaign.labV50),battleSpeed:level})).toLocaleString(locale);
  if (tech.id === 'startGold') return '+' + (level*LAB_START_GOLD_PER_LEVEL).toLocaleString(locale) + ' ◇';
  if (tech.id === 'storage') return translate(storageHours({ ...campaign, storageLevel: level }) + '시간', locale);
  if (tech.id === 'time') return '−' + level * LAB_DISCOUNT_STEP + '%';
  if (tech.id.startsWith('stat:')) {
    const value = Number((level * STAT_RESEARCH[tech.key][1] * 100).toFixed(2));
    return '+' + value.toLocaleString(locale) + (['crit','critDamage'].includes(tech.key) ? '%p' : '%');
  }
  const effect = relicLabEffects({ ...campaign.growth.relicLab, [tech.key]: level });
  const labels = {
    quality: effect.quality + '%', extra: Number((effect.extra * 100).toFixed(1)).toLocaleString(locale) + '%',
    batch: translate(effect.batch + '개', locale), duration: translate((effect.duration / 1000).toLocaleString(locale, {minimumFractionDigits:2,maximumFractionDigits:2}) + '초', locale),
    capacity: translate(effect.capacity + '개', locale), sale: '×' + Number(effect.sale.toFixed(2)).toLocaleString(locale)
  };
  return labels[tech.key];
}
function ResearchCardContent({locale='ko', campaign, tech, schedule, choose}) {
  const {id,cap} = tech;
  const level = labTechLevel(campaign, id), quote = labQuote(campaign, id);
  const ownActive = schedule.active?.id === id, ownQueue = schedule.queued?.id === id;
  const [symbol,color] = names[tech.key || id] || ['◆','#80dfff'];
  const action = level >= cap ? translate('연구 완료',locale) : ownQueue ? get('queued',locale)
    : quote ? get(ownActive ? 'queue' : 'start',locale) : get('blocked',locale);
  return <article className="sr36-research-card sr50-lab-card" style={{'--lab-color':color}} data-lab-tech={id}>
    <div className="sr36-research-head"><span>{symbol}</span><strong>{techName(tech,locale)}</strong><b>{'Lv.'+level.toLocaleString(locale)}{level<=cap?' / '+cap:''}</b></div>
    <div className="sr36-research-progress"><i style={{width:100*Math.min(level,cap)/cap+'%'}}/></div>
    <div className="sr36-research-values">
      <div><small>현재 효과</small><strong>{effectLabel(campaign,tech,level,locale)}</strong></div>
      <span>→</span>
      <div><small>다음 효과</small><strong>{level>=cap?'최대':effectLabel(campaign,tech,level+1,locale)}</strong></div>
    </div>
    {id==='battleSpeed'&&<><small className="sr61-lab-effect-description">{get('speedMilestones',locale)}</small>{PUBLIC_BETA_ALL_SPEEDS&&<small className="sr61-lab-effect-description">{get('betaSpeed',locale)}</small>}</>}
    {id==='upgradeCap'&&<small className="sr61-lab-effect-description">{get('upgradeCapHint',locale)} {get('capNotes',locale)}</small>}
    <button type="button" className="sr54-lab-primary" disabled={!quote} onClick={()=>choose(id)}>
      <strong>{action}</strong>{quote&&<small>◷ {clock(quote.durationMs)}</small>}
    </button>
  </article>;
}
const ResearchCard = localized(ResearchCardContent);

function Research({locale='ko', p, now=Date.now(), onChange, tab, askConfirm, onResearchUpdate}) {
  const state=useRef(p);
  state.current=p;
  if (tab!=='upgrade') return null;
  const apply = update => {
    const next = update(state.current);
    if(next===state.current)return;
    state.current=next;
    onChange(next);
  };
  const choose = id => apply(campaign=>scheduleLabResearch(campaign,id));
  const schedule = readLabSchedule(p);
  const { active, queued } = schedule;
  const shownInstant=labInstantQuote(p,now),canFinish=shownInstant&&p.growth.coins>=shownInstant.maxGold;
  const instant=()=>{
    const current=state.current,approval=labInstantQuote(current,Date.now());
    if(!shownInstant||!approval||approval.id!==shownInstant.id||approval.level!==shownInstant.level||approval.endsAt!==shownInstant.endsAt||approval.maxGold>shownInstant.maxGold||current.growth.coins<approval.maxGold)return;
    askConfirm(get('instant',locale),get('cap',locale).replace('{gold}',approval.maxGold.toLocaleString(locale)),()=>{
      (onResearchUpdate||apply)(value=>finishLabResearchNow(value,approval,Date.now()));
    },get('instant',locale));
  };
  const groups = [
    ['영구 기술 개발', LAB_TECHS.filter(t=>t.id==='storage'||t.id==='upgradeCap'||t.id==='startGold'||t.id==='battleSpeed'||t.id.startsWith('stat:'))],
    ['유물 연구', LAB_TECHS.filter(t=>t.id.startsWith('relic:'))],
    [get('planning',locale), LAB_TECHS.filter(t=>t.id==='time')]
  ];
  return <>
    <div className="sr36-lab-intro sr50-lab-summary">
      <span>◈ RESEARCH LAB</span><strong>영구 기술 개발</strong><small>{get('intro',locale)}</small>{p.growth.dungeonResearchMs>0&&<small>연구 시간 단축 · {clock(p.growth.dungeonResearchMs)}</small>}
      <div className="sr50-lab-timeline" aria-label={get('active',locale)}>
        {active ? <>
          <div className="sr50-lab-run"><div><small>{get('active',locale)}</small><strong>{techName(getLabTech(active.id),locale)} · Lv.{active.level.toLocaleString(locale)}</strong></div>
            <b data-lab-remaining>{clock(active.endsAt-now)}</b></div>
          <progress max={active.durationMs} value={Math.min(active.durationMs,Math.max(0,active.durationMs-Math.max(0,active.endsAt-now)))}/>
          {shownInstant&&askConfirm&&<button type="button" className="sr54-lab-instant" disabled={!canFinish} onClick={instant}>{get('instant',locale)} · ◇ {shownInstant.maxGold.toLocaleString(locale)}</button>}
        </> : <small>{get('idle',locale)}</small>}
        {queued&&<div className="sr50-lab-run sr50-lab-queue" data-lab-queue>
          <div><small>{get('queued',locale)}</small><strong>{techName(getLabTech(queued.id),locale)} · Lv.{queued.level.toLocaleString(locale)} · {clock(queued.durationMs)}</strong></div>
          <button type="button" onClick={()=>apply(c=>cancelQueuedLabResearch(c))}>{get('cancel',locale)}</button>
        </div>}
      </div>
    </div>
    {groups.map(([title,techs])=><section className="sr50-lab-group" key={title}>
      <h3>{title}</h3>
      <div className="sr42-research-grid">{techs.map(tech=><ResearchCard
        key={tech.id} locale={locale} campaign={p} tech={tech} schedule={schedule} choose={choose}
      />)}</div>
    </section>)}
  </>;
}
export default localized(Research);
