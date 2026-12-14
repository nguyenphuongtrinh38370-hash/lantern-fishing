// Lantern Fishing — boot, frame loop, clicks, keys and screenshot scenes.
// ?shot=cast|reel|shop|catch stages a real game played by an autopilot and
// sets window.__shotReady when the frame is ready to capture; ?seed= fixes it.
import { VIEW } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { createWorld, step } from './world.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '20261214');
const shotName = params.get('shot');

const world = createWorld(seed);
const audio = createAudio();
const input = createInput(canvas);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(world, input, audio, dt);
  render(ctx, world);
  input.endFrame();
  // Test probes for the local playtest driver (not part of the game UI).
  window.__phase = world.phase;
  window.__screen = world.screen;
  window.__lastCatch = world.lastCatch;
  window.__coins = world.coins;
  window.__caught = world.stats.caught;
  window.__tension = world.fight ? world.fight.tension : 0;
  window.__distance = world.fight ? world.fight.distance : 0;
  window.__castsLeft = world.castsLeft;
  requestAnimationFrame(frame);
}

if (shotName) {
  // Stage the scene first, then run the loop so the frame settles.
  stageShot(shotName, world, audio).then(() => {
    requestAnimationFrame(() => {
      render(ctx, world);
      window.__shotReady = true;
    });
    requestAnimationFrame(frame);
  });
} else {
  requestAnimationFrame(frame);
}
