import {BASIC,normalizeGrowth} from './growthV31.js';

export function guideFollowerCodex(growth){
 const account=normalizeGrowth(growth);
 const discovered=new Set([...account.discoveries,...account.followers.map(unit=>unit.type)]);
 return BASIC.map(item=>({...item,discovered:discovered.has(item.id)}));
}
