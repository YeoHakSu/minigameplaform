import {STAR_CRYSTAL_PACKS} from './games/star-breaker/core/premiumV76.js';
import {GACHA_COST} from './games/star-breaker/core/slotLayouts.js';
import {DUNGEONS} from './games/star-breaker/core/growthV31.js';

// Display-only price proposals in KRW. These are not billing product IDs.
const basicPack=STAR_CRYSTAL_PACKS[0];
export const CRYSTAL_PREVIEW_PACKS=Object.freeze([
  ...STAR_CRYSTAL_PACKS, {krw:69900,crystals:3348}, {krw:99900,crystals:4968},
].map(({krw,crystals})=>Object.freeze({
  krw, crystals, bonusRate:(crystals * basicPack.krw) / (krw * basicPack.crystals) - 1,
})));
export const DUNGEON_PASS_PREVIEW=Object.freeze({krw:2400,quantity:3,dailyUsesPerDungeon:1});
export const DUNGEON_SPECIFIC_PASS_PREVIEWS=Object.freeze(DUNGEONS.filter(d=>!d.retired).map(d=>Object.freeze({
  kind:d.legacyKind,name:d.name,quantity:1,krw:DUNGEON_PASS_PREVIEW.krw/DUNGEON_PASS_PREVIEW.quantity,
})));

export const DRAW_PREVIEW_PACKS=Object.freeze([
  ['equipment',500],['follower',500],['ring1',500],['ring2',250],
].map(([id,chips])=>Object.freeze({id,krw:4900,chips,draws:chips/GACHA_COST,weeklyPurchases:1})));
