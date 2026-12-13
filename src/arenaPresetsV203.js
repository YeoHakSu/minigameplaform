import {normalizeGrowth} from './games/star-breaker/core/growthV31.js';
import {lobbyFacilityLocked} from './starterProgressionV157.js';

const DEFAULT_NAMES=['스테이지','PvP','PvE'];
export const MAX_PRESETS=5;
export const PRESET_FIELD='arenaPresetsV203';
const copy=(v)=>Array.isArray(v)?v.slice():[];
const layout=g=>({formation:copy(g?.formation),ringLayouts:copy(g?.ringLayouts),ringCopies:copy(g?.ringCopies),ringRotationSteps:copy(g?.ringRotationSteps)});
function withLayout(g,l){
  if(!l)return g;
  const formation=copy(l.formation);
  return normalizeGrowth({...g,...layout(l),formation,equipped:formation.filter(Boolean)});
}
export function initArenaPresets(c){
  if(!c||c[PRESET_FIELD]||lobbyFacilityLocked(c.clear,'arena'))return c;
  const g=normalizeGrowth(c.growth);
  return {...c,[PRESET_FIELD]:{rows:DEFAULT_NAMES.map((name,id)=>({id,name,layout:layout(g)})),pvp:1,pve:2,tutorial:0}};
}
export function presetRows(c){return c?.[PRESET_FIELD]?.rows??[];}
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
  const clean=String(name??'').trim().slice(0,20);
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
