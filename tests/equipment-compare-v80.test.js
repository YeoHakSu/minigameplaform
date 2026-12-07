import test from 'node:test';
import assert from 'node:assert/strict';
import {compareGearOptions,gearDeltaText,gearMetric} from '../src/equipmentResultsV66.js';

test('compare matches actual options by effect rather than by position',()=>{
 const current=[{key:'guard',value:6.3,quality:84},{key:'shield',value:6.3,quality:84}];
 const next=[{key:'slow',value:5.88,quality:98},{key:'guard',value:7.35,quality:97}];
 const [slow,guard,shield]=compareGearOptions(current,next);
 assert.deepEqual(slow,{key:'slow',before:null,after:next[0],delta:null,change:'added'});
 assert.deepEqual(guard,{key:'guard',before:current[0],after:next[1],delta:1.05,change:'improved'});
 assert.deepEqual(shield,{key:'shield',before:current[1],after:null,delta:null,change:'removed'});
 assert.equal(gearMetric(guard.after).number,'−7.35%');
 assert.equal(gearDeltaText(guard.delta),'+1.05%p');
 assert.equal(gearDeltaText(guard.delta,'fr'),'+1,05 pp');
});
test('comparison handles unmounted, weaker and identical magnitude options',()=>{
 const item=[{key:'freeze',value:1.5,quality:50}];
 assert.deepEqual(compareGearOptions([],item).map(it=>it.change),['added']);
 assert.deepEqual(compareGearOptions(item,[]).map(it=>it.change),['removed']);
 assert.equal(compareGearOptions(item,[{...item[0],quality:70}])[0].change,'same');
 const [weaker]=compareGearOptions(item,[{...item[0],value:.75}]);
 assert.equal(weaker.change,'weakened');
 assert.equal(gearDeltaText(weaker.delta),'−0.75%p');
});
