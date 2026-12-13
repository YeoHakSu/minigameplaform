import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {researchControlsGuideCopy} from '../src/ResearchOnboardingCopy.js';
import {dailyDungeonCloseHint,dailyDungeonNextHint} from '../src/dailyDungeonOnboarding.js';
const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
test('tutorial cards share the lobby design and dismissal text sits below the card',()=>{
 const css=read('StarterWalkthroughV157.css');
 assert.match(css,/\.sr209-coach-card\{[^}]+font-size:15px[^}]+text-align:center/);
 assert.match(css,/\.sr157-close-hint \{font-size:60%/);
 for(const name of ['StarterWalkthroughV157.jsx','ArenaGuideV204.jsx','ResearchV36.jsx','games/star-breaker/StarBreaker.jsx'])assert.match(read(name),/sr209-coach-card/);
 assert.match(read('ArenaGuideV204.jsx'),/sr209-coach-card"\>\{text\}<\/span>\s*<span className="sr157-close-hint"/);
 const battle=read('games/star-breaker/StarBreaker.jsx');
 assert.match(battle,/sr209-coach-card">\{translate\(tutorial,locale\)\}<\/div>\{guideReading.current&&<span className="sr157-close-hint"/);
 assert.match(battle,/sr185-skill-training sr209-coach-card[^\n]+data-skill-hold-hint/);
 assert.match(battle,/sr-opening-enemy-notice sr209-coach-card/);
});
test('dismiss and continue labels are distinct in all eight supported locales',()=>{
 const langs=['ko','en','ja','zh-CN','es','fr','de','pt'];
 for(const locale of langs){
  const follow=researchControlsGuideCopy(locale,'researchControlsInfo');
  assert.ok(follow&&!/계속|続け|点击继续|continue|continuar|Fortfahren/i.test(follow),locale);
  assert.ok(dailyDungeonCloseHint(locale));
  assert.notEqual(dailyDungeonNextHint(locale),dailyDungeonCloseHint(locale));
 }
});
