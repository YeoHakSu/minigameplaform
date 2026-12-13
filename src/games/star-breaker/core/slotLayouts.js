// One clock cell is 30 degrees, clockwise from twelve o'clock.
// Both areas use a shared inventory with per-copy enhancement metadata.
export const SLOT_COLORS=Object.freeze(['#75a9ed','#e6b96c','#c3a0eb','#63bbb0','#e18a9c','#bbce77']);
export const START_SLOT_TICKETS=3;
export const GACHA_COST=50,SLOT2_DUNGEON_TIER=4;
export const SLOT_GRADES={
 4:{name:'일반',color:'#b6c6d7',cost:200},6:{name:'레어',color:'#77c4f5',cost:320},
 8:{name:'에픽',color:'#c798f4',cost:500},10:{name:'전설',color:'#f7c56d',cost:760},
 12:{name:'신화',color:'#f798ad',cost:1100},
};
// Keep the total probability mass of each V93 grade. Each eligible
// orientation within a grade now has the same chance.
const W4=54/4,W6=27/4,W8=11/4,W10=5/4,W12=2.5/4;
const BASE_SLOT_LAYOUTS=[
 // General: a concentrated upper/lower arc, or left/right and top/bottom arcs.
 {id:'starter',name:'기본형',cells:[[10,4]],weight:W4},
 {id:'common-south',name:'아래쪽 집중형',cells:[[4,4]],weight:W4},
 {id:'twin',name:'좌우 대칭형',cells:[[2,2],[8,2]],weight:W4},
 {id:'common-polar',name:'상하 대칭형',cells:[[11,2],[5,2]],weight:W4},
 // Rare: half coverage, two-way concentration, or balanced distribution.
 {id:'rare-half',name:'반원 집중형',cells:[[9,6]],weight:W6},
 {id:'rare-split',name:'기울어진 양방형',cells:[[10,4],[4,2]],weight:W6},
 {id:'diagonal',name:'대각 교차형',cells:[[6,3],[0,3]],weight:W6},
 {id:'rare-three',name:'삼방형',cells:[[11,2],[3,2],[7,2]],weight:W6},
 // Epic and legendary arcs never overlap, even when they adjoin.
 {id:'epic-pair',name:'양방 광역형',cells:[[10,4],[4,4]],weight:W8},
 {id:'epic-offset',name:'비대칭 광역형',cells:[[10,5],[4,3]],weight:W8},
 {id:'epic-focus',name:'반원 보조형',cells:[[9,6],[5,2]],weight:W8},
 {id:'epic-three',name:'삼방 광역형',cells:[[10,3],[2,3],[6,2]],weight:W8},
 {id:'legend-pair',name:'양방 집중형',cells:[[10,6],[5,4]],weight:W10},
 {id:'legend-twin',name:'이중 광역형',cells:[[11,5],[4,5]],weight:W10},
 {id:'legend-flank',name:'측면 분산형',cells:[[1,4],[6,2],[9,4]],weight:W10},
 {id:'tri',name:'삼중 혼합형',cells:[[0,3],[3,3],[7,4]],weight:W10},
 {id:'balanced',name:'균등 광역형',cells:[[0,4],[4,4],[8,4]],weight:W12},
 {id:'full-pair',name:'반원 대칭형',cells:[[0,6],[6,6]],weight:W12},
 {id:'mythic-anchor',name:'축 집중형',cells:[[9,6],[3,4],[7,2]],weight:W12},
 {id:'mythic-cross',name:'교차 지원형',cells:[[2,5],[7,5],[0,2]],weight:W12},
 // Retired designs remain viewable/equippable and preserve all copy metadata.
 {id:'common-east',name:'오른쪽 집중형',cells:[[1,4]],weight:0},
 {id:'common-west',name:'왼쪽 집중형',cells:[[7,4]],weight:0},
 {id:'rare-stagger',name:'엇갈린 삼각형',cells:[[10,3],[2,3]],weight:0},
 {id:'near',name:'인접형',cells:[[11,2],[2,2]],weight:0},
 {id:'offset',name:'엇갈림형',cells:[[11,2],[4,4]],weight:0},
 {id:'wide',name:'전방 집중형',cells:[[8,8]],weight:0},
 {id:'focused',name:'집중 광역형',cells:[[9,6],[3,3],[6,3]],weight:0},
 {id:'full',name:'전방위형',cells:[[0,12]],weight:0},
 {id:'classic-in',name:'기존 배치 A',cells:[[10,4],[2,4],[6,4]]},
 {id:'classic-out',name:'기존 배치 B',cells:[[0,4],[4,4],[8,4]]},
 {id:'legacy-right',name:'기존 우측형',cells:[[0,4]]},
 {id:'legacy-left',name:'기존 좌측형',cells:[[6,4]]},
 {id:'legacy-twin',name:'기존 대칭형',cells:[[1,3],[7,3]]},
];
export const SLOT_DRAW_MAX_TIER=2;
export const SLOT_DRAW_LAYOUTS=Object.freeze(BASE_SLOT_LAYOUTS.filter(item=>item.weight>0));
const promotionSuffix=['','-ascended','-exalted'];
const layoutIdAtTier=(id,tier)=>id+promotionSuffix[tier];
export const SLOT_LAYOUTS=[...BASE_SLOT_LAYOUTS,...[1,2].flatMap(tier=>SLOT_DRAW_LAYOUTS.map(item=>({...item,id:layoutIdAtTier(item.id,tier),baseId:item.id,tier,weight:0})))];
export const slotItemTier=item=>item?.tier??0;
export const slotCoverage=item=>item?.cells.reduce((n,[,length])=>n+length,0)??0;
export const slotGrade=item=>SLOT_GRADES[slotCoverage(item)];
export const slotCopyKey=(id,copy)=>id+':'+copy;
export const slotCopyLocked=(growth,layer,id,copy)=>(growth?.slotPoolV96===true?growth.slotLocks:layer===0?growth?.slotLocks:layer===1?growth?.outerSlotLocks:undefined)?.[slotCopyKey(id,copy)]===true;
export const SLOT_REINFORCE_MAX=5;
export const SLOT_REINFORCE_MAX_STEPS=SLOT_REINFORCE_MAX-1;
// Saves store the number of upgrades purchased (zero means the base Lv.1).
export const slotReinforcementLevel=steps=>1+bounded(steps,SLOT_REINFORCE_MAX_STEPS);
export const slotMultiplier=(level=1,tier=0)=>(10+5*bounded(tier,SLOT_DRAW_MAX_TIER)+(Math.max(1,bounded(level,SLOT_REINFORCE_MAX))-1))/10;
export const slotUpgradeCost=(item,level)=>slotGrade(item).cost*(1+level);
export const ringSlotLevel=(growth,layer)=>(layer===1&&growth?.slotPoolV96!==true?growth?.outerSlotLevels:growth?.slotLevels)?.[slotCopyKey(growth.ringLayouts?.[layer],growth.ringCopies?.[layer]??0)]??0;
const byId=new Map(SLOT_LAYOUTS.map(item=>[item.id,item]));
const classic=['classic-in','classic-out'];
const previous={
 '01':['starter','starter'],'02':['wide','starter'],'03':['legacy-twin','legacy-twin'],
 '04':['legacy-left','legacy-right'],'05':classic,
};
const mod=(x,n)=>((x%n)+n)%n;
const TAU=2*Math.PI;
// Each legacy pool could independently hold 999,999 copies of one layout.
export const SHARED_SLOT_MAX_STOCK=1999998;
const bounded=(n,max)=>Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):0;
const count=n=>bounded(n,999999);
const sharedCount=n=>bounded(n,SHARED_SLOT_MAX_STOCK);
const shardCount=n=>bounded(n,Number.MAX_SAFE_INTEGER);
const sumShards=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,shardCount(a)+shardCount(b));
export const getSlotLayout=id=>byId.get(id);
const drawCodexIds=new Set(SLOT_DRAW_LAYOUTS.map(({id})=>id));
function slotCodexBaseId(id){
 const layout=getSlotLayout(id),base=layout?.baseId??layout?.id;
 return drawCodexIds.has(base)?base:null;
}
// Codex entries record distinct base designs, never extra inventory copies.
export function slotCodexDiscoveries(growth, inventory=growth?.slotInventory){
 const ids=Array.isArray(growth?.slotDiscoveriesV111)?growth.slotDiscoveriesV111:[];
 const known=new Set([...ids,...Object.keys(inventory??{}).filter(id=>inventory[id]>0)].map(slotCodexBaseId));
 return SLOT_DRAW_LAYOUTS.filter(({id})=>known.has(id)).map(({id})=>id);
}

// Exact legacy geometry aliases (e.g. balanced / classic-out) are also the same design.
const slotLayoutSignatures=new Map(SLOT_LAYOUTS.map(item=>[item.id,item.cells.map(([start,length])=>start+':'+length).sort().join(',')]));
export const sameSlotLayoutType=(a,b)=>slotLayoutSignatures.has(a)&&slotLayoutSignatures.get(a)===slotLayoutSignatures.get(b);
export const slotLayoutColor=slot=>SLOT_COLORS[slot];
export const layoutForRing=(ids,layer)=>ids?.[layer]===null?null:getSlotLayout(ids?.[layer])??getSlotLayout(classic[layer]);
const emptyInventory=()=>Object.fromEntries(SLOT_LAYOUTS.map(({id})=>[id,0]));
const inventoryFrom=(raw,amount=count)=>Object.fromEntries(SLOT_LAYOUTS.map(({id})=>[id,amount(raw?.[id])]));
const validCopyKey=(key,inventory)=>{const match=/^([a-z-]+):(0|[1-9]\d*)$/.exec(key);return !!match&&Number(match[2])<inventory[match[1]];};
const locksFrom=(raw,inventory)=>Object.fromEntries(Object.entries(raw??{}).filter(([key,locked])=>locked===true&&validCopyKey(key,inventory)));
// Preserve paid legacy upgrade history; the new display, potency and purchase gates cap its effect.
const levelsFrom=(raw,inventory)=>Object.fromEntries(Object.entries(raw||{}).filter(([key,lv])=>validCopyKey(key,inventory)&&count(lv)>0).map(([k,lv])=>[k,Math.min(10,count(lv))]));
function readLegacySlotState(raw){
 const migrated=raw.slotGachaV65===true;
 const legacy=!!(raw.version||raw.slotLayout||raw.ringLayouts||raw.equipped?.length);
 const defaultRings=previous[raw.slotLayout]??(legacy?classic:['starter',null]);
 const inner=getSlotLayout(raw.ringLayouts?.[0])?.id??defaultRings[0];
 const priorOuter=getSlotLayout(raw.ringLayouts?.[1])?.id??(!migrated?defaultRings[1]:null);
 const inventory=inventoryFrom(raw.slotInventory),outerInventory=migrated?inventoryFrom(raw.outerSlotInventory):emptyInventory();
 const levels=levelsFrom(raw.slotLevels,inventory),outerLevels=levelsFrom(raw.outerSlotLevels,outerInventory);
 const locks=locksFrom(raw.slotLocks,inventory),outerLocks=locksFrom(raw.outerSlotLocks,outerInventory);
 let innerCopy=Math.min(count(raw.ringCopies?.[0]),Math.max(0,inventory[inner]-1)),outerCopy=count(raw.ringCopies?.[1]);
 const outerUsed=!!(raw.formation?.slice?.(3).some(Boolean)||raw.equipped?.length>3||
   priorOuter&&levels[slotCopyKey(priorOuter,outerCopy)]&&!(priorOuter===inner&&outerCopy===innerCopy));
 const unlocked=migrated?!!raw.slotOuterUnlocked:(!raw.outerResearchRequired&&count(raw.clears?.[2])>=SLOT2_DUNGEON_TIER)||outerUsed||legacy&&!!priorOuter;
 inventory[inner]=Math.max(1,inventory[inner]);
 if(!migrated&&priorOuter){
  if(priorOuter===inner&&outerCopy===innerCopy)outerCopy=innerCopy===0?1:0;
  outerInventory[priorOuter]=1;
  if(outerCopy<inventory[priorOuter]){
   for(let i=outerCopy;i<inventory[priorOuter]-1;i++){const next=levels[slotCopyKey(priorOuter,i+1)];if(next)levels[slotCopyKey(priorOuter,i)]=next;else delete levels[slotCopyKey(priorOuter,i)];const lock=locks[slotCopyKey(priorOuter,i+1)];if(lock)locks[slotCopyKey(priorOuter,i)]=true;else delete locks[slotCopyKey(priorOuter,i)];}
   const oldLevel=raw.slotLevels?.[slotCopyKey(priorOuter,outerCopy)];
   if(count(oldLevel))outerLevels[slotCopyKey(priorOuter,0)]=Math.min(10,count(oldLevel));
   if(raw.slotLocks?.[slotCopyKey(priorOuter,outerCopy)]===true)outerLocks[slotCopyKey(priorOuter,0)]=true;
   delete levels[slotCopyKey(priorOuter,--inventory[priorOuter])];delete locks[slotCopyKey(priorOuter,inventory[priorOuter])];
   if(priorOuter===inner&&innerCopy>outerCopy)innerCopy--;
  }
  inventory[inner]=Math.max(1,inventory[inner]);
  outerCopy=0;
 }
 const outer=priorOuter??(unlocked?'starter':null);
 if(outer){outerInventory[outer]=Math.max(1,outerInventory[outer]);outerCopy=Math.min(outerCopy,outerInventory[outer]-1);}
 const shards=v=>Number.isSafeInteger(v)&&v>0?v:0;
 return {slotGachaV65:true,ringLayouts:[inner,outer],ringCopies:[innerCopy,outer?outerCopy:0],slotInventory:inventory,outerSlotInventory:outerInventory,slotLevels:levels,outerSlotLevels:outerLevels,
 slotLocks:locksFrom(locks,inventory),outerSlotLocks:locksFrom(outerLocks,outerInventory),slotOuterUnlocked:unlocked,
 slot1Shards:migrated?shards(raw.slot1Shards):(raw.slotTickets==null?START_SLOT_TICKETS:count(raw.slotTickets))*GACHA_COST,slot2Shards:shards(raw.slot2Shards),
 slotTickets:0};
}
export const ringSlotMultiplier=(growth,layer)=>slotMultiplier(slotReinforcementLevel(ringSlotLevel(growth,layer)),slotItemTier(getSlotLayout(growth?.ringLayouts?.[layer])));
export const SLOT_DRAW_MAX_LEVEL=45;
export const SLOT_DRAWS_PER_LEVEL=50;
export const SLOT_DRAW_LEVEL_COSTS=Object.freeze(Array.from({length:SLOT_DRAW_MAX_LEVEL},(_,i)=>Math.min(SLOT_DRAWS_PER_LEVEL,10+i*5)));
export const SLOT_DRAW_LEVEL_THRESHOLDS=Object.freeze(SLOT_DRAW_LEVEL_COSTS.reduce((totals,cost)=>[...totals,totals.at(-1)+cost],[0]));
export const slotDrawLevelThreshold=(level,tier=0)=>{const lv=bounded(level,SLOT_DRAW_MAX_LEVEL);return tier>0?lv*SLOT_DRAWS_PER_LEVEL:SLOT_DRAW_LEVEL_THRESHOLDS[lv];};
export const SLOT_DRAW_STAGE_TARGET=SLOT_DRAW_LEVEL_THRESHOLDS.at(-1);
export const SLOT_DRAW_GATES=Object.freeze(Array.from({length:SLOT_DRAW_MAX_TIER+1},(_,tier)=>slotDrawLevelThreshold(SLOT_DRAW_MAX_LEVEL,tier)));
export const slotEnhanceCost=level=>4+4*bounded(level,SLOT_REINFORCE_MAX_STEPS);
export const slotMaterialXp=item=>({4:1,6:2,8:4,10:8,12:16})[slotCoverage(item)]??0;

export const SLOT_MYTHIC_UNLOCK_LEVEL=18;
const gradeUnlocks=[[4,0],[6,3],[8,5],[10,10],[12,SLOT_MYTHIC_UNLOCK_LEVEL]];
const legacyCoverageByTier=[6,8,10,12];
const legacyDrawGates=[100,250,500];
function normalizedSlotDraw(raw){
 const sourceTier=bounded(raw?.tier,3),tier=Math.min(sourceTier,SLOT_DRAW_MAX_TIER);
 const explicit=legacyCoverageByTier.includes(raw?.legacyCoverage)?raw.legacyCoverage:0;
 const isV96=raw!=null&&![97,100,101].includes(raw.schema);
 const oldGate=legacyDrawGates[tier];
 const draws=isV96&&sourceTier===3?oldGate:bounded(raw?.draws,SLOT_DRAW_GATES[tier]);
 let legacyCoverage=explicit;
 // Retain already unlocked rarities (not an inflated draw count) on older
 // saves. A subsequent manual promotion clears this migration floor.
 if(raw!=null&&raw.schema!==101){
  const oldLevel=1+Math.floor(Math.min(draws,oldGate)*19/oldGate);
  const oldNatural=Math.max(...[[4,0],[6,3],[8,5],[10,10],[12,15]].filter(([,level])=>level<=oldLevel).map(([grade])=>grade));
  const olderCoverage=sourceTier>=3||sourceTier===2&&oldLevel>=5?12:sourceTier>=2||sourceTier===1&&oldLevel>=5?10:sourceTier>=1||oldLevel>=5?8:oldLevel>=3?6:4;
  legacyCoverage=Math.max(explicit,oldNatural,raw.schema===100?0:isV96?legacyCoverageByTier[sourceTier]:olderCoverage);
 }
 return {schema:101,tier,draws,totalDraws:shardCount(raw?.totalDraws),legacyCoverage};
}
export function slotDrawStatus(growth){
 const {tier,draws,totalDraws,legacyCoverage}=normalizedSlotDraw(growth?.slotDrawV96);
 const drawLevel=tier>0?Math.floor(draws/SLOT_DRAWS_PER_LEVEL):SLOT_DRAW_LEVEL_THRESHOLDS.findLastIndex(threshold=>draws>=threshold);
 const atMax=drawLevel===SLOT_DRAW_MAX_LEVEL;
 const finalTier=tier===SLOT_DRAW_MAX_TIER;
 const maxCoverage=Math.max(drawLevel<SLOT_MYTHIC_UNLOCK_LEVEL?Math.min(10,legacyCoverage):legacyCoverage,...gradeUnlocks.filter(([,l])=>l<=drawLevel).map(([grade])=>grade));
 return {drawLevel,maxDrawLevel:SLOT_DRAW_MAX_LEVEL,drawXp:atMax?0:draws-slotDrawLevelThreshold(drawLevel,tier),drawXpTarget:atMax?0:tier>0?SLOT_DRAWS_PER_LEVEL:SLOT_DRAW_LEVEL_COSTS[drawLevel],
  drawTier:tier,canPromote:atMax&&!finalTier,finalTier,totalDraws,tierDraws:draws,promotionTarget:finalTier?0:SLOT_DRAW_GATES[tier],levelDrawTarget:SLOT_DRAW_GATES[tier],maxCoverage};
}
// Numeric roll callers are legacy tools, not the player draw path.
export const slotDrawLimit=drawTier=>legacyCoverageByTier[bounded(drawTier,SLOT_DRAW_GATES.length)];

// V96 merges the retired currencies at 1:1 (no historical exchange fee) and
// appends the old outer copies to the same-layout inner copies exactly once.
export function normalizeSlotState(raw={}){
 let inventory,levels,locks,ringLayouts,ringCopies,unlocked,balance;
 if(raw.slotPoolV96===true){
  inventory=inventoryFrom(raw.slotInventory,sharedCount);
  ringLayouts=[raw.ringLayouts?.[0]===null?null:getSlotLayout(raw.ringLayouts?.[0])?.id??'starter',getSlotLayout(raw.ringLayouts?.[1])?.id??null];
  if(ringLayouts[0])inventory[ringLayouts[0]]=Math.max(1,inventory[ringLayouts[0]]);
  ringCopies=ringLayouts.map((id,i)=>id?Math.min(sharedCount(raw.ringCopies?.[i]),Math.max(0,inventory[id]-1)):0);
  if(ringLayouts[1]&&!inventory[ringLayouts[1]]){ringLayouts[1]=null;ringCopies[1]=0;}
  levels=levelsFrom(raw.slotLevels,inventory);locks=locksFrom(raw.slotLocks,inventory);
  unlocked=Boolean(raw.slotOuterUnlocked);balance=shardCount(raw.slotShards);
 }else{
  const legacy=readLegacySlotState(raw);
  inventory={...legacy.slotInventory};levels={...legacy.slotLevels};locks={...legacy.slotLocks};
  ringLayouts=legacy.ringLayouts;ringCopies=[...legacy.ringCopies];
  if(ringLayouts[1])ringCopies[1]+=inventory[ringLayouts[1]];
  for(const [source,target] of [[legacy.outerSlotLevels,levels],[legacy.outerSlotLocks,locks]]){
   for(const [key,value] of Object.entries(source)){
    const [id,index]=key.split(':');target[slotCopyKey(id,inventory[id]+Number(index))]=value;
   }
  }
  for(const id of Object.keys(inventory))inventory[id]+=legacy.outerSlotInventory[id];
  unlocked=legacy.slotOuterUnlocked;balance=sumShards(legacy.slot1Shards,legacy.slot2Shards);
 }
 // Same-design old loadouts keep ring 1. Ring 2's item stays in stock at its
 // original copy key, so its lock, level, and accrued XP are untouched.
 if(sameSlotLayoutType(ringLayouts[0],ringLayouts[1])){ringLayouts[1]=null;ringCopies[1]=0;}
 const xp=Object.fromEntries(Object.entries(raw.slotPoolV96===true?raw.slotReinforcementXp??{}:{}).flatMap(([key,value])=>{
  const level=levels[key]??0,x=bounded(value,4+4*level-1);
  return level<10&&x>0&&validCopyKey(key,inventory)?[[key,x]]:[];
 }));
 // Designate exactly one playable item per design and tier without wiping
 // old per-copy investment. The mounted copy wins so combat is unchanged.
 const primaries={};
 for(const [id,stock] of Object.entries(inventory)){
  if(stock===0)continue;
  const previous=raw.slotPrimaryV102?.[id];
  primaries[id]=Number.isInteger(previous)&&previous>=0&&previous<stock?previous:0;
 }
 const migratedKeys=new Set([...Object.keys(levels),...Object.keys(xp)]);
 for(const key of migratedKeys){
  const [id,index]=key.split(':'),copy=Number(index),current=primaries[id];
  if(Number.isInteger(raw.slotPrimaryV102?.[id]))continue;
  const foundKey=slotCopyKey(id,current),a=levels[key]??0,b=levels[foundKey]??0,x=xp[key]??0,y=xp[foundKey]??0;
  if(a>b||a===b&&(x>y||x===y&&copy<current))primaries[id]=copy;
 }
 for(const [i,id] of ringLayouts.entries())if(id)primaries[id]=ringCopies[i];
 return {slotPoolV96:true,slotGachaV65:true,ringLayouts,ringCopies,ringRotationSteps:normalizeRingRotations(raw.ringRotationSteps),slotInventory:inventory,slotLevels:levels,slotLocks:locks,
  slotOuterUnlocked:unlocked,slotShards:balance,slotPrimaryV102:primaries,slotDiscoveriesV111:slotCodexDiscoveries(raw,inventory),slotDrawV96:normalizedSlotDraw(raw.slotPoolV96===true?raw.slotDrawV96:null),slotReinforcementXp:xp};
}
export function normalizeRingRotations(raw) {
 return [0,1].map(i=>Number.isSafeInteger(raw?.[i])?mod(raw[i],12):0);
}
export function rotateRing(raw,layer,direction){
 const ringRotationSteps=normalizeRingRotations(raw?.ringRotationSteps);
 if((layer!==0&&layer!==1)||!getSlotLayout(raw?.ringLayouts?.[layer])||(direction!==-1&&direction!==1))return raw;
 ringRotationSteps[layer]=mod(ringRotationSteps[layer]+direction,12);
 return {...raw,ringRotationSteps};
}
export function layoutArcs(ids,layer,rotations){
 const shift=normalizeRingRotations(rotations)[layer]??0;
 return (layoutForRing(ids,layer)?.cells??[]).map(([base,length],index)=>{
  const start=mod(base+shift,12);
  return {slot:layer*3+index,start,length,width:length/12,
   lo:start*TAU/12-Math.PI/2,hi:(start+length)*TAU/12-Math.PI/2,
   angle:length===12?shift*TAU/12-Math.PI/2:(start+length/2)*TAU/12-Math.PI/2};
 });
}
export const layoutArc=(ids,slot,rotations)=>Number.isInteger(slot)&&slot>=0&&slot<6?layoutArcs(ids,Math.floor(slot/3),rotations)[slot%3]:undefined;
export const activeLayoutSlots=ids=>[0,1].flatMap(layer=>layoutArcs(ids,layer).map(arc=>arc.slot));
export function layoutSlotAt(ids,angle,layer,rotations){
 const cell=mod(Math.floor((angle+Math.PI/2)/TAU*12+1e-10),12);
 return layoutArcs(ids,layer,rotations).find(arc=>mod(cell-arc.start,12)<arc.length)?.slot;
}
const drawLayouts=SLOT_DRAW_LAYOUTS;
const drawPools=new Map(gradeUnlocks.map(([max])=>{
 const items=drawLayouts.filter(item=>slotCoverage(item)<=max);
 return [max,{items,weight:items.reduce((sum,item)=>sum+item.weight,0)}];
}));
// Coverage order: General, Rare, Epic, Legendary, Mythic. Interpolating
// only between these anchors lets each newly unlocked grade peak in turn.
const earlyOddsAnchors=[
 [0,[100,0,0,0,0]],[2,[100,0,0,0,0]],[3,[72,28,0,0,0]],[4,[58,42,0,0,0]],
 [5,[47,42,11,0,0]],[7,[34,39,27,0,0]],[9,[31,33,36,0,0]],
 [10,[27,29,35,9,0]],[12,[23,24,25,28,0]],
 [14,[23,24,25,28,0]],[17,[20,22,25,33,0]],
];
// With the unchanged early phase, tiers have different numbers of draws
// spent before Mythic unlocks. Separate late curves match each grade's
// cumulative expected count: 414 at base tier, 450 at promoted tiers.
const baseOddsAnchors=[...earlyOddsAnchors,
 [18,[17,18,20,25,20]],[25,[13,17,19,23,28]],[35,[10.93,14.79,18.48,23.25,32.55]],[45,[8,14,16,21,41]],
];
const promotedOddsAnchors=[...earlyOddsAnchors,
 [18,[6,19,24,31,20]],[25,[4,17,23,27,29]],[35,[3.4,15.6,18.35,23.75,38.9]],[45,[2,15,19,23,41]],
];
function drawGradeWeights(drawLevel,maxCoverage,drawTier){
 const oddsAnchors=drawTier===0?baseOddsAnchors:promotedOddsAnchors;
 const upper=oddsAnchors.findIndex(([lv])=>lv>=drawLevel),[hi,hiW]=oddsAnchors[upper];
 const [lo,loW]=oddsAnchors[Math.max(0,upper-1)];
 const fraction=hi===lo?0:(drawLevel-lo)/(hi-lo);
 const weights=hiW.map((n,i)=>gradeUnlocks[i][1]>drawLevel?0:loW[i]+(n-loW[i])*fraction);
 const floorSlots=weights.map((n,i)=>!n&&gradeUnlocks[i][0]<=maxCoverage?i:-1).filter(i=>i>=0);
 const scaled=weights.map(w=>w*(100-floorSlots.length)/100);
 for(const i of floorSlots)scaled[i]=1;
 const total=scaled.reduce((sum,n)=>sum+n,0);
 return scaled.map(n=>n/total);
}
export function slotDrawOdds(growth){
 const {drawLevel,maxCoverage,drawTier}=slotDrawStatus(growth);
 const weights=drawGradeWeights(drawLevel,maxCoverage,drawTier);
 return gradeUnlocks.map(([grade,unlockLevel],i)=>{
  const probability=weights[i],unlocked=probability>0;
  const candidates=drawLayouts.filter(item=>slotCoverage(item)===grade);
  return {grade,unlockTier:drawTier,unlockLevel,unlocked,probability,
   outcomes:candidates.map(({id})=>({id:layoutIdAtTier(id,drawTier),probability:probability/candidates.length,conditionalProbability:unlocked?1/candidates.length:0}))};
 });
}
export function rollSlotLayout(random=Math.random,drawState=3){
 // Numeric callers use the legacy test/tool distribution, not player odds.
 if(typeof drawState==='number'){
  const {items,weight}=drawPools.get(slotDrawLimit(drawState));
  let roll=random()*weight;
  for(const item of items){roll-=item.weight;if(roll<0)return item.id;}
  return items.at(-1).id;
 }
 const outcomes=slotDrawOdds(drawState).flatMap(row=>row.unlocked?row.outcomes:[]);
 let roll=random();
 for(const outcome of outcomes){roll-=outcome.probability;if(roll<0)return outcome.id;}
 return outcomes.at(-1).id;
}
