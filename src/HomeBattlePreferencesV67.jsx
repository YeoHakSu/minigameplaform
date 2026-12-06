import React,{useEffect,useState} from 'react';
import {localized} from './i18n.jsx';
import UpgradeOrderV62,{useUpgradeOrder} from './games/star-breaker/UpgradeOrderV62.jsx';
import {BOSS_AUTO_PREFERENCE_KEY,readBossAutoPreference,writeBossAutoPreference} from './games/star-breaker/core/bossAutoPreferenceV67.js';

function HomeBattlePreferences({maxLevel=10,locale,disabled=false,children}){
  const [bossAuto,setBossAuto]=useState(()=>readBossAutoPreference());
  const [order,saveOrder]=useUpgradeOrder();
  const [orderOpen,setOrderOpen]=useState(false);
  useEffect(()=>{
    const onStorage=event=>{if(event.key===BOSS_AUTO_PREFERENCE_KEY||event.key===null)setBossAuto(readBossAutoPreference());};
    window.addEventListener('storage',onStorage);
    return ()=>window.removeEventListener('storage',onStorage);
  },[]);
  return <div className="sr67-home-battle-prefs sr70-battle-launch" data-battle-preferences>
    <button type="button" className="sr67-home-boss-auto" aria-label="보스 자동 소환" aria-pressed={bossAuto} disabled={disabled}
      onClick={()=>setBossAuto(writeBossAutoPreference(!bossAuto))}><span>보스 자동소환</span><b>{bossAuto?'ON':'OFF'}</b></button>
    {children}
    <button type="button" className="sr67-home-upgrade-order" disabled={disabled} onClick={()=>setOrderOpen(true)}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M5 6h14M5 12h14M5 18h14"/><circle cx="9" cy="6" r="2" fill="#182a40"/><circle cx="15" cy="12" r="2" fill="#182a40"/><circle cx="10" cy="18" r="2" fill="#182a40"/></svg><span>강화 순서 설정</span></button>
    {orderOpen&&<UpgradeOrderV62 order={order} onChange={saveOrder} onClose={()=>setOrderOpen(false)} maxLevel={maxLevel} locale={locale}/>}
  </div>;
}
export default localized(HomeBattlePreferences);
