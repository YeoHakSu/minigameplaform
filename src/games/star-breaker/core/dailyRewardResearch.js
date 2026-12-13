export const DAILY_REWARD_GOLD_TECH='dailyRewardGold';
export const DAILY_REWARD_FOLLOWER_TECH='dailyRewardFollower';
export const DAILY_REWARD_TECHS=[DAILY_REWARD_GOLD_TECH,DAILY_REWARD_FOLLOWER_TECH];
export const DAILY_REWARD_CAP=50;
export const DAILY_REWARD_GOLD_INTERVAL_MINUTES=2;
export const DAILY_FOLLOWER_REWARD_CAP=20;
const capFor=id=>id===DAILY_REWARD_FOLLOWER_TECH?DAILY_FOLLOWER_REWARD_CAP:DAILY_REWARD_CAP;
export const dailyRewardLevel=(n,id)=>Number.isFinite(n)?Math.max(0,Math.min(capFor(id),Math.floor(n))):0;
export const dailyRewardCost=level=>level>0?100+20*(dailyRewardLevel(level)-1):0;
export const dailyRewardResearchMinutes=level=>10*dailyRewardLevel(level);
export const followerRewardIntervalMs=level=>1_200_000-30_000*dailyRewardLevel(level,DAILY_REWARD_FOLLOWER_TECH);
export const dailyRewardDisplayedRate=(tech,level)=>tech===DAILY_REWARD_GOLD_TECH?60+dailyRewardLevel(level):followerRewardIntervalMs(level)/1000;

// A gold completion applies to future full minute ticks. Tickets keep their
// progress when the interval changes, with each segment using its own rate.
export function recordDailyRewardRate(raw,id,at,level){
 const rate={at,level:dailyRewardLevel(level,id)};
 return {...raw,[id]:[...dailyRewardRates(raw?.[id],id).filter(x=>x.at<at),rate].slice(-64)};
}
function dailyRewardRates(raw,id){
 return (Array.isArray(raw)?raw:[]).slice(-64).filter(x=>Number.isSafeInteger(x?.at)&&x.at>=0&&Number.isInteger(x.level)&&x.level>=0)
  .map(x=>({...x,level:dailyRewardLevel(x.level,id)})).sort((a,b)=>a.at-b.at);
}
export function dailyRewardPayout(campaign,marks,ticks,periods,now){
 const g=DAILY_REWARD_GOLD_TECH,f=DAILY_REWARD_FOLLOWER_TECH;
 const goldRates=dailyRewardRates(campaign.dailyRewardRatesV190?.[g],g);
 let prev=0,level=goldRates.length?0:dailyRewardLevel(campaign.labV50?.[g],g),gold=60*ticks.gold;
 for(const step of goldRates){
  const before=Math.max(0,Math.min(ticks.gold,Math.floor((step.at-marks.gold)/periods.gold)));
  gold+=(before-prev)*level;prev=before;level=step.level;
 }
 gold+=(ticks.gold-prev)*level;
 const ticketRates=dailyRewardRates(campaign.dailyRewardRatesV190?.[f],f);
 const saved=campaign.dailyFollowerProgressV190;
 let progress=Number.isFinite(saved)&&saved>=0&&saved<1&&now-marks.relic<24*60*60*1000?saved:0;
 let cursor=marks.relic;
 level=ticketRates.length?0:dailyRewardLevel(campaign.labV50?.[f],f);
 for(const step of ticketRates){
  if(step.at>now)break;
  const edge=Math.max(cursor,step.at);
  progress+=(edge-cursor)/followerRewardIntervalMs(level);
  cursor=edge;level=step.level;
 }
 progress+=(now-cursor)/followerRewardIntervalMs(level);
 // Remove only floating point noise at an exact ticket boundary.
 const follower=Math.floor(progress+1e-10),ticketProgress=Math.max(0,progress-follower);
 return {amount:{gold,follower},ticketProgress,nextTicketMs:Math.ceil((1-ticketProgress)*followerRewardIntervalMs(level)-1e-6)};
}
