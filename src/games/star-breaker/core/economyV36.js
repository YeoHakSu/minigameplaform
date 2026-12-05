import {normalizeCampaign} from './campaignV30.js';
import {BASIC,FOLLOWERS,AREA_CHIPS,addFollower,rollColor,XP_TICKETS,growthDay,migrateGrowthV38} from './growthV31.js';
const HOUR=3600000,MINUTE=60000;
const PERIOD={gold:MINUTE,research:5*MINUTE,relic:MINUTE};
export const storageHours=p=>8+Math.min(16,Math.max(0,Math.floor(Number(p?.storageLevel)||0)));
const mark=(p,k,now)=>{const n=p.production?.[k]??p.growth?.timeMark??now;return Number.isFinite(n)?Math.min(n,now):now;};
export function productionInfo(raw,now=Date.now()){const p=normalizeCampaign(raw),limit=storageHours(p)*HOUR,elapsed={},marks={},amount={};for(const k of Object.keys(PERIOD)){marks[k]=Math.max(now-(k==='relic'?24*HOUR:limit),mark(p,k,now));elapsed[k]=Math.max(0,now-marks[k]);amount[k]=Math.floor(elapsed[k]/PERIOD[k]);}return {amount,elapsed,marks,limit,full:elapsed.gold>=limit||elapsed.research>=limit||elapsed.relic>=24*HOUR,used:Math.max(elapsed.gold,elapsed.research),relicLimit:24*HOUR,nextRelic:PERIOD.relic-elapsed.relic%PERIOD.relic};}
export function claimProduction(raw,now=Date.now()){const p=normalizeCampaign(raw),v=productionInfo(p,now);p.growth.coins+=v.amount.gold;p.currency+=v.amount.research;p.growth.relicTickets+=v.amount.relic;p.production=Object.fromEntries(Object.keys(PERIOD).map(k=>[k,v.marks[k]+v.amount[k]*PERIOD[k]]));p.growth.timeMark=now;return p;}
export const storagePrice=level=>50+15*Math.max(0,Math.floor(level));
export function upgradeStorage(raw,now=Date.now()){const p=normalizeCampaign(raw);if(p.storageLevel>=16||p.currency<storagePrice(p.storageLevel))return p;const v=productionInfo(p,now);p.production=v.marks;p.currency-=storagePrice(p.storageLevel);p.storageLevel++;return p;}
export const SHOP_ITEMS=[
['randomFollower','랜덤 기본 부하','부하',300,0,1,'△'],['chosenFollower','선택 기본 부하','부하',800,0,1,'⬡'],['randomShards','랜덤 부하 조각 10개','부하',200,5,10,'◈'],['chosenShards','선택 부하 조각 10개','부하',400,3,10,'◇'],['xp1000','부하 경험치권 1,000','성장',300,0,1000,'⇧'],['xp5000','부하 경험치권 5,000','성장',1400,0,5000,'⇧'],['stone','승천 코어','성장',500,0,1,'✦'],['fusionCore','합성 코어','성장',600,0,1,'◇'],['expand','영역 확장 칩','부하',1200,0,1,'◔'],['double','이중 영역 칩','부하',2500,0,1,'◈'],['triple','삼중 영역 칩','부하',5000,0,1,'⬡'],['points','연구 포인트 100','성장',800,2,100,'◆'],['relic','장비 뽑기권 100장','성장',1500,1,100,'✧'],['gear','장비 뽑기권','성장',800,2,1,'▣'],['startGold','시작 골드 +100','전투',200,0,1,'◉']
].filter(([id])=>['randomFollower','chosenFollower','points','relic','startGold','xp1000','xp5000','stone','fusionCore','expand','double','triple'].includes(id)).map(([id,name,category,price,limit,amount,icon])=>({id,name,category,price,limit,amount,icon}));
export const shopUsed=(p,id,now=Date.now())=>p.shopDaily?.day===growthDay(now)?Math.max(0,Math.floor(Number(p.shopDaily.counts?.[id])||0)):0;
export const MAX_SHOP_QUANTITY=99;
const shopItem=id=>SHOP_ITEMS.find(item=>item.id===id);
export function shopMaxBuy(p,id,now=Date.now()){
 const item=shopItem(id);
 if(!item)return 0;
 const daily=item.limit?Math.max(0,item.limit-shopUsed(p,id,now)):MAX_SHOP_QUANTITY;
 const stock=Object.hasOwn(XP_TICKETS,id)?Number.MAX_SAFE_INTEGER-(p.growth.xpTickets?.[id]||0):MAX_SHOP_QUANTITY;
 return Math.max(0,Math.min(MAX_SHOP_QUANTITY,daily,stock,Math.floor(p.growth.coins/item.price)));
}
export function shopBuyQuantity(raw,id,quantity,target,now=Date.now(),random=Math.random){
 const p=normalizeCampaign(raw),item=shopItem(id);
 if(!item||!Number.isSafeInteger(quantity)||quantity<1||quantity>shopMaxBuy(p,id,now))return p;
 const g=p.growth;
 if(id==='chosenFollower'&&!BASIC.some(m=>m.id===target))return p;
 if(id==='randomFollower'||id==='chosenFollower'){
  for(let i=0;i<quantity;i++)addFollower(g,id==='randomFollower'?rollColor(1,random):target);
 }else if(Object.hasOwn(XP_TICKETS,id)){
  g.xpTickets[id]+=quantity;
 }else switch(id){
  case 'stone':g.ascensionStones+=quantity;break;
  case 'fusionCore':g.fusionCores+=quantity;break;
  case 'expand':case 'double':case 'triple':g.areaInventory[id]+=quantity;break;
  case 'points':p.currency+=item.amount*quantity;break;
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
export function takeBattleSupplies(raw){const p=normalizeCampaign(raw),items={...p.consumables},boost={gold:0};if(items.startGold>0){items.startGold--;boost.gold=100;}p.consumables=items;return {campaign:p,boost};}

// Temporary public test starting balances. Change here before release.
export const TEST_WALLET={enabled:true,version:2,gold:2000000,research:2000000,relic:20000};
export function applyTestWallet(raw){const p=normalizeCampaign(raw);if(!TEST_WALLET.enabled||p.testWalletVersion===TEST_WALLET.version)return p;if(p.testWalletVersion===1){p.growth.coins+=1000000;p.currency+=1000000;p.growth.relicTickets+=10000;}else{p.growth.coins=TEST_WALLET.gold;p.currency=TEST_WALLET.research;p.growth.relicTickets=TEST_WALLET.relic;}p.testWalletVersion=TEST_WALLET.version;return p;}

export function migrateCampaignV38(raw){const p=applyTestWallet(raw);if(p.simplifiedV38)return p;p.growth=migrateGrowthV38(p.growth);p.currency+=p.tickets*100+p.slots.reduce((sum,n)=>sum+15*n*(n+1)/2,0)+Object.values(p.research).reduce((sum,n)=>sum+30*n+15*n*(n-1)/2,0)+(p.job?30+15*(p.research[p.job.id]||0):0)+p.gear.reduce((sum,row)=>sum+row.reduce((s,n,i)=>s+n*100*3**i,0),0);p.tickets=0;p.slots=p.slots.map(()=>0);p.gear=p.gear.map(row=>row.map(()=>0));p.equipped=p.equipped.map(()=>-1);p.research=Object.fromEntries(Object.keys(p.research).map(k=>[k,0]));p.job=null;p.simplifiedV38=true;if(TEST_WALLET.enabled&&!raw?.testWalletVersion&&!raw?.growth?.followers?.length){for(const m of FOLLOWERS)if(!p.growth.followers.some(u=>u.type===m.id))addFollower(p.growth,m.id);for(const k of AREA_CHIPS)p.growth.areaInventory[k]=Math.max(1,p.growth.areaInventory[k]);p.growth.ascensionStones=Math.max(1,p.growth.ascensionStones);p.growth.fusionCores=Math.max(1,p.growth.fusionCores);}return p;}
