import {Capacitor,registerPlugin} from '@capacitor/core';
import {useEffect,useRef,useState} from 'react';
import {isNativeAndroid,listenNative,nativeAndroidApp} from './androidLifecycle.js';
import {localRead,localWrite} from './account.js';
import {enabledNotificationTime,RESEARCH_NOTIFICATIONS_KEY,researchNotificationPayload,researchNotificationPlan} from './researchNotificationsV102.js';

const bridge=registerPlugin('ResearchNotifications');

export function useResearchNotificationsV102({campaign,accountId,authReady,locale}){
  const supported=isNativeAndroid&&Capacitor.isPluginAvailable('ResearchNotifications');
  const [enabledAt,setEnabledAt]=useState(()=>enabledNotificationTime(localRead(RESEARCH_NOTIFICATIONS_KEY)));
  const [permission,setPermission]=useState('unknown');
  const [busy,setBusy]=useState(false),[error,setError]=useState(false);
  const previous=useRef(null),last=useRef(null),queue=useRef(Promise.resolve()),requesting=useRef(false);
  const current=useRef({enabledAt,scope:accountId||'guest'});
  const scope=accountId||'guest';
  current.current={enabledAt,scope};

  const storeEnabledAt=at=>{
    localWrite(RESEARCH_NOTIFICATIONS_KEY,{enabledAt:at});
    current.current.enabledAt=at;
    setEnabledAt(at);
  };
  const toggle=async checked=>{
    if(!supported||requesting.current)return;
    setError(false);
    if(!checked){storeEnabledAt(0);return;}
    requesting.current=true;setBusy(true);
    try{
      const result=await bridge.requestPermission();
      setPermission(result.permission);
      if(result.permission==='granted')storeEnabledAt(current.current.enabledAt||Date.now());
      else storeEnabledAt(0);
    }catch{setError(true);}
    finally{requesting.current=false;setBusy(false);}
  };
  // App launch and foreground can observe status, but never show an OS
  // permission prompt. Only the settings control is allowed to request one.
  useEffect(()=>{
    if(!supported||!enabledAt)return;
    let live=true;
    const refresh=()=>void bridge.getStatus().then(state=>{
      if(live&&current.current.enabledAt===enabledAt&&!requesting.current)setPermission(state.permission);
    }).catch(()=>{if(live)setError(true);});
    refresh();
    const remove=nativeAndroidApp&&listenNative(nativeAndroidApp,'appStateChange',event=>{if(event.isActive)refresh();});
    return ()=>{live=false;remove?.();};
  },[supported,enabledAt]);

  useEffect(()=>{
    if(!supported)return;
    let payload;
    if(!enabledAt||permission==='denied'){
      previous.current=null;
      payload={enabled:false};
    }else if(permission!=='granted')return;
    else if(!authReady){
      // A profile is being loaded. Do not touch its alarms unless an actually
      // different signed-in account has replaced the prior profile.
      if(!previous.current||previous.current.scope===scope)return;
      previous.current=null;payload={enabled:true};
    }else{
      const plan=researchNotificationPlan(campaign,{scope,locale,enabledAt,previous:previous.current});
      previous.current=plan;
      payload=researchNotificationPayload(plan);
    }
    const key=JSON.stringify(payload);
    if(last.current===key)return;
    last.current=key;
    queue.current=queue.current.catch(()=>{}).then(async()=>{
      if(last.current!==key)return;
      try{await bridge.sync(payload);}
      catch{if(last.current===key){last.current=null;setError(true);}}
    });
  },[supported,campaign,authReady,scope,locale,enabledAt,permission]);

  const clearPriorPlan=()=>{previous.current=null;};
  return {supported,busy,error,clearPriorPlan,denied:permission==='denied',checked:Boolean(enabledAt)&&permission!=='denied',toggle};
}
