// Tideledger — entry point. Wires state, input, simulation and rendering.
// Shot modes (?shot=cover|fight|ledger|shop&seed=7) install a deterministic
// rich state so screenshots are real renders of the game itself.
import { createGameState, resetDay, advanceClockAfterCatch, recordCatchInLedger, VIEW_W, VIEW_H, WATER_Y } from './game-state.js';
import { SPECIES } from './species-catalog.js';
import { SPOTS } from './spots-and-tides.js';
import { beginCharge, updateCharge, releaseCast, updateBobberFlight, updateWaitingAndNibble, attemptStrike, endCast, splashParticles } from './cast-and-bite.js';
import { startFight, updateFight, settleLandedCatch } from './tension-reel-fight.js';
import { UPGRADES, gearStats, sellDayLedger, buyUpgrade } from './shop-and-ledger.js';
import { drawSkyAndSea } from './draw-sky-and-water.js';
import { drawFish, drawAnglerAndRod } from './draw-fish-and-angler.js';
import { drawHud, drawPanels } from './draw-hud-and-panels.js';
import { attachInput } from './input-controls.js';
import { ensureAudio, setMuted, sfx } from './sound-synth.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const state = createGameState(seed);
let holding = false;

function announce(msg) { state.announce = msg; statusEl.textContent = msg; }

function landCatch() {
  const settled = settleLandedCatch(state);
  const entry = recordCatchInLedger(state, settled.speciesIndex, settled.kg, settled.coins);
  state.lastCatch = { ...settled };
  state.phase = 'caught';
  state.fight = null; state.bobber = null;
  splashParticles(state, 300, WATER_Y, 30);
  sfx.catchChime(SPECIES[settled.speciesIndex].rarity);
  announce(`Catch ${state.catchCount}: ${SPECIES[entry.speciesIndex].name}, ${entry.kg} kg, ${entry.coins} coins.`);
  const turned = advanceClockAfterCatch(state);
  if (turned === 'new-day') announce('A new day dawns on the pier.');
}

function failFight(kind) {
  state.message = kind === 'snapped'
    ? '💥 Line snapped! Ease off in the red zone.'
    : 'It ran to open water and shook the hook…';
  endCast(state);
}

function pressAction(pos) {
  ensureAudio(state.muted);
  if (state.panel === 'shop') { shopClick(pos); return; }
  if (state.panel) { state.panel = null; return; }
  if (state.paused) return;
  // Clicking a buoy picks that spot.
  if (state.phase === 'aim' && pos) {
    const hit = SPOTS.findIndex((s) => Math.abs(pos.x - s.x) < 42 && Math.abs(pos.y - WATER_Y) < 60);
    if (hit >= 0) { state.spotIndex = hit; announce(`Spot ${hit + 1}: ${SPOTS[hit].name}`); return; }
  }
  holding = true;
  if (state.phase === 'aim') beginCharge(state);
  else if (state.phase === 'waiting' || state.phase === 'nibble') {
    if (attemptStrike(state) === 'hooked') startFight(state);
  } else if (state.phase === 'caught') {
    state.phase = 'aim'; state.lastCatch = null;
  }
}

function releaseAction() {
  holding = false;
  if (state.phase === 'charging') releaseCast(state);
}

function shopClick(pos) {
  if (!pos || !state.shopGeometry) return;
  const { x, y } = state.shopGeometry;
  UPGRADES.forEach((up, i) => {
    const cx = x + 20 + (i % 4) * 240, cy = y + 56 + Math.floor(i / 4) * 96;
    if (pos.x >= cx && pos.x <= cx + 226 && pos.y >= cy && pos.y <= cy + 86) {
      const res = buyUpgrade(state, i);
      if (res.ok) { sfx.buy(); announce(`Bought ${up.name}`); }
      else sfx.denied();
    }
  });
}

const SHOP_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'q', 'w'];

function keyAction(key, down) {
  if (key === ' ') { down ? pressAction(null) : releaseAction(); return; }
  if (!down) return;
  ensureAudio(state.muted);
  if (key === 'escape') { state.panel = null; return; }
  if (key === 'p') { state.paused = !state.paused; return; }
  if (key === 'm') { state.muted = !state.muted; setMuted(state.muted); return; }
  if (key === 'h') { state.panel = state.panel === 'help' ? null : 'help'; return; }
  if (key === 'l') { state.panel = state.panel === 'ledger' ? null : 'ledger'; return; }
  if (key === 'b') { state.panel = state.panel === 'shop' ? null : 'shop'; return; }
  if (key === 'r') { resetDay(state); announce(`Day ${state.day} begins.`); return; }
  if (state.panel === 'ledger' && key === 's') {
    const gained = sellDayLedger(state);
    if (gained > 0) { sfx.coin(); announce(`Sold the day for ${gained} coins.`); }
    return;
  }
  if (state.panel === 'shop') {
    const idx = SHOP_KEYS.indexOf(key);
    if (idx >= 0) {
      const res = buyUpgrade(state, idx);
      if (res.ok) { sfx.buy(); announce(`Bought ${UPGRADES[idx].name}`); } else sfx.denied();
    }
    return;
  }
  if (!state.panel && state.phase === 'aim' && key >= '1' && key <= '6') {
    state.spotIndex = Number(key) - 1;
    announce(`Spot ${key}: ${SPOTS[state.spotIndex].name} — ${SPOTS[state.spotIndex].blurb}`);
  }
}

attachInput(canvas, {
  onAim: (pos) => { state.aimX = pos.x; state.aimY = pos.y; },
  onPress: pressAction,
  onRelease: releaseAction,
  onKey: keyAction,
});

function update(dt) {
  if (state.paused || state.panel) return;
  state.time += dt;
  if (state.phase === 'charging') updateCharge(state, dt);
  else if (state.phase === 'flying') updateBobberFlight(state, dt);
  else if (state.phase === 'waiting' || state.phase === 'nibble') updateWaitingAndNibble(state, dt);
  else if (state.phase === 'fight') {
    const result = updateFight(state, dt, holding);
    if (result === 'landed') landCatch();
    else if (result) failFight(result);
  } else if (state.phase === 'message') {
    state.messageT -= dt;
    if (state.messageT <= 0) { state.phase = 'aim'; state.message = ''; }
  }
  for (const p of state.particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }
  state.particles = state.particles.filter((p) => p.t < p.life);
  for (const r of state.ripples) { r.t += dt; r.r += 46 * dt; }
  state.ripples = state.ripples.filter((r) => r.t < 1.1);
}

function tensionColor() {
  if (!state.fight) return 'rgba(240,248,252,0.9)';
  const t = state.fight.tension;
  return t > 0.68 ? '#ff6a5a' : t >= 0.38 ? '#7af0a8' : '#bfe0f2';
}

function render() {
  const gear = gearStats(state);
  drawSkyAndSea(ctx, state, gear);

  // Aim marker on the water.
  if (state.phase === 'aim' || state.phase === 'charging') {
    const spot = SPOTS[state.spotIndex];
    ctx.save();
    ctx.strokeStyle = 'rgba(255,217,138,0.9)'; ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.ellipse(spot.x, WATER_Y + 6, 52 + Math.sin(state.time * 3) * 6, 11, 0, 0, Math.PI * 2);
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffd98a';
    ctx.font = '800 15px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(spot.name, spot.x, WATER_Y - 16);
    ctx.restore();
  }

  // Approaching shadow / hooked fish.
  let fishMouth = null;
  if (state.shadow && (state.phase === 'waiting' || state.phase === 'nibble')) {
    const sp = SPECIES[state.shadow.speciesIndex];
    const L = 74 + state.shadow.kg * 16;
    const dir = state.bobber && state.shadow.x < state.bobber.x ? 1 : -1;
    drawFish(ctx, sp, state.shadow.x, state.shadow.y, L, dir, state.time * 7, state.time, true);
    ctx.save(); ctx.globalAlpha = 0.35;
    drawFish(ctx, sp, state.shadow.x, state.shadow.y, L, dir, state.time * 7, state.time);
    ctx.restore();
  }
  if (state.fight) {
    const f = state.fight;
    const sp = SPECIES[f.speciesIndex];
    const L = 92 + f.kg * 17;
    const leap = state.shotMode === 'cover' ? -36 : 0;
    const fy = f.fishY + leap;
    const tilt = state.shotMode === 'cover' ? -0.5 : Math.sin(state.time * 5) * 0.12;
    ctx.save();
    ctx.translate(f.fishX, fy); ctx.rotate(tilt); ctx.translate(-f.fishX, -fy);
    drawFish(ctx, sp, f.fishX, fy, L, -1, state.time * (f.bursting > 0 ? 18 : 9), state.time);
    ctx.restore();
    fishMouth = {
      x: f.fishX - (L / 2) * Math.cos(tilt),
      y: fy - (L / 2) * Math.sin(tilt),
    };
    if (f.bursting > 0) {
      ctx.fillStyle = '#ff9a7a';
      ctx.font = '900 17px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('💥 BURST!', f.fishX, Math.max(120, fy - L * 0.42));
    }
  }

  // Angler + rod, then the line to bobber/fish.
  const bend = state.fight ? 0.35 + state.fight.tension * 0.65
    : state.phase === 'charging' ? 0.25 : state.phase === 'waiting' || state.phase === 'nibble' ? 0.3 : 0.08;
  const swing = state.phase === 'charging' ? -0.8 : state.phase === 'flying' ? 0.9 : 0;
  const tip = drawAnglerAndRod(ctx, state, bend, swing);

  const lineEnd = fishMouth ?? (state.bobber ? { x: state.bobber.x, y: state.bobber.y } : null);
  if (lineEnd) {
    ctx.strokeStyle = tensionColor();
    ctx.lineWidth = state.fight ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = state.fight ? 4 : 42;
    ctx.quadraticCurveTo((tip.x + lineEnd.x) / 2, Math.max(tip.y, lineEnd.y) + sag - 30, lineEnd.x, lineEnd.y);
    ctx.stroke();
  } else if (state.phase === 'aim' || state.phase === 'charging') {
    ctx.strokeStyle = 'rgba(240,248,252,0.75)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 16, tip.y + 52, tip.x + 8, WATER_Y - 30); ctx.stroke();
    ctx.fillStyle = '#e85d4a';
    ctx.beginPath(); ctx.arc(tip.x + 8, WATER_Y - 24, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(tip.x + 2, WATER_Y - 27, 12, 5);
  }

  // Bobber.
  if (state.bobber && !state.fight) {
    const b = state.bobber;
    ctx.fillStyle = '#e85d4a';
    ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(b.x - 8, b.y - 3, 16, 6);
    ctx.strokeStyle = 'rgba(16,32,47,0.5)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#24303f'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(b.x, b.y - 8); ctx.lineTo(b.x, b.y - 19); ctx.stroke();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(b.x, b.y - 21, 3.6, 0, Math.PI * 2); ctx.fill();
  }

  // Ripples + splash particles.
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(225,246,255,${0.65 * (1 - r.t / 1.1)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
  }
  for (const p of state.particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawHud(ctx, state);
  drawPanels(ctx, state);
}

// ---- Deterministic shot states (real game state, frozen mid-action) ----
function installShotState(mode) {
  state.shotMode = mode;
  state.time = 12.4;
  const dayLedger = [
    [0, 1.1, 21, 0, 0], [5, 1.3, 52, 1, 1], [3, 1.6, 24, 1, 2],
    [8, 2.6, 96, 2, 0], [10, 3.4, 104, 2, 3], [13, 1.9, 58, 2, 0], [9, 4.8, 128, 2, 5],
  ];
  state.ledger = dayLedger.map(([speciesIndex, kg, coins, tideIndex, spotIndex]) =>
    ({ speciesIndex, kg, coins, tideIndex, spotIndex, sold: false }));
  state.collection = new Set([0, 3, 5, 8, 9, 10, 13, 1, 15, 20]);
  state.catchCount = 7;
  state.dayWorth = dayLedger.reduce((s, e) => s + e[2], 0);
  state.coins = 386;
  state.owned = new Set(['rod-bamboo', 'line-silk', 'lure-brass', 'lantern']);
  state.phase = 'fight';

  if (mode === 'cover') {
    state.tideIndex = 2; state.clockMinutes = 18 * 60 + 30; state.spotIndex = 5;
    state.bobber = { x: 742, y: WATER_Y, landed: true, bobT: 0 };
    state.fight = {
      speciesIndex: 9, kg: 5.6, fishX: 742, fishY: WATER_Y + 26, distance: 554,
      startDistance: 900, tension: 0.6, strain: 0.18, greenTime: 3, fightTime: 5,
      stamina: 0.55, burstT: 2, bursting: 0.8, reeling: true, clickT: 0, creakT: 0, strength: 0.9,
    };
    splashParticles(state, 742, WATER_Y, 40);
    splashParticles(state, 700, WATER_Y, 20);
  } else if (mode === 'fight') {
    state.tideIndex = 3; state.clockMinutes = 23 * 60 + 5; state.spotIndex = 3;
    state.bobber = { x: 760, y: WATER_Y, landed: true, bobT: 0 };
    state.fight = {
      speciesIndex: 19, kg: 2.9, fishX: 760, fishY: WATER_Y + 104, distance: 572,
      startDistance: 760, tension: 0.55, strain: 0.3, greenTime: 4, fightTime: 7,
      stamina: 0.42, burstT: 0.4, bursting: 0.7, reeling: false, clickT: 0, creakT: 0, strength: 0.85,
    };
    splashParticles(state, 760, WATER_Y, 26);
  } else { // ledger | shop: dusk scene behind the panel, fish still on the line
    state.tideIndex = 2; state.clockMinutes = 18 * 60 + 30; state.spotIndex = 0;
    state.bobber = { x: 1085, y: WATER_Y, landed: true, bobT: 0 };
    state.fight = {
      speciesIndex: 8, kg: 2.6, fishX: 1085, fishY: WATER_Y + 92, distance: 897,
      startDistance: 980, tension: 0.5, strain: 0.1, greenTime: 2, fightTime: 4,
      stamina: 0.7, burstT: 2, bursting: 0, reeling: true, clickT: 0, creakT: 0, strength: 0.55,
    };
    state.panel = mode;
  }
  // Freeze particles mid-splash for the still.
  for (const p of state.particles) { p.t = p.life * 0.35; p.x += p.vx * 0.3; p.y += p.vy * 0.3 + 26; }
  state.ripples = [
    { x: state.bobber.x, y: WATER_Y + 4, r: 44, t: 0.4 },
    { x: state.bobber.x, y: WATER_Y + 4, r: 78, t: 0.7 },
  ];
}

const shot = params.get('shot');
if (shot) installShotState(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.shotMode) update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce('Tideledger: pick a spot with 1-6, hold Space to charge a cast.');
