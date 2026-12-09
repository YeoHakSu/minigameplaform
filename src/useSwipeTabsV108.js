import {useRef} from 'react';

const ignored='dialog,[role="dialog"],[aria-modal="true"],input,select,textarea,[contenteditable="true"],[data-no-tab-swipe]';

export function tabSwipeDirection(dx,dy,elapsed) {
 return elapsed<=850&&Math.abs(dx)>=40&&Math.abs(dx)>=Math.abs(dy)*1.45 ? (dx<0?1:-1) : 0;
}

export default function useSwipeTabsV108(onSwipe,enabled=true) {
 const gesture=useRef(null),suppressClickUntil=useRef(0);
 return {
  onTouchStart(event){
   // A later, intentional tap must never be suppressed.
   suppressClickUntil.current=0;
   gesture.current=null;
   if(!enabled||event.touches.length!==1||event.target.closest?.(ignored)||
     event.currentTarget.ownerDocument.querySelector('dialog[open],[aria-modal="true"]'))return;
   const touch=event.touches[0];
   gesture.current={id:touch.identifier,x:touch.clientX,y:touch.clientY,at:event.timeStamp};
  },
  onTouchMove(event){
   if(event.touches.length!==1){gesture.current=null;return;}
   const start=gesture.current;if(!start)return;
   const touch=event.touches[0],dx=touch.clientX-start.x,dy=touch.clientY-start.y;
   if(touch.identifier!==start.id||Math.abs(dy)>=14&&Math.abs(dy)>Math.abs(dx))gesture.current=null;
  },
  onTouchCancel(){gesture.current=null;},
  onTouchEnd(event){
   const start=gesture.current;
   gesture.current=null;
   if(!enabled||!start||event.touches.length||
      event.currentTarget.ownerDocument.querySelector('dialog[open],[aria-modal="true"]'))return;
   const touch=Array.from(event.changedTouches).find(touch=>touch.identifier===start.id);
   if(!touch)return;
   const direction=tabSwipeDirection(touch.clientX-start.x,touch.clientY-start.y,event.timeStamp-start.at);
   if(!direction)return;
   suppressClickUntil.current=event.timeStamp+500;
   onSwipe(direction);
  },
  onClickCapture(event){
   if(event.detail!==0&&event.timeStamp<=suppressClickUntil.current){
    event.preventDefault();event.stopPropagation();
   }
  }
 };
}

export {useSwipeTabsV108};
