// Tension-Reel: the signature fight. Hold to reel (distance closes, tension
// climbs), release to give line (tension falls, fish recovers a little).
// Keep the needle in the green band while the fish bursts; red-zone time
// strains the line toward a snap, green-zone time builds the perfect-tension
// bonus. Land the fish at the pier to count the catch.
import { WATER_Y, PIER_X } from './game-state.js';
import { SPECIES, valueOfCatch } from './species-catalog.js';
import { gearStats } from './shop-and-ledger.js';
import { splashParticles } from './cast-and-bite.js';
import { sfx } from './sound-synth.js';

export function startFight(state) {
  const shadow = state.shadow;
  const species = SPECIES[shadow.speciesIndex];
  state.phase = 'fight';
  state.nibble = null;
  state.fight = {
    speciesIndex: shadow.speciesIndex,
    kg: shadow.kg,
    fishX: state.bobber.x,
    fishY: WATER_Y + 60,
    distance: Math.max(120, state.bobber.x - PIER_X - 60),
    startDistance: Math.max(120, state.bobber.x - PIER_X - 60),
    tension: 0.42,          // 0..1 needle; green band sits around 0.38..0.68
    strain: 0,              // red-zone accumulation toward a snap
    greenTime: 0, fightTime: 0,
    stamina: 1,             // fish stamina; bursts drain it
    burstT: 1.2 + state.rng() * 1.6,
    bursting: 0,
    reeling: false,
    clickT: 0, creakT: 0,
    strength: species.fight * (0.7 + shadow.kg / Math.max(1, species.maxKg) * 0.7),
  };
  state.shadow = null;
  splashParticles(state, state.fight.fishX, WATER_Y, 22);
  sfx.strike();
  state.announce = `Hooked! Tension-Reel: hold to reel, release on the burst.`;
}

export function greenBand(state) {
  const gear = gearStats(state);
  const half = 0.15 * gear.band;
  return { lo: 0.53 - half, hi: 0.53 + half };
}

// Returns 'landed' | 'snapped' | 'escaped' | null.
export function updateFight(state, dt, holding) {
  const f = state.fight;
  if (!f) return null;
  const gear = gearStats(state);
  const band = greenBand(state);
  f.fightTime += dt;
  f.reeling = holding;

  // Fish burst cycle: telegraphed by a tail-flash timer, then a hard run.
  f.burstT -= dt;
  if (f.burstT <= 0 && f.bursting <= 0 && f.stamina > 0.12) {
    f.bursting = 0.7 + state.rng() * 0.5;
    f.burstT = 1.6 + state.rng() * 2.0;
    f.stamina = Math.max(0, f.stamina - 0.16);
    splashParticles(state, f.fishX, WATER_Y, 12);
    sfx.splash();
  }
  const burstPower = f.bursting > 0 ? f.strength * (0.5 + f.stamina) : 0;
  if (f.bursting > 0) f.bursting -= dt;

  // Tension dynamics.
  if (holding) {
    f.tension += dt * (0.34 + burstPower * 0.55) * gear.strain;
    const closing = (52 + f.stamina * -18) * gear.reelSpeed * (f.tension > band.hi ? 0.45 : 1);
    f.distance -= Math.max(14, closing) * dt;
    f.clickT -= dt;
    if (f.clickT <= 0) { sfx.reelClick(); f.clickT = 0.11; }
  } else {
    f.tension -= dt * 0.5;
    f.distance += dt * (6 + burstPower * 46); // giving line lets it run
    f.stamina = Math.min(1, f.stamina + dt * 0.03);
  }
  f.tension = Math.max(0, Math.min(1.08, f.tension));
  f.distance = Math.min(f.startDistance + 130, f.distance);

  // Zone bookkeeping.
  if (f.tension >= band.lo && f.tension <= band.hi) {
    f.greenTime += dt;
    f.strain = Math.max(0, f.strain - dt * 0.5);
  } else if (f.tension > band.hi) {
    f.strain += dt * (f.tension - band.hi) * 2.6 * gear.snap;
    f.creakT -= dt;
    if (f.creakT <= 0) { sfx.strainCreak(); f.creakT = 0.4; }
  } else {
    f.strain = Math.max(0, f.strain - dt * 0.35);
  }

  // Fish position: distance from pier, thrashing depth.
  f.fishX = PIER_X + 70 + f.distance;
  const thrash = f.bursting > 0 ? Math.sin(state.time * 22) * 16 : Math.sin(state.time * 5) * 8;
  f.fishY = WATER_Y + 58 + Math.sin(state.time * 2.2) * 22 + thrash * 0.4;
  if (state.bobber) { state.bobber.x = f.fishX; state.bobber.y = WATER_Y; }

  if (f.strain >= 1 || f.tension >= 1.08) {
    sfx.lineSnap();
    splashParticles(state, f.fishX, WATER_Y, 26);
    return 'snapped';
  }
  if (f.distance >= f.startDistance + 128) return 'escaped';
  if (f.distance <= 6) return 'landed';
  return null;
}

export function settleLandedCatch(state) {
  const f = state.fight;
  const species = SPECIES[f.speciesIndex];
  const gear = gearStats(state);
  const greenShare = f.fightTime > 0 ? f.greenTime / f.fightTime : 0;
  const perfect = greenShare >= 0.55;
  let coins = valueOfCatch(species, f.kg, perfect);
  if (perfect) coins = Math.round(coins * gear.perfect);
  if (f.kg >= species.maxKg * 0.7) coins = Math.round(coins * gear.heavyBonus);
  return { speciesIndex: f.speciesIndex, kg: f.kg, coins, perfect, greenShare };
}
