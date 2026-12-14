import {DAILY_REWARD_GOLD_INTERVAL_MINUTES,dailyRewardPayout} from './dailyRewardResearch.js';
import {creditRewardStar} from './rewardStarGrowth.js';
import {normalizeCampaign} from './campaignV30.js';
import {GACHA_COST,BASIC,addFollower,growthDay,migrateGrowthV38} from './growthV31.js';
import {readLabSchedule,labTechLevel} from './labV50.js';
const HOUR=3600000,MINUTE=60000;
const PERIOD={gold:DAILY_REWARD_GOLD_INTERVAL_MINUTES*MINUTE,bonusGold:5*MINUTE,relic:MINUTE};
export const STORAGE_BASE_HOURS=8,STORAGE_MINUTES_PER_LEVEL=30;
export const storageHours=p=>{
 const level=Math.max(0,Math.min(30,Math.floor(Number(p?.storageLevel)||0)));
 return STORAGE_BASE_HOURS+level*STORAGE_MINUTES_PER_LEVEL/60;
};
const mark=(p,k,now)=>{const n=p.production?.[k]??(k==='bonusGold'?p.production?.research:undefined)??p.growth?.timeMark??now;return Number.isFinite(n)?Math.min(n,now):now;};
export function productionInfo(raw,now=Date.now()){
 const p=normalizeCampaign(raw),limit=Math.round(storageHours(p)*HOUR),elapsed={},marks={},ticks={};
 for(const [key,period] of Object.entries(PERIOD)){
  marks[key]=Math.max(now-(key==='relic'?24*HOUR:limit),mark(p,key,now));
  elapsed[key]=Math.max(0,now-marks[key]);ticks[key]=Math.floor(elapsed[key]/period);
 }
 // Keep the old five-minute clock for existing star progression, while gold uses its independent payout interval.
 const payout=dailyRewardPayout(p,marks,ticks,PERIOD,now);
 return {amount:payout.amount,ticketProgress:payout.ticketProgress,elapsed,marks,ticks,limit,full:elapsed.gold>=limit||elapsed.bonusGold>=limit||elapsed.relic>=24*HOUR,used:Math.max(elapsed.gold,elapsed.bonusGold),relicLimit:24*HOUR,nextRelic:payout.nextTicketMs};
}
// Display newly banked minutes only; the animation and payout use their own clocks.
export function productionDisplayMinutes(p,elapsed,now=Date.now()){
 const since=Number.isFinite(p?.productionClaimedAtV168)?Math.max(0,now-p.productionClaimedAtV168):Infinity;
 return Math.floor(Math.max(0,Math.min(elapsed,since))/MINUTE);
}
export function claimProduction(raw,now=Date.now()){
 const p=normalizeCampaign(raw),v=productionInfo(p,now);
 p.dailyFollowerProgressV190=v.ticketProgress;
 p.growth.coins+=v.amount.gold;p.growth.followerEggShards=Math.min(Number.MAX_SAFE_INTEGER,p.growth.followerEggShards+v.amount.follower);
 p.production=Object.fromEntries(Object.entries(PERIOD).map(([key,period])=>[key,key==='relic'?now:v.marks[key]+v.ticks[key]*period]));
 // Gold, bonus gold and relics accumulate in parallel; credit the paid time once.
 if(v.amount.gold||v.amount.follower){
  p.rewardStarV164=creditRewardStar(p.rewardStarV164,now,Math.max(v.ticks.gold*DAILY_REWARD_GOLD_INTERVAL_MINUTES,v.ticks.bonusGold*5,v.ticks.relic));
  p.productionClaimedAtV168=now;
 }
 p.growth.timeMark=now;return p;
}
// Retained only for old callers; UI storage upgrades use the timed lab.
export const storagePrice=level=>50+15*Math.max(0,Math.floor(level));
export function upgradeStorage(raw,now=Date.now()){const p=normalizeCampaign(raw);if(p.storageLevel>=30)return p;const v=productionInfo(p,now);p.production=v.marks;p.storageLevel++;return p;}
export const SHOP_ITEMS=[
 {id:'chosenFollower',name:'선택 기본 부하',category:'followers',price:800,limit:1,amount:1,icon:'fleetPick'},
 {id:'relicSmall',name:'장비 뽑기권 25장',category:'equipment',price:450,limit:3,amount:25,icon:'ticket'},
 {id:'relic',name:'장비 뽑기권 100장',category:'equipment',price:1500,limit:1,amount:100,icon:'crate'},
 {id:'startGold',name:'시작 골드 +100',category:'battle',price:200,limit:0,amount:100,icon:'coin'},
 {id:'startGoldLarge',name:'시작 골드 +300',category:'battle',price:550,limit:2,amount:300,icon:'safe'},
 {id:'researchTime',name:'연구 가속 30초',category:'research',price:120,limit:3,amount:30_000,icon:'chip'},
];
export const shopUsed=(p,id,now=Date.now())=>p.shopDaily?.day===growthDay(now)?Math.max(0,Math.floor(Number(p.shopDaily.counts?.[id])||0)):0;
export const MAX_SHOP_QUANTITY=99;
const shopItem=id=>SHOP_ITEMS.find(item=>item.id===id);
export const shopResearchRemainingMs=(p,now)=>{const active=readLabSchedule(p).active;return active&&active.level===labTechLevel(p,active.id)+1?Math.max(0,active.endsAt-now):0;};
export function shopMaxBuy(p,id,now=Date.now()){
 const item=shopItem(id);
 if(!item)return 0;
 const daily=item.limit?Math.max(0,item.limit-shopUsed(p,id,now)):MAX_SHOP_QUANTITY;
 const research=id==='researchTime'?Math.floor(shopResearchRemainingMs(p,now)/item.amount):MAX_SHOP_QUANTITY;
 return Math.max(0,Math.min(MAX_SHOP_QUANTITY,daily,research,Math.floor(p.growth.coins/item.price)));
}
export function shopBuyQuantity(raw,id,quantity,target,now=Date.now()){
 const p=normalizeCampaign(raw),item=shopItem(id);
 if(!item||!Number.isSafeInteger(quantity)||quantity<1||quantity>shopMaxBuy(p,id,now))return p;
 const g=p.growth;
 if(id==='chosenFollower'&&!BASIC.some(m=>m.id===target))return p;
 switch(id){
  case 'chosenFollower':addFollower(g,target);g.followerRecruited++;break;
  case 'relic':case 'relicSmall':g.relicTickets+=item.amount*quantity*GACHA_COST;break;
  case 'startGold':case 'startGoldLarge':p.consumables={...p.consumables,[id]:Math.max(0,Math.floor(Number(p.consumables?.[id])||0))+quantity};break;
  case 'researchTime':p.labV50={...p.labV50,active:{...p.labV50.active,endsAt:p.labV50.active.endsAt-item.amount*quantity}};break;
  default:return p;
 }
 g.coins-=item.price*quantity;
 const day=growthDay(now),before=shopUsed(p,id,now);
 p.shopDaily={day,counts:{...(p.shopDaily?.day===day?p.shopDaily.counts:{}),[id]:before+quantity}};
 return p;
}
export function shopBuy(raw,id,target,now=Date.now()){return shopBuyQuantity(raw,id,1,target,now);}
export const nextDungeonGold=p=>p.growth.dungeonStartGold||p.growth.dungeonStartGoldQueue?.[0]||0;
export function takeBattleSupplies(raw){
 const p=normalizeCampaign(raw),items={...p.consumables},boost={gold:nextDungeonGold(p)};
 if(p.growth.dungeonStartGold)p.growth.dungeonStartGold=0;else p.growth.dungeonStartGoldQueue.shift();
 for(const id of ['startGoldLarge','startGold']){if(items[id]>0){items[id]--;boost.gold+=shopItem(id).amount;break;}}
 p.consumables=items;return {campaign:p,boost};
}

// Existing public-test gold and equipment grants remain unchanged. No new RP grants.
export const TEST_WALLET={enabled:false,version:2,gold:2_000_000,relic:20_000};
const retiredCostPay=job=>job?.id==='cost'&&Number.isSafeInteger(job.level)&&job.level>=1&&job.level<=10&&Number.isSafeInteger(job.paid)&&job.paid>=0&&job.paid<=75+25*(job.level-1)?job.paid:0;
function migrateResearchCurrency(p){
 if(p.researchCurrencyMigratedV59)return p;
 const lab=p.labV50,points=Number.isFinite(p.currency)?p.currency:0;
 let retiredResearchRefund=0;
 if(lab&&typeof lab==='object'){
  p.labV50={...lab};delete p.labV50.cost;
  if(lab.active?.id==='cost'){
   retiredResearchRefund=retiredCostPay(lab.active)+(lab.queued?.level===lab.active.level+1?retiredCostPay(lab.queued):0);
   p.labV50.active=null;p.labV50.queued=null;
  }else if(lab.queued?.id==='cost')p.labV50.queued=null;
 }
 p.growth.coins+=points+retiredResearchRefund;
 p.currency=0;p.researchData=0;
 p.researchCurrencyMigratedV59={points,retiredResearchRefund};
 return p;
}
export function applyTestWallet(raw){
 const p=normalizeCampaign(raw);
 if(TEST_WALLET.enabled&&p.testWalletVersion!==TEST_WALLET.version){
  if(p.testWalletVersion===1){p.growth.coins+=1_000_000;p.growth.relicTickets+=10_000*GACHA_COST;}
  else{p.growth.coins=Math.max(p.growth.coins,TEST_WALLET.gold);p.growth.relicTickets=Math.max(p.growth.relicTickets,TEST_WALLET.relic*GACHA_COST);}
  p.testWalletVersion=TEST_WALLET.version;
 }
 return migrateResearchCurrency(p);
}
export function migrateCampaignV38(raw){const p=applyTestWallet(raw);if(p.simplifiedV38)return p;p.growth=migrateGrowthV38(p.growth);p.growth.coins+=p.tickets*100+p.slots.reduce((sum,n)=>sum+15*n*(n+1)/2,0)+Object.values(p.research).reduce((sum,n)=>sum+30*n+15*n*(n-1)/2,0)+(p.job?30+15*(p.research[p.job.id]||0):0)+p.gear.reduce((sum,row)=>sum+row.reduce((s,n,i)=>s+n*100*3**i,0),0);p.tickets=0;p.slots=p.slots.map(()=>0);p.gear=p.gear.map(row=>row.map(()=>0));p.equipped=p.equipped.map(()=>-1);p.research=Object.fromEntries(Object.keys(p.research).map(k=>[k,0]));p.job=null;p.simplifiedV38=true;if(!raw?.testWalletVersion&&p.runs===0&&p.clear.length===0&&p.growth.followers.length===0)addFollower(p.growth,'red');return p;}
