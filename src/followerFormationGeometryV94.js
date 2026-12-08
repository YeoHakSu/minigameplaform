// Presentation only: both hit bands remain disjoint irrespective of focus.
export function focusedFormationBands(bands,focus){
 const gap=Math.max(0,bands[1].inner-bands[0].outer);
 const width=Math.min(...bands.map(({inner,outer})=>outer-inner));
 return bands.map((band,area)=>{
  const mid=(band.inner+band.outer)/2;
  const change=focus===null?0:focus===area?Math.min(4,gap/3,width*.15):-Math.min(3,width*.11);
  const extent=width/2+change;
  return {inner:mid-extent,outer:mid+extent,port:band.port};
 });
}
