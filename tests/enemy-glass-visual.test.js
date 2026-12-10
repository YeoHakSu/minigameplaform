import test from 'node:test';
import assert from 'node:assert/strict';
import {enemyGlassPalette,enemyGlassTextureKey,drawGlassFormationLinks} from '../src/games/star-breaker/entities/enemyGlassVisual.js';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
globalThis.window??={addEventListener(){},removeEventListener(){}};
const make=()=>new GameEngine({width:960,height:940,getContext:()=>({})},{campaignStage:40});
test('glass art uses seven distinct boss colors and separates armor from the shield effect',()=>{
 const colors=['red','orange','yellow','green','blue','indigo','purple'].map(colorId=>enemyGlassPalette({isBoss:true,colorId}).palette[0]);
 assert.equal(new Set(colors).size,7);
 assert.equal(enemyGlassPalette({type:'tank',trialArmor:4}).kind,'tank');
 assert.equal(enemyGlassPalette({type:'normal',trialArmor:4}).kind,'shield');
 assert.equal(enemyGlassPalette({type:'fast'}).kind,'fast');
 assert.equal(enemyGlassPalette({type:'normal'}).kind,'normal');
});
test('visual cluster IDs never join separate spawns and survive a resume',()=>{
 const game=make(),wave={id:'cluster',batch:3,primary:'normal'};
 game.spawnCampaignWave(wave);game.spawnCampaignWave(wave);
 assert.deepEqual(game.enemies.map(e=>e.visualPack),[1,1,1,2,2,2]);
 const resumed=make();resumed.restore(game.snapshot());resumed.spawnCampaignWave(wave);
 assert.deepEqual(resumed.enemies.map(e=>e.visualPack),[1,1,1,2,2,2,3,3,3]);
 const ops=[], ctx={save(){},restore(){},beginPath(){},setLineDash(){},stroke(){},moveTo(...xy){ops.push(xy)},lineTo(...xy){ops.push(xy)}};
 drawGlassFormationLinks(ctx,[{x:0,y:0,radius:18,alive:true,visualPack:1,milestoneVariant:'cluster'},
   {x:50,y:0,radius:18,alive:true,visualPack:2,milestoneVariant:'cluster'},
   {x:60,y:0,radius:18,alive:true,visualPack:1,milestoneVariant:'cluster'}]);
 assert.deepEqual(ops,[[0,0],[60,0]]);
});

test('selected cutouts keep the active shield independent of plated and formation enemies',()=>{
 assert.equal(enemyGlassTextureKey({type:'normal',trialArmor:4}),'shield');
 assert.equal(enemyGlassTextureKey({type:'normal',trialArmor:0}),'normal');
 assert.equal(enemyGlassTextureKey({type:'tank',trialArmor:4}),'tank');
 assert.equal(enemyGlassTextureKey({type:'normal',milestoneVariant:'cluster'}),'cluster');
 assert.equal(enemyGlassTextureKey({type:'fast',milestoneVariant:'rush'}),'fast');
 assert.equal(enemyGlassTextureKey({isBoss:true,colorId:'indigo'}),'boss-indigo');
 assert.equal(enemyGlassTextureKey({isBoss:true,colorId:'custom'}),null);
});
