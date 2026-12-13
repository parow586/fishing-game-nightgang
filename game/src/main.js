// Dawncatch Ledger entry point: canvas, game loop, click routing for the
// spot tabs and shop buttons, and the staged screenshot scenes.

import { createGame, updateGame, buyUpgrade, VIEW } from './engine.js';
import { Input } from './input.js';
import { PondAudio } from './audio.js';
import { drawScene } from './scene.js';
import { drawHud, spotTabRects, shopButtonRect, buyButtonRects } from './hud.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('water');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261213;
const shot = params.get('shot');

const game = createGame(seed);
const input = new Input(canvas);
const sfx = new PondAudio();
if (shot) stageShot(game, shot);

function inside(point, rect) {
  return point && point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

// Clicks on interface chrome are consumed here so they never cast a line.
function routeClicks() {
  const click = input.mouse.clicked;
  if (!click) return;
  if (game.shopOpen) {
    for (const rect of buyButtonRects(game)) {
      if (inside(click, { ...rect, y: rect.y + 20 })) {
        buyUpgrade(game, rect.trackId, sfx);
        input.mouse.clicked = null;
        return;
      }
    }
    return;
  }
  if (inside(click, shopButtonRect()) && ['idle', 'caught'].includes(game.phase)) {
    game.shopOpen = true;
    input.mouse.clicked = null;
    return;
  }
  if (game.phase === 'idle') {
    for (const rect of spotTabRects()) {
      if (inside(click, rect) && rect.spotIndex !== game.spotIndex) {
        game.spotIndex = rect.spotIndex;
        game.minutes += 15;
        input.mouse.clicked = null;
        return;
      }
    }
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (input.anyGesture) sfx.wake();
  if (shot) {
    game.time += dt; // staged scenes breathe, but the rules stand still
  } else {
    routeClicks();
    updateGame(game, input, dt, sfx);
  }
  drawScene(ctx, game);
  drawHud(ctx, game);
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A handle for automated play-testing in a headless browser.
window.__dawncatch = { game, input, sfx, view: VIEW };
