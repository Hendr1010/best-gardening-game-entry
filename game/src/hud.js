// KEBUN NUSANTARA: the interface around the garden — top bar, tool and
// seed panels, harvest basket, the season calendar, goal and overlays.
// One job: everything that is not soil, plant or gardener.
import { CAN_MAX, CROP_ORDER, CROPS, GOAL_COINS, SEASON_DAYS, SEASONS, TOOLS, YEAR_DAYS } from './config.js';
import { seasonOf } from './world.js';

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = '#fdf6e3';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#d8c9a3';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 10, y + 20);
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#3d6b35';
  ctx.fillRect(0, 0, 1280, 54);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 19px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('KEBUN NUSANTARA', 16, 34);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#d8ecc9';
  ctx.fillText('Four-Season Garden', 262, 34);
  const season = seasonOf(state.day);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`🪙 ${state.coins}`, 470, 33);
  ctx.fillText(`Day ${Math.min(state.day, YEAR_DAYS)} / ${YEAR_DAYS}`, 600, 33);
  ctx.fillStyle = season.color;
  ctx.fillRect(730, 18, 16, 16);
  ctx.fillStyle = '#fff';
  ctx.fillText(`${season.name} (${season.indo})`, 754, 33);
  ctx.font = '15px sans-serif';
  ctx.fillText(state.weather === 'Rain' ? '🌧 Rain — beds watered' : state.weather === 'Cloudy' ? '☁ Cloudy' : '☀ Sunny', 930, 33);
  // End Day button.
  ctx.fillStyle = '#f2b134';
  ctx.fillRect(1064, 10, 188, 34);
  ctx.fillStyle = '#4a3410';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('End Day  (E)', 1158, 33);
  ctx.textAlign = 'left';
}

function drawLeftPanel(ctx, state) {
  panel(ctx, 8, 62, 200, 648, '');
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('TOOLS  (1–4)', 18, 82);
  const tools = ['hoe', 'seed', 'water', 'harvest'];
  tools.forEach((key, i) => {
    const y = 90 + i * 32;
    if (state.tool === key) {
      ctx.fillStyle = '#d8ecc9';
      ctx.fillRect(16, y, 184, 28);
    }
    ctx.fillStyle = '#3d3d3d';
    ctx.font = '14px sans-serif';
    ctx.fillText(`${TOOLS[key].key}  ${TOOLS[key].name}`, 24, y + 19);
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '12px sans-serif';
    ctx.fillText(TOOLS[key].indo, 150, y + 19);
  });
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('SEEDS — click to buy', 18, 240);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#8a7a5a';
  ctx.fillText('Keys 5–9 pick a seed', 18, 258);
  CROP_ORDER.forEach((key, i) => {
    const crop = CROPS[key];
    const y = 266 + i * 44;
    if (state.selectedCrop === key) {
      ctx.fillStyle = '#fff3cf';
      ctx.fillRect(16, y, 184, 40);
    }
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(30, y + 20, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(30, y + 20, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3d3d3d';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`${crop.name} ×${state.seeds[key]}`, 48, y + 17);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#8a7a5a';
    ctx.fillText(`${crop.days}d · ${crop.sell}c · fav ${crop.fav}`, 48, y + 33);
    ctx.fillStyle = '#b8860b';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`${crop.seed}c`, 168, y + 20);
  });
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('HARVEST BASKET', 18, 512);
  let totalValue = 0;
  CROP_ORDER.forEach((key, i) => {
    const n = state.harvest[key];
    totalValue += n * CROPS[key].sell;
    ctx.fillStyle = '#3d3d3d';
    ctx.font = '13px sans-serif';
    ctx.fillText(`${CROPS[key].name}`, 24, 534 + i * 20);
    ctx.textAlign = 'right';
    ctx.fillText(`×${n}`, 192, 534 + i * 20);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#f2b134';
  ctx.fillRect(16, 636, 184, 32);
  ctx.fillStyle = '#4a3410';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Sell All  (${totalValue}c)  [S]`, 108, 657);
  ctx.textAlign = 'left';
}

function drawCalendar(ctx, state) {
  panel(ctx, 1072, 62, 200, 648, '');
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText("SEASON'S CALENDAR", 1082, 82);
  SEASONS.forEach((season, s) => {
    const y = 96 + s * 44;
    ctx.fillStyle = season.color;
    ctx.fillRect(1082, y, 12, 12);
    ctx.fillStyle = '#3d3d3d';
    ctx.font = '12px sans-serif';
    ctx.fillText(season.name, 1100, y + 11);
    for (let d = 0; d < SEASON_DAYS; d += 1) {
      const dayNum = s * SEASON_DAYS + d + 1;
      const x = 1152 + d * 17;
      const isCurrent = state.day === dayNum;
      const isPast = state.day > dayNum;
      ctx.fillStyle = isCurrent ? '#f2b134' : isPast ? '#c9e0b0' : '#fff';
      ctx.strokeStyle = '#b8a888';
      ctx.fillRect(x, y, 15, 15);
      ctx.strokeRect(x + 0.5, y + 0.5, 14, 14);
      if (isCurrent) {
        ctx.fillStyle = '#4a3410';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(dayNum), x + 7, y + 11);
        ctx.textAlign = 'left';
      }
    }
  });
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('WATERING CAN  [R]', 1082, 292);
  ctx.fillStyle = '#d8e8f0';
  ctx.fillRect(1082, 300, 180, 16);
  ctx.fillStyle = '#3f7fb5';
  ctx.fillRect(1082, 300, Math.round(180 * (state.can / CAN_MAX)), 16);
  ctx.fillStyle = '#3d3d3d';
  ctx.font = '12px sans-serif';
  ctx.fillText(`${state.can} / ${CAN_MAX} — refill at the well`, 1082, 334);
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('SEASON GOAL', 1082, 366);
  const total = state.earned + state.coins;
  ctx.fillStyle = '#eee';
  ctx.fillRect(1082, 374, 180, 16);
  ctx.fillStyle = '#4d8a4a';
  ctx.fillRect(1082, 374, Math.round(180 * Math.min(1, total / GOAL_COINS)), 16);
  ctx.fillStyle = '#3d3d3d';
  ctx.font = '12px sans-serif';
  ctx.fillText(`${total} / ${GOAL_COINS} coins by Day 28`, 1082, 408);
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('GARDENER\'S NOTES', 1082, 440);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#5a5a5a';
  const notes = [
    '• Plant in its favourite',
    '  season: grows 2× faster',
    '  and harvests +1 free.',
    '• Water stays in the soil',
    '  and carries to tomorrow.',
    '• Rain waters every bed',
    '  for free. Weeds steal',
    '  a bed — hoe them out.',
  ];
  notes.forEach((line, i) => ctx.fillText(line, 1082, 460 + i * 16));
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fdf6e3';
  ctx.fillRect(340, 150, 600, 400);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(340, 150, 600, 400);
  ctx.fillStyle = accent;
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 640, 220);
  ctx.fillStyle = '#3d3d3d';
  ctx.font = '16px sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, 640, 270 + i * 30));
  ctx.textAlign = 'left';
}

export function drawHud(ctx, state) {
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(0, 54, 216, 666);
  ctx.fillRect(1064, 54, 216, 666);
  drawTopBar(ctx, state);
  drawLeftPanel(ctx, state);
  drawCalendar(ctx, state);
  if (state.toastT > 0) {
    ctx.globalAlpha = Math.min(1, state.toastT / 40);
    ctx.fillStyle = 'rgba(30, 30, 30, 0.85)';
    const w = ctx.measureText(state.toast).width + 28;
    ctx.fillRect(640 - w / 2, 668, w, 30);
    ctx.fillStyle = '#fff';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.toast, 640, 688);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }
  if (state.phase === 'title') {
    overlay(ctx, 'KEBUN NUSANTARA', [
      'Four-Season Garden — till, plant, water, harvest.',
      'Twelve beds, five crops, four seasons, 28 days.',
      'Earn 150 coins before the year ends.',
      '',
      'Click a tool, then click a bed.  1–4 tools · 5–9 seeds',
      'E ends the day · S sells the harvest · R refills the can',
      '',
      'Click anywhere to start',
    ], '#4d8a4a');
  } else if (state.phase === 'won') {
    overlay(ctx, 'HARVEST FESTIVAL!', [
      `You earned ${state.earned + state.coins} coins — goal reached!`,
      'The garden fed the whole village this year.',
      '',
      'Press Shift + Click to play again',
    ], '#f2b134');
  } else if (state.phase === 'lost') {
    overlay(ctx, 'THE YEAR ENDS', [
      `You earned ${state.earned + state.coins} of ${GOAL_COINS} coins.`,
      'The soil rests. Next spring, plant smarter:',
      'favourite seasons grow twice as fast.',
      '',
      'Press Shift + Click to play again',
    ], '#b3543f');
  }
}
