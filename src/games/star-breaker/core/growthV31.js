import {followerDrawChance,followerDrawCost} from './followerDrawResearch.js';
export {GACHA_COST,SLOT2_DUNGEON_TIER} from './slotLayouts.js';
import {GACHA_COST,SLOT2_DUNGEON_TIER,activeLayoutSlots,getSlotLayout,layoutArc,normalizeSlotState,rollSlotLayout,slotCopyKey,slotCoverage,slotMaterialXp,slotEnhanceCost,SLOT_REINFORCE_MAX_STEPS,SHARED_SLOT_MAX_STOCK,slotDrawStatus,ringSlotMultiplier,sameSlotLayoutType,slotCodexDiscoveries} from './slotLayouts.js';
// V31 persistent follower growth, capture, relics and daily dungeon economy.
export const BASIC=[
 ['red','다연장','#ff526a','여러 탄환 발사',40],
 ['orange','폭발','#ff9c45','범위 폭발',30],
 ['yellow','도탄','#ffdf52','적 사이 반사',18],
 ['green','제동탄','#56e58a','적중한 적의 이동속도를 잠시 낮춥니다.',10],
 ['homing','유도탄','#52e0da','적을 추적하는 탄환',5]
].map(([id,name,hex,role,weight])=>({id,name,hex,role,weight,effect:id}));
export const FUSIONS=[
 ['red','orange','carpet','융단 폭격','#ff7953','폭발 범위 중첩 시 추가 피해'],
 ['red','yellow','cross','교차 사격','#ffb65a','평행 탄환이 각각 명중하면 독립적으로 도탄'],
 ['red','green','multiply','제동 탄막','#e5b95e','평행 탄환이 적중한 적을 감속'],
 ['orange','yellow','chainblast','연쇄 폭격','#ffd778','도탄할수록 폭발 반경 증가'],
 ['orange','green','cluster','제동 폭약','#c9e76d','직접 맞은 적을 감속시키고 주변에 폭발 피해'],
 ['yellow','green','chainsplit','연쇄 제동탄','#b7ff76','도탄에 맞은 적도 감속'],
 ['red','homing','seekvolley','추적 탄막','#52e0da','평행 발사 후 개별 추적'],['orange','homing','seekbomb','추적 폭탄','#52e0da','유도 탄환이 적중하면 폭발'],['yellow','homing','seekchain','연쇄 추적','#52e0da','도탄도 다음 적을 추적'],['green','homing','seeksplit','추적 제동탄','#52e0da','적을 추적하여 명중 시 감속']
].map(([a,b,id,name,hex,role])=>({a,b,id,name,hex,role,effect:id}));
export const FOLLOWERS=[...BASIC,...FUSIONS],FOLLOWER_BY_ID=Object.fromEntries(FOLLOWERS.map(m=>[m.id,m]));
// Preserve old follower IDs, experience, stars and formation when the heavy family is retired.
const retiredTypes={blue:'homing',focus:'seekvolley',megabomb:'seekbomb',accelerate:'seekchain',double:'seeksplit',seekheavy:'homing'};
export const FUSION_COST=stars=>1+nat(stars);
export const AREA_CHIPS=['expand','double','triple'];
export const AREA_NAMES={expand:'영역 확장 칩',double:'이중 영역 칩',triple:'삼중 영역 칩'};
export function equipAreaChip(raw,slot,kind,now=Date.now()){const p=normalizeGrowth(raw,now);if(!Number.isInteger(slot)||slot<0||slot>=6||!AREA_CHIPS.includes(kind)||!p.areaInventory[kind]||p.areaSlots[slot]===kind)return p;const old=p.areaSlots[slot];if(old)p.areaInventory[old]++;p.areaInventory[kind]--;p.areaSlots[slot]=kind;return p;}
export function removeAreaChip(raw,slot,now=Date.now()){const p=normalizeGrowth(raw,now),old=p.areaSlots[slot];if(old){p.areaInventory[old]++;p.areaSlots[slot]=null;}return p;}
export const RELIC_TYPES=[
 ['damage','파괴의 핵','공격력',.025],['speed','가속의 톱니','공격속도',.02],['hp','수호의 장갑','최대 체력',.025],['heal','재생 회로','초당 최대 체력 회복',.001],['crit','정밀 조준기','치명타 확률',.005],['critDamage','증폭 장치','치명타 피해',.04],['gold','황금 동력기','골드 획득량',.025],['discount','효율 회로','강화 비용 감소',.01],['xp','성장의 엔진','부하 경험치 획득량',.05],['capture','수집의 레이더','포획 대상 출현률',.03]
];
// V47 equipment: one option per part; retain the strongest roll for each part/option.
export const PARTS=[['reactor','동력로','◉'],['barrel','포신','╋'],['drive','추진기','➤'],['armor','장갑판','⬟'],['sensor','센서','◎'],['circuit','회로','⚙'],['battery','축전기','▣'],['module','제어 모듈','◇']];
// V48: individual relics; the historical RELIC_TYPES registry remains for old achievement IDs.
export const PART_OPTIONS=[['boss','보스 추가 피해',12,'보스에게 주는 피해 증가'],['slayer','일반 적 추가 피해',12,'일반 적에게 주는 피해 증가'],['execute','일반 적 즉사',3,'공격 후 남은 체력이 표시 비율 이하인 일반 적 즉사 · 보스 제외'],['first','첫 타격 추가 피해',25,'체력이 가득 찬 적에게 추가 피해'],['shield','30초마다 방어막',5,'최대 체력 비례 · 30초마다'],['guard','받는 피해 감소',5,'받는 피해 감소'],['revive','부활 확률',3,'최대 체력으로 부활하고 모든 적을 밀어냄 · 전투당 최대 3회 성공'],['slow','적 이동속도 감소',4,'적 이동속도 감소'],['freeze','빙결 확률',3,'명중 시 1초 · 보스 0.3초'],['luck','처치 골드 3배 확률',12.5,'처치 골드 3배']];
export const OPTION_RANGES=Object.fromEntries(PART_OPTIONS.map(([id,,max])=>[id,[max,max*100]]));
const optionKeys=PART_OPTIONS.map(r=>r[0]),oldKeys=RELIC_TYPES.map(r=>r[0]);
export const EQUIPMENT_ASCENSION_MAX=3;
export const EQUIPMENT_DRAW_THRESHOLDS=Object.freeze([100,300,700]);
const DRAW_PROMOTION_LEVELS=[20,40,60];
export function equipmentDrawProgress(raw){
 const total=Math.min(Number.MAX_SAFE_INTEGER,nat(raw?.partDraws)+nat(raw?.partExtra));
 const earned=EQUIPMENT_DRAW_THRESHOLDS.filter(threshold=>total>=threshold).length;
 const rank=cap(raw?.partDrawPromotion,EQUIPMENT_ASCENSION_MAX);
 const min=EQUIPMENT_DRAW_THRESHOLDS[earned-1]??0, max=EQUIPMENT_DRAW_THRESHOLDS[earned];
 const from=DRAW_PROMOTION_LEVELS[earned-1]??1, to=DRAW_PROMOTION_LEVELS[earned];
 const level=to?Math.floor(from+(to-from)*(total-min)/(max-min)):DRAW_PROMOTION_LEVELS.at(-1);
 const next=EQUIPMENT_DRAW_THRESHOLDS[rank]??null;
 return {total,rank,earned,level,next,nextLevel:DRAW_PROMOTION_LEVELS[rank]??null,canPromote:rank<earned};
}
export function promoteEquipmentDraw(raw,expectedRank,now=Date.now()){
 const p=normalizeGrowth(raw,now),progress=equipmentDrawProgress(p);
 if(expectedRank===progress.rank+1&&progress.canPromote){
  p.partDrawPromotion=expectedRank;
  p.partInventory=Array.from({length:8},()=>[]);
  p.partEquipped=Array(8).fill(null);
 }
 return p;
}
// Preserve the sale protection on pre-existing manually promoted items.
const protectsPart=item=>Boolean(item.stars&&!item.drawRank);
export const EQUIPMENT_TIER_MULTIPLIERS=[0,1,1.5];
// Stable per-item option lets players see the guaranteed payoff before spending.
function secondaryOption(item){
 if(optionKeys.includes(item.secondaryKey)&&item.secondaryKey!==item.key)return item.secondaryKey;
 const keys=optionKeys.filter(k=>k!==item.key);
 let hash=2166136261;
 for(const v of item.id)hash=Math.imul(hash^v.codePointAt(0),16777619);
 return keys[(hash>>>0)%keys.length];
}
export function equipmentOptions(item){
 if(!item||!optionKeys.includes(item.key)||typeof item.id!=='string')return [];
 const stars=cap(item.stars,EQUIPMENT_ASCENSION_MAX),quality=cap(item.quality,100);
 const option=(key,tier,quality)=>({key,tier,quality,value:OPTION_RANGES[key][0]*quality*EQUIPMENT_TIER_MULTIPLIERS[tier]/100});
 return [option(item.key,stars>=1?2:1,quality),...(stars>=2?[option(secondaryOption(item),stars>=3?2:1,cap(item.secondaryQuality??quality,100))]:[])];
}
export function equipmentAverageQuality(item){
 const primary=cap(item?.quality,100);
 return cap(item?.stars,EQUIPMENT_ASCENSION_MAX)>=2?(primary+cap(item.secondaryQuality??primary,100))/2:primary;
}
export function equipmentEquippedSummary(raw){
 const totals=partTotals(raw);
 const capped=new Set(['execute','freeze','guard','luck','revive','slow']);
 return PART_OPTIONS.filter(([key])=>totals[key]>0).map(([key])=>({
   key,value:(capped.has(key)?Math.min(1,totals[key]):totals[key])*100,
 }));
}

// Registry ceilings also retain historical values for old-research save migration.
export const RELIC_LAB=[['quality','장비 최소 품질 보장',30,1],['extra','장비 추가 획득 확률',100,.5],['batch','장비 동시 뽑기 수',20,1],['duration','장비 뽑기 소요 시간 감소',50,1],['capacity','장비 부위별 보관 용량',30,1],['sale','장비 판매 보상 증가',100,2]];
export const EQUIPMENT_BATCH_RESEARCH_MAX=10,EQUIPMENT_PAID_BATCH_MAX=10;
export const EQUIPMENT_CAPACITY_BASE=5,EQUIPMENT_CAPACITY_RESEARCH_MAX=10,EQUIPMENT_QUALITY_RESEARCH_MAX=30;
export const EQUIPMENT_RATE_RESEARCH_MAX=30,EQUIPMENT_SALE_RESEARCH_MAX=50,EQUIPMENT_SALE_PER_LEVEL=.01,EQUIPMENT_EXTRA_PER_LEVEL=.005;
export const EQUIPMENT_COOLDOWN_RESEARCH_MAX=15,EQUIPMENT_DRAW_START_MS=3000;
export const EQUIPMENT_DRAW_STEP_MS=50,EQUIPMENT_DRAW_CURRENT_FLOOR_MS=2250,EQUIPMENT_DRAW_ABSOLUTE_FLOOR_MS=1500;
const legacyRelicMax={quality:30,extra:100,batch:20,capacity:20,sale:100,drawCooldown:20};
const legacyRelicSnapshot=raw=>Object.fromEntries(Object.entries(legacyRelicMax).map(([key,max])=>[key,cap(raw?.[key],max)]));
export const normalizeRelicLab=raw=>({
 ...Object.fromEntries(RELIC_LAB.map(([key,,max])=>[key,cap(raw?.[key],key==='batch'?EQUIPMENT_BATCH_RESEARCH_MAX:max)])),
 drawCooldown:cap(raw?.drawCooldown,EQUIPMENT_COOLDOWN_RESEARCH_MAX),
 designV77:true,
 earnedV76:legacyRelicSnapshot(raw?.designV77===true?raw.earnedV76:raw)
});
export function relicLabEffects(raw){
 const l=normalizeRelicLab(raw),old=l.earnedV76;
 const previousDuration=Math.max(EQUIPMENT_DRAW_ABSOLUTE_FLOOR_MS,3000-30*l.duration);
 return {
  quality:Math.min(EQUIPMENT_QUALITY_RESEARCH_MAX,l.quality),
  extra:Math.min(EQUIPMENT_RATE_RESEARCH_MAX,l.extra)*EQUIPMENT_EXTRA_PER_LEVEL,
  batch:Math.min(EQUIPMENT_PAID_BATCH_MAX,3+Math.max(old.batch,Math.round(l.batch*(EQUIPMENT_PAID_BATCH_MAX-3)/EQUIPMENT_BATCH_RESEARCH_MAX))),
  // Old reductions still apply if they were not faster than this release permits.
  duration:Math.max(EQUIPMENT_DRAW_CURRENT_FLOOR_MS,Math.min(EQUIPMENT_DRAW_START_MS-EQUIPMENT_DRAW_STEP_MS*l.drawCooldown,previousDuration)),
  capacity:EQUIPMENT_CAPACITY_BASE+Math.min(EQUIPMENT_CAPACITY_RESEARCH_MAX,l.capacity),
  sale:1+Math.min(EQUIPMENT_SALE_RESEARCH_MAX,l.sale)*EQUIPMENT_SALE_PER_LEVEL
 };
}
export function normalizeParts(raw){
 const p=raw||{},lab=normalizeRelicLab(p.relicLab);
 // Preserve full historical lockers even when they exceed the current research allowance.
 let refund=0,serial=nat(p.partSerial);
 const parts=Array.from({length:8},()=>[]),equipped=Array(8).fill(null);
 if(p.partsV48){
  const seen=new Set();
  for(let i=0;i<8;i++){const arr=Array.isArray(p.partInventory?.[i])?p.partInventory[i]:[];for(const item of arr){if(!item||typeof item.id!=='string'||seen.has(item.id)||!optionKeys.includes(item.key))continue;seen.add(item.id);const stars=cap(item.stars,EQUIPMENT_ASCENSION_MAX);parts[i].push({id:item.id,key:item.key,quality:cap(item.quality,100),stars,...(stars&&item.drawRank===true?{drawRank:true}:{}),...(stars>=2?{secondaryKey:secondaryOption(item),...(item.secondaryQuality==null?{}:{secondaryQuality:cap(item.secondaryQuality,100)})}:{})});}
   const active=parts[i].find(item=>item.id===p.partEquipped?.[i]);parts[i].sort((a,b)=>(b.id===active?.id)-(a.id===active?.id)||Number(protectsPart(b))-Number(protectsPart(a))||b.quality-a.quality);equipped[i]=active?.id||null;
  }
 }else if(p.partsV47){refund=Array.from({length:8},(_,i)=>oldKeys.filter(k=>Number(p.partInventory?.[i]?.[k])>0).length).reduce((a,b)=>a+b,0);}
 else {refund=RELIC_TYPES.reduce((sum,[k])=>sum+nat(p.relics?.[k]),0);}
 const previousDrawRank=parts.flat().reduce((highest,item)=>item.drawRank?Math.max(highest,item.stars):highest,0);
 return {partsV47:true,partsV48:true,partDrawPromotion:cap(p.partDrawPromotion??previousDrawRank,EQUIPMENT_ASCENSION_MAX),partInventory:parts,partEquipped:equipped,partSerial:serial,partDiscoveries:[...new Set((Array.isArray(p.partDiscoveries)?p.partDiscoveries:[]).filter(k=>optionKeys.includes(k)))],partBestQuality:cap(p.partBestQuality,100),partExtra:nat(p.partExtra),partSalesGold:Math.max(0,Number(p.partSalesGold)||0),fusionsDone:nat(p.fusionsDone),ascensionsDone:nat(p.ascensionsDone),relicLab:lab,partAutoSale:!!p.partAutoSale,partSaleQuality:cap(p.partSaleQuality??50,100),partDrawUntil:Math.max(0,Number(p.partDrawUntil)||0),partDraws:nat(p.partDraws),partRecycled:nat(p.partRecycled),partMigrationRefund:nat(p.partMigrationRefund)+refund,equipmentGachaV65:true,relicTickets:nat(p.relicTickets)*(p.equipmentGachaV65===true?1:GACHA_COST)+refund*GACHA_COST};
}
export function partTotals(raw){const p=raw?.partsV48?raw:normalizeParts(raw),out=Object.fromEntries(optionKeys.map(k=>[k,0]));for(let i=0;i<8;i++){const item=p.partInventory?.[i]?.find(v=>v.id===p.partEquipped?.[i]);for(const {key,value} of equipmentOptions(item))out[key]+=value/100;}return out;}
export function equipPart(raw,slot,key,now=Date.now(),{drawing=false}={}){
 const p=normalizeGrowth(raw,now),items=Number.isInteger(slot)?p.partInventory[slot]:null;
 if(!items)return p;
 const previous=p.partEquipped[slot];
 if(typeof key!=='string'||!key)return p;
 if(previous===key||!items.some(item=>item.id===key))return p;
 const removed=items.find(item=>item.id===previous);
 p.partEquipped[slot]=key;
 if(drawing&&p.partAutoSale&&removed&&!protectsPart(removed)&&removed.quality<p.partSaleQuality){
  p.partInventory[slot]=items.filter(item=>item.id!==previous);
  recyclePart(p);
 }
 return p;
}
function recyclePart(p){
 const cents=Math.round(relicLabEffects(p.relicLab).sale*100);
 p.partRecycled++;
 p.partSalesGold=(Math.round(p.partSalesGold*100)+cents)/100;
 p.coins=(Math.round(p.coins*100)+cents)/100;
}
export function lowQualityEquipmentIds(raw,now=Date.now()){
 const p=normalizeGrowth(raw,now);
 return p.partAutoSale?p.partInventory.flatMap((items,i)=>items.filter(item=>item.id!==p.partEquipped[i]&&!protectsPart(item)&&item.quality<p.partSaleQuality).map(item=>item.id)):[];
}
export function sellLowQualityEquipment(raw,expectedIds,now=Date.now()){
 const p=normalizeGrowth(raw,now),ids=lowQualityEquipmentIds(p,now),expected=new Set(expectedIds);
 if(ids.length!==expected.size||ids.some(id=>!expected.has(id)))return {growth:p,sold:0};
 for(let i=0;i<p.partInventory.length;i++)p.partInventory[i]=p.partInventory[i].filter(item=>{
  if(!expected.has(item.id))return true;
  recyclePart(p);return false;
 });
 return {growth:p,sold:ids.length};
}

export function sellPart(raw,slot,id,now=Date.now()){const p=normalizeGrowth(raw,now);if(p.partEquipped[slot]===id||!p.partInventory[slot]?.some(v=>v.id===id))return p;p.partInventory[slot]=p.partInventory[slot].filter(v=>v.id!==id);recyclePart(p);return p;}
export function drawParts(raw,count=1,now=Date.now(),random=Math.random,{pinnedId=null}={}){
 const p=normalizeGrowth(raw,now),lab=relicLabEffects(p.relicLab),n=Math.min(lab.batch,Math.floor(p.relicTickets/GACHA_COST),nat(count)),summary={count:n,received:0,improved:0,recycled:0,gold:0,last:null,items:[]};
 if(now<p.partDrawUntil||!n){p.lastPartDraw={...summary,count:0};return p;}
 const roll=()=>Math.min(.999999999,Math.max(0,Number(random())||0));
 const rollQuality=()=>lab.quality+Math.floor((101-lab.quality)*roll()**3);
 const draw=()=>{
  const slot=Math.floor(roll()*8),key=optionKeys[Math.floor(roll()*optionKeys.length)],quality=rollQuality();
  const id='r48-'+(++p.partSerial),stars=p.partDrawPromotion;
  const item={id,key,quality,stars,...(stars?{drawRank:true}:{}),...(stars>=2?{secondaryKey:secondaryOption({id,key}),secondaryQuality:rollQuality()}:{})};
  summary.received++;
  p.partDiscoveries=[...new Set([...p.partDiscoveries,key,...(item.secondaryKey?[item.secondaryKey]:[])])];
  p.partBestQuality=Math.max(p.partBestQuality,quality);
  summary.last={slot,key,quality,value:equipmentOptions(item)[0].value};
  summary.items.push({...item,slot});
  if(p.partAutoSale&&quality<p.partSaleQuality){recyclePart(p);summary.recycled++;return;}
  const items=p.partInventory[slot];
  // Until the old locker is managed back down to its current allowance, do not
  // evict any of its earlier holdings to make room for a new draw.
  if(items.length>lab.capacity){recyclePart(p);summary.recycled++;return;}
  items.push(item);
  if(items.length>lab.capacity){
   const low=items.filter(v=>v.id!==p.partEquipped[slot]&&v.id!==pinnedId&&!protectsPart(v)).sort((a,b)=>a.quality-b.quality||a.stars-b.stars||b.id.localeCompare(a.id))[0];
   // A new roll is always eligible, even in a locker full of protected gear.
   p.partInventory[slot]=items.filter(v=>v.id!==low.id);
   recyclePart(p);summary.recycled++;if(low.id===id)return;
  }
  if(!p.partEquipped[slot])p.partEquipped[slot]=id;
  summary.improved++;
 };
 for(let i=0;i<n;i++){draw();p.partDraws++;if(lab.extra>0&&roll()<lab.extra){draw();p.partExtra++;}}
 for(const item of summary.items)item.sold=!p.partInventory[item.slot].some(v=>v.id===item.id);
 p.relicTickets-=n*GACHA_COST;summary.gold=summary.recycled*Math.round(lab.sale*100)/100;p.lastPartDraw=summary;p.partDrawUntil=now+lab.duration;return p;
}
// ID stride and kind slots are intentionally stable for older saves and counters.
export const DUNGEON_MAX_LEVEL=100,DUNGEON_DAILY_LIMIT=2;
export const DUNGEONS=[
 {name:'골드 보급고',reward:'골드',mode:'boss',desc:'제한시간 내 보스 처치',legacyKind:0},
 {name:'연구 기지',reward:'연구 시간 단축',mode:'kills',desc:'제한시간 내 목표 적 처치',legacyKind:1},
 {name:'부하 보급 기지',reward:'부하 호출 칩',mode:'survive',desc:'제한시간 동안 생존',legacyKind:3},
 {name:'부하 훈련소',reward:'부하 슬롯 조각',mode:'kills',desc:'제한시간 내 목표 적 처치',legacyKind:2},
 {name:'기체 부품 정비소',reward:'다음 전투 시작 골드',mode:'armor',desc:'제한시간 내 보호막 보스 처치',legacyKind:4,retired:true}
];
export const dungeonId=(difficulty,index)=>(difficulty-1)*5+DUNGEONS[index].legacyKind+1;
export function dungeonTierOptions(raw,index,now=Date.now()){
 const d=DUNGEONS[index];
 if(!d)return null;
 const p=normalizeGrowth(raw,now),cleared=p.clears[d.legacyKind],highest=Math.min(DUNGEON_MAX_LEVEL,cleared+1);
 return {highest,cleared,prior:Array.from({length:highest-1},(_,i)=>highest-i-1),remain:DUNGEON_DAILY_LIMIT-p.used[d.legacyKind]};
}
export const CAPTURE_LEVELS=[1,11,31,61];
export const SHAPES=['triangle','square','pentagon','hexagon'],SHAPE_LABELS=['삼각형','사각형','오각형','육각형'];
const nat=n=>Math.max(0,Math.floor(Number(n)||0)),cap=(n,m)=>Math.min(m,nat(n));
export const SHOP_PRICE=300,TIME_INTERVAL=1800000,TIME_REWARD=10,TIME_CAP=48,SHARD_COST=10;
export const MAX_FOLLOWER_RANK=3;
const LEGACY_MAX_FOLLOWER_RANK=2;
// Read at most two physical follower promotions; legacy area ranks are separate.
export const followerRank=stars=>cap(stars,LEGACY_MAX_FOLLOWER_RANK);
export const ascensionCost=stars=>100*(cap(stars,1000)+1);
export const AREA_FOLLOWER_UPGRADE_COSTS=Object.freeze([500,1000,2000]);
export const areaFollowerUpgradeCost=rank=>AREA_FOLLOWER_UPGRADE_COSTS[nat(rank)]??0;
export const FOLLOWER_EXCHANGE_COST=2;
export function areaFollowerUpgrade(raw,type,area){
 const row=raw?.areaFollowerUpgrades?.[area]?.[type];
 const rank=cap(row?.rank,MAX_FOLLOWER_RANK);
 return {rank,progress:rank>=MAX_FOLLOWER_RANK?0:cap(row?.progress,areaFollowerUpgradeCost(rank)-1)};
}
function normalizedAreaUpgrades(raw){
 return [0,1].map(area=>Object.fromEntries(FOLLOWERS.flatMap(({id})=>{
  const value=areaFollowerUpgrade(raw,id,area);
  return value.rank||value.progress?[[id,value]]:[];
 })));
}
export function areaFollowerMaterialStock(p,type){
 const assigned=new Set([...p.equipped,...p.formation]), eligible=[];
 let reserve=true;
 for(const u of p.followers){
  if(u.type!==type)continue;
  if(u.stars||u.xp||u.levelXp||u.locked||assigned.has(u.id))reserve=false;
  else eligible.push(u);
 }
 eligible.sort((a,b)=>a.id.localeCompare(b.id,'en'));
 if(reserve)eligible.shift();
 return eligible;
}
// Only unassigned, untrained spare copies can be exchanged. The result is idle in inventory.
export function exchangeFollowerMaterials(raw,from,to,now=Date.now(),expectedIds){
 const p=normalizeGrowth(raw,now);
 if(from===to||!BASIC.some(m=>m.id===from)||!BASIC.some(m=>m.id===to))return p;
 const ids=areaFollowerMaterialStock(p,from).slice(0,FOLLOWER_EXCHANGE_COST).map(u=>u.id);
 if(ids.length!==FOLLOWER_EXCHANGE_COST||expectedIds&&(expectedIds.length!==ids.length||ids.some((id,i)=>id!==expectedIds[i])))return p;
 const consumed=new Set(ids);
 p.followers=p.followers.filter(u=>!consumed.has(u.id));
 let id;
 do {id='v31-'+(++p.serial);} while(p.followers.some(u=>u.id===id)||consumed.has(id));
 p.followers.push({id,type:to,xp:0,stars:0});
 p.discoveries=[...new Set([...p.discoveries,to])];
 return p;
}
export function investAreaFollowerMaterials(raw,type,area,quantity,now=Date.now()){
 const p=normalizeGrowth(raw,now);
 if(!FOLLOWER_BY_ID[type]||!Number.isInteger(area)||area<0||area>1||!Number.isInteger(quantity)||quantity<1)return p;
 const row=areaFollowerUpgrade(p,type,area),cost=areaFollowerUpgradeCost(row.rank);
 if(row.rank>=MAX_FOLLOWER_RANK||quantity>cost-row.progress)return p;
 const spare=areaFollowerMaterialStock(p,type);
 if(spare.length<quantity)return p;
 const ids=new Set(spare.slice(0,quantity).map(u=>u.id));
 p.followers=p.followers.filter(u=>!ids.has(u.id));
 const next=row.progress+quantity,complete=next===cost;
 p.areaFollowerUpgrades[area][type]={rank:row.rank+Number(complete),progress:complete?0:next};
 p.ascensionsDone+=Number(complete);p.ascensionMaterialsUsed+=quantity;
 return p;
}
export const legacyFollowerPower=xp=>(followerLevel(xp)-1)*.008;
export const xpAt=lv=>Math.max(0,25*(lv-1)*lv),ASCEND_XP=xpAt(100);
export const XP_TICKETS=Object.freeze({xp1000:1000,xp5000:5000});
export function normalizeXpTickets(raw){return Object.fromEntries(Object.keys(XP_TICKETS).map(id=>{
 const count=Number(raw?.[id]);return [id,Number.isSafeInteger(count)&&count>0?count:0];
}));}
export function spendFollowerXpTicket(raw,_followerId,_ticketId,now=Date.now()){return normalizeGrowth(raw,now);}

export const followerLevel=xp=>Math.min(100,Math.floor((1+Math.sqrt(1+4*nat(xp)/25))/2));
export const followerShape=xp=>SHAPES[followerLevel(xp)<=10?0:followerLevel(xp)<=30?1:followerLevel(xp)<=60?2:3];
export const growthDay=now=>new Date(now+9*3600000).toISOString().slice(0,10);
// The five default abilities are loadout choices, never physical upgrade materials.
export const basicFollowerId=(type,area)=>'base:'+area+':'+type;
const basicFollowerInfo=id=>{
 const parts=typeof id==='string'?id.match(/^base:([01]):([a-z]+)$/):null;
 return parts&&BASIC.some(f=>f.id===parts[2])?{id,type:parts[2],xp:0,stars:0,area:Number(parts[1])}:null;
};
export const formationFollower=(growth,id)=>basicFollowerInfo(id)??growth.followers.find(unit=>unit.id===id);

export function normalizeGrowth(raw,now=Date.now()){
 const p=raw||{};
 const {slotRewardFocus:_retiredFocus,slotFocusRemainder:_retiredRemainder,slotTickets:_tickets,slot1Shards:_innerShards,slot2Shards:_outerShards,outerSlotInventory:_stock,outerSlotLevels:_levels,outerSlotLocks:_locks,...rest}=p;
 const seen=new Set(),followers=(Array.isArray(p.followers)?p.followers:[]).map(u=>u?{...u,type:retiredTypes[u.type]||u.type}:u).filter(u=>u&&FOLLOWER_BY_ID[u.type]&&typeof u.id==='string'&&!seen.has(u.id)&&seen.add(u.id)).map(u=>({id:u.id,type:u.type,xp:cap(u.xp,ASCEND_XP),stars:cap(u.stars,1000),...(u.levelXp?{levelXp:cap(u.levelXp,FOLLOWER_MAX_LEVEL_XP)}:{}),...(u.locked===true?{locked:true}:{})})),valid=new Set(followers.map(u=>u.id)),equipped=[];
 for(const id of (Array.isArray(p.equipped)?p.equipped:[]))if(valid.has(id)&&!equipped.includes(id)&&equipped.length<6)equipped.push(id);
 const slotState=normalizeSlotState(p),slots=activeLayoutSlots(slotState.ringLayouts),formation=Array(6).fill(null);
 const types=new Map(followers.map(u=>[u.id,u.type])),placed=new Set(),claimed=new Set(),ringTypes=[new Set(),new Set()];
 // Do not silently move a follower to the other ring when a duplicate
 // layout is removed during migration.
 if(slotState.ringLayouts[1]===null)for(const id of p.formation?.slice?.(3)??[])if(id)claimed.add(id);
 // Keep legal saved placements. Old same-ring duplicates stay owned, but are not auto-moved.
 for(const i of slots){const id=p.formation?.[i],area=Math.floor(i/3),basic=basicFollowerInfo(id),kind=types.get(id)??basic?.type,usedTypes=ringTypes[area];if((basic?basic.area!==area:!equipped.includes(id))||claimed.has(id))continue;claimed.add(id);if(usedTypes.has(kind))continue;usedTypes.add(kind);placed.add(id);formation[i]=id;}
 for(const id of equipped){if(placed.has(id)||claimed.has(id))continue;const kind=types.get(id),slot=slots.find(i=>!formation[i]&&!ringTypes[Math.floor(i/3)].has(kind));if(slot!==undefined){ringTypes[Math.floor(slot/3)].add(kind);formation[slot]=id;}}
 const day=growthDay(now),daily=p.day===day;
 return {...rest,version:31,followers,equipped:formation.filter(Boolean),formation,areaFollowerUpgrades:normalizedAreaUpgrades(p),...slotState,followerEggShards:cap(p.followerEggShards,Number.MAX_SAFE_INTEGER),xpTickets:normalizeXpTickets(p.xpTickets),fusionCores:nat(p.fusionCores),followerDismantled:nat(p.followerDismantled),followerRecruited:nat(p.followerRecruited),followerDismantleProgress:cap(p.followerDismantleProgress,2),ascensionMaterialsUsed:nat(p.ascensionMaterialsUsed),areaInventory:Object.fromEntries(AREA_CHIPS.map(k=>[k,nat(p.areaInventory?.[k])])),areaSlots:Array.from({length:6},(_,i)=>AREA_CHIPS.includes(p.areaSlots?.[i])?p.areaSlots[i]:null),shards:Object.fromEntries(BASIC.map(m=>[m.id,nat(p.shards?.[m.id])+(m.id==='homing'?nat(p.shards?.blue):0)])),relics:Object.fromEntries(RELIC_TYPES.map(([id])=>[id,nat(p.relics?.[id])])),...normalizeParts(p),ascensionStones:nat(p.ascensionStones),coins:Math.max(0,Math.round((Number(p.coins)||0)*100)/100),timeMark:Number.isFinite(p.timeMark)&&p.timeMark<=now?p.timeMark:now,serial:nat(p.serial),day,used:Array.from({length:5},(_,i)=>daily?cap(p.used?.[i],2):0),clears:Array.from({length:5},(_,i)=>cap(p.clears?.[i],DUNGEON_MAX_LEVEL)),ledger:{...(p.ledger||{})},dungeonResearchMs:cap(p.dungeonResearchMs,Number.MAX_SAFE_INTEGER),dungeonStartGold:cap(p.dungeonStartGold,Number.MAX_SAFE_INTEGER),dungeonStartGoldQueue:(Array.isArray(p.dungeonStartGoldQueue)?p.dungeonStartGoldQueue:[]).filter(n=>Number.isInteger(n)&&n>=30&&n<=25+5*DUNGEON_MAX_LEVEL&&n%5===0),dungeonRuns:{...(p.dungeonRuns||{})},discoveries:[...new Set((p.discoveries||[]).map(id=>retiredTypes[id]||id).filter(id=>FOLLOWER_BY_ID[id]))]};
}
export function relicEffects(raw){
 const r=partTotals(raw),v=id=>r[id]||0;
 return {damage:1,speed:0,hp:0,heal:0,crit:0,critDamage:0,gold:1,discount:0,xp:1,capture:1,slow:v('slow'),boss:v('boss'),slayer:v('slayer'),execute:v('execute'),first:v('first'),shield:v('shield'),guard:v('guard'),revive:v('revive'),freeze:v('freeze'),luck:v('luck'),chain:0};
}
export function shapeRates(stage,boost=1){const a=[[1,.5,0,0,0],[10,.8,0,0,0],[11,.8,.1,0,0],[25,1,.3,0,0],[26,1,.3,.05,0],[40,1.2,.5,.15,0],[41,1.2,.5,.15,.02],[50,1.5,.7,.3,.1]],s=Math.max(1,Math.min(50,stage||1)),i=a.findIndex(x=>x[0]>=s),b=a[i],c=a[Math.max(0,i-1)],t=b[0]===c[0]?0:(s-c[0])/(b[0]-c[0]);return b.slice(1).map((n,j)=>(c[j+1]+(n-c[j+1])*t)*boost*.2);}
export function colorRates(stage=1){const t=(Math.max(1,Math.min(50,stage))-1)/49;return [37-10*t,29-4*t,17+4*t,10+5*t,7+5*t];}
export function rollColor(stage=1,random=Math.random){let r=random()*100;const weights=colorRates(stage);for(let i=0;i<BASIC.length;i++){r-=weights[i];if(r<0)return BASIC[i].id;}return BASIC.at(-1).id;}
export function rollCapture(stage,boost=1,random=Math.random,dungeon=false){let r=random()*100;const rates=dungeon?[18,9,4,1]:shapeRates(stage,boost);for(let i=0;i<4;i++){r-=rates[i];if(r<0)return {shape:SHAPES[i],colorId:rollColor(dungeon?Math.max(25,stage):stage,random),capturable:true};}return {shape:'circle',colorId:'white',capturable:false};}
export function collectTime(raw,now=Date.now()){const p=normalizeGrowth(raw,now),ticks=Math.floor((now-p.timeMark)/TIME_INTERVAL);if(ticks>0){p.coins+=Math.min(TIME_CAP,ticks)*TIME_REWARD;p.timeMark+=ticks*TIME_INTERVAL;}return p;}
export function addFollower(p,type,xp=0,stars=0,autoEquip=true){
 const id='v31-'+(++p.serial);p.followers.push({id,type,xp:cap(xp,ASCEND_XP),stars});p.discoveries=[...new Set([...p.discoveries,type])];
 const slot=activeLayoutSlots(p.ringLayouts).find(i=>!p.formation?.[i]&&canSetFollowerSlot(p,id,i));
 if(autoEquip&&slot!==undefined){p.equipped.push(id);p.formation[slot]=id;}p.lastFollower=type;return p;
}
export function acquireFollower(raw,type,now=Date.now()){const p=normalizeGrowth(raw,now);if(!BASIC.some(m=>m.id===type)||p.shards[type]<SHARD_COST)return p;p.shards[type]-=SHARD_COST;return addFollower(p,type);}
export function buyFollower(raw,now=Date.now(),random=Math.random){const p=collectTime(raw,now);if(p.coins<SHOP_PRICE)return p;p.coins-=SHOP_PRICE;return addFollower(p,rollColor(1,random));}
export function equipFollower(raw,id,now=Date.now()){
 const p=normalizeGrowth(raw,now);if(!formationFollower(p,id))return p;
 if(p.equipped.includes(id)){p.equipped=p.equipped.filter(x=>x!==id);p.formation=p.formation.map(x=>x===id?null:x);}
 else{const slot=activeLayoutSlots(p.ringLayouts).find(i=>!p.formation[i]&&canSetFollowerSlot(p,id,i));if(slot!==undefined){p.equipped.push(id);p.formation[slot]=id;}}
 return p;
}
// A follower type may be used once per ring. Different rings are independent.
export function canSetFollowerSlot(p,id,slot){
 const u=formationFollower(p,id);
 if(!Number.isInteger(slot)||!layoutArc(p.ringLayouts,slot)||!u||(u.area!=null&&u.area!==Math.floor(slot/3)))return false;
 const proposed=[...p.formation],old=proposed.indexOf(id);
 if(old>=0)proposed[old]=proposed[slot];
 proposed[slot]=id;
 return [0,3].every(start=>{const ids=proposed.slice(start,start+3).filter(Boolean),units=ids.map(key=>formationFollower(p,key));return units.every(v=>v&&(v.area==null||v.area===start/3))&&new Set(units.map(v=>v.type)).size===units.length;});
}
export function setFollowerSlot(raw,id,slot,now=Date.now()){
 const p=normalizeGrowth(raw,now);if(!canSetFollowerSlot(p,id,slot))return p;
 const old=p.formation.indexOf(id),target=p.formation[slot];if(old>=0)p.formation[old]=target;
 p.formation[slot]=id;p.equipped=p.formation.filter(Boolean);return p;
}
const validRing=area=>area===0||area===1;
const ownsSlot=(p,id,copy)=>Boolean(getSlotLayout(id)&&Number.isInteger(copy)&&copy>=0&&copy<(p.slotInventory?.[id]??0));
const equippedSlot=(p,id,copy)=>p.ringLayouts?.some((value,ring)=>value===id&&p.ringCopies?.[ring]===copy);
export function canEquipSlotLayout(p,layer,id,copy=null){
 if(!validRing(layer)||(layer===1&&p.outerResearchRequired&&!p.slotOuterUnlocked)||sameSlotLayoutType(id,p.ringLayouts?.[1-layer]))return false;
 const canonical=bestDuplicateSlotTarget(p,id);
 return canonical!==null&&(copy==null||copy===canonical);
}
function pruneFormation(p){
 p.formation=p.formation.map((follower,slot)=>layoutArc(p.ringLayouts,slot)?follower:null);
 p.equipped=p.formation.filter(Boolean);
 return p;
}
export function equipSlotLayout(raw,layer,id,now=Date.now(),copy=null){
 const p=normalizeGrowth(raw,now);
 if(!canEquipSlotLayout(p,layer,id,copy))return p;
 const next=bestDuplicateSlotTarget(p,id);
 p.ringLayouts[layer]=id;p.ringCopies[layer]=next;
 return pruneFormation(p);
}
export function unequipSlotLayout(raw,layer,now=Date.now()){
 const p=normalizeGrowth(raw,now);
 if(!validRing(layer)||!p.ringLayouts[layer])return p;
 p.ringLayouts[layer]=null;p.ringCopies[layer]=0;
 return pruneFormation(p);
}
export function isSlotMaterial(p,id,copy,targetId,targetCopy){
 return ownsSlot(p,id,copy)&&copy!==bestDuplicateSlotTarget(p,id)&&!(id===targetId&&copy===targetCopy)&&!equippedSlot(p,id,copy)&&p.slotLocks?.[slotCopyKey(id,copy)]!==true;
}
export function slotUpgradeQuote(p,id,copy){
 const item=getSlotLayout(id);
 if(!ownsSlot(p,id,copy))return null;
 const key=slotCopyKey(id,copy),level=p.slotLevels?.[key]??0,xp=p.slotReinforcementXp?.[key]??0;
 const protectedKeys=new Set([key,...Object.entries(p.slotPrimaryV102??{}).map(([id,index])=>slotCopyKey(id,index)),...Object.keys(p.slotLocks??{}),...(p.ringLayouts??[]).flatMap((layout,i)=>layout?[slotCopyKey(layout,p.ringCopies[i])]:[])]);
 let available=0,eligible=0;
 for(const [layout,stock] of Object.entries(p.slotInventory??{})){eligible+=stock;available+=stock*slotMaterialXp(getSlotLayout(layout));}
 for(const protectedKey of protectedKeys){const [layout,index]=protectedKey.split(':');if(ownsSlot(p,layout,Number(index))){eligible--;available-=slotMaterialXp(getSlotLayout(layout));}}
 const maxed=level>=SLOT_REINFORCE_MAX_STEPS,cost=maxed?0:slotEnhanceCost(level);
 const remainingToMax=Array.from({length:Math.max(0,SLOT_REINFORCE_MAX_STEPS-level)},(_,i)=>slotEnhanceCost(level+i)).reduce((a,b)=>a+b,0)-xp;
 return {grade:slotCoverage(item),level,xp,cost,remaining:cost-xp,remainingToMax,maxed,available,eligible,canUpgrade:!maxed&&eligible>0};
}
// Return a safe exact-material preview: never spend more copies than would
// usefully raise the target to its cap, even if inventory is very large.
export function pickSlotGradeMaterials(p,id,copy,grade,current=[]){
 const quote=slotUpgradeQuote(p,id,copy),materials=[],seen=new Set();
 if(!quote?.canUpgrade)return {materials,eligibleCount:0,omittedCount:0};
 let selectedXp=0,eligibleCount=0,fromGrade=0;
 for(const source of current){
  const key=slotCopyKey(source.id,source.copy),layout=getSlotLayout(source.id);
  if(selectedXp>=quote.remainingToMax||slotCoverage(layout)===grade||seen.has(key)||!isSlotMaterial(p,source.id,source.copy,id,copy))continue;
  materials.push(source);seen.add(key);selectedXp+=slotMaterialXp(layout);
 }
 const protectedByType=new Map();
 const protect=(layout,index)=>{
  if(!Number.isInteger(index)||index<0||index>=(p.slotInventory?.[layout]??0))return;
  if(!protectedByType.has(layout))protectedByType.set(layout,new Set());
  protectedByType.get(layout).add(index);
 };
 protect(id,copy);
 for(const [layout,index] of Object.entries(p.slotPrimaryV102??{}))protect(layout,index);
 for(const [key,value] of Object.entries(p.slotLocks??{}))if(value===true){const [type,index]=key.split(':');protect(type,Number(index));}
 for(const [i,type] of (p.ringLayouts??[]).entries())if(type)protect(type,p.ringCopies?.[i]);
 for(const [type,stock] of Object.entries(p.slotInventory??{})){
  const layout=getSlotLayout(type);
  if(slotCoverage(layout)!==grade)continue;
  const blocked=protectedByType.get(type);
  eligibleCount+=stock-(blocked?.size??0);
  const xp=slotMaterialXp(layout);
  for(let index=0;index<stock&&selectedXp<quote.remainingToMax;index++){
   if(blocked?.has(index))continue;
   materials.push({id:type,copy:index});selectedXp+=xp;fromGrade++;
  }
 }
 return {materials,eligibleCount,omittedCount:eligibleCount-fromGrade};
}
function consumeSlotCopies(p,drops){
 for(const indices of drops.values())indices.sort((a,b)=>a-b);
 const moveIndex=(layout,index)=>{
  const removed=drops.get(layout);
  if(!removed)return index;
  let lo=0,hi=removed.length;
  while(lo<hi){const mid=(lo+hi)>>1;if(removed[mid]<index)lo=mid+1;else hi=mid;}
  return removed[lo]===index?null:index-lo;
 };
 const moveMetadata=meta=>Object.fromEntries(Object.entries(meta).flatMap(([oldKey,value])=>{
  const [layout,rawIndex]=oldKey.split(':'),nextIndex=moveIndex(layout,Number(rawIndex));
  return nextIndex===null?[]:[[slotCopyKey(layout,nextIndex),value]];
 }));
 for(const [layout,indices] of drops)p.slotInventory[layout]-=indices.length;
 p.slotLevels=moveMetadata(p.slotLevels);
 p.slotLocks=moveMetadata(p.slotLocks);
 p.slotReinforcementXp=moveMetadata(p.slotReinforcementXp);
 p.ringCopies=p.ringCopies.map((index,area)=>p.ringLayouts[area]?moveIndex(p.ringLayouts[area],index):0);
 p.slotPrimaryV102=Object.fromEntries(Object.entries(p.slotPrimaryV102??{}).map(([id,index])=>[id,moveIndex(id,index)]).filter(([,index])=>index!==null));
 return moveIndex;
}
export const duplicateSlotCost=level=>10*(level+1);
function slotDuplicateSources(p,id,target){
 const protectedKeys=new Set();
 const protect=key=>{
  if(!key.startsWith(id+':'))return;
  const copy=Number(key.slice(id.length+1));
  if(ownsSlot(p,id,copy))protectedKeys.add(copy);
 };
 for(const field of [p.slotLevels,p.slotReinforcementXp,p.slotLocks]){
  for(const [key,value] of Object.entries(field??{}))if(value)protect(key);
 }
 for(let i=0;i<2;i++)if(p.ringLayouts?.[i]===id)protect(slotCopyKey(id,p.ringCopies[i]));
 protect(slotCopyKey(id,target));
 const stock=p.slotInventory[id];
 return {stock,protectedKeys,available:stock-protectedKeys.size};
}
export function bestDuplicateSlotTarget(p,id){
 if(!(p.slotInventory?.[id]>0)||!getSlotLayout(id))return null;
 const area=p.ringLayouts?.indexOf(id)??-1;
 if(area>=0)return p.ringCopies[area];
 const canonical=p.slotPrimaryV102?.[id];
 if(ownsSlot(p,id,canonical))return canonical;
 let target=0,best=-1,bestXp=-1;
 for(const field of [p.slotLevels,p.slotReinforcementXp])for(const key of Object.keys(field??{})){
  if(!key.startsWith(id+':'))continue;
  const copy=Number(key.slice(id.length+1)),level=p.slotLevels?.[key]??0,xp=p.slotReinforcementXp?.[key]??0;
  if(!ownsSlot(p,id,copy))continue;
  if(level>best||level===best&&(xp>bestXp||xp===bestXp&&copy<target)){target=copy;best=level;bestXp=xp;}
 }
 return target;
}
export function duplicateSlotQuote(p,id,copy=bestDuplicateSlotTarget(p,id),all=false){
 if(!ownsSlot(p,id,copy))return null;
 const key=slotCopyKey(id,copy),level=p.slotLevels?.[key]??0;
 const {stock,protectedKeys,available}=slotDuplicateSources(p,id,copy);
 const needed=level<SLOT_REINFORCE_MAX_STEPS?duplicateSlotCost(level):0;
 let nextLevel=level,used=0;
 while(nextLevel<SLOT_REINFORCE_MAX_STEPS&&available-used>=duplicateSlotCost(nextLevel)){
  used+=duplicateSlotCost(nextLevel++);
  if(!all)break;
 }
 const indices=[];
 for(let i=0;i<stock&&indices.length<used;i++)if(!protectedKeys.has(i))indices.push(i);
 return {id,copy,level,nextLevel,used,available,needed,indices};
}
export function duplicateSlotBatchQuote(p){
 const rows=Object.keys(p.slotInventory??{}).sort().filter(id=>p.slotInventory[id]>1)
  .map(id=>duplicateSlotQuote(p,id,undefined,true)).filter(row=>row?.used);
 return {rows,total:rows.reduce((sum,row)=>sum+row.used,0)};
}
function applyDuplicateRows(p,rows){
 const moveIndex=consumeSlotCopies(p,new Map(rows.map(row=>[row.id,row.indices])));
 return rows.map(row=>{
  const nextCopy=moveIndex(row.id,row.copy),key=slotCopyKey(row.id,nextCopy);
  p.slotLevels[key]=row.nextLevel;
  if(row.nextLevel>=SLOT_REINFORCE_MAX_STEPS)delete p.slotReinforcementXp[key];
  return {...row,copy:nextCopy};
 });
}
const exactDuplicateQuote=(a,b)=>!!(a&&b&&a.id===b.id&&a.copy===b.copy&&a.level===b.level&&a.nextLevel===b.nextLevel
 &&a.used===b.used&&a.indices?.length===b.indices.length&&b.indices.every((n,i)=>a.indices[i]===n));
export function reinforceSlotDuplicates(raw,id,copy,expected,now=Date.now()){
 const p=normalizeGrowth(raw,now),quote=duplicateSlotQuote(p,id,copy);
 if(copy!==bestDuplicateSlotTarget(p,id)||!quote?.used||!exactDuplicateQuote(expected,quote))return {growth:p,result:null};
 return {growth:p,result:applyDuplicateRows(p,[quote])[0]};
}
export function batchReinforceSlotDuplicates(raw,expected,now=Date.now()){
 const p=normalizeGrowth(raw,now),quote=duplicateSlotBatchQuote(p);
 if(!quote.total||expected?.total!==quote.total||expected?.rows?.length!==quote.rows.length||
  !quote.rows.every((row,i)=>exactDuplicateQuote(expected.rows[i],row)))return {growth:p,result:null};
 return {growth:p,result:{rows:applyDuplicateRows(p,quote.rows),total:quote.total}};
}
export function reinforceSlot(raw,id,copy,materials,now=Date.now()){
 const p=normalizeGrowth(raw,now),quote=slotUpgradeQuote(p,id,copy),fail={growth:p,result:null};
 if(!quote?.canUpgrade||!Array.isArray(materials)||!materials.length||materials.length>2000)return fail;
 const drops=new Map(),seen=new Set();let addedXp=0;
 for(const source of materials){
  const {id:src,copy:index}=source??{},key=slotCopyKey(src,index);
  if(addedXp>=quote.remainingToMax||seen.has(key)||!isSlotMaterial(p,src,index,id,copy))return fail;
  if(!drops.has(src))drops.set(src,[]);
  drops.get(src).push(index);seen.add(key);addedXp+=slotMaterialXp(getSlotLayout(src));
 }
 const moveIndex=consumeSlotCopies(p,drops);
 const nextCopy=moveIndex(id,copy),key=slotCopyKey(id,nextCopy);
 let level=quote.level,xp=quote.xp+addedXp;
 while(level<SLOT_REINFORCE_MAX_STEPS&&xp>=slotEnhanceCost(level)){xp-=slotEnhanceCost(level);level++;}
 if(level)p.slotLevels[key]=level;
 if(xp&&level<SLOT_REINFORCE_MAX_STEPS)p.slotReinforcementXp[key]=xp;
 else delete p.slotReinforcementXp[key];
 return {growth:p,result:{id,copy:nextCopy,level,xp:p.slotReinforcementXp[key]??0,consumed:materials.length,addedXp}};
}
// V95 callers cannot spend gold. The new flow always supplies chosen materials.
export function upgradeFollowerSlot(raw,id,copy,expected,now=Date.now(),_ring=0,materials=null){
 const p=normalizeGrowth(raw,now);
 return Array.isArray(materials)&&slotUpgradeQuote(p,id,copy)?.level===expected?reinforceSlot(p,id,copy,materials,now).growth:p;
}
export const FOLLOWER_DRAW_COUNTS=Object.freeze([1,10,50,500]);
export function drawRingLayouts(raw,count=1,random=Math.random,now=Date.now(),ring=0,{clamped=false,discountLevel=0,extraLevel=0,starterDraw=false}={}){
 const p=normalizeGrowth(raw,now);
 const status=slotDrawStatus(p),remaining=status.levelDrawTarget-status.tierDraws;
 const crossing=!status.finalTier&&remaining>0&&count>remaining;
 const allowedCount=FOLLOWER_DRAW_COUNTS.includes(count)||clamped&&Number.isInteger(count)&&count>0&&count<=Math.max(...FOLLOWER_DRAW_COUNTS)&&count===remaining;
 if(!validRing(ring)||!allowedCount||crossing)return {growth:p,ids:[]};
 const cost=followerDrawCost(count,GACHA_COST,discountLevel);
 if(p.slotShards<cost)return {growth:p,ids:[]};
 const guided=starterDraw&&count===1&&ring===0&&!p.starterSlotDrawV157;
 const chance=guided?0:followerDrawChance(extraLevel),ids=[],added={},outcomes=[];
 // Advance only the temporary paid-draw counter so each pull uses its own
 // level. Bonus pulls share the paid pull's odds and do not earn draw XP.
 const rolling={slotDrawV96:{...p.slotDrawV96}};
 for(let i=0;i<count;i++){
  ids.push(guided?'twin':rollSlotLayout(random,rolling));
  if(chance>0&&random()<chance)ids.push(rollSlotLayout(random,rolling));
  rolling.slotDrawV96.draws=Math.min(status.levelDrawTarget,rolling.slotDrawV96.draws+1);
 }
 for(const id of ids){
  outcomes.push({id,duplicate:p.slotInventory[id]+(added[id]||0)>0});
  added[id]=(added[id]||0)+1;
  if(p.slotInventory[id]+added[id]>SHARED_SLOT_MAX_STOCK)return {growth:p,ids:[]};
 }
 p.slotShards-=cost;
 for(const [id,n] of Object.entries(added)){if(p.slotInventory[id]===0)p.slotPrimaryV102[id]=0;p.slotInventory[id]+=n;}
 p.slotDiscoveriesV111=slotCodexDiscoveries(p);
 const {levelDrawTarget}=slotDrawStatus(p);
 p.slotDrawV96.draws=Math.min(levelDrawTarget,p.slotDrawV96.draws+count);
 p.slotDrawV96.totalDraws=Math.min(Number.MAX_SAFE_INTEGER,p.slotDrawV96.totalDraws+count);
 return {growth:p,ids,outcomes};
}
export function promoteSlotDraw(raw,now=Date.now()){
 const p=normalizeGrowth(raw,now);
 if(!slotDrawStatus(p).canPromote)return p;
 p.slotDrawV96.tier++;p.slotDrawV96.draws=0;p.slotDrawV96.legacyCoverage=0;
 return p;
}
export function drawRingLayout(raw,random=Math.random,now=Date.now(),ring=0){
 const {growth,ids}=drawRingLayouts(raw,1,random,now,ring);return {growth,id:ids[0]??null};
}
export function drawFollowerSlot(raw,now=Date.now(),random=Math.random){return drawRingLayout(raw,random,now,0);}
export function drawFollowerEggs(raw,count=1,random=Math.random,now=Date.now(),{discountLevel=0,extraLevel=0,autoEquip=true,starterDraw=false}={}){
 const p=normalizeGrowth(raw,now),items=[];
 if(!FOLLOWER_DRAW_COUNTS.includes(count))return {growth:p,items};
 const cost=followerDrawCost(count,GACHA_COST,discountLevel);
 if(p.followerEggShards<cost)return {growth:p,items};
 const guided=starterDraw&&count===1&&!p.starterFollowerV157;
 const chance=guided?0:followerDrawChance(extraLevel);
 const award=()=>{
  const received=guided?'yellow':BASIC[Math.min(BASIC.length-1,Math.max(0,Math.floor((Number(random())||0)*BASIC.length)))].id;
  addFollower(p,received,0,0,autoEquip);items.push({id:p.followers.at(-1).id,received});
 };
 for(let i=0;i<count;i++){
  award();
  if(chance>0&&random()<chance)award();
 }
 p.followerEggShards-=cost;p.followerRecruited+=items.length;
 return {growth:p,items};
}
export function drawFollowerEgg(raw,random=Math.random,now=Date.now()){
 const {growth,items}=drawFollowerEggs(raw,1,random,now);return {growth,...(items[0]||{id:null})};
}
// Old clients may request the retired exchange; the merged balance is unchanged.
export function exchangeSlotShards(raw,_direction,_count=1,now=Date.now()){
 return normalizeGrowth(raw,now);
}
export function setRingLayoutLock(raw,layer,id,copy,locked,now=Date.now()){
 const p=normalizeGrowth(raw,now);
 if(!validRing(layer)||!ownsSlot(p,id,copy)||typeof locked!=='boolean')return p;
 const key=slotCopyKey(id,copy);
 if(locked)p.slotLocks[key]=true;else delete p.slotLocks[key];
 return p;
}
// A stale UI may still try the old action. Keep the save and currency unchanged.
export function dismantleRingLayout(raw,_id,_ring=0,now=Date.now(),_copy=null){
 return normalizeGrowth(raw,now);
}
export function fusionPreview(raw,a,b){const p=normalizeGrowth(raw),x=p.followers.find(u=>u.id===a),y=p.followers.find(u=>u.id===b);if(!x||!y||a===b||x.stars!==y.stars)return null;const m=FUSIONS.find(v=>[x.type,y.type].includes(v.a)&&[x.type,y.type].includes(v.b));return m?{type:m.id,xp:Math.floor((x.xp+y.xp)/2),stars:x.stars}:null;}
export function fuseFollowers(raw,_a,_b,now=Date.now()){return normalizeGrowth(raw,now);}
function ascensionCandidates(p,target){
 const assigned=new Set([...p.formation,...p.equipped]);
 return p.followers.filter(u=>u.id!==target.id&&u.type===target.type&&!u.stars&&!u.levelXp&&!u.locked&&!assigned.has(u.id));
}
export function ascensionProgress(p,id){
 const target=p.followers.find(u=>u.id===id);
 if(!target)return null;
 const need=ascensionCost(target.stars),eligible=ascensionCandidates(p,target);
 const ids=eligible.sort((a,b)=>a.xp-b.xp||a.id.localeCompare(b.id,'en')).slice(0,need).map(u=>u.id);
 return {need,available:eligible.length,ids,legacy:eligible.slice(0,need).filter(u=>u.xp>0).length,ready:target.stars<LEGACY_MAX_FOLLOWER_RANK&&eligible.length>=need};
}
export function hasAscensionReady(p){
 const total=new Map(),assigned=new Set([...p.formation,...p.equipped]);
 for(const u of p.followers)if(!u.stars&&!u.levelXp&&!u.locked&&!assigned.has(u.id))total.set(u.type,(total.get(u.type)||0)+1);
 return p.followers.some(u=>u.stars<LEGACY_MAX_FOLLOWER_RANK&&(total.get(u.type)||0)-Number(!u.stars&&!u.levelXp&&!u.locked&&!assigned.has(u.id))>=ascensionCost(u.stars));
}
export function ascendFollower(raw,id,now=Date.now(),expectedIds){
 const p=normalizeGrowth(raw,now),target=p.followers.find(u=>u.id===id),progress=ascensionProgress(p,id);
 if(!progress?.ready||expectedIds&&(expectedIds.length!==progress.ids.length||expectedIds.some((material,i)=>material!==progress.ids[i])))return p;
 const consumed=new Set(progress.ids);p.followers=p.followers.filter(u=>!consumed.has(u.id));
 target.stars++;p.ascensionsDone++;p.ascensionMaterialsUsed+=consumed.size;
 return p;
}
export function drawRelic(raw,now=Date.now(),random=Math.random){return drawParts(raw,1,now,random);}
export function dungeonInfo(id){
 const n=nat(id);
 if(n<1||n>5*DUNGEON_MAX_LEVEL)return null;
 const kind=(n-1)%5,difficulty=1+Math.floor((n-1)/5),d=DUNGEONS.find(x=>x.legacyKind===kind);
 if(!d)return null;
 const goal=d.mode==='kills'?(kind===2?15+difficulty*5:25+difficulty*10):0;
 const depotGold=9000+450*(difficulty-1),bonusCoins=0;
 const followerDrawTickets=100+2*(difficulty-1);
 const amount=kind===1?20*difficulty:kind===4?25+5*difficulty:kind===2?99+difficulty:kind===3?followerDrawTickets:depotGold;
 const split=kind===2&&difficulty>=SLOT2_DUNGEON_TIER;
 const slotTotal=kind===2?amount:0;
 // The slot wallet is shared; retain the existing internal A/B proportions.
 const slot2Amount=split?Math.round(slotTotal*(Math.min(95,40+5*(difficulty-SLOT2_DUNGEON_TIER)))/100):0;
 const slot1Amount=slotTotal-slot2Amount;
 return {...d,id:n,kind,difficulty,time:60,goal,amount,bonusCoins,slot1Amount,slot2Amount};
}
// Return from a win at the next tier of the same dungeon. Abandoning,
// losing, or clearing the last tier leaves the original selection in place.
export function researchBaseDiscountMs(campaign){
 let tier=cap(campaign?.growth?.clears?.[1],DUNGEON_MAX_LEVEL);
 const betaClears=campaign?.betaV76?.dungeonClears;
 if(betaClears)for(let i=DUNGEON_MAX_LEVEL;i>tier;i--){
   if(betaClears[5*(i-1)+2]===true){tier=i;break;}
 }
 return tier*dungeonInfo(2).amount*1000;
}
export function dungeonReturnId(id,won=false){
 const current=dungeonInfo(id);
 if(!current||current.retired)return false;
 return won&&current.difficulty<DUNGEON_MAX_LEVEL?current.id+5:current.id;
}
export function dungeonAllowed(raw,id,now=Date.now(),sweep=false){const p=normalizeGrowth(raw,now),d=dungeonInfo(id);return !!d&&!d.retired&&p.used[d.kind]<DUNGEON_DAILY_LIMIT&&d.difficulty<=p.clears[d.kind]+(sweep?0:1);}
export function rewardDungeon(raw,id,runId,now=Date.now(),sweep=false){
 const p=normalizeGrowth(raw,now),d=dungeonInfo(id);
 if(!runId||!d||p.dungeonRuns[runId]||!dungeonAllowed(p,id,now,sweep))return {growth:p,tickets:0,points:0,awarded:false};
 p.dungeonRuns[runId]=true;p.used[d.kind]++;p.clears[d.kind]=Math.max(p.clears[d.kind],d.difficulty);
 const outerUnlocked=!p.outerResearchRequired&&d.kind===2&&d.difficulty>=SLOT2_DUNGEON_TIER&&!p.slotOuterUnlocked;
 if(outerUnlocked){p.slotOuterUnlocked=true;if(p.slotInventory.starter<SHARED_SLOT_MAX_STOCK){if(!p.ringLayouts[1]&&!sameSlotLayoutType(p.ringLayouts[0],'starter')){p.ringLayouts[1]='starter';p.ringCopies[1]=bestDuplicateSlotTarget(p,'starter')??0;}if(p.slotInventory.starter===0)p.slotPrimaryV102.starter=0;p.slotInventory.starter++;p.slotDiscoveriesV111=slotCodexDiscoveries(p);}}
 const {slot1Amount,slot2Amount}=d;
 const sum=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
 if(d.kind===0)p.coins=sum(p.coins,d.amount);
 if(d.kind===2)p.slotShards=sum(p.slotShards,slot1Amount+slot2Amount);
 if(d.kind===3)p.followerEggShards=sum(p.followerEggShards,d.amount);
 return {growth:p,tickets:0,points:0,awarded:true,reward:{runId,kind:d.kind,amount:d.kind===1?researchBaseDiscountMs({growth:p})/1000:d.amount,slot1Amount,slot2Amount,bonusCoins:d.bonusCoins,outerUnlocked}};
}
export function battleUnits(raw){const p=normalizeGrowth(raw);return p.formation.flatMap((id,slot)=>{const u=formationFollower(p,id);return u?[{...u,stars:Math.max(u.stars,areaFollowerUpgrade(p,u.type,Math.floor(slot/3)).rank),trainingRank:followerRank(u.stars),followerId:u.id,colorId:u.type,shape:followerShape(u.xp),slot,x:0,y:0}]:[];});}
export function applyBattleProgress(raw,run,now=Date.now()){const p=normalizeGrowth(raw,now);if(!run?.id)return p;const old=p.ledger[run.id]||{shards:{},xp:{}},next={shards:{...old.shards},xp:{...old.xp},captures:Math.max(0,nat(old.captures))};

 for(const m of BASIC){const n=nat(run.shards?.[m.id]),delta=Math.max(0,n-nat(old.shards?.[m.id]));p.shards[m.id]+=delta;next.shards[m.id]=Math.max(n,nat(old.shards?.[m.id]));}
 for(const [id,n0] of Object.entries(run.xp||{})){const n=nat(n0),delta=Math.max(0,n-nat(old.xp?.[id])),u=p.followers.find(v=>v.id===id);if(u)u.xp=cap(u.xp+delta,ASCEND_XP);next.xp[id]=Math.max(n,nat(old.xp?.[id]));}
 p.ledger[run.id]=next;return p;
}
// New physical follower training has separate XP; legacy battle XP and area ranks stay intact.
export const FOLLOWER_LEVEL_CAPS=Object.freeze([10,20,30]);
export const FOLLOWER_INDIVIDUAL_MAX_LEVEL=FOLLOWER_LEVEL_CAPS.at(-1);
export const FOLLOWER_TRAINING_COSTS=Object.freeze([500,1000,2000]);
// Preserve the persisted cumulative counter so already-spent materials and rank survive this change.
const FOLLOWER_TRAINING_OFFSETS=Object.freeze([0,500,1500]);
const FOLLOWER_DAMAGE_OFFSETS=Object.freeze([0,10,30]);
const FOLLOWER_XP_BY_RANK=FOLLOWER_LEVEL_CAPS.map((maxLevel,rank)=>{
 const steps=maxLevel-1,mean=FOLLOWER_TRAINING_COSTS[rank]/steps;
 const costs=Array.from({length:steps},(_,i)=>Math.floor(mean*(.5+i/(steps-1))));
 const extra=FOLLOWER_TRAINING_COSTS[rank]-costs.reduce((sum,n)=>sum+n,0);
 for(let i=steps-extra;i<steps;i++)costs[i]++;
 return costs.reduce((rows,cost)=>(rows.push(rows.at(-1)+cost),rows),[0,0]);
});
export function followerLevelRequiredXp(level,rank=0){
 const rows=FOLLOWER_XP_BY_RANK[followerRank(rank)];
 return Number.isInteger(level)&&level>=2&&level<rows.length?rows[level]-rows[level-1]:0;
}
export const FOLLOWER_MAX_LEVEL_XP=3500;
export function followerTraining(unit){
 const rank=followerRank(unit?.trainingRank??unit?.stars),maxLevel=FOLLOWER_LEVEL_CAPS[rank],xpCap=FOLLOWER_TRAINING_COSTS[rank];
 const total=cap(nat(unit?.levelXp)-FOLLOWER_TRAINING_OFFSETS[rank],xpCap);
 const rows=FOLLOWER_XP_BY_RANK[rank];
 let lo=1,hi=maxLevel;
 while(lo<hi){
  const middle=Math.ceil((lo+hi)/2);
  if(rows[middle]<=total)lo=middle;else hi=middle-1;
 }
 const level=lo,xp=total-rows[level];
 return {total,level,xp,required:followerLevelRequiredXp(level+1,rank),rank,maxLevel,xpCap,ready:level===maxLevel&&rank<FOLLOWER_LEVEL_CAPS.length-1};
}
export function followerStoredTrainingXp(rank,total){
 rank=followerRank(rank);
 return FOLLOWER_TRAINING_OFFSETS[rank]+cap(total,FOLLOWER_TRAINING_COSTS[rank]);
}
export function promoteTrainedFollower(raw,id,expectedRank,now=Date.now()){
 const p=normalizeGrowth(raw,now),unit=p.followers.find(u=>u.id===id);
 if(!unit)return p;
 const current=followerTraining(unit);
 if(!current.ready||current.rank!==expectedRank)return p;
 unit.stars=current.rank+1;unit.levelXp=followerStoredTrainingXp(unit.stars,0);p.ascensionsDone++;
 return p;
}
export function followerTrainingDamage(unit){
 const {level,rank}=followerTraining(unit);
 return (100+FOLLOWER_DAMAGE_OFFSETS[rank]+level)/100;
}
export function followerSectorStats(unit,growth,area=null){
 const potency=area==null?1:ringSlotMultiplier(growth,area);
 const id=unit.followerId??unit.id;
 const bonus=id&&!basicFollowerInfo(id)?followerTrainingDamage(unit):1;
 const v=abilityValues(unit,potency);
 const areaRank=area==null?0:areaFollowerUpgrade(growth,unit.type??unit.colorId,area).rank;
 const strength=abilityValues({...unit,stars:areaRank},potency).strength*bonus;
 return {potency,v:{...v,strength},multiplier:(unit.type??unit.colorId)==='homing'?potency*bonus:strength};
}
export function followerTrainingMaterials(p,id){
 const assigned=new Set([...p.equipped,...p.formation]);
 return p.followers.filter(u=>u.id!==id&&!assigned.has(u.id)&&!u.locked&&!u.levelXp&&!u.xp&&!u.stars);
}
export function trainFollower(raw,id,ids,now=Date.now()){
 const p=normalizeGrowth(raw,now),target=p.followers.find(u=>u.id===id),materials=Array.isArray(ids)?new Set(ids):new Set();
 const current=followerTraining(target),remaining=current.xpCap-current.total;
 if(!target||!materials.size||materials.size!==ids.length||materials.size>remaining)return p;
 const eligible=new Set(followerTrainingMaterials(p,id).map(u=>u.id));
 if(![...materials].every(key=>eligible.has(key)))return p;
 target.levelXp=followerStoredTrainingXp(current.rank,current.total+materials.size);
 p.followers=p.followers.filter(u=>!materials.has(u.id));
 return p;
}
export function setFollowerTrainingLock(raw,id,locked,now=Date.now()){
 const p=normalizeGrowth(raw,now),target=p.followers.find(u=>u.id===id);
 if(target){if(locked)target.locked=true;else delete target.locked;}
 return p;
}
export const followerHomingTurnRate=(rate,potency=1)=>Math.min(12,rate*potency)*.7;
export const BRAKE_DURATION = 2;
export function brakeSlow(stars=0){return Math.min(45,25+2*cap(stars,1000))/100;}
export function abilityValues(u,power=1){const stars=cap(u.stars,1000),lv=Math.max(1,u.level||followerLevel(u.xp)),strength=Math.min(30,power*(1+stars*.85+(lv-1)*.008));return {strength,stars,brakeSlow:brakeSlow(stars),brakeDuration:BRAKE_DURATION,count:Math.min(12,2+stars),bounces:Math.min(12,1+stars),radius:Math.min(240,75*(1+.25*stars)*Math.sqrt(strength)),heavy:Math.min(12,(2+.5*stars)*strength),chance:1,homingTurnRate:Math.min(12,1.5+.025*(lv-1)+.75*stars),depth:Math.min(4,1+stars)};}

export function migrateGrowthV38(raw,now=Date.now()){const p=normalizeGrowth(raw,now);if(p.simplifiedV38)return p;for(const m of BASIC){const count=p.shards[m.id];for(let i=0;i<Math.floor(count/10);i++)addFollower(p,m.id);p.coins+=(count%10)*20;p.shards[m.id]=0;}p.coins+=p.ascensionStones*500;p.ascensionStones=0;p.simplifiedV38=true;return p;}
