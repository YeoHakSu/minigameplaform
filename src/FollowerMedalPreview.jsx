import React from 'react';
import {followerGlyphPath,followerVisualInk} from './games/star-breaker/core/followerGlyphs.js';
import './FollowerMedalPreview.css';
export default function FollowerMedalPreview({type,rank=0}){
 return <span className="sr-medal-preview" aria-hidden="true" data-preview-medal={type} data-promotion-rim={rank>0?rank:undefined}>
  <svg width="38" height="38" viewBox="0 0 48 48" aria-hidden="true">
   <path transform="translate(24 24)" d={followerGlyphPath(type)} fill="none" stroke={followerVisualInk(type)} strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
 </span>;
}
