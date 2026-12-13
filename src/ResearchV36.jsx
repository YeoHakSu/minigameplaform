import './StarterWalkthroughV157.css';
import {walletAmount} from "./walletAmountsV58.js";
import {researchDurationOrderCopy} from './researchDurationOrderCopy.js';
import {DAILY_REWARD_GOLD_INTERVAL_MINUTES,DAILY_REWARD_GOLD_TECH,DAILY_REWARD_FOLLOWER_TECH,DAILY_REWARD_TECHS,dailyRewardDisplayedRate} from './games/star-breaker/core/dailyRewardResearch.js';
import {FIRST_SKILL_RESEARCH,startFirstGuidedSkill,firstSkillResearchJob,finishFirstGuidedSkill,FIRST_LAB_TECH,shouldGuideFirstResearch,startFirstGuidedResearch,trainingResearchJob,finishFirstGuidedResearch,hasCompletedResearchTraining} from './researchOnboarding.js';
import {researchGuideCopy,freeResearchCopy} from './ResearchOnboardingCopy.js';
import {outerResearchCopy} from './outerResearchCopy.js';
import {hangarComingSoon} from './hangarSwipeV116.js';
import {FOLLOWER_DRAW_DISCOUNT_TECH,FOLLOWER_DRAW_EXTRA_TECH,SLOT_DRAW_DISCOUNT_TECH,SLOT_DRAW_EXTRA_TECH,DRAW_RESEARCH_TECHS,followerDrawChance} from './games/star-breaker/core/followerDrawResearch.js';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {useSwipeTabsV108} from './useSwipeTabsV108.js';
import useAndroidBack from './useAndroidBack.js';
import {backdropDismiss} from './backdropDismissV101.js';
import {ResearchGlyph,ResearchLock,researchInk} from './ResearchGlyphsV101.jsx';
import './ResearchMapV100.css';
import {CRAFT_BASE_DIAMETER} from './games/star-breaker/core/StationaryBase.js';
import { localized, LANGUAGES, translate } from './i18n.jsx';
import { statResearchBonus } from './games/star-breaker/core/campaignV30.js';
import {battleSkillEffects,battleSkillEffectAt,BATTLE_SKILLS} from './games/star-breaker/core/battleSkillsV88.js';
import {skillCopyV88,getSkillCopy} from './games/star-breaker/SkillPanelV88.jsx';
import { relicLabEffects, researchBaseDiscountMs } from './games/star-breaker/core/growthV31.js';
import { BATTLE_UPGRADE_BASE_CAP, speedTierForResearch } from './games/star-breaker/core/upgradeCapV61.js';
import { storageHours,productionInfo } from './games/star-breaker/core/economyV36.js';
import {
  OUTER_SLOT_RESEARCH, LAB_BATTLE_START_STAT_KEYS, LAB_DISCOUNT_STEP, labStartingGoldAt, labBattleStartingStat, labCombatBoostValue, LAB_DISPLAY_TREES, labPrerequisites, labOrderMissingPrerequisites, getLabTech, labPreview, labQuote, labTechLevel, labEffectiveDuration, readLabSchedule,
  scheduleLabResearch, cancelQueuedLabResearch, stopLabResearch, stopsLabReservation, finishLabWithStarCrystals
} from './games/star-breaker/core/labV50.js';
import {getBattleSkillLoadout,isLoadoutSkillUnlocked,setBattleSkillEquipped} from './games/star-breaker/core/skillLoadoutV109.js';
import { instantResearchCrystalCost, researchRemainingSeconds, starCrystalBalance } from './games/star-breaker/core/premiumV76.js';
import './ResearchV50.css';

const strings = {
  [DAILY_REWARD_GOLD_TECH]: ['일일 보상 골드 증가','Daily reward gold','毎日の報酬ゴールド','每日奖励金币','Oro de recompensa diaria','Or quotidien','Tägliches Belohnungsgold','Ouro diário'],
  [DAILY_REWARD_FOLLOWER_TECH]: ['일일 보상 부하 뽑기권 증가','Daily follower tickets','毎日の部下抽選券','每日随从抽取券','Boletos diarios de aliados','Tickets d’alliés quotidiens','Tägliche Begleitertickets','Bilhetes diários de seguidores'],
  dailyRewardNote: ['레벨당 뽑기권 1장이 쌓이는 간격이 30초 줄어듭니다.','Each level cuts the time per ticket by 30 seconds.','レベルごとに抽選券1枚の獲得間隔が30秒短くなります。','每级缩短30秒的抽奖券获取间隔。','Cada nivel reduce 30 segundos el tiempo por boleto.','Chaque niveau réduit de 30 secondes le délai par ticket.','Jede Stufe verkürzt das Intervall pro Ticket um 30 Sekunden.','Cada nível reduz em 30 segundos o intervalo por bilhete.'],
  dailyRewardGoldNote: ['레벨이 오를 때마다 {minutes}분당 받는 골드가 1 늘어납니다. 연구 완료 후부터 적용됩니다.','Each level adds 1 gold every {minutes} min after research completes.','研究完了後、レベルごとに{minutes}分あたりのゴールドが1増えます。','研究完成后，每升一级，每{minutes}分钟获得的金币增加1。','Tras la investigación, cada nivel añade 1 de oro cada {minutes} min.','Une fois la recherche terminée, chaque niveau ajoute 1 or toutes les {minutes} min.','Nach Abschluss der Forschung bringt jede Stufe 1 Gold mehr pro {minutes} Min.','Ao concluir a pesquisa, cada nível acrescenta 1 ouro a cada {minutes} min.'],
  dailyRewardGoldRate: ['골드/{minutes}분','gold/{minutes} min','ゴールド/{minutes}分','金币/{minutes}分钟','oro/{minutes} min','or/{minutes} min','Gold/{minutes} Min.','ouro/{minutes} min'],
  dailyRewardTicketRate: ['마다 1장',' per ticket','で1枚','一张',' por boleto',' par ticket',' pro Ticket',' por bilhete'],
  dailyRewardAccumulated: ['현재 쌓인 보상','Ready to claim','受け取れる報酬','可领取奖励','Listo para reclamar','À récupérer','Zum Abholen','Pronto para resgatar'],
  dailyRewardCost: ['필요 골드','Gold cost','必要ゴールド','所需金币','Coste en oro','Coût en or','Goldkosten','Custo em ouro'],
  dailyRewardRefund: ['납부한 골드는 돌려받습니다.','Any gold paid will be refunded.','支払ったゴールドは返還されます。','已支付的金币将退还。','Se devolverá el oro pagado.','L’or payé sera remboursé.','Gezahltes Gold wird erstattet.','O ouro pago será devolvido.'],
  dailyRewardGoldShort: ['골드 부족','Not enough gold','ゴールド不足','金币不足','Falta oro','Or insuffisant','Nicht genug Gold','Ouro insuficiente'],
  [FOLLOWER_DRAW_DISCOUNT_TECH]: ['부하 뽑기 할인','Follower draw discount','部下抽選の割引','随从抽取折扣','Descuento de aliados','Remise sur les alliés','Rabatt für Begleiterziehungen','Desconto de seguidores'],
  [FOLLOWER_DRAW_EXTRA_TECH]: ['부하 추가 뽑기 확률','Bonus follower draw chance','部下の追加抽選確率','额外随从抽取概率','Probabilidad de aliado extra','Chance de tirage d’allié bonus','Chance auf Bonus-Begleiterziehung','Chance de sorteio extra de seguidor'],
  [SLOT_DRAW_DISCOUNT_TECH]: ['부하 슬롯 뽑기 할인','Follower-slot draw discount','部下スロット抽選の割引','随从槽位抽取折扣','Descuento de ranuras','Remise sur les emplacements','Rabatt für Slotziehungen','Desconto de espaços'],
  [SLOT_DRAW_EXTRA_TECH]: ['부하 슬롯 추가 뽑기 확률','Bonus follower-slot draw chance','部下スロットの追加抽選確率','额外随从槽位抽取概率','Probabilidad de ranura extra','Chance d’emplacement bonus','Chance auf Bonus-Slotziehung','Chance de sorteio extra de espaço'],
  statusQueued: ['예약','Queued','予約','预约','En cola','En attente','Vorgemerkt','Na fila'],
  statusNone: ['없음','None','なし','无','Ninguna','Aucune','Keine','Nenhuma'],
  categoryFollowers: ['부하','Followers','部下','随从','Aliados','Alliés','Begleiter','Seguidores'],
  categorySkills: skillCopyV88.categorySkills,
  list: ['연구 항목','Research projects','研究項目','研究项目','Proyectos','Projets','Forschungen','Projetos'],
  baseStatNote: ['장비·부하 효과를 제외한 전투 시작 수치입니다.','Starting battle stats without gear or followers.','装備・部下の効果を除いた戦闘開始時の数値です。','显示不含装备和随从效果的战斗初始数值。','Estadísticas iniciales en combate, sin equipo ni seguidores.','Statistiques au début du combat sans équipement ni alliés.','Kampfstartwerte ohne Ausrüstung und Begleiter.','Atributos iniciais em combate, sem equipamento nem seguidores.'],
  startLevel: ['전투 시작 Lv.','Starting battle Lv.','戦闘開始 Lv.','战斗初始 Lv.','Nivel inicial en combate ','Niv. de départ en combat ','Kampfstart-Stufe ','Nível inicial em combate '],
  current: ['현재 효과','Current effect','現在の効果','当前效果','Efecto actual','Effet actuel','Aktueller Effekt','Efeito atual'],
  nextEffect: ['다음 효과','Next effect','次の効果','下一级效果','Próximo efecto','Prochain effet','Nächster Effekt','Próximo efeito'],
  runningEffect: ['완료 후 효과','After completion','完了後の効果','完成后效果','Al completar','Après la fin','Nach Abschluss','Ao concluir'],
  reservedEffect: ['예약 효과','Queued effect','予約後の効果','预约效果','Efecto en cola','Effet en attente','Vorgemerkter Effekt','Efeito na fila'],
  nextTime: ['연구 소요 시간','Research duration','研究所要時間','研究所需时间','Duración de la investigación','Durée de recherche','Forschungsdauer','Tempo de pesquisa'],
  researchBaseCut: ['연구 기지','Research Base','研究基地','研究基地','Base de investigación','Base de recherche','Forschungsbasis','Base de pesquisa'],
  remaining: ['남은 시간','Time left','残り時間','剩余时间','Tiempo restante','Temps restant','Restzeit','Tempo restante'],
  autoStart: ['현재 연구가 끝나면 자동 시작','Starts automatically after the current research','現在の研究完了後、自動で開始','当前研究结束后自动开始','Empieza al terminar la investigación actual','Démarre à la fin de la recherche en cours','Startet nach Abschluss der laufenden Forschung','Começa ao concluir a pesquisa atual'],
  stop: ['중단','Stop','中止','停止','Detener','Arrêter','Stoppen','Parar'],
  stopTitle: ['연구를 중단할까요?','Stop research?','研究を中止しますか？','停止研究？','¿Detener la investigación?','Arrêter la recherche ?','Forschung stoppen?','Parar a pesquisa?'],
  stopBody: ['지금까지 진행한 시간이 사라집니다.','Progress on this research will be lost.','これまでの進捗は失われます。','当前研究的进度将丢失。','Se perderá el progreso de esta investigación.','La progression de cette recherche sera perdue.','Der Fortschritt dieser Forschung geht verloren.','O progresso desta pesquisa será perdido.'],
  stopStartsNext: ['예약된 다음 연구가 자동으로 시작됩니다.','The queued research will start automatically.','予約済みの次の研究が自動で始まります。','已预约的下一项研究将自动开始。','La investigación en cola se iniciará automáticamente.','La recherche en attente démarrera automatiquement.','Die vorgemerkte Forschung startet automatisch.','A pesquisa na fila começará automaticamente.'],
  refundLegacy: ['이전 버전에서 낸 포인트는 골드로 돌려받습니다.','Points paid in earlier versions will be refunded as gold.','旧バージョンで支払ったポイントはゴールドで返還されます。','旧版本支付的点数将以金币退还。','Los puntos pagados en versiones anteriores se devuelven en oro.','Les points versés dans les anciennes versions sont remboursés en or.','In früheren Versionen gezahlte Punkte werden als Gold erstattet.','Pontos pagos em versões anteriores serão devolvidos em ouro.'],
  'relic:drawCooldown':['장비 뽑기 시간 단축','Faster gear draws','装備抽選時間短縮','缩短装备抽取时间','Extracción de equipo más rápida','Tirage d’équipement plus rapide','Schnellere Ausrüstungsziehung','Sorteio de equipamento mais rápido'],
  pierceChance: ['1회 관통 확률','Single-pierce chance','1回貫通の確率','单次穿透概率','Probabilidad de perforar una vez','Chance de transpercer une fois','Chance auf einmaliges Durchdringen','Chance de perfurar uma vez'],
  outerIntercept: ['외곽 요격 강화','Outer interception','外周迎撃強化','外围拦截强化','Intercepción exterior','Interception extérieure','Äußeres Abfangen','Interceptação externa'],
  instantConfirm: ['크리스탈을 사용하여 연구를 즉시 완료할까요?','Use crystals to finish the research now?','クリスタルを使って研究を今すぐ完了しますか？','使用水晶立即完成研究吗？','¿Usar cristales para completar la investigación ahora?','Utiliser des cristaux pour terminer la recherche maintenant ?','Kristalle einsetzen, um die Forschung sofort abzuschließen?','Usar cristais para concluir a pesquisa agora?'],
  instant: ['즉시 완료','Finish now','今すぐ完了','立即完成','Completar ahora','Terminer maintenant','Jetzt abschließen','Concluir agora'],
  premiumUnavailable: ['결제 연동 후 이용 가능','Available after billing is enabled','決済連携後に利用可能','支付启用后可用','Disponible al habilitar pagos','Disponible après activation des paiements','Nach Aktivierung der Zahlungen verfügbar','Disponível após ativar pagamentos'],
  categoryStarting: ['기본 레벨','Base Lv.','基礎Lv','基础等级','Nivel base','Niv. base','Basis-Lv.','Nív. base'],
  categoryAll: ['전체','All','すべて','全部','Todo','Tout','Alle','Todos'],
  categoryCombat: ['전투','Combat','戦闘','战斗','Combate','Combat','Kampf','Combate'],
  categoryGear: ['장비','Equipment','装備','装备','Equipo','Équipement','Ausrüstung','Equipamento'],
  categoryOperations: ['지원','Support','支援','支援','Apoyo','Soutien','Unterstützung','Suporte'],
  battleSpeed: ['전투 배속 해금','Battle speed unlock','戦闘倍速の解放','解锁战斗倍速','Desbloqueo de velocidad','Déblocage de vitesse','Kampftempo freischalten','Desbloqueio de velocidade'],
  upgradeCap: ['전투 강화 레벨 상한','Battle upgrade level cap','戦闘強化レベル上限','战斗强化等级上限','Límite de mejora en combate','Niveau max des améliorations en combat','Stufenlimit für Kampfverbesserungen','Limite de melhoria em combate'],
  startGold: ['시작 골드 증가','Increase starting gold','戦闘開始時のゴールド増加','增加战斗初始金币','Más oro inicial','Plus d’or de départ','Mehr Startgold','Mais ouro inicial'],
  'boost:maxHp': ['최대 체력 강화','Increase max HP','最大HP増加','提高最大生命值','Más salud máxima','Plus de PV max','Mehr maximale LP','Mais vida máxima'],
  'boost:damage': ['공격력 강화','Increase attack power','攻撃力増加','提高攻击力','Más poder de ataque','Plus de puissance d’attaque','Mehr Angriffskraft','Mais poder de ataque'],
  'boost:attackSpeed': ['공격속도 강화','Increase attack speed','攻撃速度増加','提高攻击速度','Más velocidad de ataque','Attaques plus rapides','Höheres Angriffstempo','Mais velocidade de ataque'],
  'boost:regen': ['체력 회복 강화','Improve HP recovery','HP回復強化','强化生命恢复','Mejora de recuperación de salud','Récupération de PV améliorée','Verbesserte LP-Regeneration','Recuperação de vida reforçada'],
  'boost:goldRate': ['골드 생산 강화','Improve gold production','ゴールド生産強化','强化金币产量','Mejora de producción de oro','Production d’or améliorée','Verbesserte Goldproduktion','Produção de ouro reforçada'],
  'stat:goldGain': ['골드 획득 강화','Improve gold gain','ゴールド獲得強化','强化金币获取','Mejora de obtención de oro','Gains d’or améliorés','Verbesserter Goldgewinn','Ganho de ouro reforçado'],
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
  outerIntercept: ['가장 바깥쪽 부하 영역 밖에 있는 적에게 적중하면 피해가 증가합니다.','Basic shots deal more damage when they hit enemies outside the outermost follower area.','一番外側の部下エリアより外にいる敵に通常弾が当たると、ダメージが増加します。','基础弹命中最外层随从区域之外的敌人时，伤害提高。','Los disparos básicos infligen más daño a los enemigos fuera de la zona de seguidores más externa.','Les tirs de base infligent plus de dégâts aux ennemis hors de la zone d’alliés la plus éloignée.','Basisschüsse verursachen mehr Schaden an Gegnern außerhalb des äußersten Begleiterbereichs.','Tiros básicos causam mais dano a inimigos fora da área de seguidores mais externa.']
};
const categories = ['categoryCombat','categoryStarting','categorySkills','categoryFollowers','categoryOperations'];
const get = (key, locale) => strings[key][Math.max(0, LANGUAGES.findIndex(([code]) => code === locale))];
const koTwoLineResearchNames={
  [FOLLOWER_DRAW_EXTRA_TECH]:['부하 추가','뽑기 확률'],
  [SLOT_DRAW_DISCOUNT_TECH]:['부하 슬롯','뽑기 할인'],
  [SLOT_DRAW_EXTRA_TECH]:['부하 슬롯','추가 뽑기 확률'],
  upgradeCap:['전투 강화','레벨 상한'],
};
export function researchTechName(tech,locale) {
  if(locale==='ko'&&tech.id.startsWith('stat:')&&LAB_BATTLE_START_STAT_KEYS.includes(tech.key))return tech.name+' 증가';
  return tech.id===OUTER_SLOT_RESEARCH?outerResearchCopy('name',locale):tech.id.startsWith('skill:')?getSkillCopy(tech.id.slice(6),locale):Object.hasOwn(strings, tech.id) ? get(tech.id, locale) : translate(tech.name, locale);
}
const queuedPrereqStopNote={
 ko:'첫 레벨 연구를 중단하면 예약한 연구도 함께 취소됩니다.',
 en:'Stopping a first-level research job also cancels the queued job.',
 ja:'最初のレベルの研究を中止すると、予約した研究も取り消されます。',
 'zh-CN':'停止首级研究时，已预约的研究也会取消。',
 es:'Detener una investigación de primer nivel también cancela la que está en cola.',
 fr:'Arrêter une recherche de premier niveau annule aussi la recherche en attente.',
 de:'Wenn du eine Forschung auf Stufe 1 stoppst, wird auch der Folgeauftrag storniert.',
 pt:'Interromper uma pesquisa de nível inicial também cancela a pesquisa agendada.',
};
const clock = (millis, locale, countdown=false) => {
  const seconds = countdown?researchRemainingSeconds(millis):Math.max(0, Math.ceil(millis / 1000));
  const unit = (value, name) => value.toLocaleString(locale,{style:'unit',unit:name,unitDisplay:'narrow'});
  if (seconds >= 86400) {
    const days = Math.floor(seconds / 86400), hours = Math.floor(seconds % 86400 / 3600), minutes=Math.floor(seconds % 3600 / 60);
    return [unit(days,'day'),hours?unit(hours,'hour'):'',minutes?unit(minutes,'minute'):'',countdown&&seconds%60?unit(seconds%60,'second'):''].filter(Boolean).join(' ');
  }
  if (seconds >= 3600) {
    const hours = Math.floor(seconds / 3600), minutes = Math.floor(seconds % 3600 / 60);
    const rest=seconds%60;
    return [unit(hours,'hour'),minutes?unit(minutes,'minute'):'',rest?unit(rest,'second'):''].filter(Boolean).join(' ');
  }
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
};
const secondsLabel=(number,locale)=>number.toLocaleString(locale,{style:'unit',unit:'second',unitDisplay:'narrow',maximumFractionDigits:1});
const skillDescriptions={
 barrier:['지속시간 동안 받는 피해를 막습니다.','Blocks incoming damage for the duration.'],
 repair:['10초에 걸쳐 최대 체력의 일정 비율을 회복합니다.','Restores a share of maximum health over 10 seconds.'],
 amplify:['지속시간 동안 공격력이 올라갑니다.','Increases attack damage for the duration.'],
 rapid:['지속시간 동안 공격속도가 빨라집니다.','Increases attack speed for the duration.'],
};
function effectLabel(campaign, tech, level, locale) {
  if(tech.id===DAILY_REWARD_GOLD_TECH)return dailyRewardDisplayedRate(tech.id,level).toLocaleString(locale)+' '+get('dailyRewardGoldRate',locale).replace('{minutes}',DAILY_REWARD_GOLD_INTERVAL_MINUTES);
  if(tech.id===DAILY_REWARD_FOLLOWER_TECH){
    const seconds=dailyRewardDisplayedRate(tech.id,level),m=Math.floor(seconds/60),s=seconds%60;
    const time=locale==='ko'?m+'분'+(s?' '+s+'초':''):m+':'+String(s).padStart(2,'0');
    return time+get('dailyRewardTicketRate',locale);
  }
  if(tech.id.startsWith('boost:')){
    const n=labCombatBoostValue(tech.key,level);
    if(tech.key==='crit'||tech.key==='critDamage')return '+'+(n*100).toLocaleString(locale,{maximumFractionDigits:2})+'%p';
    return '×'+n.toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2});
  }
  if(tech.id===OUTER_SLOT_RESEARCH)return outerResearchCopy(level?'effect':'locked',locale);
  if(tech.id.startsWith('skill:')){
    const id=tech.id.slice(6),timed=battleSkillEffectAt(id,level);
    const number=n=>n.toLocaleString(locale,{maximumFractionDigits:1});
    if(timed){
      if(!level)return locale==='ko'?'미해금':'Not unlocked';
      const duration=secondsLabel(timed.duration,locale);
      if(id==='amplify')return '×'+timed.multiplier.toLocaleString(locale,{minimumFractionDigits:1,maximumFractionDigits:1})+' · '+duration;
      if(id==='repair')return number(timed.rate*100)+(locale==='ko'?'%/초':'%/s')+' · '+duration;
      return timed.rate===undefined?duration:'+'+number(timed.rate*100)+'% · '+duration;
    }
    const values=battleSkillEffects({[id]:level});
    if(id==='shockwave')return number(values.distance/CRAFT_BASE_DIAMETER)+(locale==='ko'?' × 기체 지름':' × craft diameter');
    if(id==='gravity')return secondsLabel(values.duration,locale);
    return number(values.projectiles)+(locale==='ko'?'발':'');
  }
  if (DRAW_RESEARCH_TECHS.includes(tech.id)) {
    const percent=(followerDrawChance(level)*100).toLocaleString(locale,{maximumFractionDigits:1});
    return [FOLLOWER_DRAW_DISCOUNT_TECH,SLOT_DRAW_DISCOUNT_TECH].includes(tech.id)?'−'+percent+'%':percent+'%';
  }
  if (tech.id === 'upgradeCap') return 'Lv.' + (BATTLE_UPGRADE_BASE_CAP + level).toLocaleString(locale);
  if (tech.id === 'battleSpeed') return '×' + (2+speedTierForResearch(level)).toLocaleString(locale);
  if (tech.id === 'startGold') return '+' + walletAmount(labStartingGoldAt(level),locale).shown + ' ◇';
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
    if (LAB_BATTLE_START_STAT_KEYS.includes(tech.key)) {
      const value=labBattleStartingStat(campaign,tech.key,level);
      const percent=tech.key==='crit'||tech.key==='critDamage';
      const unit=tech.key==='attackSpeed'?(locale==='ko'?'회/초':' shots/s'):
        tech.key==='regen'?(locale==='ko'?' HP/초':' HP/s'):
        tech.key==='goldRate'?(locale==='ko'?' 골드/초':' gold/s'):
        tech.key==='maxHp'?' HP':'';
      return (percent?value*100:value).toLocaleString(locale,{maximumFractionDigits:1})+(percent?'%':unit);
    }
    const value = Number((statResearchBonus(campaign,tech.key,level) * 100).toFixed(1));
    return '+' + value.toLocaleString(locale) + (['crit','critDamage'].includes(tech.key) ? '%p' : '%');
  }
  const effect = relicLabEffects({ ...campaign.growth.relicLab, [tech.key]: level });
  const labels = {
    quality: effect.quality + '%', extra: Number((effect.extra * 100).toFixed(1)).toLocaleString(locale) + '%',
    batch: translate(effect.batch + '개', locale), duration: translate((effect.duration / 1000).toLocaleString(locale, {minimumFractionDigits:2,maximumFractionDigits:2}) + '초', locale),
    capacity: translate(effect.capacity + '개', locale), sale: '×' + effect.sale.toLocaleString(locale,{maximumFractionDigits:2})
  };
  return labels[tech.key];
}
function ResearchDuration({millis, text, locale}) {
  return <small className="sr69-lab-duration" data-lab-duration={millis} title={text}><span aria-hidden="true">◷ </span>{clock(millis,locale)}</small>;
}
function Research({locale='ko', p, now=Date.now(), onChange, tab, askConfirm, onResearchUpdate, skillGuide=false}) {
  const state=useRef(p);
  const firstGuide=!skillGuide&&shouldGuideFirstResearch(p);
  const [guideTitle,nodeHint,startHint]=researchGuideCopy(locale);
  const [freeLabel,freeHint]=freeResearchCopy(locale);
  const skillLesson=firstSkillResearchJob(p),freeLesson=trainingResearchJob(p)||skillLesson;
  const labDemo=firstGuide||Boolean(freeLesson)||hasCompletedResearchTraining(p);
  const [category,setCategory]=useState('categoryCombat'),[selected,setSelected]=useState(null);
  const dialog=useRef(null), mapScroll=useRef(null), researchMap=useRef(null);
  const closeDetail=()=>setSelected(null);
  const changeCategory=key=>{if(labDemo||!categories.includes(key))return;setCategory(key);if(mapScroll.current)mapScroll.current.scrollTop=0;};
  const swipe=useSwipeTabsV108(direction=>{
    if(selected)return;
    const next=categories[categories.indexOf(category)+direction];
    if(next)changeCategory(next);
  });
  useLayoutEffect(()=>{
    const node=dialog.current;
    if(selected&&node&&!node.open)node.showModal();
    if(!selected&&node?.open)node.close();
  },[selected]);
  useLayoutEffect(()=>{
    const tree=researchMap.current;
    if(!tree)return;
    const nodes=new Map([...tree.querySelectorAll('[data-lab-tech]')].map(node=>[node.dataset.labTech,node]));
    const drawEdges=()=>{
      const canvas=tree.getBoundingClientRect();
      for(const path of tree.querySelectorAll('[data-lab-edge]')){
        const parent=nodes.get(path.dataset.labParent),child=nodes.get(path.dataset.labEdge);
        if(!parent||!child)continue;
        const from=parent.querySelector('.sr100-node-icon').getBoundingClientRect();
        const to=child.querySelector('.sr100-node-icon').getBoundingClientRect();
        if(path.hasAttribute('data-skill-link')){
          const right=from.left<to.left, fx=(right?from.right:from.left)-canvas.left,
            tx=(right?to.left:to.right)-canvas.left;
          const fy=from.top+from.height/2-canvas.top, ty=to.top+to.height/2-canvas.top;
          const elbow=Math.min(15,Math.abs(tx-fx)/4)*(right?1:-1);
          path.setAttribute('d',`M ${fx} ${fy} H ${fx+elbow} L ${tx-elbow} ${ty} H ${tx}`);
          continue;
        }
        const fx=from.left+from.width/2-canvas.left,tx=to.left+to.width/2-canvas.left;
        // In a branch, begin below the caption; keep the elbow between rows.
        const caption=parent.querySelector('.sr101-node-text').getBoundingClientRect();
        const branch=parent.parentElement.hasAttribute('data-branch');
        const fy=(branch?Math.max(caption.bottom,from.bottom):from.bottom)-canvas.top+3;
        const ty=to.top-canvas.top-3,mid=(fy+ty)/2;
        path.setAttribute('d',fx===tx?`M ${fx} ${fy} V ${ty}`:`M ${fx} ${fy} V ${mid} H ${tx} V ${ty}`);
      }
    };
    drawEdges();
    const observer=new ResizeObserver(drawEdges);
    observer.observe(tree);
    tree.querySelectorAll('.sr103-lab-row,.sr100-node-icon,.sr101-node-text strong').forEach(el=>observer.observe(el));
    return ()=>observer.disconnect();
  },[category,tab,locale,p.growth.outerResearchRequired]);
  useAndroidBack(48,()=>{if(!selected)return false;closeDetail();return true;});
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
  const researchBaseSeconds=researchBaseDiscountMs(p)/1000;
  const stop=()=>{
    const live=readLabSchedule(state.current);
    if(!active||!askConfirm||live.active?.id!==active.id||live.active?.level!==active.level||live.active?.endsAt!==active.endsAt)return;
    const body=[
      get('stopBody',locale),
      live.queued&&(stopsLabReservation(state.current,live.active)?queuedPrereqStopNote[locale]??queuedPrereqStopNote.en:get('stopStartsNext',locale)),
      live.active.paid>0&&get(DAILY_REWARD_TECHS.includes(live.active.id)?'dailyRewardRefund':'refundLegacy',locale)
    ].filter(Boolean).join(' ');
    askConfirm(get('stopTitle',locale),body,()=>{
      commit(value=>stopLabResearch(value,active,Date.now()));
    },get('stop',locale),'research-stop');
  };
  const cancelReservation=()=>{
    if(!queued||!active)return;
    commit(value=>{
      const {active:current,queued:next}=readLabSchedule(value);
      const matches=current?.id===active.id&&current.level===active.level&&current.endsAt===active.endsAt&&
        next?.id===queued.id&&next.level===queued.level;
      return matches?cancelQueuedLabResearch(value,Date.now()):value;
    });
  };
  const number=n=>n.toLocaleString(locale);
  const amount=n=>walletAmount(n,locale);
  const cost=active?instantResearchCrystalCost(active.endsAt-now):0;
  const balance=starCrystalBalance(p);
  const canFinish=Boolean(askConfirm)&&cost>0&&balance>=cost&&Boolean(getLabTech(active?.id));
  const finish=()=>{
    if(!active||!canFinish)return;
    const approval={...active,cost};
    askConfirm(get('instantConfirm',locale),null,
      ()=>commit(value=>finishLabWithStarCrystals(value,approval,Date.now())),get('instant',locale),'research-finish');
  };
  const lvl=n=>'Lv.'+number(n);
  const ko=locale==='ko';
  const nameFor=id=>getLabTech(id)?researchTechName(getLabTech(id),locale):'';
  const capLabel=entry=>lvl(Math.min(labTechLevel(p,entry.id),entry.cap))+' / '+number(entry.cap);
  const status=entry=>{
    if(active?.id===entry.id)return 'active';
    if(queued?.id===entry.id)return 'queued';
    if(labTechLevel(p,entry.id)>=entry.cap)return 'max';
    if(labOrderMissingPrerequisites(p,entry.id).length)return 'locked';
    return labTechLevel(p,entry.id)>0?'completed':'ready';
  };
  const treeId={categoryCombat:'combat',categoryStarting:'starting',categoryGear:'equipment',categorySkills:'skills',categoryFollowers:'followers',categoryOperations:'lab'}[category];
  const [comingSoon,setComingSoon]=useState(false),comingSoonTimer=useRef(0);
  useEffect(()=>()=>clearTimeout(comingSoonTimer.current),[]);
  const showComingSoon=()=>{
    clearTimeout(comingSoonTimer.current);
    setComingSoon(true);
    comingSoonTimer.current=setTimeout(()=>setComingSoon(false),1500);
  };
  const treeRows=(LAB_DISPLAY_TREES.find(tree=>tree.id===treeId)?.rows??[])
    .filter(row=>p.growth.outerResearchRequired||!row.includes(OUTER_SLOT_RESEARCH));
  const isSkills=treeId==='skills';
  const edges=treeRows.slice(1).flatMap((row,index)=>{
    const preceding=treeRows[index];
    return row.flatMap((id,i)=>{
      const parents=labPrerequisites(id).filter(parent=>preceding.includes(parent));
      const rails=!isSkills&&treeId==='combat'&&!parents.length?
        (row.length===1?preceding:[preceding.length===1?preceding[0]:preceding[i]]):[];
      return [...parents.map(parent=>({id,parent})),...rails.map(parent=>({id,parent,rail:true}))];
    });
  });
  const entry=selected?getLabTech(selected):null;
  const hasBattleStat=!!entry&&entry.id.startsWith('stat:')&&LAB_BATTLE_START_STAT_KEYS.includes(entry.key);
  const current=entry?labTechLevel(p,entry.id):0;
  const preview=entry?labPreview(p,entry.id):null;
  const quote=entry?labQuote(p,entry.id):null;
  const running=entry&&active?.id===entry.id, isQueued=entry&&queued?.id===entry.id;
  const target=running?active.legacySpeedGrant??active.level:isQueued?queued.legacySpeedGrant??queued.level:preview?.level;
  const requirement=!!entry&&current<entry.cap&&labOrderMissingPrerequisites(p,entry.id).length>0;
  const skill=entry&&BATTLE_SKILLS.find(skill=>skill.tech===entry.id);
  const loadout=getBattleSkillLoadout(p);
  const skillEquipped=skill ? loadout.includes(skill.id) : false;
  const skillAvailable=skill&&isLoadoutSkillUnlocked(p,skill.id);
  const canEquip=skillAvailable&&(skillEquipped||loadout.length<3);
  const renderNode=id=>{
    const node=getLabTech(id),st=status(node),name=researchTechName(node,locale),ink=researchInk(id,BATTLE_SKILLS);
    const lines=ko?koTwoLineResearchNames[id]:null;
    const loadoutIndex=id.startsWith('skill:')?loadout.indexOf(id.slice(6)):-1;
    return <button key={id} type="button" className="sr100-lab-node" data-lab-tech={id} data-state={st} disabled={labDemo&&(!firstGuide||id!==FIRST_LAB_TECH)} data-lab-guide-target={firstGuide&&id===FIRST_LAB_TECH||undefined}
      style={{'--research-ink':ink}} aria-label={st==='locked'?name+' · '+(ko?'잠김':'Locked'):undefined} aria-haspopup="dialog" onClick={()=>setSelected(id)}>
      <span className="sr100-node-icon" aria-hidden="true"><ResearchGlyph id={id}/>
        {loadoutIndex>=0&&<i className="sr109-skill-number">{loadoutIndex+1}</i>}
        {st==='locked'&&<i className="sr101-lock-badge"><ResearchLock/></i>}
        {['completed','max'].includes(st)&&<i className="sr101-check-badge">✓</i>}
      </span>
      <span className="sr101-node-text"><strong>{lines?<>{lines[0]}<br/>{lines[1]}</>:name}</strong><span className="sr103-node-level">
        <small data-lab-level={labTechLevel(p,id)} data-lab-max-level={node.cap}>{capLabel(node)}</small>
      </span></span>
    </button>;
  };
  const renderStatusJob=job=><button type="button" className="sr100-status-link" disabled={!!freeLesson} onClick={()=>setSelected(job.id)}>
    <span className="sr111-status-icon" aria-hidden="true" style={{color:researchInk(job.id,BATTLE_SKILLS)}}><ResearchGlyph id={job.id}/></span>
    <span>{nameFor(job.id)} <small>{lvl(job.level)}</small></span>
  </button>;
  const request=id=>{
    if(skillGuide){
      if(id!==FIRST_SKILL_RESEARCH)return;
      commit(startFirstGuidedSkill);
    }else if(firstGuide){
      if(id!==FIRST_LAB_TECH)return;
      commit(startFirstGuidedResearch);
    }else choose(id);
    closeDetail();
  };
  return <section className="sr100-lab" aria-label={get('list',locale)}>
    <div className="sr100-lab-top">
      <section className="sr100-lab-status" aria-label={get('active',locale)}>
        <div className="sr109-lab-status-card">
          <span>{translate('진행 중',locale)}</span>
          {active?<>{renderStatusJob(active)}
          <div className="sr193-lab-running-row">
          <b data-lab-remaining>{clock(active.endsAt-now,locale,true)}</b>
          <div className="sr102-lab-running-controls">
            {freeLesson?<button type="button" className="sr100-lab-small sr109-lab-instant" data-lab-free-finish data-skill-guide-finish={Boolean(skillLesson)||undefined} data-lab-guide-target="true" onClick={()=>commit(skillLesson?finishFirstGuidedSkill:finishFirstGuidedResearch)}>{freeLabel}</button>:<>
              <button type="button" className="sr100-lab-small sr102-lab-stop" data-lab-stop disabled={!askConfirm} onClick={stop}><span className="sr193-lab-action-label">{get('stop',locale)}</span></button>
              <button type="button" className="sr100-lab-small sr109-lab-instant" data-lab-instant disabled={!canFinish} onClick={finish}><span className="sr193-lab-action-label">{get('instant',locale)} · <span title={amount(cost).exact}>{amount(cost).shown}</span></span></button>
            </>}
          </div>
          </div>
          <progress aria-label={get('active',locale)} max={active.durationMs} value={Math.max(0,Math.min(active.durationMs,active.durationMs-(active.endsAt-now)))}/></>:<small>{get('statusNone',locale)}</small>}
        </div>
        <div className="sr109-lab-status-card sr100-lab-queue" data-lab-queue={queued?'true':undefined}>
          <span>{get('statusQueued',locale)}</span>
          {queued?<>{renderStatusJob(queued)}
          <button type="button" className="sr100-lab-small" data-lab-cancel-reservation onClick={cancelReservation}>{get('cancel',locale)}</button></>:<small>{get('statusNone',locale)}</small>}
        </div>
      </section>
      {(schedule.time>0||researchBaseSeconds>0)&&<div className="sr192-lab-discounts">
        <small>{schedule.time>0&&<>{get('time',locale)} <b data-lab-percent-cut>−{number(schedule.time * LAB_DISCOUNT_STEP)}%</b></>}</small>
        <small>{researchBaseSeconds>0&&<>{get('researchBaseCut',locale)} <b data-lab-dungeon-cut>−{secondsLabel(researchBaseSeconds,locale)}</b></>}</small>
      </div>}
      {(firstGuide&&!selected||freeLesson&&!skillLesson)&&
        <aside className="sr-lab-first-guide sr209-coach-card" role="status" data-lab-guide-step={firstGuide?'project':'free'}>
          <strong>{guideTitle}</strong><span>{firstGuide?nodeHint:freeHint}</span>
        </aside>}
    </div>
    <nav className="sr100-lab-tabs" aria-label={get('list',locale)}>
      {categories.map(key=><button type="button" key={key} data-research-category={key} disabled={labDemo&&key!==category} aria-pressed={key===category} onClick={()=>changeCategory(key)}>
        {get(key,locale)}
      </button>)}
      <button type="button" data-research-category="categoryGear" data-lab-coming-soon aria-expanded={false} onClick={showComingSoon}
        aria-label={get('categoryGear',locale)+' · '+hangarComingSoon(locale)}>
        <ResearchLock/>
      </button>
    </nav>
    {comingSoon&&<div className="sr190-lab-coming-soon" role="status">{hangarComingSoon(locale)}</div>}
    <div ref={mapScroll} className="sr100-lab-scroll" data-skill-map={isSkills||undefined} {...swipe}>
      <div className="sr103-lab-tree" data-lab-tree={treeId} ref={researchMap}>
        {edges.length>0&&<svg className={isSkills?'sr111-skill-edges':'sr103-lab-edges'} aria-hidden="true">
          {edges.map(({id,parent,rail})=><path key={parent+'→'+id} data-skill-link={isSkills||undefined}
            data-lab-edge={id} data-lab-parent={parent} data-layout-rail={rail||undefined}
            data-locked={!rail&&labOrderMissingPrerequisites(p,id).includes(parent)} vectorEffect="non-scaling-stroke"/>)}
        </svg>}
        {treeRows.map((row,i)=><div key={row.join('|')} className="sr103-lab-row" data-lab-row={i+1}
          style={isSkills?{'--skill-position':i/(treeRows.length-1)}:undefined} data-branch={row.length===2||undefined}>{row.map(renderNode)}</div>)}
      </div>
    </div>
    {entry&&<dialog className="sr100-lab-detail" ref={dialog} aria-labelledby="sr100-research-title"
      onCancel={event=>{event.preventDefault();closeDetail();}} {...backdropDismiss(closeDetail,true)}>
      <div className="sr100-lab-sheet">
        <header><span style={{'--research-ink':researchInk(entry.id,BATTLE_SKILLS)}} aria-hidden="true"><ResearchGlyph id={entry.id}/></span><div><h2 id="sr100-research-title">{researchTechName(entry,locale)}</h2>
        <small>{capLabel(entry)}</small></div><button type="button" autoFocus onClick={closeDetail}>{translate('닫기',locale)}</button></header>
        <div className="sr100-lab-compare">
          <div>{get('current',locale)}<b data-lab-effect="current">{effectLabel(p,entry,current,locale)}</b>
            {hasBattleStat&&<small data-lab-starting-level="current">{get('startLevel',locale)+Math.min(current,entry.cap).toLocaleString(locale)}</small>}</div>
          {target>current&&<><span aria-hidden="true">→</span><div>{get(running?'runningEffect':isQueued?'reservedEffect':'nextEffect',locale)}<b data-lab-effect="target">{effectLabel(p,entry,target,locale)}</b>
            {hasBattleStat&&<small data-lab-starting-level="target">{get('startLevel',locale)+Math.min(target,entry.cap).toLocaleString(locale)}</small>}</div></>}
        </div>
        {hasBattleStat&&<p>{get('baseStatNote',locale)}</p>}
        {entry.id==='time'&&<p data-research-duration-order>{researchDurationOrderCopy(locale)}</p>}
        {skill&&<p>{getSkillCopy('cooldown',locale)} · <b>{secondsLabel(skill.cooldown,locale)}</b>
          {skillDescriptions[skill.id]&&<><br/>{skillDescriptions[skill.id][ko?0:1]}</>}
        </p>}
        {skill&&<div className="sr109-lab-loadout">
          <small>{ko?'전투 스킬':'Battle skills'} · {loadout.length}/3</small>
          <button type="button" data-lab-skill-equip aria-pressed={skillEquipped} disabled={!canEquip} onClick={()=>{
            commit(value=>setBattleSkillEquipped(value,skill.id,!skillEquipped));
          }}>{skillEquipped?(ko?'장착 해제':'Unequip'):!skillAvailable?(ko?'해금 필요':'Locked'):!canEquip?(ko?'3개 장착 중':'Slots full'):(ko?'장착':'Equip')}</button>
        </div>}
        {[FOLLOWER_DRAW_DISCOUNT_TECH,SLOT_DRAW_DISCOUNT_TECH].includes(entry.id)&&<p>{ko?(entry.id===SLOT_DRAW_DISCOUNT_TECH?'부하 슬롯':'부하')+' 뽑기 비용이 레벨당 0.5% 줄어듭니다. 최종 소모량은 정수로 올림합니다.':'Draw costs in this category drop by 0.5% per level. The final cost is rounded up.'}</p>}
        {[FOLLOWER_DRAW_EXTRA_TECH,SLOT_DRAW_EXTRA_TECH].includes(entry.id)&&<p>{ko?'재화 추가 소모 없이 뽑기 1회당 최대 1개를 더 획득합니다. 보너스는 승급 진행도에 포함되지 않습니다.':'Each draw can award one extra item at no additional cost. Bonus items do not count toward promotion.'}</p>}
        {DAILY_REWARD_TECHS.includes(entry.id)&&<p>{get('dailyRewardAccumulated',locale)} · <b data-lab-reward-accrued>{amount(productionInfo(p,now).amount[entry.id===DAILY_REWARD_GOLD_TECH?'gold':'follower']).shown}</b><br/>{get(entry.id===DAILY_REWARD_GOLD_TECH?'dailyRewardGoldNote':'dailyRewardNote',locale).replace('{minutes}',DAILY_REWARD_GOLD_INTERVAL_MINUTES)}</p>}
        {attackResearchNotes[entry.id]&&<p>{attackResearchNotes[entry.id][Math.max(0,LANGUAGES.findIndex(([code])=>code===locale))]}</p>}
        {firstGuide&&entry.id===FIRST_LAB_TECH&&<aside className="sr-lab-first-guide sr209-coach-card" role="status" data-lab-guide-step="start"><strong>{guideTitle}</strong><span>{startHint}</span></aside>}
        <div className="sr100-lab-sheet-actions">
          {running&&<><small>{get('remaining',locale)} <b>{clock(active.endsAt-now,locale,true)}</b></small>
            <button type="button" data-lab-action="stop" disabled={!askConfirm} onClick={()=>{closeDetail();stop();}}>{get('stop',locale)}</button>
            <button type="button" data-lab-instant disabled={!canFinish} onClick={()=>{closeDetail();finish();}}>{get('instant',locale)} · <span title={amount(cost).exact}>{amount(cost).shown}</span></button></>}
          {isQueued&&!running?<><small>{get('booked',locale)} · {clock(labEffectiveDuration(p,queued),locale)}</small>
            <button type="button" onClick={()=>{closeDetail();cancelReservation();}}>{get('cancel',locale)}</button></>:
           !isQueued&&<>{!running&&preview&&<small>{get('nextTime',locale)} <b>{clock(labEffectiveDuration(p,preview),locale)}</b></small>}
            {DAILY_REWARD_TECHS.includes(entry.id)&&preview?.paid>0&&<small>{get('dailyRewardCost',locale)} <b><span title={amount(preview.paid).exact}>{amount(preview.paid).shown}</span></b>{p.growth.coins<preview.paid&&' · '+get('dailyRewardGoldShort',locale)}</small>}
            <button type="button" className="sr100-lab-primary" data-skill-guide-start={skillGuide&&entry.id===FIRST_SKILL_RESEARCH||undefined} data-lab-guide-target={firstGuide&&entry.id===FIRST_LAB_TECH||undefined} disabled={!quote||!!requirement} onClick={()=>request(entry.id)}>
              {requirement?(ko?'잠김':'Locked'):current>=entry.cap?get('completed',locale):active?(running?get('queue',locale):get('queueOther',locale)):get('start',locale)}
            </button></>}
        </div>
      </div>
    </dialog>}
  </section>;
}
export default localized(Research);
