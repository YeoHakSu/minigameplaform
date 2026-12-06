import {PUBLIC_BETA_ALL_SPEEDS} from './games/star-breaker/core/betaConfig.js';
import React, { useRef } from 'react';
import { localized, LANGUAGES, translate } from './i18n.jsx';
import { STAT_RESEARCH } from './games/star-breaker/core/campaignV30.js';
import { relicLabEffects } from './games/star-breaker/core/growthV31.js';
import { BATTLE_UPGRADE_BASE_CAP, labSpeedTier, legacyLabSpeedTier } from './games/star-breaker/core/upgradeCapV61.js';
import { storageHours } from './games/star-breaker/core/economyV36.js';
import {
  LAB_DISCOUNT_STEP, LAB_START_GOLD_PER_LEVEL, LAB_TECHS, getLabTech, labPreview, labQuote, labTechLevel, readLabSchedule,
  scheduleLabResearch, cancelQueuedLabResearch, stopLabResearch, labInstantQuote, finishLabResearchNow
} from './games/star-breaker/core/labV50.js';
import './ResearchV50.css';

const strings = {
  list: ['연구 항목','Research projects','研究項目','研究项目','Proyectos','Projets','Forschungen','Projetos'],
  current: ['현재 효과','Current effect','現在の効果','当前效果','Efecto actual','Effet actuel','Aktueller Effekt','Efeito atual'],
  nextTime: ['다음 연구 시간','Next duration','次の所要時間','下级所需时间','Próxima duración','Prochaine durée','Nächste Dauer','Próxima duração'],
  credit: ['저장된 연구 시간 단축','Saved research time credit','保存済みの研究短縮時間','已存储的研究加速时间','Crédito de investigación guardado','Crédit de recherche conservé','Gespeicherte Zeitgutschrift','Crédito de pesquisa guardado'],
  remaining: ['남은 시간','Time left','残り時間','剩余时间','Tiempo restante','Temps restant','Restzeit','Tempo restante'],
  autoStart: ['현재 연구가 끝나면 자동 시작','Starts automatically after the current research','現在の研究完了後、自動で開始','当前研究结束后自动开始','Empieza al terminar la investigación actual','Démarre à la fin de la recherche en cours','Startet nach Abschluss der laufenden Forschung','Começa ao concluir a pesquisa atual'],
  stop: ['중단','Stop','中止','停止','Detener','Arrêter','Stoppen','Parar'],
  stopTitle: ['연구를 중단할까요?','Stop research?','研究を中止しますか？','停止研究？','¿Detener la investigación?','Arrêter la recherche ?','Forschung stoppen?','Parar a pesquisa?'],
  stopBody: ['지금까지 진행한 시간이 사라집니다. 일반 연구에는 포인트가 들지 않습니다. 다음 레벨 예약이 있으면 함께 취소됩니다.','Elapsed progress is lost. Standard research costs no points. Any queued next level will also be canceled.','これまでの進捗は失われます。通常研究にポイントは不要です。次のレベルを予約している場合は同時に取り消されます。','已用时间将丢失。普通研究无需点数，已预约的下一级也将取消。','Se pierde el progreso. La investigación normal no cuesta puntos. Si hay un nivel en cola, también se cancela.','La progression est perdue. La recherche normale ne coûte aucun point. Le niveau en attente sera aussi annulé.','Der Fortschritt geht verloren. Reguläre Forschung kostet keine Punkte. Eine vorgemerkte Stufe wird ebenfalls storniert.','O progresso será perdido. A pesquisa normal não custa pontos. Um nível na fila também será cancelado.'],
  refundLegacy: ['이전 버전에서 낸 포인트는 골드로 돌려받습니다.','Points paid in earlier versions will be refunded as gold.','旧バージョンで支払ったポイントはゴールドで返還されます。','旧版本支付的点数将以金币退还。','Los puntos pagados en versiones anteriores se devuelven en oro.','Les points versés dans les anciennes versions sont remboursés en or.','In früheren Versionen gezahlte Punkte werden als Gold erstattet.','Pontos pagos em versões anteriores serão devolvidos em ouro.'],
  'relic:drawCooldown':['장비 뽑기 시간 단축','Faster gear draws','装備抽選時間短縮','缩短装备抽取时间','Extracción de equipo más rápida','Tirage d’équipement plus rapide','Schnellere Ausrüstungsziehung','Sorteio de equipamento mais rápido'],
  instant: ['즉시 완료','Finish now','今すぐ完了','立即完成','Completar ahora','Terminer maintenant','Jetzt abschließen','Concluir agora'],
  cap: ['최대 {gold}골드를 사용합니다. 남은 시간이 줄면 실제 비용도 낮아집니다.','Spend up to {gold} gold. The cost falls as time runs down.','最大{gold}ゴールドを使います。残り時間が減ると費用も下がります。','最多消耗 {gold} 金币。剩余时间越少，费用越低。','Se gastarán hasta {gold} de oro. El coste baja con el tiempo restante.','Dépensez jusqu’à {gold} pièces d’or. Le coût baisse avec le temps restant.','Kostet bis zu {gold} Gold. Bei kürzerer Restzeit sinken die Kosten.','Gaste até {gold} de ouro. O custo diminui com o tempo restante.'],
  battleSpeed: ['전투 배속 해금','Battle speed unlock','戦闘倍速の解放','解锁战斗倍速','Desbloqueo de velocidad','Déblocage de vitesse','Kampftempo freischalten','Desbloqueio de velocidade'],
  upgradeCap: ['전투 강화 레벨 상한','Battle upgrade level cap','戦闘強化レベル上限','战斗强化等级上限','Límite de mejora en combate','Niveau max des améliorations en combat','Stufenlimit für Kampfverbesserungen','Limite de melhoria em combate'],
  upgradeCapHint: ['전투 중 강화할 수 있는 최대 레벨이 오릅니다. 시작 레벨은 그대로입니다.','Raises the maximum level of upgrades during battle. Starting levels stay the same.','戦闘中に強化できる上限レベルが上がります。開始レベルは変わりません。','提高战斗中的强化等级上限。初始等级不变。','Aumenta el nivel máximo de las mejoras en combate. El nivel inicial no cambia.','Augmente le niveau max des améliorations en combat. Le niveau de départ ne change pas.','Erhöht das Stufenlimit für Verbesserungen im Kampf. Die Startstufe bleibt gleich.','Aumenta o nível máximo das melhorias em combate. O nível inicial não muda.'],
  capNotes:['공격속도는 Lv.20, 치명타 확률은 Lv.25까지 전투에서 강화할 수 있습니다.','Combat caps: attack speed Lv.20, critical chance Lv.25.','戦闘中の上限：攻撃速度Lv.20、クリティカル率Lv.25。','战斗强化上限：攻速 Lv.20，暴击率 Lv.25。','Límites en combate: velocidad de ataque Nv.20 y crítico Nv.25.','Limites en combat : vitesse niv.20 et chance critique niv.25.','Kampflimit: Angriffstempo St.20, Krit-Chance St.25.','Limites em combate: velocidade Nv.20, chance crítica Nv.25.'],
  betaSpeed:['베타에서는 연구 없이 5배속까지 사용 가능','Up to 5× without research in beta','ベータ版では研究なしで5倍速まで利用可能','测试期间无需研究即可使用最高5倍速','Hasta 5× sin investigar en la beta','Jusqu’à 5× sans recherche en bêta','In der Beta bis 5× ohne Forschung','Até 5× sem pesquisa na versão beta'],
  speedMilestones:['배속 해금: Lv.1에서 3배속, Lv.10에서 4배속, Lv.20에서 5배속','Speed unlocks: 3× at Lv.1, 4× at Lv.10, 5× at Lv.20','Lv.1で3倍、Lv.10で4倍、Lv.20で5倍を解放','1级解锁3倍速，10级解锁4倍速，20级解锁5倍速','Velocidad: 3× en niv. 1, 4× en niv. 10, 5× en niv. 20','Vitesses : 3× niv. 1, 4× niv. 10, 5× niv. 20','Tempo: 3× auf St. 1, 4× auf St. 10, 5× auf St. 20','Velocidade: 3× no Nv.1, 4× no Nv.10, 5× no Nv.20'],
  startGold: ['전투 시작 골드','Starting battle gold','戦闘開始時ゴールド','战斗初始金币','Oro inicial de combate','Or de départ en combat','Startgold im Kampf','Ouro inicial de combate'],
  active: ['연구 중', 'In progress', '研究中', '研究中', 'En curso', 'En cours', 'Läuft', 'Em andamento'],
  queued: ['다음 레벨 예약됨', 'Next level queued', '次のレベルを予約済み', '已预约下一级', 'Siguiente nivel en cola', 'Niveau suivant programmé', 'Nächste Stufe vorgemerkt', 'Próximo nível na fila'],
  cancel: ['예약 취소','Cancel queue','予約取消','取消预约','Cancelar reserva','Annuler la réservation','Vormerkung stornieren','Cancelar reserva'],
  time: ['연구 시간 단축', 'Shorter research time', '研究時間短縮', '缩短研究时间', 'Menos tiempo de investigación', 'Temps de recherche réduit', 'Kürzere Forschungszeit', 'Menor tempo de pesquisa'],
  start: ['연구 시작', 'Start research', '研究を開始', '开始研究', 'Iniciar investigación', 'Lancer la recherche', 'Forschung starten', 'Iniciar pesquisa'],
  queue: ['다음 레벨 예약', 'Queue next level', '次のレベルを予約', '预约下一级', 'Poner siguiente nivel en cola', 'Programmer le niveau suivant', 'Nächste Stufe vormerken', 'Reservar próximo nível'],
};
const labFirst = ['stat:maxHp','startGold','upgradeCap','time','relic:drawCooldown'];
const labList = [...labFirst.map(getLabTech), ...LAB_TECHS.filter(tech=>!labFirst.includes(tech.id))];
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
  if (tech.id === 'relic:drawCooldown') {
    const ms=relicLabEffects({...campaign.growth.relicLab,drawCooldown:level}).duration;
    return (ms/1000).toLocaleString(locale,{style:'unit',unit:'second',minimumFractionDigits:2,maximumFractionDigits:2});
  }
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
  const commit=onResearchUpdate||apply;
  const choose=id=>commit(campaign=>scheduleLabResearch(campaign,id));
  const schedule = readLabSchedule(p);
  const { active, queued } = schedule;
  const shownInstant=labInstantQuote(p,now),canFinish=shownInstant&&p.growth.coins>=shownInstant.maxGold;
  const instant=()=>{
    const current=state.current,approval=labInstantQuote(current,Date.now());
    if(!shownInstant||!approval||approval.id!==shownInstant.id||approval.level!==shownInstant.level||approval.endsAt!==shownInstant.endsAt||approval.maxGold>shownInstant.maxGold||current.growth.coins<approval.maxGold)return;
    askConfirm(get('instant',locale),get('cap',locale).replace('{gold}',approval.maxGold.toLocaleString(locale)),()=>{
      commit(value=>finishLabResearchNow(value,approval,Date.now()));
    },get('instant',locale));
  };
  const stop=()=>{
    const live=readLabSchedule(state.current);
    if(!active||!askConfirm||live.active?.id!==active.id||live.active?.level!==active.level||live.active?.endsAt!==active.endsAt)return;
    const paid=live.active.paid+(live.queued?.paid||0);
    askConfirm(get('stopTitle',locale),get('stopBody',locale)+(paid?' '+get('refundLegacy',locale):''),()=>{
      commit(value=>stopLabResearch(value,active,Date.now()));
    },get('stop',locale));
  };
  const number=n=>n.toLocaleString(locale);
  const lvl=n=>'Lv.'+number(n);
  return <section className="sr67-lab" aria-label={get('list',locale)}>
    {p.growth.dungeonResearchMs>0&&<small className="sr67-lab-credit">{get('credit',locale)} · {clock(p.growth.dungeonResearchMs)}</small>}
    {labList.map(entry=>{
      const current=labTechLevel(p,entry.id);
      const running=active?.id===entry.id;
      const done=current>=entry.cap;
      const reservation=running?queued:null;
      const preview=labPreview(p,entry.id);
      const quote=labQuote(p,entry.id);
      const [symbol,color]=names[entry.key||entry.id]||['◆','#80dfff'];
      const name=techName(entry,locale);
      return <article className="sr67-lab-item" key={entry.id} data-lab-tech={entry.id} data-lab-active={running||undefined}>
        <div className="sr67-lab-line">
          <div className="sr67-lab-description">
            <strong><i aria-hidden="true" style={{color}}>{symbol}</i>{name} <small>{lvl(current)}</small></strong>
            <div className="sr67-lab-effects">
              <small>{get('current',locale)}: <b>{effectLabel(p,entry,current,locale)}</b></small>
              <small>{get('nextTime',locale)}: <b>{preview?clock(preview.durationMs):'—'}</b></small>
            </div>
          </div>
          <button type="button" className={'sr67-lab-action '+(running?'sr67-lab-stop':'sr54-lab-primary')}
            disabled={running?!askConfirm:!quote} onClick={running?stop:()=>choose(entry.id)}>
            {running?get('stop',locale):done?translate('연구 완료',locale):get('start',locale)}
          </button>
        </div>
        {entry.id==='battleSpeed'&&<small className="sr67-lab-note">{get('speedMilestones',locale)}{PUBLIC_BETA_ALL_SPEEDS?' · '+get('betaSpeed',locale):''}</small>}
        {entry.id==='upgradeCap'&&<small className="sr67-lab-note">{get('upgradeCapHint',locale)} {get('capNotes',locale)}</small>}
        {running&&<div className="sr67-lab-status" aria-label={get('active',locale)}>
          <div className="sr67-lab-run">
            <strong>{get('active',locale)} · {lvl(active.level)}</strong>
            <small>{get('remaining',locale)} <b data-lab-remaining>{clock(active.endsAt-now)}</b></small>
          </div>
          <progress aria-label={get('active',locale)} max={active.durationMs} value={Math.min(active.durationMs,Math.max(0,active.durationMs-Math.max(0,active.endsAt-now)))}/>
          <div className="sr67-lab-controls">
            {shownInstant&&askConfirm&&<button type="button" className="sr54-lab-instant" disabled={!canFinish} onClick={instant}>{get('instant',locale)} · ◇ {number(shownInstant.maxGold)}</button>}
            {!reservation&&quote&&<button type="button" className="sr67-lab-queue" onClick={()=>choose(entry.id)}>{get('queue',locale)} · {lvl(quote.level)}</button>}
          </div>
          {reservation&&<div className="sr67-lab-run sr67-lab-reservation" data-lab-queue>
            <div><strong>{get('queued',locale)} · {lvl(reservation.level)}</strong><small>{get('autoStart',locale)} · {clock(reservation.durationMs)}</small></div>
            <button type="button" className="sr67-lab-queue" onClick={()=>commit(c=>cancelQueuedLabResearch(c))}>{get('cancel',locale)}</button>
          </div>}
        </div>}
      </article>;
    })}
  </section>;
}
export default localized(Research);
