import React from 'react';
import {followerGlyphPath,followerVisualInk} from './games/star-breaker/core/followerGlyphs.js';
import './FollowerMedalPreview.css';
export default function FollowerMedalPreview({type}){
 return <span className="sr-medal-preview" aria-hidden="true" data-preview-medal={type}>
  <svg width="38" height="38" viewBox="0 0 48 48" aria-hidden="true">
   <path transform="translate(24 24)" d={followerGlyphPath(type)} fill="none" stroke={followerVisualInk(type)} strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
 </span>;
}
