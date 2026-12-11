import test from 'node:test';
import assert from 'node:assert/strict';
import {SLOT_LAYOUTS,SLOT_COLORS,layoutArcs,layoutSlotAt,START_SLOT_TICKETS,slotCoverage,slotGrade,slotCopyKey} from '../src/games/star-breaker/core/slotLayouts.js';
import {normalizeGrowth,addFollower,equipSlotLayout,drawRingLayout,drawFollowerSlot,setFollowerSlot,battleUnits,upgradeFollowerSlot,reinforceSlot} from '../src/games/star-breaker/core/growthV31.js';
import {convertSectorShots} from '../src/games/star-breaker/core/combatModules.js';
import {portPosition} from '../src/games/star-breaker/core/StationaryBase.js';
const angle=cell=>cell*Math.PI/6-Math.PI/2;

test('each item fits either ring, covers exact clock cells with no overlap, and uses unique physical slot colors',()=>{
 assert.equal(new Set(SLOT_COLORS).size,6);
 for(const item of SLOT_LAYOUTS)for(const layer of [0,1]){
  assert.ok(item.cells.length>=1&&item.cells.length<=3);
  assert.ok(item.cells.every(([start,length])=>Number.isInteger(start)&&start>=0&&start<12&&Number.isInteger(length)&&length>=2));
  const ids=[item.id,item.id],arcs=layoutArcs(ids,layer),counts=Array(12).fill(0);
  for(const arc of arcs)for(let k=0;k<arc.length;k++){
   const cell=(arc.start+k)%12;counts[cell]++;
   assert.equal(layoutSlotAt(ids,angle(cell+.5),layer),arc.slot);
  }
  assert.ok(counts.every(n=>n<=1));
  for(let k=0;k<12;k++)if(!counts[k])assert.equal(layoutSlotAt(ids,angle(k+.5),layer),undefined);
 }
 for(const id of ['balanced','focused','full','full-pair'])assert.equal(layoutArcs([id,id],0).reduce((n,a)=>n+a.length,0),12);
});

test('save migration preserves six original assignments; replacing one ring never changes the other',()=>{
 let p=normalizeGrowth({version:31});
 for(const type of ['red','orange','yellow','green','homing','red'])p=addFollower(p,type,125);
 const before=p.formation.slice();
 assert.deepEqual(normalizeGrowth(JSON.parse(JSON.stringify(p))).formation,before);
 const withDraw=drawRingLayout({...p,slotShards:50},()=>0,Date.now(),1).growth;
 const next=equipSlotLayout(withDraw,1,'starter');
 assert.deepEqual(next.followers,p.followers);assert.deepEqual(next.formation.slice(0,3),before.slice(0,3));
 assert.deepEqual(battleUnits(next).map(u=>u.slot),[0,1,2,3]);
 assert.deepEqual(setFollowerSlot(next,p.followers[4].id,5).formation,next.formation);
 assert.deepEqual(normalizeGrowth(JSON.parse(JSON.stringify(next))).ringLayouts,next.ringLayouts);
 assert.deepEqual(equipSlotLayout(next,0,'starter').ringLayouts,next.ringLayouts);
 const migrated=normalizeGrowth({version:31,slotLayout:'03',slotInventory:{'legacy-twin':2}});assert.deepEqual(migrated.ringLayouts,['legacy-twin',null]);assert.equal(migrated.slotInventory['legacy-twin'],2);assert.deepEqual(migrated.ringCopies,[0,0]);
});

test('draw consumes fifty fragments, empty stock is rejected, and rarity is based on coverage',()=>{
 const p=normalizeGrowth();assert.equal(p.slotShards,START_SLOT_TICKETS*50);
 const d=drawFollowerSlot(p,Date.now(),()=>.9999);assert.equal(d.id,'common-polar');assert.equal(d.growth.slotShards,p.slotShards-50);assert.equal(d.growth.slotInventory['common-polar'],1);
 assert.equal(drawFollowerSlot({...p,slotShards:49}).id,null);
 assert.deepEqual([...new Set(SLOT_LAYOUTS.map(slotCoverage))].sort((a,b)=>a-b),[4,6,8,10,12]);
 assert.equal(new Set(SLOT_LAYOUTS.map(x=>slotGrade(x).name)).size,5);

});

test('combat conversion recognizes wraparound and leaves non-deployable clock cells unchanged',()=>{
 let p=normalizeGrowth({ringLayouts:['starter','classic-out']});
 p=addFollower(p,'homing');
 const e={campaign:{growth:p},player:{x:0,y:0},fleet:{units:battleUnits(p)},state:{elapsedTime:2},weaponManager:{projectiles:[]}};
 const port=portPosition(e,0);assert.ok(Math.abs(port.x)<1e-8&&port.y<0);
 const shotAt=a=>({x:101*Math.cos(a),y:101*Math.sin(a),dx:Math.cos(a),dy:Math.sin(a),damage:10,radius:3,sectorPending:true});
 const top=shotAt(angle(11.5)),south=shotAt(angle(6));
 e.weaponManager.projectiles=[top,south];convertSectorShots(e);
 assert.equal(top.moduleId,'homing');assert.equal(south.moduleId,undefined);assert.equal(south.sectorLayer,1);
});

test('copy upgrades require explicit materials and never charge gold or change the other copy',()=>{
 let p=normalizeGrowth({...normalizeGrowth(),slotInventory:{full:4,'full-pair':2},coins:100000});
 p=equipSlotLayout(p,0,'full',Date.now(),0);
 p=equipSlotLayout(p,1,'full-pair',Date.now(),0);
 assert.deepEqual(upgradeFollowerSlot(p,'full',0,0),p);
 const fresh=reinforceSlot(p,'full',0,[{id:'full',copy:2}]);
 assert.equal(fresh.result.level,2);
 assert.equal(fresh.result.xp,4);
 p=fresh.growth;
 assert.equal(p.coins,100000);
 assert.equal(p.slotLevels[slotCopyKey('full',0)],2);
 assert.equal(p.slotLevels[slotCopyKey('full',1)],undefined);
 const saved=normalizeGrowth(JSON.parse(JSON.stringify(p)));
 assert.deepEqual(saved.ringCopies,[0,0]);assert.deepEqual(saved.slotLevels,p.slotLevels);
});

test('two upgraded rings multiply mounted-follower potency once; empty slots give no bonus',()=>{
 const p=normalizeGrowth({slotPoolV96:true,ringLayouts:['full','full-pair'],ringCopies:[0,1],slotInventory:{full:2,'full-pair':2},slotLevels:{'full:0':10,'full-pair:1':10}});
 const shot={x:0,y:-160,dx:0,dy:-1,damage:10,radius:3,sectorPending:true};
 const e={campaign:{growth:p},player:{x:0,y:0},fleet:{units:[{slot:0,colorId:'homing'},{slot:3,colorId:'homing'}]},state:{elapsedTime:2},weaponManager:{projectiles:[shot]}};
 convertSectorShots(e);assert.ok(Math.abs(shot.damage-19.6)<1e-10);
 convertSectorShots(e);assert.ok(Math.abs(shot.damage-19.6)<1e-10);
 const empty={...shot,moduleId:undefined,damage:10,sectorPending:true,sectorLayer:0};e.fleet.units=[];e.weaponManager.projectiles=[empty];
 convertSectorShots(e);assert.equal(empty.damage,10);
});
