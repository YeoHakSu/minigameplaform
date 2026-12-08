import {SLOT_LAYOUTS,slotCoverage,slotCopyKey} from './games/star-breaker/core/slotLayouts.js';

const SORTED_LAYOUTS=[...SLOT_LAYOUTS].sort((a,b)=>slotCoverage(b)-slotCoverage(a));
export const SLOT_COPY_PAGE_SIZE=120;
export function slotInventoryPage(stock,page=0,grade=null,omit=null) {
 const counts=SORTED_LAYOUTS.map(item=>grade!==null&&slotCoverage(item)!==grade?0:Math.max(0,Math.floor(Number(stock?.[item.id])||0)));
 const omissions=Array.isArray(omit)?omit:omit?[omit]:[];
 const excluded=(item,count)=>[...new Set(omissions.filter(value=>value?.id===item.id&&Number.isInteger(value.copy)&&value.copy>=0&&value.copy<count).map(value=>value.copy))].sort((a,b)=>a-b);
 const omissionsByIndex=SORTED_LAYOUTS.map((item,i)=>excluded(item,counts[i]));
 const total=counts.reduce((n,count,i)=>n+count-omissionsByIndex[i].length,0);
 const pages=Math.max(1,Math.ceil(total/SLOT_COPY_PAGE_SIZE));
 const index=Math.min(Math.max(0,Math.floor(Number(page)||0)),pages-1);
 let start=index*SLOT_COPY_PAGE_SIZE, remaining=SLOT_COPY_PAGE_SIZE;
 const copies=[];
 for(const [i,item] of SORTED_LAYOUTS.entries()){
  const skip=omissionsByIndex[i],count=counts[i]-skip.length;
  if(start>=count){start-=count;continue;}
  for(let j=start;j<count&&remaining>0;j++,remaining--){
   let copy=j;
   for(const omitted of skip)if(omitted<=copy)copy++;
   copies.push({item,copy,key:slotCopyKey(item.id,copy)});
  }
  if(!remaining)break;
  start=0;
 }
 return {copies,index,pages,total};
}
