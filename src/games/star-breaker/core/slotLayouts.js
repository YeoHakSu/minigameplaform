// One clock cell is 30 degrees, clockwise from twelve o'clock.
// An item is a single ring, and can be equipped to either ring.
export const SLOT_COLORS=Object.freeze(['#75a9ed','#e6b96c','#c3a0eb','#63bbb0','#e18a9c','#bbce77']);
export const START_SLOT_TICKETS=3;
export const SLOT_LAYOUTS=[
 {id:'starter',name:'기본형',cells:[[11,2]],weight:26},
 {id:'twin',name:'좌우 대칭형',cells:[[2,2],[8,2]],weight:22},
 {id:'offset',name:'엇갈림형',cells:[[11,2],[4,3]],weight:18},
 {id:'diagonal',name:'대각 교차형',cells:[[6,3],[0,2]],weight:12},
 {id:'wide',name:'전방 집중형',cells:[[8,8]],weight:9},
 {id:'tri',name:'삼중 혼합형',cells:[[0,2],[3,3],[7,4]],weight:7},
 {id:'balanced',name:'균등 광역형',cells:[[0,4],[4,4],[8,4]],weight:4},
 {id:'focused',name:'집중 광역형',cells:[[9,6],[3,3],[6,3]],weight:2},
 {id:'classic-in',name:'기존 배치 A',cells:[[10,4],[2,4],[6,4]]},
 {id:'classic-out',name:'기존 배치 B',cells:[[0,4],[4,4],[8,4]]},
 {id:'legacy-right',name:'기존 우측형',cells:[[0,3]]},
 {id:'legacy-left',name:'기존 좌측형',cells:[[6,3]]},
 {id:'legacy-twin',name:'기존 대칭형',cells:[[1,3],[7,3]]},
];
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
export const layoutForRing=(ids,layer)=>getSlotLayout(ids?.[layer])??getSlotLayout(classic[layer]);
export function normalizeSlotState(raw={}){
 const rings=Array.isArray(raw.ringLayouts)?[0,1].map(i=>layoutForRing(raw.ringLayouts,i).id):previous[raw.slotLayout]??classic;
 const inventory=Object.fromEntries(SLOT_LAYOUTS.map(({id})=>[id,count(raw.slotInventory?.[id])]));
 const equippedCounts={};
 for(const id of rings)equippedCounts[id]=(equippedCounts[id]||0)+1;
 for(const [id,n] of Object.entries(equippedCounts))inventory[id]=Math.max(n,inventory[id]);
 return {ringLayouts:[...rings],slotInventory:inventory,slotTickets:raw.slotTickets==null?START_SLOT_TICKETS:count(raw.slotTickets)};
}
export function layoutArcs(ids,layer){
 return layoutForRing(ids,layer).cells.map(([start,length],index)=>({
  slot:layer*3+index,start,length,width:length/12,
  lo:start*TAU/12-Math.PI/2,hi:(start+length)*TAU/12-Math.PI/2,angle:(start+length/2)*TAU/12-Math.PI/2,
 }));
}
export const layoutArc=(ids,slot)=>Number.isInteger(slot)&&slot>=0&&slot<6?layoutArcs(ids,Math.floor(slot/3))[slot%3]:undefined;
export const activeLayoutSlots=ids=>[0,1].flatMap(layer=>layoutArcs(ids,layer).map(arc=>arc.slot));
export function layoutSlotAt(ids,angle,layer){
 const cell=mod(Math.floor((angle+Math.PI/2)/TAU*12+1e-10),12);
 return layoutArcs(ids,layer).find(arc=>mod(cell-arc.start,12)<arc.length)?.slot;
}
export function rollSlotLayout(random=Math.random){
 const items=SLOT_LAYOUTS.filter(item=>item.weight);let roll=random()*items.reduce((sum,item)=>sum+item.weight,0);
 for(const item of items){roll-=item.weight;if(roll<0)return item.id;}
 return items.at(-1).id;
}
