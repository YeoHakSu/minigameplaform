import React,{useEffect,useState} from 'react';
import {localized} from './i18n.jsx';
import {nextUpgradeMode} from './games/star-breaker/core/autoUpgradeV92.js';
import {aiUpgradeCopy} from './games/star-breaker/aiUpgradeCopyV92.js';
import UpgradeOrderV62,{useUpgradeSettings,useUpgradeOrder} from './games/star-breaker/UpgradeOrderV62.jsx';
import {
  BOSS_AUTO_PREFERENCE_KEY,BOSS_PRIORITY_PREFERENCE_KEY,
  readBossAutoPreference,writeBossAutoPreference,
  readBossPriorityPreference,writeBossPriorityPreference,
} from './games/star-breaker/core/bossAutoPreferenceV67.js';

const targetingCopy={
  ko:'보스 우선 공격',en:'Target bosses',ja:'ボス優先','zh-CN':'优先攻击首领',
  es:'Priorizar jefes',fr:'Cibler les boss',de:'Bosse zuerst',pt:'Priorizar chefes',
};

function HomeBattlePreferences({maxLevel=10,locale,disabled=false,children}){
  const [bossAuto,setBossAuto]=useState(()=>readBossAutoPreference());
  const [bossPriority,setBossPriority]=useState(()=>readBossPriorityPreference()??false);
  const [order,saveOrder]=useUpgradeOrder();
  const [upgradeSettings,saveUpgradeSettings]=useUpgradeSettings();
  const [orderOpen,setOrderOpen]=useState(false);
  const targeting=targetingCopy[locale]??targetingCopy.en;
  const copy=aiUpgradeCopy(locale,upgradeSettings.mode);

  useEffect(()=>{
    const onStorage=event=>{
      if(event.key===BOSS_AUTO_PREFERENCE_KEY||event.key===null)setBossAuto(readBossAutoPreference());
      if(event.key===BOSS_PRIORITY_PREFERENCE_KEY||event.key===null)setBossPriority(readBossPriorityPreference()??false);
    };
    window.addEventListener('storage',onStorage);
    return ()=>window.removeEventListener('storage',onStorage);
  },[]);

  return <div className="sr67-home-battle-prefs sr70-battle-launch" data-battle-preferences>
    <div className="sr74-home-boss-controls" data-short-copy={locale==='ko'||undefined}>
      <button type="button" className="sr67-home-boss-auto" aria-label="보스 자동 소환" aria-pressed={bossAuto} disabled={disabled}
        onClick={()=>setBossAuto(writeBossAutoPreference(!bossAuto))}><span>{locale==='ko'?'자동 소환':'보스 자동 소환'}</span><b>{bossAuto?'ON':'OFF'}</b></button>
      <button type="button" className="sr74-home-boss-priority" aria-label={targeting} aria-pressed={bossPriority} disabled={disabled}
        onClick={()=>setBossPriority(writeBossPriorityPreference(!bossPriority))}><span>{locale==='ko'?'보스 우선':targeting}</span><b>{bossPriority?'ON':'OFF'}</b></button>
    </div>
    {children}
    <div className="sr84-home-upgrade-controls" data-upgrade-mode={upgradeSettings.mode}>
    <button type="button" className="sr67-home-upgrade-order"
      aria-haspopup="dialog" aria-expanded={orderOpen} disabled={disabled} onClick={()=>setOrderOpen(true)}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M5 6h14M5 12h14M5 18h14"/><circle cx="9" cy="6" r="2" fill="#182a40"/><circle cx="15" cy="12" r="2" fill="#182a40"/><circle cx="10" cy="18" r="2" fill="#182a40"/></svg>
      <span>{copy.settings}</span>
    </button>
      <button type="button" className="sr84-home-auto-upgrade" aria-label={copy.modeLabel+' · '+copy.status} aria-pressed={upgradeSettings.mode!=='manual'} data-upgrade-mode={upgradeSettings.mode} disabled={disabled}
        onClick={()=>saveUpgradeSettings({...upgradeSettings,mode:nextUpgradeMode(upgradeSettings.mode)})}><span>{copy.modeLabel}</span><b>{copy.status}</b></button>
    </div>
    {orderOpen&&<UpgradeOrderV62 order={order} onChange={saveOrder} onClose={()=>setOrderOpen(false)} maxLevel={maxLevel} locale={locale}/>}
  </div>;
}
export default localized(HomeBattlePreferences);
