import test from 'node:test';
import assert from 'node:assert/strict';
import {menuMusicGain} from '../src/useMenuMusicV74.js';
import SpaceMusic from '../src/games/star-breaker/core/SpaceMusic.js';
test('menu mix is boosted by 50%, stays linear to user volume and respects mute',()=>{
 assert.equal(menuMusicGain(0),0);
 assert.equal(menuMusicGain(-1),0);
 assert.equal(menuMusicGain(undefined),0);
 assert.equal(menuMusicGain(.65),.273);
 assert.equal(menuMusicGain(1),.42);
 assert.equal(menuMusicGain(2),.42);
 let level=null;
 SpaceMusic.prototype.setVolume.call({master:{gain:{setTargetAtTime:v=>{level=v}}},ctx:{currentTime:0}},.65);
 assert.ok(Math.abs(level-.182)<1e-9);
});
