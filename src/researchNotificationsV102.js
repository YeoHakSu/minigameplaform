import {getLabTech,labEffectiveDuration,readLabSchedule} from './games/star-breaker/core/labV50.js';

const DAY_MS=24*60*60*1000;
export const RESEARCH_NOTIFICATIONS_KEY='star-rush-research-notifications-v102';
export const enabledNotificationTime=value=>Number.isSafeInteger(value?.enabledAt)&&value.enabledAt>0?value.enabledAt:0;

function alarmFor(job,at,scope,locale){
  const level=job.level;
  const tech=getLabTech(job.id);
  const key=job.id+'|'+level+(job.legacySpeedStep?'|legacy-'+job.legacySpeedStep:'');
  return {key,id:scope+'|'+key+'|'+at,at,
    title:locale==='ko'?'연구 완료':'Research complete',
    body:locale==='ko'?tech.name+(job.legacySpeedStep?'':' Lv.'+level)+' 연구가 완료되었습니다.':'A lab upgrade has finished.'};
}

// Keep a recently due alarm when the game itself settles a completed job
// before Android's inexact alarm can run. Future orders always take priority
// over a historical completion if a new reservation fills the two-entry queue.
export function researchNotificationPlan(campaign,{scope='guest',locale='ko',enabledAt=0,now=Date.now(),previous=null}={}){
  const entries=[];
  const eligible=alarm=>Number.isSafeInteger(alarm.at)&&alarm.at>=enabledAt&&alarm.at>=now-DAY_MS;
  if(enabledAt){
    const {active,queued}=readLabSchedule(campaign);
    const live=active?[alarmFor(active,active.endsAt,scope,locale),...(queued?[alarmFor(queued,active.endsAt+labEffectiveDuration(campaign,queued),scope,locale)]:[])].filter(eligible):[];
    if(live.length<2&&previous?.scope===scope&&previous.enabledAt===enabledAt){
      const due=previous.entries.filter(entry=>entry.at<=now&&eligible(entry)&&!live.some(alarm=>alarm.key===entry.key));
      entries.push(...due.sort((a,b)=>b.at-a.at).slice(0,2-live.length));
    }
    entries.push(...live);
    entries.sort((a,b)=>a.at-b.at);
  }
  return {scope,enabledAt,entries};
}
export function researchNotificationPayload(plan){
  if(!plan?.enabledAt)return {enabled:false};
  const [first,next]=plan.entries;
  if(!first)return {enabled:true};
  const copy=({id,at,title,body})=>({id,at,title,body});
  return {enabled:true,...copy(first),...(next?{next:copy(next)}:{})};
}
