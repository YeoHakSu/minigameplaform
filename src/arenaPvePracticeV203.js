import {normalizeCampaign,statResearchBonus} from './games/star-breaker/core/campaignV30.js';
import {arenaSectorModules} from './arenaSimulationV72.js';
export const PVE_PRACTICE_SECONDS=30;
export const pveHp=cleared=>Math.round(100*1.28**cleared);
export const initialPve=()=>({cleared:0,hp:pveHp(0),age:0,elapsed:0});
export const pveDamage=(c,angle)=>{
 const a=arenaSectorModules({campaign:c},angle);
 return 22*(1+statResearchBonus(c,'damage'))*(1+statResearchBonus(c,'attackSpeed'))*(1+a.length*.5);
};
export function stepPve(state,damage,dt){
 if(state.elapsed>=PVE_PRACTICE_SECONDS)return state;
 const time=Math.min(Math.max(0,dt),PVE_PRACTICE_SECONDS-state.elapsed);
 const hp=state.hp-Math.max(0,damage)*time;
 // No overflow into a future boss: the next ring is created only after this one dies.
 return hp<=0?{cleared:state.cleared+1,hp:pveHp(state.cleared+1),age:0,elapsed:state.elapsed+time}:{...state,hp,age:state.age+time,elapsed:state.elapsed+time};
}
export function pveRecord(state){return {cleared:state.cleared,damageRate:Math.min(1,Math.max(0,1-state.hp/pveHp(state.cleared)))};}
