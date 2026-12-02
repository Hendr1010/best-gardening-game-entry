// KEBUN NUSANTARA: staged states for the screenshots.
// One job: build the exact garden each screenshot shows — title, a
// mid-summer cover with every growth stage, a harvest moment, and the
// last day of the year — from the real simulation state, so every
// screenshot is a true render of the game's own code.
import { createState, endDay, harvestPlot, plantPlot, plotRect, seasonOf, startGame, tillPlot, waterPlot } from './world.js';

function plantAt(state, index, key, growth, moisture) {
  const plot = state.plots[index];
  plot.tilled = true;
  plot.crop = { type: key, growth };
  plot.moisture = moisture;
  void plantPlot;
}

function tillAll(state, indices) {
  for (const i of indices) state.plots[i].tilled = true;
}

// Returns { state, view } for a shot name. Unknown names fall back to 'cover'.
export function stageShot(name, seed) {
  const state = createState(seed || 1);
  const view = {};
  if (name === 'start') {
    state.phase = 'title';
    tillAll(state, [4, 5, 6, 9, 10]);
    plantAt(state, 4, 'bayam', 0.2, 0.6);
    plantAt(state, 5, 'tomat', 0.55, 0.8);
    plantAt(state, 6, 'jagung', 1, 0.5);
    plantAt(state, 10, 'cabai', 0.85, 0.7);
    state.gardener.x = 560;
    state.gardener.y = 640;
    state.gardener.tx = 560;
    state.gardener.ty = 640;
    return { state, view };
  }
  startGame(state);
  if (name === 'harvest') {
    state.day = 19;
    state.coins = 86;
    state.earned = 64;
    state.can = 64;
    state.weather = 'Sunny';
    state.rain = false;
    state.seeds = { bayam: 2, cabai: 4, tomat: 1, jagung: 3, labu: 2 };
    state.harvest = { bayam: 3, cabai: 2, tomat: 4, jagung: 1, labu: 0 };
    tillAll(state, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    plantAt(state, 0, 'tomat', 1, 0.6);
    plantAt(state, 1, 'cabai', 1, 0.7);
    plantAt(state, 2, 'bayam', 0.5, 0.8);
    plantAt(state, 3, 'jagung', 0.8, 0.5);
    plantAt(state, 4, 'labu', 0.4, 0.6);
    plantAt(state, 5, 'tomat', 0.2, 0.9);
    plantAt(state, 6, 'cabai', 0.7, 0.4);
    plantAt(state, 7, 'jagung', 1, 0.6);
    plantAt(state, 8, 'bayam', 1, 0.5);
    plantAt(state, 9, 'labu', 0.9, 0.7);
    plantAt(state, 10, 'tomat', 0.6, 0.8);
    plantAt(state, 11, 'cabai', 0.3, 0.6);
    const r = plotRect(0);
    // Stand on the grass strip below the beds so the whole gardener
    // (and the watering can) is visible, not hidden behind a bed.
    state.gardener.x = r.x + r.w / 2;
    state.gardener.y = 645;
    state.gardener.tx = state.gardener.x;
    state.gardener.ty = state.gardener.y;
    state.gardener.swing = 10;
    state.floats.push({ x: r.x + r.w / 2, y: r.y + 24, text: '+2 Tomat ★ season bonus', color: '#b35400', life: 70 });
    state.harvest.tomat = 6;
    return { state, view };
  }
  if (name === 'season') {
    state.day = 28;
    state.coins = 132;
    state.earned = 118;
    state.can = 88;
    state.weather = 'Cloudy';
    state.rain = false;
    state.seeds = { bayam: 1, cabai: 1, tomat: 2, jagung: 1, labu: 3 };
    state.harvest = { bayam: 2, cabai: 3, tomat: 2, jagung: 4, labu: 1 };
    tillAll(state, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    plantAt(state, 0, 'labu', 1, 0.5);
    plantAt(state, 1, 'labu', 0.95, 0.6);
    plantAt(state, 2, 'jagung', 1, 0.4);
    plantAt(state, 3, 'tomat', 0.85, 0.7);
    plantAt(state, 4, 'bayam', 1, 0.6);
    plantAt(state, 5, 'cabai', 1, 0.5);
    plantAt(state, 6, 'jagung', 0.7, 0.8);
    plantAt(state, 7, 'labu', 0.6, 0.6);
    plantAt(state, 8, 'tomat', 1, 0.5);
    plantAt(state, 9, 'cabai', 0.75, 0.7);
    plantAt(state, 10, 'bayam', 0.9, 0.6);
    plantAt(state, 11, 'jagung', 1, 0.5);
    state.gardener.x = 640;
    state.gardener.y = 640;
    state.gardener.tx = 640;
    state.gardener.ty = 640;
    state.gardener.pour = 12;
    return { state, view };
  }
  // Cover: mid-summer, day 12 — every growth stage visible at once,
  // watering can in hand mid-pour, full panels, calendar on Summer.
  state.day = 12;
  state.coins = 58;
  state.earned = 41;
  state.can = 76;
  state.weather = 'Sunny';
  state.rain = false;
  state.seeds = { bayam: 3, cabai: 2, tomat: 4, jagung: 2, labu: 1 };
  state.harvest = { bayam: 2, cabai: 1, tomat: 3, jagung: 0, labu: 0 };
  tillAll(state, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  plantAt(state, 0, 'bayam', 0.15, 0.7);
  plantAt(state, 1, 'cabai', 0.45, 0.8);
  plantAt(state, 2, 'tomat', 0.75, 0.6);
  plantAt(state, 3, 'jagung', 1, 0.5);
  plantAt(state, 4, 'labu', 0.25, 0.9);
  plantAt(state, 5, 'tomat', 0.55, 0.7);
  plantAt(state, 6, 'cabai', 1, 0.6);
  plantAt(state, 7, 'bayam', 0.85, 0.5);
  plantAt(state, 8, 'jagung', 0.35, 0.8);
  plantAt(state, 9, 'labu', 0.65, 0.6);
  plantAt(state, 10, 'tomat', 1, 0.7);
  plantAt(state, 11, 'cabai', 0.2, 0.9);
  const r = plotRect(6);
  // Stand on the grass strip below the beds so the whole gardener
  // (and the watering can) is visible, not hidden behind a bed.
  state.gardener.x = r.x + r.w / 2;
  state.gardener.y = 645;
  state.gardener.tx = state.gardener.x;
  state.gardener.ty = state.gardener.y;
  state.gardener.pour = 16;
  void seasonOf;
  void endDay;
  void tillPlot;
  void waterPlot;
  void harvestPlot;
  return { state, view };
}
