import {RELEASE_VERSION} from './releaseVersion.js';
import {backdropDismiss} from './backdropDismissV101.js';
import React, {createContext,useContext} from 'react';
import { LANGUAGES, translate } from './localeTextV49.js';
export { LANGUAGES, translate } from './localeTextV49.js';
export const LocaleContext=createContext('ko');
const isText=v=>typeof v==='string'||typeof v==='number';
function localizeChildren(items,locale){
 const out=[];
 for(let i=0;i<items.length;){
  if(!isText(items[i])){out.push(localizeTree(items[i++],locale));continue;}
  let end=i+1;while(end<items.length&&isText(items[end]))end++;
  const group=items.slice(i,end),full=group.join(''),translated=translate(full,locale);
  if(full!==translated)out.push(translated);else out.push(...group.map(v=>localizeTree(v,locale)));
  i=end;
 }
 return out;
}
export function localizeTree(node,locale='ko'){
 if(typeof node==='string')return translate(node,locale);
 if(Array.isArray(node))return localizeChildren(node,locale);
 if(!React.isValidElement(node))return node;
 // Only translate text on native elements. Custom props such as internal
 // selectors, lookup keys and slot ids must reach the child unchanged.
 if(typeof node.type!=='string'&&node.type!==React.Fragment)return node;
 const props={};let changed=false;
 for(const k of ['title','aria-label','placeholder','alt','label']){
  if(typeof node.props[k]==='string'){const v=translate(node.props[k],locale);if(v!==node.props[k]){props[k]=v;changed=true;}}
 }
 if(node.props.children!==undefined){const v=localizeTree(node.props.children,locale);if(v!==node.props.children){props.children=v;changed=true;}}
 return changed?React.cloneElement(node,props):node;
}
export function useLocale(){return useContext(LocaleContext);}
export function localized(Component){
 function Localized(props){
  const current=useLocale(),language=props.locale||current;
  return localizeTree(Component({...props,locale:language}),language);
 }
 Localized.displayName='Localized('+Component.name+')';return Localized;
}
export function LanguagePicker({onSelect,onClose,locale}){
 const current=useLocale(),language=locale||current;
 return <div className="language-picker" data-language-entry={!onClose||undefined} {...backdropDismiss(onClose)}><section className="language-panel" role="dialog" aria-modal="true" aria-label={translate('언어를 선택하세요',language)}><small className="sr-language-eyebrow">SPACE DEFENSE</small><h1>SUPER RUSH</h1><p>{onClose?translate('언어를 선택하세요',language):'Choose your language · 언어를 선택하세요'}</p><div className="language-grid">{LANGUAGES.map(([id,name,english])=><button key={id} lang={id} onClick={()=>onSelect(id)}><strong>{name}</strong><small lang="en">{english}</small></button>)}</div>{onClose&&<button className="language-close" onClick={onClose}>× {translate('닫기',language)}</button>}<small className="language-version">{RELEASE_VERSION}</small></section></div>;
}
