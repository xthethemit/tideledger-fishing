// HUD (big, high-contrast, readable at thumbnail size) and the ledger /
// shop / help panels. Panels sit over the live scene: water, line and the
// fish on it stay visible around them.
import { VIEW_W, VIEW_H, WATER_Y, clockLabel, collectionSummary } from './game-state.js';
import { SPECIES, RARITY_LABEL, RARITY_COLOR } from './species-catalog.js';
import { SPOTS, TIDES, currentAt, currentLabel } from './spots-and-tides.js';
import { UPGRADES, gearStats, unsoldEntries } from './shop-and-ledger.js';
import { greenBand } from './tension-reel-fight.js';
import { drawFish } from './draw-fish-and-angler.js';

const FONT = 'system-ui, "Segoe UI", sans-serif';

export function pill(ctx, x, y, w, h, fill = 'rgba(8,22,38,0.82)') {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(160,210,240,0.35)'; ctx.lineWidth = 1.4; ctx.stroke();
}

function text(ctx, str, x, y, size, color = '#f2f8fc', weight = 700, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, state) {
  // Title block (audit numbers are real: see catalog/spots/shop modules).
  pill(ctx, 14, 12, 356, 62);
  text(ctx, '🎣 TIDELEDGER', 30, 34, 27, '#ffd98a', 900);
  text(ctx, '24 species · 6 spots · 4 tides · 12 upgrades', 30, 59, 14.5, '#bcd8ea', 600);

  // Catch counter + day worth — the counted catch, always on screen.
  pill(ctx, 384, 12, 300, 62, 'rgba(10,42,34,0.88)');
  text(ctx, `Catch ${state.catchCount}`, 402, 34, 28, '#8af0b8', 900);
  text(ctx, `Day worth ${state.dayWorth} coins · target ${state.dailyTarget}`, 402, 59, 14.5, '#c8ecd8', 600);

  // Coins / day / collection.
  pill(ctx, 698, 12, 252, 62);
  text(ctx, `🪙 ${state.coins}`, 716, 34, 26, '#ffd98a', 900);
  text(ctx, `Day ${state.day} · collection ${collectionSummary(state)}`, 716, 59, 14.5, '#bcd8ea', 600);

  // Spot + tide + current (Current-Reading readout).
  const spot = SPOTS[state.spotIndex];
  const tide = TIDES[state.tideIndex];
  pill(ctx, 964, 12, 302, 62);
  text(ctx, `${state.spotIndex + 1}. ${spot.name}`, 982, 32, 19, '#f2f8fc', 800);
  text(ctx, `${tide.name} ${clockLabel(state)} · current ${currentLabel(currentAt(state.spotIndex, state.tideIndex))}`,
    982, 57, 14.5, '#9ad4f2', 600);

  drawPhasePrompt(ctx, state);
  if (state.phase === 'fight' && state.fight && !state.panel) drawTensionMeter(ctx, state);
  if (state.phase === 'charging') drawChargeMeter(ctx, state);
  if (state.phase === 'nibble' && state.nibble) drawNibbleTell(ctx, state);
  if (state.message && state.phase === 'message') {
    pill(ctx, VIEW_W / 2 - 270, 96, 540, 46, 'rgba(60,26,20,0.9)');
    text(ctx, state.message, VIEW_W / 2, 119, 20, '#ffd9c8', 800, 'center');
  }
  if (state.paused) {
    pill(ctx, VIEW_W / 2 - 110, 96, 220, 46);
    text(ctx, '⏸ PAUSED — P to resume', VIEW_W / 2, 119, 17, '#f2f8fc', 800, 'center');
  }
}

function drawPhasePrompt(ctx, state) {
  let msg = '';
  if (state.panel === 'ledger') msg = 'Day Ledger — S sell all · L / Esc close';
  else if (state.panel === 'shop') msg = 'Tackle Shop — click or 1–9,0,Q,W to buy · B / Esc close';
  else if (state.panel === 'help') msg = 'Help — H / Esc close';
  else if (state.phase === 'aim') msg = '1–6 pick spot · aim with mouse · HOLD Space/click to charge the cast';
  else if (state.phase === 'charging') msg = 'Release to cast — fuller bar, farther splash!';
  else if (state.phase === 'flying') msg = 'Cast away… watch where the current takes it';
  else if (state.phase === 'waiting') msg = 'Current-Reading: bobber drifts with the tide — wait for nibble rings…';
  else if (state.phase === 'nibble') msg = 'Count the rings — STRIKE (Space/click) on the flash!';
  else if (state.phase === 'fight') msg = 'Tension-Reel: HOLD to reel · RELEASE when it bursts · stay in the green!';
  else if (state.phase === 'caught') msg = 'Catch counted! Space/click to cast again · L ledger · B shop';
  if (!msg) return;
  pill(ctx, VIEW_W / 2 - 430, VIEW_H - 44, 860, 34, 'rgba(8,22,38,0.78)');
  text(ctx, msg, VIEW_W / 2, VIEW_H - 26, 16.5, '#eaf6fc', 700, 'center');
}

function drawChargeMeter(ctx, state) {
  const x = 470, y = 92, w = 340, h = 22;
  pill(ctx, x - 14, y - 12, w + 28, h + 40);
  text(ctx, 'CAST POWER', x, y - 1, 13, '#bcd8ea', 800);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x, y + 8, w, h - 6, 8); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#5ad48a'); grad.addColorStop(0.7, '#f2c14e'); grad.addColorStop(1, '#e85d4a');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y + 8, w * state.charge, h - 6, 8); ctx.fill();
}

function drawNibbleTell(ctx, state) {
  const n = state.nibble;
  const flash = n.strikeWindow > 0;
  pill(ctx, VIEW_W / 2 - 190, 88, 380, 44, flash ? 'rgba(146,96,8,0.94)' : 'rgba(8,22,38,0.85)');
  const rings = '◎'.repeat(Math.max(0, n.totalRings - n.ringsLeft)) + '○'.repeat(n.ringsLeft);
  text(ctx, flash ? '⚡ STRIKE NOW! ⚡' : `Nibble tell ${rings}`, VIEW_W / 2, 110, 21,
    flash ? '#fff3cf' : '#9ad4f2', 900, 'center');
}

export function drawTensionMeter(ctx, state) {
  const f = state.fight;
  const band = greenBand(state);
  const x = 330, y = 112, w = 620, h = 30;
  pill(ctx, x - 16, y - 30, w + 32, h + 66, 'rgba(8,22,38,0.88)');
  const sp = SPECIES[f.speciesIndex];
  text(ctx, `TENSION-REEL — ${sp.name} ${f.kg.toFixed(1)}kg`, x, y - 14, 17, '#ffd98a', 900);
  text(ctx, f.bursting > 0 ? '💥 BURST — GIVE LINE!' : f.reeling ? 'Reeling…' : 'Giving line…',
    x + w, y - 14, 16, f.bursting > 0 ? '#ff9a7a' : '#bcd8ea', 800, 'right');
  // Track: slack blue, green band, danger red.
  ctx.fillStyle = '#2e6ea8';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill();
  ctx.fillStyle = '#37c46a';
  ctx.fillRect(x + band.lo * w, y, (band.hi - band.lo) * w, h);
  ctx.fillStyle = '#d64541';
  ctx.beginPath(); ctx.roundRect(x + band.hi * w, y, w * (1 - band.hi), h, [0, 9, 9, 0]); ctx.fill();
  text(ctx, 'SLACK', x + 10, y + h / 2, 12, 'rgba(255,255,255,0.85)', 800);
  text(ctx, 'PERFECT', x + ((band.lo + band.hi) / 2) * w, y + h / 2, 13, '#0a2e1a', 900, 'center');
  text(ctx, 'SNAP!', x + w - 10, y + h / 2, 12, '#fff', 900, 'right');
  // Needle.
  const nx = x + Math.min(1, f.tension) * w;
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#10202f'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(nx, y - 6); ctx.lineTo(nx - 9, y - 18); ctx.lineTo(nx + 9, y - 18);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(nx - 2.5, y, 5, h);
  // Strain + stamina bars.
  text(ctx, 'Line strain', x, y + h + 16, 12.5, '#f0b8a8', 700);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x + 86, y + h + 10, 180, 11);
  ctx.fillStyle = f.strain > 0.65 ? '#ff5a4a' : '#f2a14e';
  ctx.fillRect(x + 86, y + h + 10, 180 * Math.min(1, f.strain), 11);
  text(ctx, 'Fish stamina', x + 320, y + h + 16, 12.5, '#a8e8c8', 700);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x + 412, y + h + 10, 180, 11);
  ctx.fillStyle = '#37c46a'; ctx.fillRect(x + 412, y + h + 10, 180 * f.stamina, 11);
}

export function drawCatchCard(ctx, state) {
  const c = state.lastCatch;
  if (!c) return;
  const sp = SPECIES[c.speciesIndex];
  const x = 700, y = 96, w = 520, h = 196;
  pill(ctx, x, y, w, h, 'rgba(10,34,30,0.94)');
  ctx.strokeStyle = RARITY_COLOR[sp.rarity]; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke();
  text(ctx, `🎉 CATCH ${state.catchCount} COUNTED!`, x + 24, y + 30, 25, '#8af0b8', 900);
  drawFish(ctx, sp, x + 128, y + 104, 196, 1, state.time * 6, state.time);
  text(ctx, sp.name, x + 248, y + 76, 27, '#f2f8fc', 900);
  text(ctx, `${RARITY_LABEL[sp.rarity]} · ${c.kg.toFixed(1)} kg`, x + 248, y + 106, 18, RARITY_COLOR[sp.rarity], 800);
  text(ctx, `Worth ${c.coins} coins${c.perfect ? ' · ★ PERFECT TENSION +35%' : ''}`,
    x + 248, y + 134, 17, '#ffd98a', 800);
  text(ctx, `Day worth now ${state.dayWorth} / ${state.dailyTarget} · L ledger · B shop`,
    x + 24, y + h - 22, 15.5, '#bcd8ea', 600);
}

export function drawLedgerPanel(ctx, state) {
  const x = 250, y = 84, w = 780, h = 352;
  pill(ctx, x, y, w, h, 'rgba(14,26,44,0.95)');
  text(ctx, '📒 DAY LEDGER — what the day was worth', x + 26, y + 32, 24, '#ffd98a', 900);
  text(ctx, `Catch ${state.catchCount} · unsold ${state.dayWorth} coins · target ${state.dailyTarget} · 🪙 ${state.coins}`,
    x + 26, y + 62, 16.5, '#bcd8ea', 700);
  const rows = state.ledger.slice(-8);
  if (!rows.length) text(ctx, 'No catches yet today — the water is waiting.', x + 26, y + 110, 17, '#8aa8bc', 600);
  rows.forEach((entry, i) => {
    const sp = SPECIES[entry.speciesIndex];
    const ry = y + 96 + i * 29;
    const num = state.ledger.length - rows.length + i + 1;
    drawFish(ctx, sp, x + 66, ry, 62, 1, state.time * 4 + i, state.time);
    text(ctx, `#${num} ${sp.name}`, x + 112, ry, 17, '#f2f8fc', 800);
    text(ctx, `${entry.kg.toFixed(1)} kg`, x + 380, ry, 16, '#bcd8ea', 700);
    text(ctx, `${TIDES[entry.tideIndex].name} · ${SPOTS[entry.spotIndex].name}`, x + 462, ry, 14.5, '#8aa8bc', 600);
    text(ctx, entry.sold ? 'SOLD' : `${entry.coins} 🪙`, x + w - 26, ry, 17,
      entry.sold ? '#7a94a8' : '#ffd98a', 900, 'right');
  });
  // Collection strip: 24 species silhouettes, lit when caught.
  const cy = y + h - 40;
  text(ctx, `Collection ${state.collection.size}/24`, x + 26, cy - 4, 15, '#9ad4f2', 800);
  SPECIES.forEach((sp, i) => {
    const cx = x + 196 + i * 21.5;
    ctx.save();
    ctx.globalAlpha = state.collection.has(i) ? 1 : 0.22;
    drawFish(ctx, sp, cx, cy - 2, 30, 1, 0, state.time, !state.collection.has(i));
    ctx.restore();
  });
  text(ctx, unsoldEntries(state).length ? 'Press S to sell the day' : 'All sold — nice day!',
    x + w - 26, y + 62, 15.5, '#8af0b8', 800, 'right');
}

export function drawShopPanel(ctx, state) {
  const x = 150, y = 84, w = 980, h = 356;
  pill(ctx, x, y, w, h, 'rgba(16,24,44,0.95)');
  const gear = gearStats(state);
  text(ctx, '🛒 TACKLE SHOP — 12 upgrades', x + 26, y + 30, 24, '#ffd98a', 900);
  text(ctx, `🪙 ${state.coins} · cast ×${gear.castRange.toFixed(2)} · band ×${gear.band.toFixed(2)} · bite ×${gear.biteSpeed.toFixed(2)}${gear.lantern ? ' · 🏮 lit' : ''}`,
    x + w - 26, y + 30, 15.5, '#bcd8ea', 700, 'right');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Q', 'W'];
  UPGRADES.forEach((up, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const cx = x + 20 + col * 240, cy = y + 56 + row * 96;
    const owned = state.owned.has(up.id);
    const afford = state.coins >= up.price;
    ctx.fillStyle = owned ? 'rgba(24,74,52,0.9)' : afford ? 'rgba(30,52,84,0.92)' : 'rgba(26,36,54,0.85)';
    ctx.beginPath(); ctx.roundRect(cx, cy, 226, 86, 10); ctx.fill();
    ctx.strokeStyle = owned ? '#37c46a' : 'rgba(160,210,240,0.3)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, `${up.icon} ${up.name}`, cx + 12, cy + 20, 15.5, '#f2f8fc', 800);
    text(ctx, up.desc, cx + 12, cy + 44, 13, '#bcd8ea', 600);
    text(ctx, owned ? '✓ OWNED' : `${up.price} 🪙  [${keys[i]}]`, cx + 12, cy + 68, 15,
      owned ? '#8af0b8' : afford ? '#ffd98a' : '#7a94a8', 900);
  });
  // Click targets are computed in input-controls from the same geometry.
  state.shopGeometry = { x, y };
}

export function drawHelpPanel(ctx, state) {
  const x = 300, y = 84, w = 680, h = 356;
  pill(ctx, x, y, w, h, 'rgba(14,26,44,0.96)');
  text(ctx, '🎣 HOW TO FISH TIDELEDGER', x + 28, y + 34, 24, '#ffd98a', 900);
  const lines = [
    ['Pick a spot', 'Keys 1–6 or click a buoy. Each spot hides different species.'],
    ['Current-Reading', 'Tide + spot set the drift (arrow, top right). The bobber rides it —'],
    ['', 'aim up-current so it drifts over the fish, not away.'],
    ['Cast', 'Aim with the mouse, HOLD Space/click to charge, release to cast.'],
    ['Nibble rings', 'A shadow rises; rings tell the species (◎ count). Strike on the'],
    ['', 'flash — early or late and it spooks or steals the bait.'],
    ['Tension-Reel', 'HOLD to reel, RELEASE to give line. Green = perfect bonus,'],
    ['', 'red builds line strain until it snaps. Bursts demand slack!'],
    ['Ledger & shop', 'L = day ledger (S sells), B = 12 upgrades, each one real.'],
    ['Day cycle', 'Every catch turns the clock: Dawn → Noon → Dusk → Night.'],
    ['', 'Night species need a lantern. R starts a new day.'],
    ['Keys', 'P pause · M mute · H help · Esc close panel'],
  ];
  lines.forEach(([head, body], i) => {
    const ly = y + 74 + i * 24;
    if (head) text(ctx, head, x + 28, ly, 15.5, '#8af0b8', 900);
    text(ctx, body, x + 196, ly, 15, '#e4f0f8', 600);
  });
}

export function drawPanels(ctx, state) {
  if (state.panel === 'ledger') drawLedgerPanel(ctx, state);
  else if (state.panel === 'shop') drawShopPanel(ctx, state);
  else if (state.panel === 'help') drawHelpPanel(ctx, state);
  else if (state.phase === 'caught') drawCatchCard(ctx, state);
}
