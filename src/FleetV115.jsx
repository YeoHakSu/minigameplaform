import React,{useCallback,useEffect,useRef,useState} from 'react';
import {cloud} from './account.js';
import useAndroidBack from './useAndroidBack.js';
import LobbyReturnButton from './LobbyReturnButton.jsx';
import './FleetV115.css';
const tabs=[['home','우리 함대'],['quests','공동 임무'],['versus','함대 대항전']];
const errors={FLEET_MEMBER_EXISTS:'이미 함대에 소속되어 있습니다.',FLEET_CODE_INVALID:'초대 코드를 다시 확인해 주세요.',FLEET_CALLSIGN_TAKEN:'이미 사용 중인 호출명입니다.',FLEET_FULL:'함대 정원이 찼습니다.',FLEET_LEADER:'함대원이 남아 있을 때는 함대장이 탈퇴할 수 없습니다.',FLEET_TEXT_INVALID:'함대명과 호출명은 2~18자의 한글·영문·숫자를 사용해 주세요.',FLEET_NO_MEMBER:'먼저 함대에 가입해 주세요.',FLEET_BOSS_CLEARED:'이번 주 공동 보스를 이미 토벌했습니다.',FLEET_DAILY_LIMIT:'오늘은 이미 참여했습니다.'};
const fmt=n=>Number(n||0).toLocaleString('ko-KR');
const blanks={name:'',callsign:'',code:''};
export default function FleetV115({session,onBack,rpcClient=cloud}) {
 const [tab,setTab]=useState('home'),[mode,setMode]=useState(null),[fields,setFields]=useState(blanks);
 const [data,setData]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[status,setStatus]=useState(''),[confirm,setConfirm]=useState(false);
 const account=session?.user?.id, serial=useRef(0), pending=useRef(null);
 const call=useCallback(async(action,params={})=>{
   if(!account||!rpcClient||pending.current)return;
   const id=++serial.current;pending.current=id;setBusy(true);setError('');setStatus('');
   try{
    const {data:value,error:err}=await rpcClient.rpc('sr_fleet_v115',{p_action:action,p_name:params.name??null,p_callsign:params.callsign??null,p_invite:params.code??null});
    if(serial.current!==id)return;
    if(err||!value){if(action==='read')setData(null);setError(errors[err?.message]||'함대 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');return;}
    setData(value);if(action==='create'||action==='join'||action==='leave'){setMode(null);setConfirm(false);setFields(blanks);}
    if(action==='checkin')setStatus('오늘의 참여가 주간 함대 임무에 반영되었습니다.');
    if(action==='strike')setStatus(`공동 보스에 피해 ${fmt(value.lastDamage)}를 입혔습니다.`);
   }catch{if(serial.current===id){if(action==='read')setData(null);setError('함대 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');}}
   finally{if(serial.current===id){pending.current=null;setBusy(false);}}
 },[account,rpcClient]);
 useEffect(()=>{pending.current=null;setBusy(false);setData(null);setError('');setStatus('');setMode(null);setConfirm(false);setFields(blanks);if(account&&rpcClient)call('read');return()=>{serial.current++;pending.current=null;};},[account,rpcClient,call]);
 const back=()=>{ if(confirm){setConfirm(false);return;}if(mode){setMode(null);return;}onBack?.(); };
 useAndroidBack(21,()=>{if(!confirm&&!mode&&!onBack)return false;back();return true;});
 const fleet=data?.fleet, weekly=data?.weekly;
 const input=(key,value)=>setFields(old=>({...old,[key]:value}));
 const submit=e=>{e.preventDefault();call(mode,fields);};
 return <section className={onBack?"fleet115":"fleet115 fleet115-embedded"}>
  <header className="fleet115-head"><span>SUPER RUSH</span><h1>함대</h1></header>
  <nav className="fleet115-tabs" aria-label="함대 메뉴">{tabs.map(([id,label])=><button type="button" key={id} aria-pressed={tab===id} onClick={()=>{setTab(id);setMode(null);setConfirm(false);setStatus('');}}>{label}</button>)}</nav>
  <section className="fleet115-body" aria-label={tabs.find(([id])=>id===tab)[1]}>
   {error&&<p role="alert" className="fleet115-alert">{error}</p>}{status&&<p role="status">{status}</p>}
   {account&&rpcClient&&!data&&busy&&<p role="status">함대를 불러오는 중입니다.</p>}
   {!account&&<p className="fleet115-note">게임 계정으로 로그인하면 함대를 이용할 수 있습니다.</p>}
   {account&&(!rpcClient||(!data&&!busy))&&<button type="button" onClick={()=>call('read')} disabled={!rpcClient||busy}>다시 불러오기</button>}
   {tab==='home'&&(fleet?<><article className="fleet115-card">
    <h2>{fleet.name}</h2><p>{fmt(data.members.length)} / 30명</p><p>초대 코드 <code>{fleet.inviteCode}</code></p>
   </article><article className="fleet115-card"><h2>함대원</h2><ul>{data.members.map(m=><li key={m.callsign}><span>{m.callsign}{m.self?' (나)':''}</span><small>{m.role==='leader'?'함대장':'함대원'}</small></li>)}</ul></article>
   {confirm?<div className="fleet115-card"><p>함대에서 탈퇴하시겠습니까?</p><div className="fleet115-actions"><button disabled={busy} onClick={()=>call('leave')}>탈퇴 확인</button><button onClick={()=>setConfirm(false)}>취소</button></div></div>:<button disabled={busy} type="button" className="fleet115-minor" onClick={()=>setConfirm(true)}>함대 탈퇴</button>}
   </>:data&&!mode?<article className="fleet115-card"><h2>소속 함대가 없습니다</h2><p>새 함대를 만들거나 초대 코드로 가입할 수 있습니다.</p><div className="fleet115-actions"><button onClick={()=>setMode('create')}>함대 창설</button><button onClick={()=>setMode('join')}>함대 가입</button></div></article>:data&&<form className="fleet115-card" onSubmit={submit}><h2>{mode==='create'?'함대 창설':'함대 가입'}</h2>
   {mode==='create'?<label>함대명<input value={fields.name} onChange={e=>input('name',e.target.value)} required minLength={2} maxLength={18}/></label>:<label>초대 코드<input value={fields.code} onChange={e=>input('code',e.target.value.toUpperCase())} required minLength={12} maxLength={12} autoCapitalize="characters" autoComplete="off"/></label>}
   <label>호출명<input value={fields.callsign} onChange={e=>input('callsign',e.target.value)} required minLength={2} maxLength={18}/></label><p className="fleet115-note">호출명은 소속 함대원에게 보입니다.</p><div className="fleet115-actions"><button disabled={busy} type="submit">{mode==='create'?'창설':'가입'}</button><button type="button" onClick={()=>setMode(null)}>취소</button></div></form>)}
   {tab==='quests'&&<><article className="fleet115-card"><h2>주간 함대 임무</h2><p>함대원들이 매일 참여해 이번 주 공동 목표를 채웁니다.</p>{weekly&&<><progress aria-label="주간 함대 임무 진행" value={weekly.checkins} max={weekly.checkinGoal}/><p>{fmt(weekly.checkins)} / {fmt(weekly.checkinGoal)}</p></>}{fleet&&<button onClick={()=>call('checkin')} disabled={busy||weekly.checkedIn}>{weekly.checkedIn?'오늘 참여 완료':'오늘 참여'}</button>}</article>
   <article className="fleet115-card"><h2>공동 보스전</h2><p>하루 한 번 표준 화력으로 지원합니다. 함대원의 피해가 합산됩니다.</p>{weekly&&<><progress aria-label="공동 보스 체력" value={weekly.bossHp} max={weekly.bossMaxHp}/><p>보스 체력 {fmt(weekly.bossHp)} / {fmt(weekly.bossMaxHp)}</p></>}{fleet&&<button onClick={()=>call('strike')} disabled={busy||weekly.struck||weekly.bossHp===0}>{weekly.bossHp===0?'이번 주 토벌 완료':weekly.struck?'오늘 지원 완료':'보스 지원 사격'}</button>}</article>{fleet&&<p className="fleet115-note">매주 월요일 00:00 (한국 시간) 초기화됩니다. 현재는 별도 전투력 보상이 없습니다.</p>}</>}
   {tab==='versus'&&<article className="fleet115-card"><h2>함대 대항전</h2><p>함대 대 함대 시즌 대결</p><p className="fleet115-note">현재 준비 중입니다. 매칭과 순위는 아직 열리지 않았습니다.</p></article>}
  </section>
  {onBack&&<footer className="fleet115-foot"><LobbyReturnButton onClick={back}/></footer>}
 </section>;
}
