// Six fishing spots along the pier and the four tide phases of a day.
// Current-Reading: every spot+tide pair has a current vector (px/s drift for
// the bobber, and a bite-pattern shaper). The HUD shows it as an arrow so the
// player reads the water instead of mashing.
export const SPOTS = [
  { name: 'Old Pier End',  x: 330, depth: 0.55, blurb: 'Koi water, gentle drift',      currentBias: 6 },
  { name: 'Coral Shelf',   x: 520, depth: 0.7,  blurb: 'Bright reef fish',             currentBias: -10 },
  { name: 'Reed Shallows', x: 690, depth: 0.4,  blurb: 'Pike hide in the reeds',       currentBias: 4 },
  { name: 'Lighthouse Rocks', x: 850, depth: 0.8, blurb: 'Deep, dark, valuable',      currentBias: -16 },
  { name: 'Mangrove Bend', x: 1000, depth: 0.6, blurb: 'Catfish and eels at dusk',     currentBias: 12 },
  { name: 'Open Current',  x: 1150, depth: 0.95, blurb: 'Big water, bigger fish',      currentBias: -22 },
];

export const TIDES = [
  { name: 'Dawn',  hour: '06:00', skyTop: '#3a5a8a', skyMid: '#e88a5a', skyLow: '#ffd9a0', sunY: 150, sunColor: '#ffe8b0', waterTop: '#2e6e8a', waterDeep: '#123a52', dark: 0.15, currentScale: 0.7 },
  { name: 'Noon',  hour: '12:00', skyTop: '#3a8ad4', skyMid: '#7ec4ea', skyLow: '#d8f2fa', sunY: 64,  sunColor: '#fff6d8', waterTop: '#2e8aa8', waterDeep: '#14506e', dark: 0,    currentScale: 0.45 },
  { name: 'Dusk',  hour: '18:30', skyTop: '#3a2a6e', skyMid: '#c44a6e', skyLow: '#ff9a4a', sunY: 168, sunColor: '#ffb060', waterTop: '#2a5a7e', waterDeep: '#0e2e4a', dark: 0.3,  currentScale: 1.0 },
  { name: 'Night', hour: '23:00', skyTop: '#0a1428', skyMid: '#16264a', skyLow: '#2a3e66', sunY: 70,  sunColor: '#f2ecd8', waterTop: '#16324e', waterDeep: '#081c30', dark: 0.72, currentScale: 0.85 },
];

// Signed drift in px/s for a spot at a tide. Direction flips with the tide so
// yesterday's sweet cast lands somewhere new today.
export function currentAt(spotIndex, tideIndex) {
  const spot = SPOTS[spotIndex];
  const tide = TIDES[tideIndex];
  const flip = tideIndex === 0 || tideIndex === 3 ? 1 : -1;
  return Math.round(spot.currentBias * tide.currentScale * flip);
}

export function currentLabel(pxPerSec) {
  const mag = Math.abs(pxPerSec);
  const strength = mag < 5 ? 'slack' : mag < 11 ? 'gentle' : mag < 18 ? 'steady' : 'strong';
  const dir = pxPerSec > 1 ? '→' : pxPerSec < -1 ? '←' : '·';
  return `${dir} ${strength} ${mag}px/s`;
}
