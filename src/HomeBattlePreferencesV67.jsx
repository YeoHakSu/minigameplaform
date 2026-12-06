import React,{useEffect,useState} from 'react';
import {localized} from './i18n.jsx';
import UpgradeOrderV62,{useUpgradeOrder} from './games/star-breaker/UpgradeOrderV62.jsx';
import {BOSS_AUTO_PREFERENCE_KEY,readBossAutoPreference,writeBossAutoPreference} from './games/star-breaker/core/bossAutoPreferenceV67.js';

function HomeBattlePreferences({maxLevel=10,locale,disabled=false}){
  const [bossAuto,setBossAuto]=useState(()=>readBossAutoPreference());
  const [order,saveOrder]=useUpgradeOrder();
  const [orderOpen,setOrderOpen]=useState(false);
  useEffect(()=>{
    const onStorage=event=>{if(event.key===BOSS_AUTO_PREFERENCE_KEY||event.key===null)setBossAuto(readBossAutoPreference());};
    window.addEventListener('storage',onStorage);
    return ()=>window.removeEventListener('storage',onStorage);
  },[]);
  return <div className="sr67-home-battle-prefs" data-battle-preferences>
    <button type="button" className="sr67-home-boss-auto" aria-label="보스 자동 소환" aria-pressed={bossAuto} disabled={disabled}
      onClick={()=>setBossAuto(writeBossAutoPreference(!bossAuto))}><span>보스 자동소환</span><b>{bossAuto?'ON':'OFF'}</b></button>
    <button type="button" className="sr67-home-upgrade-order" disabled={disabled} onClick={()=>setOrderOpen(true)}>강화 순서 설정</button>
    {orderOpen&&<UpgradeOrderV62 order={order} onChange={saveOrder} onClose={()=>setOrderOpen(false)} maxLevel={maxLevel} locale={locale}/>}
  </div>;
}
export default localized(HomeBattlePreferences);
