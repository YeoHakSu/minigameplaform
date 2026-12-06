import {normalizeCampaign} from './campaignV30.js';
import {BASIC,addFollower,growthDay,migrateGrowthV38} from './growthV31.js';
const HOUR=3600000,MINUTE=60000;
const PERIOD={gold:MINUTE,bonusGold:5*MINUTE,relic:MINUTE};
export const storageHours=p=>8+Math.min(16,Math.max(0,Math.floor(Number(p?.storageLevel)||0)));
const mark=(p,k,now)=>{const n=p.production?.[k]??(k==='bonusGold'?p.production?.research:undefined)??p.growth?.timeMark??now;return Number.isFinite(n)?Math.min(n,now):now;};
export function productionInfo(raw,now=Date.now()){
 const p=normalizeCampaign(raw),limit=storageHours(p)*HOUR,elapsed={},marks={},ticks={};
 for(const [key,period] of Object.entries(PERIOD)){
  marks[key]=Math.max(now-(key==='relic'?24*HOUR:limit),mark(p,key,now));
  elapsed[key]=Math.max(0,now-marks[key]);ticks[key]=Math.floor(elapsed[key]/period);
 }
 // Preserve the old five-minute accrual (including time already banked) as gold.
 return {amount:{gold:ticks.gold+ticks.bonusGold,relic:ticks.relic},elapsed,marks,ticks,limit,full:elapsed.gold>=limit||elapsed.bonusGold>=limit||elapsed.relic>=24*HOUR,used:Math.max(elapsed.gold,elapsed.bonusGold),relicLimit:24*HOUR,nextRelic:PERIOD.relic-elapsed.relic%PERIOD.relic};
}
export function claimProduction(raw,now=Date.now()){
 const p=normalizeCampaign(raw),v=productionInfo(p,now);
 p.growth.coins+=v.amount.gold;p.growth.relicTickets+=v.amount.relic;
 p.production=Object.fromEntries(Object.entries(PERIOD).map(([key,period])=>[key,v.marks[key]+v.ticks[key]*period]));
 p.growth.timeMark=now;return p;
}
// Retained only for old callers; UI storage upgrades use the timed lab.
export const storagePrice=level=>50+15*Math.max(0,Math.floor(level));
export function upgradeStorage(raw,now=Date.now()){const p=normalizeCampaign(raw);if(p.storageLevel>=16)return p;const v=productionInfo(p,now);p.production=v.marks;p.storageLevel++;return p;}
export const SHOP_ITEMS=[
['randomFollower','랜덤 기본 부하','부하',300,0,1,'△'],['chosenFollower','선택 기본 부하','부하',800,1,1,'⬡'],['randomShards','랜덤 부하 조각 10개','부하',200,5,10,'◈'],['chosenShards','선택 부하 조각 10개','부하',400,3,10,'◇'],['xp1000','부하 경험치권 1,000','성장',300,0,1000,'⇧'],['xp5000','부하 경험치권 5,000','성장',1400,0,5000,'⇧'],['stone','승천 코어','성장',500,0,1,'✦'],['fusionCore','합성 코어','성장',600,0,1,'◇'],['relic','장비 뽑기권 100장','성장',1500,1,100,'✧'],['gear','장비 뽑기권','성장',800,2,1,'▣'],['startGold','시작 골드 +100','전투',200,0,1,'◉']
].filter(([id])=>['chosenFollower','relic','startGold'].includes(id)).map(([id,name,category,price,limit,amount,icon])=>({id,name,category,price,limit,amount,icon}));
export const shopUsed=(p,id,now=Date.now())=>p.shopDaily?.day===growthDay(now)?Math.max(0,Math.floor(Number(p.shopDaily.counts?.[id])||0)):0;
export const MAX_SHOP_QUANTITY=99;
const shopItem=id=>SHOP_ITEMS.find(item=>item.id===id);
export function shopMaxBuy(p,id,now=Date.now()){
 const item=shopItem(id);
 if(!item)return 0;
 const daily=item.limit?Math.max(0,item.limit-shopUsed(p,id,now)):MAX_SHOP_QUANTITY;
 return Math.max(0,Math.min(MAX_SHOP_QUANTITY,daily,Math.floor(p.growth.coins/item.price)));
}
export function shopBuyQuantity(raw,id,quantity,target,now=Date.now(),random=Math.random){
 const p=normalizeCampaign(raw),item=shopItem(id);
 if(!item||!Number.isSafeInteger(quantity)||quantity<1||quantity>shopMaxBuy(p,id,now))return p;
 const g=p.growth;
 if(id==='chosenFollower'&&!BASIC.some(m=>m.id===target))return p;
 if(id==='chosenFollower'){
  addFollower(g,target);g.followerRecruited++;

 }else switch(id){
  case 'relic':g.relicTickets+=item.amount*quantity;break;
  case 'startGold':p.consumables={...p.consumables,[id]:Math.max(0,Math.floor(Number(p.consumables?.[id])||0))+quantity};break;
  default:return p;
 }
 g.coins-=item.price*quantity;
 const day=growthDay(now),before=shopUsed(p,id,now);
 p.shopDaily={day,counts:{...(p.shopDaily?.day===day?p.shopDaily.counts:{}),[id]:before+quantity}};
 return p;
}
export function shopBuy(raw,id,target,now=Date.now(),random=Math.random){return shopBuyQuantity(raw,id,1,target,now,random);}
export function takeBattleSupplies(raw){const p=normalizeCampaign(raw),items={...p.consumables},boost={gold:p.growth.dungeonStartGold};p.growth.dungeonStartGold=0;if(items.startGold>0){items.startGold--;boost.gold+=100;}p.consumables=items;return {campaign:p,boost};}

// Existing public-test gold and equipment grants remain unchanged. No new RP grants.
export const TEST_WALLET={enabled:true,version:2,gold:2_000_000,relic:20_000};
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
  if(p.testWalletVersion===1){p.growth.coins+=1_000_000;p.growth.relicTickets+=10_000;}
  else{p.growth.coins=Math.max(p.growth.coins,TEST_WALLET.gold);p.growth.relicTickets=Math.max(p.growth.relicTickets,TEST_WALLET.relic);}
  p.testWalletVersion=TEST_WALLET.version;
 }
 return migrateResearchCurrency(p);
}
export function migrateCampaignV38(raw){const p=applyTestWallet(raw);if(p.simplifiedV38)return p;p.growth=migrateGrowthV38(p.growth);p.growth.coins+=p.tickets*100+p.slots.reduce((sum,n)=>sum+15*n*(n+1)/2,0)+Object.values(p.research).reduce((sum,n)=>sum+30*n+15*n*(n-1)/2,0)+(p.job?30+15*(p.research[p.job.id]||0):0)+p.gear.reduce((sum,row)=>sum+row.reduce((s,n,i)=>s+n*100*3**i,0),0);p.tickets=0;p.slots=p.slots.map(()=>0);p.gear=p.gear.map(row=>row.map(()=>0));p.equipped=p.equipped.map(()=>-1);p.research=Object.fromEntries(Object.keys(p.research).map(k=>[k,0]));p.job=null;p.simplifiedV38=true;if(TEST_WALLET.enabled&&!raw?.testWalletVersion&&!raw?.growth?.followers?.length){for(const m of BASIC)if(!p.growth.followers.some(u=>u.type===m.id))addFollower(p.growth,m.id);}return p;}
