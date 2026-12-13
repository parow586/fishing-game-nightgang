// The interface of Dawncatch Ledger: a top bar with the clock and spots, a
// parchment day ledger that always shows the catch count and what the day is
// worth, power and tension meters, the tackle shop, and the catch card.

import { VIEW, clockText, dayTarget, spotOf } from './engine.js';
import { SPOTS, timeBand, formatKg } from './species.js';
import { GEAR_TRACKS, gearName, nextUpgrade } from './tackle.js';
import { drawFish } from './fishart.js';
import { clamp } from './rng.js';

const INK = '#2c2418';
const PARCHMENT = '#f6ead0';
const PARCHMENT_DARK = '#e8d5ae';

export function spotTabRects() {
  return SPOTS.map((spot, i) => ({ x: 392 + i * 172, y: 10, w: 164, h: 44, spotIndex: i }));
}

export function shopButtonRect() {
  return { x: VIEW.ledgerX + 18, y: 648, w: 256, h: 44 };
}

export function buyButtonRects(game) {
  return GEAR_TRACKS.map((track, i) => ({
    x: 742, y: 196 + i * 104, w: 150, h: 52, trackId: track.id,
    enabled: Boolean(nextUpgrade(game.gear, track.id)),
  }));
}

export function drawHud(ctx, game) {
  drawTopBar(ctx, game);
  drawLedger(ctx, game);
  drawMeters(ctx, game);
  drawFloaters(ctx, game);
  if (game.toast) drawToast(ctx, game);
  drawHint(ctx, game);
  if (game.phase === 'title') drawTitle(ctx, game);
  if (game.phase === 'caught' && game.card) drawCatchCard(ctx, game);
  if (game.phase === 'dayEnd' && game.dayResult) drawDayEnd(ctx, game);
  if (game.shopOpen) drawShop(ctx, game);
}

function panel(ctx, x, y, w, h, fill, radius = 14) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}

function text(ctx, str, x, y, size, color = INK, align = 'left', bold = false) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function drawTopBar(ctx, game) {
  panel(ctx, 0, -12, VIEW.w, 76, 'rgba(24,34,48,0.88)', 0);
  text(ctx, 'DAWNCATCH LEDGER', 22, 30, 21, '#ffe9a8', 'left', true);
  const band = timeBand(game.minutes);
  text(ctx, `Day ${game.day} · ${clockText(game.minutes)} · ${band}`, 22, 55, 17, '#cfe3ee');
  for (const rect of spotTabRects()) {
    const spot = SPOTS[rect.spotIndex];
    const active = rect.spotIndex === game.spotIndex;
    panel(ctx, rect.x, rect.y, rect.w, rect.h, active ? '#f2c14e' : 'rgba(255,255,255,0.13)', 10);
    text(ctx, `${spot.key} ${spot.name}`, rect.x + rect.w / 2, rect.y + 29, 16.5, active ? INK : '#e8f2f8', 'center', active);
  }
  text(ctx, game.muted ? 'M sound off' : 'M sound on', 1246, 30, 15, '#9fb8c8', 'right');
  text(ctx, 'B shop', 1246, 54, 15, '#9fb8c8', 'right');
}

function drawLedger(ctx, game) {
  const x = VIEW.ledgerX;
  panel(ctx, x, 76, 292, 628, PARCHMENT, 16);
  ctx.strokeStyle = '#b89a62';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x + 5, 81, 282, 618, 13);
  ctx.stroke();
  text(ctx, 'DAY LEDGER', x + 146, 112, 24, INK, 'center', true);
  text(ctx, `${spotOf(game).name} · ${clockText(game.minutes)}`, x + 146, 136, 16, '#6e5c3a', 'center');

  const target = dayTarget(game.day);
  text(ctx, 'Day worth', x + 24, 172, 17, '#6e5c3a');
  text(ctx, `${game.dayWorth}c`, x + 268, 176, 30, '#8a5a12', 'right', true);
  panel(ctx, x + 24, 186, 244, 16, PARCHMENT_DARK, 8);
  panel(ctx, x + 24, 186, 244 * clamp(game.dayWorth / target, 0, 1), 16, game.dayWorth >= target ? '#4a9d4a' : '#e09a2e', 8);
  text(ctx, `target ${target}c by 18:00`, x + 146, 222, 15.5, '#6e5c3a', 'center');

  text(ctx, `Caught: ${game.caughtCount}`, x + 24, 254, 21, INK, 'left', true);
  text(ctx, `Coins: ${game.coins}c`, x + 268, 254, 21, '#8a5a12', 'right', true);
  ctx.strokeStyle = '#c9b183';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 24, 268);
  ctx.lineTo(x + 268, 268);
  ctx.stroke();

  if (game.log.length === 0) {
    text(ctx, 'No fish yet today.', x + 146, 306, 17, '#8a7648', 'center');
    text(ctx, 'The ledger is waiting.', x + 146, 332, 16, '#8a7648', 'center');
  }
  game.log.slice(0, 6).forEach((entry, i) => {
    const y = 302 + i * 47;
    if (i % 2 === 0) panel(ctx, x + 16, y - 27, 260, 44, 'rgba(184,154,98,0.16)', 9);
    drawFish(ctx, entry.species, x + 54, y - 6, Math.min(56, 66 / entry.species.len), 1, i * 1.7);
    text(ctx, entry.name, x + 92, y - 8, 16.5, INK, 'left', true);
    text(ctx, `${formatKg(entry.kg)} · ${'★'.repeat(entry.stars)}${entry.perfect ? ' perfect' : ''}`, x + 92, y + 12, 14.5, '#6e5c3a');
    text(ctx, `${entry.value}c`, x + 268, y + 2, 19, '#8a5a12', 'right', true);
  });

  if (game.log.length > 0) {
    const best = game.log.reduce((a, e) => (e.value > a.value ? e : a), game.log[0]);
    text(ctx, `Best today: ${best.name} ${best.value}c`, x + 146, 576, 15.5, '#6e5c3a', 'center');
  }
  const gearY = 604;
  text(ctx, `${gearName(game.gear, 'rod')} · ${gearName(game.gear, 'line')}`, x + 146, gearY, 15, '#6e5c3a', 'center');
  text(ctx, `${gearName(game.gear, 'bait')} · ${gearName(game.gear, 'charm')}`, x + 146, gearY + 22, 15, '#6e5c3a', 'center');
  const btn = shopButtonRect();
  panel(ctx, btn.x, btn.y, btn.w, btn.h, '#2e6b4f', 11);
  text(ctx, 'TACKLE SHOP  [B]', btn.x + btn.w / 2, btn.y + 30, 19, '#ffffff', 'center', true);
}

function drawMeters(ctx, game) {
  if (game.phase === 'charging') {
    const x = 300;
    const y = 636;
    panel(ctx, x, y, 560, 52, 'rgba(24,34,48,0.82)', 12);
    text(ctx, 'CAST POWER', x + 18, y + 33, 17, '#ffe9a8', 'left', true);
    panel(ctx, x + 150, y + 14, 330, 24, 'rgba(255,255,255,0.18)', 8);
    const grad = ctx.createLinearGradient(x + 150, 0, x + 480, 0);
    grad.addColorStop(0, '#7fd08a');
    grad.addColorStop(0.65, '#f2c14e');
    grad.addColorStop(1, '#e05a3a');
    panel(ctx, x + 150, y + 14, 330 * (game.power / 100), 24, grad, 8);
    text(ctx, `${Math.round(game.power)}%`, x + 540, y + 34, 19, '#ffffff', 'right', true);
  }
  if (game.phase === 'fight' && game.fight) {
    const fight = game.fight;
    const x = 268;
    const y = 622;
    panel(ctx, x, y, 660, 78, 'rgba(24,34,48,0.85)', 13);
    text(ctx, fight.caught.species.name, x + 18, y + 28, 19, '#ffe9a8', 'left', true);
    text(ctx, `${Math.max(0, fight.distance).toFixed(0)} m out`, x + 642, y + 28, 18, '#cfe3ee', 'right', true);
    // Tension bar with the red snap zone marked.
    panel(ctx, x + 18, y + 40, 400, 22, 'rgba(255,255,255,0.16)', 8);
    panel(ctx, x + 18 + 400 * 0.82, y + 40, 400 * 0.18, 22, 'rgba(216,64,46,0.55)', 8);
    const tensionColor = fight.tension > 82 ? '#ff5a3c' : fight.tension > 58 ? '#f2c14e' : '#7fd08a';
    panel(ctx, x + 18, y + 40, 400 * clamp(fight.tension / 100, 0, 1), 22, tensionColor, 8);
    text(ctx, 'LINE TENSION', x + 218, y + 57, 14.5, '#14202c', 'center', true);
    // Fish stamina: when it empties, the fish is tired and reels in fast.
    const staminaFrac = clamp(fight.stamina / (30 * fight.caught.species.strength), 0, 1);
    panel(ctx, x + 438, y + 40, 204, 22, 'rgba(255,255,255,0.16)', 8);
    panel(ctx, x + 438, y + 40, 204 * staminaFrac, 22, '#6fb3e0', 8);
    text(ctx, fight.stamina <= 0 ? 'TIRED!' : 'FISH STAMINA', x + 540, y + 57, 14.5, '#14202c', 'center', true);
    if (fight.tension > 82) text(ctx, 'EASE OFF!', x + 330, y - 14, 26, '#ff7a5c', 'center', true);
  }
  if (game.phase === 'bite') {
    text(ctx, 'HOOK IT — SPACE!', 600, 150, 40, '#ffffff', 'center', true);
  }
}

function drawFloaters(ctx, game) {
  for (const f of game.floaters) {
    const age = game.time - f.born;
    ctx.globalAlpha = clamp(1.6 - age, 0, 1);
    text(ctx, f.text, f.x, f.y - age * 34, 25, f.color, 'center', true);
    ctx.globalAlpha = 1;
  }
}

function drawToast(ctx, game) {
  ctx.font = 'bold 21px Georgia, serif';
  const w = Math.min(880, ctx.measureText(game.toast.text).width + 56);
  panel(ctx, 600 - w / 2, 82, w, 46, 'rgba(24,34,48,0.88)', 12);
  text(ctx, game.toast.text, 600, 113, 21, '#ffedb8', 'center', true);
}

function drawHint(ctx, game) {
  if (!game.hint || game.shopOpen) return;
  ctx.font = '17px Georgia, serif';
  const w = ctx.measureText(game.hint).width + 40;
  const y = game.phase === 'fight' ? 574 : game.phase === 'charging' ? 590 : 678;
  panel(ctx, 486 - w / 2, y, w, 34, 'rgba(16,26,38,0.62)', 10);
  text(ctx, game.hint, 486, y + 23, 17, '#e8f2f8', 'center');
}

function drawTitle(ctx, game) {
  panel(ctx, 150, 118, 700, 452, 'rgba(20,32,46,0.78)', 22);
  text(ctx, 'DAWNCATCH', 500, 208, 76, '#ffe9a8', 'center', true);
  text(ctx, 'L E D G E R', 500, 262, 44, '#f2c14e', 'center', true);
  text(ctx, 'One day on the pier. Fill the ledger before dark.', 500, 304, 21, '#e8f2f8', 'center');
  const lines = [
    'Aim with the mouse, hold SPACE to charge, release to cast.',
    'Land on the ring, wait out the nibbles, hook the plunge.',
    'Reel in the calm, ease off in the red, lean against the run.',
    'Three spots, ten fish, one tackle shop — dawn and dusk bite best.',
  ];
  lines.forEach((line, i) => text(ctx, line, 500, 352 + i * 32, 19, '#cfe3ee', 'center'));
  const pulse = 0.75 + Math.sin(game.time * 3.4) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, 'Press ENTER to start Day 1', 500, 528, 27, '#ffffff', 'center', true);
  ctx.globalAlpha = 1;
}

function drawCatchCard(ctx, game) {
  const card = game.card;
  const x = 268;
  const y = 150;
  panel(ctx, x, y, 464, 330, PARCHMENT, 20);
  ctx.strokeStyle = '#b89a62';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 6, 452, 318, 16);
  ctx.stroke();
  text(ctx, card.perfect ? 'PERFECT CATCH!' : 'CAUGHT!', x + 232, y + 52, 34, card.perfect ? '#b87808' : INK, 'center', true);
  drawFish(ctx, card.species, x + 232, y + 138, 190, 1, game.time * 2.4);
  text(ctx, card.name, x + 232, y + 222, 34, INK, 'center', true);
  text(ctx, `${formatKg(card.kg)}   ${'★'.repeat(card.stars)}${'☆'.repeat(3 - card.stars)}   ${card.value} coins`, x + 232, y + 262, 24, '#8a5a12', 'center', true);
  text(ctx, card.species.note, x + 232, y + 298, 18, '#6e5c3a', 'center');
}

function drawDayEnd(ctx, game) {
  const result = game.dayResult;
  panel(ctx, 218, 128, 564, 440, PARCHMENT, 22);
  ctx.strokeStyle = '#b89a62';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(224, 134, 552, 428, 18);
  ctx.stroke();
  text(ctx, `DAY ${result.day} — LEDGER CLOSED`, 500, 196, 36, INK, 'center', true);
  text(ctx, result.won ? 'Target met. The pier is proud of you.' : 'Short of target — the fish keep their secrets.', 500, 238, 20, '#6e5c3a', 'center');
  const rows = [
    ['Day worth', `${result.worth}c / ${result.target}c`],
    ['Fish caught', `${result.caught}`],
    ['Heaviest fish', result.bestKg ? formatKg(result.bestKg) : '—'],
    ['Perfect hooks', `${game.perfectHooks}`],
    ['Coins in pocket', `${game.coins}c`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 296 + i * 44;
    if (i % 2 === 0) panel(ctx, 268, y - 30, 464, 40, 'rgba(184,154,98,0.16)', 9);
    text(ctx, label, 292, y, 21, INK);
    text(ctx, value, 708, y, 21, '#8a5a12', 'right', true);
  });
  text(ctx, `ENTER — Day ${result.day + 1}, target ${dayTarget(result.day + 1)}c`, 500, 536, 23, '#2e6b4f', 'center', true);
}

function drawShop(ctx, game) {
  panel(ctx, 96, 96, 828, 548, 'rgba(24,36,50,0.96)', 20);
  ctx.strokeStyle = '#b89a62';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(102, 102, 816, 536, 16);
  ctx.stroke();
  text(ctx, 'TACKLE SHOP', 140, 156, 38, '#ffe9a8', 'left', true);
  text(ctx, `Coins: ${game.coins}c`, 880, 156, 26, '#f2c14e', 'right', true);
  text(ctx, 'Gear changes the cast, the fight and the value of the day.', 140, 186, 18, '#cfe3ee');
  const buttons = buyButtonRects(game);
  GEAR_TRACKS.forEach((track, i) => {
    const y = 196 + i * 104;
    panel(ctx, 128, y, 764, 92, 'rgba(255,255,255,0.07)', 13);
    text(ctx, track.name.toUpperCase(), 152, y + 34, 17, '#9fd0a8', 'left', true);
    text(ctx, gearName(game.gear, track.id), 152, y + 66, 25, '#ffffff', 'left', true);
    const next = nextUpgrade(game.gear, track.id);
    const btn = buttons[i];
    if (next) {
      text(ctx, `→ ${next.name}`, 420, y + 40, 22, '#ffe9a8', 'left', true);
      text(ctx, next.blurb, 420, y + 68, 16.5, '#cfe3ee');
      const afford = game.coins >= next.price;
      panel(ctx, btn.x, btn.y + 20, btn.w, btn.h, afford ? '#2e8a5f' : 'rgba(255,255,255,0.16)', 11);
      text(ctx, `BUY ${next.price}c`, btn.x + btn.w / 2, btn.y + 54, 20, afford ? '#ffffff' : '#9fb8c8', 'center', true);
    } else {
      text(ctx, 'Best in the bay. Nothing finer to buy.', 420, y + 56, 19, '#9fd0a8');
      panel(ctx, btn.x, btn.y + 20, btn.w, btn.h, 'rgba(255,255,255,0.1)', 11);
      text(ctx, 'OWNED', btn.x + btn.w / 2, btn.y + 54, 19, '#9fb8c8', 'center', true);
    }
  });
  text(ctx, 'Click BUY, or press B / ESC to go back to the water', 510, 626, 18, '#9fb8c8', 'center');
}
