import assert from 'node:assert/strict';
import test from 'node:test';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import Enemy from '../src/games/star-breaker/entities/Enemy.js';
import {tickBattleSkills} from '../src/games/star-breaker/core/battleSkillsV88.js';

globalThis.window ??= {addEventListener(){}, removeEventListener(){}};

function harness() {
  const e = new GameEngine({width:360,height:780,getContext:()=>({})},{campaign:{battleSkillLoadout:['orbital'],labV50:{'skill:orbital':1}}});
  e.running = true; e.state.start();
  const events=[], gains=[];
  const param = values => ({
    setValueAtTime(v,t){values.push([v,t]);},
    exponentialRampToValueAtTime(v,t){values.push([v,t]);},
  });
  e.audioContext = {
    state:'running',currentTime:3,
    createOscillator(){
      const notes=[];
      return {frequency:param(notes),connect(){},start(t){events.push({t,notes,type:this.type});},stop(){}};
    },
    createGain(){const values=[];gains.push(values);return {gain:param(values),connect(output){assert.equal(output,e.audioOutput);}};},
  };
  e.audioOutput = {};
  e.audioEnabled = true;
  return {e,events,gains};
}

test('core shot plays only after a projectile appears and uses the effects volume even with music muted',()=>{
  const {e,events,gains}=harness();
  e.musicMuted = true;
  e.setAudioVolume('effects',.5);
  e.spawnEnemy({side:1});Object.assign(e.enemies.at(-1),{x:e.player.x+140,y:e.player.y});
  e.autoAttack(0);
  assert.equal(events.length,0);
  assert.equal(e.weaponManager.projectiles.length,0);
  e.state.elapsedTime = .2;
  e.autoAttack(.2);
  assert.equal(e.weaponManager.projectiles.length,1);
  assert.equal(events.length,2,'one two-layer pulse');
  assert.deepEqual(events.map(e=>e.notes.map(([v])=>v)),[[253,88],[420,150]]);
  assert.deepEqual(events.map(e=>e.type),['sine','triangle']);
  assert.equal(gains[0][1][0],.064*.5);
  assert.equal(gains[1][1][0],.026*.5);
  e.audioContext.currentTime += .2;
  e.autoAttack(.2);
  assert.equal(events.length,2,'cooldown must not sound');
});

test('orbital launch shares a short real-time sound gate with core fire at 5×',()=>{
  const {e,events}=harness();
  e.speed=5;e.state.elapsedTime=5;
  e.enemies=[new Enemy(e.player.x+90,e.player.y,"normal")];
  assert.ok(e.activateSkill('orbital'));
  assert.equal(events.length,0,'skill activation is not a projectile launch');
  tickBattleSkills(e);
  assert.equal(e.weaponManager.projectiles.length,1);
  assert.deepEqual(events.map(e=>e.notes.map(([v])=>v)),[[320,112],[480,190]]);
  e.state.elapsedTime=5.6;
  e.audioContext.currentTime+=.025;
  tickBattleSkills(e);
  assert.ok(e.weaponManager.projectiles.length>1);
  assert.equal(events.length,2,'same wall-clock window must not stack sounds');
  e.audioContext.currentTime+=.07;
  e.autoAttack(0);
  e.state.elapsedTime=5.81;
  e.autoAttack(.21);
  assert.equal(events.length,4);
  assert.deepEqual(events.slice(2).map(e=>e.notes.map(([v])=>v)),[[253,88],[420,150]]);
});

test('muted, backgrounded and suspended engines emit no sound and never queue a click on unlock',()=>{
  const {e,events}=harness();
  for (const [volume,background,state] of [[0,false,'running'],[1,true,'running'],[1,false,'suspended']]) {
    e.setAudioVolume('effects',volume);
    e.musicInBackground=background;
    e.audioContext.state=state;
    e.playProjectileLaunchSound();
  }
  assert.equal(events.length,0);
  e.audioContext.state='running';
  e.playProjectileLaunchSound();
  assert.equal(events.length,2);
});
