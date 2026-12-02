// KEBUN NUSANTARA: keyboard and mouse input.
// One job: turn pointer and key presses into game actions, and report
// where the pointer is so the render can hover-highlight a bed.
import { CROP_ORDER, PLOTS, SIDEBAR, TOPBAR } from './config.js';
import { buySeed, endDay, harvestPlot, plantPlot, plotRect, refillCan, sellAll, startGame, tillPlot, waterPlot } from './world.js';

export function createInput(canvas, state, onEvent) {
  const input = { mx: -1, my: -1, hoverPlot: -1 };

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function plotIndexAt(x, y) {
    for (let i = 0; i < PLOTS.cols * PLOTS.rows; i += 1) {
      const r = plotRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return -1;
  }

  function useTool(index) {
    let event = 0;
    if (state.tool === 'hoe') event = tillPlot(state, index);
    else if (state.tool === 'seed') event = plantPlot(state, index);
    else if (state.tool === 'water') event = waterPlot(state, index);
    else if (state.tool === 'harvest') event = harvestPlot(state, index);
    if (event) onEvent(event);
  }

  function wellAt(x, y) {
    return x >= 1010 && x <= 1064 && y >= 600 && y <= 664;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPos(event);
    input.mx = p.x;
    input.my = p.y;
    input.hoverPlot = state.phase === 'play' ? plotIndexAt(p.x, p.y) : -1;
  });

  canvas.addEventListener('click', (event) => {
    const p = canvasPos(event);
    if (state.phase === 'title') { startGame(state); onEvent(16); return; }
    if (state.phase === 'won' || state.phase === 'lost') {
      const fresh = event.shiftKey;
      if (fresh) { location.reload(); }
      return;
    }
    // End Day button (top bar, right).
    if (p.x >= 1064 && p.x <= 1252 && p.y >= 10 && p.y <= 44) {
      const e = endDay(state);
      if (e) onEvent(e);
      return;
    }
    // Sell All button (left sidebar bottom, drawn at y 636..668).
    if (p.x >= 16 && p.x <= 200 && p.y >= 636 && p.y <= 668) {
      const e = sellAll(state);
      if (e) onEvent(e);
      return;
    }
    // Seed shop rows (left sidebar, drawn at y 266 + i*44, 40 tall).
    if (p.x >= 16 && p.x <= 200 && p.y >= 266 && p.y <= 486) {
      const row = Math.floor((p.y - 266) / 44);
      if (row >= 0 && row < CROP_ORDER.length) {
        const e = buySeed(state, CROP_ORDER[row]);
        if (e) onEvent(e);
        return;
      }
    }
    // Tool buttons (left sidebar top, drawn at y 90 + i*32, 28 tall).
    if (p.x >= 16 && p.x <= 200 && p.y >= 90 && p.y <= 218) {
      const row = Math.floor((p.y - 90) / 32);
      const tools = ['hoe', 'seed', 'water', 'harvest'];
      if (row >= 0 && row < tools.length) state.tool = tools[row];
      return;
    }
    // Well: refill the watering can.
    if (wellAt(p.x, p.y)) {
      const e = refillCan(state);
      if (e) onEvent(e);
      return;
    }
    // A garden bed.
    const index = plotIndexAt(p.x, p.y);
    if (index >= 0) useTool(index);
  });

  window.addEventListener('keydown', (event) => {
    if (state.phase === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      startGame(state);
      onEvent(16);
      return;
    }
    if (state.phase !== 'play') return;
    if (event.key === '1') state.tool = 'hoe';
    else if (event.key === '2') state.tool = 'seed';
    else if (event.key === '3') state.tool = 'water';
    else if (event.key === '4') state.tool = 'harvest';
    else if (event.key === 'e' || event.key === 'E') { const e = endDay(state); if (e) onEvent(e); }
    else if (event.key === 's' || event.key === 'S') { const e = sellAll(state); if (e) onEvent(e); }
    else if (event.key === 'r' || event.key === 'R') { const e = refillCan(state); if (e) onEvent(e); }
    else if (event.key >= '5' && event.key <= '9') {
      const crop = CROP_ORDER[Number(event.key) - 5];
      if (crop) { state.selectedCrop = crop; state.tool = 'seed'; }
    }
    void TOPBAR;
    void SIDEBAR;
  });

  return input;
}
