// One credit per Seoul calendar day, only on a successful production claim.
const DAY_MS=86400000, SEOUL_OFFSET=9*3600000, ROUND_DAYS=10;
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
export function creditRewardStar(raw,now){
 const state=initial(raw),today=dayNumber(now);
 if(!Number.isSafeInteger(today)||today<0)return state;
 if(!state)return {...(Array.isArray(raw?.discovered)?{discovered:raw.discovered}:{}),startDay:today,claimed:1};
 const index=today-state.startDay;
 if(index<0||index>=ROUND_DAYS)return state;
 const mask=maskOf(state),bit=1<<index;
 return mask&bit?state:{...state,claimed:mask|bit,...(index===ROUND_DAYS-1?{finishedAt:now}:{})};
}
export function rewardStarAppearance(raw,now,{beforeEnding=false}={}){
 const state=initial(raw),mask=maskOf(state),days=Math.max(0,state?dayNumber(now)-state.startDay+1:0);
 const count=mask.toString(2).replace(/0/g,'').length;
 const complete=!beforeEnding&&(days>ROUND_DAYS||Boolean(mask&(1<<(ROUND_DAYS-1))));
 const kind=!complete?'star':mask===ALL_DAYS?'black-hole':(mask&FIRST_HALF)===FIRST_HALF?'neutron':'white-dwarf';
 return {kind,count,day:Math.min(ROUND_DAYS,days),scale:kind==='star'?STAR_SIZE[count]:1,drop:kind==='star'?STAR_DROP[count]:0,color:COLOR[count]};
}


const ENDINGS=new Set(['white-dwarf','neutron','black-hole']);
export function rewardStarReplay(raw,now){
 const state=initial(raw),kind=rewardStarAppearance(state,now).kind;
 if(!state||!ENDINGS.has(kind))return null;
 const endOfWindow=(state.startDay+ROUND_DAYS)*DAY_MS-SEOUL_OFFSET;
 const at=Number.isSafeInteger(state.finishedAt)&&dayNumber(state.finishedAt)===state.startDay+ROUND_DAYS-1?state.finishedAt:endOfWindow;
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
