// Staged screenshot scenes for Dawncatch Ledger (?shot=cover|shop|catch|dusk).
// Each scene is a real game state rendered by the same code a player sees:
// the cover shows the fight, the fish on the line and the ledger together.

import { FISH } from './species.js';
import { waterY } from './engine.js';

function species(id) {
  return FISH.find((f) => f.id === id);
}

function entry(id, kg, value, stars, at, perfect = false) {
  return { name: species(id).name, kg, value, stars, spot: '', at, species: species(id), perfect };
}

function fillLedger(game, entries, coins) {
  game.log = entries;
  game.caughtCount = entries.length;
  game.dayWorth = entries.reduce((sum, e) => sum + e.value, 0);
  game.coins = coins;
  game.bestKg = Math.max(...entries.map((e) => e.kg));
}

const MORNING_LOG = [
  entry('trout', 1.84, 63, 3, '07:12', true),
  entry('carp', 2.61, 44, 2, '06:58'),
  entry('sunperch', 0.72, 19, 2, '06:44'),
  entry('darter', 0.55, 21, 2, '06:31'),
  entry('minnow', 0.24, 8, 1, '06:18'),
];

export function stageShot(game, name) {
  game.phase = 'idle';
  game.day = 1;
  if (name === 'cover') {
    game.minutes = 7 * 60 + 24;
    game.spotIndex = 0;
    game.gear = { rod: 1, line: 1, bait: 1, charm: 0 };
    fillLedger(game, MORNING_LOG, 214);
    game.cast = { fromX: 308, fromY: 332, landX: 700, landY: waterY(700), zone: 'mid', onRing: true, power: 62 };
    game.bobber = { x: 700, y: waterY(700), dip: 10 };
    game.fight = {
      caught: { species: species('koi'), kg: 2.3, sizeFrac: 0.65 },
      perfect: true, distance: 34, tension: 63, strain: 0,
      stamina: 17, mood: 'telegraph', moodT: 0.4, runDir: 1, leap: 0.72, reelTick: 0,
    };
    game.phase = 'fight';
    game.floaters.push({ x: 700, y: waterY(700) - 150, text: 'PERFECT HOOK!', color: '#ffe066', born: game.time });
    for (let i = 0; i < 26; i++) {
      game.particles.push({
        x: 560 + (i * 37) % 150, y: waterY(620) + 6,
        vx: -70 + (i * 53) % 150, vy: -160 - (i * 29) % 110,
        life: 9, born: game.time - 0.32, r: 2 + (i % 3),
      });
    }
    game.ripples.push({ x: 620, y: waterY(620) + 12, born: game.time - 0.5, max: 96 });
    game.toast = { text: 'A Lantern Koi! Lean against the run!', until: game.time + 999 };
  } else if (name === 'shop') {
    game.minutes = 16 * 60 + 40;
    game.spotIndex = 1;
    game.gear = { rod: 1, line: 0, bait: 1, charm: 0 };
    fillLedger(game, [
      entry('pike', 3.4, 148, 3, '16:22', true),
      entry('trout', 1.5, 82, 2, '15:47'),
      entry('carp', 3.1, 88, 3, '14:58'),
      ...MORNING_LOG.slice(2),
    ], 386);
    game.shopOpen = true;
    game.aimX = 690;
  } else if (name === 'catch') {
    game.minutes = 17 * 60 + 52;
    game.spotIndex = 2;
    game.gear = { rod: 2, line: 1, bait: 2, charm: 1 };
    const card = entry('sturgeon', 11.8, 486, 3, '17:52', true);
    fillLedger(game, [card, entry('catfish', 5.2, 118, 3, '17:05'), entry('eel', 1.4, 74, 2, '16:31'), ...MORNING_LOG.slice(0, 3)], 742);
    game.card = card;
    game.phase = 'caught';
    game.toast = { text: 'The buoy bell rang for that one.', until: game.time + 999 };
  } else if (name === 'dusk') {
    game.minutes = 17 * 60 + 38;
    game.spotIndex = 2;
    game.gear = { rod: 1, line: 1, bait: 2, charm: 1 };
    fillLedger(game, [
      entry('catfish', 4.6, 164, 2, '17:02'),
      entry('eel', 1.1, 96, 2, '16:24'),
      ...MORNING_LOG.slice(0, 4),
    ], 458);
    game.cast = { fromX: 308, fromY: 332, landX: 776, landY: waterY(776), zone: 'deep', onRing: true, power: 82 };
    game.bobber = { x: 776, y: waterY(776), dip: 17 };
    game.pending = { species: species('sturgeon'), kg: 9.4, sizeFrac: 0.43 };
    game.shadowX = 736;
    game.phase = 'bite';
    game.hint = 'NOW! SPACE or click to hook!';
  }
  return game;
}
