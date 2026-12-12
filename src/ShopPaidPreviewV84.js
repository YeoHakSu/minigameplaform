import {STAR_CRYSTAL_PACKS} from './games/star-breaker/core/premiumV76.js';
import {DUNGEONS} from './games/star-breaker/core/growthV31.js';

// Display-only price proposals in KRW. These are not billing product IDs.
const basicPack=STAR_CRYSTAL_PACKS[0];
export const CRYSTAL_PREVIEW_PACKS=Object.freeze(STAR_CRYSTAL_PACKS.map(({krw,crystals})=>Object.freeze({
  krw, crystals, bonusRate:(crystals * basicPack.krw) / (krw * basicPack.crystals) - 1,
})));
const quantityPerDungeon=2;
const entries=Object.freeze(DUNGEONS.filter(d=>!d.retired).map(d=>Object.freeze({
  kind:d.legacyKind,name:d.name,quantity:quantityPerDungeon,
})));
export const DUNGEON_PASS_BUNDLE=Object.freeze({
 krw:9900,quantityPerDungeon,totalQuantity:entries.length*quantityPerDungeon,dailyUsesPerDungeon:1,entries,
});
