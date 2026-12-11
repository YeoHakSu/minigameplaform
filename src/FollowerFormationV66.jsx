import React,{useId} from 'react';
import {emptyOrbitArcs,satinArcBounds} from './games/star-breaker/core/slotSurfaceV119.js';
import {translate} from './i18n.jsx';
import {followerText} from './FollowerStringsV54.js';
import ShipPreview,{formationPreviewBands} from './ShipPreviewV34.jsx';
import {focusedFormationBands} from './followerFormationGeometryV94.js';
import {formationFollower,areaFollowerUpgrade,FOLLOWER_BY_ID,followerRank} from './games/star-breaker/core/growthV31.js';
import {getSlotLayout,layoutArcs,slotCoverage,slotGrade} from './games/star-breaker/core/slotLayouts.js';
import MedalFace from './art/orbital-metal/medallion.webp';
import {followerGlyphPath,followerVisualInk} from './games/star-breaker/core/followerGlyphs.js';
import './FollowerFormationV96.css';

const point=(r,a)=>[150+r*Math.cos(a),150+r*Math.sin(a)].join(',');
const arcLine=(r,lo,hi)=>'M'+point(r,lo)+' A'+r+','+r+' 0 '+(hi-lo>Math.PI?1:0)+' 1 '+point(r,hi);
const EMPTY_INK='#8295ab';
const SURFACE_GAP=2.2;
function wedge(inner,outer,lo,hi){
 const [a,b]=satinArcBounds(outer,lo,hi,SURFACE_GAP),[c,d]=satinArcBounds(inner,lo,hi,SURFACE_GAP);
 return 'M'+point(outer,a)+' A'+outer+','+outer+' 0 '+(b-a>Math.PI?1:0)+' 1 '+point(outer,b)
  +' L'+point(inner,d)+' A'+inner+','+inner+' 0 '+(d-c>Math.PI?1:0)+' 0 '+point(inner,c)+' Z';
}
const insetArc=(r,lo,hi)=>arcLine(r,...satinArcBounds(r,lo,hi,SURFACE_GAP));

export default function FollowerFormation({campaign,growth,snapshot,locale,selected,guideSlot,viewedArea=null,onSelect,onOpenCodex,headerBalances,rotationControls}){
 const t=(key,args)=>followerText(key,locale,args),tr=key=>translate(key,locale);
 const patternPrefix=useId().replace(/[^a-zA-Z0-9_-]/g,'');
 const bands=focusedFormationBands(formationPreviewBands(campaign,snapshot),viewedArea);
 function choose(event,slot,angle,mid){
  const anchor=event.currentTarget,rect=anchor.closest('svg').getBoundingClientRect();
  onSelect(slot,{anchor,x:rect.left+(150+mid*Math.cos(angle))*rect.width/300,y:rect.top+(150+mid*Math.sin(angle))*rect.height/300});
 }
 return <section className="sr40-formation sr66-formation sr93-formation sr94-formation sr95-formation sr96-formation" data-follower-formation data-focus-area={viewedArea??'none'}>
  <header className={headerBalances?'sr113-hangar-header':undefined}><strong>{t('formationTitle')}</strong>{headerBalances}{onOpenCodex&&<button className="sr66-slot-link" type="button" aria-haspopup="dialog" onClick={onOpenCodex}>{tr('부하 도감')} <span aria-hidden="true">›</span></button>}</header>
  <div className="sr67-formation-stage">
   <ShipPreview campaign={campaign} snapshot={snapshot} formation className="sr67-formation-ship"/>
   <svg viewBox="0 0 300 300" className="sr66-formation-map" role="group" aria-label={t('formationTitle')}>
    {bands.map(({inner,outer},area)=>{
     const mid=(inner+outer)/2,state=viewedArea===null?'neutral':area===viewedArea?'focus':'secondary';
     const layout=getSlotLayout(growth.ringLayouts[area]),grade=slotGrade(layout),quality=slotCoverage(layout),trim=grade?.color??EMPTY_INK;
     const arcs=layoutArcs(growth.ringLayouts,area,growth.ringRotationSteps);
     return <g key={area} data-formation-ring={area} data-ring-state={state} data-ring-grade={quality} data-viewed-area={state==='focus'||undefined} style={{'--ring-grade-ink':trim}}>
      <g data-empty-formation-guide fill="none" stroke={EMPTY_INK} strokeOpacity=".43" strokeWidth="1" strokeDasharray="4 5" pointerEvents="none" aria-hidden="true">
       {arcs.length===0?<circle cx="150" cy="150" r={mid}/>:emptyOrbitArcs(arcs).map(([lo,hi])=><path key={lo} d={arcLine(mid,lo,hi)}/>)}
      </g>
      {arcs.map(({slot,lo,hi,angle,length})=>{
       const record=formationFollower(growth,growth.formation[slot]),unit=FOLLOWER_BY_ID[record?.type],color=unit?followerVisualInk(unit.id):EMPTY_INK,number=slot%3+1;
       const rank=unit?Math.max(followerRank(record.stars),areaFollowerUpgrade(growth,unit.id,area).rank):0;
       const name=tr(area?'바깥쪽 2번 영역':'안쪽 1번 영역')+' · '+t('slot',{slot:number,unit:unit?tr(unit.name):t('empty')});
       const current=selected===slot,opacity=unit?(current?.61:state==='focus'?.51:state==='secondary'?.23:.37):(current?.31:state==='focus'?.24:state==='secondary'?.10:.17);
       return <g key={slot} className="sr93-wedge" data-sector-slot={slot+1} data-starter-sector={guideSlot===slot||undefined} data-sector-state={unit?'equipped':'empty'} data-sector-type={unit?.id} data-sector-color={color} data-sector-rank={rank} data-selected={current||undefined} role="button" aria-label={name} aria-expanded={current} tabIndex={0} focusable="true"
        style={{'--follower-sector':color}} onClick={event=>choose(event,slot,angle,mid)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();choose(event,slot,angle,mid);}}}>
        {unit&&<defs><radialGradient id={patternPrefix+'-slot-'+slot} gradientUnits="userSpaceOnUse" cx="150" cy="150" r={outer}>
         {[[0,.62],[.15,1.22],[.36,1.32],[.65,1.04],[.88,.78],[.96,.66],[1,1.36]].map(([at,strength])=>
          <stop key={at} offset={(inner+(outer-inner)*at)/outer} stopColor={color} stopOpacity={Math.min(.95,strength*opacity)}/>)}
        </radialGradient></defs>}
        {length===12?<circle className="sr99-sector-face" cx="150" cy="150" r={mid} fill="none" stroke={unit?'url(#'+patternPrefix+'-slot-'+slot+')':'transparent'} strokeWidth={outer-inner} pointerEvents="stroke"/>
         :<path className="sr99-sector-face" d={wedge(inner,outer,lo,hi)} fill={unit?'url(#'+patternPrefix+'-slot-'+slot+')':'transparent'} stroke={unit?color:EMPTY_INK} strokeOpacity={unit?.55:.72} strokeDasharray={unit?undefined:'3 4'} strokeWidth={current?1.7:1}/>}
        {!unit&&length===12&&<><circle cx="150" cy="150" r={outer} fill="none" stroke={EMPTY_INK} strokeOpacity=".72" strokeDasharray="3 4"/><circle cx="150" cy="150" r={inner} fill="none" stroke={EMPTY_INK} strokeOpacity=".72" strokeDasharray="3 4"/></>}
        {unit&&<g className="sr96-grade-bevel" aria-hidden="true">
         {length===12?<><circle className="sr96-grade-shadow" cx="150" cy="150" r={outer-1}/><circle className="sr96-grade-edge" cx="150" cy="150" r={outer-1}/>{quality>=8&&<circle className="sr96-grade-inlay" cx="150" cy="150" r={outer-4}/>}</>:
          <><path className="sr96-grade-shadow" d={insetArc(outer-1,lo,hi)}/><path className="sr96-grade-edge" d={insetArc(outer-1,lo,hi)}/>{quality>=8&&<path className="sr96-grade-inlay" d={insetArc(outer-4,lo,hi)}/>}</>}
        </g>}
        {unit&&(()=>{
          const radius=Math.min(19,(outer-inner)*.39,mid*Math.sin(Math.min(6,length)*Math.PI/12)*.8);
          const cx=150+mid*Math.cos(angle),cy=150+mid*Math.sin(angle),clip=patternPrefix+'-medal-'+slot;
          return <g aria-hidden="true" pointerEvents="none" data-sector-medal={unit.id} transform={`translate(${cx} ${cy})`}>
            <defs><clipPath id={clip}><circle r={radius}/></clipPath></defs>
            <circle r={radius} fill="#0b0e10"/>
            <image href={MedalFace} x={-radius*1.12} y={-radius*1.12} width={radius*2.24} height={radius*2.24} clipPath={`url(#${clip})`}/>
            <path d={followerGlyphPath(unit.id)} transform={`scale(${radius*.034})`} fill="none" stroke={color} strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round"/>
          </g>;
        })()}
        {rank>0&&<g className="sr99-promotion-bevel" aria-hidden="true">
         {(rank===1?[2]:rank===2?[2,5]:[2,5,8]).map((offset,i)=>length===12
          ?<circle key={offset} cx="150" cy="150" r={inner+offset} className={i===0?'sr99-bevel-highlight':undefined}/>
          :<path key={offset} className={i===0?'sr99-bevel-highlight':undefined} d={insetArc(inner+offset,lo,hi)}/>)}
        </g>}
       </g>;
      })}
     </g>;
    })}
   </svg>
   {rotationControls}
  </div>
 </section>;
}
