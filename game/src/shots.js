// Screenshot scenes behind ?shot=cast|reel|shop|catch. Each one plays the real
// rules forward from a fresh world with a fixed seed, steered by a simple
// autopilot (cast at a good spot, strike on the bite, reel while the line is
// slack and ease off when it strains), so the frame is what a real game
// looks like and the same seed always gives the same frame.
import { SCREEN_PLAY, step } from './world.js';

const SAMPLE = 1 / 60;

// Drive the world one step with a synthetic input object shaped like the
// real one: { state, reeling() }.
function drive(world, audio, dt, input) {
  step(world, input, audio, dt);
}

function fakeInput() {
  const state = {
    mouseX: 640, mouseY: 360, mouseDown: false,
    clicked: false, clickX: 0, clickY: 0,
    pressed: new Set(), held: new Set(),
  };
  return {
    state,
    reeling() { return state.mouseDown || state.held.has('Space'); },
    endFrame() { state.clicked = false; state.pressed.clear(); },
    click(x, y) { state.clicked = true; state.clickX = x; state.clickY = y; },
    // A tap: pressed for this frame only, never held (a held Space would
    // reel forever — the autopilot reels with the mouse instead).
    press(code) { state.pressed.add(code); },
    hold(on) { state.mouseDown = on; },
  };
}

async function runSteps(world, audio, input, seconds, each) {
  const steps = Math.round(seconds / SAMPLE);
  for (let i = 0; i < steps; i += 1) {
    await drive(world, audio, SAMPLE, input);
    input.endFrame();
    if (each) each(i);
  }
}

async function startGame(world, audio, input) {
  input.press('Enter');
  await runSteps(world, audio, input, 0.3);
}

async function castAt(world, audio, input, x) {
  input.click(x, 420);
  await runSteps(world, audio, input, 1.2);
}

async function waitForBite(world, audio, input) {
  for (let i = 0; i < 60 * 12; i += 1) {
    await drive(world, audio, SAMPLE, input);
    input.endFrame();
    if (world.phase === 'bite') return true;
    if (world.phase === 'idle') return false;
  }
  return false;
}

async function strike(world, audio, input) {
  input.press('Space');
  await runSteps(world, audio, input, 0.3);
}

async function reelUntil(world, audio, input, done) {
  for (let i = 0; i < 60 * 30; i += 1) {
    const f = world.fight;
    const hold = f ? f.tension < 60 && !f.running : false;
    input.hold(hold);
    await drive(world, audio, SAMPLE, input);
    input.endFrame();
    if (done(world)) return true;
    if (world.phase !== 'reeling') return false;
  }
  return false;
}

async function catchOne(world, audio, input, spotX) {
  await castAt(world, audio, input, spotX);
  if (!(await waitForBite(world, audio, input))) return false;
  await strike(world, audio, input);
  return reelUntil(world, audio, input, (w) => w.phase === 'caught');
}

async function dismissCatch(world, audio, input) {
  // Only click when a panel is actually up; a click on open water would cast.
  if (world.phase !== 'caught' && world.phase !== 'lost') return;
  input.click(640, 360);
  await runSteps(world, audio, input, 0.3);
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Scenes: cast (bobber waiting at dawn), reel (fish on the line, mid-fight),
 * shop (shop open over a log of three catches), catch (a big catch landed).
 */
export async function stageShot(name, world, audio) {
  const input = fakeInput();
  await startGame(world, audio, input);
  if (name === 'cast') {
    await castAt(world, audio, input, 760);
    await runSteps(world, audio, input, 1.0);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'reel') {
    // Land one fish first (warms the log), then play a second fish and
    // stop mid-fight, line taut, fish on the end of it.
    await catchOne(world, audio, input, 820);
    await dismissCatch(world, audio, input);
    for (let attempt = 0; attempt < 3; attempt += 1) {
      await castAt(world, audio, input, 820);
      if (!(await waitForBite(world, audio, input))) continue;
      await strike(world, audio, input);
      if (await reelUntil(world, audio, input, (w) => w.fight && w.fight.distance < 42)) {
        return { screen: SCREEN_PLAY };
      }
      await dismissCatch(world, audio, input);
    }
    return { screen: SCREEN_PLAY };
  }
  if (name === 'shop') {
    // Three real catches, then open the shop over the log.
    for (let i = 0; i < 3; i += 1) {
      await catchOne(world, audio, input, 700 + i * 90);
      await dismissCatch(world, audio, input);
    }
    input.press('KeyS');
    await runSteps(world, audio, input, 0.3);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'catch') {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      if (await catchOne(world, audio, input, 900)) return { screen: SCREEN_PLAY };
      await dismissCatch(world, audio, input);
    }
    return { screen: SCREEN_PLAY };
  }
  // Any other name: the title screen after a few seconds of water.
  await runSteps(world, audio, input, 3);
  return { screen: 'title' };
}
