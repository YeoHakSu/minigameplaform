import {startingSpeedCopy} from './ResearchOnboardingCopy.js';
import React,{useEffect,useId,useRef,useState} from 'react';
import {localized,translate} from './i18n.jsx';
import {Settings2,ChevronUp} from 'lucide-react';
import useAndroidBack from './useAndroidBack.js';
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

function HomeBattlePreferences({maxLevel=10,locale,disabled=false,menuOpen,children,researchGuide,onResearchGuideDone,onDrawerChange,onOrderChange,initialSpeed=1,onStartingSpeed}){
  const [bossAuto,setBossAuto]=useState(()=>readBossAutoPreference());
  const [bossPriority,setBossPriority]=useState(()=>readBossPriorityPreference()??false);
  const [order,saveOrder]=useUpgradeOrder();
  const [upgradeSettings,saveUpgradeSettings]=useUpgradeSettings();
  const [orderOpen,setOrderOpen]=useState(false);
  const [drawerOpen,setDrawerOpen]=useState(false);
  const drawerId=useId(),drawerButton=useRef(null);
  const showDrawer=menuOpen&&drawerOpen;
  useEffect(()=>{if(!menuOpen)setDrawerOpen(false);},[menuOpen]);
  useEffect(()=>{onDrawerChange?.(showDrawer);},[showDrawer,onDrawerChange]);
  useEffect(()=>{onOrderChange?.(orderOpen);},[orderOpen,onOrderChange]);
  const closeOrder=()=>{
    setOrderOpen(false);
    if(researchGuide==='researchUpgradeInspect')onResearchGuideDone?.(researchGuide);
  };
  const closeDrawer=()=>{setDrawerOpen(false);drawerButton.current?.focus();};
  useAndroidBack(24,()=>{
    if(orderOpen||!showDrawer)return false;
    closeDrawer();return true;
  });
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
    {children}
    <div className="sr143-drawer" inert={!menuOpen} aria-hidden={!menuOpen||undefined}
      onKeyDown={event=>{if(event.key==='Escape'&&showDrawer&&!orderOpen){event.stopPropagation();closeDrawer();}}}>
      <div id={drawerId} className="sr143-drawer-panel" data-open={showDrawer} inert={!showDrawer} aria-hidden={!showDrawer||undefined}>
    <div className="sr74-home-boss-controls" data-short-copy={locale==='ko'||undefined}>
      <button type="button" className="sr67-home-boss-auto" aria-label="보스 자동 소환" aria-pressed={bossAuto} disabled={disabled}
        onClick={()=>researchGuide==='researchBossAuto'?onResearchGuideDone?.(researchGuide):setBossAuto(writeBossAutoPreference(!bossAuto))}><span>{locale==='ko'?'자동 소환':'보스 자동 소환'}</span><b>{bossAuto?'ON':'OFF'}</b></button>
      <button type="button" className="sr74-home-boss-priority" aria-label={targeting} aria-pressed={bossPriority} disabled={disabled}
        onClick={()=>researchGuide==='researchBossPriority'?onResearchGuideDone?.(researchGuide):setBossPriority(writeBossPriorityPreference(!bossPriority))}><span>{locale==='ko'?'보스 우선':targeting}</span><b>{bossPriority?'ON':'OFF'}</b></button>
    </div>
    <div className="sr84-home-upgrade-controls" data-upgrade-mode={upgradeSettings.mode}>
    <button type="button" className="sr67-home-upgrade-order"
      aria-haspopup="dialog" aria-expanded={orderOpen} disabled={disabled} onClick={()=>setOrderOpen(true)}>
      <span>{copy.settings}</span>
      <svg className="lobby-ux-chevron" aria-hidden="true" focusable="false" viewBox="0 0 12 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m4 3 5 5-5 5"/></svg>
    </button>
      <button type="button" className="sr84-home-auto-upgrade" aria-label={copy.modeLabel+' · '+copy.status} aria-pressed={upgradeSettings.mode!=='manual'} data-upgrade-mode={upgradeSettings.mode} disabled={disabled}
        onClick={()=>saveUpgradeSettings({...upgradeSettings,mode:nextUpgradeMode(upgradeSettings.mode)})}><span>{copy.modeLabel}</span><b>{copy.status}</b></button>
    </div>
    <button type="button" className="sr183-home-start-speed" data-starting-speed={initialSpeed} disabled={disabled}
      onClick={()=>{const guided=researchGuide==='researchSpeed';onStartingSpeed?.(guided);if(guided)setDrawerOpen(false);}}>
      <span>{startingSpeedCopy(locale)[0]}</span><b>×{initialSpeed.toLocaleString(locale)}</b>
    </button>
      </div>
      <button ref={drawerButton} type="button" className="sr143-drawer-trigger" data-lobby-tutorial-target="battle" aria-expanded={showDrawer}
        aria-controls={drawerId} disabled={disabled} onClick={()=>setDrawerOpen(v=>!v)}>
        <Settings2 size={16} aria-hidden="true"/>
        <strong>{locale==='ko'?'전투 설정':'Battle settings'}</strong>
        <span className="sr143-drawer-states" aria-hidden="true">
          <span data-on={bossAuto}>{locale==='ko'?'소환':'Summon'}<i/></span>
          <span data-on={bossPriority}>{locale==='ko'?'우선':'Priority'}<i/></span>
          <span data-on={upgradeSettings.mode!=='manual'} data-mode={upgradeSettings.mode}>{locale==='ko'?'강화':'Upgrade'}<i/></span>
        </span>
        <span className="sr143-visually-hidden">{translate('자동 소환',locale)} {bossAuto?'ON':'OFF'}, {targeting} {bossPriority?'ON':'OFF'}, {copy.modeLabel} {copy.status}</span>
        <ChevronUp className="sr143-drawer-caret" size={16} aria-hidden="true"/>
      </button>
    </div>
    {orderOpen&&<UpgradeOrderV62 order={order} onChange={saveOrder} onClose={closeOrder} maxLevel={maxLevel} locale={locale}/>}
  </div>;
}
export default localized(HomeBattlePreferences);
