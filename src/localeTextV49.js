import {purposeV61Rows} from './localePurposeV61.js';
import {guideV60Rows} from './localeGuideV60.js';
import {tutorialV59Rows} from './localeTutorialV59.js';
import {followerV59Rows} from './localeFollowersV59.js';
import {followerEconomyRows} from './localeFollowersV58.js';
import {slotLayoutRows} from './localeSlotsV56.js';
import { rows } from './localeStrings.js';
import { homeRows } from './localeHomeV49.js';
import { facilityRows } from './localeFacilitiesV49.js';
import { battleRows, koBattleRows } from './localeBattleV49.js';
import { dungeonResultRows } from './localeDungeonResultsV51.js';
import { dungeonRows } from './localeDungeonsV50.js';
import { equipmentCompactRows } from './localeEquipmentCompactV51.js';
import { equipmentRows } from './localeEquipmentV50.js';
import { equipmentKorean, equipmentLocale, followerRows } from './localeTermsV50.js';

export const LANGUAGES=[['ko','한국어','Korean'],['en','English','English'],['ja','日本語','Japanese'],['zh-CN','简体中文','Chinese (Simplified)'],['es','Español','Spanish'],['fr','Français','French'],['de','Deutsch','German'],['pt','Português','Portuguese']];
const indices=new Map(LANGUAGES.map(([code],i)=>[code,i]));
const normalize=s=>s.trim().replace(/\s+/gu,' ');
const hangul=/[\uac00-\ud7af]/u;
const releaseRows=[['V61 · 무료 플레이','V61 · Free to play','V61 · 基本プレイ無料','V61 · 免费游玩','V61 · Juego gratuito','V61 · Gratuit','V61 · Kostenlos spielbar','V61 · Gratuito']];
releaseRows.push(
 ['정비소 정복','Workshop Conqueror','整備所制覇','征服维修站','Conquista del taller','Conquête de l’atelier','Werkstatt erobert','Conquista da oficina'],
 ['기체 부품 정비소 10단계 클리어','Clear Ship Parts Workshop tier 10','機体部品整備所の第10段階をクリア','通关机体零件维修站第10阶段','Completa el nivel 10 del taller de piezas','Terminez le niveau 10 de l’atelier de pièces','Schließe Stufe 10 der Schiffswerkstatt ab','Conclua o nível 10 da oficina de peças']
);
const allRows=[...releaseRows,...rows,...homeRows,...facilityRows,...battleRows,...followerRows,...equipmentRows,...equipmentCompactRows,...dungeonRows,...dungeonResultRows,...slotLayoutRows,...followerEconomyRows,...followerV59Rows,...tutorialV59Rows,...guideV60Rows,...purposeV61Rows];
const dictionary=new Map();
for(const row of allRows){
 const translated=row.map(equipmentLocale);
 dictionary.set(normalize(row[0]),translated);
 dictionary.set(normalize(translated[0]),translated);
}
const korean=new Map(koBattleRows);
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const slots=/\{(\d+)\}/g;
const templates=[...dictionary.entries()].filter(([key])=>/\{\d+\}/.test(key)).map(([key,row])=>{
 const names=[];let at=0,pattern='';
 for(const m of key.matchAll(slots)){
  pattern+=escape(key.slice(at,m.index))+'(.+?)';
  names.push(Number(m[1]));at=m.index+m[0].length;
 }
 return [new RegExp('^'+pattern+escape(key.slice(at))+'$','u'),names,row,key.replace(slots,'').length];
}).sort((a,b)=>b[3]-a[3]);
const cached=new Map();
const affixed=/^([^\p{L}\p{N}]*)([\s\S]*?)([^\p{L}\p{N}.!?…%)]*)$/u;
const selected=(row,idx)=>row[idx]||row[1]||row[0];
const localeNumber=/^-?\d+(?:\.\d+)?$/;
function fill(row,idx,names,match,locale){
 const values={};names.forEach((n,i)=>values[n]=match[i+1]);
 let unresolved=false;
 const translated=selected(row,idx).replace(slots,(raw,n)=>{
  const v=values[n];if(v==null){unresolved=true;return raw;}
  if(localeNumber.test(v)&&!/^0\d/.test(v))return Number(v).toLocaleString(locale,{maximumFractionDigits:10});
  if(hangul.test(v)){
   const token=dictionary.get(normalize(v));
   if(token)return selected(token,idx);
   unresolved=true;
  }
  return v;
 });
 return unresolved?null:translated;
}
function lookup(key,idx,locale){
 const direct=dictionary.get(key);if(direct)return selected(direct,idx);
 for(const [re,names,row] of templates){const hit=re.exec(key);if(hit){const value=fill(row,idx,names,hit,locale);if(value!==null)return value;}}
 return null;
}
// Match complete strings and anchored message templates only. Never replace Korean
// syllables inside words. Unknown text stays intact instead of mixing languages.
export function translate(value,locale='ko'){
 if(typeof value!=='string'||!value.trim())return value;
 const idx=indices.get(locale);if(idx==null)return value;
 const key=normalize(value);
 if(idx===0){
  if(korean.has(key))return value.replace(value.trim(),equipmentKorean(korean.get(key)));
  return equipmentKorean(value);
 }
 const tag=locale+'\u0000'+value;
 if(cached.has(tag))return cached.get(tag);
 let out=lookup(key,idx,locale);
 if(out==null){const a=key.match(affixed);if(a&&a[2]!==key){const core=lookup(normalize(a[2]),idx,locale);if(core!=null)out=a[1]+core+a[3];}}
 if(out==null)out=equipmentKorean(value);else out=value.replace(value.trim(),out);
 if(cached.size>=8000)cached.clear();
 cached.set(tag,out);return out;
}
export function trialBossLabel(locale='ko'){
 return ({ko:'시련 보스',en:'Trial Boss',ja:'試練ボス','zh-CN':'试炼首领',es:'Jefe de prueba',fr:'Boss d’épreuve',de:'Prüfungsboss',pt:'Chefe de desafio'})[locale]||'Trial Boss';
}
export function regularBossLabel(locale='ko'){
 return ({ko:'보스',en:'Boss',ja:'ボス','zh-CN':'首领',es:'Jefe',fr:'Boss',de:'Boss',pt:'Chefe'})[locale]||'Boss';
}
