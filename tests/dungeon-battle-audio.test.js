import test from 'node:test';
import assert from 'node:assert/strict';
import {warmDungeonBattleAudio} from '../src/dungeonBattleAudio.js';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';

test('dungeon Start tap resumes and preloads audio before one-shot handoff',()=>{
 const events=[];let expires;
 const context={state:'suspended',currentTime:0,resume(){this.state='running';events.push('resume');},close(){events.push('close');}};
 const warm=warmDungeonBattleAudio({music:.65,effects:.7,battleMusic:2,projectileSfx:5},{
  createContext:()=>context,loadMusic:(c,id)=>{assert.equal(c,context);events.push('music '+id);},
  loadEffect:(c,id)=>{assert.equal(c,context);events.push('effects '+id);},
  schedule:(cb)=>{expires=cb;return 1;},cancel:()=>{}
 });
 assert.deepEqual(events,['resume','music 2','effects 5']);
 assert.equal(warm.take(),context);assert.equal(warm.take(),null);
 expires();warm.discard();assert.equal(events.includes('close'),false);
 const output={gain:{},connect(destination){assert.equal(destination,context.destination);}};
 Object.assign(context,{destination:{},createGain:()=>output});
 const prev=globalThis.window;globalThis.window={AudioContext:class {constructor(){assert.fail('must reuse warm context');}}};
 try{
  const engine={syncAudioTransport(){},prepareProjectileSfx(){}};
  GameEngine.prototype.initAudio.call(engine,context);
  assert.equal(engine.audioContext,context);assert.equal(engine.audioOutput,output);assert.equal(engine.audioEnabled,true);
 }finally{globalThis.window=prev;}
});

test('unused or muted audio warms without leaking a context',()=>{
 let closeCount=0,expires;
 const opts={createContext:()=>({state:'running',close(){closeCount++;}}),schedule:cb=>{expires=cb;return 1;},cancel:()=>{},loadMusic:()=>{},loadEffect:()=>{}};
 assert.equal(warmDungeonBattleAudio({music:0,effects:0},opts),null);
 const warm=warmDungeonBattleAudio({music:0,effects:.6},opts);expires();
 assert.equal(closeCount,1);assert.equal(warm.take(),null);
});
