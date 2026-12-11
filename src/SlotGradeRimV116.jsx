import React from 'react';
import approvedSheet from './slot-trail-rims.webp';
import './SlotGradeRimV116.css';

// Frames from the approved third row; the existing game SVG draws the real sectors.
const centerX={4:253,6:521.5,8:796,10:1072.5,12:1359};
export default function SlotGradeRimV116({grade}){
 const g=Number(grade),x=centerX[g];
 if(!x)return null;
 return <svg className="sr116-slot-grade-rim" data-slot-rim-grade={g}
  viewBox={`${x-148} 0 296 296`} aria-hidden="true" focusable="false">
  <image href={approvedSheet} width="1536" height="296"/>
 </svg>;
}
