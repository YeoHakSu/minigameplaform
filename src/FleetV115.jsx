import {walletAmount} from "./walletAmountsV58.js";
import React,{useCallback,useEffect,useRef,useState} from 'react';
import {cloud} from './account.js';
import {guestFleetClient} from './guestFleet.js';
import useAndroidBack from './useAndroidBack.js';
import LobbyReturnButton from './LobbyReturnButton.jsx';
import FleetChatV211 from './FleetChatV211.jsx';
import {fleetChatCopy} from './fleetChatCopyV211.js';
import './FleetV115.css';
const tabs=[['home','우리 함대'],['quests','공동 임무'],['versus','함대 대항전']];
const errors={FLEET_NOT_RECRUITING:'이 함대는 현재 모집 중이 아닙니다.',FLEET_MEMBER_EXISTS:'이미 함대에 소속되어 있습니다.',FLEET_CODE_INVALID:'초대 코드를 다시 확인해 주세요.',FLEET_CALLSIGN_TAKEN:'이미 사용 중인 호출명입니다.',FLEET_FULL:'함대 정원이 찼습니다.',FLEET_LEADER:'함대원이 남아 있을 때는 함대장이 탈퇴할 수 없습니다.',FLEET_TEXT_INVALID:'함대명과 호출명은 2~18자의 한글·영문·숫자를 사용해 주세요.',FLEET_NO_MEMBER:'먼저 함대에 가입해 주세요.',FLEET_BOSS_CLEARED:'이번 주 공동 보스를 이미 토벌했습니다.',FLEET_DAILY_LIMIT:'오늘은 이미 참여했습니다.'};
const fmt=n=>Number(n||0).toLocaleString('ko-KR');
const blanks={name:'',callsign:'',code:''};
export default function FleetV115({session,onBack,rpcClient=cloud,locale='ko'}) {
 const id=session?.user?.id;
 return <FleetSession key={id?'account:'+id:'guest'} account={id??'guest'} guest={!id} locale={locale} onBack={onBack} rpcClient={id?rpcClient:guestFleetClient}/>;
}
function FleetSession({account,guest,onBack,rpcClient,locale}) {
 const menuTabs=[...tabs,['chat',fleetChatCopy(locale).tab]];
 const [tab,setTab]=useState('home'),[mode,setMode]=useState(null),[fields,setFields]=useState(blanks);
 const [verified,setVerified]=useState(null),[results,setResults]=useState(null),[recruiting,setRecruiting]=useState(null),[search,setSearch]=useState(''),[chosen,setChosen]=useState(null);
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[status,setStatus]=useState(''),[confirm,setConfirm]=useState(false);
 const serial=useRef(0), pending=useRef(null);
 const data=verified&&verified.account===account&&verified?.source===rpcClient?verified.value:null;
 const fleet=data?.fleet, weekly=data?.weekly;
 const call=useCallback(async(action,params={})=>{
   if(!account||!rpcClient||pending.current)return;
   const id=++serial.current;pending.current=id;setBusy(true);setError('');setStatus('');
   const recruitment=['list','openJoin','setting','set'].includes(action);
   try{
    const {data:value,error:err}=recruitment
    ?await rpcClient.rpc('sr_fleet_recruitment_v117',{p_action:action==='openJoin'?'join':action,p_query:params.query??null,p_fleet_id:params.fleet?.id??null,p_callsign:params.callsign??null,p_recruiting:params.recruiting??null})
    :await rpcClient.rpc('sr_fleet_v115',{p_action:action,p_name:params.name??null,p_callsign:params.callsign??null,p_invite:params.code??null});
    if(serial.current!==id)return;
    if(err||!value){if(action==='read')setVerified(null);if(action==='list')setResults(null);
     if(action!=='setting')setError(errors[err?.message]||(err?.message==='FLEET_GUEST_STORAGE'?'이 기기에 함대 정보를 저장할 수 없습니다.':null)||(recruitment&&err?.code==='PGRST202'?'함대 모집 목록이 아직 열리지 않았습니다. 초대 코드 가입을 이용해 주세요.':'함대 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.'));return;}
    if(action==='list'){setResults(Array.isArray(value)?value:[]);return;}
    if(action==='setting'||action==='set'){setRecruiting(Boolean(value.recruiting));return;}
    setVerified({account,source:rpcClient,value});
    if(['create','join','openJoin','leave'].includes(action)){setMode(null);setTab('home');setConfirm(false);setFields(blanks);setChosen(null);setRecruiting(null);}
    if(action==='checkin')setStatus('오늘의 참여가 주간 함대 임무에 반영되었습니다.');
    if(action==='strike')setStatus(`공동 보스에 피해 ${walletAmount(value.lastDamage).shown}를 입혔습니다.`);
   }catch{if(serial.current===id){if(action==='read')setVerified(null);if(action!=='setting')setError('함대 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');}}
   finally{if(serial.current===id){pending.current=null;setBusy(false);}}
 },[account,rpcClient]);
 useEffect(()=>{pending.current=null;setBusy(false);setVerified(null);setError('');setStatus('');setMode(null);setTab('home');setConfirm(false);setFields(blanks);setResults(null);setRecruiting(null);setChosen(null);setSearch('');if(account&&rpcClient)call('read');return()=>{serial.current++;pending.current=null;};},[account,rpcClient,call]);
 const leader=Boolean(fleet&&data.members?.some(m=>m.self&&m.role==='leader'));
 useEffect(()=>{if(leader&&!guest)call('setting');},[leader,guest,call]);
 const go=(next)=>{
  setMode(next);setFields(blanks);setError('');setStatus('');setChosen(null);
  if(next==='find'){setSearch('');setResults(null);call('list');}
 };
 const back=()=>{
  if(confirm){setConfirm(false);return;}
  if(!mode){onBack?.();return;}
  if(mode==='openJoin'||mode==='join'){setMode('find');setError('');return;}
  setMode(null);setError('');setChosen(null);
 };
 useAndroidBack(21,()=>{if(!confirm&&!mode&&!onBack)return false;back();return true;});
 const input=(key,value)=>setFields(old=>({...old,[key]:value}));
 const submit=e=>{e.preventDefault();call(mode,{...fields,fleet:chosen});};
 const editForm=mode==='create'||mode==='join'||mode==='openJoin';
 return <section className={onBack?"fleet115":"fleet115 fleet115-embedded"}>
  <header className="fleet115-head"><span>SUPER RUSH</span><h1>함대</h1></header>
  {fleet&&<nav className="fleet115-tabs" aria-label="함대 메뉴">{menuTabs.map(([id,label])=><button type="button" key={id} aria-pressed={tab===id} onClick={()=>{setTab(id);setMode(null);setConfirm(false);setStatus('');}}>{label}</button>)}</nav>}
  <section className="fleet115-body" aria-label={fleet?menuTabs.find(([id])=>id===tab)[1]:'함대 입장'}>
   {error&&<p role="alert" className="fleet115-alert">{error}</p>}{status&&<p role="status">{status}</p>}
   {account&&rpcClient&&!data&&busy&&<p role="status">함대를 불러오는 중입니다.</p>}
   {guest&&<p className="fleet115-note">테스트 함대 · 이 기기에만 저장됩니다.</p>}
   {!fleet&&<>{mode==='find'?<article className="fleet115-card">
     <h2>함대 가입</h2>{guest&&<p className="fleet115-note">아래 시험 함대에 가입할 수 있습니다.</p>}
     <form className="fleet117-search" onSubmit={e=>{e.preventDefault();call('list',{query:search});}}>
      <label>함대 이름 검색<input type="search" value={search} onChange={e=>setSearch(e.target.value)} maxLength={18}/></label>
      <button type="submit" disabled={busy}>검색</button>
     </form>
     <ul aria-label="모집 중인 함대">{results?.map(f=><li key={f.id}><button type="button" className="fleet117-join-choice" disabled={busy} onClick={()=>{setChosen(f);setMode('openJoin');setError('');}}><span>{f.name}</span><small>{fmt(f.memberCount)} / 30명</small></button></li>)}</ul>
     {!busy&&!error&&results?.length===0&&<p>모집 중인 함대가 없습니다.</p>}
     {busy&&!results&&<p role="status">함대를 찾는 중입니다.</p>}
     <div className="fleet115-actions">{!guest&&<button type="button" disabled={busy} onClick={()=>{setMode('join');setError('');}}>초대 코드로 가입</button>}<button type="button" disabled={busy} onClick={back}>뒤로</button></div>
    </article>:editForm?<form className="fleet115-card" onSubmit={submit}>
     <h2>{mode==='create'?'함대 창설':mode==='openJoin'?chosen?.name+' 가입':'초대 코드로 가입'}</h2>
     {mode==='create'&&<label>함대명<input value={fields.name} onChange={e=>input('name',e.target.value)} required minLength={2} maxLength={18}/></label>}
     {mode==='join'&&<label>초대 코드<input value={fields.code} onChange={e=>input('code',e.target.value.toUpperCase())} required minLength={12} maxLength={12} autoCapitalize="characters" autoComplete="off"/></label>}
     <label>호출명<input value={fields.callsign} onChange={e=>input('callsign',e.target.value)} required minLength={2} maxLength={18}/></label>
     <p className="fleet115-note">{guest?'이 기기에서만 사용하는 테스트 호출명입니다.':'호출명은 소속 함대원에게 보입니다.'}</p>
     <div className="fleet115-actions"><button disabled={busy} type="submit">{mode==='create'?'창설':'가입'}</button><button type="button" disabled={busy} onClick={back}>취소</button></div>
    </form>:<div className="fleet115-actions fleet117-entry">
     <button type="button" disabled={busy} onClick={()=>go('create')}>함대 창설</button><button type="button" disabled={busy} onClick={()=>go('find')}>함대 가입</button>
    </div>}</>}
   {fleet&&tab==='home'&&<><article className="fleet115-card">
    <h2>{fleet.name}</h2><p>{fmt(data.members.length)} / 30명</p>{!guest&&<p>초대 코드 <code>{fleet.inviteCode}</code></p>}
    {leader&&recruiting!==null&&<button type="button" aria-pressed={recruiting} disabled={busy} onClick={()=>call('set',{recruiting:!recruiting})}>{recruiting?'공개 모집 중':'공개 모집 시작'}</button>}
   </article><article className="fleet115-card"><h2>함대원</h2><ul>{data.members.map(m=><li key={m.callsign}><span>{m.callsign}{m.self?' (나)':''}</span><small>{m.role==='leader'?'함대장':'함대원'}</small></li>)}</ul></article>
   {confirm?<div className="fleet115-card"><p>함대에서 탈퇴하시겠습니까?</p><div className="fleet115-actions"><button disabled={busy} onClick={()=>call('leave')}>탈퇴 확인</button><button onClick={()=>setConfirm(false)}>취소</button></div></div>:<button disabled={busy} type="button" className="fleet115-minor" onClick={()=>setConfirm(true)}>함대 탈퇴</button>}
   </>}
   {fleet&&tab==='quests'&&guest&&<article className="fleet115-card"><h2>공동 임무</h2><p>테스트 함대에서는 공동 임무가 진행되지 않습니다.</p></article>}
   {fleet&&tab==='quests'&&!guest&&<><article className="fleet115-card"><h2>주간 함대 임무</h2><p>함대원들이 매일 참여해 이번 주 공동 목표를 채웁니다.</p>{weekly&&<><progress aria-label="주간 함대 임무 진행" value={weekly.checkins} max={weekly.checkinGoal}/><p>{fmt(weekly.checkins)} / {fmt(weekly.checkinGoal)}</p></>}{fleet&&<button onClick={()=>call('checkin')} disabled={busy||!weekly||weekly.checkedIn}>{weekly?.checkedIn?'오늘 참여 완료':'오늘 참여'}</button>}</article>
   <article className="fleet115-card"><h2>공동 보스전</h2><p>하루 한 번 표준 화력으로 지원합니다. 함대원의 피해가 합산됩니다.</p>{weekly&&<><progress aria-label="공동 보스 체력" value={weekly.bossHp} max={weekly.bossMaxHp}/><p>보스 체력 <span title={walletAmount(weekly.bossHp).exact}>{walletAmount(weekly.bossHp).shown}</span> / <span title={walletAmount(weekly.bossMaxHp).exact}>{walletAmount(weekly.bossMaxHp).shown}</span></p></>}{fleet&&<button onClick={()=>call('strike')} disabled={busy||!weekly||weekly.struck||weekly.bossHp===0}>{weekly?.bossHp===0?'이번 주 토벌 완료':weekly?.struck?'오늘 지원 완료':'보스 지원 사격'}</button>}</article>{fleet&&<p className="fleet115-note">매주 월요일 00:00 (한국 시간) 초기화됩니다. 현재는 별도 전투력 보상이 없습니다.</p>}</>}
   {fleet&&tab==='chat'&&<FleetChatV211 key={String(fleet.id??fleet.name)} client={rpcClient} guest={guest} locale={locale} fleetId={fleet.id??fleet.name}/>}
   {fleet&&tab==='versus'&&<article className="fleet115-card"><h2>함대 대항전</h2><p>함대 대 함대 시즌 대결</p><p className="fleet115-note">현재 준비 중입니다. 매칭과 순위는 아직 열리지 않았습니다.</p></article>}
  </section>
  {onBack&&<footer className="fleet115-foot"><LobbyReturnButton onClick={back}/></footer>}
 </section>;
}
