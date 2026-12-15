import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import GameEngine from '../src/games/star-breaker/core/GameEngine.js';
import { PUBLIC_BETA_ALL_SPEEDS, testBuildAllowsAllSpeeds } from '../src/games/star-breaker/core/betaConfig.js';
import { advanceFrame } from '../src/games/star-breaker/core/runProgress.js';
import { dungeonId } from '../src/games/star-breaker/core/growthV31.js';

const canvas = { width: 960, height: 1200, getContext: () => ({}) };
globalThis.window ??= { addEventListener() {}, removeEventListener() {} };

test('public battle entry enforces unlocks; explicit test mode still supports all speeds', () => {
  const entry = readFileSync(new URL('../src/games/star-breaker/StarBreaker.jsx', import.meta.url), 'utf8');
  assert.match(entry, /betaMode:false,publicBetaAllSpeeds:PUBLIC_BETA_ALL_SPEEDS/);
  assert.equal(PUBLIC_BETA_ALL_SPEEDS,false);
  for (const campaignTrial of [0, dungeonId(1, 0)]) {
    const engine = new GameEngine(canvas, { campaignTrial, publicBetaAllSpeeds: true });
    assert.equal(engine.betaMode, false);
    assert.equal(engine.campaign.labV50.battleSpeed ?? 0, 0);
    assert.deepEqual(engine.availableSpeeds, [.5, 1, 2, 3, 4, 5]);
    assert.deepEqual(engine.lifeProgress.speeds, engine.availableSpeeds);
    assert.equal(engine.setSpeed(5), 5);
    assert.equal(engine.setSpeed(6), 1);
    assert.equal(engine.setSpeed(5), 5);
    let elapsed = 0;
    engine.running = true;
    engine.state.paused = false;
    engine.update = dt => { elapsed += dt; };
    advanceFrame(engine, 0.02);
    assert.ok(Math.abs(elapsed - 0.1) < 1e-12);
  }
});

test('release switch restores research/stage gates without removing earned progress', () => {
  const locked = new GameEngine(canvas, { publicBetaAllSpeeds: false });
  assert.deepEqual(locked.availableSpeeds, [.5, 1, 2]);
  assert.equal(locked.setSpeed(5), 1);
  const researched = new GameEngine(canvas, { campaign: { labV50: {battleSpeed: 20} }, publicBetaAllSpeeds: false });
  assert.equal(researched.setSpeed(5), 5);
});

test('5x remains available after reset in the test build without rewriting research', () => {
  for (const value of [undefined, '', '0', 'true']) assert.equal(testBuildAllowsAllSpeeds({VITE_TEST_ALL_BATTLE_SPEEDS:value}),false);
  const env = {VITE_TEST_ALL_BATTLE_SPEEDS:'1'};
  for (const campaignTrial of [0, dungeonId(1, 0)]) {
    const reset = new GameEngine(canvas, { campaignTrial, campaign:{}, publicBetaAllSpeeds:testBuildAllowsAllSpeeds(env) });
    assert.equal(reset.setSpeed(5),5);
    assert.equal(reset.campaign.labV50.battleSpeed,0);
    const release = new GameEngine(canvas, { campaignTrial, campaign:reset.campaign, publicBetaAllSpeeds:testBuildAllowsAllSpeeds() });
    assert.equal(release.setSpeed(5),1);
  }
});
