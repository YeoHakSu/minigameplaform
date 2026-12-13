import test from 'node:test';
import assert from 'node:assert/strict';
import {centeredTutorialBounds} from '../src/tutorialSpotlightBounds.js';

test('bottom-edge back button keeps equal top and bottom margin without changing its center',()=>{
 const {left,top,right,bottom}=centeredTutorialBounds([21.5,789,46,46],390,842);
 assert.equal(789-top,bottom-835);
 assert.equal(21.5-left,right-67.5);
 assert.equal((top+bottom)/2,812);
 assert.equal(bottom,839);
});
test('full margins when there is space and symmetric padding near a side',()=>{
 assert.deepEqual(centeredTutorialBounds([20,400,44,44],400,840),{left:11,right:73,top:391,bottom:453});
 assert.deepEqual(centeredTutorialBounds([8,400,44,44],400,840),{left:3,right:57,top:391,bottom:453});
});
