import {arenaCombatScene,useArenaReplayMusic} from './useArenaReplayMusic.js';
import {PRESET_FIELD,presetRows,presetCampaign,selectedPreset,choosePreset,advanceArenaGuide,acknowledgeArenaIntro,arenaIntroPage,needsPveIntro,acknowledgePveIntro,showArenaModes} from './arenaPresetsV203.js';
import ArenaGuideV204 from './ArenaGuideV204.jsx';
import ArenaPveV203 from './ArenaPveV203.jsx';
import './ArenaPresetsV203.css';
import {localizeTree} from './i18n.jsx';
import {displayAmount} from "./walletAmountsV58.js";
import React,{memo,useEffect,useLayoutEffect,useMemo,useState,useRef} from 'react';
import {cloud} from './account.js';
import {isNativeAndroid} from './androidLifecycle.js';
import useAndroidBack from './useAndroidBack.js';
import {ARENA_ORBIT_TURNS,ARENA_SECONDS,arenaPositions,simulateArena} from './arenaSimulationV72.js';
import ShipPreview from './ShipPreviewV34.jsx';
import {layoutArcs,layoutSlotAt} from './games/star-breaker/core/slotLayouts.js';
import {followerText} from './FollowerStringsV54.js';
import {abilityValues,formationFollower,FOLLOWER_BY_ID,followerRank,normalizeGrowth} from './games/star-breaker/core/growthV31.js';
import {ARENA_REPLAY_IMPACT_TAIL,buildArenaReplayFx,sampleArenaReplayFx} from './arenaReplayFxV85.js';
import './ArenaV72.css';
import './ArenaOrbitalV205.css';
import LobbyReturnButton from './LobbyReturnButton.jsx';
import ArenaShield from './ArenaShieldV113.jsx';
import {followerVisualInk} from './games/star-breaker/core/followerGlyphs.js';
import {getWeaponConfig} from './games/star-breaker/weapons/configs/weaponConfig.js';

const origin=isNativeAndroid?'https://minigameplaform.vercel.app':'';
const errorCopy={UNAVAILABLE:'온라인 랭킹은 아직 서버 연결이 준비되지 않았습니다. 연습 대결은 바로 할 수 있습니다.',LOGIN_REQUIRED:'온라인 순위는 게임 계정으로 로그인한 뒤 이용할 수 있습니다.',NO_OPPONENT:'현재 대결 가능한 상대가 없습니다.',RATE_LIMIT:'잠시 후 다시 도전해 주세요.',PROFILE_REQUIRED:'공개 닉네임을 등록해 주세요.',DAILY_LIMIT:'오늘의 PvP 도전 5회를 모두 사용했습니다.',MATCH_STALE:'배치나 시즌이 바뀌었습니다. 다시 도전해 주세요.'};
async function call(action,{params={},body,signal}={}){
 const token=cloud?(await cloud.auth.getSession()).data?.session?.access_token:null;
 const query=new URLSearchParams({action,...params});
 const resp=await fetch(`${origin}/api/arena?${query}`,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{}),signal}).catch(error=>{if(error.name==='AbortError')throw error;throw new Error(errorCopy.UNAVAILABLE);});
 const data=await resp.json().catch(()=>null);
 if(!resp.ok||!data){const err=new Error(errorCopy[data?.code]|| (resp.status===401?errorCopy.LOGIN_REQUIRED:[404,503].includes(resp.status)?errorCopy.UNAVAILABLE:'랭킹에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.'));err.code=data?.code||([404,503].includes(resp.status)?'UNAVAILABLE':'');throw err;}
 return data;
}
const point=n=>20+20*n;
const fmt=(n,locale='ko')=>Number(n||0).toLocaleString(locale);
const neutralOpponent={
 campaign:{growth:{followers:[],equipped:[],formation:[],ringLayouts:[]},permanent:{damage:0,attackSpeed:0,maxHp:0,regen:0}},
};
const limit=ARENA_SECONDS;
const neutralCampaign=neutralOpponent.campaign;
// Geometry belongs to the replay, not to the battle engine. The same-size canvases
// use the actual game’s ship and mounted modules; only their center translates.
const ReplayShip=memo(function ReplayShip({campaign}){
 return <div className="sr74-arena-ship-art">
  <ShipPreview campaign={campaign||neutralCampaign} formation battleFormation/>
 </div>;
});

function practiceTimeline(match){
 const loadouts=Object.fromEntries(['first','second'].map(side=>{
  const growth=normalizeGrowth(match.replayCampaigns?.[side]?.growth);
  return [side,growth];
 }));
 return buildArenaReplayFx(match.result.frames,{
  orbitPeriod:ARENA_SECONDS/ARENA_ORBIT_TURNS,
  resolveLaneCount:shot=>{
   const growth=loadouts[shot.side],angle=Math.atan2(-shot.from.y,-shot.from.x);
   const mods=[0,1].map(ring=>formationFollower(growth,growth.formation[layoutSlotAt(growth.ringLayouts,angle,ring,growth.ringRotationSteps)]));
   let count=1;
   for(const u of mods){
    const type=FOLLOWER_BY_ID[u?.type];
    if(type && shot.modules?.includes(type.id) && [type.id,type.a,type.b].includes('red')) count=Math.max(count,abilityValues(u).count);
   }
   return count;
  },
 });
}

const arenaCoreBulletInk=getWeaponConfig('laser').color;
function ReplayEffects({missiles,flashes,locale}){
 return <g className="sr85-practice-fx" aria-hidden="true">
  {missiles.map(({key,side,angle,x,y,visualId})=><g key={key} className="sr85-practice-bullet" data-team={side}
    style={{'--arena-bullet-ink':visualId?followerVisualInk(visualId):arenaCoreBulletInk}}
    transform={`translate(${point(x)} ${point(y)}) rotate(${angle*180/Math.PI})`}>
   {visualId&&<><line className="sr85-bullet-tail" x1="-.9" x2="0"/><line className="sr85-bullet-tail-core" x1="-.45" x2="0"/></>}
   <circle className="sr85-bullet-body" r=".34"/>
  </g>)}
  {flashes.map(({id,side,pos,damage,t})=><g key={id} className="sr85-practice-impact" data-team={side}
    opacity={1-t} transform={`translate(${point(pos.x)} ${point(pos.y)})`}>
   <circle className="sr85-impact-pulse" r={1.4+t*3.55}/>
   {t<.55&&<path className="sr85-impact-spark" d="M-2.6 0H2.6M0-2.6V2.6M-1.25-1.25l2.5 2.5M1.25-1.25l-2.5 2.5"/>}
   <text className="sr85-impact-damage" x="2.6" y={-2.1-t*2.05}>−{displayAmount(damage,locale)}</text>
  </g>)}
 </g>;
}

function Replay({match,onClose,locale,tutorial=false,audio}){
 const result=match.result,frames=result.frames;
 const [location,setLocation]=useState(0),[finished,setFinished]=useState(false),[motion,setMotion]=useState(0);
 const [explained,setExplained]=useState(!tutorial);
 useArenaReplayMusic(explained&&!finished,audio);
 const skipped=useRef(false);
 const skipReplay=()=>{
  skipped.current=true;
  setLocation(Math.max(0,(frames?.length??1)-1));
  setMotion((result.elapsed??limit)+ARENA_REPLAY_IMPACT_TAIL);
  setFinished(true);
 };
 const timeline=useMemo(()=>practiceTimeline(match),[match]);
 useEffect(()=>{
  if(!explained||skipped.current)return;
  if(!frames?.length){setFinished(true);return;}
  let id,start=null,isDone=false,index=0,paintAt=-1,settled=false;
  const play=at=>{
   if(skipped.current)return;
   if(start===null)start=at;
   const time=(at-start)/1000;
   const end=result.elapsed??limit;
   while(index+1<frames.length && frames[index+1].time<=time)index++;
   setLocation(index);
   if(time-paintAt>=1/45||time>=end){
    setMotion(Math.min(time,end+ARENA_REPLAY_IMPACT_TAIL));paintAt=time;
   }
   if(time>=end&&!settled){setLocation(frames.length-1);setFinished(true);settled=true;}
   if(time>=end+ARENA_REPLAY_IMPACT_TAIL){isDone=true;return;}
   id=requestAnimationFrame(play);
  };
  id=requestAnimationFrame(play);
  return()=>{if(!isDone)cancelAnimationFrame(id);};
 },[frames,result.elapsed,match.practice,explained]);
 const f=frames?.[location];
 const first=f?.first??result.first,second=f?.second??result.second;
 const hp=p=>Math.max(0,Math.min(100,100*(p?.hp??0)/Math.max(1,p?.maxHp??1)));
 const positions=arenaPositions(Math.min(motion,result.elapsed??limit));
 const effects=timeline?sampleArenaReplayFx(timeline,motion):null;
 const state=result.winner==='first'?'승리':result.winner==='second'?'패배':'무승부';
 useAndroidBack(115,()=>{if(!finished)return false;onClose();return true;});
 return localizeTree(<section className="sr72-arena-play" data-replay-playing={!finished} aria-label="대결">
  <header className="sr72-arena-score">
   <div data-team="first"><strong>내 기체</strong><meter min="0" max="100" value={hp(first)} aria-label="내 남은 체력"/><small>{hp(first).toFixed(1)}%</small></div>
   <b aria-label="남은 시간">{Math.max(0,limit-(f?.time??0)).toFixed(1)}<span>초</span></b>
   <div data-team="second"><strong>{match.opponent?.nickname||'연습 기체'}</strong><meter min="0" max="100" value={hp(second)} aria-label="상대 남은 체력"/><small>{hp(second).toFixed(1)}%</small></div>
  </header>
  {!finished&&<div className="sr204-replay-tools"><button type="button" onClick={skipReplay} disabled={!explained}>건너뛰기</button></div>}
  <div className="sr74-arena-field">
   <svg viewBox="-14 -14 68 68" className="sr72-orbit" role="img" aria-label="고정된 슬롯 방향으로 서로 공전하는 두 기체">
    <circle cx="20" cy="20" r="20" className="sr72-orbit-track"/>
    <circle cx="20" cy="20" r="9" className="sr74-orbit-inner"/>
    <path d="M15 20h10m-5-5v10" className="sr72-orbit-center"/>
    {[['first',positions.first],['second',positions.second]].map(([side,p])=><g key={side} data-team={side} className="sr74-replay-ship" style={{transform:`translate(${point(p?.x??0)}px,${point(p?.y??(side==='first'?1:-1))}px)`}}>
     <circle r="10.1" className="sr74-ship-outline"/>
     <foreignObject x="-11.5" y="-11.5" width="23" height="23">
      <ReplayShip campaign={match.replayCampaigns?.[side]}/>
     </foreignObject>
    </g>)}
    {effects&&<ReplayEffects flashes={effects.flashes} missiles={finished?[]:effects.missiles} locale={locale}/>}
   </svg>
  </div>
  {finished?<div className="sr205-match-result-layer" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();onClose();}}}>
    <div className="sr72-arena-outcome sr205-match-result" role="dialog" aria-modal="true" aria-labelledby="sr205-result-title" data-winner={result.winner}>
     <strong id="sr205-result-title">{state}</strong>
     <span>{match.practice?'연습 결과 · 랭킹에 반영되지 않습니다.':<><ArenaShield league={match.league} rating={match.rating?.rating??match.rating}/> · 아레나 점수 {fmt(match.rating?.rating??match.rating,locale)}</>}</span>
     <button type="button" onClick={onClose} data-arena-result data-arena-primary autoFocus>나가기</button>
    </div>
   </div>:<small className="sr72-arena-hint">기체는 마주 보며 공전하고 슬롯 방향은 고정됩니다.</small>}
  {tutorial&&!explained&&<ArenaGuideV204 locale={locale} message={"PvP 전투는 자동으로 진행됩니다. 건너뛰기를 누르면 전투 결과를 바로 볼 수 있습니다.\n전투 강화 레벨은 0으로 고정됩니다."} onDismiss={()=>setExplained(true)} final/>}
  {tutorial&&explained&&finished&&<ArenaGuideV204 locale={locale} target="[data-arena-result]" message="나가기를 누르면 PvE 안내로 넘어갑니다."/>}
 </section>,locale);
}

function Formation({campaign,label,locale}){
 const p=normalizeGrowth(campaign?.growth);
 return <section className="sr72-arena-formation"><h3>{label}</h3><ShipPreview campaign={campaign||{}} formation/><div>{[0,1].map(ring=>{
  const items=layoutArcs(p.ringLayouts,ring,p.ringRotationSteps);
  return <div key={ring} className="sr72-arena-formation-group"><b>{ring?'2번 바깥쪽':'1번 안쪽'}</b>{items.length?items.map(s=>{
   const idx=s.slot; const id=p.formation?.[idx];
   const u=p.followers.find(x=>x.id===id);const info=FOLLOWER_BY_ID[u?.type];
   return <details key={idx}><summary style={info?{color:info.hex}:undefined}>{info?.name||'비어 있음'}</summary>{info?<small>{followerText('promotionRank',locale,{rank:followerRank(u.stars)})} · {info.role||info.desc||info.name}</small>:<small>장착할 수 있는 빈 슬롯입니다.</small>}</details>;
  }):<small>{ring?'잠김 또는 슬롯 없음':'슬롯 없음'}</small>}</div>;
 })}</div></section>;
}

export default function ArenaV72({session,campaign,locale,onClose,onSignIn,flushProfile,initialTab,practiceOnly=false,onCampaignChange,battleSettings,profile,onCombatScene}){
 const board=initialTab==='stage'?'stage':'arena';
 const [data,setData]=useState(null),[note,setNote]=useState(''),[busy,setBusy]=useState(false),[form,setForm]=useState(''),[publicProfile,setPublicProfile]=useState(null),[compare,setCompare]=useState(false),[match,setMatch]=useState(null),[version,setVersion]=useState(0);
 const request=useRef(false);
 const [presetOpen,setPresetOpen]=useState(false);
 const presetToggle=useRef(null);
 const [mode,setMode]=useState(()=>[3,4,5].includes(campaign?.[PRESET_FIELD]?.tutorial)?'pve':'pvp'),[pveBattle,setPveBattle]=useState(false),[pvePractice,setPvePractice]=useState(false),[pveRound,setPveRound]=useState(null),[pveStatus,setPveStatus]=useState('');
 const combatScene=arenaCombatScene({pveBattle,match});
 useLayoutEffect(()=>{onCombatScene?.(combatScene);return ()=>onCombatScene?.(null);},[combatScene,onCombatScene]);
 const rows=presetRows(campaign),guide=board==='arena'?(campaign?.[PRESET_FIELD]?.tutorial??99):99;
 const introPage=arenaIntroPage(campaign);
 const presetId=selectedPreset(campaign,'pvp');
 const onlineBoard=board==='stage'?'stage':mode==='pve'?'pve':'arena';
 const rankedReady=guide>=6&&!practiceOnly;
 const pvpCampaign=presetCampaign(campaign,selectedPreset(campaign,'pvp'));
 const pveCampaign=presetCampaign(campaign,selectedPreset(campaign,'pve'));
 const guideNext=step=>onCampaignChange?.(advanceArenaGuide(campaign,step));
 const pveIntro=needsPveIntro(campaign);
 const presetStep=guide===1?1:guide===3&&!pveIntro?2:null;
 const presetConfirmed=presetStep!==null&&selectedPreset(campaign,mode)===presetStep;
 const pickPreset=id=>{
  if(presetStep!==null&&id!==presetStep)return;
  const next=choosePreset(campaign,mode,id);
  setPresetOpen(false);
  onCampaignChange?.(presetStep===id?advanceArenaGuide(next,guide):next);
  if(presetStep===null)presetToggle.current?.focus();
 };
 const changeMode=next=>{setPresetOpen(false);setMode(next);};
 const activePreset=rows.find(row=>row.id===selectedPreset(campaign,mode));
 const presetSelector=<div className="sr205-preset" onKeyDown={e=>{
  if(e.key==='Escape'&&presetOpen){e.stopPropagation();setPresetOpen(false);presetToggle.current?.focus();}
 }}>
  <div className="sr203-preset-choice">
   <span>적용 프리셋</span>
   <button type="button" ref={presetToggle} className="sr205-preset-toggle" data-arena-preset
    aria-expanded={presetOpen} aria-controls="arena-preset-choices" disabled={guide<6&&presetStep===null}
    title={activePreset?.name} onClick={()=>setPresetOpen(open=>!open)}><span className="sr205-preset-name">{activePreset?.name??'프리셋'}</span><span aria-hidden="true" className="sr205-preset-chevron">⌄</span></button>
  </div>
  {presetOpen&&<div id="arena-preset-choices" className="sr205-preset-options" role="group" aria-label="적용 프리셋">
   {rows.map(row=><button type="button" key={row.id} aria-pressed={row.id===activePreset?.id}
    data-arena-preset-target={row.id===presetStep||undefined} disabled={presetStep!==null&&row.id!==presetStep}
    title={row.name} onClick={()=>pickPreset(row.id)}><span className="sr205-preset-name">{row.name}</span>{row.id===activePreset?.id&&<span aria-hidden="true">✓</span>}</button>)}
  </div>}
 </div>;
 const finishPvp=()=>{setMatch(null);setVersion(v=>v+1);if(guide===2){guideNext(2);setMode('pve');}};
 const closeIntro=()=>{if(introPage==='arena')onCampaignChange?.(showArenaModes(campaign));else if(introPage==='modes')onCampaignChange?.(acknowledgeArenaIntro(campaign));else {setMode('pvp');guideNext(0);}};
 const finishPve=(result,abandon=false)=>{
  setPveBattle(false);
  if(result&&guide===4)guideNext(4);
  if(abandon&&!pvePractice&&pveRound?.runId){
   call('pveAbandon',{body:{runId:pveRound.runId}})
    .then(()=>setVersion(v=>v+1)).catch(e=>setNote(e.message));
  }
 };

 useAndroidBack(110,()=>{
  if(presetOpen){setPresetOpen(false);presetToggle.current?.focus();return true;}
  if(pveBattle)return false;
  if(match){setMatch(null);setVersion(v=>v+1);return true;}
  if(publicProfile){setPublicProfile(null);setCompare(false);return true;}
  if(!busy)onClose();
  return true;
 });
 useEffect(()=>{
  if(practiceOnly){setData(null);setNote('베타 저장은 연습 대결만 가능합니다. 온라인 랭킹에는 반영되지 않습니다.');return;}
  const controller=new AbortController();
  setData(null);setNote('');
  call('leaderboard',{params:{board:onlineBoard},signal:controller.signal}).then(d=>{if(!controller.signal.aborted)setData(d);}).catch(e=>{if(!controller.signal.aborted)setNote(e.message);});
  return()=>controller.abort();
 },[onlineBoard,session?.user?.id,version,practiceOnly]);
 async function task(run){
  if(request.current)return;
  request.current=true;setBusy(true);setNote('');
  try{await run();}catch(e){setNote(e.message);}finally{request.current=false;setBusy(false);}
 }
 const practice=()=>setMatch({id:'practice-'+Date.now(),practice:true,opponent:{nickname:'연습 기체'},result:simulateArena({campaign:pvpCampaign},neutralOpponent),replayCampaigns:{first:pvpCampaign,second:neutralCampaign}});
 const beginMatch=opponentId=>task(async()=>{
  if(!rankedReady||mode!=='pvp'||!data?.me||data.remaining===0)return;
  await flushProfile?.();
  await call('register',{body:{nickname:data.me.nickname,presetId}});
  const d=await call('match',{body:{requestId:crypto.randomUUID(),presetId,...(opponentId?{opponentId}:{})}});
  const second=d.opponent?.campaign??(d.opponent?.id===publicProfile?.id?publicProfile?.campaign:null);
  setPublicProfile(null);setMatch({...d,replayCampaigns:{first:d.playerCampaign??pvpCampaign,second}});
 });
 const startPvePractice=()=>{setPveRound(null);setPveStatus('');setPvePractice(true);setPveBattle(true);};
 const startRankedPve=()=>task(async()=>{
  if(!rankedReady||!data?.me||data.remaining===0)return;
  await flushProfile?.();
  const round=await call('pveBegin',{body:{presetId:selectedPreset(campaign,'pve')}});
  setPveRound(round);setPveStatus('');setPvePractice(false);setPveBattle(true);
 });
 const submitPve=async result=>{
  if(!pveRound?.runId||pvePractice)return;
  setPveStatus('기록 검증 중…');
  try{const settled=await call('pveFinish',{body:{runId:pveRound.runId,actions:result.actions}});if(settled?.abandoned)return;setPveStatus('시즌 순위에 기록했습니다.');setVersion(v=>v+1);}
  catch(e){setPveStatus(e.message);}
 };
 const showProfile=id=>task(async()=>{setCompare(false);setPublicProfile(await call('profile',{params:{id,board:onlineBoard}}));});
 const register=e=>{e.preventDefault();task(async()=>{await flushProfile?.();await call('register',{body:{nickname:form.trim(),...(board==='arena'?{presetId}:{})}});setForm('');setVersion(v=>v+1);});};
 const refresh=()=>task(async()=>{await flushProfile?.();await call('register',{body:{nickname:data.me.nickname,...(board==='arena'?{presetId}:{})}});setVersion(v=>v+1);});
 const withdraw=()=>task(async()=>{await call('withdraw',{body:{}});setPublicProfile(null);setVersion(v=>v+1);});
 const pveScore=r=>fmt(r.cleared,locale)+' · '+(100*(r.damageRate??0)).toFixed(1)+'%';
 const results=rows=><ol className="sr72-arena-results">{rows.map(r=><li key={r.id}><button type="button" onClick={()=>showProfile(r.id)} disabled={busy}><b>{r.rank}</b><span>{r.nickname}</span><small>{board==='arena'?<ArenaShield league={r.league} rating={r.rating}/>:'클리어'}</small><strong>{onlineBoard==='pve'?pveScore(r):fmt(board==='arena'?r.rating:r.stageCount,locale)}</strong></button></li>)}</ol>;
 const useArenaSky=Boolean(match||board==='arena');
 return localizeTree(<main className="sr72-arena" data-pve-live={pveBattle||undefined} data-arena-sky={useArenaSky&&!pveBattle||undefined} aria-label={useArenaSky?'아레나':'스테이지 랭킹'}>
  {useArenaSky&&<div className="sr-lobby-night-sky" aria-hidden="true"/>}
  {match&&<header className="sr72-arena-header"><strong>아레나</strong></header>}
  {pveBattle?<ArenaPveV203 battleSettings={battleSettings} profile={profile} tutorial={guide===4} campaign={pveRound?.campaign??pveCampaign} seed={pveRound?.seed} practice={pvePractice} locale={locale} onClose={finishPve} onResult={submitPve}/>:match?<Replay key={match.id} audio={battleSettings?.audio} match={match} locale={locale} onClose={finishPvp} tutorial={guide===2&&match.practice}/>:publicProfile?
   <section className="sr72-arena-body"><header className="sr72-arena-profile-head"><h2>{publicProfile.nickname}{board==='arena'&&<ArenaShield league={publicProfile.league} rating={publicProfile.rating}/>}</h2><button onClick={()=>{setPublicProfile(null);setCompare(false);}}>닫기</button></header>
    <div className="sr72-arena-profile-grid" data-compare={compare}><Formation locale={locale} campaign={publicProfile.campaign} label="공개 장착 배치"/>{compare&&<Formation locale={locale} campaign={campaign} label="내 현재 배치"/>}</div>
    <div className="sr72-arena-actions"><button type="button" aria-pressed={compare} data-arena-compare onClick={()=>setCompare(x=>!x)}>{compare?'내 배치 숨기기':'내 배치와 비교'}</button>{session&&data?.me&&publicProfile.id!==data.me.id&&board==='arena'&&mode==='pvp'&&rankedReady&&<button onClick={()=>beginMatch(publicProfile.id)} disabled={busy}>대결 신청</button>}</div>{note&&<p role="status">{note}</p>}
   </section>:
   <>
   {board==='stage'?<header className="sr72-arena-header"><strong>스테이지 랭킹</strong></header>:
   <nav className="sr72-arena-tabs" aria-label="아레나 모드"><button type="button" disabled={guide<6} aria-pressed={mode==='pvp'} onClick={()=>changeMode('pvp')}>PvP</button><button type="button" disabled={guide<6} aria-pressed={mode==='pve'} onClick={()=>changeMode('pve')}>PvE</button></nav>}
   {board==='arena'&&rows.length>0&&<section className="sr72-arena-body sr203-arena-mode">
    {presetSelector}
    {presetConfirmed&&<button type="button" data-arena-preset-confirm onClick={()=>guideNext(guide)}>계속</button>}
    {guide===2&&<button type="button" data-arena-primary data-arena-practice onClick={practice}>PvP 연습 전투</button>}
    {guide===4&&<button type="button" data-arena-primary data-arena-practice onClick={startPvePractice}>PvE 연습 전투</button>}
    <ArenaGuideV204 locale={locale}
     message={guide===0?(introPage==='arena'?'아레나는 내 기체의 실력을 시험하는 곳입니다.':introPage==='modes'?'PvP에서는 다른 플레이어의 기체와 자동으로 맞붙습니다.':'격납고의 프리셋 기능을 활성화하였습니다.')
      :pveIntro?"다음은 PvE입니다.\n직접 공격 방향을 조작해 링 보스 처치에 도전합니다."
      :presetStep!==null?(presetConfirmed?'프리셋이 선택되었습니다.':guide===1?'두 번째 프리셋(PvP)을 선택하세요.':'세 번째 프리셋(PvE)을 선택하세요.')
      :guide===2?"30초 자동 공전 전투를 경험하세요. 연습은 랭킹에 반영되지 않습니다."
      :guide===4?"PvE 연습 전투를 시작하세요."
      :guide===5?"PvP와 PvE는 별도 시즌입니다. 브론즈에서 시작하며 시즌 종료 시 같은 리그 순위에 따라 승급·유지·강등됩니다.":null}
     target={presetStep!==null?(presetConfirmed?'[data-arena-preset-confirm]':presetOpen?'[data-arena-preset-target=true]':'[data-arena-preset]'):[2,4].includes(guide)?'[data-arena-practice]':null}
     onDismiss={guide===0?closeIntro:pveIntro?()=>onCampaignChange?.(acknowledgePveIntro(campaign)):guide===5?()=>guideNext(5):undefined}
     final={guide===5}/>
   </section>}
   <section className="sr72-arena-body">
   {board==='arena'?<><p>{guide<6?null:mode==='pve'?'링 보스 처치 수 우선 · 동률이면 마지막 보스 피해율':'최대 30초 · 남은 체력 비율로 판정'}</p>
   {mode==='pvp'&&guide>=6&&<small>전투 강화 레벨은 0으로 고정됩니다.</small>}
   {Number.isInteger(data?.remaining)&&<small>오늘 남은 도전 {data.remaining} / 5</small>}
</>:<p>서로 다른 일반 스테이지의 첫 클리어 수로 순위를 매깁니다. 기존 저장 기반이며 서버 검증 기록은 아닙니다.</p>}
   {board==='stage'&&!data?.me&&<p>내 기기 기록 · {new Set((campaign?.clear??[]).filter(n=>Number.isInteger(n)&&n>0)).size}개 클리어</p>}
   {board==='arena'&&data?.season?.endsAt&&<small>시즌 종료 {new Date(data.season.endsAt).toLocaleDateString(locale)}</small>}
   {note?<p className="sr72-arena-note" role="status">{note}</p>:!data?<p role="status">순위를 불러오는 중…</p>:<>
    {data.me&&<div className="sr72-arena-me"><b>{data.me.nickname}</b><span>{data.me.rank??'–'}위 · {board==='arena'?<><ArenaShield league={data.me.league} rating={data.me.rating}/>{mode==='pve'?' · '+pveScore(data.me):null}</>:fmt(data.me.stageCount,locale)+'개 클리어'}</span><button onClick={refresh} disabled={busy}>배치 갱신</button><button onClick={withdraw} disabled={busy}>공개 중지</button></div>}
    {data.previousAward&&board==='arena'&&<p>지난 시즌 최고 리그: <ArenaShield league={data.previousAward.league??data.previousAward.peak}/></p>}
    {data.rows?.length?results(data.rows):<p>아직 등록된 기록이 없습니다.</p>}
    {data.nearby?.length>0&&<><h3>내 순위 주변</h3>{results(data.nearby)}</>}
   </>}
   {!session&&data&&<button type="button" onClick={onSignIn}>게임 계정 로그인</button>}
   {session&&data&&!data.me&&<form className="sr72-arena-register" onSubmit={register}><label htmlFor="arena-nickname">공개 닉네임</label><input id="arena-nickname" value={form} onChange={e=>setForm(e.target.value)} minLength={2} maxLength={18} required/><button type="submit" disabled={busy}>랭킹 참가</button><small>등록하면 닉네임·장착 배치·순위가 공개됩니다.</small></form>}
   </section>{board==='arena'&&guide>=6&&<div className="sr72-arena-actions sr72-arena-footer">
    {mode==='pvp'?<><button type="button" onClick={practice} disabled={busy}>연습 대결</button>{rankedReady&&data?.me&&<button type="button" data-arena-primary onClick={()=>beginMatch()} disabled={busy||data.remaining===0}>랭킹 대결 찾기</button>}</>:<><button type="button" onClick={startPvePractice} disabled={busy}>연습 도전</button>{rankedReady&&data?.me&&<button type="button" data-arena-primary onClick={startRankedPve} disabled={busy||data?.remaining===0}>PvE 순위 도전</button>}</>}
   </div>}</>}
  {!pveBattle&&pveStatus&&<p role="status" className="sr72-arena-note">{pveStatus}</p>}
  {!pveBattle&&<footer className="sr100-arena-return"><LobbyReturnButton locale={locale} onClick={onClose} disabled={busy} /></footer>}
 </main>,locale);
}
