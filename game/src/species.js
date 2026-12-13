// The fish catalogue and the three fishing spots of Glasswater Bay.
// Every species carries its own silhouette numbers, colours, weight range,
// fight strength and coin value, so the log and the water agree on the fish.

import { between, pickWeighted } from './rng.js';

export const SPOTS = [
  {
    id: 'shallows', name: 'Willow Shallows', key: '1',
    blurb: 'Warm shallows under the willow. Small fish, quick bites.',
    sky: ['#ffd9a0', '#ffb27d', '#7fb6c9'], water: ['#3f8ea6', '#1d5d78'],
    hill: '#5d7f6a', accent: '#f7c873',
  },
  {
    id: 'reed', name: 'Reed Bend', key: '2',
    blurb: 'Reeds hide darters and pike. Cast close to the stems.',
    sky: ['#cfe8b8', '#9fd0a8', '#5f9ea8'], water: ['#2f7d74', '#144c50'],
    hill: '#3f6b4a', accent: '#b8e29a',
  },
  {
    id: 'deep', name: 'Bell Deep', key: '3',
    blurb: 'Cold deep water by the buoy. Slow bites, heavy fish.',
    sky: ['#a8b8e8', '#7d8fd0', '#4a6a9e'], water: ['#2a5d8f', '#122f57'],
    hill: '#3a4a6e', accent: '#9ab8f0',
  },
];

// shape: body length/height ratio, tail fork, fin size — fishart.js reads these.
export const FISH = [
  { id: 'minnow', name: 'Pebble Minnow', spots: ['shallows'], zone: 'shallow', rarity: 30,
    kg: [0.08, 0.3], coins: 6, strength: 0.35, body: '#c8d4d8', belly: '#eef4f2', mark: '#7d929c',
    pattern: 'plain', len: 0.55, tall: 0.34, note: 'Silver as a skipped stone.' },
  { id: 'sunperch', name: 'Sunperch', spots: ['shallows', 'reed'], zone: 'shallow', rarity: 24,
    kg: [0.25, 0.9], coins: 14, strength: 0.55, body: '#f29a3c', belly: '#ffd98a', mark: '#c75b2a',
    pattern: 'bands', len: 0.72, tall: 0.62, note: 'Wears the sunrise in stripes.' },
  { id: 'darter', name: 'Reed Darter', spots: ['reed'], zone: 'shallow', rarity: 20,
    kg: [0.2, 0.7], coins: 16, strength: 0.7, body: '#5fae5a', belly: '#d8edb0', mark: '#2e6b3a',
    pattern: 'stripe', len: 0.95, tall: 0.3, note: 'Gone before the ripple closes.' },
  { id: 'carp', name: 'Copper Carp', spots: ['shallows', 'reed', 'deep'], zone: 'mid', rarity: 18,
    kg: [0.9, 3.4], coins: 30, strength: 1.0, body: '#c97e3f', belly: '#f0c890', mark: '#8a4f22',
    pattern: 'scales', len: 1.05, tall: 0.5, note: 'Old coins, still swimming.' },
  { id: 'trout', name: 'Moon Trout', spots: ['reed', 'deep'], zone: 'mid', rarity: 13,
    kg: [0.6, 2.2], coins: 42, strength: 1.15, body: '#8fb6d8', belly: '#e8f2fa', mark: '#3c5a8a',
    pattern: 'spots', len: 1.0, tall: 0.42, note: 'Spotted like a clear night.' },
  { id: 'pike', name: 'Velvet Pike', spots: ['reed', 'deep'], zone: 'mid', rarity: 9,
    kg: [1.2, 4.2], coins: 58, strength: 1.45, body: '#4a7d5a', belly: '#cfe0b8', mark: '#6a4a8a',
    pattern: 'spots', len: 1.35, tall: 0.34, note: 'A green knife with patience.' },
  { id: 'eel', name: 'Glass Eel', spots: ['deep'], zone: 'deep', rarity: 10,
    kg: [0.5, 1.8], coins: 52, strength: 1.25, body: '#7fd8d0', belly: '#e0fbf6', mark: '#2a8a8f',
    pattern: 'plain', len: 1.6, tall: 0.2, note: 'You see the water through it.' },
  { id: 'catfish', name: 'Bramble Catfish', spots: ['deep', 'reed'], zone: 'deep', rarity: 8,
    kg: [2.0, 6.5], coins: 74, strength: 1.8, body: '#4a4258', belly: '#9a8fae', mark: '#2c2638',
    pattern: 'plain', len: 1.2, tall: 0.46, whiskers: true, note: 'Whiskers first, opinions after.' },
  { id: 'koi', name: 'Lantern Koi', spots: ['shallows', 'reed', 'deep'], zone: 'mid', rarity: 3.2,
    kg: [1.0, 3.0], coins: 150, strength: 1.35, body: '#fdf6ec', belly: '#ffffff', mark: '#d8402e',
    pattern: 'patches', len: 1.05, tall: 0.46, glow: true, note: 'It carries its own small lamp.' },
  { id: 'sturgeon', name: 'Old Bell Sturgeon', spots: ['deep'], zone: 'deep', rarity: 1.6,
    kg: [6.0, 14.0], coins: 320, strength: 2.6, body: '#7a7f8a', belly: '#d8d2c0', mark: '#c9a227',
    pattern: 'plates', len: 1.55, tall: 0.4, note: 'The buoy bell rings when it passes.' },
  { id: 'boot', name: 'Tin Boot', spots: ['shallows', 'reed'], zone: 'shallow', rarity: 2.4,
    kg: [0.4, 0.4], coins: 2, strength: 0.15, body: '#8a6a4a', belly: '#6e5238', mark: '#54402c',
    pattern: 'boot', len: 0.7, tall: 0.6, junk: true, note: 'Left foot. Again.' },
];

// Time bands: dawn and dusk bite best; noon is slow and shallow.
export function timeBand(minutes) {
  if (minutes < 9 * 60) return 'dawn';
  if (minutes < 15 * 60) return 'day';
  if (minutes < 17 * 60 + 30) return 'afternoon';
  return 'dusk';
}

export const BAND_BITE = { dawn: 0.72, day: 1.25, afternoon: 1.0, dusk: 0.62 };

// Roll what took the bait. Zone is where the cast landed (shallow/mid/deep);
// baitTier lifts rare fish; a cast that lands on the aim ring lifts them too.
export function rollCatch(rng, spotId, zone, band, baitTier, onRing) {
  const rows = [];
  for (const fish of FISH) {
    if (!fish.spots.includes(spotId)) continue;
    let weight = fish.rarity;
    if (fish.zone === zone) weight *= 2.6;
    else if ((fish.zone === 'mid' && zone !== 'mid') || (zone === 'mid')) weight *= 0.75;
    else weight *= 0.22;
    if (fish.rarity < 6) weight *= 1 + baitTier * 0.9 + (onRing ? 0.8 : 0);
    if ((band === 'dawn' || band === 'dusk') && fish.rarity < 14) weight *= 1.7;
    if (band === 'day' && fish.zone === 'deep') weight *= 0.45;
    rows.push({ item: fish, weight });
  }
  const species = pickWeighted(rng, rows);
  const t = Math.pow(rng(), 1.6); // most fish run small; the big ones are news
  const kg = species.kg[0] + (species.kg[1] - species.kg[0]) * t;
  const sizeFrac = (kg - species.kg[0]) / Math.max(0.01, species.kg[1] - species.kg[0]);
  return { species, kg, sizeFrac };
}

// Coin value of a landed fish: base, size bonus, perfect-hook bonus, charm.
export function catchValue(caught, perfect, charmTier) {
  const sizeBonus = 0.7 + caught.sizeFrac * 0.9;
  const hookBonus = perfect ? 1.25 : 1;
  const charmBonus = 1 + charmTier * 0.1;
  return Math.max(1, Math.round(caught.species.coins * sizeBonus * hookBonus * charmBonus));
}

export function starRating(sizeFrac, perfect) {
  const score = sizeFrac * 2 + (perfect ? 1 : 0);
  if (score >= 2.4) return 3;
  if (score >= 1.3) return 2;
  return 1;
}

export function formatKg(kg) {
  return kg < 1 ? `${Math.round(kg * 1000)} g` : `${kg.toFixed(2)} kg`;
}

export function waitSeconds(rng, band, baitTier, onRing) {
  const base = between(rng, 2.6, 6.4) * BAND_BITE[band];
  return Math.max(1.4, base * (1 - baitTier * 0.16) * (onRing ? 0.72 : 1));
}
