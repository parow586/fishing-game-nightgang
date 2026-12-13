// Seeded randomness for Dawncatch Ledger: one stream per day, so a day can
// be replayed from its seed and screenshot scenes stay identical every load.

export function makeStream(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function between(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

export function intBetween(rng, lo, hi) {
  return Math.floor(between(rng, lo, hi + 1));
}

export function chance(rng, p) {
  return rng() < p;
}

// Weighted pick from [{ item, weight }] rows; rows with weight <= 0 never win.
export function pickWeighted(rng, rows) {
  let total = 0;
  for (const row of rows) if (row.weight > 0) total += row.weight;
  if (total <= 0) return rows[0] ? rows[0].item : null;
  let roll = rng() * total;
  for (const row of rows) {
    if (row.weight <= 0) continue;
    roll -= row.weight;
    if (roll <= 0) return row.item;
  }
  return rows[rows.length - 1].item;
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
