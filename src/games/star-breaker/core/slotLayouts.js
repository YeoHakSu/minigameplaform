// One clock cell is 30 degrees, clockwise from twelve o'clock.
// Ring inventory is separated by area; layouts share a catalog.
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
const W4=54/6,W6=27/5,W8=11/4,W10=5/3,W12=2.5/2;
export const SLOT_LAYOUTS=[
 // General: one four-cell arc in any cardinal direction, or two opposed arcs.
 {id:'starter',name:'기본형',cells:[[10,4]],weight:W4},
 {id:'common-east',name:'오른쪽 집중형',cells:[[1,4]],weight:W4},
 {id:'common-south',name:'아래쪽 집중형',cells:[[4,4]],weight:W4},
 {id:'common-west',name:'왼쪽 집중형',cells:[[7,4]],weight:W4},
 {id:'twin',name:'좌우 대칭형',cells:[[2,2],[8,2]],weight:W4},
 {id:'common-polar',name:'상하 대칭형',cells:[[11,2],[5,2]],weight:W4},
 // Rare: three arc shapes plus staggered and opposed choices.
 {id:'rare-half',name:'반원 집중형',cells:[[9,6]],weight:W6},
 {id:'rare-split',name:'기울어진 양방형',cells:[[10,4],[4,2]],weight:W6},
 {id:'diagonal',name:'대각 교차형',cells:[[6,3],[0,3]],weight:W6},
 {id:'rare-stagger',name:'엇갈린 삼각형',cells:[[10,3],[2,3]],weight:W6},
 {id:'rare-three',name:'삼방형',cells:[[11,2],[3,2],[7,2]],weight:W6},
 // Epic and legendary arcs never overlap, even when they adjoin.
 {id:'epic-pair',name:'양방 광역형',cells:[[10,4],[4,4]],weight:W8},
 {id:'epic-offset',name:'비대칭 광역형',cells:[[10,5],[4,3]],weight:W8},
 {id:'epic-focus',name:'반원 보조형',cells:[[9,6],[5,2]],weight:W8},
 {id:'epic-three',name:'삼방 광역형',cells:[[10,3],[2,3],[6,2]],weight:W8},
 {id:'legend-pair',name:'양방 집중형',cells:[[10,6],[5,4]],weight:W10},
 {id:'legend-twin',name:'이중 광역형',cells:[[11,5],[4,5]],weight:W10},
 {id:'tri',name:'삼중 혼합형',cells:[[0,3],[3,3],[7,4]],weight:W10},
 {id:'balanced',name:'균등 광역형',cells:[[0,4],[4,4],[8,4]],weight:W12},
 {id:'full-pair',name:'반원 대칭형',cells:[[0,6],[6,6]],weight:W12},
 // These IDs remain readable/equippable; no V94 draw yields them.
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
export const slotCoverage=item=>item?.cells.reduce((n,[,length])=>n+length,0)??0;
export const slotGrade=item=>SLOT_GRADES[slotCoverage(item)];
export const slotCopyKey=(id,copy)=>id+':'+copy;
export const slotCopyLocked=(growth,layer,id,copy)=>(layer===0?growth?.slotLocks:layer===1?growth?.outerSlotLocks:undefined)?.[slotCopyKey(id,copy)]===true;
export const slotMultiplier=level=>1+(Math.max(0,Math.min(10,Math.floor(Number(level)||0)))/10);
export const slotUpgradeCost=(item,level)=>slotGrade(item).cost*(1+level);
export const ringSlotLevel=(growth,layer)=>(layer===1?growth?.outerSlotLevels:growth?.slotLevels)?.[slotCopyKey(growth.ringLayouts?.[layer],growth.ringCopies?.[layer]??0)]??0;
const byId=new Map(SLOT_LAYOUTS.map(item=>[item.id,item]));
const classic=['classic-in','classic-out'];
const previous={
 '01':['starter','starter'],'02':['wide','starter'],'03':['legacy-twin','legacy-twin'],
 '04':['legacy-left','legacy-right'],'05':classic,
};
const mod=(x,n)=>((x%n)+n)%n;
const TAU=2*Math.PI;
const count=n=>Number.isFinite(n)?Math.max(0,Math.min(999999,Math.floor(n))):0;
export const getSlotLayout=id=>byId.get(id);
export const slotLayoutColor=slot=>SLOT_COLORS[slot];
export const layoutForRing=(ids,layer)=>ids?.[layer]===null?null:getSlotLayout(ids?.[layer])??getSlotLayout(classic[layer]);
const emptyInventory=()=>Object.fromEntries(SLOT_LAYOUTS.map(({id})=>[id,0]));
const inventoryFrom=raw=>Object.fromEntries(SLOT_LAYOUTS.map(({id})=>[id,count(raw?.[id])]));
const validCopyKey=(key,inventory)=>{const match=/^([a-z-]+):(0|[1-9]\d*)$/.exec(key);return !!match&&Number(match[2])<inventory[match[1]];};
const locksFrom=(raw,inventory)=>Object.fromEntries(Object.entries(raw??{}).filter(([key,locked])=>locked===true&&validCopyKey(key,inventory)));
const levelsFrom=(raw,inventory)=>Object.fromEntries(Object.entries(raw||{}).filter(([key,lv])=>validCopyKey(key,inventory)&&count(lv)>0).map(([k,lv])=>[k,Math.min(10,count(lv))]));
export function normalizeSlotState(raw={}){
 const migrated=raw.slotGachaV65===true;
 const legacy=!!(raw.version||raw.slotLayout||raw.ringLayouts||raw.equipped?.length);
 const defaultRings=previous[raw.slotLayout]??(legacy?classic:['starter',null]);
 const inner=getSlotLayout(raw.ringLayouts?.[0])?.id??defaultRings[0];
 const priorOuter=getSlotLayout(raw.ringLayouts?.[1])?.id??(!migrated?defaultRings[1]:null);
 const inventory=inventoryFrom(raw.slotInventory),outerInventory=migrated?inventoryFrom(raw.outerSlotInventory):emptyInventory();
 const levels=levelsFrom(raw.slotLevels,inventory),outerLevels=levelsFrom(raw.outerSlotLevels,outerInventory);
 let innerCopy=Math.min(count(raw.ringCopies?.[0]),Math.max(0,inventory[inner]-1)),outerCopy=count(raw.ringCopies?.[1]);
 const outerUsed=!!(raw.formation?.slice?.(3).some(Boolean)||raw.equipped?.length>3||
   priorOuter&&levels[slotCopyKey(priorOuter,outerCopy)]&&!(priorOuter===inner&&outerCopy===innerCopy));
 const unlocked=migrated?!!raw.slotOuterUnlocked:count(raw.clears?.[2])>=SLOT2_DUNGEON_TIER||outerUsed||legacy&&!!priorOuter;
 inventory[inner]=Math.max(1,inventory[inner]);
 if(!migrated&&priorOuter){
  if(priorOuter===inner&&outerCopy===innerCopy)outerCopy=innerCopy===0?1:0;
  outerInventory[priorOuter]=1;
  if(outerCopy<inventory[priorOuter]){
   for(let i=outerCopy;i<inventory[priorOuter]-1;i++){const next=levels[slotCopyKey(priorOuter,i+1)];if(next)levels[slotCopyKey(priorOuter,i)]=next;else delete levels[slotCopyKey(priorOuter,i)];}
   const oldLevel=raw.slotLevels?.[slotCopyKey(priorOuter,outerCopy)];
   if(count(oldLevel))outerLevels[slotCopyKey(priorOuter,0)]=Math.min(10,count(oldLevel));
   delete levels[slotCopyKey(priorOuter,--inventory[priorOuter])];
   if(priorOuter===inner&&innerCopy>outerCopy)innerCopy--;
  }
  inventory[inner]=Math.max(1,inventory[inner]);
  outerCopy=0;
 }
 const outer=priorOuter??(unlocked?'starter':null);
 if(outer){outerInventory[outer]=Math.max(1,outerInventory[outer]);outerCopy=Math.min(outerCopy,outerInventory[outer]-1);}
 const shards=v=>Number.isSafeInteger(v)&&v>0?v:0;
 return {slotGachaV65:true,ringLayouts:[inner,outer],ringCopies:[innerCopy,outer?outerCopy:0],slotInventory:inventory,outerSlotInventory:outerInventory,slotLevels:levels,outerSlotLevels:outerLevels,
 slotLocks:locksFrom(raw.slotLocks,inventory),outerSlotLocks:locksFrom(raw.outerSlotLocks,outerInventory),slotOuterUnlocked:unlocked,
 slot1Shards:migrated?shards(raw.slot1Shards):(raw.slotTickets==null?START_SLOT_TICKETS:count(raw.slotTickets))*GACHA_COST,slot2Shards:shards(raw.slot2Shards),
 slotTickets:0};
}
export function layoutArcs(ids,layer){
 return (layoutForRing(ids,layer)?.cells??[]).map(([start,length],index)=>({
  slot:layer*3+index,start,length,width:length/12,
  lo:start*TAU/12-Math.PI/2,hi:(start+length)*TAU/12-Math.PI/2,angle:length===12?-Math.PI/2:(start+length/2)*TAU/12-Math.PI/2,
 }));
}
export const layoutArc=(ids,slot)=>Number.isInteger(slot)&&slot>=0&&slot<6?layoutArcs(ids,Math.floor(slot/3))[slot%3]:undefined;
export const activeLayoutSlots=ids=>[0,1].flatMap(layer=>layoutArcs(ids,layer).map(arc=>arc.slot));
export function layoutSlotAt(ids,angle,layer){
 const cell=mod(Math.floor((angle+Math.PI/2)/TAU*12+1e-10),12);
 return layoutArcs(ids,layer).find(arc=>mod(cell-arc.start,12)<arc.length)?.slot;
}
const drawLayouts=SLOT_LAYOUTS.filter(item=>item.weight>0);
const drawWeight=drawLayouts.reduce((sum,item)=>sum+item.weight,0);
export function rollSlotLayout(random=Math.random){
 let roll=random()*drawWeight;
 for(const item of drawLayouts){roll-=item.weight;if(roll<0)return item.id;}
 return drawLayouts.at(-1).id;
}
