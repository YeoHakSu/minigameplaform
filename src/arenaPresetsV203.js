import {normalizeGrowth} from './games/star-breaker/core/growthV31.js';
import {getSlotLayout,activeLayoutSlots} from './games/star-breaker/core/slotLayouts.js';
import {lobbyFacilityLocked} from './starterProgressionV157.js';

const DEFAULT_NAMES=['스테이지','PvP','PvE'];
export const MAX_PRESETS=5;
export const MAX_PRESET_NAME_LENGTH=8;
const nameSegments=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
export function limitPresetName(value){
 const text=String(value??'');
 const chars=nameSegments?Array.from(nameSegments.segment(text),entry=>entry.segment):Array.from(text);
 return chars.slice(0,MAX_PRESET_NAME_LENGTH).join('');
}
export const PRESET_FIELD='arenaPresetsV203';
const copy=(v)=>Array.isArray(v)?v.slice():[];
const layout=g=>({formation:copy(g?.formation),ringLayouts:copy(g?.ringLayouts),ringCopies:copy(g?.ringCopies),ringRotationSteps:copy(g?.ringRotationSteps)});
function withLayout(g,l){
  if(!l)return g;
  const shared=normalizeGrowth(g);
  const rings=Array.from({length:2},(_,i)=>{
    const id=getSlotLayout(l.ringLayouts?.[i])?.id;
    return shared.slotInventory[id]>0&&(i===0||shared.slotOuterUnlocked)?id:null;
  });
  const active=new Set(activeLayoutSlots(rings));
  const formation=Array.from({length:6},(_,i)=>active.has(i)?l.formation?.[i]??null:null);
  return normalizeGrowth({...shared,...layout(l),ringLayouts:rings,formation,equipped:formation.filter(Boolean)});

}
export function initArenaPresets(c){
  if(!c||c[PRESET_FIELD]||lobbyFacilityLocked(c.clear,'arena'))return c;
  const g=normalizeGrowth(c.growth);
  return {...c,growth:g,[PRESET_FIELD]:{rows:DEFAULT_NAMES.map((name,id)=>({id,name,layout:layout(g)})),pvp:0,pve:0,tutorial:0,lobbyStep:'unlock'}};
}
export function presetRows(c){const rows=c?.[PRESET_FIELD]?.rows;return Array.isArray(rows)?rows.slice(0,MAX_PRESETS).map(row=>row.id===0?{...row,layout:layout(c.growth)}:row):[];}
export function presetCampaign(c,id){
  const row=presetRows(c).find(p=>p.id===id);
  return !row||id===0?c:{...c,growth:withLayout(c.growth,row.layout)};
}
export function selectedPreset(c,kind){return c?.[PRESET_FIELD]?.[kind]??(kind==='pvp'?1:2);}
function update(c,patch){return c?.[PRESET_FIELD]?{...c,[PRESET_FIELD]:{...c[PRESET_FIELD],...patch}}:c;}
export function choosePreset(c,kind,id){
  return ['pvp','pve'].includes(kind)&&presetRows(c).some(p=>p.id===id)?update(c,{[kind]:id}):c;
}
export function editPreset(c,id,next){
  if(id===0||!presetRows(c).some(p=>p.id===id))return next;
  const rows=presetRows(c).map(p=>p.id===id?{...p,layout:layout(next.growth)}:p);
  // Only the arrangement differs. Inventory, levels, currency and research remain shared.
  return {...next,growth:withLayout(next.growth,layout(c.growth)),[PRESET_FIELD]:{...c[PRESET_FIELD],rows}};
}
export function renamePreset(c,id,name){
  const raw=String(name??'').trim();
  if(raw===presetRows(c).find(p=>p.id===id)?.name)return c;
  const clean=limitPresetName(raw).trim();
  return clean?update(c,{rows:presetRows(c).map(p=>p.id===id?{...p,name:clean}:p)}):c;
}
export function addPreset(c,source=0){
  const rows=presetRows(c);
  if(!rows.length||rows.length>=MAX_PRESETS)return c;
  const id=Array.from({length:MAX_PRESETS},(_,i)=>i).find(i=>!rows.some(p=>p.id===i));
  return update(c,{rows:[...rows,{id,name:'프리셋 '+(id+1),layout:layout(presetCampaign(c,source).growth)}]});
}
export function copyPreset(c,target,source){
  if(target===source||!presetRows(c).some(p=>p.id===target)||!presetRows(c).some(p=>p.id===source))return c;
  const sourceLayout=layout(presetCampaign(c,source).growth);
  return target===0?{...c,growth:withLayout(c.growth,sourceLayout)}:update(c,{rows:presetRows(c).map(p=>p.id===target?{...p,layout:sourceLayout}:p)});
}
export function advanceArenaGuide(c,step){
  return c?.[PRESET_FIELD]?.tutorial===step?update(c,{tutorial:step+1}):c;
}

export function arenaLobbyStep(c){
 const state=c?.[PRESET_FIELD];
 return state?.tutorial===0?(state.lobbyStep??'unlock'):null;
}
export function advanceArenaLobby(c,step){
 if(arenaLobbyStep(c)!==step)return c;
 const next={unlock:'menu',menu:'entry',entry:'entered'}[step];
 return next?update(c,{lobbyStep:next}):c;
}
export function acknowledgeArenaIntro(c){
 return c?.[PRESET_FIELD]?.tutorial===0?update(c,{introSeen:true}):c;
}

export function arenaIntroPage(c){
 const state=c?.[PRESET_FIELD];
 if(state?.tutorial!==0)return null;
 return state.introSeen===true?'presets':state.arenaExplained===true?'modes':'arena';
}
export function showArenaModes(c){
 return arenaIntroPage(c)==='arena'?update(c,{arenaExplained:true}):c;
}

export function needsPveIntro(c){
 const state=c?.[PRESET_FIELD];
 return state?.tutorial===3&&state.pveExplained!==true;
}
export function acknowledgePveIntro(c){
 return needsPveIntro(c)?update(c,{pveExplained:true}):c;
}
