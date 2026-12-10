import assert from 'node:assert/strict';
import test from 'node:test';
import {preventGameTextSelection} from '../src/gameTextSelection.js';

function handled({game=true,editable=false,contentEditable=false,textNode=false}={}){
 const element={isContentEditable:contentEditable,closest:selector=>selector[0]==='#'?game:editable};
 let prevented=false;
 preventGameTextSelection({target:textNode?{nodeType:3,parentElement:element}:element,preventDefault(){prevented=true;}});
 return prevented;
}
test('game text, including SVG and text nodes, cannot start selection or open a native menu',()=>{
 assert.equal(handled(),true);
 assert.equal(handled({textNode:true}),true);
});
test('editable fields and content outside the game keep native behavior',()=>{
 assert.equal(handled({editable:true}),false);
 assert.equal(handled({contentEditable:true}),false);
 assert.equal(handled({game:false}),false);
});
