import test from 'node:test';
import assert from 'node:assert/strict';
import {LOBBY_GUIDE_STEPS,LOBBY_MENU_CLOSE_MS,readLobbyGuideStep,nextLobbyGuideStep,lobbyGuideDescription} from '../src/lobbyOnboardingV155.js';
test('guide never starts on legacy saves and advances to done only after the last step',()=>{
 for(const value of [null,undefined,'first-battle','done','0',-1,.5,LOBBY_GUIDE_STEPS.length]) assert.equal(readLobbyGuideStep(value),null);
 assert.equal(readLobbyGuideStep(0),0);
 for(let i=0;i<LOBBY_GUIDE_STEPS.length-1;i++)assert.equal(nextLobbyGuideStep(i),i+1);
 assert.equal(nextLobbyGuideStep(LOBBY_GUIDE_STEPS.length-1),'done');
 assert(LOBBY_MENU_CLOSE_MS>=470);
});
test('the lobby guide covers each destination in every supported language',()=>{
 assert.equal(new Set(LOBBY_GUIDE_STEPS.map(s=>s[0])).size,LOBBY_GUIDE_STEPS.length);
 for(let i=0;i<LOBBY_GUIDE_STEPS.length;i++){
  for(const locale of ['ko','en','ja','zh-CN','es','fr','de','pt'])assert(lobbyGuideDescription(i,locale)?.length>8);
  for(const locale of ['ja','zh-CN','es','fr','de','pt'])assert.notEqual(lobbyGuideDescription(i,locale),lobbyGuideDescription(i,'en'));
 }
});
