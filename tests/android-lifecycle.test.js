import test from 'node:test';
import assert from 'node:assert/strict';
import {dispatchAndroidBack, registerAndroidBack, watchAppBackground} from '../src/androidLifecycle.js';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import SpaceMusic from '../src/games/star-breaker/core/SpaceMusic.js';

test('Android back handles only the deepest available screen and cleans up handlers', () => {
 const calls=[];
 const removeRoot=registerAndroidBack(0,()=>{calls.push('home');return true;});
 const removeFacility=registerAndroidBack(20,()=>{calls.push('facility');return true;});
 const removeDialog=registerAndroidBack(100,()=>{calls.push('dialog');return true;});
 try {
  assert.equal(dispatchAndroidBack(),true);
  removeDialog();
  assert.equal(dispatchAndroidBack(),true);
  removeFacility();
  assert.equal(dispatchAndroidBack(),true);
  assert.deepEqual(calls,['dialog','facility','home']);
 } finally { removeDialog(); removeFacility(); removeRoot(); }
 assert.equal(dispatchAndroidBack(),false);
});

test('Android activity controls pause independently of focus and ignores late initial state', async () => {
 const doc=Object.assign(new EventTarget(),{hidden:false,hasFocus:()=>false}),win=new EventTarget();
 const states=[];let stateCallback,finishInitial,removed=0;
 const app={
  async addListener(event,cb){assert.equal(event,'appStateChange');stateCallback=cb;return {remove:()=>{removed++;}};},
  getState(){return new Promise(resolve=>{finishInitial=resolve;});},
 };
 const dispose=watchAppBackground({doc,win,app},v=>states.push(v));
 win.dispatchEvent(new Event('blur'));
 stateCallback({isActive:false});
 finishInitial({isActive:true});
 await Promise.resolve();
 doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));
 stateCallback({isActive:true});
 doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));
 dispose();
 await Promise.resolve();
 stateCallback({isActive:false});
 assert.deepEqual(states,[false,true,true,true,false]);
 assert.equal(removed,1);
});

test('background audio freezes the same context and scheduler phase without resetting the track', async () => {
 const context={state:'running',currentTime:4,async suspend(){this.state='suspended';},async resume(){this.state='running';}};
 const player=Object.assign(Object.create(SpaceMusic.prototype),{
  ctx:context, running:true, step:23, next:4.18, scene:{chapter:2,boss:false}, sources:new Set(),
  setVolume(){}, schedule(){},
 });
 const engine=Object.assign(Object.create(GameEngine.prototype),{
  audioContext:context, spaceMusic:player, running:true, musicMuted:false, musicInBackground:false, state:{gameOver:false},
 });
 try {
  engine.setMusicInBackground(true);
  assert.equal(engine.spaceMusic,player);
  assert.equal(context.state,'suspended');
  assert.equal(player.running,false);
  engine.setMusicInBackground(false);
  assert.equal(context.state,'running');
  assert.equal(player.running,true);
  assert.equal(player.step,23);
  assert.equal(player.next,4.18);
  assert.equal(player.scene.chapter,2);
  assert.equal(engine.spaceMusic,player);
 } finally { player.pause(); }
});
