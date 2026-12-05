// Arc coordinates are fractions of a turn, clockwise from 12 o'clock.
const TAU=2*Math.PI;
const wrap=x=>((x%1)+1)%1;
export const SLOT_LAYOUTS=[
 {id:'01',name:'기본형',ink:'#83bdce',rings:[[[.92,.16]],[[.93,.14]]]},
 {id:'02',name:'전방 집중형',ink:'#efbb71',rings:[[[.65,.70]],[[.92,.16]]]},
 {id:'03',name:'좌우 대칭형',ink:'#92cf9f',rings:[[[.13,.24],[.63,.24]],[[.11,.28],[.61,.28]]]},
 {id:'04',name:'대각 교차형',ink:'#b8a4ef',rings:[[[.50,.25]],[[0,.25]]]},
 {id:'05',name:'광역형',ink:'#ed9893',rings:[[[.84,.32],[.175,.32],[.51,.32]],[[.008,.305],[.348,.304],[.686,.265]]]},
];
// Older saves retain their six evenly spaced ports until explicitly switching.
const legacyLayout={id:null,ink:'#859dbb',rings:[[[5/6,1/3],[1/6,1/3],[1/2,1/3]],[[0,1/3],[1/3,1/3],[2/3,1/3]]]};
export const getSlotLayout=id=>SLOT_LAYOUTS.find(layout=>layout.id===id)||legacyLayout;
export function layoutArcs(id,layer){
 return getSlotLayout(id).rings[layer].map(([start,width],index)=>({slot:layer*3+index,start,width,lo:start*TAU-Math.PI/2,hi:(start+width)*TAU-Math.PI/2,angle:(start+width/2)*TAU-Math.PI/2}));
}
export const layoutArc=(id,slot)=>Number.isInteger(slot)&&slot>=0&&slot<6?layoutArcs(id,Math.floor(slot/3))[slot%3]:undefined;
export const activeLayoutSlots=id=>[0,1].flatMap(layer=>layoutArcs(id,layer).map(arc=>arc.slot));
export function layoutSlotAt(id,angle,layer){
 const turn=wrap((angle+Math.PI/2)/TAU);
 return layoutArcs(id,layer).find(arc=>wrap(turn-arc.start)<arc.width)?.slot;
}
