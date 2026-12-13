import { normalizeCampaign, STAT_RESEARCH, statResearchBonus } from './games/star-breaker/core/campaignV30.js';
import {followerHomingTurnRate, abilityValues, formationFollower, FOLLOWER_BY_ID } from './games/star-breaker/core/growthV31.js';
import { layoutArcs, layoutSlotAt, ringSlotMultiplier } from './games/star-breaker/core/slotLayouts.js';

export const ARENA_SECONDS = 30;
export const ARENA_ORBIT_TURNS = 3;
export const ARENA_HP_MULTIPLIER = 1.8;
export const ARENA_FIRE_INTERVAL_MULTIPLIER = 1.35 / 2;
const STEP = 1 / 60;
const FRAME_TICKS = 6;
const FLIGHT_TICKS = 24;
const TAU = Math.PI * 2;
const round = x => Math.round(x * 1e5) / 1e5;
const bound = (x, low, high) => Math.min(high, Math.max(low, x));
const SIDES = ['first', 'second'];
const clampHp = (hp, max) => bound(hp, 0, max);
const AIM_ERRORS = [0, .021, -.075, .037, -.04, .105, -.055, .094, -.013, .027, -.102, .072];

export function arenaPositions(seconds) {
  // Left and right starting positions, clockwise on the screen.
  const angle = Math.PI + TAU * ARENA_ORBIT_TURNS * seconds / ARENA_SECONDS;
  const first = { x: round(Math.cos(angle)) || 0, y: round(Math.sin(angle)) || 0 };
  return { angle: round(angle), first, second: { x: -first.x || 0, y: -first.y || 0 } };
}

function fighterFrom(snapshot, normalizeResearch=false) {
  const campaign = normalizeCampaign(snapshot?.campaign ?? {});
  const {growth}=campaign;
  const gear = {}; // Equipment is not active in the initial release.
  const stats = Object.fromEntries(Object.entries(STAT_RESEARCH).map(([key]) => [key, (normalizeResearch ? 0 : statResearchBonus(campaign,key))]));
  const maxHp = round(100 * ARENA_HP_MULTIPLIER * (1 + stats.maxHp));
  return {
    growth, stats, gear, maxHp, hp: maxHp,
    shield: maxHp * bound(gear.shield || 0, 0, .45),
    units: growth.formation.map(id => formationFollower(growth,id) ?? null),
    slowUntil: 0, freezeUntil: 0, freezeCredit: 0,
    nextFire: 0, shotIndex: 0, critCredit: 0, firstHit: true,
  };
}

function useSector(fighter, angle) {
  const modules = [];
  let multiplier = 1;
  for (let ring = 0; ring < 2; ring++) {
    const slot = layoutSlotAt(fighter.growth.ringLayouts, angle, ring, fighter.growth.ringRotationSteps);
    if (slot === undefined) continue;
    const follower = fighter.units[slot];
    if (follower) {
      // Slot reinforcement boosts a deployed follower, not an empty sector.
      // Keep compounded PvP potency gains compressed.
      const potency = Math.sqrt(ringSlotMultiplier(fighter.growth, ring));
      multiplier *= potency;
      const definition = FOLLOWER_BY_ID[follower.type];
      const abilities = abilityValues(follower);
      abilities.brakeSlow = Math.min(.65, .25 * potency);
      abilities.homingTurnRate = followerHomingTurnRate(abilities.homingTurnRate,potency);
      const components = definition.a ? [definition.a, definition.b] : [definition.id];
      modules.push({ id: follower.type, components, abilities, slot });
      multiplier *= Math.min(1.65, 1 + Math.log2(Math.max(1, abilities.strength)) * .23);
    }
  }
  return { modules, multiplier };
}

export function arenaSectorModules(snapshot, angle) {
  return useSector(fighterFrom(snapshot), angle).modules.map(({ id, slot }) => ({ id, slot }));
}

// Replay and damage consume the same contact for every pellet. The radii match
// the two drawn slot bands; a ship without a facing sector is still hit at its core.
export function arenaLaneContact(growth, approach, offset=0) {
 const angle=approach+Math.atan2(offset,.25);
 const radii=[.205,.401];
 for(const ring of [1,0]){
  if(!growth?.ringLayouts?.[ring])continue;
  const slot=layoutSlotAt(growth?.ringLayouts,angle,ring,growth?.ringRotationSteps);
  if(slot!==undefined)return {x:round(radii[ring]*Math.cos(angle)),y:round(radii[ring]*Math.sin(angle)),slot};
  const arcs=layoutArcs(growth?.ringLayouts,ring,growth?.ringRotationSteps);
  let best=null;
  for(const a of arcs)for(const edge of [a.lo+.035,a.hi-.035]){
   const difference=Math.atan2(Math.sin(edge-angle),Math.cos(edge-angle));
   if(Math.abs(difference)<.22&&(!best||Math.abs(difference)<Math.abs(best.difference)))best={edge,slot:a.slot,difference};
  }
  if(best)return {x:round(radii[ring]*Math.cos(best.edge)),y:round(radii[ring]*Math.sin(best.edge)),slot:best.slot};
 }
 return {x:round(.093*Math.cos(angle)),y:round(.093*Math.sin(angle)),slot:null};
}

function fire(fighter, defender, side, from, opponent, target, tick) {
  const angle = Math.atan2(opponent.y - from.y, opponent.x - from.x);
  const { modules, multiplier } = useSector(fighter, angle);
  const homing = modules.filter(m => m.components.includes('homing'));
  const tracking = homing.length ? bound(.42 + Math.max(...homing.map(m => m.abilities.homingTurnRate)) * .07, .4, .9) : 0;
  const multi = modules.filter(m => m.components.includes('red'));
  const lanes = multi.length ? Math.min(7, Math.max(...multi.map(m => m.abilities.count))) : 1;
  const brake = modules.filter(m => m.components.includes('green'));
  const brakeTicks = brake.length ? Math.round(60 * Math.min(3, 2 + .15 * Math.max(...brake.map(m => m.abilities.stars)))) : 0;
  const id = fighter.shotIndex++;
  const offset = AIM_ERRORS[id % AIM_ERRORS.length] * (1 - tracking);
  let damage = 6.65 * (1 + fighter.stats.damage) * multiplier;
  fighter.critCredit += bound(fighter.stats.crit, 0, 1);
  if (fighter.critCredit >= 1 - 1e-9) {
    fighter.critCredit = Math.max(0, fighter.critCredit - 1);
    damage *= 2 + fighter.stats.critDamage;
  }

  const approach=Math.atan2(from.y-target.y,from.x-target.x);
  const contacts=Array.from({length:lanes},(_,lane)=>arenaLaneContact(defender.growth,approach,
    offset + (lane - (lanes - 1) / 2) * .049));
  const total=damage*contacts.length*(lanes===1?1:.65);
  const slow = Math.max(brakeTicks ? Math.max(...brake.map(m => m.abilities.brakeSlow)) : 0, bound(fighter.gear.slow || 0, 0, .4));
  return { side, from, to: target, due: tick + FLIGHT_TICKS, damage: round(total), contacts, modules: modules.map(m => m.id),
    slow, slowTicks: Math.max(brakeTicks, slow ? 60 : 0), freezeChance: bound(fighter.gear.freeze || 0, 0, 1) };
}

function impact(defender, attacker, shot, tick) {
  if (!shot.damage) return 0;
  let damage = shot.damage;
  if (attacker.firstHit) {
    attacker.firstHit = false;
    damage *= 1 + bound(attacker.gear.first || 0, 0, .85);
  }
  damage *= 1 - bound(defender.gear.guard || 0, 0, .55);
  const absorbed = Math.min(defender.shield, damage);
  defender.shield -= absorbed;
  if (shot.slowTicks) {
    if (defender.slowUntil <= tick) defender.slowFactor = shot.slow;
    else defender.slowFactor = Math.max(defender.slowFactor, shot.slow);
    defender.slowUntil = Math.max(defender.slowUntil, tick + shot.slowTicks);
  }
  attacker.freezeCredit += shot.freezeChance;
  if (attacker.freezeCredit >= 1 - 1e-9) {
    attacker.freezeCredit = Math.max(0, attacker.freezeCredit - 1);
    defender.freezeUntil = Math.max(defender.freezeUntil, tick + 18);
  }
  return damage - absorbed;
}

function remaining(fighter) {
  return { hp: round(fighter.hp), maxHp: fighter.maxHp };
}

export function simulateArena(first, second, {normalizeResearch=false}={}) {
  const fighters = [fighterFrom(first,normalizeResearch), fighterFrom(second,normalizeResearch)];
  const frames = [];
  let elapsed = 0, reason = 'timeout', winner = 'draw', pending = [], events = [];
  const lastTick = ARENA_SECONDS / STEP;
  const frame = time => {
    const positions = arenaPositions(time);
    frames.push({
      time: round(time), angle: positions.angle,
      first: { ...positions.first, ...remaining(fighters[0]) },
      second: { ...positions.second, ...remaining(fighters[1]) },
      shots: events,
    });
    events = [];
  };
  frame(0);
  for (let tick = 0; tick <= lastTick; tick++) {
    const time = tick * STEP;
    const from = arenaPositions(time);
    const aim = arenaPositions(time + FLIGHT_TICKS * STEP);
    for (let i = 0; i < 2; i++) {
      const fighter = fighters[i];
      if (tick > 0 && fighter.stats.regen > 0) fighter.hp = clampHp(fighter.hp + fighter.stats.regen * 2.5 * STEP, fighter.maxHp);
    }
    const sum = [0, 0];
    for (const shot of pending) {
      if (shot.due !== tick) continue;
      const shooter = shot.side === 'first' ? 0 : 1;
      sum[1 - shooter] += impact(fighters[1 - shooter], fighters[shooter], shot, tick);
    }
    pending = pending.filter(shot => shot.due > tick);
    for (let i = 0; i < 2; i++) {
      const f = fighters[i], hp = clampHp(f.hp - sum[i], f.maxHp);
      f.hp = hp <= 1e-8 ? 0 : hp;
    }
    const alive = fighters.map(f => f.hp > 0);
    elapsed = time;
    if (!alive[0] || !alive[1]) {
      reason = alive[0] || alive[1] ? 'knockout' : 'double-knockout';
      winner = alive[0] ? 'first' : alive[1] ? 'second' : 'draw';
      frame(time);
      break;
    }
    if (tick + FLIGHT_TICKS <= lastTick) {
      for (let i = 0; i < 2; i++) {
        const f = fighters[i], side = SIDES[i], enemy = SIDES[1 - i];
        // Firing is disrupted rather than bending the fixed, fair orbit.
        const slow = tick < f.slowUntil ? f.slowFactor : 0;
        if (tick < f.freezeUntil || f.nextFire > tick) continue;
        // Accumulate fractional frames to preserve an exact rate over time.
        const start=f.nextFire>tick-1?f.nextFire:tick;
        f.nextFire = start + Math.max(10, 60 * ARENA_FIRE_INTERVAL_MULTIPLIER / ((1 + f.stats.attackSpeed) * (1 - slow)));
        const shot = fire(f, fighters[1-i], side, from[side], from[enemy], aim[enemy], tick);
        pending.push(shot);
        events.push({ side, from: shot.from, to: shot.to, damage: shot.damage, contacts:shot.contacts, modules: shot.modules, launchAt:round(time), impactAt:round(time+FLIGHT_TICKS*STEP) });
      }
    }
    if (tick > 0 && tick % FRAME_TICKS === 0) frame(time);
    if (tick === lastTick) {
      const [a, b] = fighters;
      const delta = a.hp / a.maxHp - b.hp / b.maxHp;
      winner = Math.abs(delta) < 1e-10 ? 'draw' : delta > 0 ? 'first' : 'second';
    }
  }
  return { winner, reason, elapsed: round(elapsed), first: remaining(fighters[0]), second: remaining(fighters[1]), frames };
}
