import test from 'node:test';
import assert from 'node:assert/strict';
import {FOLLOWERS} from '../src/games/star-breaker/core/growthV31.js';
import {drawModule} from '../src/games/star-breaker/core/combatModules.js';
import {followerGlyphCommands,followerGlyphPath,followerShotType,followerVisualInk,drawFollowerPlasma} from '../src/games/star-breaker/core/followerGlyphs.js';

test('all five base and ten fused followers have unique open monoline paths, usable by the battle canvas and SVG',()=>{
 const paths=FOLLOWERS.map(({id})=>followerGlyphPath(id));
 assert.equal(paths.length,15);assert.equal(new Set(paths).size,15);
 for(const {id} of FOLLOWERS){
  const cmds=followerGlyphCommands[id];
  assert.ok(cmds.length>=4&&cmds.every(([c,...args])=>['M','L','Q','C'].includes(c)&&args.every(n=>Number.isFinite(n))));
  const trace=[],calls=[],badgeArcs=[],ctx={scale(){},arc(...args){badgeArcs.push(args);},clip(){},fillRect(){},createRadialGradient(){return {addColorStop(){}};},save(){},restore(){},translate(x,y){calls.push([x,y]);},beginPath(){},moveTo(...x){trace.push(['M',...x]);},lineTo(...x){trace.push(['L',...x]);},quadraticCurveTo(...x){trace.push(['Q',...x]);},bezierCurveTo(...x){trace.push(['C',...x]);},stroke(){},strokeText(){},fillText(){},closePath(){throw Error('Enclosing outline');},fill(){throw Error('Filled geometry');}};
  drawModule(ctx,{colorId:id,shape:'hexagon',level:62,stars:1,x:31,y:52},{});
  assert.equal(badgeArcs.length,1);assert.ok(badgeArcs[0][2]>0);
  assert.deepEqual(calls,[[31,52]]);assert.deepEqual(trace,cmds);
  assert.equal(ctx.lineCap,'round');
 }
 assert.equal(new Set(FOLLOWERS.map(({id})=>followerVisualInk(id))).size,15);
});

test('plasma follows latest transform or originating follower and does not mutate projectile state',()=>{
 const shot={x:45,y:55,dx:1,dy:0,radius:6,followerVisualId:'multiply',moduleId:null,sectorEffects:[{moduleId:'red'},{moduleId:'seekbomb'}],damage:123};
 const existing=JSON.stringify(shot);
 assert.equal(followerShotType(shot),'seekbomb');
 assert.equal(followerShotType({...shot,sectorEffects:[]}),'multiply');
 assert.equal(followerShotType({}),null);
 const points=[],ctx={globalAlpha:1,save(){},restore(){},beginPath(){},moveTo(x,y){points.push([x,y]);},lineTo(x,y){points.push([x,y]);},stroke(){}};
 drawFollowerPlasma(ctx,shot,followerVisualInk('seekbomb'),shot.radius);
 assert.equal(points.length,4);
 assert.ok(points[0][0]>=45-22&&points[0][0]<45&&points.every(p=>p[1]===55));
 assert.equal(JSON.stringify(shot),existing);
});
