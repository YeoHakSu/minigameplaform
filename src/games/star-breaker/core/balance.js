import {compactAmount} from '../../../walletAmountsV58.js';
// Shared balance rules. Keep guide, simulation and UI in sync.
export const FIRST_BOSS_TIME=60, BOSS_INTERVAL=30, SYNERGY_LEVEL=15;
export const CAPTURE_BASE=5, CAPTURE_STEP=4, GOLD_BONUS_CAP=2, HEAL_HP_CAP=.04;
export const RANK_ATTACK={triangle:1,square:3.5,pentagon:11,hexagon:32};
export const RANK_SPECIAL={triangle:1,square:2.5,pentagon:5,hexagon:9};
export const MATERIAL_XP_VALUES={triangle:100,square:250,pentagon:600,hexagon:1500};
export function capturePrice(n){n=Math.max(0,Math.floor(n||0));return Math.ceil(CAPTURE_BASE+CAPTURE_STEP*n+.2*Math.max(0,n-10)**2);}

export function openingProgress(elapsed,unlockAt){return unlockAt==null?0:Math.max(0,Math.min(1,(elapsed-unlockAt)/90));}
export function enemyInterval(t,unlockAt,base=.4){const density=t<20?.55:t<40?.8:t<80?1:1.15;const normal=Math.max(.28,base*Math.pow(.88,Math.floor(t/15)))/density;const opening=1.02-.23*Math.min(1,t/100);return Math.max(normal,opening*(1-openingProgress(t,unlockAt)));}
export function enemyScales(t,unlockAt){const stage=t/15,b=openingProgress(t,unlockAt),after=unlockAt==null?0:Math.max(0,t-unlockAt);const hp=1+Math.floor(Math.max(0,Math.min(t,60))/30)+Math.floor(after/30)+Math.floor(Math.pow(after/120,1.5));return {hp:Math.round(1+(hp-1)*b),speed:.45+(Math.min(2,1+stage*.033)-.45)*b,damage:.125+(1+stage*.085-.125)*b};}
// Sample the existing progression curve once per defeated boss. The current
// fight clock and recruitment state cannot raise ordinary enemy strength.
export function campaignEnemyTier(bossKills){
 const defeated=Math.min(6,Math.max(0,Math.floor(Number(bossKills)||0)));
 const tierTime=FIRST_BOSS_TIME+defeated*BOSS_INTERVAL;
 const scales=enemyScales(tierTime,FIRST_BOSS_TIME);
 // Keep the opening HP, then soften only the HP added after a boss kill.
 scales.hp=1+(scales.hp-1)*.8;
 return {scales,typeProgress:openingProgress(tierTime,FIRST_BOSS_TIME)};
}
export function bossScale(stage,unlocked){return !unlocked?.15:stage===1?.48:1;}
export function openingBossHealth(stage,unlockAt,t){const hp=bossHealth(stage),p=openingProgress(t,unlockAt),easy=Math.min(150,Math.round(hp*.4));return Math.round(easy+(hp-easy)*p);}
export function openingGoldMultiplier(t,unlockAt){return 2-openingProgress(t,unlockAt);}
export function specialValue(id,m){const bases={red:30,orange:25,yellow:25,green:1.2,blue:30,purple:50};const caps={red:150,orange:90,blue:80,purple:150};return Math.min(caps[id]??Infinity,(bases[id]||0)*m);}
export function goldBonus(raw){return Math.max(0,Math.min(GOLD_BONUS_CAP,raw));}
export function healBonus(raw,maxHp){return Math.max(0,Math.min(raw,Math.max(0,maxHp)*HEAL_HP_CAP));}

// Visual ranks are tied to elapsed simulation time, not frame rate or player speed.
export function threatTier(t){return Math.min(5,Math.max(0,Math.floor((t-60)/90)));}
export function lateThreat(t){return 1+Math.max(0,t-150)/480;}
export function coreVisualTier(upgrades){return Math.max(0,Math.floor(Object.values(upgrades||{}).reduce((a,b)=>a+Math.max(0,Number(b)||0),0)/100));}
export function coreEvolutionHp(tier){return 100*Math.max(0,Math.floor(Number(tier)||0));}
export function hpLabel(hp){const n=Math.max(0,Math.ceil(Number(hp)||0));return compactAmount(n)??String(n);}

export const COMBAT_SCALE_VERSION=1;
export const CORE_BASE_DAMAGE=1,CORE_DAMAGE_STEP=1,FLEET_BASE_DAMAGE=1;
export const ENEMY_BASE_HP=Object.freeze({normal:1,fast:1,tank:3,boss:25});
export function coreBaseDamage(upgrades=0){return CORE_BASE_DAMAGE+CORE_DAMAGE_STEP*Math.max(0,Math.floor(upgrades||0));}
// Round once before revival multiplication so each revival always doubles outgoing damage.
export function coreHitDamage(base,reward=1,life=1){return Math.max(1,base*reward)*life;}
export function enemyHealth(type,t,unlockAt){return Math.max(1,Math.round((ENEMY_BASE_HP[type]??1)*enemyScales(t,unlockAt).hp));}
export function bossHealth(stage){stage=Math.max(1,Math.floor(stage||1));return Math.round(50*Math.pow(1.5,stage-1));}
export function damageLabel(value){if(value>=1000)return hpLabel(value);return String(Number(Math.max(0,value).toFixed(1)));}

export const BOSSES_PER_CHAPTER=7;
export const BOSS_ORDER=Object.freeze(['red','orange','yellow','green','blue','indigo','purple']);
export const INDIGO_BOSS=Object.freeze({name:'남색',hex:'#6266dc'});
export function chapterNumber(kills){return 1+Math.floor(Math.max(0,kills||0)/BOSSES_PER_CHAPTER);}
export function chapterProgress(kills){return Math.max(0,kills||0)%BOSSES_PER_CHAPTER;}
export function chapterPalette(chapter){const hues=[220,280,164,18,326,195,48];const h=hues[(chapter-1)%hues.length];return {base:chapter===1?'#090f20':`hsl(${h},55%,8%)`,glow:`hsl(${h},63%,19%)`,grid:`hsla(${h},75%,66%,.13)`,star:`hsla(${h},80%,85%,.37)`};}

export function chapterLabel(n,locale='ko'){const labels={ko:'챕터 ',en:'Chapter ',es:'Capítulo ',fr:'Chapitre ',de:'Kapitel ',pt:'Capítulo '};return locale==='ja'||locale==='zh-CN'?'第'+n+'章':(labels[locale]||labels.en)+n;}

// Opening density is capped by a gradual ten-minute ramp, independent of recruitment unlock.
export const MIN_ENEMY_INTERVAL=.28/1.15;
export function tunedEnemyInterval(t,unlockAt,base=.4,bossAlive=false){const time=Math.max(0,t);const openingFloor=time<=240?1.8-time/240:.8-(.8-MIN_ENEMY_INTERVAL)*Math.min(1,(time-240)/360);const recruitFloor=2.2*(1-openingProgress(time,unlockAt));return Math.max(MIN_ENEMY_INTERVAL,openingFloor,recruitFloor,enemyInterval(time,unlockAt,base)/2)*(bossAlive?2:1);}

// Fifth-stage hard encounters are lighter than tenth-stage very hard encounters.
// Keep stage 1 identical apart from its starting combat gold.
export function campaignStageDifficulty(stage){
 if(!Number.isInteger(stage)||stage<5)return 'normal';
 return stage%10===0?'very-hard':stage%10===5?'hard':'normal';
}
export const isHardCampaignStage=stage=>campaignStageDifficulty(stage)!=='normal';
export function campaignDifficultySpawnFactor(stage){
 const difficulty=campaignStageDifficulty(stage);
 if(difficulty==='normal')return 1;
 const bracket=Math.min(5,Math.ceil(Math.ceil(stage/10)/2));
 return (10+bracket*(difficulty==='very-hard'?2:1))/10;
}
export function campaignPressure(rawStage=1){
 const stage=Math.max(1,Math.min(500,Math.floor(Number(rawStage)||1)));
 return campaignReferencePressure(stage,true);
}
export const campaignBaseRegularDensity=stage=>1+.70*Math.max(0,Math.min(1,(stage-4)/96));
export function campaignReferencePressure(stage,capDensity=false){
 const early=Math.min(99,stage-1)/99,late=Math.max(0,stage-100)/400;
 const difficulty=campaignStageDifficulty(stage),hard=difficulty!=='normal';
 const density=campaignBaseRegularDensity(stage)+(capDensity?0:1.15*late**.85);
 return {
  hard,
  density:density*campaignDifficultySpawnFactor(stage),
  enemyHp:1+.75*early**1.6+.70*late,
  enemyDamage:1+.40*early**1.5+.40*late,
  bossHp:1+.42*early**1.6+.45*late,
  bossDamage:1+.25*early**1.5+.30*late
 };
}


// Two independent geometric progressions. Keep the existing first-red
// and Stage 100 density anchors, and the first-stage red/purple endpoints.
export const CAMPAIGN_REGULAR_SPAWN_RATE=1.5;
const CAMPAIGN_RATE_CAP_STAGE=100;
const RED_INTERVAL=tunedEnemyInterval(FIRST_BOSS_TIME,0,.4,true);
const PURPLE_INTERVAL=tunedEnemyInterval(FIRST_BOSS_TIME+6*BOSS_INTERVAL,0,.4,true);
const FIRST_RED_RATE=CAMPAIGN_REGULAR_SPAWN_RATE/7;
const CAP_RED_RATE=campaignBaseRegularDensity(CAMPAIGN_RATE_CAP_STAGE)/RED_INTERVAL;
export const CAMPAIGN_RATE_STEP=(CAP_RED_RATE/FIRST_RED_RATE)**(1/(CAMPAIGN_RATE_CAP_STAGE-1));
export const CAMPAIGN_BOSS_WINDOW_RATE_STEP=(RED_INTERVAL/PURPLE_INTERVAL)**(1/6);

export function campaignBaseRegularSpawnRate(stage,bossKills=0){
 const n=Math.max(1,Math.min(CAMPAIGN_RATE_CAP_STAGE,Math.floor(Number(stage)||1)));
 const phase=Math.max(0,Math.min(6,Math.floor(Number(bossKills)||0)));
 return FIRST_RED_RATE*CAMPAIGN_RATE_STEP**(n-1)*CAMPAIGN_BOSS_WINDOW_RATE_STEP**phase;
}
export function campaignEffectiveRegularDensity(stage){
 return campaignBaseRegularSpawnRate(stage)*RED_INTERVAL;
}
export function campaignBaseRegularSpawnInterval(stage,openingInterval,bossAlive=false,batch=1,bossKills=0){
 // Keep the introductory pre-boss tutorial wave and its existing cap;
 // all seven boss windows use the named phase's constant rate.
 if(stage===1&&!bossAlive&&bossKills===0)return Math.max(openingInterval,2.4)/CAMPAIGN_REGULAR_SPAWN_RATE;
 return batch*(bossAlive?1:.5)/campaignBaseRegularSpawnRate(stage,bossKills);
}
export function campaignRegularSpawnInterval(stage,openingInterval,bossAlive=false,batch=1,bossKills=0){
 return campaignBaseRegularSpawnInterval(stage,openingInterval,bossAlive,batch,bossKills)/campaignDifficultySpawnFactor(stage);
}
export const stageOneRegularEnemyCap=bossAlive=>Math.floor((bossAlive?3:8)*CAMPAIGN_REGULAR_SPAWN_RATE);
