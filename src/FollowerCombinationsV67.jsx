import React,{useState} from 'react';
import {translate} from './i18n.jsx';
import {followerText} from './FollowerStringsV54.js';
import {BASIC} from './games/star-breaker/core/growthV31.js';
import {followerGlyphPath,followerVisualInk} from './games/star-breaker/core/followerGlyphs.js';
import './FollowersV50.css';

function Icon({id}){
 return <svg width="24" height="24" viewBox="-20 -20 40 40" aria-hidden="true"><path d={followerGlyphPath(id)} fill="none" stroke={followerVisualInk(id)} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export default function FollowerCombinations({locale='ko',heading=true}){
 const [selected,setSelected]=useState('homing'),inner=BASIC.find(m=>m.id===selected);
 const tr=value=>translate(value,locale),t=key=>followerText(key,locale);
 return <section className="sr67-combinations" data-attack-combinations>
  {heading&&<h3>{t('combinations')}</h3>}
  <p>{t('combinationRule')}</p>
  <div className="sr67-combo-picks" role="group" aria-label={tr('안쪽 1번 영역')}>
   {BASIC.map(type=><button key={type.id} type="button" aria-pressed={type.id===selected}
    onClick={()=>setSelected(type.id)}><Icon id={type.id}/>{tr(type.name)}</button>)}
  </div>
  <ul className="sr67-combo-list" aria-label={tr('바깥쪽 2번 영역')}>
   {BASIC.map(outer=><li key={outer.id} data-inner={inner.id} data-outer={outer.id}>
    <strong><Icon id={inner.id}/>{tr(inner.name)} + <Icon id={outer.id}/>{tr(outer.name)}</strong>
    <small>{inner.id===outer.id?t('both_'+inner.id):t('effect_'+inner.id)+' · '+t('effect_'+outer.id)}</small>
   </li>)}
  </ul>
 </section>;
}
