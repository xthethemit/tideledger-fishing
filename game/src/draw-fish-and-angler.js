// Procedural fish: every species is drawn from its catalog parameters —
// shape family, body/fin/belly colours and pattern — so all 24 read
// differently in the water and on the catch card. Plus the pier angler with
// a rod that bends under tension.
import { WATER_Y, PIER_X, ROD_TIP } from './game-state.js';

function bodyPath(ctx, shape, L, H) {
  ctx.beginPath();
  if (shape === 'eel') {
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L * 0.2, -H * 0.55, L * 0.15, H * 0.5, L / 2, -H * 0.1);
    ctx.bezierCurveTo(L * 0.15, H * 0.85, -L * 0.2, -H * 0.1, -L / 2, H * 0.35);
  } else if (shape === 'ray') {
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L * 0.1, -H * 1.15, L * 0.35, -H * 0.9, L / 2, 0);
    ctx.bezierCurveTo(L * 0.35, H * 0.9, -L * 0.1, H * 1.15, -L / 2, 0);
  } else if (shape === 'flat') {
    ctx.ellipse(0, 0, L / 2, H * 0.62, 0, 0, Math.PI * 2);
  } else if (shape === 'round' || shape === 'koi') {
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L * 0.25, -H, L * 0.3, -H * 0.92, L / 2, 0);
    ctx.bezierCurveTo(L * 0.3, H * 0.92, -L * 0.25, H, -L / 2, 0);
  } else { // long, sail, spiky
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L * 0.2, -H * 0.78, L * 0.28, -H * 0.7, L / 2, 0);
    ctx.bezierCurveTo(L * 0.28, H * 0.7, -L * 0.2, H * 0.78, -L / 2, 0);
  }
  ctx.closePath();
}

function drawPattern(ctx, sp, L, H, t) {
  ctx.save();
  bodyPath(ctx, sp.shape, L, H);
  ctx.clip();
  if (sp.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(20,30,50,0.35)';
    for (let i = 0; i < 5; i++) {
      const x = -L * 0.32 + i * L * 0.16;
      ctx.beginPath();
      ctx.moveTo(x, -H); ctx.lineTo(x + L * 0.06, -H); ctx.lineTo(x + L * 0.02, H); ctx.lineTo(x - L * 0.04, H);
      ctx.fill();
    }
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = 'rgba(20,30,50,0.4)';
    const seeds = [[-0.3, -0.2], [-0.12, 0.25], [0.02, -0.35], [0.16, 0.1], [0.3, -0.15], [-0.22, 0.4], [0.08, 0.42]];
    for (const [sx, sy] of seeds) {
      ctx.beginPath(); ctx.arc(sx * L, sy * H, H * 0.16, 0, Math.PI * 2); ctx.fill();
    }
  } else if (sp.pattern === 'band') {
    ctx.fillStyle = sp.fin;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(-L * 0.05, -H, L * 0.13, H * 2);
    ctx.fillRect(L * 0.22, -H, L * 0.07, H * 2);
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'patches') {
    ctx.fillStyle = sp.fin;
    const blobs = [[-0.28, -0.25, 0.34], [0.05, 0.3, 0.4], [0.3, -0.3, 0.3], [-0.05, -0.45, 0.26]];
    for (const [sx, sy, sr] of blobs) {
      ctx.beginPath(); ctx.ellipse(sx * L, sy * H, sr * H, sr * H * 0.72, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (sp.pattern === 'glow') {
    const pulse = 0.65 + Math.sin(t * 4) * 0.35;
    ctx.fillStyle = `rgba(160,240,255,${0.75 * pulse})`;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.36 + i * L * 0.15, Math.sin(i * 1.7) * H * 0.3, H * 0.11, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Belly light.
  ctx.fillStyle = sp.belly;
  ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.ellipse(L * 0.05, H * 0.62, L * 0.42, H * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
}

// Draw a fish centred at (x,y), length L px, facing dir (+1 right, -1 left).
// flap animates the tail; shadowOnly renders the dark approaching silhouette.
export function drawFish(ctx, sp, x, y, L, dir, flap, t, shadowOnly = false) {
  const H = L * (sp.shape === 'round' || sp.shape === 'koi' ? 0.34 : sp.shape === 'ray' ? 0.3 : sp.shape === 'eel' ? 0.23 : 0.26);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  const wag = Math.sin(flap) * 0.28;

  if (shadowOnly) {
    ctx.fillStyle = 'rgba(6,26,42,0.55)';
    bodyPath(ctx, sp.shape, L, H); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-L / 2, 0);
    ctx.lineTo(-L / 2 - L * 0.24, -H * 0.9 + wag * H);
    ctx.lineTo(-L / 2 - L * 0.24, H * 0.9 + wag * H);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    return;
  }

  // Tail fin.
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  if (sp.shape === 'ray') {
    ctx.moveTo(-L / 2, 0);
    ctx.quadraticCurveTo(-L * 0.85, wag * H * 2, -L * 1.02, H * 0.5 + wag * H * 2);
    ctx.lineWidth = Math.max(2, H * 0.14);
    ctx.strokeStyle = sp.fin; ctx.stroke();
  } else if (sp.shape === 'eel') {
    ctx.moveTo(-L / 2, 0);
    ctx.lineTo(-L / 2 - L * 0.16, -H * 0.5 + wag * H);
    ctx.lineTo(-L / 2 - L * 0.16, H * 0.7 + wag * H);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.moveTo(-L / 2 + 2, 0);
    ctx.lineTo(-L / 2 - L * 0.26, -H * 1.05 + wag * H * 1.6);
    ctx.lineTo(-L / 2 - L * 0.18, wag * H * 1.6);
    ctx.lineTo(-L / 2 - L * 0.26, H * 1.05 + wag * H * 1.6);
    ctx.closePath(); ctx.fill();
  }

  // Dorsal / sail fin.
  if (sp.shape === 'sail') {
    ctx.fillStyle = sp.fin;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.moveTo(-L * 0.34, -H * 0.55);
    ctx.quadraticCurveTo(-L * 0.05, -H * 2.5, L * 0.3, -H * 0.6);
    ctx.quadraticCurveTo(0, -H * 1.1, -L * 0.34, -H * 0.55);
    ctx.fill(); ctx.globalAlpha = 1;
  } else if (sp.shape === 'spiky') {
    ctx.fillStyle = sp.fin;
    for (let i = 0; i < 6; i++) {
      const fx = -L * 0.34 + i * L * 0.13;
      ctx.beginPath();
      ctx.moveTo(fx, -H * 0.6); ctx.lineTo(fx + L * 0.05, -H * 1.5); ctx.lineTo(fx + L * 0.1, -H * 0.6);
      ctx.closePath(); ctx.fill();
    }
  } else if (sp.shape !== 'ray' && sp.shape !== 'eel') {
    ctx.fillStyle = sp.fin;
    ctx.beginPath();
    ctx.moveTo(-L * 0.22, -H * 0.72);
    ctx.quadraticCurveTo(0, -H * 1.45, L * 0.24, -H * 0.66);
    ctx.quadraticCurveTo(0, -H * 0.95, -L * 0.22, -H * 0.72);
    ctx.fill();
  }

  // Body + pattern.
  const grad = ctx.createLinearGradient(0, -H, 0, H);
  grad.addColorStop(0, sp.body); grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  bodyPath(ctx, sp.shape, L, H); ctx.fill();
  drawPattern(ctx, sp, L, H, t);
  ctx.strokeStyle = 'rgba(10,24,40,0.35)';
  ctx.lineWidth = 1.4;
  bodyPath(ctx, sp.shape, L, H); ctx.stroke();

  // Pectoral fin, gill, eye, mouth.
  ctx.fillStyle = sp.fin;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.ellipse(L * 0.08, H * 0.42, L * 0.13, H * 0.34, 0.7 + wag * 0.5, 0, Math.PI * 2);
  ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(10,24,40,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(L * 0.3, 0, H * 0.72, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.38, -H * 0.22, Math.max(2.4, H * 0.2), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10202f';
  ctx.beginPath(); ctx.arc(L * 0.4, -H * 0.22, Math.max(1.3, H * 0.11), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(10,24,40,0.55)';
  ctx.beginPath(); ctx.arc(L * 0.47, H * 0.12, H * 0.18, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

// The angler on the pier. rodBend 0..1 curls the rod toward the fish;
// casting swings it back. Returns the live rod-tip position for the line.
export function drawAnglerAndRod(ctx, state, rodBend, castSwing) {
  const x = PIER_X, deckY = WATER_Y - 46;
  const bob = Math.sin(state.time * 1.8) * 1.6;
  ctx.save();
  // Legs + boots.
  ctx.strokeStyle = '#3a4a63'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, deckY - 44 + bob); ctx.lineTo(x - 9, deckY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, deckY - 44 + bob); ctx.lineTo(x + 13, deckY); ctx.stroke();
  ctx.fillStyle = '#24303f';
  ctx.fillRect(x - 17, deckY - 4, 17, 6); ctx.fillRect(x + 6, deckY - 4, 18, 6);
  // Coat.
  ctx.fillStyle = '#c4552e';
  ctx.beginPath();
  ctx.moveTo(x - 13, deckY - 40 + bob);
  ctx.quadraticCurveTo(x - 16, deckY - 82 + bob, x - 4, deckY - 88 + bob);
  ctx.lineTo(x + 12, deckY - 86 + bob);
  ctx.quadraticCurveTo(x + 17, deckY - 58 + bob, x + 13, deckY - 40 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a8431f'; ctx.fillRect(x - 13, deckY - 48 + bob, 27, 7); // belt
  // Head + hat.
  ctx.fillStyle = '#f0c49a';
  ctx.beginPath(); ctx.arc(x + 3, deckY - 99 + bob, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b93a';
  ctx.beginPath(); ctx.ellipse(x + 3, deckY - 106 + bob, 19, 5, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 3, deckY - 107 + bob, 10.5, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#10202f';
  ctx.beginPath(); ctx.arc(x + 9, deckY - 99 + bob, 1.8, 0, Math.PI * 2); ctx.fill();

  // Rod: quadratic from hands to tip, control point sagging with bend.
  const handX = x + 22, handY = deckY - 72 + bob;
  const swing = castSwing; // -1 wound back, +1 cast forward
  const tipX = ROD_TIP.x + swing * 26 + rodBend * 34;
  const tipY = ROD_TIP.y - swing * 20 + rodBend * 30;
  const ctrlX = (handX + tipX) / 2 + rodBend * 26;
  const ctrlY = Math.min(handY, tipY) - 34 + rodBend * 58 - swing * 14;
  // Arms to the grip.
  ctx.strokeStyle = '#c4552e'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x + 8, deckY - 80 + bob); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, deckY - 78 + bob); ctx.lineTo(handX - 12, handY + 9); ctx.stroke();
  ctx.fillStyle = '#f0c49a';
  ctx.beginPath(); ctx.arc(handX, handY, 5, 0, Math.PI * 2); ctx.fill();
  // Reel.
  ctx.fillStyle = '#d8dee8';
  ctx.beginPath(); ctx.arc(handX - 4, handY + 11, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a6a7e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(handX - 4, handY + 11, 7, 0, Math.PI * 2); ctx.stroke();
  // Rod blank + guides.
  ctx.strokeStyle = '#6e4a2e'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(handX - 16, handY + 12);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY); ctx.stroke();
  ctx.strokeStyle = '#8a5f3a'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY); ctx.stroke();
  ctx.restore();
  return { x: tipX, y: tipY };
}
