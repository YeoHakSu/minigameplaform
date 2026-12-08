import {SLOT_LAYOUTS,slotCoverage,slotCopyKey} from './games/star-breaker/core/slotLayouts.js';

const SORTED_LAYOUTS=[...SLOT_LAYOUTS].sort((a,b)=>slotCoverage(b)-slotCoverage(a));
export const SLOT_COPY_PAGE_SIZE=120;
export function slotInventoryPage(stock,page=0,grade=null) {
 const counts=SORTED_LAYOUTS.map(item=>grade!==null&&slotCoverage(item)!==grade?0:Math.max(0,Math.floor(Number(stock?.[item.id])||0)));
 const total=counts.reduce((n,count)=>n+count,0);
 const pages=Math.max(1,Math.ceil(total/SLOT_COPY_PAGE_SIZE));
 const index=Math.min(Math.max(0,Math.floor(Number(page)||0)),pages-1);
 let start=index*SLOT_COPY_PAGE_SIZE, remaining=SLOT_COPY_PAGE_SIZE;
 const copies=[];
 for(const [i,item] of SORTED_LAYOUTS.entries()){
  const count=counts[i];
  if(start>=count){start-=count;continue;}
  for(let copy=start;copy<count&&remaining>0;copy++,remaining--)
   copies.push({item,copy,key:slotCopyKey(item.id,copy)});
  if(!remaining)break;
  start=0;
 }
 return {copies,index,pages,total};
}
