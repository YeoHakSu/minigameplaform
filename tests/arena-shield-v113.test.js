import test from 'node:test';
import assert from 'node:assert/strict';
import {leagueFor} from '../api/arena.js';
import {arenaShieldBadges,arenaTierKeys,resolveArenaTier} from '../src/arenaShieldV113.js';

test('the five numeric and named shield tiers match the existing server leagues',()=>{
 assert.deepEqual(arenaTierKeys,['bronze','silver','gold','diamond','master']);
 assert.equal(new Set(Object.values(arenaShieldBadges).map(x=>x.view)).size,5);
 for(const points of [99,100,1000,1049,1050,1199,1200,1399,1400,1599,1600,9999]){
  const league=leagueFor(points);
  assert.equal(resolveArenaTier(undefined,points),league);
  assert.equal(resolveArenaTier(points),league);
  assert.equal(resolveArenaTier(league.toUpperCase(),1000),league);
  assert.equal(resolveArenaTier(arenaShieldBadges[league].label),league);
 }
});
