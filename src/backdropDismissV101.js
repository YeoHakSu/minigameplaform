// A pointer must start and finish on the same backdrop. Closing on click,
// not pointerdown, keeps the release from reaching controls underneath.
const presses=new WeakMap();
export function isBackdrop(event,native=false){
  if(event.target!==event.currentTarget)return false;
  if(!native)return true;
  const {left,right,top,bottom}=event.currentTarget.getBoundingClientRect();
  return event.clientX<left||event.clientX>=right||event.clientY<top||event.clientY>=bottom;
}
export function backdropDismiss(close,native=false){
  return {
    onPointerDown(event){
      const hit=event.button===0&&event.isPrimary!==false&&isBackdrop(event,native);
      presses.set(event.currentTarget,hit);
    },
    onPointerCancel(event){presses.delete(event.currentTarget);},
    onClick(event){
      const wasBackdrop=presses.get(event.currentTarget);
      presses.delete(event.currentTarget);
      if(wasBackdrop&&isBackdrop(event,native)){
        event.preventDefault();
        event.stopPropagation();
        close?.();
      }
    },
  };
}
