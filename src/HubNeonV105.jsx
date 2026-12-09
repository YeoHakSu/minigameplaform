import React,{useId} from 'react';

const frames={
 hex:{outer:'M40 3L65 17V47L40 61L15 47V17Z',inner:'M40 10L58 21V43L40 53L22 43V21Z',facet:'M15 17L40 3L65 17L58 21L40 10L22 21Z',rail:'M18 22V38 M62 22V38 M27 51L40 58L53 51',edge:'M23 13L40 4L57 13'},
 shield:{outer:'M40 5L65 14L62 36L57 47L40 63L23 47L18 36L15 14Z',inner:'M40 12L57 18L55 35L51 43L40 54L29 43L25 35L23 18Z',facet:'M15 14L40 5L65 14L57 18L40 12L23 18Z',rail:'M18 20L20 33 M62 20L60 33 M30 51L40 61L50 51',edge:'M19 13L40 6L61 13'},
};
const icons={
 research:['#36e5fa','#275b72','M-6 -13H6 M-3 -13V-5L-11 7Q-14 12-8 13H8Q14 12 11 7L3 -5V-13 M-7 5H7 M-3 8H-3.2 M3 10H3.1'],
 trial:['#839dff','#364778','M-12 12V-3a12 12 0 0 1 24 0v15 M-8 12V-2a8 8 0 0 1 16 0v14 M-14 12h28 M-2 2c-3-3 2-7 6-4 3 3 1 7-2 8 M2 6l1-3'],
 guild:['#b984ff','#514179','M0 -13L-5 -2 0 -4 5 -2Z M-10 0L-14 9 -10 7 -6 9Z M10 0L6 9 10 7 14 9Z M-6 12H6'],
 shop:['#ffd166','#78613d','M0 -12L12 0 0 12 -12 0Z M-4 0H4'],
 followers:['#56efb1','#2a665c','M-12 11L0 -13 12 11 0 5Z M0 -5V1'],
 arena:['#ff598c','#742c4a','M-12 8L7 -11 11 -11 11 -7 -8 12 M-11 -11H-7L12 8 M-8 -7L-3 -2 M-8 5L-4 9 M5 8L9 4'],
};

export function HubNeonPort({facility,drawing=false}){
 const id='sr105-port-'+useId(),url=key=>'url(#'+id+key+')';
 const shape=facility==='arena'?'shield':'hex';
 const {outer,inner,facet,rail,edge}=frames[shape];
 const [light,dark,glyph]=icons[facility];
 return <svg data-hub-port={facility} data-hub-shape={shape} data-hub-accent={light} viewBox="0 0 80 72" aria-hidden="true" focusable="false">
  <defs>
   <linearGradient id={id+'body'} x2="70%" y2="100%"><stop stopColor="#2d465d"/><stop offset=".48" stopColor="#142638"/><stop offset="1" stopColor="#0b1221"/></linearGradient>
   <linearGradient id={id+'lens'} x2="45%" y2="100%"><stop stopColor={dark}/><stop offset=".28" stopColor="#132539"/><stop offset="1" stopColor="#070f1e"/></linearGradient>
   <filter id={id+'glow'} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4"/></filter>
  </defs>
  <g data-frame={facility}>
   <path d={outer} transform="translate(0 4)" fill="#060b15" stroke="#080d19" strokeWidth="2.3"/>
   <path className="sr105-hub-halo" d={outer} fill="none" stroke={light} strokeWidth="4.3" filter={url('glow')} opacity=".52"/>
   <path d={outer} fill={url('body')} stroke={light} strokeWidth="1.45"/>
   <path d={facet} fill={light} opacity=".15"/>
   <path d={inner} fill={url('lens')} stroke={dark} strokeWidth="1.25"/>
   <path d={rail} fill="none" stroke={light} strokeWidth="2.05" strokeLinecap="round"/>
   <path d={edge} fill="none" stroke="#e3fbff" strokeWidth=".85" opacity=".78"/>
   <path className="sr105-hub-edge" d={outer} pathLength="100" strokeDasharray="10 90" fill="none" stroke="#fbfdff" strokeWidth="1.6" strokeLinecap="round" opacity=".76"/>
   <g transform="translate(40 32.5) scale(.83)" strokeLinejoin="round" strokeLinecap="round" fill="none">
    <path d={glyph} stroke={light} strokeWidth="5" opacity=".35" filter={url('glow')}/>
    <path d={glyph} stroke={light} strokeWidth="2.5"/>
    <path d={glyph} stroke="#f6fbff" strokeWidth=".76" opacity=".79"/>
   </g>
   {drawing&&<path className="sr105-hub-draw-path" d={outer} pathLength="100"/>}
  </g>
 </svg>;
}

export const HUB_ORBIT_RADIUS=113;
export function HubNeonOrbit(){
 const id='sr105-orbit-'+useId(),r=HUB_ORBIT_RADIUS;
 const point=a=>[r*Math.cos(a),r*Math.sin(a)].join(' ');
 const arc=(a,b)=>'M'+point(a)+' A'+r+' '+r+' 0 0 1 '+point(b);
 return <g data-hub-sweep="" transform="translate(170 168)">
  <defs><filter id={id} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.3"/></filter></defs>
  <g className="sr105-hub-sweep">
   <path d={arc(-.42,0)} stroke="#61d8ff" strokeWidth="4.1" strokeLinecap="round" fill="none" filter={'url(#'+id+')'} opacity=".6"/>
   {Array.from({length:18},(_,n)=>{const a=-.43+n*.43/18;return <path key={n} d={arc(a,a+.027)} stroke="#a0eaff" strokeWidth="1.52" fill="none" opacity={.06+.91*Math.pow((n+1)/18,1.3)}/>;})}
   <circle cx={r} cy="0" r="1.95" fill="#e3faff" opacity=".96"/>
  </g>
 </g>;
}
