// The tackle shop: 12 upgrades, each with a real mechanical effect, plus the
// day-ledger economy (sell the day's catch, chase the daily target).
export const UPGRADES = [
  { id: 'rod-bamboo',    name: 'Bamboo Rod',      price: 60,  icon: '🎣', desc: 'Cast +18% farther',            effect: { castRange: 1.18 } },
  { id: 'rod-carbon',    name: 'Carbon Rod',      price: 180, icon: '🪄', desc: 'Cast +40%, steadier aim',      effect: { castRange: 1.4 } },
  { id: 'line-silk',     name: 'Silk Line',       price: 70,  icon: '🧵', desc: 'Green tension band +25%',      effect: { band: 1.25 } },
  { id: 'line-steel',    name: 'Steel Leader',    price: 200, icon: '⛓', desc: 'Green band +55%, snap −50%',  effect: { band: 1.55, snap: 0.5 } },
  { id: 'lure-brass',    name: 'Brass Spoon Lure',price: 80,  icon: '🥄', desc: 'Bites 30% faster',             effect: { biteSpeed: 1.3 } },
  { id: 'lure-prism',    name: 'Prism Lure',      price: 220, icon: '💎', desc: 'Rarer species drawn in',       effect: { luck: 0.5 } },
  { id: 'bait-glow',     name: 'Glow Bait',       price: 90,  icon: '✨', desc: 'Night species approach',       effect: { lantern: true, luck: 0.15 } },
  { id: 'lantern',       name: 'Pier Lantern',    price: 120, icon: '🏮', desc: 'Lights night water, rare fish',effect: { lantern: true, luck: 0.25 } },
  { id: 'reel-smooth',   name: 'Smooth Reel',     price: 110, icon: '⚙', desc: 'Reel 25% faster, less strain', effect: { reelSpeed: 1.25, strain: 0.8 } },
  { id: 'gloves',        name: 'Grip Gloves',     price: 65,  icon: '🧤', desc: 'Perfect-tension bonus +15%',  effect: { perfect: 1.15 } },
  { id: 'ledger-bound',  name: 'Bound Ledger',    price: 75,  icon: '📒', desc: 'Sell price +10%',              effect: { sellBonus: 1.1 } },
  { id: 'scale-brass',   name: 'Brass Scale',     price: 95,  icon: '⚖', desc: 'Heavy fish worth +20%',        effect: { heavyBonus: 1.2 } },
];

export function gearStats(state) {
  const g = {
    castRange: 1, band: 1, snap: 1, biteSpeed: 1, luck: 0,
    lantern: false, reelSpeed: 1, strain: 1, perfect: 1,
    sellBonus: 1, heavyBonus: 1,
  };
  for (const up of UPGRADES) {
    if (!state.owned.has(up.id)) continue;
    for (const [k, v] of Object.entries(up.effect)) {
      if (typeof v === 'boolean') g[k] = v;
      else if (k === 'luck') g[k] += v;
      else g[k] *= v;
    }
  }
  return g;
}

export function unsoldEntries(state) {
  return state.ledger.filter((e) => !e.sold);
}

export function sellDayLedger(state) {
  const gear = gearStats(state);
  let gained = 0;
  for (const entry of state.ledger) {
    if (entry.sold) continue;
    gained += Math.round(entry.coins * gear.sellBonus);
    entry.sold = true;
  }
  state.coins += gained;
  state.dayWorth = 0;
  return gained;
}

export function buyUpgrade(state, index) {
  const up = UPGRADES[index];
  if (!up || state.owned.has(up.id)) return { ok: false, why: 'owned' };
  if (state.coins < up.price) return { ok: false, why: 'coins' };
  state.coins -= up.price;
  state.owned.add(up.id);
  return { ok: true, upgrade: up };
}
