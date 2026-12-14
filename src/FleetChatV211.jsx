import React,{useEffect,useRef,useState} from 'react';

import {fleetChatCopy} from './fleetChatCopyV211.js';

export default function FleetChatV211({client,guest,fleetId,locale='ko'}){
 const t=fleetChatCopy(locale);
 const timeFormat=new Intl.DateTimeFormat(locale,{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Seoul'});
 const errorCopy={FLEET_NO_MEMBER:t.join,FLEET_CHAT_LENGTH:t.length,FLEET_CHAT_RATE:t.rate};
 const [rows,setRows]=useState(null),[draft,setDraft]=useState(''),[error,setError]=useState(''),[sending,setSending]=useState(false);
 const request=useRef(0), sendingRef=useRef(false), list=useRef(null), alive=useRef(false);
 useEffect(()=>{
  if(guest||!client||!fleetId)return;
  alive.current=true;
  const refresh=async()=>{
   if(document.hidden||sendingRef.current)return;
   const seq=++request.current;
   try{
    const {data,error:err}=await client.rpc('sr_fleet_chat_v211',{p_action:'read'});
    if(!alive.current||seq!==request.current)return;
    if(err)throw err;
    setRows(Array.isArray(data)?data:[]);setError('');
   }catch(err){
    if(alive.current&&seq===request.current){
     if(err?.message==='FLEET_NO_MEMBER')setRows([]);
     setError(err?.message||'connection');
    }
   }
  };
  const timer=setInterval(refresh,5000);
  document.addEventListener('visibilitychange',refresh);
  refresh();
  return()=>{alive.current=false;request.current++;clearInterval(timer);document.removeEventListener('visibilitychange',refresh);};
 },[client,guest,fleetId]);
 const lastId=rows?.at(-1)?.id;
 useEffect(()=>{if(list.current)list.current.scrollTop=list.current.scrollHeight;},[lastId]);
 if(guest)return <article className="fleet115-card"><h2>{t.title}</h2><p>{t.guest}</p></article>;
 async function send(e){
  e.preventDefault();const message=draft.trim();
  if(!message||sendingRef.current||!client)return;
  sendingRef.current=true;setSending(true);setError('');request.current++;
  try{
   const {data,error:err}=await client.rpc('sr_fleet_chat_v211',{p_action:'send',p_body:message});
   if(err)throw err;
   if(alive.current){setRows(Array.isArray(data)?data:[]);setDraft('');}
  }catch(err){if(alive.current)setError(errorCopy[err?.message]?err.message:'sendError');}
  finally{sendingRef.current=false;if(alive.current)setSending(false);}
 }
 return <article className="fleet115-card fleet211-chat">
  <h2>{t.title}</h2>
  {error&&<p className="fleet115-alert" role="alert">{errorCopy[error]??t[error]??t.connection}</p>}
  {!rows&&!error&&<p role="status">{t.loading}</p>}
  {rows?.length===0&&!error&&<p>{t.empty}</p>}
  <ol className="fleet211-chat-log" ref={list} aria-label={t.title}>
   {rows?.map(row=><li key={row.id} className={row.self?'fleet211-own':''}>
     <header><strong>{row.callsign}</strong><time dateTime={row.sentAt}>{row.sentAt?timeFormat.format(new Date(row.sentAt)):''}</time></header>
     <span>{row.text}</span>
   </li>)}
  </ol>
  <form className="fleet211-chat-form" onSubmit={send}>
   <input aria-label={t.placeholder} placeholder={t.placeholder} value={draft} maxLength={200} disabled={sending} onChange={e=>setDraft(e.target.value)}/>
   <button type="submit" disabled={sending||!draft.trim()}>{t.send}</button>
  </form>
 </article>;
}
