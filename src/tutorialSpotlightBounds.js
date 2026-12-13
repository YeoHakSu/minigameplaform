// Reduce both margins on the same axis when a target is near a screen edge.
// That preserves its visual center instead of squeezing the frame from one side.
export function centeredTutorialBounds([x,y,w,h],viewportWidth,viewportHeight,padding=9,inset=3){
 const extent=(start,length,limit)=>{
  const a=Math.max(inset,start), b=Math.min(limit-inset,start+length);
  const margin=Math.max(0,Math.min(padding,a-inset,limit-inset-b));
  return [a-margin,b+margin];
 };
 const [left,right]=extent(x,w,viewportWidth),[top,bottom]=extent(y,h,viewportHeight);
 return {left,top,right,bottom};
}
