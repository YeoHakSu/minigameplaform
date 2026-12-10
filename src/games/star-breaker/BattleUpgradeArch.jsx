import React,{useId,useLayoutEffect,useRef,useState} from 'react';
import damage from '../../art/battle-arch/damage.webp';
import attackSpeed from '../../art/battle-arch/attackSpeed.webp';
import critDamage from '../../art/battle-arch/critDamage.webp';
import crit from '../../art/battle-arch/crit.webp';
import maxHp from '../../art/battle-arch/maxHp.webp';
import regen from '../../art/battle-arch/regen.webp';
import goldRate from '../../art/battle-arch/goldRate.webp';

const width=619,height=387,center=312;
const outer={rx:291,ry:177,top:43};
const inner={rx:245,ry:130,top:222};
const rows=[
  [outer,[['damage',80],['attackSpeed',229],['critDamage',395],['crit',544]]],
  [inner,[['maxHp',170],['regen',312],['goldRate',454]]],
];
const nodes=Object.fromEntries(rows.flatMap(([arc,items])=>items.map(([key,x])=>[
  key,{x,y:arc.top+arc.ry*(1-Math.sqrt(1-((x-center)/arc.rx)**2))},
])));
const face={damage,attackSpeed,critDamage,crit,maxHp,regen,goldRate};
const arches=[outer,inner].map(({rx,ry,top})=>`M${center-rx} ${top+ry}a${rx} ${ry} 0 0 1 ${2*rx} 0`).join(' ');

export function upgradeArchStyle(id){
  const point=nodes[id];
  if(!point)return undefined;
  return {'--arch-x':`${100*point.x/width}%`,'--arch-y':`${100*point.y/height}%`};
}

export function UpgradeArchFace({id}){
  return face[id]?<img className="sr134-arch-face" src={face[id]} alt="" draggable={false}/>:null;
}

export function BattleUpgradeArch(){
  const id=useId(), ref=useRef(null);
  const [bounds,setBounds]=useState({w:260,h:165,r:19.7});
  useLayoutEffect(()=>{
    const svg=ref.current;
    const update=()=>{
      const {width:w,height:h}=svg.getBoundingClientRect();
      const probe=svg.parentElement.querySelector('.v48-compact-orb');
      const diameter=probe?.offsetWidth||38;
      if(w&&h)setBounds(b=>b.w===w&&b.h===h&&b.r===diameter/2+.7?b:{w,h,r:diameter/2+.7});
    };
    update();
    const observer=new ResizeObserver(update);observer.observe(svg);
    const orb=svg.parentElement.querySelector('.v48-compact-orb');
    if(orb)observer.observe(orb);
    return ()=>observer.disconnect();
  },[]);
  return <svg ref={ref} className="sr134-arches" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id={id+'-metal'}>
        <stop offset="0" stopColor="#7995aa" stopOpacity=".45"/><stop offset=".18" stopColor="#a9cbe5"/>
        <stop offset=".35" stopColor="#f3faff"/><stop offset=".51" stopColor="#8eabbf"/>
        <stop offset=".65" stopColor="#eaf7ff"/><stop offset=".87" stopColor="#a8c6df"/>
        <stop offset="1" stopColor="#7a97ac" stopOpacity=".4"/>
      </linearGradient>
      <mask id={id+'-gaps'} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
        <rect width={width} height={height} fill="white"/>
        {Object.entries(nodes).map(([key,{x,y}])=><ellipse key={key} cx={x} cy={y} rx={bounds.r*width/bounds.w} ry={bounds.r*height/bounds.h} fill="black"/>)}
      </mask>
    </defs>
    <path d={arches} mask={`url(#${id}-gaps)`} fill="none" stroke={`url(#${id}-metal)`} strokeWidth="1.15" vectorEffect="non-scaling-stroke"/>
  </svg>;
}
