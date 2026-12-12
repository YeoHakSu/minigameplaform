import test from 'node:test';
import assert from 'node:assert/strict';
import {firstGuideEnemyStages,GUIDE_ENEMY_DIFFICULTIES,guideEnemyStageLabel} from '../src/games/star-breaker/core/guideEnemies.js';

test('guide reports actual first campaign stage by enemy and difficulty',()=>{
 assert.deepEqual(GUIDE_ENEMY_DIFFICULTIES,['normal','hard','very-hard']);
 assert.deepEqual(firstGuideEnemyStages(),{
  normal:{normal:1,hard:5,'very-hard':10},
  fast:{normal:31,hard:25,'very-hard':20},
  tank:{normal:41,hard:35,'very-hard':30},
  cluster:{hard:35,'very-hard':40},
  rush:{hard:45,'very-hard':50},
  armor:{hard:55,'very-hard':60},
 });
 assert.deepEqual([1,20,55,500].map(guideEnemyStageLabel),['1-1','2-10','6-5','50-10']);
});
