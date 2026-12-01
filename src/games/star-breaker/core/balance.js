// Shared balance rules. Keep guide, simulation and UI in sync.
export const FIRST_BOSS_TIME=60, BOSS_INTERVAL=30, SYNERGY_LEVEL=15;
export const CAPTURE_BASE=50, CAPTURE_STEP=40, GOLD_BONUS_CAP=2, HEAL_HP_CAP=.04;
export const RANK_ATTACK={triangle:1,square:3.5,pentagon:11,hexagon:32};
export const RANK_SPECIAL={triangle:1,square:2.5,pentagon:5,hexagon:9};
export const MATERIAL_XP_VALUES={triangle:100,square:250,pentagon:600,hexagon:1500};
export function capturePrice(n){n=Math.max(0,Math.floor(n||0));return CAPTURE_BASE+CAPTURE_STEP*n+2*Math.max(0,n-10)**2;}
export function bodyDamageBonus(level){return Math.min(.35,Math.max(0,(level||1)-1)*.01);}
export function openingProgress(elapsed,unlockAt){return unlockAt==null?0:Math.max(0,Math.min(1,(elapsed-unlockAt)/90));}
export function enemyInterval(t,unlockAt,base=.4){const density=t<20?.55:t<40?.8:t<80?1:1.15;const normal=Math.max(.28,base*Math.pow(.88,Math.floor(t/15)))/density;const opening=1.02-.23*Math.min(1,t/100);return Math.max(normal,opening*(1-openingProgress(t,unlockAt)));}
export function enemyScales(t,unlockAt){const stage=t/15,b=openingProgress(t,unlockAt);return {hp:(1+stage*(.045+.105*b)+Math.max(0,stage-20)*.04)*Math.pow(1.18,Math.max(0,(stage-12)/8))*lateThreat(t),speed:Math.min(2,.78+.22*b+stage*.033),damage:.54+.46*b+stage*.085};}
export function bossScale(stage,unlocked){return stage===1?.48:!unlocked?.65:1;}
export function specialValue(id,m){const bases={red:30,orange:25,yellow:25,green:1.2,blue:30,purple:50};const caps={red:150,orange:90,blue:80,purple:150};return Math.min(caps[id]??Infinity,(bases[id]||0)*m);}
export function goldBonus(raw){return Math.max(0,Math.min(GOLD_BONUS_CAP,raw));}
export function healBonus(raw,maxHp){return Math.max(0,Math.min(raw,Math.max(0,maxHp)*HEAL_HP_CAP));}

// Visual ranks are tied to elapsed simulation time, not frame rate or player speed.
export function threatTier(t){return Math.min(5,Math.max(0,Math.floor((t-60)/90)));}
export function lateThreat(t){return 1+Math.max(0,t-150)/480;}
export function coreVisualTier(upgrades,level,revives){return Math.min(5,Math.max(0,Math.floor(((upgrades?.damage||0)+(upgrades?.attackSpeed||0)+(upgrades?.piercing||0))/3)+Math.floor((level||1)/15)+2*(revives||0)));}
export function hpLabel(hp){const n=Math.max(0,Math.ceil(hp));if(n<1000)return String(n);for(const [v,s] of [[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']])if(n>=v)return (n/v).toFixed(n/v<10?1:0).replace(/\.0$/,'')+s;return String(n);}
