import React,{useId} from 'react';
import './SlotGradeRimV116.css';

const grades={
 4:{tint:'#a5b5c9',spec:'#edf4fc',dim:'#56657a',thick:3.4},
 6:{tint:'#158afb',spec:'#a2eeff',dim:'#074187',thick:4.4},
 8:{tint:'#a65cf4',spec:'#e5bdff',dim:'#51238c',thick:5.2},
 10:{tint:'#f4ad24',spec:'#fff2aa',dim:'#8f4c06',thick:5},
 12:{tint:'#ef448f',spec:'#ffe3f6',dim:'#93104c',thick:6},
};
const quarter='M28.6 5.3 A27 27 0 0 0 5.3 28.6 M35.4 5.3 A27 27 0 0 1 58.7 28.6 M58.7 35.4 A27 27 0 0 1 35.4 58.7 M28.6 58.7 A27 27 0 0 1 5.3 35.4';
const octagon='M20 5H44L59 20V44L44 59H20L5 44V20Z';
const insetOctagon='M21 8H43L56 21V43L43 56H21L8 43V21Z';
const clamp='M27 2H37L36 10H28Z';
export default function SlotGradeRimV116({grade}){
 const id='sr116-rim'+useId(),g=Number(grade),style=grades[g];
 if(!style)return null;
 const metal='url(#'+id+')';
 const clamps=g===6?[0,180]:g===10?[0,90,180,270]:[];
 const cx=32,cy=32;
 return <svg className="sr116-slot-grade-rim" data-slot-rim-grade={g} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
  <defs><linearGradient id={id} x1="0%" y1="0%" x2="85%" y2="100%"><stop stopColor={style.spec}/><stop offset=".32" stopColor={style.tint}/><stop offset=".70" stopColor={style.dim}/><stop offset="1" stopColor={style.tint}/></linearGradient></defs>
  <g fill="none" strokeLinejoin="round">
   {g===8?<><path d={quarter} stroke={style.dim} strokeWidth="7"/><path d={quarter} stroke={metal} strokeWidth={style.thick}/></>:g===12?<><path d={octagon} stroke={style.dim} strokeWidth="8"/><path d={octagon} stroke={metal} strokeWidth={style.thick}/><path d={insetOctagon} stroke={style.spec} strokeWidth=".9"/><path d="M20 5H44M59 20V26M5 39V44L12 51M44 59H33" stroke={style.spec} strokeWidth="1.55" strokeLinecap="round"/></>:<>
    <circle cx={cx} cy={cy} r="27.1" stroke={style.dim} strokeWidth={style.thick+1.45}/>
    <circle cx={cx} cy={cy} r="27.1" stroke={metal} strokeWidth={style.thick}/>
    {g===10&&<circle cx={cx} cy={cy} r="23.15" stroke={style.spec} strokeOpacity=".88" strokeWidth="1.5"/>}
   </>}
   {clamps.map(angle=><path key={angle} d={clamp} transform={'rotate('+angle+' 32 32)'} fill={metal} stroke={style.spec} strokeOpacity=".72" strokeWidth=".85"/>)}
  </g>
 </svg>;
}
