// Drawing each species of Glasswater Bay from its catalogue numbers:
// silhouette, tail, fins and pattern all come from species.js, so a
// Sunperch never looks like a Glass Eel in the water, the log or the card.

export function drawFish(ctx, species, x, y, lengthPx, flip = 1, wiggle = 0, alpha = 1) {
  const len = lengthPx * species.len;
  const tall = lengthPx * species.tall;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.globalAlpha = alpha;
  ctx.rotate(Math.sin(wiggle) * 0.06);

  if (species.pattern === 'boot') {
    drawBoot(ctx, len, tall, species);
    ctx.restore();
    return;
  }

  if (species.glow) {
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, len * 0.85);
    halo.addColorStop(0, 'rgba(255,214,120,0.55)');
    halo.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, len * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  const bend = Math.sin(wiggle * 1.4) * tall * 0.16;
  // Tail fin, forked, sweeping with the wiggle.
  ctx.fillStyle = species.mark;
  ctx.beginPath();
  ctx.moveTo(-len * 0.38, bend * 0.4);
  ctx.lineTo(-len * 0.62, -tall * 0.52 + bend);
  ctx.lineTo(-len * 0.52, bend * 0.7);
  ctx.lineTo(-len * 0.62, tall * 0.52 + bend);
  ctx.closePath();
  ctx.fill();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -tall * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -tall * 0.78, len * 0.2, -tall * 0.4);
  ctx.quadraticCurveTo(0, -tall * 0.3, -len * 0.18, -tall * 0.42);
  ctx.fill();

  // Body: pointed snout, deep shoulder, narrow tail wrist.
  const bodyGrad = ctx.createLinearGradient(0, -tall / 2, 0, tall / 2);
  bodyGrad.addColorStop(0, species.body);
  bodyGrad.addColorStop(0.62, species.body);
  bodyGrad.addColorStop(1, species.belly);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.28, -tall * 0.52, -len * 0.05, -tall * 0.48);
  ctx.quadraticCurveTo(-len * 0.34, -tall * 0.3, -len * 0.42, bend * 0.4);
  ctx.quadraticCurveTo(-len * 0.34, tall * 0.3, -len * 0.05, tall * 0.48);
  ctx.quadraticCurveTo(len * 0.28, tall * 0.5, len * 0.5, 0);
  ctx.fill();

  drawPattern(ctx, species, len, tall);

  // Pectoral fin and gill curve.
  ctx.fillStyle = species.mark;
  ctx.globalAlpha = alpha * 0.85;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, tall * 0.12);
  ctx.quadraticCurveTo(len * 0.02, tall * 0.42, -len * 0.1, tall * 0.34);
  ctx.quadraticCurveTo(len * 0.02, tall * 0.14, len * 0.16, tall * 0.12);
  ctx.fill();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = 'rgba(20,30,40,0.35)';
  ctx.lineWidth = Math.max(1, lengthPx * 0.02);
  ctx.beginPath();
  ctx.arc(len * 0.24, 0, tall * 0.4, -1.1, 1.1);
  ctx.stroke();

  if (species.whiskers) {
    ctx.strokeStyle = species.belly;
    ctx.lineWidth = Math.max(1.2, lengthPx * 0.025);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, tall * 0.08 * s);
      ctx.quadraticCurveTo(len * 0.68, tall * 0.3 * s, len * 0.6, tall * 0.55 * s);
      ctx.stroke();
    }
  }

  // Eye and mouth.
  ctx.fillStyle = '#14202c';
  ctx.beginPath();
  ctx.arc(len * 0.34, -tall * 0.14, Math.max(1.6, lengthPx * 0.045), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(len * 0.355, -tall * 0.17, Math.max(0.7, lengthPx * 0.016), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.55)';
  ctx.lineWidth = Math.max(1, lengthPx * 0.02);
  ctx.beginPath();
  ctx.arc(len * 0.47, tall * 0.05, tall * 0.09, 0.4, 2.4);
  ctx.stroke();
  ctx.restore();
}

function drawPattern(ctx, species, len, tall) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.28, -tall * 0.52, -len * 0.05, -tall * 0.48);
  ctx.quadraticCurveTo(-len * 0.34, -tall * 0.3, -len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.34, tall * 0.3, -len * 0.05, tall * 0.48);
  ctx.quadraticCurveTo(len * 0.28, tall * 0.5, len * 0.5, 0);
  ctx.clip();
  ctx.fillStyle = species.mark;
  if (species.pattern === 'bands') {
    for (let i = 0; i < 4; i++) {
      const bx = len * (0.22 - i * 0.17);
      ctx.beginPath();
      ctx.ellipse(bx, 0, len * 0.045, tall * 0.55, 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'stripe') {
    ctx.fillRect(-len * 0.45, -tall * 0.09, len * 0.95, tall * 0.18);
  } else if (species.pattern === 'spots') {
    const spots = [[0.2, -0.18], [0.02, 0.1], [-0.16, -0.12], [-0.3, 0.14], [0.3, 0.16], [-0.05, -0.28]];
    for (const [sx, sy] of spots) {
      ctx.beginPath();
      ctx.arc(len * sx, tall * sy, tall * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = species.mark;
    ctx.lineWidth = Math.max(1, tall * 0.03);
    for (let row = -2; row <= 2; row++) {
      for (let col = 0; col < 6; col++) {
        ctx.beginPath();
        ctx.arc(len * (0.3 - col * 0.13), tall * row * 0.2, tall * 0.14, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
    }
  } else if (species.pattern === 'patches') {
    const patches = [[0.24, -0.16, 0.16], [-0.05, 0.14, 0.2], [-0.28, -0.1, 0.13]];
    for (const [sx, sy, sr] of patches) {
      ctx.beginPath();
      ctx.ellipse(len * sx, tall * sy, len * sr * 0.7, tall * sr, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'plates') {
    for (let i = 0; i < 5; i++) {
      const bx = len * (0.3 - i * 0.16);
      ctx.beginPath();
      ctx.moveTo(bx, -tall * 0.34);
      ctx.lineTo(bx - len * 0.05, 0);
      ctx.lineTo(bx, tall * 0.34);
      ctx.lineTo(bx + len * 0.05, 0);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawBoot(ctx, len, tall, species) {
  ctx.fillStyle = species.body;
  ctx.beginPath();
  ctx.moveTo(-len * 0.2, -tall * 0.55);
  ctx.lineTo(len * 0.12, -tall * 0.55);
  ctx.lineTo(len * 0.12, tall * 0.18);
  ctx.quadraticCurveTo(len * 0.52, tall * 0.24, len * 0.52, tall * 0.48);
  ctx.lineTo(-len * 0.2, tall * 0.48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = species.mark;
  ctx.fillRect(-len * 0.24, tall * 0.42, len * 0.8, tall * 0.14);
  ctx.fillRect(-len * 0.24, -tall * 0.62, len * 0.42, tall * 0.12);
  ctx.strokeStyle = species.belly;
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-len * 0.12, -tall * (0.4 - i * 0.18));
    ctx.lineTo(len * 0.04, -tall * (0.4 - i * 0.18));
    ctx.stroke();
  }
}

// A dark shape under the surface: the fish you can almost see.
export function drawShadowFish(ctx, species, x, y, lengthPx, flip, wiggle) {
  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.translate(x, y);
  ctx.scale(flip, 0.55);
  ctx.fillStyle = '#0a2436';
  const len = lengthPx * species.len;
  const tall = lengthPx * species.tall;
  ctx.beginPath();
  ctx.ellipse(0, 0, len * 0.5, tall * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  const bend = Math.sin(wiggle * 2.2) * tall * 0.3;
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.66, -tall * 0.5 + bend);
  ctx.lineTo(-len * 0.66, tall * 0.5 + bend);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
