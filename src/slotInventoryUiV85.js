import {SLOT_LAYOUTS,slotCoverage,slotCopyKey} from './games/star-breaker/core/slotLayouts.js';

const SORTED_LAYOUTS=[...SLOT_LAYOUTS].sort((a,b)=>slotCoverage(b)-slotCoverage(a));
export const SLOT_COPY_PAGE_SIZE=120;
export function slotInventoryPage(stock,page=0,grade=null,omit=null) {
 const counts=SORTED_LAYOUTS.map(item=>grade!==null&&slotCoverage(item)!==grade?0:Math.max(0,Math.floor(Number(stock?.[item.id])||0)));
 const excluded=(item,count)=>item.id===omit?.id&&Number.isInteger(omit.copy)&&omit.copy>=0&&omit.copy<count?omit.copy:-1;
 const total=counts.reduce((n,count,i)=>n+count-Number(excluded(SORTED_LAYOUTS[i],count)>=0),0);
 const pages=Math.max(1,Math.ceil(total/SLOT_COPY_PAGE_SIZE));
 const index=Math.min(Math.max(0,Math.floor(Number(page)||0)),pages-1);
 let start=index*SLOT_COPY_PAGE_SIZE, remaining=SLOT_COPY_PAGE_SIZE;
 const copies=[];
 for(const [i,item] of SORTED_LAYOUTS.entries()){
  const rawCount=counts[i],skip=excluded(item,rawCount),count=rawCount-Number(skip>=0);
  if(start>=count){start-=count;continue;}
  for(let j=start;j<count&&remaining>0;j++,remaining--){
   const copy=j+Number(skip>=0&&j>=skip);
   copies.push({item,copy,key:slotCopyKey(item.id,copy)});
  }
  if(!remaining)break;
  start=0;
 }
 return {copies,index,pages,total};
}
