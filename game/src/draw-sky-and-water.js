// The scene: gradient sky per tide, sun/moon, clouds, distant islands with a
// lighthouse, wooden pier, animated surface, and a deep underwater gradient
// with light rays, bubbles, seaweed, coral and ambient fish.
import { VIEW_W, VIEW_H, WATER_Y, PIER_X } from './game-state.js';
import { TIDES, SPOTS } from './spots-and-tides.js';
import { SPECIES } from './species-catalog.js';
import { drawFish } from './draw-fish-and-angler.js';

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
}

// Blend tide palettes by clock so the sky turns smoothly through the day.
export function tidePalette(state) {
  const marks = [360, 720, 1110, 1380];
  const m = state.clockMinutes % 1440;
  let i = 3;
  for (let k = 0; k < 4; k++) if (m >= marks[k]) i = k;
  const next = (i + 1) % 4;
  const span = ((marks[next] - marks[i]) + 1440) % 1440 || 360;
  const t = Math.min(1, (((m - marks[i]) + 1440) % 1440) / span);
  const A = TIDES[i], B = TIDES[next];
  const mix = (key) => lerpColor(A[key], B[key], t * 0.85);
  return {
    skyTop: mix('skyTop'), skyMid: mix('skyMid'), skyLow: mix('skyLow'),
    waterTop: mix('waterTop'), waterDeep: mix('waterDeep'),
    sunY: A.sunY + (B.sunY - A.sunY) * t,
    sunColor: mix('sunColor'),
    dark: A.dark + (B.dark - A.dark) * t,
    isNight: state.tideIndex === 3,
  };
}

export function drawSkyAndSea(ctx, state, gear) {
  const pal = tidePalette(state);
  const t = state.time;
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, pal.skyTop); sky.addColorStop(0.62, pal.skyMid); sky.addColorStop(1, pal.skyLow);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW_W, WATER_Y);

  // Stars at night.
  if (pal.dark > 0.35) {
    ctx.fillStyle = `rgba(255,255,255,${(pal.dark - 0.3) * 1.2})`;
    for (let i = 0; i < 90; i++) {
      const sx = (i * 137.5) % VIEW_W, sy = (i * 61.3) % (WATER_Y - 60);
      const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
      ctx.globalAlpha = 0.35 + tw * 0.65;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  // Sun or moon with glow.
  const sunX = pal.isNight ? 1050 : 880;
  const glow = ctx.createRadialGradient(sunX, pal.sunY, 8, sunX, pal.sunY, 150);
  glow.addColorStop(0, pal.isNight ? 'rgba(220,230,255,0.5)' : 'rgba(255,190,110,0.65)');
  glow.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 160, pal.sunY - 160, 320, 320);
  ctx.fillStyle = pal.sunColor;
  ctx.beginPath(); ctx.arc(sunX, pal.sunY, pal.isNight ? 26 : 34, 0, Math.PI * 2); ctx.fill();
  if (pal.isNight) {
    ctx.fillStyle = 'rgba(180,190,215,0.5)';
    ctx.beginPath(); ctx.arc(sunX - 9, pal.sunY - 6, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sunX + 8, pal.sunY + 9, 4.5, 0, Math.PI * 2); ctx.fill();
  }

  // Clouds.
  ctx.fillStyle = pal.isNight ? 'rgba(40,56,92,0.75)' : 'rgba(255,244,230,0.82)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + t * (4 + i)) % (VIEW_W + 260)) - 130;
    const cy = 34 + (i % 3) * 34;
    const s = 0.8 + (i % 3) * 0.35;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 34 * s, cy + 5, 38 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 38 * s, cy + 4, 42 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Birds at dawn/dusk.
  if (!pal.isNight) {
    ctx.strokeStyle = 'rgba(30,40,70,0.75)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const bx = 300 + i * 90 + Math.sin(t * 0.7 + i) * 22;
      const by = 58 + (i % 3) * 18 + Math.cos(t + i * 2) * 5;
      const flap = Math.sin(t * 6 + i * 1.4) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx, by - 4, bx + 1, by);
      ctx.quadraticCurveTo(bx + 3, by - 4, bx + 13, by + flap);
      ctx.stroke();
    }
  }

  // Distant islands + lighthouse.
  ctx.fillStyle = pal.isNight ? '#101f38' : 'rgba(70,80,120,0.75)';
  ctx.beginPath();
  ctx.moveTo(430, WATER_Y); ctx.quadraticCurveTo(560, WATER_Y - 58, 700, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(920, WATER_Y); ctx.quadraticCurveTo(1060, WATER_Y - 84, 1220, WATER_Y); ctx.closePath(); ctx.fill();
  const lhX = 1064, lhBase = WATER_Y - 4;
  ctx.fillStyle = pal.isNight ? '#1c2c4a' : '#e8e2d4';
  ctx.fillRect(lhX - 9, lhBase - 52, 18, 52);
  ctx.fillStyle = '#c44a4a';
  ctx.fillRect(lhX - 9, lhBase - 40, 18, 10); ctx.fillRect(lhX - 9, lhBase - 20, 18, 10);
  ctx.fillStyle = '#24303f'; ctx.fillRect(lhX - 11, lhBase - 60, 22, 9);
  const lampOn = pal.dark > 0.25;
  ctx.fillStyle = lampOn ? '#ffe89a' : '#8a94a4';
  ctx.beginPath(); ctx.arc(lhX, lhBase - 56, 5, 0, Math.PI * 2); ctx.fill();
  if (lampOn) {
    const sweep = Math.sin(t * 0.55) * 0.5;
    ctx.save();
    ctx.translate(lhX, lhBase - 56); ctx.rotate(sweep + 0.32);
    const beam = ctx.createLinearGradient(0, 0, -420, 0);
    beam.addColorStop(0, 'rgba(255,232,154,0.4)'); beam.addColorStop(1, 'rgba(255,232,154,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-420, -34); ctx.lineTo(-420, 34); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // Underwater body.
  const sea = ctx.createLinearGradient(0, WATER_Y, 0, VIEW_H);
  sea.addColorStop(0, pal.waterTop); sea.addColorStop(1, pal.waterDeep);
  ctx.fillStyle = sea; ctx.fillRect(0, WATER_Y, VIEW_W, VIEW_H - WATER_Y);

  // Light rays.
  ctx.save();
  ctx.globalAlpha = pal.isNight ? 0.05 : 0.13;
  ctx.fillStyle = '#fff2cf';
  for (let i = 0; i < 5; i++) {
    const rx = 300 + i * 210 + Math.sin(t * 0.4 + i * 2) * 26;
    ctx.beginPath();
    ctx.moveTo(rx, WATER_Y); ctx.lineTo(rx + 54, WATER_Y);
    ctx.lineTo(rx + 130, VIEW_H); ctx.lineTo(rx + 30, VIEW_H);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  drawSeabed(ctx, state, pal);
  drawAmbientFish(ctx, state);
  drawSurface(ctx, state, pal);
  drawPier(ctx, state, gear, pal);
  drawSpotMarkers(ctx, state);
}

function drawSeabed(ctx, state, pal) {
  const t = state.time;
  ctx.fillStyle = pal.isNight ? '#0c2236' : '#17506e';
  ctx.beginPath();
  ctx.moveTo(0, VIEW_H);
  for (let x = 0; x <= VIEW_W; x += 80) {
    ctx.lineTo(x, VIEW_H - 16 - Math.sin(x * 0.011 + 2) * 10);
  }
  ctx.lineTo(VIEW_W, VIEW_H); ctx.closePath(); ctx.fill();
  // Seaweed.
  for (let i = 0; i < 16; i++) {
    const x = 250 + i * 64 + (i % 3) * 14;
    const h = 44 + (i % 4) * 16;
    ctx.strokeStyle = i % 3 ? 'rgba(46,160,110,0.8)' : 'rgba(32,130,96,0.85)';
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, VIEW_H - 8);
    ctx.quadraticCurveTo(x + Math.sin(t * 1.3 + i) * 12, VIEW_H - h * 0.55,
      x + Math.sin(t * 1.3 + i + 0.8) * 18, VIEW_H - h);
    ctx.stroke();
  }
  // Coral clusters.
  const coralColors = ['#e86a8a', '#f28a5a', '#c49af2', '#e85d8a'];
  for (let i = 0; i < 7; i++) {
    const x = 320 + i * 140, y = VIEW_H - 14 - (i % 2) * 8;
    ctx.strokeStyle = coralColors[i % 4]; ctx.lineWidth = 5;
    for (let b = -1; b <= 1; b++) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + b * 12, y - 18, x + b * 20, y - 30 - Math.abs(b) * -6);
      ctx.stroke();
      ctx.fillStyle = coralColors[(i + 1) % 4];
      ctx.beginPath(); ctx.arc(x + b * 20, y - 30, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Bubbles.
  ctx.strokeStyle = 'rgba(220,245,255,0.55)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) {
    const bx = 260 + ((i * 173) % 980);
    const by = VIEW_H - ((t * (14 + (i % 5) * 5) + i * 67) % (VIEW_H - WATER_Y - 24));
    ctx.beginPath(); ctx.arc(bx + Math.sin(t * 2 + i) * 4, by, 2 + (i % 3), 0, Math.PI * 2); ctx.stroke();
  }
}

function drawAmbientFish(ctx, state) {
  const t = state.time;
  const picks = [1, 5, 15, 3, 13];
  picks.forEach((spIdx, i) => {
    const speed = 16 + i * 5;
    const span = VIEW_W + 220;
    const raw = (t * speed + i * 331) % span;
    const dir = i % 2 ? -1 : 1;
    const x = dir > 0 ? raw - 110 : VIEW_W + 110 - raw;
    const y = WATER_Y + 96 + (i % 3) * 46 + Math.sin(t * 1.4 + i * 2) * 9;
    ctx.save(); ctx.globalAlpha = 0.5;
    drawFish(ctx, SPECIES[spIdx], x, y, 52 + i * 7, dir, t * 7 + i * 2, t);
    ctx.restore();
  });
}

function drawSurface(ctx, state, pal) {
  const t = state.time;
  // Sun glitter path.
  if (!pal.isNight) {
    ctx.fillStyle = 'rgba(255,205,130,0.35)';
    for (let i = 0; i < 22; i++) {
      const gx = 800 + ((i * 47 + Math.sin(t * 3 + i) * 30) % 190);
      const gy = WATER_Y + 6 + i * 4.5;
      ctx.fillRect(gx, gy, 22 - i * 0.5, 2.4);
    }
  }
  ctx.strokeStyle = 'rgba(235,250,255,0.85)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0; x <= VIEW_W; x += 8) {
    const y = WATER_Y + Math.sin(x * 0.028 + t * 2.6) * 2.6 + Math.sin(x * 0.011 - t * 1.7) * 2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(200,235,250,0.35)';
  ctx.lineWidth = 2;
  for (const off of [13, 30]) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 10) {
      const y = WATER_Y + off + Math.sin(x * 0.02 + t * 2 + off) * 2.2;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function drawPier(ctx, state, gear, pal) {
  const deckY = WATER_Y - 46;
  // Posts into the water.
  ctx.fillStyle = '#5a4030';
  for (const px of [18, 86, 154, 214]) ctx.fillRect(px, deckY, 13, VIEW_H - deckY);
  ctx.fillStyle = 'rgba(20,50,70,0.35)';
  for (const px of [18, 86, 154, 214]) ctx.fillRect(px, WATER_Y + 26, 13, VIEW_H - WATER_Y - 26);
  // Deck planks.
  ctx.fillStyle = '#8a6544'; ctx.fillRect(0, deckY, 252, 13);
  ctx.fillStyle = '#755334'; ctx.fillRect(0, deckY + 13, 252, 6);
  ctx.strokeStyle = 'rgba(60,40,24,0.6)'; ctx.lineWidth = 2;
  for (let x = 12; x < 252; x += 30) {
    ctx.beginPath(); ctx.moveTo(x, deckY); ctx.lineTo(x, deckY + 13); ctx.stroke();
  }
  // Bucket + tackle box.
  ctx.fillStyle = '#3e7ea8';
  ctx.beginPath();
  ctx.moveTo(PIER_X - 62, deckY - 24); ctx.lineTo(PIER_X - 34, deckY - 24);
  ctx.lineTo(PIER_X - 38, deckY); ctx.lineTo(PIER_X - 58, deckY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c44a4a'; ctx.fillRect(PIER_X + 44, deckY - 17, 38, 17);
  ctx.fillStyle = '#a83838'; ctx.fillRect(PIER_X + 44, deckY - 21, 38, 6);
  ctx.strokeStyle = '#7e2a2a'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(PIER_X + 63, deckY - 21, 8, Math.PI, 0); ctx.stroke();
  // Lantern post (glows when owned or at night).
  const lx = 232, ly = deckY - 88;
  ctx.strokeStyle = '#4a3626'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(lx, deckY); ctx.lineTo(lx, ly); ctx.stroke();
  const lit = gear.lantern || pal.dark > 0.4;
  if (lit) {
    const glow = ctx.createRadialGradient(lx, ly + 8, 4, lx, ly + 8, 130);
    glow.addColorStop(0, 'rgba(255,205,110,0.55)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow; ctx.fillRect(lx - 140, ly - 130, 280, 280);
  }
  ctx.fillStyle = '#24303f'; ctx.fillRect(lx - 9, ly - 4, 18, 24);
  ctx.fillStyle = lit ? '#ffd98a' : '#5a6a7e'; ctx.fillRect(lx - 6, ly, 12, 16);
}

function drawSpotMarkers(ctx, state) {
  SPOTS.forEach((spot, i) => {
    const active = i === state.spotIndex;
    const y = WATER_Y + 16;
    ctx.save();
    ctx.globalAlpha = active ? 1 : 0.62;
    // Buoy.
    const bobY = y + Math.sin(state.time * 2.2 + i * 1.3) * 3;
    ctx.fillStyle = active ? '#f2c14e' : '#d86a4a';
    ctx.beginPath(); ctx.arc(spot.x, bobY, active ? 11 : 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(spot.x - (active ? 11 : 8.5), bobY - 3, (active ? 22 : 17), 6);
    ctx.fillStyle = '#24303f';
    ctx.font = `bold ${active ? 13 : 11}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), spot.x, bobY + 0.5);
    if (active) {
      ctx.strokeStyle = 'rgba(242,193,78,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(spot.x, bobY + 10, 30 + Math.sin(state.time * 3) * 5, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  });
}
