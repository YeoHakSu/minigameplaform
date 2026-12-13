import {arenaV203Rows} from "./localeArenaV203.js";
import {audioAndLobbyRows} from './localeAudioAndLobby.js';
import {purposeV61Rows} from './localePurposeV61.js';
import {guideV60Rows} from './localeGuideV60.js';
import {tutorialV59Rows} from './localeTutorialV59.js';
import {followerV59Rows} from './localeFollowersV59.js';
import {followerEconomyRows} from './localeFollowersV58.js';
import {slotLayoutRows} from './localeSlotsV56.js';
import { rows } from './localeStrings.js';
import { homeRows } from './localeHomeV49.js';
import { facilityRows } from './localeFacilitiesV49.js';
import { battleRows, koBattleRows } from './localeBattleV49.js';
import { dungeonResultRows } from './localeDungeonResultsV51.js';
import { dungeonRows } from './localeDungeonsV50.js';
import { equipmentCompactRows } from './localeEquipmentCompactV51.js';
import { equipmentRows } from './localeEquipmentV50.js';
import { equipmentKorean, equipmentLocale, followerRows } from './localeTermsV50.js';

export const LANGUAGES=[['ko','한국어','Korean'],['en','English','English'],['ja','日本語','Japanese'],['zh-CN','简体中文','Chinese (Simplified)'],['es','Español','Spanish'],['fr','Français','French'],['de','Deutsch','German'],['pt','Português','Portuguese']];
const hangarV115Rows=[
 ['격납고','Hangar','格納庫','机库','Hangar','Hangar','Hangar','Hangar'],
 ['격납고 개요','Hangar overview','格納庫の概要','机库总览','Vista del hangar','Vue du hangar','Hangarübersicht','Visão do hangar'],
 ['함대','Fleet','艦隊','舰队','Flota','Flotte','Flotte','Frota'],
];
const androidRows=[
 ['앱 종료','Exit app','アプリを終了','退出应用','Salir de la aplicación','Quitter l’application','App beenden','Sair do aplicativo'],
 ['앱을 종료하시겠습니까?','Exit the app?','アプリを終了しますか？','要退出应用吗？','¿Salir de la aplicación?','Quitter l’application ?','App beenden?','Sair do aplicativo?'],
 ['종료','Exit','終了','退出','Salir','Quitter','Beenden','Sair'],
 ['게임 준비 중…','Getting the game ready…','ゲームを準備中…','正在准备游戏…','Preparando el juego…','Préparation du jeu…','Spiel wird vorbereitet…','Preparando o jogo…'],
];
const indices=new Map(LANGUAGES.map(([code],i)=>[code,i]));
const normalize=s=>s.trim().replace(/\s+/gu,' ');
const hangul=/[\uac00-\ud7af]/u;
const releaseRows=[['V77 · 무료 플레이','V77 · Free to play','V77 · 基本プレイ無料','V77 · 免费游玩','V77 · Juego gratuito','V77 · Gratuit','V77 · Kostenlos spielbar','V77 · Gratuito']];
releaseRows.push(
 ['정비소 정복','Workshop Conqueror','整備所制覇','征服维修站','Conquista del taller','Conquête de l’atelier','Werkstatt erobert','Conquista da oficina'],
 ['기체 부품 정비소 10단계 클리어','Clear Ship Parts Workshop tier 10','機体部品整備所の第10段階をクリア','通关机体零件维修站第10阶段','Completa el nivel 10 del taller de piezas','Terminez le niveau 10 de l’atelier de pièces','Schließe Stufe 10 der Schiffswerkstatt ab','Conclua o nível 10 da oficina de peças']
);
const uiV62Rows=[
 [
  "강화 순서 설정",
  "Upgrade order",
  "強化順序の設定",
  "设置强化顺序",
  "Orden de mejoras",
  "Ordre des améliorations",
  "Upgrade-Reihenfolge",
  "Ordem de melhorias"
 ],
 [
  "이 순서대로 전투 강화 버튼을 배치합니다. 강화는 직접 눌러야 적용됩니다.",
  "This order arranges your combat upgrade buttons. Tap a button to buy its upgrade.",
  "戦闘中の強化ボタンをこの順に並べます。強化するにはボタンを押してください。",
  "战斗中的强化按钮按此顺序排列。点击按钮才会强化。",
  "Los botones de mejora se ordenan así. Pulsa uno para aplicar la mejora.",
  "Les boutons de combat suivent cet ordre. Touchez un bouton pour appliquer son amélioration.",
  "Die Upgrade-Tasten im Kampf folgen dieser Reihenfolge. Tippe auf eine Taste, um das Upgrade zu kaufen.",
  "Os botões de combate seguem esta ordem. Toque em um botão para aplicar a melhoria."
 ],
 [
  "한 칸 위로",
  "Move up one place",
  "1つ上へ",
  "上移一位",
  "Subir una posición",
  "Monter d’un rang",
  "Eine Position nach oben",
  "Subir uma posição"
 ],
 [
  "한 칸 아래로",
  "Move down one place",
  "1つ下へ",
  "下移一位",
  "Bajar una posición",
  "Descendre d’un rang",
  "Eine Position nach unten",
  "Descer uma posição"
 ],
 [
  "기본 순서",
  "Reset order",
  "初期順序に戻す",
  "恢复默认顺序",
  "Restablecer orden",
  "Rétablir l’ordre",
  "Reihenfolge zurücksetzen",
  "Restaurar ordem"
 ],
 [
  "전체화면 미지원 · 외부 브라우저 또는 홈 화면 앱에서 실행하세요.",
  "Fullscreen is unavailable here. Open the game in your browser or from your home screen.",
  "全画面表示を利用できません。ブラウザーで開くか、ホーム画面から起動してください。",
  "此处不支持全屏。请在浏览器中打开或从主屏幕启动。",
  "La pantalla completa no está disponible aquí. Abre el juego en tu navegador o desde la pantalla de inicio.",
  "Le plein écran est indisponible ici. Ouvrez le jeu dans votre navigateur ou depuis l’écran d’accueil.",
  "Vollbild ist hier nicht verfügbar. Öffne das Spiel im Browser oder über den Startbildschirm.",
  "A tela cheia não está disponível aqui. Abra o jogo no navegador ou pela tela inicial."
 ],
 [
  "기본공격력",
  "Base attack",
  "基本攻撃力",
  "基础攻击力",
  "Ataque básico",
  "Attaque de base",
  "Basisangriff",
  "Ataque básico"
 ],
 [
  "공격 속도",
  "Attack speed",
  "攻撃速度",
  "攻击速度",
  "Velocidad de ataque",
  "Vitesse d’attaque",
  "Angriffstempo",
  "Velocidade de ataque"
 ],
 [
  "치명타 피해",
  "Critical damage",
  "クリティカルダメージ",
  "暴击伤害",
  "Daño crítico",
  "Dégâts critiques",
  "Kritischer Schaden",
  "Dano crítico"
 ],
 [
  "치명타 확률",
  "Critical chance",
  "クリティカル率",
  "暴击率",
  "Probabilidad de crítico",
  "Chance de critique",
  "Kritische Trefferchance",
  "Chance de crítico"
 ],
 [
  "최대 체력",
  "Max HP",
  "最大HP",
  "最大生命值",
  "PS máximos",
  "PV max",
  "Max. LP",
  "PV máximos"
 ],
 [
  "체력 회복",
  "HP recovery",
  "HP回復",
  "生命恢复",
  "Recuperación de PS",
  "Récupération des PV",
  "LP-Regeneration",
  "Recuperação de PV"
 ],
 [
  "골드 생산",
  "Gold production",
  "ゴールド生産",
  "金币产量",
  "Producción de oro",
  "Production d’or",
  "Goldproduktion",
  "Produção de ouro"
 ]
];
const homeV63Rows=[
 ['기지 생산 보상 한 번에 받기','Collect all base production','基地の生産報酬を一括受取','一键领取基地生产奖励','Recoger toda la producción','Récupérer toute la production','Gesamte Basisproduktion einsammeln','Recolher toda a produção'],
 ['기지 생산 받기','Collect production','基地生産を受取','领取基地生产','Recoger producción','Récupérer la production','Produktion sammeln','Recolher produção'],
 ['받음','Collected','受取済み','已领取','Recogido','Reçu','Erhalten','Recolhido']
];
const autoV63Rows=[["목표 레벨", "Target level", "目標レベル", "目标等级", "Nivel objetivo", "Niveau cible", "Zielstufe", "Nível alvo"], ["단계 추가", "Add step", "段階を追加", "添加阶段", "Añadir paso", "Ajouter une étape", "Schritt hinzufügen", "Adicionar etapa"], ["단계 삭제", "Delete step", "段階を削除", "删除阶段", "Eliminar paso", "Supprimer l’étape", "Schritt entfernen", "Excluir etapa"], ["예시 플랜", "Example plan", "プランの例", "示例计划", "Plan de ejemplo", "Exemple de plan", "Beispielplan", "Plano de exemplo"], ["설정한 순서대로 목표 레벨에 도달할 때까지 강화합니다. 골드가 부족하면 다음 단계로 넘어가지 않습니다.", "Upgrade to each target in order. If gold runs short, the plan waits at that step.", "設定した順に目標レベルまで強化します。ゴールドが足りなければ、その段階で待機します。", "按设定顺序强化到目标等级。金币不足时将在该阶段等待。", "Mejora hasta cada objetivo por orden. Si falta oro, espera en ese paso.", "Atteignez chaque niveau dans l’ordre. Si l’or manque, le plan attend à cette étape.", "Upgrades folgen den Zielstufen der Reihe nach. Fehlt Gold, wartet der Plan beim aktuellen Schritt.", "Melhore até cada nível na ordem. Se faltar ouro, o plano espera na etapa atual."], ["현재 상한 초과: 전투에서 건너뜁니다.", "Above the current cap: skipped in combat.", "現在の上限を超えるため、戦闘中はスキップします。", "超过当前上限：战斗中跳过。", "Supera el límite actual: se omite en combate.", "Au-delà de la limite actuelle : ignoré en combat.", "Über dem aktuellen Limit: im Kampf übersprungen.", "Acima do limite atual: pulado no combate."], ["자동 강화 플랜을 먼저 설정해 주세요.", "Set up an auto-upgrade plan first.", "先に自動強化プランを設定してください。", "请先设置自动强化计划。", "Configura primero un plan de mejora automática.", "Configurez d’abord un plan d’amélioration automatique.", "Lege zuerst einen Auto-Upgrade-Plan fest.", "Configure primeiro um plano de melhoria automática."], ["플랜 완료", "Plan complete", "プラン完了", "计划完成", "Plan completado", "Plan terminé", "Plan abgeschlossen", "Plano concluído"], ["도달 불가", "Unreachable", "到達不可", "无法达到", "Inalcanzable", "Inaccessible", "Nicht erreichbar", "Inalcançável"], ["골드 대기", "Waiting for gold", "ゴールド待ち", "等待金币", "Esperando oro", "En attente d’or", "Wartet auf Gold", "Aguardando ouro"], ["강화 항목", "Upgrade", "強化項目", "强化项目", "Mejora", "Amélioration", "Upgrade", "Melhoria"], ["모든 목표 달성", "All targets reached", "目標達成", "已达成所有目标", "Objetivos alcanzados", "Objectifs atteints", "Alle Ziele erreicht", "Todos os objetivos alcançados"]];
const allRows=[...releaseRows,...rows,...homeRows,...facilityRows,...battleRows,...followerRows,...equipmentRows,...equipmentCompactRows,...dungeonRows,...dungeonResultRows,...slotLayoutRows,...followerEconomyRows,...followerV59Rows,...tutorialV59Rows,...guideV60Rows,...purposeV61Rows,...uiV62Rows,...homeV63Rows,...autoV63Rows,...androidRows,...hangarV115Rows,...audioAndLobbyRows,...arenaV203Rows];
const dictionary=new Map();
for(const row of allRows){
 const translated=row.map(equipmentLocale);
 dictionary.set(normalize(row[0]),translated);
 dictionary.set(normalize(translated[0]),translated);
}
const korean=new Map(koBattleRows);
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const slots=/\{(\d+)\}/g;
const templates=[...dictionary.entries()].filter(([key])=>/\{\d+\}/.test(key)).map(([key,row])=>{
 const names=[];let at=0,pattern='';
 for(const m of key.matchAll(slots)){
  pattern+=escape(key.slice(at,m.index))+'(.+?)';
  names.push(Number(m[1]));at=m.index+m[0].length;
 }
 return [new RegExp('^'+pattern+escape(key.slice(at))+'$','u'),names,row,key.replace(slots,'').length];
}).sort((a,b)=>b[3]-a[3]);
const cached=new Map();
const affixed=/^([^\p{L}\p{N}]*)([\s\S]*?)([^\p{L}\p{N}.!?…%)]*)$/u;
const selected=(row,idx)=>row[idx]||row[1]||row[0];
const localeNumber=/^-?\d+(?:\.\d+)?$/;
function fill(row,idx,names,match,locale){
 const values={};names.forEach((n,i)=>values[n]=match[i+1]);
 let unresolved=false;
 const translated=selected(row,idx).replace(slots,(raw,n)=>{
  const v=values[n];if(v==null){unresolved=true;return raw;}
  if(localeNumber.test(v)&&!/^0\d/.test(v))return Number(v).toLocaleString(locale,{maximumFractionDigits:10});
  if(hangul.test(v)){
   const token=dictionary.get(normalize(v));
   if(token)return selected(token,idx);
   unresolved=true;
  }
  return v;
 });
 return unresolved?null:translated;
}
function lookup(key,idx,locale){
 const direct=dictionary.get(key);if(direct)return selected(direct,idx);
 for(const [re,names,row] of templates){const hit=re.exec(key);if(hit){const value=fill(row,idx,names,hit,locale);if(value!==null)return value;}}
 return null;
}
// Match complete strings and anchored message templates only. Never replace Korean
// syllables inside words. Unknown text stays intact instead of mixing languages.
export function translate(value,locale='ko'){
 if(typeof value!=='string'||!value.trim())return value;
 const idx=indices.get(locale);if(idx==null)return value;
 const key=normalize(value);
 if(idx===0){
  if(korean.has(key))return value.replace(value.trim(),equipmentKorean(korean.get(key)));
  return equipmentKorean(value);
 }
 const tag=locale+'\u0000'+value;
 if(cached.has(tag))return cached.get(tag);
 let out=lookup(key,idx,locale);
 if(out==null){const a=key.match(affixed);if(a&&a[2]!==key){const core=lookup(normalize(a[2]),idx,locale);if(core!=null)out=a[1]+core+a[3];}}
 if(out==null)out=equipmentKorean(value);else out=value.replace(value.trim(),out);
 if(cached.size>=8000)cached.clear();
 cached.set(tag,out);return out;
}
export function trialBossLabel(locale='ko'){
 return ({ko:'시련 보스',en:'Trial Boss',ja:'試練ボス','zh-CN':'试炼首领',es:'Jefe de prueba',fr:'Boss d’épreuve',de:'Prüfungsboss',pt:'Chefe de desafio'})[locale]||'Trial Boss';
}
export function regularBossLabel(locale='ko'){
 return ({ko:'보스',en:'Boss',ja:'ボス','zh-CN':'首领',es:'Jefe',fr:'Boss',de:'Boss',pt:'Chefe'})[locale]||'Boss';
}
