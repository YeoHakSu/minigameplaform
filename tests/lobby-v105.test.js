import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const source=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
test('lobby keeps the live ship canvas and gives the rotating orbit the same measured center',()=>{
 const hub=source('SpaceHubV32.jsx');
 assert.match(hub,/<ShipPreview className="sr34-map-ship"/);
 assert.match(hub,/querySelector\('\[data-hub-sweep\]'\).*translate\(\$\{from.x\} \$\{from.y\}\)/);
 assert.match(hub,/<HubNeonPort facility=\{d.id\} drawing=\{drawState==='drawing'\|\|active\}/);
 assert.match(source('HubNeonV105.jsx'),/facility==='arena'\?'shield':'hex'/);
 assert.match(source('LobbyV105.css'),/prefers-reduced-motion:reduce/);
});
test('lobby has a navigation arrow and reward styling follows the real disabled state',()=>{
 const settings=source('HomeBattlePreferencesV67.jsx');
 assert.match(settings,/className="sr67-home-upgrade-order"[\s\S]+?aria-haspopup="dialog"[\s\S]+?className="lobby-ux-chevron"/);
 const panel=source('CampaignV30Panel.jsx');
 assert.match(panel,/rewardReady=Boolean\(prod.amount.gold\|\|prod.amount.follower\)/);
 assert.match(panel,/disabled=\{disabled\|\|\(!rewardReady&&!replay\)\|\|Boolean\(starClaim\|\|rewardReveal\)\}/);
 assert.match(source('RewardStarsV142.css'),/\.sr142-claim:disabled\{opacity:/);
 const css=source('LobbyV105.css');
 assert.match(css,/max\(env\(safe-area-inset-top, 0px\), var\(--sr-android-safe-top/);
});
