import {satinArcBounds, satinHex, traceSatinSector} from './slotSurfaceV119.js';

// Keep the original sector path (and thus the original gaps). The field and
// edge are opaque steel; the slot's ink is only a reflected hint, not a fill.
export function paintBrushedSlot(ctx,{x,y,inner,outer,lo,hi,color,inset=4}){
 const center=(lo+hi)/2, thickness=outer-inner, width=Math.min(thickness,22);
 const point=(r,a)=>[x+Math.cos(a)*r,y+Math.sin(a)*r];
 const stops=(g,s)=>{for(const [at,c] of s)g.addColorStop(at,c);return g;};
 const trace=()=>traceSatinSector(ctx,x,y,inner,outer,lo,hi,inset);
 ctx.save();ctx.globalAlpha=1;
 trace();
 ctx.fillStyle=stops(ctx.createRadialGradient(x,y,inner,x,y,outer),[
  [0,'#668299'],[.04,'#293744'],[.14,'#334357'],[.42,'#252e3e'],
  [.72,'#303b4e'],[.94,'#465165'],[1,'#77869e'],
 ]);ctx.fill();
 ctx.save();ctx.clip();
 const [gx,gy]=point(outer-1,center-Math.min(.18,(hi-lo)*.17));
 ctx.fillStyle=stops(ctx.createRadialGradient(gx,gy,0,gx,gy,thickness*1.33),[
  [0,'#e6efffba'],[.14,'#b8c9ef6b'],[.4,'#91a8e034'],[1,'#8a9de000'],
 ]);ctx.fillRect(x-outer,y-outer,2*outer,2*outer);
 ctx.fillStyle=stops(ctx.createRadialGradient(x,y,inner,x,y,outer),[
  [0,satinHex(color,.24)],[.34,satinHex(color,.08)],[1,satinHex(color,0)],
 ]);ctx.fillRect(x-outer,y-outer,2*outer,2*outer);
 // Fine diagonal machining, with fewer low-contrast cuts over the main face.
 ctx.beginPath();
 for(let i=-outer;i<=outer*2;i+=3.7){
  ctx.moveTo(x+i,y-outer);ctx.lineTo(x+i-outer*1.8,y+outer);
 }
 ctx.strokeStyle='#d5e6ff13';ctx.lineWidth=.55;ctx.stroke();
 ctx.restore();
 trace();ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.strokeStyle='#111926';ctx.stroke();
 trace();
 ctx.strokeStyle=stops(ctx.createLinearGradient(x-outer*.48,y-outer,x+outer*.65,y+outer),[
  [0,'#f4f8ff'],[.24,'#ccd7e8'],[.44,'#78899e'],[.67,'#c8dcec'],[1,'#62778e'],
 ]);ctx.lineWidth=1.05;ctx.stroke();
 // The specular highlight is confined to a short piece of the outer bevel.
 const radius=outer-.45,[a,b]=satinArcBounds(radius,lo,hi,inset);
 ctx.beginPath();ctx.arc(x,y,radius,a,b);
 ctx.strokeStyle=stops(ctx.createRadialGradient(gx,gy,0,gx,gy,width*2.65),[
  [0,'#fcfdff'],[.18,'#edf5fff0'],[.55,'#ccdfff5f'],[1,'#a7beff00'],
 ]);ctx.lineWidth=2.1;ctx.stroke();
 ctx.restore();
}
