// The 24 species of Tideledger. Each carries everything the renderer and the
// economy need: body shape, colours, pattern, size range, coin value, where it
// lives (spot indexes 0..5), when it feeds (tide indexes 0..3), how hard it
// fights, and its nibble-ring tell (ring count + rhythm) for Current-Reading.
// shape: long | round | sail | eel | ray | koi | flat | spiky
// pattern: plain | stripes | spots | band | glow | patches
export const SPECIES = [
  { name: 'Ember Perch',    shape: 'round', body: '#e8763a', fin: '#b84a1e', belly: '#ffd9a8', pattern: 'stripes', rarity: 1, minKg: 0.3, maxKg: 1.4, coins: 14,  spots: [0, 1, 2],    tides: [0, 1, 2],    fight: 0.35, rings: 2 },
  { name: 'Glass Minnow',   shape: 'long',  body: '#bfe6f2', fin: '#7fc4dd', belly: '#ffffff', pattern: 'plain',   rarity: 1, minKg: 0.1, maxKg: 0.5, coins: 8,   spots: [0, 1, 3],    tides: [0, 1],       fight: 0.2,  rings: 3 },
  { name: 'Mudskipper',     shape: 'flat',  body: '#8a7a52', fin: '#6b5c3a', belly: '#d8c9a0', pattern: 'spots',   rarity: 1, minKg: 0.2, maxKg: 0.9, coins: 11,  spots: [2, 4],       tides: [1, 2],       fight: 0.3,  rings: 2 },
  { name: 'Sunny Bream',    shape: 'round', body: '#f2c14e', fin: '#d99a26', belly: '#fff3cf', pattern: 'plain',   rarity: 1, minKg: 0.4, maxKg: 1.8, coins: 16,  spots: [0, 2, 3],    tides: [0, 1, 2],    fight: 0.4,  rings: 2 },
  { name: 'Reed Pike',      shape: 'long',  body: '#5d8a4a', fin: '#3e6330', belly: '#dce8c8', pattern: 'spots',   rarity: 2, minKg: 0.8, maxKg: 3.6, coins: 34,  spots: [2, 4, 5],    tides: [0, 2],       fight: 0.6,  rings: 1 },
  { name: 'Coral Wrasse',   shape: 'long',  body: '#3ec6b8', fin: '#e85d8a', belly: '#c8f4ee', pattern: 'band',    rarity: 2, minKg: 0.4, maxKg: 1.6, coins: 38,  spots: [1, 3],       tides: [1, 2],       fight: 0.5,  rings: 3 },
  { name: 'Lanternfish',    shape: 'round', body: '#3a4a8a', fin: '#5a6ec4', belly: '#aebdf0', pattern: 'glow',    rarity: 2, minKg: 0.3, maxKg: 1.1, coins: 42,  spots: [3, 5],       tides: [3],          fight: 0.45, rings: 4, night: true },
  { name: 'Brine Eel',      shape: 'eel',   body: '#4a6e5d', fin: '#33503f', belly: '#b8d4c2', pattern: 'plain',   rarity: 2, minKg: 0.6, maxKg: 2.8, coins: 36,  spots: [4, 5],       tides: [2, 3],       fight: 0.65, rings: 1 },
  { name: 'Dusk Koi',       shape: 'koi',   body: '#f4ede0', fin: '#e8763a', belly: '#ffffff', pattern: 'patches', rarity: 3, minKg: 0.9, maxKg: 3.2, coins: 74,  spots: [0, 4],       tides: [2],          fight: 0.55, rings: 2 },
  { name: 'Sailfin Tuna',   shape: 'sail',  body: '#2e6ea8', fin: '#f2c14e', belly: '#d6ecf8', pattern: 'stripes', rarity: 3, minKg: 1.6, maxKg: 6.5, coins: 92,  spots: [1, 5],       tides: [1, 2],       fight: 0.85, rings: 1 },
  { name: 'Pebble Ray',     shape: 'ray',   body: '#9a8ab0', fin: '#7a6a96', belly: '#e4dcf2', pattern: 'spots',   rarity: 3, minKg: 1.2, maxKg: 5.0, coins: 84,  spots: [1, 3, 4],    tides: [0, 3],       fight: 0.7,  rings: 2 },
  { name: 'Thornback',      shape: 'spiky', body: '#a8543a', fin: '#7e3a26', belly: '#f0cdb4', pattern: 'band',    rarity: 2, minKg: 0.5, maxKg: 2.2, coins: 40,  spots: [3, 4],       tides: [1, 3],       fight: 0.6,  rings: 3 },
  { name: 'Moon Jellyfish', shape: 'round', body: '#c9a8e8', fin: '#a87ed4', belly: '#f2e8ff', pattern: 'glow',    rarity: 3, minKg: 0.4, maxKg: 1.5, coins: 68,  spots: [5],          tides: [3],          fight: 0.4,  rings: 4, night: true },
  { name: 'Copper Trout',   shape: 'long',  body: '#c47a4a', fin: '#96582e', belly: '#f6e3cc', pattern: 'spots',   rarity: 2, minKg: 0.5, maxKg: 2.4, coins: 44,  spots: [0, 2],       tides: [0, 1],       fight: 0.62, rings: 2 },
  { name: 'Velvet Catfish', shape: 'long',  body: '#5a4a6e', fin: '#413453', belly: '#c4b4d8', pattern: 'plain',   rarity: 2, minKg: 0.9, maxKg: 4.2, coins: 48,  spots: [2, 4],       tides: [2, 3],       fight: 0.68, rings: 1 },
  { name: 'Prism Sardine',  shape: 'long',  body: '#7ed4e8', fin: '#e85d8a', belly: '#ffffff', pattern: 'band',    rarity: 1, minKg: 0.1, maxKg: 0.6, coins: 12,  spots: [1, 3, 5],    tides: [0, 1, 2],    fight: 0.25, rings: 3 },
  { name: 'Gilded Carp',    shape: 'koi',   body: '#e8b93a', fin: '#c4921e', belly: '#fff0c0', pattern: 'patches', rarity: 4, minKg: 1.4, maxKg: 5.4, coins: 150, spots: [0],          tides: [0, 2],       fight: 0.75, rings: 2 },
  { name: 'Storm Mackerel', shape: 'sail',  body: '#4a7a9a', fin: '#2e546e', belly: '#d8ecf6', pattern: 'stripes', rarity: 3, minKg: 1.0, maxKg: 4.4, coins: 88,  spots: [5, 1],       tides: [0, 2, 3],    fight: 0.9,  rings: 1 },
  { name: 'Amber Flounder', shape: 'flat',  body: '#c49a5a', fin: '#9a743e', belly: '#f4e6c8', pattern: 'spots',   rarity: 2, minKg: 0.6, maxKg: 2.6, coins: 46,  spots: [3, 4],       tides: [1, 2],       fight: 0.5,  rings: 2 },
  { name: 'Starlight Eel',  shape: 'eel',   body: '#2a3a6e', fin: '#7ed4e8', belly: '#8ab4e0', pattern: 'glow',    rarity: 4, minKg: 0.8, maxKg: 3.4, coins: 160, spots: [5, 3],       tides: [3],          fight: 0.8,  rings: 4, night: true },
  { name: 'Ruby Snapper',   shape: 'round', body: '#d63a4a', fin: '#a82434', belly: '#ffd4d8', pattern: 'plain',   rarity: 3, minKg: 0.7, maxKg: 3.0, coins: 82,  spots: [1, 3],       tides: [1, 2],       fight: 0.66, rings: 2 },
  { name: 'Moss Turtlefish',shape: 'round', body: '#6e8a4a', fin: '#4e6634', belly: '#e0ecc4', pattern: 'spots',   rarity: 3, minKg: 1.1, maxKg: 4.6, coins: 78,  spots: [2, 4],       tides: [0, 1],       fight: 0.58, rings: 1 },
  { name: 'Aurora Salmon',  shape: 'long',  body: '#e87a9a', fin: '#3ec6b8', belly: '#ffe4ee', pattern: 'band',    rarity: 4, minKg: 1.2, maxKg: 5.2, coins: 170, spots: [0, 5],       tides: [0, 3],       fight: 0.88, rings: 3 },
  { name: 'Tideledger Leviathan', shape: 'sail', body: '#1e4a6e', fin: '#f2c14e', belly: '#a8d4ea', pattern: 'glow', rarity: 5, minKg: 4.0, maxKg: 11.0, coins: 420, spots: [5], tides: [2, 3], fight: 1.0, rings: 4, night: true },
];

export const RARITY_LABEL = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_COLOR = ['', '#b8c8d4', '#7ed491', '#5ab4e8', '#c49af2', '#f2c14e'];

// Pick a species that lives at this spot and feeds at this tide. Night species
// only surface with a lantern (or faintly without one). Luck (lure/bait) tilts
// the weights toward higher rarities.
export function pickSpeciesForCast(rng, spotIndex, tideIndex, hasLantern, luck) {
  const pool = SPECIES.map((sp, i) => ({ sp, i })).filter(({ sp }) =>
    sp.spots.includes(spotIndex) && sp.tides.includes(tideIndex));
  const fallback = SPECIES.map((sp, i) => ({ sp, i })).filter(({ sp }) => sp.spots.includes(spotIndex));
  const choices = pool.length ? pool : fallback;
  let total = 0;
  const weights = choices.map(({ sp }) => {
    let w = Math.pow(0.42, sp.rarity - 1) * (1 + luck * (sp.rarity - 1) * 0.55);
    if (sp.night && !hasLantern) w *= 0.12;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let k = 0; k < choices.length; k++) {
    roll -= weights[k];
    if (roll <= 0) return choices[k].i;
  }
  return choices[choices.length - 1].i;
}

export function rollWeightKg(rng, species) {
  const t = Math.pow(rng(), 1.6); // most fish modest, a few lunkers
  return Math.round((species.minKg + t * (species.maxKg - species.minKg)) * 10) / 10;
}

export function valueOfCatch(species, kg, perfectBonus) {
  const sizeShare = (kg - species.minKg) / Math.max(0.1, species.maxKg - species.minKg);
  const base = species.coins * (0.55 + sizeShare * 0.9);
  return Math.max(3, Math.round(base * (perfectBonus ? 1.35 : 1)));
}
