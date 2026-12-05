import test from 'node:test';
import assert from 'node:assert/strict';
import {SLOT_LAYOUTS,layoutArcs,activeLayoutSlots,layoutSlotAt} from '../src/games/star-breaker/core/slotLayouts.js';
import {normalizeGrowth,addFollower,equipSlotLayout,setFollowerSlot,battleUnits} from '../src/games/star-breaker/core/growthV31.js';
import {sectorSlots,convertSectorShots} from '../src/games/star-breaker/core/combatModules.js';
import {portPosition} from '../src/games/star-breaker/core/StationaryBase.js';

test('five identifiable colored layouts have no overlap, at most three arcs per ring and true gaps',()=>{
 assert.equal(SLOT_LAYOUTS.length,5);assert.equal(new Set(SLOT_LAYOUTS.map(p=>p.ink)).size,5);
 assert.equal(SLOT_LAYOUTS[1].rings[0][0][1],.70);
 for(const layout of SLOT_LAYOUTS)for(const layer of [0,1]){
  const arcs=layoutArcs(layout.id,layer);assert.ok(arcs.length>0&&arcs.length<=3);
  let gaps=0;
  for(let i=0;i<3600;i++){
   const turn=(i+.5)/3600, angle=turn*2*Math.PI-Math.PI/2;
   const matches=arcs.filter(a=>(turn-a.start+1)%1<a.width);
   assert.ok(matches.length<=1);
   assert.equal(layoutSlotAt(layout.id,angle,layer),matches[0]?.slot);
   if(!matches.length)gaps++;
  }
  assert.ok(gaps>0);
 }
});

test('legacy six-slot saves are unchanged; a smaller layout stores excess followers without losing them',()=>{
 let p=normalizeGrowth();
 for(const type of ['red','orange','yellow','green','homing','red'])p=addFollower(p,type,125);
 const before=p.formation.slice();
 assert.equal(p.slotLayout,null);
 assert.deepEqual(normalizeGrowth(JSON.parse(JSON.stringify(p))).formation,before);
 const next=equipSlotLayout(p,'01');
 assert.deepEqual(next.followers,p.followers);
 assert.deepEqual(battleUnits(next).map(u=>u.slot),[0,3]);
 assert.deepEqual(setFollowerSlot(next,p.followers[1].id,2).formation,next.formation);
 assert.deepEqual(normalizeGrowth(JSON.parse(JSON.stringify(next))).formation,next.formation);
 assert.equal(equipSlotLayout(next,'fake').slotLayout,'01');
 assert.equal(equipSlotLayout(next,'05').followers.length,6);
});

test('real combat applies only enabled sectors, including a 70% arc crossing twelve o’clock',()=>{
 let p=normalizeGrowth({slotLayout:'02'});
 p=addFollower(p,'homing');
 const e={campaign:{growth:p},player:{x:0,y:0},fleet:{units:battleUnits(p)},state:{elapsedTime:2},weaponManager:{projectiles:[]}};
 for(const slot of activeLayoutSlots(p.slotLayout)){
  const at=portPosition(e,slot);
  assert.deepEqual(sectorSlots(e,Math.atan2(at.y,at.x),Math.floor(slot/3)),[slot]);
 }
 const shotAt=angle=>({x:101*Math.cos(angle),y:101*Math.sin(angle),dx:Math.cos(angle),dy:Math.sin(angle),damage:10,radius:3,sectorPending:true});
 const top=shotAt(-Math.PI/2),south=shotAt(Math.PI/2);
 e.weaponManager.projectiles=[top,south];convertSectorShots(e);
 assert.equal(top.moduleId,'homing');assert.equal(south.moduleId,undefined);assert.equal(south.sectorLayer,1);
});
