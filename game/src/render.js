// KEBUN NUSANTARA: drawing the garden itself — soil, crops at every
// stage, the gardener with the watering can, the well, particles.
// One job: everything inside the garden rectangle. HUD lives in hud.js.
import { CROPS, GARDEN, SEASONS } from './config.js';
import { plotRect, seasonOf, stageOf } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, plot, cx, baseY) {
  const crop = CROPS[plot.crop.type];
  const stage = stageOf(plot);
  const ground = baseY;
  if (stage === 0) {
    leaf(ctx, cx - 6, ground - 8, 16, -0.5, crop.leaf);
    leaf(ctx, cx + 6, ground - 8, 16, 0.5, crop.leaf);
    ctx.fillStyle = '#7c5a35';
    ctx.fillRect(cx - 1, ground - 6, 2, 6);
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = '#3d7a33';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, ground);
    ctx.lineTo(cx, ground - 34);
    ctx.stroke();
    leaf(ctx, cx - 12, ground - 22, 22, -0.7, crop.leaf);
    leaf(ctx, cx + 12, ground - 26, 22, 0.7, crop.leaf);
    leaf(ctx, cx, ground - 36, 20, 0, crop.leaf);
    return;
  }
  if (stage === 2) {
    ctx.strokeStyle = '#356b2d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, ground);
    ctx.lineTo(cx, ground - 52);
    ctx.stroke();
    leaf(ctx, cx - 20, ground - 30, 30, -0.8, crop.leaf);
    leaf(ctx, cx + 20, ground - 34, 30, 0.8, crop.leaf);
    leaf(ctx, cx - 10, ground - 48, 28, -0.3, crop.leaf);
    leaf(ctx, cx + 10, ground - 50, 28, 0.3, crop.leaf);
    leaf(ctx, cx, ground - 58, 26, 0, crop.leaf);
    if (plot.crop.type === 'jagung') {
      ctx.fillStyle = '#f2c531';
      ctx.beginPath();
      ctx.ellipse(cx + 14, ground - 44, 7, 14, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // Stage 3 — ready: full plant, fruit showing, soft glow.
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 214, 90, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, ground - 30, 52, 40, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#356b2d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, ground);
  ctx.lineTo(cx, ground - 58);
  ctx.stroke();
  leaf(ctx, cx - 24, ground - 32, 34, -0.8, crop.leaf);
  leaf(ctx, cx + 24, ground - 36, 34, 0.8, crop.leaf);
  leaf(ctx, cx - 12, ground - 54, 30, -0.3, crop.leaf);
  leaf(ctx, cx + 12, ground - 56, 30, 0.3, crop.leaf);
  ctx.fillStyle = crop.fruit;
  if (plot.crop.type === 'labu') {
    ctx.beginPath();
    ctx.arc(cx + 26, ground - 8, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - 24, ground - 6, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (plot.crop.type === 'bayam') {
    leaf(ctx, cx - 16, ground - 40, 26, -0.6, '#8fd07a');
    leaf(ctx, cx + 16, ground - 40, 26, 0.6, '#8fd07a');
    leaf(ctx, cx, ground - 48, 26, 0, '#a8dd8f');
  } else {
    const spots = [[-18, -34], [16, -40], [0, -28], [22, -22], [-6, -52]];
    for (const [dx, dy] of spots) {
      ctx.beginPath();
      ctx.arc(cx + dx, ground + dy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBed(ctx, state, index, hover) {
  const plot = state.plots[index];
  const r = plotRect(index);
  const season = seasonOf(state.day);
  ctx.fillStyle = plot.tilled ? (plot.moisture > 0.25 ? '#6b4a2c' : '#8a6a45') : '#a8c686';
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  if (plot.tilled) {
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i += 1) {
      const y = r.y + (r.h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(r.x + 12, y);
      ctx.lineTo(r.x + r.w - 12, y);
      ctx.stroke();
    }
    if (plot.moisture > 0.25) {
      ctx.fillStyle = 'rgba(70, 130, 200, 0.25)';
      roundRect(ctx, r.x + 6, r.y + r.h - 22, r.w - 12, 12, 6);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(r.x + 30, r.y + 26, 10, 0, Math.PI * 2);
    ctx.arc(r.x + 52, r.y + 40, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  if (plot.weed) {
    ctx.strokeStyle = '#5a7a35';
    ctx.lineWidth = 3;
    for (const [dx, dy] of [[-30, 0], [0, -8], [30, 4]]) {
      const x = r.x + r.w / 2 + dx;
      const y = r.y + r.h / 2 + dy;
      ctx.beginPath();
      ctx.moveTo(x, y + 14);
      ctx.lineTo(x - 8, y - 12);
      ctx.moveTo(x, y + 14);
      ctx.lineTo(x + 8, y - 12);
      ctx.stroke();
    }
  }
  if (plot.crop) drawCrop(ctx, plot, r.x + r.w / 2, r.y + r.h - 26);
  if (hover) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 14);
    ctx.stroke();
  }
  void season;
}

function drawGardener(ctx, state) {
  const g = state.gardener;
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(g.x, g.y + 26, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(g.x - 12, g.y + 8, 9, 18);
  ctx.fillRect(g.x + 3, g.y + 8, 9, 18);
  // Body: green apron.
  ctx.fillStyle = '#4d8a4a';
  roundRect(ctx, g.x - 16, g.y - 12, 32, 24, 8);
  ctx.fill();
  // Arm + watering can (always in hand).
  const dir = g.face;
  const canX = g.x + dir * 22;
  const canY = g.y - 2 + (g.pour > 0 ? 4 : 0);
  ctx.strokeStyle = '#3d6b3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(g.x + dir * 10, g.y - 4);
  ctx.lineTo(canX, canY);
  ctx.stroke();
  ctx.fillStyle = '#5b8fb5';
  roundRect(ctx, canX - 12, canY - 8, 24, 16, 5);
  ctx.fill();
  ctx.fillStyle = '#4a7a9e';
  ctx.fillRect(canX + dir * 10, canY - 4, 12, 4);
  if (g.pour > 0) {
    ctx.fillStyle = '#7cc4ee';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(canX + dir * (16 + i * 3), canY + 10 + i * 7, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Head + straw hat.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(g.x, g.y - 22, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(g.x, g.y - 30, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b23a';
  ctx.beginPath();
  ctx.arc(g.x, g.y - 32, 9, Math.PI, 0);
  ctx.fill();
}

function drawWell(ctx) {
  ctx.fillStyle = '#9a938a';
  roundRect(ctx, 1006, 628, 62, 44, 8);
  ctx.fill();
  ctx.fillStyle = '#3f7fb5';
  ctx.beginPath();
  ctx.ellipse(1037, 640, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b5a44';
  ctx.fillRect(1010, 600, 6, 32);
  ctx.fillRect(1058, 600, 6, 32);
  ctx.fillStyle = '#b3543f';
  ctx.beginPath();
  ctx.moveTo(1004, 602);
  ctx.lineTo(1070, 602);
  ctx.lineTo(1037, 582);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL', 1037, 690);
}

export function drawGarden(ctx, state, input) {
  const season = seasonOf(state.day);
  ctx.fillStyle = SEASONS.find((s) => s.key === season.key).sky;
  ctx.fillRect(GARDEN.x, GARDEN.y, GARDEN.width, GARDEN.height);
  // Grass texture dots.
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let i = 0; i < 40; i += 1) {
    const x = GARDEN.x + ((i * 173) % GARDEN.width);
    const y = GARDEN.y + ((i * 97) % GARDEN.height);
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rain streaks.
  if (state.rain) {
    ctx.strokeStyle = 'rgba(120, 170, 220, 0.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i += 1) {
      const x = GARDEN.x + ((i * 137 + 40) % GARDEN.width);
      const y = GARDEN.y + ((i * 211 + 20) % GARDEN.height);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 16);
      ctx.stroke();
    }
  }
  for (let i = 0; i < state.plots.length; i += 1) {
    drawBed(ctx, state, i, input && input.hoverPlot === i);
  }
  drawWell(ctx);
  drawGardener(ctx, state);
  // Particles.
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Floating texts.
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  for (const f of state.floats) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life / 40));
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
