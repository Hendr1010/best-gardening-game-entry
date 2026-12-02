// KEBUN NUSANTARA: game loop and screen flow.
// One job: run the simulation, draw it, and support the staged
// screenshot mode (?shot=<name>&seed=<n>) used for screenshots/.
import { VIEW } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { drawGarden } from './render.js';
import { drawHud } from './hud.js';
import { createState, tickFx } from './world.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 1);

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

let state;
let input;
const audio = createAudio();

if (shotName) {
  const staged = stageShot(shotName, seed);
  state = staged.state;
  input = { mx: -1, my: -1, hoverPlot: -1 };
} else {
  state = createState(20261202);
  input = createInput(canvas, state, (event) => audio.play(event));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') audio.toggleMute();
  });
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotName) tickFx(state, dt);
  drawGarden(ctx, state, input);
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
