import React from 'react';

// Original line icons, held separately from the state badge so locking a
// research never conceals what it does. Same drawing in the tree and dialog.
const icons={
 'stat:damage':'M8.5 15.5 18 6l2-2-1 6-8 8m-5-4 4 4m-5 1 3-3m-4 4 1-1',
 'stat:attackSpeed':'M15 2 7 13h5l-3 9 9-12h-5l2-8ZM4 8h3m-5 4h3',
 'stat:crit':'M12 3v4m0 10v4M3 12h4m10 0h4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 5h.01',
 'stat:critDamage':'m12 3 2.4 5.4 5.6.6-4.3 3.8 1.3 5.7-5-3-5 3 1.3-5.7L4 9l5.6-.6L12 3Zm8 13v4m-2-2h4',
 pierceChance:'M3 16 18 6m-6 0h6v6m-10-1 4 7m-2-9 4 7m-9-1-1 4m0 0 4 .5',
 outerIntercept:'M7 4a9 9 0 1 1-3 3m5 8 5-6m0 0h-3m3 0v3m5-7 2-2M4 4l2 2',
 'stat:maxHp':'M12 21S3 15.5 3 9.5C3 5 8.3 4 12 8c3.7-4 9-3 9 1.5C21 15.5 12 21 12 21Zm-6-9h3l1-2 2 4 2-2h4',
 'stat:regen':'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7V3Z',
 'stat:goldRate':'M4 15h10v4H4v-4Zm2-3h10v3H6v-3Zm2-3h10v3H8V9Zm12-5v4m-2-2h4',
 'stat:goldGain':'m12 3 7 5-2 9-5 4-5-4-2-9 7-5Zm-7 5 7 4 7-4m-7 4v9',
 startGold:'M5 20h14M5 17h7V9H5v8Zm4-11V3m-1 1 1-1 1 1m6 3 4 4-4 4m0-8v8',
 battleSpeed:'m4 6 7 6-7 6V6Zm10 0 7 6-7 6V6Z',
 upgradeCap:'M4 21h16M6 18v-4h3v4m2 0v-7h3v7m2 0V7h3v11m-7-13 4-3 4 3',
 followerDrawDiscount:'M3 5h7l11 11-5 5L4 9 3 5Zm4 2h.01m7 6h5',
 followerDrawExtra:'M4 8h13v12H4V8Zm3-4h11l3 3v10m-10-6v6m-3-3h6',
 slotDrawDiscount:'M3 4h7v7H3V4Zm9 0h7v7h-7V4ZM3 13h7v7H3v-7Zm10 3h8',
 slotDrawExtra:'M3 4h7v7H3V4Zm9 0h7v7h-7V4ZM3 13h7v7H3v-7Zm10 3h8m-4-4v8',
 dailyRewardFollower:'M3 9h18v4H3V9Zm2 4v7h14v-7M12 9v11m0-11C4 9 6 2 9 5l3 4Zm0 0c8 0 6-7 3-4l-3 4Z',
 dailyRewardGold:'M4 17h12v4H4v-4Zm1-4h12v4H5v-4Zm2-4h12v4H7V9Zm8-4h6m-3-3v6',
 storage:'M3 6h18v4H3V6Zm2 4v10h14V10m-10 4h6m-3 0v3',
 time:'M8 2h8M12 2v3m5 1 2-2m0 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-7-4v4l3 2',
 'relic:batch':'M4 5h10v6H4V5Zm0 9h10v6H4v-6Zm14-5v6m-3-3h6',
 'relic:drawCooldown':'M3 8h6m-6 5h4m0 5h4m0-12a7 7 0 1 1 1 13m2-11v4l3 2',
 'relic:capacity':'M3 5h18v15H3V5Zm6 0v15m6-15v15M3 12h18',
 'relic:sale':'M3 5h6l9 9-5 5-9-9-1-5Zm4 3h.01m10 0V4m-2 2h4',
 'relic:quality':'m12 3 3 5 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1 3-5Zm-1.8 8.8L12 14l3-4',
 'relic:extra':'M4 7h16v4H4V7Zm2 4v9h12v-9m-6-4v13m0-13c-6 0-5-6-2-4l2 4Zm0 0c6 0 5-6 2-4l-2 4Z',
 'skill:shockwave':'M5 5a10 10 0 0 0 0 14m14-14a10 10 0 0 1 0 14M8 8a6 6 0 0 0 0 8m8-8a6 6 0 0 1 0 8m-2-4a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
 'skill:gravity':'M19 5l-4 4m.5-3H19v3.5M5 19l4-4m-.5 3H5v-3.5m3.5-9a8 8 0 0 0-3.7 7.9m10.7 6.5a8 8 0 0 0 3.7-7.9M12 12h.01',
 'skill:orbital':'M17 3 7 15m13-10-8 9m2-12L6 11m6 5v2m-6-1-2 3m4-3 1 3m6-6 3 2M4 21h16',
 'skill:barrier':'M12 3 4 6v4c0 5 3 9 8 11 5-2 8-6 8-11V6l-8-3Zm-4 7 4 2 4-2m-4 2v4',
 'skill:repair':'M17 8h4V4m0 4a9 9 0 1 0 0 8m-8-7v6m-3-3h6',
 'skill:amplify':'M5 15h3v5H5v-5Zm6-4h3v9h-3v-9Zm6-5h3v14h-3V6ZM3 10l5-4 4 1 6-4',
 'skill:rapid':'M3 7h5m-3 5h4m-6 5h5m3-12 4 2-4 2m2 1 6 2-6 2m-2 1 4 2-4 2',
};
const combatColor={
 'stat:damage':'#81eaff','stat:attackSpeed':'#81eaff','stat:critDamage':'#e1abff','stat:crit':'#d4aaff',
 pierceChance:'#edaeff',outerIntercept:'#9ee5ff','stat:maxHp':'#79f0ae','stat:regen':'#8aefc1',
 upgradeCap:'#8eeafd','stat:goldRate':'#ffe17a','stat:goldGain':'#f8d999',startGold:'#ffd787',
 battleSpeed:'#95caff',storage:'#8aefda',dailyRewardGold:'#ffe17a',dailyRewardFollower:'#eacd81',time:'#aacdff',followerDrawDiscount:'#eacd81',followerDrawExtra:'#baadff',slotDrawDiscount:'#78e3db',slotDrawExtra:'#e4a9ff',
};
const equipmentColor={
 'relic:batch':'#97c8ff','relic:drawCooldown':'#83e1ff','relic:capacity':'#92dfeb','relic:sale':'#ffcf82',
 'relic:quality':'#d6afff','relic:extra':'#a8f7cd',
};
const artId=id=>id.replace(/^boost:/,'stat:');
export const researchInk=(id,skills)=>combatColor[artId(id)]??equipmentColor[id]??skills.find(skill=>skill.tech===id)?.ink??'#80dfff';
export function ResearchGlyph({id,className}) {
 return <svg className={className} data-lab-glyph={id} viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor"
   strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
  <path d={icons[artId(id)]??'M12 3 21 12 12 21 3 12 12 3Z'}/>
 </svg>;
}
export function ResearchLock(){
 return <svg viewBox="0 0 14 14" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" focusable="false">
  <rect x="3" y="6" width="8" height="6" rx="1.35"/><path d="M5 6V4a2 2 0 0 1 4 0v2m-2 2.5v1"/>
 </svg>;
}
