import test from 'node:test';
import assert from 'node:assert/strict';
import {addFollower,canSetFollowerSlot,equipFollower,normalizeGrowth,setFollowerSlot} from '../src/games/star-breaker/core/growthV31.js';

const now=Date.UTC(2026,11,6), base={
 slotGachaV65:true,slotOuterUnlocked:true,ringLayouts:['balanced','mythic-cross'],
 followers:[{id:'r1',type:'red'},{id:'r2',type:'red'},{id:'r3',type:'red'},
 {id:'o1',type:'orange'},{id:'o2',type:'orange'},{id:'y1',type:'yellow'}],
 equipped:['r1','o1','y1','r2','o2'],formation:['r1','o1','y1','r2','o2',null]
};
test('same follower type is allowed on different rings and not twice in one ring',()=>{
 const p=normalizeGrowth(base,now);
 assert.deepEqual(p.formation,base.formation);
 assert.equal(canSetFollowerSlot(p,'r3',2),false);
 assert.deepEqual(setFollowerSlot(p,'r3',2,now).formation,p.formation);
 assert.equal(canSetFollowerSlot(p,'r3',5),false);
 assert.equal(canSetFollowerSlot(p,'r3',0),true);
 assert.deepEqual(setFollowerSlot(p,'r3',0,now).formation,['r3','o1','y1','r2','o2',null]);
 assert.equal(canSetFollowerSlot(p,'r1',4),false,'cross-ring swap cannot introduce duplicates on either side');
});
test('legacy duplicate stays owned and acquisition never auto-equips duplicates in the same ring',()=>{
 const legacy=normalizeGrowth({...base,equipped:[...base.equipped,'r3'],formation:['r1','r3','y1','r2','o2',null]},now);
 assert.ok(legacy.followers.some(f=>f.id==='r3'));
 assert.ok(!legacy.equipped.includes('r3'));
 const fresh=normalizeGrowth({...base,followers:[],equipped:[],formation:[]},now);
 for(let i=0;i<3;i++)addFollower(fresh,'homing');
 assert.deepEqual(fresh.formation,['v31-1',null,null,'v31-2',null,null]);
 assert.equal(fresh.followers.length,3);
 assert.deepEqual(equipFollower(fresh,'v31-3',now).formation,fresh.formation);
});
