import LobbyTutorialSpotlight,{lobbyTutorialShape} from './LobbyTutorialSpotlight.jsx';
import {centeredTutorialBounds} from './tutorialSpotlightBounds.js';
import {dailyDungeonCloseHint,dailyDungeonNextHint,dailyDungeonGuideCopy,isDailyDungeonExplanation} from './dailyDungeonOnboarding.js';
import {FIRST_SKILL_RESEARCH} from './researchOnboarding.js';
import {researchLobbyGuideCopy,freeResearchCopy,researchControlsGuideCopy,startingSpeedCopy,firstSkillGuideCopy} from './ResearchOnboardingCopy.js';
import React,{useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import useAndroidBack from './useAndroidBack.js';
import './StarterWalkthroughV157.css';

const STEPS={
 dailyDungeonMenu:'.sr164-menu-open:not(:disabled)',dailyDungeonOpen:'[data-route="trial"]:not([data-locked])',
 dailyDungeonTicket:'[data-facility="trial"] .sr50-dungeons',
 dailyDungeonInfo:'[data-facility="trial"] .sr50-dungeons',
 researchControlsMenu:'.sr164-menu-open:not(:disabled)',researchDrawer:'.sr143-drawer-trigger:not(:disabled)',
 researchControlsInfo:'.sr143-drawer-panel[data-open=true]',
 researchSpeed:'.sr183-home-start-speed:not(:disabled)',
 researchSkillMenu:'.sr164-menu-open:not(:disabled)',researchSkillOpen:'[data-route="research"]',
 researchSkillTab:'[data-research-category="categorySkills"]:not(:disabled)',
 researchSkillPick:`[data-lab-tech="${FIRST_SKILL_RESEARCH}"]:not(:disabled)`,
 researchSkillStart:'[data-skill-guide-start]:not(:disabled)',
 researchSkillFinish:'[data-skill-guide-finish]:not(:disabled)',
 researchSkillBack:'[data-facility="research"] .sr106-lobby-return',researchSkillBattle:'.sr61-start',
 researchBack:'[data-facility="research"] .sr106-lobby-return',researchBattle:'.sr61-start',researchMenu:'.sr164-menu-open:not(:disabled)',researchOpen:'[data-route="research"]',
 menu:'.sr164-menu-open:not(:disabled)',hangar:'[data-route="followers"]',
 followers:'[data-starter-tab="followers"]',followerDraw:'[data-follower-egg-draw]',followerBack:'.sr-hangar-shared-back .sr106-lobby-return',
 slots:'[data-starter-tab="slots"]',slotDraw:'[data-slot-draw]',slotBack:'.sr-hangar-shared-back .sr106-lobby-return',
 chooseSector:'[data-starter-sector]',chooseFollower:'[data-follower-choice]:not(:disabled)',
 lobbyBack:'.sr-hangar-shared-back .sr106-lobby-return',start:'.sr61-start',
 achievements:'[data-lobby-tutorial-target="achievements"]',mission:'[data-lobby-tutorial-target="mission"]',
};
const COPY={
 ko:['메뉴를 열어 보세요.','격납고로 들어가세요. 부하를 뽑고 장착할 수 있습니다.','‘부하’ 탭을 누르세요.','‘뽑기’를 눌러 첫 부하를 얻어 보세요.','뒤로가기를 눌러 격납고로 돌아가세요.','‘부하 슬롯’ 탭을 누르세요.','‘뽑기’를 눌러 부하 슬롯을 얻어 보세요.','뒤로가기를 눌러 기체 화면으로 돌아가세요.','기체 주변에서 밝게 표시된 칸을 누르세요.','뽑은 부하를 눌러 장착하세요. 탄이 이 칸을 지나면 부하 효과가 적용됩니다.','장착했습니다! 뒤로가기를 눌러 메인 메뉴로 돌아가세요.','보상은 상단, 임무와 업적은 메뉴에 있습니다. 이제 부하와 함께 다음 전투를 시작해 보세요.','뽑기 결과를 확인했으면 ‘닫기’를 누르세요.'],
 en:['Open the menu.','Enter the Hangar to recruit and equip a follower.','Tap the Followers tab.','Tap Draw to recruit your first follower.','Tap Back to return to the Hangar.','Tap the Follower Slots tab.','Tap Draw to get a follower slot.','Tap Back to return to your ship.','Tap the highlighted empty sector around your ship.','Tap your follower to equip it. Shots passing through this sector gain its effect.','Equipped! Tap Back to return to the main menu.','Rewards are at the top; missions and achievements are in the menu. Start your next battle with your follower.','Check what you drew, then tap Close.'],
 ja:['メニューを開いてください。','格納庫に入りましょう。僚機の入手と装備ができます。','僚機タブを押してください。','ガチャで最初の僚機を手に入れましょう。','戻るボタンで格納庫に戻ります。','僚機スロットのタブを押してください。','ガチャで僚機スロットを手に入れましょう。','戻るボタンで機体の画面に戻ります。','機体の周りで光っている空き枠を押してください。','入手した僚機を押して装備します。弾がこの枠を通ると効果が発動します。','装備完了！戻るボタンでメインメニューへ。','上部に報酬、メニューに任務と実績があります。僚機と一緒に次の戦闘を始めましょう。','結果を確認したら「閉じる」を押してください。'],
 'zh-CN':['打开菜单。','进入机库，在这里招募并装备僚机。','点击僚机标签。','点击抽取，招募第一架僚机。','点击返回，回到机库。','点击僚机槽位标签。','点击抽取，获得一个僚机槽位。','点击返回，回到机体界面。','点击机体周围高亮的空槽。','点击刚抽到的僚机进行装备。子弹经过这个槽位时会获得僚机效果。','装备完成！点击返回主菜单。','顶部可领取奖励，菜单中有任务与成就。带着僚机开始下一场战斗吧。','查看结果后点击关闭。'],
 es:['Abre el menú.','Entra en el hangar para reclutar y equipar una nave aliada.','Pulsa la pestaña de aliados.','Pulsa el botón de sorteo para reclutar a tu primer aliado.','Pulsa Atrás para volver al hangar.','Pulsa la pestaña de ranuras de aliados.','Pulsa el botón de sorteo para obtener una ranura.','Pulsa Atrás para volver a tu nave.','Pulsa el sector vacío resaltado alrededor de tu nave.','Pulsa tu aliado para equiparlo. Los disparos que cruzan este sector ganan su efecto.','¡Equipado! Pulsa Atrás para volver al menú principal.','Las recompensas están arriba; las misiones y los logros, en el menú. Inicia el próximo combate con tu aliado.','Mira el resultado y pulsa Cerrar.'],
 fr:['Ouvrez le menu.','Entrez dans le hangar pour recruter et équiper un allié.','Touchez l’onglet des alliés.','Lancez un tirage pour recruter votre premier allié.','Touchez Retour pour revenir au hangar.','Touchez l’onglet des emplacements.','Lancez un tirage pour obtenir un emplacement.','Touchez Retour pour retrouver votre vaisseau.','Touchez le secteur vide mis en évidence autour du vaisseau.','Touchez votre allié pour l’équiper. Les tirs qui traversent ce secteur bénéficient de son effet.','Allié équipé ! Touchez Retour pour revenir au menu principal.','Les récompenses sont en haut, les missions et succès dans le menu. Lancez le prochain combat avec votre allié.','Regardez le résultat puis touchez Fermer.'],
 de:['Öffne das Menü.','Betritt den Hangar, um einen Begleiter zu rekrutieren und auszurüsten.','Tippe auf den Reiter für Begleiter.','Starte eine Ziehung für deinen ersten Begleiter.','Tippe auf Zurück, um in den Hangar zu gelangen.','Tippe auf den Reiter für Begleiterplätze.','Ziehe einen Begleiterplatz.','Tippe auf Zurück, um zu deinem Schiff zu gelangen.','Tippe auf den markierten freien Sektor um dein Schiff.','Tippe auf deinen Begleiter, um ihn auszurüsten. Schüsse durch diesen Sektor erhalten seinen Effekt.','Ausgerüstet! Tippe auf Zurück, um ins Hauptmenü zu gelangen.','Belohnungen findest du oben, Missionen und Erfolge im Menü. Starte den nächsten Kampf mit deinem Begleiter.','Sieh dir das Ergebnis an und tippe auf Schließen.'],
 pt:['Abra o menu.','Entre no hangar para recrutar e equipar um aliado.','Toque na aba de aliados.','Faça um sorteio para recrutar seu primeiro aliado.','Toque em Voltar para retornar ao hangar.','Toque na aba de espaços de aliados.','Faça um sorteio para obter um espaço.','Toque em Voltar para retornar à nave.','Toque no setor vazio destacado ao redor da nave.','Toque no aliado para equipá-lo. Disparos que passam por esse setor ganham seu efeito.','Equipado! Toque em Voltar para retornar ao menu principal.','As recompensas ficam no topo; missões e conquistas ficam no menu. Inicie a próxima batalha com seu aliado.','Confira o resultado e toque em Fechar.'],
};

const LOBBY_COPY={
 ko:['누적 보상은 화면 위쪽에서 받을 수 있습니다. 먼저 오른쪽 위의 ‘업적’을 열어 보세요.','이번에는 ‘임무’를 열어 일일·주간 임무를 확인해 보세요.','이제 부하와 함께 두 번째 전투를 시작해 보세요.'],
 en:['Collect accumulated rewards at the top. First, open Achievements in the upper right.','Now open Missions to see your daily and weekly tasks.','Start your second battle with your follower.'],
 ja:['画面上部で累積報酬を受け取れます。まず右上の「実績」を開いてください。','次に「任務」を開き、デイリーとウィークリーの任務を確認しましょう。','僚機と一緒に2回目の戦闘を始めましょう。'],
 'zh-CN':['在屏幕上方可领取累积奖励。先打开右上角的“成就”。','接下来打开“任务”，查看每日和每周任务。','现在带着僚机开始第二场战斗。'],
 es:['Recoge las recompensas acumuladas en la parte superior. Abre Logros arriba a la derecha.','Abre Misiones para ver las tareas diarias y semanales.','Inicia tu segundo combate con tu aliado.'],
 fr:['Récupérez les récompenses accumulées en haut. Ouvrez d’abord les Succès, en haut à droite.','Ouvrez ensuite les Missions pour voir les tâches quotidiennes et hebdomadaires.','Lancez votre deuxième combat avec votre allié.'],
 de:['Sammelbelohnungen holst du oben ab. Öffne zuerst oben rechts die Erfolge.','Öffne jetzt die Missionen und sieh dir die täglichen und wöchentlichen Aufgaben an.','Starte mit deinem Begleiter in den zweiten Kampf.'],
 pt:['Resgate as recompensas acumuladas no topo. Primeiro, abra Conquistas no canto superior direito.','Abra Missões para ver as tarefas diárias e semanais.','Inicie sua segunda batalha com seu aliado.'],
};
const SLOT_COPY={
 ko:['방금 뽑은 좌우 대칭형 슬롯을 누르세요.','1번 영역에 장착하세요. 좌우에 부하를 한 기씩 장착할 수 있습니다.','교체를 눌러 좌우 대칭형 슬롯을 장착하세요.'],
 en:['Tap the left–right slot you just drew.','Equip the slot in Zone 1. It can hold a follower on each side.','Confirm the swap to equip the left–right slot.'],
 ja:['引いた左右対称スロットを押してください。','第1エリアに装備してください。左右に1機ずつ配置できます。','交換を確定して左右対称スロットを装備してください。'],
 'zh-CN':['点击刚抽到的左右对称槽位。','装备到 1 号区域，左右各可装备一架僚机。','点击确认替换，装备左右对称槽位。'],
 es:['Pulsa la ranura simétrica que acabas de conseguir.','Equípala en la zona 1. Admite un aliado a cada lado.','Confirma el cambio para equipar la ranura simétrica.'],
 fr:['Touchez l’emplacement symétrique obtenu.','Équipez-le dans la zone 1. Il accueille un allié de chaque côté.','Confirmez le remplacement pour équiper cet emplacement.'],
 de:['Tippe auf den eben gezogenen symmetrischen Platz.','Rüste ihn in Bereich 1 aus. Auf jede Seite passt ein Begleiter.','Bestätige den Wechsel, um den symmetrischen Platz auszurüsten.'],
 pt:['Toque no espaço simétrico que você acabou de obter.','Equipe na área 1. Cada lado comporta um aliado.','Confirme a troca para equipar o espaço simétrico.'],
};

const SLOT_REVEAL_COPY={
 ko:'좌우 대칭형 슬롯입니다. 왼쪽과 오른쪽에 부하를 한 기씩, 총 두 기 장착할 수 있습니다. 화면을 터치해 계속하세요.',
 en:'This slot holds two followers, one on each side. Tap anywhere to continue.',
 ja:'左右に僚機を1機ずつ、合計2機装備できます。画面をタップして続けてください。',
 'zh-CN':'左右各可装备一架僚机，最多两架。轻触屏幕继续。',
 es:'Esta ranura admite dos aliados, uno a cada lado. Toca la pantalla para seguir.',
 fr:'Placez un allié de chaque côté, soit deux au total. Touchez l’écran pour continuer.',
 de:'Hier passt je ein Begleiter auf jede Seite, also zwei insgesamt. Tippe zum Fortfahren.',
 pt:'Este espaço comporta dois aliados, um de cada lado. Toque na tela para continuar.',
};

const FOLLOWER_REVEAL_COPY={
 ko:'방금 뽑은 부하입니다. 부하를 슬롯에 장착하면, 탄이 그 슬롯을 통과할 때 부하의 효과가 적용됩니다. 화면을 터치해 계속하세요.',
 en:'This is the follower you drew. Once equipped, it affects shots that pass through its slot. Tap the screen to continue.',
 ja:'引いた僚機です。スロットに装備すると、弾がその枠を通るときに効果が発動します。画面をタップして続けてください。',
 'zh-CN':'这是刚抽到的僚机。装备后，子弹穿过槽位时会触发僚机效果。轻触屏幕继续。',
 es:'Este es tu nuevo aliado. Al equiparlo, aplica su efecto a los disparos que cruzan su ranura. Toca la pantalla para seguir.',
 fr:'Voici l’allié obtenu. Une fois équipé, il affecte les tirs qui traversent son emplacement. Touchez l’écran pour continuer.',
 de:'Das ist dein neuer Begleiter. Ausgerüstet wirkt er auf Schüsse durch seinen Platz. Tippe auf den Bildschirm, um fortzufahren.',
 pt:'Este é o aliado que você obteve. Equipado, ele afeta os disparos que passam pelo espaço. Toque na tela para continuar.',
};

// Shortcut buttons have an intentionally tall, invisible touch area.
 // Fit the visual halo to the glyph, label and status dot; leave the hit area alone.
function visualTargetRect(target){
 const box=(target.querySelector('[data-daily-guide-bounds]')??target).getBoundingClientRect();
 if(!target.matches('.sr143-shortcuts>button'))return box;
 const rects=[...target.childNodes].flatMap(node=>{
  if(node.nodeType===Node.ELEMENT_NODE)return [node.getBoundingClientRect()];
  if(node.nodeType!==Node.TEXT_NODE||!node.textContent.trim())return [];
  const range=document.createRange();range.selectNodeContents(node);
  return [...range.getClientRects()];
 }).filter(r=>r.width>0&&r.height>0);
 if(!rects.length)return box;
 return {x:Math.min(...rects.map(r=>r.left))-5,y:Math.min(...rects.map(r=>r.top))-3,
  right:Math.max(...rects.map(r=>r.right))+5,bottom:Math.max(...rects.map(r=>r.bottom))+3,
  width:box.width,height:box.height};
}
export default function StarterWalkthrough({locale,action,onResearchControlDone}){
 const [frame,setFrame]=useState(null);
 const controlDoneRef=useRef(onResearchControlDone);
 controlDoneRef.current=onResearchControlDone;
 useAndroidBack(160,()=>{
  if(isDailyDungeonExplanation(action))controlDoneRef.current?.(action);
  return Boolean(action);
 });
 useLayoutEffect(()=>{
  if(!action)return;
  let raf,highlight=null,signature='',explainedReveal=null,readControls=false;
  const resolve=()=>{
   const dialog=[...document.querySelectorAll('dialog[open]')].at(-1);
   const reveal=dialog?.querySelector('[data-draw-reveal]');
   const revealInfo=reveal?.hasAttribute('data-starter-slot-guide')?'slotResultInfo':reveal?.hasAttribute('data-starter-follower-guide')?'followerResultInfo':null;
   const explaining=Boolean(revealInfo&&reveal!==explainedReveal);
   const confirming=dialog?.querySelector('[data-slot-equip-confirm]');
   const stage=action==='slotEquip'?(confirming?'slotConfirm':dialog?'slotFit':'slotPick'):
    action==='researchSkillLab'?(dialog?'researchSkillStart':document.querySelector('[data-skill-guide-finish]')?'researchSkillFinish':document.querySelector('[data-lab-tree="skills"]')?'researchSkillPick':'researchSkillTab'):action;
   const selector=explaining?'[data-draw-result-index="0"]':reveal?'[data-starter-draw-close]':({slotPick:'[data-starter-slot-choice]',slotFit:'[data-slot-equip="1"]',slotConfirm:'[data-slot-equip-confirm]'}[stage]??STEPS[stage]);
   const find=selector=>(dialog??document).querySelector(selector);
   const target=(selector??'').split('||').filter(Boolean).map(find).find(Boolean);
   return {target,host:dialog??document.body,step:explaining?revealInfo:reveal?'result':stage,explaining,reveal};
  };
  const tick=()=>{
   const {target,host,step}=resolve();
   if(target!==highlight){
    highlight?.removeAttribute('data-starter-focus');highlight=target;
    if(target){target.setAttribute('data-starter-focus','');if(target instanceof HTMLElement)target.focus({preventScroll:true});}
   }
   const shape=lobbyTutorialShape(target);
   const r=shape?.rect??(target&&visualTargetRect(target));
   if(r?.width&&r.height){
    const x=Math.max(4,r.x),y=Math.max(4,r.y),right=Math.min(innerWidth-4,r.right),bottom=Math.min(innerHeight-4,r.bottom);
    const shortcutBottom=target.matches('.sr143-shortcuts>button')?target.closest('nav').getBoundingClientRect().bottom:0;
    const rect=step==='lobbyBack'?[r.x,r.y,r.width,r.height]:[x,y,right-x,bottom-y].map(Math.round);
    const s=step+':'+rect.join(',')+':'+Math.round(shortcutBottom)+':'+(shape?.transform??'');
    if(s!==signature){signature=s;setFrame({host,step,rect,shortcutBottom,shape});}
   }else if(signature){signature='';setFrame(null);}
   raf=requestAnimationFrame(tick);
  };
  const block=e=>{e.preventDefault();e.stopImmediatePropagation();};
  const allowed=e=>{const {target}=resolve();return target&&!target.matches(':disabled')&&e.composedPath().includes(target);};
  const capture=e=>{
   const {explaining,reveal,target,step}=resolve();
   if((step==='researchControlsInfo'||isDailyDungeonExplanation(step))){
    if(e.type==='click'&&target&&!readControls){readControls=true;controlDoneRef.current?.(step);}
    if(e.type==='click'||e.type==='contextmenu')block(e);
    return;
   }
   if(explaining){if(e.type==='click'){explainedReveal=reveal;block(e);}else if(e.type==='contextmenu')block(e);return;}
   if(!allowed(e))block(e);
  };
  const confirmExplanation=e=>{const {explaining,reveal}=resolve();if(explaining&&['Enter',' '].includes(e.key)){explainedReveal=reveal;block(e);return true;}return false;};
  const keyboard=e=>{
   if((action==='researchControlsInfo'||isDailyDungeonExplanation(action))&&['Enter',' '].includes(e.key)&&resolve().target){
    if(!readControls){readControls=true;controlDoneRef.current?.(action);}
    block(e);return;
   }
   if(confirmExplanation(e))return;
   if(['Tab','Escape','BrowserBack'].includes(e.key)){block(e);return;}
   if(['Enter',' ','Backspace'].includes(e.key)&&!allowed(e))block(e);
  };
  const types=['click','pointerdown','pointerup','touchstart','touchend','contextmenu'];
  const listenerOptions={capture:true,passive:false};
  for(const event of types)window.addEventListener(event,capture,listenerOptions);
  window.addEventListener('keydown',keyboard,true);
  tick();
  return ()=>{cancelAnimationFrame(raf);highlight?.removeAttribute('data-starter-focus');for(const event of types)window.removeEventListener(event,capture,true);window.removeEventListener('keydown',keyboard,true);};
 },[action]);
 if(!action||!frame||(isDailyDungeonExplanation(action)&&frame.step!==action))return null;
 const {host,step,rect:[x,y,w,h],shortcutBottom,shape}=frame;
 const slotCopyIndex=['slotPick','slotFit','slotConfirm'].indexOf(step);
 const lobbyCopyIndex=['achievements','mission','start'].indexOf(step);
 const copy=dailyDungeonGuideCopy(locale,step)??firstSkillGuideCopy(locale,step)??(step==='researchSpeed'?startingSpeedCopy(locale)[1]:researchControlsGuideCopy(locale,step))??(step==='followerResultInfo'?(FOLLOWER_REVEAL_COPY[locale]??FOLLOWER_REVEAL_COPY.en):step==='slotResultInfo'?(SLOT_REVEAL_COPY[locale]??SLOT_REVEAL_COPY.en):lobbyCopyIndex>=0?(LOBBY_COPY[locale]??LOBBY_COPY.en)[lobbyCopyIndex]:slotCopyIndex>=0?(SLOT_COPY[locale]??SLOT_COPY.en)[slotCopyIndex]:step==='researchBack'||step==='researchBattle'?freeResearchCopy(locale)[step==='researchBack'?2:3]:step==='researchMenu'||step==='researchOpen'?researchLobbyGuideCopy(locale,step):(COPY[locale]??COPY.en)[step==='result'?12:Object.keys(STEPS).filter(id=>!id.startsWith('research')&&!id.startsWith('dailyDungeon')).indexOf(step)]);
 const above=y>=innerHeight*.49;
 const pad=9;
 const {left,top,right,bottom}=step==='lobbyBack'?centeredTutorialBounds([x,y,w,h],innerWidth,innerHeight,pad):{
  left:Math.max(3,x-pad),top:Math.max(3,y-pad),
  right:Math.min(innerWidth-3,x+w+pad),bottom:Math.min(innerHeight-3,y+h+pad),
 };
 return createPortal(<div className="sr157-walkthrough" data-starter-step={step}>
  {!isDailyDungeonExplanation(step)&&(shape?<LobbyTutorialSpotlight shape={shape}/>:<div aria-hidden="true" className="sr157-spotlight" style={{left,top,width:right-left,height:bottom-top}}/>)}
  {isDailyDungeonExplanation(step)?<div className="sr157-coach-wrap" role="status">
    <div className="sr157-coach" key={step}>{copy}</div>
    <div className="sr157-close-hint">{step==='dailyDungeonTicket'?dailyDungeonNextHint(locale):dailyDungeonCloseHint(locale)}</div>
  </div>:<div role="status" className="sr157-coach" style={above?{bottom:innerHeight-top+12}:{top:Math.max(bottom,shortcutBottom)+12}}>{copy}</div>}
 </div>,host);
}
