import useSwipeTabsV108 from '../../useSwipeTabsV108.js';
import LobbyReturnButton from '../../LobbyReturnButton.jsx';
import {backdropDismiss} from '../../backdropDismissV101.js';
import React,{useEffect,useId,useRef,useState} from 'react';
import {followerText} from '../../FollowerStringsV54.js';
import FollowerCombinations from '../../FollowerCombinationsV67.jsx';
import FollowerSlotCodex from '../../FollowerSlotCodexV111.jsx';
import {localizeTree} from '../../i18n.jsx';
import {DUNGEONS,DUNGEON_MAX_LEVEL,DUNGEON_DAILY_LIMIT,GACHA_COST,EQUIPMENT_DRAW_CURRENT_FLOOR_MS,dungeonInfo,dungeonId} from './core/growthV31.js';
import {combatDungeonMission} from './core/dungeonCombatV64.js';
import {dungeonCombatText} from '../../dungeonCombatCopyV64.js';
import FollowerMedalPreview from '../../FollowerMedalPreview.jsx';
import {guideFollowerCodex} from './core/guideFollowerCodexV60.js';
import './GameGuideV60.css';
import GuideEnemyList,{guideEnemyTitle} from './GuideEnemyList.jsx';

const tabs=[['start','가이드','Guide'],['collection','부하 도감','Followers'],['slots','부하 슬롯 도감','Slot codex']];
const topics=[
 ['battle','전투','Battle'],['enemies','일반 적','Regular enemies'],['dungeons','일일 던전','Daily dungeons'],['gear','장비','Equipment'],['lab','연구소','Research'],['fleet','부하','Followers'],
];
const bilingual=(locale,ko,en)=>locale==='ko'?ko:en;
export default function GameGuide({onClose,locale='ko',growth,initialTab='start',onTogglePlay,playing,inGame}){
 const topicLabel=(id,ko,en)=>id==='enemies'?guideEnemyTitle(locale):bilingual(locale,ko,en);
 const [tab,setTab]=useState(tabs.some(([id])=>id===initialTab)?initialTab:'start');
 const guideId=useId(),topicRefs=useRef({}),modal=useRef(null),tabElements=useRef({}),scrollArea=useRef(null),combinations=useRef(null),closeRef=useRef(onClose);
 closeRef.current=onClose;
 useEffect(()=>{
  const previous=document.activeElement;
  modal.current?.focus();
  const keepFocus=e=>{
   if(e.defaultPrevented||modal.current?.querySelector('dialog[open]'))return;
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeRef.current?.();return;}
   if(e.key!=='Tab')return;
   const focusable=[...(modal.current?.querySelectorAll('button:not([disabled]):not([tabindex="-1"]),[tabindex="0"]')||[])];
   const first=focusable[0],last=focusable.at(-1),active=document.activeElement;
   if(!first)return;
   if(!focusable.includes(active)||(e.shiftKey?active===first:active===last)){
    e.preventDefault();(e.shiftKey?last:first).focus();
   }
  };
  document.addEventListener('keydown',keepFocus,true);
  return ()=>{document.removeEventListener('keydown',keepFocus,true);if(previous?.isConnected)previous.focus();};
 },[]);
 useEffect(()=>{if(scrollArea.current)scrollArea.current.scrollTop=0;},[tab]);
 const codex=guideFollowerCodex(growth);
 const swipe=useSwipeTabsV108(direction=>setTab(current=>{
  const index=tabs.findIndex(([id])=>id===current);
  return tabs[(index+direction+tabs.length)%tabs.length][0];
 }),true,{insideModal:true});
 const selectWithKey=(event,index)=>{
  const key=event.key;
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(key))return;
  event.preventDefault();event.stopPropagation();
  const next=tabs[key==='Home'?0:key==='End'?tabs.length-1:(index+(key==='ArrowLeft'?tabs.length-1:1))%tabs.length][0];
  setTab(next);tabElements.current[next]?.focus();
 };
 return localizeTree(<div className="v20-overlay" {...backdropDismiss(onClose)}>
  <div className="v20-modal sr60-guide" ref={modal} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={guideId+'-title'} {...swipe}>
   <h2 id={guideId+'-title'}>슈퍼 러시 가이드</h2>
   <div className="sr60-guide-tabs" role="tablist" aria-label="가이드">
    {tabs.map(([key,ko,en],index)=><button key={key} ref={node=>{tabElements.current[key]=node;}} id={guideId+'-'+key} type="button" role="tab" aria-selected={tab===key} tabIndex={tab===key?0:-1} aria-controls={guideId+'-page'} onKeyDown={e=>selectWithKey(e,index)} onClick={()=>setTab(key)}>{bilingual(locale,ko,en)}</button>)}
   </div>
   <div className="sr60-guide-scroll" id={guideId+'-page'} role="tabpanel" aria-labelledby={guideId+'-'+tab} ref={scrollArea} tabIndex={0}>
   {tab==='slots'?<FollowerSlotCodex growth={growth} locale={locale} detailBackPriority={110}/>:tab==='collection'?<>
    <button type="button" className="sr86-guide-codex-link sr144-combination-jump" onClick={()=>{combinations.current?.focus({preventScroll:true});combinations.current?.scrollIntoView({block:'start'});}}>{bilingual(locale,'공격 조합 보기','See attack combinations')}</button>
    <ul className="sr60-guide-codex">{codex.map(item=>{
     return <li key={item.id} data-follower-type={item.id}>
      <FollowerMedalPreview type={item.id}/>
      <div><strong>{item.name}</strong><small>{item.role}</small></div>
     </li>;
    })}</ul>
    <div className="sr144-guide-combinations" tabIndex={-1} ref={combinations}>
      <FollowerCombinations locale={locale}/>
    </div>
   </>:<>
    <div className="sr86-guide-lead">
     <strong>{bilingual(locale,'첫 출격, 이렇게 시작하십시오','Your first launch')}</strong>
     <span>{bilingual(locale,'스테이지 선택 → 전투 강화 → 보스 처치 → 일일 던전에서 성장 재료 확보','Pick a stage → Upgrade in battle → Defeat bosses → Earn growth materials in daily dungeons')}</span>
    </div>
    <nav className="sr86-guide-jumps" aria-label={bilingual(locale,'가이드 바로가기','Guide shortcuts')}>
     {topics.map(([id,ko,en])=><button type="button" key={id} onClick={()=>{topicRefs.current[id]?.focus({preventScroll:true});topicRefs.current[id]?.scrollIntoView({block:'start'});}}>{topicLabel(id,ko,en)}</button>)}
    </nav>
    {topics.map(([id,ko,en])=><section key={id} className="sr86-guide-topic" ref={node=>{topicRefs.current[id]=node;}} tabIndex={-1} aria-label={topicLabel(id,ko,en)}>
     <h3>{topicLabel(id,ko,en)}</h3>
     {id==='enemies'&&<GuideEnemyList locale={locale}/>}
     {id==='battle'&&<><p>{bilingual(locale,'전투에서 얻은 골드로 본체를 강화하고 보스 7마리를 처치하십시오. 전투 강화는 판마다 초기화되고, 장비·연구·부하는 남습니다.','Spend battle gold on upgrades and defeat seven bosses. Battle upgrades reset each run; gear, research and followers carry over.')}</p>
      <p>{bilingual(locale,'보스 우선은 조준 대상을 바꾸고, 보스 자동 소환은 등장 시점을 앞당깁니다. 맞춤 강화는 지정한 항목과 목표 레벨을 따르고, 자동 강화는 전투 상황에 맞춰 강화합니다.','Boss Priority changes targeting; Auto Summon brings bosses in earlier. Set upgrade order and target levels in Auto Upgrade settings.')}</p><p>{bilingual(locale,'보라색 보스가 등장하고 60초가 지나면 위협이 상승합니다. 모든 적의 공격력이 10% 오르고, 이후 전투 시간 30초마다 10%p씩 더 오릅니다. 붉은 테두리는 위협 표시로, 보호막이 아닙니다. 가운데 숫자는 남은 체력입니다.','Threat starts 60 battle seconds after the purple boss appears. Every enemy gains +10% attack, then another 10 percentage points every 30 seconds. Red outlines signal threat, not shields. The number in the center is remaining HP.')}</p></>}
     {id==='dungeons'&&<><p>{bilingual(locale,`${DUNGEONS.filter(d=>!d.retired).length}종 · 각 ${DUNGEON_MAX_LEVEL}단계 · 매일 보상 ${DUNGEON_DAILY_LIMIT}회씩. 실패는 횟수를 쓰지 않고, 소탕은 클리어한 단계에서만 가능합니다. 한국 시간 자정에 초기화됩니다.`,`${DUNGEONS.filter(d=>!d.retired).length} dungeons with ${DUNGEON_MAX_LEVEL} tiers and ${DUNGEON_DAILY_LIMIT} reward claims each day. Failure does not use a claim. Sweep previously cleared tiers. Resets at midnight KST.`)}</p>
      <p>{bilingual(locale,'난이도 기준은 단계 × 10 + 1입니다. 예를 들어 던전 10단계는 일반 101스테이지 기준이며, 던전 목표는 30초 이내에 끝납니다.','Dungeon tier × 10 + 1 sets its campaign reference. Tier 10 uses Stage 101. Missions resolve within 30 seconds.')}</p>
      <ul className="sr86-guide-rewards">{DUNGEONS.map((d,index)=>{
       if(d.retired)return null;
       const mission=combatDungeonMission(dungeonInfo(dungeonId(1,index)));
       const objective=mission.mode==='kills'?bilingual(locale,'일반 적 목표 수 처치','Defeat the target number of regular enemies'):dungeonCombatText(mission.mode,locale,{goal:mission.goal});
       return <li key={d.legacyKind}><strong>{d.name}</strong><span>{d.reward}</span><small>{objective}</small></li>;
      })}</ul></>}
     {id==='gear'&&<><p>{bilingual(locale,`장비 1개에 열쇠 조각 ${GACHA_COST}개가 필요합니다. 기본 뽑기 간격은 3초이며, 연구로 ${EQUIPMENT_DRAW_CURRENT_FLOOR_MS/1000}초까지 줄일 수 있습니다.`,`One item costs ${GACHA_COST} equipment key fragments. Draws take 3 seconds by default, or as little as ${EQUIPMENT_DRAW_CURRENT_FLOOR_MS/1000} seconds with research.`)}</p>
      <p>{bilingual(locale,'기체 정비도에서 장착 부품 8곳의 효과를 보고, 회수 트레이에서 뽑힌 장비를 눌러 현재와 교체 후를 비교하십시오.','The ship refit shows effects in all eight slots. Tap gear in the recovery tray to compare current and replacement effects.')}</p>
      <p>{bilingual(locale,'개별 장비는 승급하지 않습니다. 누적 뽑기 조건을 채워 뽑기를 승급하면 보유·장착 장비가 사라지고, 이후 뽑는 장비부터 새 승급 단계가 적용됩니다.','Individual items cannot be promoted. Promoting the draw rank clears equipped and stored equipment; subsequent draws use the new rank.')}</p></>}
     {id==='lab'&&<p>{bilingual(locale,'공격·생존·골드·배속 연구로 전투를 개선하고, 장비 연구로 뽑기를 개선할 수 있습니다. 한 번에 한 항목을 연구하며, 같은 항목의 다음 레벨이나 다른 연구를 하나 예약할 수 있습니다. 앱을 닫아도 연구 시간은 흐릅니다.','Combat research improves offense, survival, gold or speed. Equipment research improves draws. Run one project and queue one project of your choice. Research progresses when the app is closed.')}</p>}
     {id==='fleet'&&<><p>{bilingual(locale,`일일 던전에서 부하 호출 칩과 부하 슬롯 조각을 얻습니다. 호출 칩 ${GACHA_COST}개로 기본 부하 1기를 뽑습니다. 같은 영역에는 같은 부하 유형을 두 번 넣을 수 없지만, 서로 다른 영역에는 같은 유형을 배치할 수 있습니다.`,`Daily dungeons award follower chips and slot fragments. Spend ${GACHA_COST} chips for one basic follower. Follower types cannot repeat within one area, but can repeat across areas.`)}</p>
      <p>{followerText('promotionGuide',locale)}</p>
      <button type="button" className="sr86-guide-codex-link" onClick={()=>{setTab('collection');tabElements.current.collection?.focus();}}>{bilingual(locale,'부하 도감 열기','Open follower codex')}</button></>}
    </section>)}
   </>}
   </div>
   <div className="sr60-guide-actions sr106-lobby-return-row sr126-dialog-back">
    <LobbyReturnButton locale={locale} onClick={onClose} label="닫기"/>
    {inGame&&<button type="button" onClick={onTogglePlay}>{playing?'전투 일시정지':'전투 재개'}</button>}
   </div>
  </div>
 </div>,locale);
}
