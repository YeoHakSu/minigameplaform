import test from 'node:test';
import assert from 'node:assert/strict';
import {LANGUAGES,translate} from '../src/localeTextV49.js';
import {audioAndLobbyRows} from '../src/localeAudioAndLobby.js';
import {rewardSurfaceArrival,rewardSurfaceWaves} from '../src/rewardSurfaceWave.js';
import {waveTravel,waveArrival,waveScale} from '../src/rewardGravityV146.js';
import {REWARD_GATHER_MS,makeRewardStars,rewardFlight} from '../src/rewardStarsV142.js';
test('lobby and audio labels resolve in each supported language',()=>{
 for(const [i,[locale]] of LANGUAGES.entries()){
  for(const row of audioAndLobbyRows)assert.equal(translate(row[0],locale),row[i]);
 }
});
test('three reward ripples use graduated strength and half-speed first arrival',()=>{
 const g={tx:196,ty:156,ring:30,scale:1,flights:[1]};
 const result=rewardSurfaceWaves(1800,g,392,844);
 assert.equal(result.length,3);
 for(let i=0;i<3;i++)assert.equal(result[i].radius,30+waveTravel((1800-i*680)*.5));
 assert(result[0].strength>result[1].strength&&result[1].strength>result[2].strength);
 assert.equal(rewardSurfaceArrival(200),waveArrival(200,0)*2);
 for(const [w,h] of [[320,568],[392,844],[412,915],[780,360],[1080,1920]]){
  const scale=waveScale(w,h);
  for(const o of makeRewardStars(865)){const d=Math.hypot(o.x*w-w/2,o.y*h-h*.19);assert(rewardSurfaceArrival(Math.max(0,d-30)/scale)+rewardFlight(o,d).duration<REWARD_GATHER_MS);}
 }
});
