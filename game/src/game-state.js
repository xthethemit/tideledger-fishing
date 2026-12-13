// Central game state for Tideledger plus the seeded RNG that makes shot
// modes (and any ?seed= run) perfectly reproducible.
import { SPECIES } from './species-catalog.js';

export const VIEW_W = 1280;
export const VIEW_H = 480;
export const WATER_Y = 232;      // surface line
export const PIER_X = 118;       // angler stands here
export const ROD_TIP = { x: 196, y: 150 };

export function makeSeededRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createGameState(seed) {
  return {
    rng: makeSeededRng(seed),
    seed,
    time: 0,
    phase: 'aim',           // aim | charging | flying | waiting | nibble | fight | caught | message
    panel: null,            // null | 'ledger' | 'shop' | 'help'
    paused: false,
    muted: false,
    spotIndex: 0,
    tideIndex: 2,           // start at Dusk, the prettiest water
    clockMinutes: 18 * 60 + 30,
    day: 1,
    coins: 60,
    catchCount: 0,
    dayWorth: 0,            // unsold value sitting in the ledger
    dailyTarget: 300,
    ledger: [],             // {speciesIndex, kg, coins, tideIndex, spotIndex, sold}
    collection: new Set(),  // species indexes ever caught
    owned: new Set(),       // upgrade ids bought
    aimX: 620, aimY: WATER_Y,
    charge: 0, chargeDir: 1,
    bobber: null,           // {x, y, vx, vy, landed}
    shadow: null,           // approaching fish {speciesIndex, x, y, kg, state, t}
    nibble: null,           // {ringsLeft, ringT, strikeWindow}
    fight: null,            // see tension-reel-fight.js
    lastCatch: null,        // card data for the caught phase
    message: '', messageT: 0,
    particles: [],
    ripples: [],
    shotMode: null,
    announce: '',
  };
}

export function resetDay(state) {
  state.day += 1;
  state.catchCount = 0;
  state.dayWorth = 0;
  state.ledger = state.ledger.filter((e) => !e.sold);
  state.dailyTarget = 300 + (state.day - 1) * 120;
  state.tideIndex = 0;
  state.clockMinutes = 6 * 60;
  state.phase = 'aim';
  state.bobber = null; state.shadow = null; state.fight = null; state.nibble = null;
}

// Every landed catch advances the clock; crossing a tide boundary turns the
// tide (and with it the current and the feeding species).
export function advanceClockAfterCatch(state) {
  state.clockMinutes += 55;
  const marks = [6 * 60, 12 * 60, 18 * 60 + 30, 23 * 60];
  let tide = 3;
  for (let i = 0; i < 4; i++) if (state.clockMinutes >= marks[i]) tide = i;
  if (state.clockMinutes >= 24 * 60 + 6 * 60) { resetDay(state); return 'new-day'; }
  const turned = tide !== state.tideIndex;
  state.tideIndex = tide;
  return turned ? 'tide-turned' : 'same';
}

export function clockLabel(state) {
  const m = state.clockMinutes % (24 * 60);
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function recordCatchInLedger(state, speciesIndex, kg, coins) {
  const entry = {
    speciesIndex, kg, coins,
    tideIndex: state.tideIndex, spotIndex: state.spotIndex, sold: false,
  };
  state.ledger.push(entry);
  state.collection.add(speciesIndex);
  state.catchCount += 1;
  state.dayWorth += coins;
  return entry;
}

export function collectionSummary(state) {
  return `${state.collection.size}/${SPECIES.length} species`;
}
