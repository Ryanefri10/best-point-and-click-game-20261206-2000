// Pip and the Clockwork Lighthouse — boot and frame loop.
// Fixed-timestep logic (60 Hz) with a canvas scaled to the window; the
// ?shot=<start|play|puzzle|end>&seed=<n> query stages a screenshot scene
// through the game's own rules instead of starting a live session.

import { VIEW } from './config.js';
import { createWorld, step } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? '7') || 7;
const shot = params.get('shot');
const world = createWorld(seed);
window.__pnc = world;

function resize() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(VIEW.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.round(VIEW.height * scale)}px`;
  ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
}

window.addEventListener('resize', resize);
resize();
attachInput(canvas, world);

if (shot !== null) {
  stageShot(shot, world);
  render(ctx, world);
  window.__shotReady = true;
} else {
  const STEP = 1 / 60;
  let last = performance.now();
  let acc = 0;
  let frame = 0;
  const loop = (now) => {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc >= STEP) {
      step(world, STEP);
      acc -= STEP;
    }
    render(ctx, world);
    frame += 1;
    if (frame === 1) window.__shotReady = true;
    if (frame % 60 === 0 && status) {
      status.textContent =
        world.screen === 'title'
          ? 'Pip and the Clockwork Lighthouse. Click to begin.'
          : world.screen === 'win'
            ? `The beam is lit. Score ${world.winScore}.`
            : world.dialogue !== null
              ? `${world.dialogue.speaker}: ${world.dialogue.text.slice(0, Math.floor(world.dialogue.shown))}`
              : 'Pip stands in the lamp room.';
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
