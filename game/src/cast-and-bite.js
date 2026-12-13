// Cast flight, bobber drift under Current-Reading, the approaching shadow,
// and the nibble-ring tell. Strike inside the flashing window or the fish
// reads you instead.
import { WATER_Y, ROD_TIP } from './game-state.js';
import { SPECIES, pickSpeciesForCast, rollWeightKg } from './species-catalog.js';
import { SPOTS, currentAt } from './spots-and-tides.js';
import { gearStats } from './shop-and-ledger.js';
import { sfx } from './sound-synth.js';

export function beginCharge(state) {
  if (state.phase !== 'aim') return;
  state.phase = 'charging';
  state.charge = 0;
  state.chargeDir = 1;
}

export function updateCharge(state, dt) {
  state.charge += state.chargeDir * dt * 0.85;
  if (state.charge >= 1) { state.charge = 1; state.chargeDir = -1; }
  if (state.charge <= 0) { state.charge = 0; state.chargeDir = 1; }
}

export function releaseCast(state) {
  if (state.phase !== 'charging') return;
  const gear = gearStats(state);
  const spot = SPOTS[state.spotIndex];
  const power = 0.25 + state.charge * 0.75;
  const targetX = Math.min(1240, ROD_TIP.x + (spot.x - ROD_TIP.x) * power * gear.castRange
    + (state.aimX - spot.x) * 0.35);
  const flight = 0.85;
  state.bobber = {
    x: ROD_TIP.x, y: ROD_TIP.y,
    vx: (targetX - ROD_TIP.x) / flight,
    vy: (WATER_Y - ROD_TIP.y) / flight - 0.5 * 620 * flight,
    landed: false, bobT: 0,
  };
  state.phase = 'flying';
  sfx.castWhoosh();
}

export function splashParticles(state, x, y, count, color = '#dff4ff') {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (state.rng() - 0.5) * 1.5;
    const sp = 60 + state.rng() * 170;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.55 + state.rng() * 0.4, t: 0, r: 1.6 + state.rng() * 2.6, color,
    });
  }
  state.ripples.push({ x, y: WATER_Y + 3, r: 6, t: 0 });
}

export function updateBobberFlight(state, dt) {
  const b = state.bobber;
  if (!b) return;
  b.vy += 620 * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.y >= WATER_Y && b.vy > 0) {
    b.y = WATER_Y;
    b.landed = true;
    b.bobT = 0;
    state.phase = 'waiting';
    splashParticles(state, b.x, WATER_Y, 16);
    sfx.plop();
    summonShadow(state);
  }
}

function summonShadow(state) {
  const gear = gearStats(state);
  const speciesIndex = pickSpeciesForCast(
    state.rng, state.spotIndex, state.tideIndex, gear.lantern, gear.luck);
  const species = SPECIES[speciesIndex];
  const fromLeft = state.rng() < 0.5;
  state.shadow = {
    speciesIndex,
    kg: rollWeightKg(state.rng, species),
    x: state.bobber.x + (fromLeft ? -340 : 340),
    y: WATER_Y + 70 + state.rng() * 90,
    state: 'approach',
    waitT: (2.2 + state.rng() * 3.2) / gear.biteSpeed,
    t: 0,
  };
}

// Waiting: the bobber drifts with the current (Current-Reading in action),
// the shadow closes in, then the nibble rings begin — count them: the ring
// count is the species' tell.
export function updateWaitingAndNibble(state, dt) {
  const b = state.bobber;
  const shadow = state.shadow;
  if (!b || !shadow) return;
  const drift = currentAt(state.spotIndex, state.tideIndex);
  b.x = Math.max(250, Math.min(1255, b.x + drift * dt));
  b.bobT += dt;
  b.y = WATER_Y + Math.sin(state.time * 2.4 + b.x * 0.02) * 2.4;

  const targetY = WATER_Y + 34 + SPOTS[state.spotIndex].depth * 60;
  shadow.x += Math.sign(b.x - shadow.x) * Math.min(Math.abs(b.x - shadow.x), 95 * dt);
  shadow.y += (targetY - shadow.y) * Math.min(1, dt * 1.4);
  shadow.t += dt;

  if (state.phase === 'waiting') {
    shadow.waitT -= dt;
    if (shadow.waitT <= 0 && Math.abs(shadow.x - b.x) < 46) startNibble(state);
    if (shadow.waitT < -6) { // drifted too far / waited too long: it leaves
      state.message = 'The shadow drifted off… cast again.';
      endCast(state);
    }
  } else if (state.phase === 'nibble') {
    const n = state.nibble;
    n.ringT -= dt;
    b.y = WATER_Y + 4 + Math.sin(state.time * 16) * 2;
    if (n.ringT <= 0) {
      if (n.ringsLeft > 0) {
        n.ringsLeft -= 1;
        n.ringT = 0.62;
        state.ripples.push({ x: b.x, y: WATER_Y + 3, r: 5, t: 0 });
        sfx.nibble();
        if (n.ringsLeft === 0) { n.strikeWindow = 0.85; }
      } else {
        state.message = 'Too slow — it stole the bait!';
        splashParticles(state, b.x, WATER_Y, 10);
        endCast(state);
      }
    }
    if (n.strikeWindow > 0) n.strikeWindow -= dt;
  }
}

function startNibble(state) {
  const species = SPECIES[state.shadow.speciesIndex];
  state.phase = 'nibble';
  state.nibble = { ringsLeft: species.rings, ringT: 0.5, strikeWindow: 0, totalRings: species.rings };
  state.announce = `Nibble rings: ${species.rings} — a tell. Strike on the flash!`;
}

// Returns 'hooked' | 'early' | 'none'. Striking before the flash spooks it
// half the time; striking in the window hooks it for the Tension-Reel fight.
export function attemptStrike(state) {
  if (state.phase === 'waiting') {
    if (state.rng() < 0.55) {
      state.message = 'Struck too early — spooked!';
      splashParticles(state, state.bobber.x, WATER_Y, 12);
      endCast(state);
      return 'early';
    }
    return 'none';
  }
  if (state.phase !== 'nibble') return 'none';
  if (state.nibble.strikeWindow > 0) return 'hooked';
  if (state.rng() < 0.5) {
    state.message = 'Struck between rings — spooked!';
    endCast(state);
    return 'early';
  }
  return 'none';
}

export function endCast(state) {
  state.phase = 'message';
  state.messageT = 1.6;
  state.bobber = null;
  state.shadow = null;
  state.nibble = null;
  state.fight = null;
}
