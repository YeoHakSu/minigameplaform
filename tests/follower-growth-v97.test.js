import test from 'node:test';
import assert from 'node:assert/strict';
import {
 AREA_FOLLOWER_UPGRADE_COSTS,areaFollowerMaterialStock,areaFollowerUpgrade,
 battleUnits,exchangeFollowerMaterials,investAreaFollowerMaterials,normalizeGrowth
} from '../src/games/star-breaker/core/growthV31.js';

const data=(copies,upgrades)=>normalizeGrowth({
 ringLayouts:['classic-in','classic-out'],
 equipped:['equipped','outer'],
 formation:['equipped',null,null,'outer',null,null],
 followers:[
  {id:'equipped',type:'red'},{id:'outer',type:'red'},
  {id:'xp',type:'red',xp:5},{id:'trained',type:'red',stars:1},
  ...Array.from({length:copies},(_,i)=>({id:'spare-'+i,type:'red'}))
 ],areaFollowerUpgrades:upgrades,
});

test('two eligible material copies become exactly one idle copy of a different base type',()=>{
 const p=data(2);
 const ids=areaFollowerMaterialStock(p,'red').map(u=>u.id);
 assert.equal(ids.length,2);
 assert.equal(exchangeFollowerMaterials(p,'red','red').followers.length,p.followers.length);
 assert.equal(exchangeFollowerMaterials(p,'red','orange',Date.now(),['bad','ids']).followers.length,p.followers.length);
 const next=exchangeFollowerMaterials(p,'red','orange',Date.now(),ids);
 assert.deepEqual(next.followers.filter(u=>u.type==='red').map(u=>u.id),['equipped','outer','xp','trained']);
 assert.deepEqual(next.formation,p.formation);
 assert.equal(next.followers.filter(u=>u.type==='orange').length,1);
 assert.equal(next.followers.length,p.followers.length-1);
 assert.equal(exchangeFollowerMaterials(next,'red','orange',Date.now(),ids).followers.length,next.followers.length);
 const spareOnly=normalizeGrowth({followers:[{id:'a',type:'red'},{id:'b',type:'red'}]});
 assert.equal(exchangeFollowerMaterials(spareOnly,'red','orange').followers.length,2);
});

test('previous ranks and partial counts survive; ranks use 500, 1000, and 2000 and stay area-specific',()=>{
 assert.deepEqual(AREA_FOLLOWER_UPGRADE_COSTS,[500,1000,2000]);
 const p=data(3,[{red:{rank:2,progress:99}},{red:{rank:1,progress:75}}]);
 assert.deepEqual(areaFollowerUpgrade(p,'red',0),{rank:2,progress:99});
 assert.deepEqual(areaFollowerUpgrade(p,'red',1),{rank:1,progress:75});
 for(const [rank,cost] of AREA_FOLLOWER_UPGRADE_COSTS.entries()){
  const near=data(1,[{red:{rank,progress:cost-1}}]);
  assert.equal(investAreaFollowerMaterials(near,'red',0,2).followers.length,near.followers.length);
  const next=investAreaFollowerMaterials(near,'red',0,1);
  assert.deepEqual(areaFollowerUpgrade(next,'red',0),{rank:rank+1,progress:0});
  assert.deepEqual(areaFollowerUpgrade(next,'red',1),{rank:0,progress:0});
  assert.deepEqual(battleUnits(next).map(u=>u.stars),[rank+1,0]);
 }
});
