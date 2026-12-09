import test from 'node:test';
import assert from 'node:assert/strict';
import {drawRingLayouts,normalizeGrowth,promoteSlotDraw,reinforceSlot} from '../src/games/star-breaker/core/growthV31.js';
import {SLOT_DRAW_LAYOUTS,slotCodexDiscoveries,slotCoverage} from '../src/games/star-breaker/core/slotLayouts.js';

const normalize=raw=>normalizeGrowth(raw,1000);
const base={slotPoolV96:true,ringLayouts:['starter',null],slotInventory:{starter:1}};

test('slot codex has exactly twenty draw patterns with four per grade and includes the starter',()=>{
 assert.equal(SLOT_DRAW_LAYOUTS.length,20);
 for(const grade of [4,6,8,10,12])assert.equal(SLOT_DRAW_LAYOUTS.filter(item=>slotCoverage(item)===grade).length,4);
 assert.deepEqual(slotCodexDiscoveries(normalize(base)),['starter']);
});

test('old save inventory, equipment and enhanced ascended shapes initialize the codex without adding copies',()=>{
 const old={...base,slotInventory:{starter:3,twin:2,'rare-three-exalted':1,near:4},ringLayouts:['rare-three-exalted','starter'],slotLevels:{'rare-three-exalted:0':3},slotDiscoveriesV111:['unknown','near','twin']};
 const saved=normalize(old);
 assert.deepEqual(saved.slotDiscoveriesV111,['starter','twin','rare-three']);
 assert.deepEqual(saved.ringLayouts,old.ringLayouts);
 assert.equal(saved.slotLevels['rare-three-exalted:0'],3);
 for(const [key,count] of Object.entries(old.slotInventory))assert.equal(saved.slotInventory[key],count);
 assert.deepEqual(normalize(JSON.parse(JSON.stringify(saved))).slotDiscoveriesV111,saved.slotDiscoveriesV111);
});

test('earned shapes enter the codex on drawing and stay after reinforcement spending and draw is promoted',()=>{
 const drawn=drawRingLayouts({...base,slotShards:50},1,()=>.4,1000);
 const id=drawn.ids[0];
 assert.equal(id,'common-south');
 assert.equal(drawn.growth.slotInventory[id],1);
 assert.ok(drawn.growth.slotDiscoveriesV111.includes(id));
 const duplicate=drawRingLayouts({...drawn.growth,slotShards:50},1,()=>.4,1000);
 assert.equal(duplicate.growth.slotInventory[id],2);
 const reinforced=reinforceSlot(duplicate.growth,'starter',0,[{id,copy:1}],1000);
 assert.ok(reinforced.result);
 assert.equal(reinforced.growth.slotInventory[id],1);
 const promoted=promoteSlotDraw({...reinforced.growth,slotDrawV96:{schema:101,tier:0,draws:3000,totalDraws:3000}},1000);
 assert.equal(promoted.slotDrawV96.tier,1);
 assert.equal(promoted.slotInventory[id],1);
 assert.ok(normalize(promoted).slotDiscoveriesV111.includes(id));
 assert.ok(normalize({...promoted,slotInventory:{starter:1}}).slotDiscoveriesV111.includes(id));
});
