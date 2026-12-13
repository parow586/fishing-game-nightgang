// The tackle shop: four gear tracks, two upgrades each. Gear changes the
// cast, the fight and the value of the day — it is never just a bigger number.

export const GEAR_TRACKS = [
  {
    id: 'rod', name: 'Rod', icon: 'rod',
    tiers: [
      { name: 'Twig Rod', price: 0, blurb: 'Bends like it means it.' },
      { name: 'Hazel Rod', price: 120, blurb: 'Reels faster, casts farther.' },
      { name: 'Carbon Wand', price: 340, blurb: 'A whisper that lifts sturgeon.' },
    ],
  },
  {
    id: 'line', name: 'Line', icon: 'line',
    tiers: [
      { name: 'Twine', price: 0, blurb: 'Honest string. Snaps honestly.' },
      { name: 'Braided Line', price: 90, blurb: 'Holds through a long surge.' },
      { name: 'Silksteel Line', price: 260, blurb: 'Nearly unbreakable, nearly.' },
    ],
  },
  {
    id: 'bait', name: 'Bait', icon: 'bait',
    tiers: [
      { name: 'Garden Worms', price: 0, blurb: 'The classics still work.' },
      { name: 'Glow Grubs', price: 80, blurb: 'Bites come sooner, rarer fish look.' },
      { name: 'Star Anise Paste', price: 220, blurb: 'Koi follow this scent home.' },
    ],
  },
  {
    id: 'charm', name: 'Charm', icon: 'charm',
    tiers: [
      { name: 'No Charm', price: 0, blurb: 'Luck, unassisted.' },
      { name: 'Brass Bell Charm', price: 150, blurb: 'Wider perfect-hook window, +10% value.' },
      { name: 'Moonstone Charm', price: 380, blurb: 'The widest window, +20% value.' },
    ],
  },
];

export function freshGear() {
  return { rod: 0, line: 0, bait: 0, charm: 0 };
}

// Every number the engine needs, derived from owned tiers in one place.
export function gearStats(gear) {
  return {
    castReach: 0.82 + gear.rod * 0.09,          // fraction of the water a full cast covers
    reelRate: 7.5 + gear.rod * 2.6,             // metres per second while reeling calm
    tensionRise: 46 - gear.rod * 7,             // tension per second while reeling a run
    strainLimit: 1.1 + gear.line * 0.85,        // seconds in the red before the snap
    lineLength: 78 + gear.rod * 14,             // metres before the fish is simply gone
    baitTier: gear.bait,
    charmTier: gear.charm,
    perfectWindow: 0.34 + gear.charm * 0.14,    // seconds of perfect hook after the bite
    biteWindow: 0.95 + gear.charm * 0.18,       // seconds to hook at all
  };
}

export function nextUpgrade(gear, trackId) {
  const track = GEAR_TRACKS.find((t) => t.id === trackId);
  const tier = gear[trackId];
  if (!track || tier >= track.tiers.length - 1) return null;
  return { track, tier: tier + 1, ...track.tiers[tier + 1] };
}

export function gearName(gear, trackId) {
  const track = GEAR_TRACKS.find((t) => t.id === trackId);
  return track.tiers[gear[trackId]].name;
}
