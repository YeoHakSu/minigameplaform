// Calendar-day participation determines the ending; paid minutes determine visible growth.
const DAY_MS=86400000, SEOUL_OFFSET=9*3600000, ROUND_DAYS=10;
export const REWARD_STAR_STEP_MINUTES=4*60, REWARD_STAR_MAX_STAGE=60;
const MAX_MINUTES=REWARD_STAR_STEP_MINUTES*REWARD_STAR_MAX_STAGE;
const FIRST_HALF=0b11111, ALL_DAYS=0b1111111111;
const dayNumber=now=>Math.floor((now+SEOUL_OFFSET)/DAY_MS);
const initial=state=>Number.isSafeInteger(state?.startDay)&&state.startDay>=0?state:null;
const maskOf=state=>Number.isInteger(state?.claimed)?state.claimed&ALL_DAYS:0;
const STAR_SIZE=[.18,.48,.77,1.08,1.40,1.72,2.04,2.38,2.72,3.08,3.45];
const STAR_DROP=[0,0,4,12,23,36,52,64,77,90,104];
// Color is presentation, not an additional ending or eligibility threshold.
const COLOR=[
 [0.49,0.72,1.00],[0.54,0.76,1.00],[0.67,0.81,1.00],
 [0.93,0.92,1.00],[1.00,0.96,0.79],[1.00,0.89,0.63],
 [1.00,0.77,0.47],[1.00,0.63,0.35],[1.00,0.51,0.30],
 [1.00,0.42,0.28],[1.00,0.33,0.25],
];
const creditedDates=mask=>mask.toString(2).replace(/0/g,'').length;
const validFinish=(state)=>Number.isSafeInteger(state?.finishedAt)&&dayNumber(state.finishedAt)===state.startDay+ROUND_DAYS-1;
const hasMinuteProgress=state=>Number.isSafeInteger(state?.earnedMinutes)&&state.earnedMinutes>=0;
// Existing saves have no minute history; preserve their previous size instead of shrinking.
const accumulatedMinutes=state=>hasMinuteProgress(state)?Math.min(MAX_MINUTES,state.earnedMinutes):creditedDates(maskOf(state))*24*60;
const minutesOf=value=>Number.isFinite(value)?Math.min(24*60,Math.max(0,Math.floor(value))):0;
const between=(a,b,t)=>a+(b-a)*t;
export function creditRewardStar(raw,now,paidMinutes=0){
 const state=initial(raw),today=dayNumber(now),minutes=minutesOf(paidMinutes);
 if(!Number.isSafeInteger(today)||today<0||minutes===0)return raw;
 if(!state)return {...(Array.isArray(raw?.discovered)?{discovered:raw.discovered}:{}),startDay:today,claimed:1,earnedMinutes:minutes};
 const index=today-state.startDay,mask=maskOf(state),bit=1<<index;
 if(index<0||index>=ROUND_DAYS||validFinish(state)||(!hasMinuteProgress(state)&&(mask&(1<<(ROUND_DAYS-1)))))return state;
 const earnedMinutes=Math.min(MAX_MINUTES,accumulatedMinutes(state)+minutes);
 return {...state,claimed:mask|bit,earnedMinutes,...(index===ROUND_DAYS-1&&earnedMinutes===MAX_MINUTES?{finishedAt:now}:{})};
}
export function rewardStarAppearance(raw,now,{beforeEnding=false}={}){
 const state=initial(raw),mask=maskOf(state),days=Math.max(0,state?dayNumber(now)-state.startDay+1:0);
 const count=creditedDates(mask);
 const complete=!beforeEnding&&(days>ROUND_DAYS||validFinish(state)||(!hasMinuteProgress(state)&&Boolean(mask&(1<<(ROUND_DAYS-1)))));
 const kind=!complete?'star':mask===ALL_DAYS?'black-hole':(mask&FIRST_HALF)===FIRST_HALF?'neutron':'white-dwarf';
 const earnedMinutes=accumulatedMinutes(state),growthStage=Math.floor(earnedMinutes/REWARD_STAR_STEP_MINUTES);
 const point=growthStage/6,lo=Math.floor(point),hi=Math.min(10,lo+1),t=point-lo;
 return {kind,count,day:Math.min(ROUND_DAYS,days),growthStage,earnedMinutes,scale:kind==='star'?between(STAR_SIZE[lo],STAR_SIZE[hi],t):1,drop:kind==='star'?between(STAR_DROP[lo],STAR_DROP[hi],t):0,color:COLOR[lo].map((c,i)=>between(c,COLOR[hi][i],t))};
}


const ENDINGS=new Set(['white-dwarf','neutron','black-hole']);
export function rewardStarReplay(raw,now){
 const state=initial(raw),kind=rewardStarAppearance(state,now).kind;
 if(!state||!ENDINGS.has(kind))return null;
 const endOfWindow=(state.startDay+ROUND_DAYS)*DAY_MS-SEOUL_OFFSET;
 const at=validFinish(state)?state.finishedAt:endOfWindow;
 const left=Math.max(0,at+2*DAY_MS-now);
 return {kind,ready:left===0,daysLeft:Math.ceil(left/DAY_MS)};
}
export function restartRewardStar(raw,now){
 const status=rewardStarReplay(raw,now);
 if(!status?.ready)return raw;
 const discovered=[...new Set([...(Array.isArray(raw.discovered)?raw.discovered.filter(v=>ENDINGS.has(v)):[]),status.kind])];
 // A new window starts on the next successful receipt, not during the button tap.
 return {discovered};
}
