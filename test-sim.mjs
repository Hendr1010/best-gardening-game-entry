// KEBUN NUSANTARA: local determinism + rules test for the pure simulation.
// Run: node test-sim.mjs — exits non-zero on any failed assertion.
import { createState, endDay, harvestPlot, plantPlot, sellAll, startGame, tillPlot, waterPlot } from './game/src/world.js';
import { CROPS } from './game/src/config.js';

let failures = 0;
function check(name, cond) {
  if (cond) console.log('ok -', name);
  else { failures += 1; console.log('FAIL -', name); }
}
function snapshot(state) {
  return JSON.stringify({
    day: state.day, coins: state.coins, earned: state.earned, can: state.can,
    weather: state.weather, seeds: state.seeds, harvest: state.harvest,
    plots: state.plots.map((p) => ({ t: p.tilled, c: p.crop, m: Math.round(p.moisture * 1000) / 1000, w: p.weed })),
  });
}

// Autopilot: till 4 beds, plant bayam + tomat + jagung + labu, water all,
// end days until everything is ready, harvest all, sell all.
function autopilot(seed) {
  const s = createState(seed);
  startGame(s);
  for (const i of [0, 1, 2, 3]) tillPlot(s, i);
  s.selectedCrop = 'bayam'; plantPlot(s, 0);
  s.selectedCrop = 'tomat'; plantPlot(s, 1);
  s.selectedCrop = 'jagung'; plantPlot(s, 2);
  s.selectedCrop = 'labu'; plantPlot(s, 3);
  for (const i of [0, 1, 2, 3]) waterPlot(s, i);
  let guard = 0;
  while (guard < 30) {
    guard += 1;
    const ready = [0, 1, 2, 3].every((i) => s.plots[i].crop && s.plots[i].crop.growth >= 1);
    if (ready) break;
    // Re-water dry beds each morning: water carries, but dries 0.18/day.
    for (const i of [0, 1, 2, 3]) {
      if (s.plots[i].crop && s.plots[i].moisture <= 0.3 && s.can >= 12) waterPlot(s, i);
    }
    if (s.can < 48) s.can = 100; // refill at the well between days
    endDay(s);
    if (s.phase !== 'play') break;
  }
  const harvested = [0, 1, 2, 3].map((i) => harvestPlot(s, i));
  sellAll(s);
  return { state: s, harvested, snapshot: snapshot(s) };
}

const a = autopilot(7);
const b = autopilot(7);
check('deterministic: two autopilot runs byte-identical', a.snapshot === b.snapshot);
check('all four beds harvested (event flags set)', a.harvested.every((e) => e > 0));
check('coins grew from selling (earned > 0)', a.state.earned > 0);
check('bayam (3d) ready before labu (7d)', (() => {
  const s = createState(3);
  startGame(s);
  for (const i of [0, 1]) tillPlot(s, i);
  s.selectedCrop = 'bayam'; plantPlot(s, 0);
  s.selectedCrop = 'labu'; plantPlot(s, 1);
  for (const i of [0, 1]) waterPlot(s, i);
  endDay(s); endDay(s); endDay(s);
  return s.plots[0].crop && s.plots[0].crop.growth >= 1 && s.plots[1].crop.growth < 1;
})());
check('favourite season grows 2x: spring bayam vs winter bayam', (() => {
  const spring = createState(5);
  startGame(spring);
  tillPlot(spring, 0);
  spring.selectedCrop = 'bayam'; plantPlot(spring, 0);
  waterPlot(spring, 0);
  endDay(spring);
  const winter = createState(5);
  startGame(winter);
  winter.day = 22; // winter
  tillPlot(winter, 0);
  winter.selectedCrop = 'bayam'; plantPlot(winter, 0);
  waterPlot(winter, 0);
  endDay(winter);
  return spring.plots[0].crop.growth > winter.plots[0].crop.growth;
})());
check('water carries between days (moisture > 0 next morning, or rain refilled it)', (() => {
  const s = createState(9);
  startGame(s);
  tillPlot(s, 0);
  waterPlot(s, 0);
  const before = s.plots[0].moisture;
  endDay(s);
  if (s.weather === 'Rain') return s.plots[0].moisture === 1;
  return before > 0.5 && s.plots[0].moisture > 0 && s.plots[0].moisture < before;
})());
check('dry bed grows slower than wet bed', (() => {
  const wet = createState(11);
  startGame(wet);
  tillPlot(wet, 0);
  wet.selectedCrop = 'cabai'; plantPlot(wet, 0);
  waterPlot(wet, 0);
  endDay(wet);
  const dry = createState(11);
  startGame(dry);
  tillPlot(dry, 0);
  dry.selectedCrop = 'cabai'; plantPlot(dry, 0);
  dry.plots[0].moisture = 0; // planting moistens to 0.4; force a truly dry bed
  endDay(dry);
  return wet.plots[0].crop.growth > dry.plots[0].crop.growth;
})());
check('harvest before ready is refused', (() => {
  const s = createState(13);
  startGame(s);
  tillPlot(s, 0);
  s.selectedCrop = 'bayam'; plantPlot(s, 0);
  return harvestPlot(s, 0) === 0 && s.plots[0].crop !== null;
})());
check('year ends at day 28 with won/lost phase', (() => {
  const s = createState(15);
  startGame(s);
  for (let d = 1; d <= 28; d += 1) endDay(s);
  return (s.phase === 'won' || s.phase === 'lost') && s.day === 29;
})());
check('cannot plant without tilling', (() => {
  const s = createState(17);
  startGame(s);
  return plantPlot(s, 0) === 0 && s.plots[0].crop === null;
})());

console.log(failures === 0 ? 'ALL OK' : `${failures} FAILED`);
process.exit(failures === 0 ? 0 : 1);
