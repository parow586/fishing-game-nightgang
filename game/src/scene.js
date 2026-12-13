// The painted scene of Dawncatch Ledger: sky and water that follow the
// clock, three spot dressings, the pier, the angler, the bending rod and
// the line — everything the judge sees behind the interface.

import { VIEW, waterY, fightFishX, spotOf } from './engine.js';
import { timeBand } from './species.js';
import { drawFish, drawShadowFish } from './fishart.js';
import { clamp, lerp } from './rng.js';

const BAND_TINT = {
  dawn: { skyTop: '#8fb6d8', skyMid: '#f6c98a', skyLow: '#ffdca8', sun: '#fff3c4', waterTop: '#4a9db8', waterLow: '#1d5d78' },
  day: { skyTop: '#6fb3e0', skyMid: '#a8d8ee', skyLow: '#e2f2e8', sun: '#fffbe0', waterTop: '#3f9db8', waterLow: '#17607e' },
  afternoon: { skyTop: '#7aa8d8', skyMid: '#f2c184', skyLow: '#ffce96', sun: '#ffe9b0', waterTop: '#3d8fae', waterLow: '#1a5570' },
  dusk: { skyTop: '#3c3a6e', skyMid: '#a85a7d', skyLow: '#f2995c', sun: '#ffb37d', waterTop: '#2c5d84', waterLow: '#10283f' },
};

export function drawScene(ctx, game) {
  const spot = spotOf(game);
  const band = timeBand(game.minutes);
  const tint = BAND_TINT[band];
  drawSky(ctx, game, spot, tint, band);
  drawWater(ctx, game, spot, tint, band);
  drawSpotDressing(ctx, game, spot, band);
  drawAimRing(ctx, game);
  drawShadowAndBobber(ctx, game);
  drawPier(ctx, game, band);
  drawAnglerAndRod(ctx, game);
  drawFightFish(ctx, game);
  drawParticles(ctx, game);
}

function drawSky(ctx, game, spot, tint, band) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.horizon);
  grad.addColorStop(0, tint.skyTop);
  grad.addColorStop(0.55, tint.skyMid);
  grad.addColorStop(1, tint.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.horizon + 2);

  // The sun crosses the bay as the day clock runs 06:00 to 18:00.
  const dayFrac = clamp((game.minutes - 360) / 720, 0, 1);
  const sunX = lerp(150, 900, dayFrac);
  const sunY = VIEW.horizon - 34 - Math.sin(dayFrac * Math.PI) * 168;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
  halo.addColorStop(0, 'rgba(255,240,190,0.85)');
  halo.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = tint.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, band === 'dusk' || band === 'dawn' ? 34 : 27, 0, Math.PI * 2);
  ctx.fill();
  game.sunX = sunX;

  // Clouds drift slowly; birds cross at dawn and dusk.
  ctx.fillStyle = band === 'dusk' ? 'rgba(70,50,90,0.5)' : 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 263 + game.time * (4 + i)) % 1150) - 60;
    const cy = 66 + i * 34;
    cloud(ctx, cx, cy, 46 + i * 9);
  }
  if (band === 'dawn' || band === 'dusk') {
    ctx.strokeStyle = 'rgba(30,40,60,0.75)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      const bx = 240 + i * 130 + Math.sin(game.time * 0.24 + i) * 26;
      const by = 104 + i * 22 + Math.sin(game.time * 1.7 + i * 2) * 5;
      const flap = Math.sin(game.time * 7 + i * 1.7) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
      ctx.stroke();
    }
  }

  // Far shore: two hill lines and a tree fringe.
  ctx.fillStyle = spot.hill;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.horizon);
  for (let x = 0; x <= VIEW.w; x += 80) ctx.lineTo(x, VIEW.horizon - 44 - Math.sin(x * 0.006 + 2) * 30);
  ctx.lineTo(VIEW.w, VIEW.horizon);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.horizon);
  for (let x = 0; x <= VIEW.w; x += 64) ctx.lineTo(x, VIEW.horizon - 16 - Math.sin(x * 0.011) * 13);
  ctx.lineTo(VIEW.w, VIEW.horizon);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  for (let x = 26; x < VIEW.w; x += 47) {
    const th = 20 + ((x * 37) % 17);
    ctx.fillStyle = band === 'dusk' ? '#26324a' : '#2e5a3c';
    ctx.beginPath();
    ctx.moveTo(x, VIEW.horizon - 6 - th);
    ctx.lineTo(x - 10, VIEW.horizon - 4);
    ctx.lineTo(x + 10, VIEW.horizon - 4);
    ctx.closePath();
    ctx.fill();
  }
}

function cloud(ctx, x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.34, 0, 0, Math.PI * 2);
  ctx.ellipse(x - r * 0.5, y + r * 0.1, r * 0.6, r * 0.26, 0, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.52, y + r * 0.08, r * 0.66, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawWater(ctx, game, spot, tint, band) {
  const grad = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.h);
  grad.addColorStop(0, tint.waterTop);
  grad.addColorStop(0.35, spot.water[0]);
  grad.addColorStop(1, tint.waterLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.horizon, VIEW.w, VIEW.h - VIEW.horizon);

  // Sun glitter path on the water.
  const sunX = game.sunX || 500;
  for (let i = 0; i < 46; i++) {
    const y = VIEW.horizon + 12 + i * 9;
    const wob = Math.sin(game.time * 2.2 + i * 1.7) * (10 + i * 0.8);
    const len = 16 + i * 1.5 + Math.sin(game.time * 3 + i) * 8;
    ctx.strokeStyle = band === 'dusk' ? 'rgba(255,170,110,0.5)' : 'rgba(255,244,190,0.45)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(sunX + wob - len / 2, y);
    ctx.lineTo(sunX + wob + len / 2, y);
    ctx.stroke();
  }

  // Moving wave strokes, denser and longer near the viewer.
  ctx.lineCap = 'round';
  for (let row = 0; row < 15; row++) {
    const y = VIEW.horizon + 18 + row * 27;
    const len = 26 + row * 7;
    ctx.strokeStyle = `rgba(255,255,255,${0.05 + row * 0.012})`;
    ctx.lineWidth = 2 + row * 0.22;
    for (let col = 0; col < 9; col++) {
      const x = ((col * 173 + row * 61 + game.time * (9 + row * 1.6)) % 1120) - 40;
      ctx.beginPath();
      ctx.moveTo(x, y + Math.sin(game.time * 1.8 + col + row) * 2);
      ctx.quadraticCurveTo(x + len / 2, y - 4, x + len, y);
      ctx.stroke();
    }
  }
}

function drawSpotDressing(ctx, game, spot, band) {
  const t = game.time;
  if (spot.id === 'shallows') {
    // Lily pads with two blossoms, and the willow leaning in from the left.
    const pads = [[470, 612, 34], [560, 648, 42], [700, 618, 30], [820, 656, 46], [390, 664, 38], [905, 600, 26]];
    for (const [x, y, r] of pads) {
      ctx.fillStyle = '#3d7d4a';
      ctx.beginPath();
      ctx.ellipse(x, y + Math.sin(t * 1.4 + x) * 2, r, r * 0.36, 0, 0.35, Math.PI * 2 - 0.35);
      ctx.lineTo(x, y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.ellipse(x - r * 0.25, y - r * 0.12, r * 0.5, r * 0.16, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const [x, y] of [[560, 640], [824, 648]]) {
      ctx.fillStyle = '#f6a8c8';
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 7, y + Math.sin(a) * 4, 7, 4.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = band === 'dusk' ? '#2c3a34' : '#4a6b3f';
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const x = 8 + i * 17;
      ctx.beginPath();
      ctx.moveTo(x, 58);
      ctx.quadraticCurveTo(x + 14 + Math.sin(t * 0.9 + i) * 7, 150, x + 4 + Math.sin(t * 1.2 + i * 2) * 10, 238 + (i % 4) * 22);
      ctx.stroke();
    }
  } else if (spot.id === 'reed') {
    for (const baseX of [318, 352, 884, 922, 950]) {
      for (let i = 0; i < 7; i++) {
        const x = baseX + i * 9 - 24;
        const h = 120 + ((i * 53 + baseX) % 70);
        const sway = Math.sin(t * 1.1 + i * 1.3 + baseX) * 8;
        ctx.strokeStyle = i % 2 ? '#2e6b3a' : '#3f8a4a';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(x, 640);
        ctx.quadraticCurveTo(x + sway * 0.4, 640 - h * 0.6, x + sway, 640 - h);
        ctx.stroke();
        if (i % 3 === 0) {
          ctx.fillStyle = '#6e4a2a';
          ctx.beginPath();
          ctx.ellipse(x + sway, 640 - h - 12, 5, 17, sway * 0.02, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    // A dragonfly patrols the bend.
    const dx = 640 + Math.sin(t * 0.7) * 190;
    const dy = 392 + Math.sin(t * 2.3) * 26;
    ctx.strokeStyle = 'rgba(230,250,255,0.85)';
    ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dx + s * 12, dy - 4, 13, 4, s * 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#2a9db8';
    ctx.beginPath();
    ctx.ellipse(dx, dy, 15, 3.4, 0.15, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Bell Deep: the buoy that names it, bobbing over cold water.
    const bx = 862;
    const by = 428 + Math.sin(t * 1.5) * 5;
    ctx.fillStyle = 'rgba(10,30,50,0.35)';
    ctx.beginPath();
    ctx.ellipse(bx, by + 34, 44, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8402e';
    ctx.beginPath();
    ctx.moveTo(bx - 30, by + 28);
    ctx.lineTo(bx - 17, by - 16);
    ctx.lineTo(bx + 17, by - 16);
    ctx.lineTo(bx + 30, by + 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4ead2';
    ctx.fillRect(bx - 22, by + 2, 44, 10);
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx, by - 16);
    ctx.lineTo(bx, by - 52);
    ctx.stroke();
    ctx.fillStyle = '#e8b93c';
    ctx.beginPath();
    ctx.arc(bx + Math.sin(t * 1.5) * 4, by - 58, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6a1a';
    ctx.beginPath();
    ctx.arc(bx + Math.sin(t * 1.5) * 4, by - 50, 4, 0, Math.PI * 2);
    ctx.fill();
    // Depth rings around the buoy.
    ctx.strokeStyle = 'rgba(190,220,255,0.3)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const r = 52 + ((t * 16 + i * 26) % 78);
      ctx.beginPath();
      ctx.ellipse(bx, by + 32, r, r * 0.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (band === 'dusk') {
    // Fireflies rise off the water.
    for (let i = 0; i < 16; i++) {
      const fx = 300 + ((i * 137) % 640) + Math.sin(t * 0.8 + i * 2.4) * 22;
      const fy = 470 + ((i * 71) % 170) + Math.cos(t * 1.1 + i) * 14;
      const glow = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + i * 1.9));
      ctx.fillStyle = `rgba(255,230,140,${glow * 0.9})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawAimRing(ctx, game) {
  if (!['idle', 'charging'].includes(game.phase)) return;
  const x = game.aimX;
  const y = waterY(x);
  const pulse = 1 + Math.sin(game.time * 4) * 0.07;
  ctx.strokeStyle = 'rgba(255,240,190,0.95)';
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  ctx.ellipse(x, y, 48 * pulse, 15 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,240,190,0.95)';
  ctx.beginPath();
  ctx.arc(x, y, 3.5, 0, Math.PI * 2);
  ctx.fill();
  const zone = x < 545 ? 'SHALLOW' : x < 755 ? 'MID WATER' : 'DEEP';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,30,45,0.55)';
  ctx.fillText(zone, x + 1, y + 36);
  ctx.fillStyle = '#ffedb8';
  ctx.fillText(zone, x, y + 35);
}

function drawShadowAndBobber(ctx, game) {
  for (const ripple of game.ripples) {
    const age = game.time - ripple.born;
    const r = 8 + (ripple.max - 8) * (age / 1.6);
    ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - age / 1.6)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, r, r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (['waiting', 'bite'].includes(game.phase) && game.pending) {
    const size = 74 + game.pending.sizeFrac * 70;
    drawShadowFish(ctx, game.pending.species, game.shadowX, game.bobber.y + 30, size, -1, game.time * 3);
  }
  if (game.bobber && ['waiting', 'bite'].includes(game.phase)) {
    const { x, y, dip } = game.bobber;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y + 3, 20 + Math.sin(game.time * 3) * 4, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f4ead2';
    ctx.beginPath();
    ctx.arc(x, y - dip, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8402e';
    ctx.beginPath();
    ctx.arc(x, y - dip, 9, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y - dip - 8);
    ctx.lineTo(x, y - dip - 20);
    ctx.stroke();
    if (game.phase === 'bite') {
      ctx.font = 'bold 54px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#d8402e';
      ctx.strokeStyle = '#fff6da';
      ctx.lineWidth = 7;
      const bounce = Math.abs(Math.sin(game.time * 10)) * 8;
      ctx.strokeText('!', x, y - 58 - bounce);
      ctx.fillText('!', x, y - 58 - bounce);
    } else if (game.time - (game.nibbleAt || -10) < 0.4) {
      ctx.font = 'bold 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff6da';
      ctx.fillText('…', x, y - 40);
    }
  }
}

function drawPier(ctx, game, band) {
  const deckY = VIEW.pierDeck;
  // Posts down into the water, with their reflections.
  for (const px of [36, 128, 222]) {
    ctx.fillStyle = 'rgba(40,60,70,0.4)';
    ctx.fillRect(px - 7, deckY + 66, 14, 120);
    ctx.fillStyle = '#5d4630';
    ctx.fillRect(px - 8, deckY, 16, 150);
    ctx.fillStyle = '#4a3826';
    ctx.fillRect(px + 2, deckY, 6, 150);
  }
  // Planks.
  for (let i = 0; i < 7; i++) {
    const y = deckY + i * 11;
    ctx.fillStyle = i % 2 ? '#8a6a48' : '#97754f';
    ctx.fillRect(0, y, 268 - i * 4, 10);
    ctx.fillStyle = 'rgba(50,35,20,0.35)';
    ctx.fillRect(0, y + 9, 268 - i * 4, 1.6);
  }
  ctx.fillStyle = '#6e5238';
  ctx.fillRect(0, deckY - 7, 272, 8);
  // Lantern post: lit at dawn and dusk.
  ctx.fillStyle = '#4a3826';
  ctx.fillRect(42, deckY - 128, 8, 128);
  ctx.fillRect(42, deckY - 128, 34, 7);
  const lit = band === 'dawn' || band === 'dusk';
  if (lit) {
    const halo = ctx.createRadialGradient(72, deckY - 104, 3, 72, deckY - 104, 74);
    halo.addColorStop(0, 'rgba(255,205,110,0.75)');
    halo.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, deckY - 185, 160, 165);
  }
  ctx.fillStyle = '#33302a';
  ctx.fillRect(60, deckY - 122, 24, 34);
  ctx.fillStyle = lit ? '#ffd98a' : '#b8c8cc';
  ctx.fillRect(64, deckY - 118, 16, 26);
  // Bucket and creel beside the angler.
  ctx.fillStyle = '#7d8a92';
  ctx.beginPath();
  ctx.moveTo(96, deckY - 34);
  ctx.lineTo(132, deckY - 34);
  ctx.lineTo(127, deckY - 2);
  ctx.lineTo(101, deckY - 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d6a72';
  ctx.fillRect(94, deckY - 38, 40, 6);
  ctx.fillStyle = '#a87f4f';
  ctx.fillRect(140, deckY - 30, 46, 30);
  ctx.strokeStyle = '#7d5c36';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(140, deckY - 30 + i * 8);
    ctx.lineTo(186, deckY - 30 + i * 8);
    ctx.stroke();
  }
}

export function rodTip(game) {
  const bend = game.phase === 'fight' && game.fight
    ? clamp(game.fight.tension / 100, 0, 1)
    : game.phase === 'charging' ? 0.35 + game.power / 220 : 0.12;
  return { x: 308 + bend * 46, y: 332 + bend * 58, bend };
}

function drawAnglerAndRod(ctx, game) {
  const deckY = VIEW.pierDeck;
  const ax = 212;
  const bob = Math.sin(game.time * 1.8) * 1.6;
  // Boots and legs.
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(ax - 14, deckY - 52, 11, 50);
  ctx.fillRect(ax + 5, deckY - 52, 11, 50);
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(ax - 17, deckY - 8, 18, 8);
  ctx.fillRect(ax + 3, deckY - 8, 18, 8);
  // Coat with a scarf.
  ctx.fillStyle = '#b8522e';
  ctx.beginPath();
  ctx.moveTo(ax - 20, deckY - 48);
  ctx.quadraticCurveTo(ax - 24, deckY - 108 + bob, ax - 6, deckY - 118 + bob);
  ctx.lineTo(ax + 16, deckY - 118 + bob);
  ctx.quadraticCurveTo(ax + 26, deckY - 100 + bob, ax + 20, deckY - 48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(ax - 9, deckY - 122 + bob, 28, 10);
  ctx.fillRect(ax + 12, deckY - 114 + bob, 9, 30 + Math.sin(game.time * 2.4) * 3);
  // Head and wide hat.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(ax + 4, deckY - 134 + bob, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d7d3a';
  ctx.beginPath();
  ctx.ellipse(ax + 4, deckY - 146 + bob, 27, 7, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(ax + 4, deckY - 152 + bob, 15, 10, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2620';
  ctx.beginPath();
  ctx.arc(ax + 13, deckY - 136 + bob, 2, 0, Math.PI * 2);
  ctx.fill();

  // Arms to the rod grip; the rod bends with tension or charge.
  const tip = rodTip(game);
  const gripX = ax + 34;
  const gripY = deckY - 96 + bob;
  ctx.strokeStyle = '#b8522e';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax + 12, deckY - 108 + bob);
  ctx.quadraticCurveTo(ax + 30, deckY - 92 + bob, gripX, gripY);
  ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(gripX, gripY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6e4a2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(gripX - 16, gripY + 12);
  ctx.quadraticCurveTo(lerp(gripX, tip.x, 0.55), lerp(gripY, tip.y, 0.55) - 16 - tip.bend * 26, tip.x, tip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(gripX + 4, gripY + 13, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6a1a';
  ctx.beginPath();
  ctx.arc(gripX + 4, gripY + 13, 3.4, 0, Math.PI * 2);
  ctx.fill();

  drawLine(ctx, game, tip);
}

function lineTarget(game) {
  if (game.phase === 'castFly' && game.cast) {
    const t = clamp(game.t / 0.85, 0, 1);
    const x = lerp(game.cast.fromX, game.cast.landX, t);
    const y = lerp(game.cast.fromY, game.cast.landY, t) - Math.sin(t * Math.PI) * 150;
    return { x, y, lure: true };
  }
  if (game.bobber && ['waiting', 'bite'].includes(game.phase)) {
    return { x: game.bobber.x, y: game.bobber.y - game.bobber.dip - 14 };
  }
  if (game.phase === 'fight' && game.fight) {
    const fx = fightFishX(game);
    const leapY = Math.sin(clamp(game.fight.leap, 0, 1) * Math.PI) * 86;
    return { x: fx, y: waterY(fx) - 12 - leapY, fish: true };
  }
  if (game.phase === 'caught' && game.card) return { x: 330, y: VIEW.pierDeck - 70, fish: true };
  return null;
}

function drawLine(ctx, game, tip) {
  const target = lineTarget(game);
  if (!target) {
    // Idle line hangs from the tip with the lure swinging.
    const sway = Math.sin(game.time * 1.6) * 9;
    ctx.strokeStyle = 'rgba(255,252,240,0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 26, tip.y + 62, tip.x + 34 + sway, tip.y + 108);
    ctx.stroke();
    ctx.fillStyle = '#d8402e';
    ctx.beginPath();
    ctx.arc(tip.x + 34 + sway, tip.y + 112, 5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const tension = game.phase === 'fight' && game.fight ? clamp(game.fight.tension / 100, 0, 1) : 0.25;
  const sag = (1 - tension) * 64 + 6;
  ctx.strokeStyle = tension > 0.82 ? 'rgba(255,120,90,0.95)' : 'rgba(255,252,240,0.9)';
  ctx.lineWidth = tension > 0.82 ? 2.4 : 1.7;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag * 0.4, target.x, target.y);
  ctx.stroke();
  if (target.lure) {
    ctx.fillStyle = '#d8402e';
    ctx.beginPath();
    ctx.arc(target.x, target.y, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4ead2';
    ctx.beginPath();
    ctx.arc(target.x, target.y, 5.5, Math.PI, Math.PI * 2);
    ctx.fill();
  }
}

function drawFightFish(ctx, game) {
  if (game.phase === 'fight' && game.fight) {
    const fight = game.fight;
    const fx = fightFishX(game);
    const leapY = Math.sin(clamp(fight.leap, 0, 1) * Math.PI) * 86;
    const fy = waterY(fx) - 6 - leapY + Math.sin(game.time * 6) * 3;
    const size = 92 + fight.caught.sizeFrac * 88;
    if (leapY < 26) drawShadowFish(ctx, fight.caught.species, fx, waterY(fx) + 26, size, -1, game.time * 5);
    drawFish(ctx, fight.caught.species, fx, fy, size, -1, game.time * 9);
    if (fight.mood === 'telegraph') {
      // The run is telegraphed: arrow shows where it will bolt, lean against it.
      const dir = fight.runDir;
      ctx.fillStyle = '#ffdf6b';
      ctx.strokeStyle = 'rgba(60,40,10,0.8)';
      ctx.lineWidth = 2;
      const ax = fx + dir * 86;
      const ay = fy - 74;
      ctx.beginPath();
      ctx.moveTo(ax + dir * 30, ay);
      ctx.lineTo(ax - dir * 8, ay - 17);
      ctx.lineTo(ax - dir * 8, ay - 6);
      ctx.lineTo(ax - dir * 30, ay - 6);
      ctx.lineTo(ax - dir * 30, ay + 6);
      ctx.lineTo(ax - dir * 8, ay + 6);
      ctx.lineTo(ax - dir * 8, ay + 17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.font = 'bold 19px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff6da';
      ctx.fillText(dir < 0 ? 'lean →' : '← lean', fx, fy - 104);
    }
  }
  if (game.phase === 'caught' && game.card) {
    const swing = Math.sin(game.time * 3.2) * 0.14;
    ctx.save();
    ctx.translate(330, VIEW.pierDeck - 66);
    ctx.rotate(swing);
    drawFish(ctx, game.card.species, 0, 0, 96 + (game.card.kg > 2 ? 40 : 0), -1, game.time * 4);
    ctx.restore();
  }
}

function drawParticles(ctx, game) {
  for (const p of game.particles) {
    const age = game.time - p.born;
    const x = p.x + p.vx * age;
    const y = p.y + p.vy * age + 430 * age * age;
    ctx.fillStyle = `rgba(235,250,255,${0.9 * (1 - age / p.life)})`;
    ctx.beginPath();
    ctx.arc(x, y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}
