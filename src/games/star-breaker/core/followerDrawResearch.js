export const FOLLOWER_GACHA_RESEARCH_CAP = 30;
export const FOLLOWER_DRAW_DISCOUNT_TECH = 'followerDrawDiscount';
export const FOLLOWER_DRAW_EXTRA_TECH = 'followerDrawExtra';
export const SLOT_DRAW_DISCOUNT_TECH = 'slotDrawDiscount';
export const SLOT_DRAW_EXTRA_TECH = 'slotDrawExtra';
export const DRAW_RESEARCH_TECHS = Object.freeze([FOLLOWER_DRAW_DISCOUNT_TECH,FOLLOWER_DRAW_EXTRA_TECH,SLOT_DRAW_DISCOUNT_TECH,SLOT_DRAW_EXTRA_TECH]);
export const followerDrawResearchLevel = value => Number.isFinite(value)
 ? Math.min(FOLLOWER_GACHA_RESEARCH_CAP,Math.max(0,Math.trunc(value))) : 0;
export const followerDrawChance = level => followerDrawResearchLevel(level)/200;

// A ticket fragment is indivisible; round up once per paid transaction, not
// per result, so multi-draws still get the full researched discount.
export function followerDrawCost(count,price,level=0){
 return Math.ceil(count*price*(200-followerDrawResearchLevel(level))/200);
}
