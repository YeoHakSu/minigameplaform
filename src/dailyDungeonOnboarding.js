export const DAILY_DUNGEON_STAGE=5;
export const isFirstDailyDungeonClear=(campaign,run)=>
 Boolean(run?.id&&run.won&&!run.trialId&&run.stage===DAILY_DUNGEON_STAGE&&!campaign?.clear?.includes(DAILY_DUNGEON_STAGE));
export function enrollDailyDungeonGuide(before,after,run){
 return !before?.betaV76&&isFirstDailyDungeonClear(before,run)&&after?.clear?.includes(DAILY_DUNGEON_STAGE)
  ?{...after,dailyDungeonGuide:'pending'}:after;
}
export function dailyDungeonGuideStep(campaign,{open,closing,facility,blocked}={}){
 const state=campaign?.dailyDungeonGuide;
 if(blocked||closing||!['pending','ticketSeen'].includes(state))return null;
 if(facility)return facility==='trial'?(state==='ticketSeen'?'dailyDungeonInfo':'dailyDungeonTicket'):null;
 return open?'dailyDungeonOpen':'dailyDungeonMenu';
}
export const isDailyDungeonExplanation=step=>step==='dailyDungeonTicket'||step==='dailyDungeonInfo';
export function advanceDailyDungeonGuide(campaign,step){
 const state=campaign?.dailyDungeonGuide;
 if(step==='dailyDungeonTicket'&&state==='pending')return {...campaign,dailyDungeonGuide:'ticketSeen'};
 if(step==='dailyDungeonInfo'&&state==='ticketSeen')return {...campaign,dailyDungeonGuide:'done'};
 return campaign;
}
export const finishDailyDungeonGuide=campaign=>advanceDailyDungeonGuide(campaign,'dailyDungeonInfo');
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
const TICKET_COPY={
 ko:'일일 던전 티켓으로 도전하고\n보상을 받아보세요.',
 en:'Use a Daily Dungeon ticket to take on a dungeon and earn rewards.',
 ja:'挑戦券を使ってデイリーダンジョンに挑み、報酬を獲得しましょう。',
 'zh-CN':'使用每日副本挑战券，挑战副本并获得奖励。',
 es:'Usa un vale para desafiar una mazmorra diaria y conseguir recompensas.',
 fr:'Utilisez un ticket pour tenter un donjon quotidien et gagner des récompenses.',
 de:'Nutze ein Ticket, um einen täglichen Dungeon zu spielen und Belohnungen zu verdienen.',
 pt:'Use um bilhete para desafiar uma masmorra diária e ganhar recompensas.',
};
const NEXT_HINT={
 ko:'화면을 터치해 다음으로',en:'Tap anywhere to continue.',ja:'画面をタップして次へ。','zh-CN':'轻触屏幕继续。',
 es:'Toca la pantalla para continuar.',fr:'Touchez l’écran pour continuer.',de:'Tippe zum Fortfahren auf den Bildschirm.',pt:'Toque na tela para continuar.',
};
export const dailyDungeonNextHint=locale=>NEXT_HINT[locale]??NEXT_HINT.en;
export const dailyDungeonGuideCopy=(locale,step)=>step==='dailyDungeonTicket'?(TICKET_COPY[locale]??TICKET_COPY.en):(COPY[locale]??COPY.en)[['dailyDungeonMenu','dailyDungeonOpen','dailyDungeonInfo'].indexOf(step)];

const CLOSE_HINT={"ko": "화면을 터치해 닫기", "en": "Tap anywhere to close.", "ja": "画面をタップして閉じます。", "zh-CN": "轻触屏幕关闭提示。", "es": "Toca la pantalla para cerrar.", "fr": "Touchez l’écran pour fermer.", "de": "Tippe zum Schließen auf den Bildschirm.", "pt": "Toque na tela para fechar."};
export const dailyDungeonCloseHint=locale=>CLOSE_HINT[locale]??CLOSE_HINT.en;
