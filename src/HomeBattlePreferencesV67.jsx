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

const drawerLabels={
 ko:['소환','우선','강화'],en:['Summon','Priority','Upgrade'],ja:['召喚','優先','強化'],'zh-CN':['召唤','优先','强化'],
 es:['Invoc.','Prior.','Mejora'],fr:['Invoc.','Priorité','Amél.'],de:['Rufen','Priorität','Upgrade'],pt:['Convoc.','Prior.','Melhoria'],
};

function HomeBattlePreferences({maxLevel=10,locale,disabled=false,menuOpen,children,researchGuide,onDrawerChange,initialSpeed=1,onStartingSpeed}){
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
  const closeOrder=()=>setOrderOpen(false);
  const closeDrawer=()=>{setDrawerOpen(false);drawerButton.current?.focus();};
  useAndroidBack(24,()=>{
    if(orderOpen||!showDrawer)return false;
    closeDrawer();return true;
  });
  const targeting=targetingCopy[locale]??targetingCopy.en;
  const copy=aiUpgradeCopy(locale,upgradeSettings.mode);
  const [summonSummary,prioritySummary,upgradeSummary]=drawerLabels[locale]??drawerLabels.en;
  const speedLabel=startingSpeedCopy(locale)[0],speedValue='×'+initialSpeed.toLocaleString(locale);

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
      <div id={drawerId} className="sr143-drawer-panel" tabIndex={researchGuide==='researchControlsInfo'?-1:undefined} data-open={showDrawer} inert={!showDrawer} aria-hidden={!showDrawer||undefined}>
    <div className="sr74-home-boss-controls" data-short-copy={locale==='ko'||undefined}>
      <button type="button" className="sr67-home-boss-auto" aria-label="보스 자동 소환" aria-pressed={bossAuto} disabled={disabled}
        onClick={()=>setBossAuto(writeBossAutoPreference(!bossAuto))}><span>{locale==='ko'?'자동 소환':'보스 자동 소환'}</span><b>{bossAuto?'ON':'OFF'}</b></button>
      <button type="button" className="sr74-home-boss-priority" aria-label={targeting} aria-pressed={bossPriority} disabled={disabled}
        onClick={()=>setBossPriority(writeBossPriorityPreference(!bossPriority))}><span>{locale==='ko'?'보스 우선':targeting}</span><b>{bossPriority?'ON':'OFF'}</b></button>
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
      <span>{speedLabel}</span><b>{speedValue}</b>
    </button>
      </div>
      <button ref={drawerButton} type="button" className="sr143-drawer-trigger" data-lobby-tutorial-target="battle" aria-expanded={showDrawer}
        aria-controls={drawerId} disabled={disabled} onClick={()=>setDrawerOpen(v=>!v)}>
        <Settings2 size={16} aria-hidden="true"/>
        <strong>{translate('전투 설정',locale)}</strong>
        <span className="sr143-drawer-states" aria-hidden="true">
          <span data-on={bossAuto}><span>{summonSummary}</span><i/></span>
          <span data-on={bossPriority}><span>{prioritySummary}</span><i/></span>
          <span data-on={upgradeSettings.mode!=='manual'} data-mode={upgradeSettings.mode}><span>{upgradeSummary}</span><i/></span>
          <b className="sr183-drawer-speed" data-summary-speed={initialSpeed}>{speedValue}</b>
        </span>
        <span className="sr143-visually-hidden">{translate('자동 소환',locale)} {bossAuto?'ON':'OFF'}, {targeting} {bossPriority?'ON':'OFF'}, {copy.modeLabel} {copy.status}, {speedLabel} {speedValue}</span>
        <ChevronUp className="sr143-drawer-caret" size={16} aria-hidden="true"/>
      </button>
    </div>
    {orderOpen&&<UpgradeOrderV62 order={order} onChange={saveOrder} onClose={closeOrder} maxLevel={maxLevel} locale={locale}/>}
  </div>;
}
export default localized(HomeBattlePreferences);
