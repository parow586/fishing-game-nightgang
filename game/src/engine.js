// The day engine of Dawncatch Ledger: aim, charge, cast, wait for the bite,
// hook on time, then read the fish through the fight. Rendering lives in
// art.js and hud.js; this file owns state and rules only.

import { makeStream, between, chance, clamp } from './rng.js';
import { SPOTS, timeBand, rollCatch, catchValue, starRating, waitSeconds } from './species.js';
import { freshGear, gearStats, nextUpgrade } from './tackle.js';

export const VIEW = { w: 1280, h: 720, horizon: 298, pierDeck: 472, ledgerX: 972 };
export const AIM_MIN = 350;
export const AIM_MAX = 938;
export const DAY_START = 6 * 60;
export const DAY_END = 18 * 60;

export function createGame(seed = 20261213) {
  const game = {
    seed,
    rng: makeStream(seed),
    phase: 'title',
    t: 0,
    time: 0,
    day: 1,
    minutes: DAY_START,
    spotIndex: 0,
    coins: 50,
    gear: freshGear(),
    aimX: 640,
    power: 0,
    powerDir: 1,
    cast: null,       // { fromX, fromY, landX, landY, zone, onRing }
    bobber: null,     // { x, y, dip }
    pending: null,    // the fish that took the bait, before it is landed
    fight: null,      // tension duel state
    log: [],
    caughtCount: 0,
    dayWorth: 0,
    bestKg: 0,
    perfectHooks: 0,
    shopOpen: false,
    toast: null,
    card: null,       // last landed catch, for the catch card
    particles: [],
    ripples: [],
    floaters: [],
    muted: false,
    dayResult: null,
    hint: '',
  };
  return game;
}

export function dayTarget(day) {
  return 640 + day * 110;
}

export function spotOf(game) {
  return SPOTS[game.spotIndex];
}

export function clockText(minutes) {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Where a cast lands on screen: farther casts sit higher on the water.
export function waterY(x) {
  const frac = clamp((x - 320) / 620, 0, 1);
  return 578 - frac * 168;
}

export function zoneFor(spotId, landX) {
  let zone = landX < 545 ? 'shallow' : landX < 755 ? 'mid' : 'deep';
  if (spotId === 'deep' && zone === 'shallow') zone = 'mid';
  if (spotId === 'deep' && zone === 'mid') zone = 'deep';
  if (spotId === 'shallows' && zone === 'deep') zone = 'mid';
  return zone;
}

export function startDay(game) {
  game.minutes = DAY_START;
  game.log = [];
  game.caughtCount = 0;
  game.dayWorth = 0;
  game.bestKg = 0;
  game.perfectHooks = 0;
  game.card = null;
  game.cast = null;
  game.bobber = null;
  game.pending = null;
  game.fight = null;
  game.shopOpen = false;
  game.dayResult = null;
  game.phase = 'idle';
  setToast(game, `Day ${game.day} — earn ${dayTarget(game.day)} coins by 18:00`, 3.2);
}

function setToast(game, text, seconds = 2.2) {
  game.toast = { text, until: game.time + seconds };
}

function addFloater(game, x, y, text, color = '#ffe9a8') {
  game.floaters.push({ x, y, text, color, born: game.time });
}

export function splashAt(game, x, y, count = 16, spread = 90) {
  for (let i = 0; i < count; i++) {
    game.particles.push({
      x, y,
      vx: between(game.rng, -spread, spread),
      vy: between(game.rng, -190, -40),
      life: between(game.rng, 0.35, 0.8),
      born: game.time,
      r: between(game.rng, 1.6, 3.6),
    });
  }
  game.ripples.push({ x, y, born: game.time, max: between(game.rng, 46, 84) });
}

function endPhaseToIdle(game) {
  game.cast = null;
  game.bobber = null;
  game.pending = null;
  game.fight = null;
  if (game.minutes >= DAY_END) finishDay(game);
  else game.phase = 'idle';
}

function finishDay(game) {
  const target = dayTarget(game.day);
  game.dayResult = {
    day: game.day,
    worth: game.dayWorth,
    target,
    caught: game.caughtCount,
    bestKg: game.bestKg,
    won: game.dayWorth >= target,
  };
  game.phase = 'dayEnd';
}

function beginCast(game, sfx) {
  const stats = gearStats(game.gear);
  const landX = 320 + (game.power / 100) * 620 * stats.castReach;
  const onRing = Math.abs(landX - game.aimX) < 48;
  game.cast = {
    fromX: 308, fromY: 332,
    landX, landY: waterY(landX),
    zone: zoneFor(spotOf(game).id, landX),
    onRing,
    power: game.power,
  };
  game.minutes += 32;
  game.phase = 'castFly';
  game.t = 0;
  if (sfx) sfx.castWhoosh();
}

function landCast(game, sfx) {
  const stats = gearStats(game.gear);
  const band = timeBand(game.minutes);
  game.bobber = { x: game.cast.landX, y: game.cast.landY, dip: 0 };
  game.pending = rollCatch(game.rng, spotOf(game).id, game.cast.zone, band, stats.baitTier, game.cast.onRing);
  game.waitLeft = waitSeconds(game.rng, band, stats.baitTier, game.cast.onRing);
  game.nibblesLeft = 1 + Math.floor(game.rng() * 3);
  game.nextNibble = game.waitLeft * between(game.rng, 0.3, 0.55);
  game.nibbleAt = -10;
  game.shadowX = game.bobber.x + between(game.rng, 130, 210);
  game.phase = 'waiting';
  game.t = 0;
  splashAt(game, game.bobber.x, game.bobber.y, 18, 80);
  if (game.cast.onRing) addFloater(game, game.bobber.x, game.bobber.y - 44, 'On the ring!', '#b8f0c8');
  if (sfx) sfx.splash(false);
}

function beginBite(game, sfx) {
  game.phase = 'bite';
  game.t = 0;
  if (sfx) sfx.bite();
}

function hookFish(game, sfx) {
  const stats = gearStats(game.gear);
  const perfect = game.t <= stats.perfectWindow;
  const caught = game.pending;
  const strength = caught.species.strength * (0.75 + caught.sizeFrac * 0.7);
  game.fight = {
    caught,
    perfect,
    distance: 16 + game.cast.power * 0.52,
    tension: perfect ? 18 : 34,
    strain: 0,
    stamina: 30 * strength,
    mood: 'calm',
    moodT: between(game.rng, 1.5, 2.6),
    runDir: 1,
    leap: 0,
    reelTick: 0,
  };
  game.phase = 'fight';
  game.t = 0;
  splashAt(game, game.bobber.x, game.bobber.y, perfect ? 30 : 20, 120);
  addFloater(game, game.bobber.x, game.bobber.y - 58, perfect ? 'PERFECT HOOK!' : 'Hooked!', perfect ? '#ffe066' : '#ffffff');
  if (sfx) { if (perfect) sfx.hookPerfect(); else sfx.splash(true); }
}

function landFish(game, sfx) {
  const fight = game.fight;
  const caught = fight.caught;
  const stats = gearStats(game.gear);
  const value = catchValue(caught, fight.perfect, stats.charmTier);
  const stars = starRating(caught.sizeFrac, fight.perfect);
  const entry = {
    name: caught.species.name,
    kg: caught.kg,
    value,
    stars,
    spot: spotOf(game).name,
    at: clockText(game.minutes),
    species: caught.species,
    perfect: fight.perfect,
  };
  game.log.unshift(entry);
  game.caughtCount += 1;
  game.dayWorth += value;
  game.coins += value;
  game.bestKg = Math.max(game.bestKg, caught.kg);
  if (fight.perfect) game.perfectHooks += 1;
  game.card = entry;
  game.minutes += 6;
  game.phase = 'caught';
  game.t = 0;
  splashAt(game, 330, VIEW.pierDeck - 26, 34, 130);
  if (sfx) sfx.landed(caught.species.rarity < 6);
}

function loseFish(game, sfx, reason) {
  game.minutes += 6;
  if (reason === 'snap') {
    setToast(game, 'The line snapped! Ease off in the red.', 2.6);
    if (sfx) sfx.snap();
  } else if (reason === 'gone') {
    setToast(game, 'It ran the whole line out and was gone.', 2.6);
    if (sfx) sfx.escape();
  } else if (reason === 'missed') {
    setToast(game, chance(game.rng, 0.5) ? 'Too slow — it took the bait with it.' : 'Too slow — the bobber settles again.', 2.4);
    if (sfx) sfx.escape();
  } else if (reason === 'scared') {
    setToast(game, 'You struck at a nibble and scared it off.', 2.4);
    if (sfx) sfx.splash(false);
  }
  endPhaseToIdle(game);
}

export function buyUpgrade(game, trackId, sfx) {
  const next = nextUpgrade(game.gear, trackId);
  if (!next) { if (sfx) sfx.denied(); return false; }
  if (game.coins < next.price) {
    setToast(game, `Need ${next.price} coins for the ${next.name}.`, 2);
    if (sfx) sfx.denied();
    return false;
  }
  game.coins -= next.price;
  game.gear[trackId] = next.tier;
  setToast(game, `${next.name} bought. ${next.blurb}`, 2.6);
  if (sfx) sfx.buy();
  return true;
}

function switchSpot(game, index, sfx) {
  if (index === game.spotIndex || game.phase !== 'idle') return;
  game.spotIndex = index;
  game.minutes += 20;
  setToast(game, `${spotOf(game).name} — ${spotOf(game).blurb}`, 2.8);
  if (sfx) sfx.splash(false);
  if (game.minutes >= DAY_END) finishDay(game);
}

function updateFight(game, input, dt, sfx) {
  const fight = game.fight;
  const stats = gearStats(game.gear);
  const strength = fight.caught.species.strength * (0.75 + fight.caught.sizeFrac * 0.7);
  const tired = fight.stamina <= 0;

  fight.moodT -= dt;
  if (fight.moodT <= 0) {
    if (fight.mood === 'calm' && !tired) {
      fight.mood = 'telegraph';
      fight.moodT = 0.55;
      fight.runDir = chance(game.rng, 0.5) ? -1 : 1;
    } else if (fight.mood === 'telegraph') {
      fight.mood = 'run';
      fight.moodT = between(game.rng, 0.9, 1.6) * Math.min(1.6, strength);
      fight.leap = 1;
      const fx = fightFishX(game);
      splashAt(game, fx, waterY(fx), 22, 110);
      if (sfx) sfx.splash(true);
    } else {
      fight.mood = 'calm';
      fight.moodT = between(game.rng, 1.4, 2.7) / Math.min(1.8, strength);
    }
  }
  fight.leap = Math.max(0, fight.leap - dt * 1.7);

  const reeling = input.actionHeld();
  const lean = (input.isHeld('arrowleft', 'a') ? -1 : 0) + (input.isHeld('arrowright', 'd') ? 1 : 0);
  const leanFactor = fight.mood === 'run'
    ? (lean === -fight.runDir ? 0.42 : lean === fight.runDir ? 1.55 : 1)
    : 1;

  if (reeling) {
    const rate = stats.reelRate * (tired ? 1.55 : fight.mood === 'run' ? 0.32 : 1);
    fight.distance -= rate * dt;
    fight.tension += stats.tensionRise * (fight.mood === 'run' ? 1.3 : 0.52) * leanFactor * dt;
    if (!tired) fight.stamina -= (fight.mood === 'calm' ? 10.5 : 4.5) * dt;
    fight.reelTick -= dt;
    if (fight.reelTick <= 0) { fight.reelTick = 0.09; if (sfx) sfx.reelClick(); }
  } else {
    fight.tension -= 42 * dt;
    if (fight.mood === 'run') {
      fight.distance += strength * 7.4 * dt;
      fight.tension += 11 * leanFactor * dt;
    } else if (!tired) {
      fight.distance += 1.1 * dt;
      fight.stamina = Math.min(30 * strength, fight.stamina + 1.6 * dt);
    }
  }
  fight.tension = clamp(fight.tension, 0, 108);
  if (fight.tension > 82) {
    fight.strain += dt;
    if (sfx && Math.random() < dt * 3) sfx.strain();
  } else {
    fight.strain = Math.max(0, fight.strain - dt * 1.6);
  }

  if (fight.strain >= stats.strainLimit) return loseFish(game, sfx, 'snap');
  if (fight.distance >= stats.lineLength) return loseFish(game, sfx, 'gone');
  if (fight.distance <= 2) return landFish(game, sfx);
}

export function fightFishX(game) {
  const stats = gearStats(game.gear);
  const frac = clamp(game.fight.distance / stats.lineLength, 0, 1);
  return 330 + frac * 610;
}

const HINTS = {
  title: 'Press ENTER or click to start the day',
  idle: 'Move mouse / A,D to aim · hold SPACE to charge · 1/2/3 spot · B shop',
  charging: 'Release to cast — land on the ring for rarer fish',
  castFly: '',
  waiting: 'Wait for the plunge… striking at a nibble scares it · SPACE reels in empty',
  bite: 'NOW! SPACE or click to hook!',
  fight: 'Hold SPACE to reel · release in the red · lean ←/→ against the run',
  caught: 'SPACE to keep fishing · B for the shop',
  dayEnd: 'ENTER for the next day',
};

export function updateGame(game, input, dt, sfx) {
  game.time += dt;
  game.t += dt;
  game.hint = HINTS[game.phase] || '';
  game.particles = game.particles.filter((p) => game.time - p.born < p.life);
  game.ripples = game.ripples.filter((r) => game.time - r.born < 1.6);
  game.floaters = game.floaters.filter((f) => game.time - f.born < 1.7);
  if (game.toast && game.time > game.toast.until) game.toast = null;

  if (input.wasPressed('m') && sfx) game.muted = sfx.toggleMute();
  if (input.wasPressed('b', 'tab', 'l') && ['idle', 'caught'].includes(game.phase)) {
    game.shopOpen = !game.shopOpen;
    if (sfx) sfx.coin();
  }
  if (input.wasPressed('escape')) game.shopOpen = false;
  if (game.shopOpen) return;

  switch (game.phase) {
    case 'title':
      if (input.wasPressed('enter') || input.actionPressed()) {
        startDay(game);
        if (sfx) sfx.dayBell();
      }
      break;

    case 'idle': {
      if (input.mouse.x > 0 && input.mouse.x < VIEW.ledgerX) game.aimX = clamp(input.mouse.x, AIM_MIN, AIM_MAX);
      if (input.isHeld('arrowleft', 'a')) game.aimX = clamp(game.aimX - 430 * dt, AIM_MIN, AIM_MAX);
      if (input.isHeld('arrowright', 'd')) game.aimX = clamp(game.aimX + 430 * dt, AIM_MIN, AIM_MAX);
      if (input.wasPressed('1')) switchSpot(game, 0, sfx);
      if (input.wasPressed('2')) switchSpot(game, 1, sfx);
      if (input.wasPressed('3')) switchSpot(game, 2, sfx);
      if (input.actionPressed() && !(input.mouse.clicked && input.mouse.clicked.x >= VIEW.ledgerX)) {
        game.phase = 'charging';
        game.power = 0;
        game.powerDir = 1;
        game.t = 0;
      }
      break;
    }

    case 'charging': {
      game.power += game.powerDir * 88 * dt;
      if (game.power >= 100) { game.power = 100; game.powerDir = -1; }
      if (game.power <= 0) { game.power = 0; game.powerDir = 1; }
      if (!input.actionHeld()) beginCast(game, sfx);
      break;
    }

    case 'castFly':
      if (game.t >= 0.85) landCast(game, sfx);
      break;

    case 'waiting': {
      game.waitLeft -= dt;
      game.shadowX += (game.bobber.x + 26 - game.shadowX) * Math.min(1, dt * 0.55);
      const nibbling = game.time - game.nibbleAt < 0.4;
      game.bobber.dip = nibbling ? Math.sin((game.time - game.nibbleAt) / 0.4 * Math.PI) * 7 : Math.sin(game.time * 2.1) * 1.6;
      if (game.nibblesLeft > 0 && game.waitLeft <= game.nextNibble) {
        game.nibblesLeft -= 1;
        game.nibbleAt = game.time;
        game.nextNibble = game.waitLeft * between(game.rng, 0.25, 0.6);
        game.ripples.push({ x: game.bobber.x, y: game.bobber.y, born: game.time, max: 34 });
        if (sfx) sfx.nibble();
      }
      if (input.actionPressed()) {
        if (nibbling && chance(game.rng, 0.62)) loseFish(game, sfx, 'scared');
        else {
          setToast(game, 'Reeled in empty. Cast again.', 1.6);
          endPhaseToIdle(game);
        }
      } else if (game.waitLeft <= 0) {
        beginBite(game, sfx);
      }
      break;
    }

    case 'bite': {
      const stats = gearStats(game.gear);
      game.bobber.dip = 16 + Math.sin(game.time * 30) * 3;
      if (input.actionPressed()) hookFish(game, sfx);
      else if (game.t > stats.biteWindow) loseFish(game, sfx, 'missed');
      break;
    }

    case 'fight':
      updateFight(game, input, dt, sfx);
      break;

    case 'caught':
      if ((input.actionPressed() || input.wasPressed('enter')) && game.t > 0.55) {
        game.card = null;
        endPhaseToIdle(game);
      } else if (game.t > 4.2) {
        game.card = null;
        endPhaseToIdle(game);
      }
      break;

    case 'dayEnd':
      if (input.wasPressed('enter') || input.actionPressed()) {
        game.day += 1;
        game.rng = makeStream(game.seed + game.day * 1013904223);
        startDay(game);
        if (sfx) sfx.dayBell();
      }
      break;
  }
}
