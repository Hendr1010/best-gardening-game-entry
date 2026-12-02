// KEBUN NUSANTARA: the garden simulation, pure (no DOM, no drawing).
// One job: state, rules, and one-day-at-a-time growth. The same seed and
// the same inputs always produce the same garden.
import { CROPS, CROP_ORDER, PLOTS, SEASONS, SEASON_DAYS, YEAR_DAYS, GOAL_COINS, START_COINS, CAN_MAX, WATER_PER_USE, MOISTURE_PER_WATER, DRY_RATE } from './config.js';
import { mulberry32 } from './random.js';

export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_COIN = 8;
export const EVENT_DAY = 16;
export const EVENT_WEED = 32;
export const EVENT_TILL = 64;
export const EVENT_END = 128;

export function seasonOf(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / SEASON_DAYS))];
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const g = plot.crop.growth;
  if (g >= 1) return 3;
  if (g >= 0.66) return 2;
  if (g >= 0.33) return 1;
  return 0;
}

function emptyPlot() {
  return { tilled: false, crop: null, moisture: 0, weed: false };
}

export function createState(seed) {
  const random = mulberry32(seed || 1);
  const state = {
    seed: seed || 1,
    phase: 'title', // title | play | won | lost
    day: 1,
    coins: START_COINS,
    earned: 0,
    can: CAN_MAX,
    weather: 'Sunny',
    rain: false,
    seeds: { bayam: 4, cabai: 3, tomat: 3, jagung: 2, labu: 2 },
    harvest: { bayam: 0, cabai: 0, tomat: 0, jagung: 0, labu: 0 },
    plots: [],
    gardener: { x: 640, y: 620, tx: 640, ty: 620, face: 1, pour: 0, swing: 0 },
    particles: [],
    floats: [],
    toast: '',
    toastT: 0,
    selectedCrop: 'bayam',
    tool: 'seed',
    dayCoins: 0,
    soldToday: 0,
  };
  for (let i = 0; i < PLOTS.cols * PLOTS.rows; i += 1) state.plots.push(emptyPlot());
  state.random = random;
  return state;
}

export function plotAt(state, index) {
  return state.plots[index] || null;
}

export function plotRect(index) {
  const col = index % PLOTS.cols;
  const row = Math.floor(index / PLOTS.cols);
  return {
    x: PLOTS.ox + col * (PLOTS.w + PLOTS.gap),
    y: PLOTS.oy + row * (PLOTS.h + PLOTS.gap),
    w: PLOTS.w,
    h: PLOTS.h,
  };
}

function say(state, text) {
  state.toast = text;
  state.toastT = 180;
}

function burst(state, x, y, color, n) {
  for (let i = 0; i < n; i += 1) {
    state.particles.push({
      x, y,
      vx: (state.random() - 0.5) * 90,
      vy: -30 - state.random() * 70,
      life: 40 + state.random() * 30,
      max: 70,
      color,
      size: 2 + state.random() * 3,
    });
  }
  if (state.particles.length > 220) state.particles.splice(0, state.particles.length - 220);
}

function floatText(state, x, y, text, color) {
  state.floats.push({ x, y, text, color, life: 70 });
  if (state.floats.length > 24) state.floats.shift();
}

function moveGardener(state, x, y) {
  state.gardener.tx = x;
  state.gardener.ty = y;
  state.gardener.face = x >= state.gardener.x ? 1 : -1;
}

// Hoe: till untilled soil, or clear a weed. Returns an event flag.
export function tillPlot(state, index) {
  const plot = plotAt(state, index);
  if (!plot || state.phase !== 'play') return 0;
  const r = plotRect(index);
  moveGardener(state, r.x + r.w / 2, r.y + r.h + 26);
  if (plot.weed) {
    plot.weed = false;
    state.gardener.swing = 18;
    burst(state, r.x + r.w / 2, r.y + 40, '#7a9a4d', 10);
    say(state, 'Weed pulled out.');
    return EVENT_WEED;
  }
  if (plot.crop) { say(state, 'A crop already grows here.'); return 0; }
  if (plot.tilled) { say(state, 'This bed is already tilled.'); return 0; }
  plot.tilled = true;
  state.gardener.swing = 18;
  burst(state, r.x + r.w / 2, r.y + r.h - 20, '#8a6a45', 12);
  return EVENT_TILL;
}

// Plant the selected seed in a tilled, empty bed.
export function plantPlot(state, index) {
  const plot = plotAt(state, index);
  if (!plot || state.phase !== 'play') return 0;
  const key = state.selectedCrop;
  const crop = CROPS[key];
  const r = plotRect(index);
  moveGardener(state, r.x + r.w / 2, r.y + r.h + 26);
  if (!plot.tilled) { say(state, 'Till the bed with the hoe first.'); return 0; }
  if (plot.crop) { say(state, 'A crop already grows here.'); return 0; }
  if (plot.weed) { say(state, 'Pull the weed out first.'); return 0; }
  if (state.seeds[key] <= 0) { say(state, `No ${crop.name} seeds left — buy more.`); return 0; }
  state.seeds[key] -= 1;
  plot.crop = { type: key, growth: 0 };
  plot.moisture = Math.max(plot.moisture, 0.4);
  state.gardener.swing = 14;
  burst(state, r.x + r.w / 2, r.y + r.h / 2, crop.leaf, 10);
  floatText(state, r.x + r.w / 2, r.y + 30, crop.name + ' planted', '#2f6b2f');
  return EVENT_PLANT;
}

// Water a tilled bed. Water stays in the soil and carries to the next day.
export function waterPlot(state, index) {
  const plot = plotAt(state, index);
  if (!plot || state.phase !== 'play') return 0;
  const r = plotRect(index);
  moveGardener(state, r.x + r.w / 2, r.y + r.h + 26);
  if (!plot.tilled) { say(state, 'Till the bed with the hoe first.'); return 0; }
  if (state.can < WATER_PER_USE) { say(state, 'The can is empty — refill at the well.'); return 0; }
  state.can -= WATER_PER_USE;
  plot.moisture = Math.min(1, plot.moisture + MOISTURE_PER_WATER);
  state.gardener.pour = 26;
  burst(state, r.x + r.w / 2, r.y + r.h / 2, '#5db7e8', 14);
  return EVENT_WATER;
}

// Harvest a fully grown crop into the harvest basket.
export function harvestPlot(state, index) {
  const plot = plotAt(state, index);
  if (!plot || state.phase !== 'play') return 0;
  const r = plotRect(index);
  moveGardener(state, r.x + r.w / 2, r.y + r.h + 26);
  if (!plot.crop) { say(state, 'Nothing to harvest here.'); return 0; }
  if (plot.crop.growth < 1) {
    const left = Math.ceil((1 - plot.crop.growth) * CROPS[plot.crop.type].days);
    say(state, `${CROPS[plot.crop.type].name} needs about ${left} more day${left > 1 ? 's' : ''}.`);
    return 0;
  }
  const key = plot.crop.type;
  const fav = CROPS[key].fav === seasonOf(state.day).key;
  const bonus = fav ? 1 : 0;
  state.harvest[key] += 1 + bonus;
  plot.crop = null;
  plot.moisture = Math.max(0.25, plot.moisture - 0.2);
  state.gardener.swing = 16;
  burst(state, r.x + r.w / 2, r.y + r.h / 2, CROPS[key].fruit, 16);
  floatText(state, r.x + r.w / 2, r.y + 30, `+${1 + bonus} ${CROPS[key].name}${fav ? ' ★ season bonus' : ''}`, '#b35400');
  return EVENT_HARVEST;
}

export function buySeed(state, key) {
  if (state.phase !== 'play') return 0;
  const crop = CROPS[key];
  if (state.coins < crop.seed) { say(state, `Not enough coins for ${crop.name} seeds.`); return 0; }
  state.coins -= crop.seed;
  state.seeds[key] += 1;
  return EVENT_COIN;
}

export function sellAll(state) {
  if (state.phase !== 'play') return 0;
  let total = 0;
  let count = 0;
  for (const key of CROP_ORDER) {
    const n = state.harvest[key];
    if (n > 0) {
      total += n * CROPS[key].sell;
      count += n;
      state.harvest[key] = 0;
    }
  }
  if (count === 0) { say(state, 'The harvest basket is empty.'); return 0; }
  state.coins += total;
  state.earned += total;
  state.dayCoins += total;
  state.soldToday += count;
  floatText(state, 640, 120, `Sold ${count} crops for ${total} coins`, '#b8860b');
  return EVENT_COIN;
}

export function refillCan(state) {
  if (state.phase !== 'play') return 0;
  if (state.can >= CAN_MAX) { say(state, 'The can is already full.'); return 0; }
  state.can = CAN_MAX;
  moveGardener(state, 1060, 640);
  say(state, 'Watering can refilled at the well.');
  return EVENT_WATER;
}

function rollWeather(state) {
  const roll = state.random();
  if (roll < 0.22) { state.weather = 'Rain'; state.rain = true; }
  else if (roll < 0.45) { state.weather = 'Cloudy'; state.rain = false; }
  else { state.weather = 'Sunny'; state.rain = false; }
  if (state.rain) {
    for (const plot of state.plots) if (plot.tilled) plot.moisture = 1;
  }
}

// End the day cleanly: crops grow overnight, soil dries a little,
// weeds may sprout, the calendar advances. At day 28 the year ends.
export function endDay(state) {
  if (state.phase !== 'play') return 0;
  const season = seasonOf(state.day);
  for (const plot of state.plots) {
    if (plot.crop) {
      const crop = CROPS[plot.crop.type];
      const wet = plot.moisture > 0.25;
      const fav = crop.fav === season.key;
      const rate = (wet ? 1 : 0.4) * (fav ? 2 : 1) / crop.days;
      plot.crop.growth = Math.min(1, plot.crop.growth + rate);
    }
    plot.moisture = Math.max(0, plot.moisture - DRY_RATE);
    if (plot.tilled && !plot.crop && !plot.weed && state.random() < 0.12) plot.weed = true;
  }
  state.day += 1;
  state.dayCoins = 0;
  state.soldToday = 0;
  rollWeather(state);
  if (state.day > YEAR_DAYS) {
    state.phase = state.earned + state.coins >= GOAL_COINS ? 'won' : 'lost';
    return EVENT_END;
  }
  return EVENT_DAY;
}

export function startGame(state) {
  state.phase = 'play';
  rollWeather(state);
}

// Advance particles, floating texts, gardener walk and toast timers.
export function tickFx(state, dt) {
  const g = state.gardener;
  const dx = g.tx - g.x;
  const dy = g.ty - g.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 4) {
    const speed = 260 * dt;
    g.x += (dx / dist) * Math.min(speed, dist);
    g.y += (dy / dist) * Math.min(speed, dist);
  }
  if (g.pour > 0) g.pour -= 1;
  if (g.swing > 0) g.swing -= 1;
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
    p.life -= 1;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const f of state.floats) { f.y -= 0.6; f.life -= 1; }
  state.floats = state.floats.filter((f) => f.life > 0);
  if (state.toastT > 0) state.toastT -= 1;
}
