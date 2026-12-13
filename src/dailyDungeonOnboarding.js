export const DAILY_DUNGEON_STAGE=5;
export const isFirstDailyDungeonClear=(campaign,run)=>
 Boolean(run?.id&&run.won&&!run.trialId&&run.stage===DAILY_DUNGEON_STAGE&&!campaign?.clear?.includes(DAILY_DUNGEON_STAGE));
export function enrollDailyDungeonGuide(before,after,run){
 return !before?.betaV76&&isFirstDailyDungeonClear(before,run)&&after?.clear?.includes(DAILY_DUNGEON_STAGE)
  ?{...after,dailyDungeonGuide:'pending'}:after;
}
export function dailyDungeonGuideStep(campaign,{open,closing,facility,blocked}={}){
 if(blocked||closing||campaign?.dailyDungeonGuide!=='pending')return null;
 if(facility)return facility==='trial'?'dailyDungeonInfo':null;
 return open?'dailyDungeonOpen':'dailyDungeonMenu';
}
export function finishDailyDungeonGuide(campaign){
 return campaign?.dailyDungeonGuide==='pending'?{...campaign,dailyDungeonGuide:'done'}:campaign;
}
const COPY={
 ko:['일일 던전이 열렸습니다. 메뉴를 열어 보세요.','일일 던전을 눌러 들어가세요.','던전마다 목표와 보상이 다릅니다.\n실패해도 도전 티켓은 차감되지 않습니다.'],
 en:['Daily Dungeons are unlocked. Open the menu.','Tap Daily Dungeons to enter.','Each dungeon has different objectives and rewards. Failed attempts don’t use a ticket.'],
 ja:['デイリーダンジョンが解放されました。メニューを開いてください。','デイリーダンジョンをタップしてください。','ダンジョンごとに目標と報酬が異なります。失敗しても挑戦券は消費されません。'],
 'zh-CN':['每日副本已解锁。请打开菜单。','点击每日副本进入。','每个副本的目标和奖励不同。挑战失败不会扣除入场券。'],
 es:['Se han desbloqueado las mazmorras diarias. Abre el menú.','Toca Mazmorras diarias para entrar.','Cada mazmorra tiene sus propios objetivos y recompensas. Si fallas, no se gasta ningún vale.'],
 fr:['Les donjons quotidiens sont accessibles. Ouvrez le menu.','Touchez Donjons quotidiens pour entrer.','Les objectifs et récompenses varient selon le donjon. En cas d’échec, aucun ticket n’est consommé.'],
 de:['Tägliche Dungeons sind freigeschaltet. Öffne das Menü.','Tippe auf Tägliche Dungeons.','Ziele und Belohnungen sind je nach Dungeon verschieden. Bei einer Niederlage wird kein Ticket verbraucht.'],
 pt:['As masmorras diárias foram liberadas. Abra o menu.','Toque em Masmorras diárias para entrar.','Cada masmorra tem objetivos e recompensas diferentes. Falhar não consome o bilhete.'],
};
export const dailyDungeonGuideCopy=(locale,step)=>(COPY[locale]??COPY.en)[['dailyDungeonMenu','dailyDungeonOpen','dailyDungeonInfo'].indexOf(step)];

const CLOSE_HINT={"ko": "화면을 터치해 닫기", "en": "Tap anywhere to close.", "ja": "画面をタップして閉じます。", "zh-CN": "轻触屏幕关闭提示。", "es": "Toca la pantalla para cerrar.", "fr": "Touchez l’écran pour fermer.", "de": "Tippe zum Schließen auf den Bildschirm.", "pt": "Toque na tela para fechar."};
export const dailyDungeonCloseHint=locale=>CLOSE_HINT[locale]??CLOSE_HINT.en;
