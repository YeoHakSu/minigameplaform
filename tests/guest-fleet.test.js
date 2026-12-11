import test from 'node:test';
import assert from 'node:assert/strict';
import {createGuestFleetClient,GUEST_FLEET_KEY} from '../src/guestFleet.js';

test('guest fleet creation, reload, search/join, and leave are isolated from game/account data',async()=>{
 const values=new Map([['star-rush-guest-profile','main-save']]);
 const storage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};
 const make=()=>createGuestFleetClient(()=>storage);
 const fleet=(client,p_action,more={})=>client.rpc('sr_fleet_v115',{p_action,...more});
 const recruitment=(client,p_action,more={})=>client.rpc('sr_fleet_recruitment_v117',{p_action,...more});
 const client=make();
 assert.equal((await fleet(client,'read')).data.fleet,null);
 assert.equal((await fleet(client,'create',{p_name:'테스트',p_callsign:'조종사'})).data.members[0].role,'leader');
 assert.equal((await fleet(make(),'read')).data.fleet.name,'테스트');
 assert.equal((await fleet(client,'create',{p_name:'다른 함대',p_callsign:'조종사'})).error.message,'FLEET_MEMBER_EXISTS');
 assert.equal((await fleet(client,'leave')).data.fleet,null);
 assert.equal(values.has(GUEST_FLEET_KEY),false);
 const listed=(await recruitment(client,'list',{p_query:'성운'})).data;
 assert.equal(listed.length,1);
 assert.equal(listed[0].name,'성운 시험 함대');
 assert.equal((await recruitment(client,'join',{p_fleet_id:listed[0].id,p_callsign:'성운 교관'})).error.message,'FLEET_CALLSIGN_TAKEN');
 const joined=(await recruitment(client,'join',{p_fleet_id:listed[0].id,p_callsign:'조종사'})).data;
 assert.deepEqual(joined.members.map(m=>m.role),['leader','member']);
 assert.equal(joined.weekly,null);
 assert.equal((await fleet(make(),'read')).data.fleet.name,'성운 시험 함대');
 assert.equal((await fleet(client,'leave')).data.fleet,null);
 assert.deepEqual([...values],[['star-rush-guest-profile','main-save']]);
});

test('guest disables cloud-only actions and handles missing local storage',async()=>{
 const client=createGuestFleetClient(()=>({getItem:()=>null}));
 assert.equal((await client.rpc('sr_fleet_v115',{p_action:'checkin'})).error.message,'FLEET_BAD_ACTION');
 assert.equal((await client.rpc('sr_fleet_recruitment_v117',{p_action:'set'})).error.message,'FLEET_BAD_ACTION');
 assert.equal((await createGuestFleetClient(()=>null).rpc('sr_fleet_v115',{p_action:'read'})).error.message,'FLEET_GUEST_STORAGE');
});
