// Parallel offsets from the shared radial separator leave the same physical
// gap at both radii. This helper is drawing only: layoutArc and hit tests do not use it.
export function satinArcBounds(radius,lo,hi,halfGap=4){
 const span=hi-lo;
 if(span>=Math.PI*2-1e-6)return [lo,hi];
 const inset=Math.min(span*.24,Math.asin(Math.min(.99,halfGap/radius)));
 return [lo+inset,hi-inset];
}

export function traceSatinSector(ctx,x,y,inner,outer,lo,hi,halfGap=4){
 const [a,b]=satinArcBounds(outer,lo,hi,halfGap),[c,d]=satinArcBounds(inner,lo,hi,halfGap);
 ctx.beginPath();ctx.arc(x,y,outer,a,b);
 if(hi-lo>=Math.PI*2-1e-6)ctx.moveTo(x+inner*Math.cos(d),y+inner*Math.sin(d));
 ctx.arc(x,y,inner,d,c,true);ctx.closePath();
}

export function satinHex(h,alpha){
 const n=Number.parseInt(h.slice(1),16);
 return 'rgba('+[(n>>16)&255,(n>>8)&255,n&255,alpha].join(',')+')';
}

export function paintSatinSector(ctx,{x,y,inner,outer,lo,hi,color,occupied,inset=4}){
 traceSatinSector(ctx,x,y,inner,outer,lo,hi,inset);
 if(!occupied){
  ctx.globalAlpha=.61;ctx.strokeStyle='#8b9db6';ctx.lineWidth=1.15;
  ctx.setLineDash?.([4,5]);ctx.stroke();ctx.setLineDash?.([]);return;
 }
 const face=ctx.createRadialGradient(x,y,inner,x,y,outer);
 face.addColorStop(0,satinHex(color,.26));face.addColorStop(.15,satinHex(color,.50));face.addColorStop(.36,satinHex(color,.54));
 face.addColorStop(.65,satinHex(color,.43));face.addColorStop(.88,satinHex(color,.32));face.addColorStop(.96,satinHex(color,.27));face.addColorStop(1,satinHex(color,.56));
 ctx.globalAlpha=1;ctx.fillStyle=face;ctx.fill();
 ctx.save();ctx.clip();
 const gloss=ctx.createLinearGradient(x-outer*.69,y-outer*.92,x+outer*.55,y+outer*.72);
 gloss.addColorStop(0,'#c0e8ff1c');gloss.addColorStop(.35,'#e6f3ff19');gloss.addColorStop(.57,'#d6ecff0b');gloss.addColorStop(1,'#04081925');
 ctx.fillStyle=gloss;ctx.fillRect(x-outer,y-outer,outer*2,outer*2);
 ctx.strokeStyle=satinHex(color,.26);ctx.lineWidth=7;ctx.stroke();
 ctx.strokeStyle='#0b142dbd';ctx.lineWidth=2.2;ctx.stroke();ctx.restore();
 const r=outer-1,[a,b]=satinArcBounds(r,lo,hi,inset);
 ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.strokeStyle=satinHex(color,.75);ctx.lineWidth=1.5;ctx.stroke();
}

// Gaps in a layout are decorative only: an empty ring still has a guide,
// but a painted slot must never have a second dashed line across its face.
export function emptyOrbitArcs(arcs){
 const cells=Array(12).fill(false);
 for(const {start,length} of arcs)
  for(let i=0;i<length;i++)cells[(start+i)%12]=true;
 if(!cells.some(Boolean))return [[0,Math.PI*2]];
 const ranges=[];
 for(let i=0;i<12;i++)if(!cells[i]&&cells[(i+11)%12]){
  let length=1;
  while(!cells[(i+length)%12])length++;
  const angle=(cell)=>cell*Math.PI/6-Math.PI/2;
  ranges.push([angle(i)+.022,angle(i+length)-.022]);
 }
 return ranges;
}
export function paintEmptyOrbit(ctx,x,y,r,arcs){
 const ranges=emptyOrbitArcs(arcs);
 if(!ranges.length)return;
 ctx.save();
 ctx.strokeStyle='rgba(155,181,214,.43)';
 ctx.lineWidth=1.25;
 ctx.setLineDash([4,6]);
 for(const [lo,hi] of ranges){
  ctx.beginPath();ctx.arc(x,y,r,lo,hi);ctx.stroke();
 }
 ctx.restore();
}
