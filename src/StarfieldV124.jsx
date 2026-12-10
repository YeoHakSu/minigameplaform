import React,{useEffect,useRef} from 'react';

export default function StarfieldV124(){
 const canvas=useRef(null);
 useEffect(()=>{
  const surface=canvas.current,context=surface?.getContext('2d');
  if(!context)return;
  function paint(){
   const {width,height}=surface.getBoundingClientRect();
   if(!width||!height)return;
   const scale=Math.min(window.devicePixelRatio||1,2);
   surface.width=Math.round(width*scale);
   surface.height=Math.round(height*scale);
   context.setTransform(scale,0,0,scale,0,0);
   let seed=9241;
   const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   for(let star=0;star<Math.min(1300,width*height/1100);star++){
    const x=random()*width,y=random()*height,brightness=random();
    context.fillStyle=star%5===0?'#9acafa':'#eff8ff';
    context.globalAlpha=.15+brightness*.64;
    context.beginPath();
    context.arc(x,y,brightness>.96?1.12:.28+brightness*.47,0,2*Math.PI);
    context.fill();
   }
   for(let dust=0;dust<1700;dust++){
    const y=random()*height;
    const x=(.054+.037*Math.sin(y/height*11))*width+(random()-.5)*width*.21*random();
    context.globalAlpha=.22*random();
    context.fillStyle='#61a5dd';
    context.fillRect(x,y,.7,.7);
   }
   context.globalAlpha=1;
  }
  paint();
  const resize=new ResizeObserver(paint);
  resize.observe(surface);
  return ()=>resize.disconnect();
 },[]);
 return <canvas className="sr124-starfield" ref={canvas} aria-hidden="true"/>;
}
