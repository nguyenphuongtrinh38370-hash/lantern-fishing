// The day on the water: spots, casting, waiting, the bite, the reel, the
// catch, the shop and the day's log. One run is three days against a coin target.
import { BAITS, DAY_CASTS, DAYS_TOTAL, REEL, RODS, SPOTS, START_COINS, TARGET_COINS, TIMES, WATER_TOP } from './config.js';
import { chooseBite, createFight, rollCatch, stepFight } from './fish.js';
import { clamp, mulberry32, pick, range } from './random.js';
import { hit } from './input.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_DAYEND = 'dayend';
export const SCREEN_FINAL = 'final';

const PHASE_IDLE = 'idle';
const PHASE_CASTING = 'casting';
const PHASE_WAITING = 'waiting';
const PHASE_BITE = 'bite';
const PHASE_REELING = 'reeling';
const PHASE_CAUGHT = 'caught';
const PHASE_LOST = 'lost';

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const world = {
    rng,
    screen: SCREEN_TITLE,
    phase: PHASE_IDLE,
    day: 1,
    timeIndex: 0,
    castsLeft: DAY_CASTS,
    coins: START_COINS,
    spotId: 'pier',
    rodId: 'bamboo',
    baitId: 'bread',
    bobber: { x: 640, y: WATER_TOP + 40, targetX: 640, castT: 0, splash: 0 },
    biteTimer: 0,
    biteWindow: 0,
    biteSpecies: null,
    fight: null,
    lastCatch: null,
    lastLoss: null,
    catches: [], // today's catches, the day's log
    allCatches: [],
    dayTotals: [],
    stats: { casts: 0, caught: 0, snapped: 0, escaped: 0, missed: 0 },
    shopOpen: false,
    shopMsg: '',
    message: '',
    messageT: 0,
    time: 0, // animation clock
    shadows: [],
    ripples: [],
    particles: [],
    flash: 0,
  };
  seedShadows(world);
  return world;
}

function seedShadows(world) {
  world.shadows = [];
  for (let i = 0; i < 7; i += 1) {
    world.shadows.push({
      x: range(world.rng, 300, 1220), y: range(world.rng, WATER_TOP + 50, 690),
      speed: range(world.rng, 12, 34) * (world.rng() < 0.5 ? 1 : -1),
      size: range(world.rng, 14, 42), wobble: range(world.rng, 0, 6.28),
      species: pick(world.rng, ['minnow', 'carp', 'perch', 'trout']),
    });
  }
}

export function currentRod(world) { return RODS.find((r) => r.id === world.rodId); }
export function currentBait(world) { return BAITS.find((b) => b.id === world.baitId); }
export function currentSpot(world) { return SPOTS.find((s) => s.id === world.spotId); }
export function currentTime(world) { return TIMES[world.timeIndex]; }
export function dayCoins(world) { return world.catches.reduce((sum, c) => sum + c.coins, 0); }

function addRipple(world, x, y, big) {
  world.ripples.push({ x, y, r: 4, max: big ? 64 : 30, alpha: 0.7 });
}

function burst(world, x, y, colour, n) {
  for (let i = 0; i < n; i += 1) {
    world.particles.push({
      x, y, vx: range(world.rng, -90, 90), vy: range(world.rng, -160, -20),
      life: range(world.rng, 0.4, 0.9), max: 0.9, colour, size: range(world.rng, 2, 5),
    });
  }
}

function startCast(world, targetX) {
  const rod = currentRod(world);
  const maxX = 1180;
  const minX = 300;
  world.bobber.targetX = clamp(targetX, minX, Math.min(maxX, 620 + 320 + rod.cast));
  world.bobber.x = 178; // rod tip
  world.bobber.y = 250;
  world.bobber.castT = 0;
  world.phase = PHASE_CASTING;
  world.message = '';
}

function landBobber(world, audio) {
  world.bobber.y = WATER_TOP + 26 + world.rng() * 10;
  world.bobber.splash = 1;
  addRipple(world, world.bobber.x, world.bobber.y, true);
  burst(world, world.bobber.x, world.bobber.y - 6, '#dff3ff', 10);
  audio.splash();
  world.phase = PHASE_WAITING;
  const bait = currentBait(world);
  world.biteTimer = range(world.rng, 1.6, 4.2) * bait.bite;
  world.biteSpecies = chooseBite(world.rng, world.spotId, world.timeIndex, bait);
}

function hookFish(world, audio) {
  world.fight = createFight(world.rng, world.biteSpecies);
  world.phase = PHASE_REELING;
  audio.startReel();
  world.message = 'Hooked! Hold to reel — ease off when the line strains.';
  world.messageT = 2.2;
}

function loseFish(world, audio, kind) {
  audio.stopReel();
  world.phase = PHASE_LOST;
  world.lastLoss = kind;
  if (kind === 'snap') { world.stats.snapped += 1; audio.snap(); world.message = 'The line snapped!'; }
  else { world.stats.escaped += 1; audio.escape(); world.message = 'It slipped away…'; }
  world.messageT = 2.0;
  world.bobber.splash = 0;
}

function landCatch(world, audio) {
  audio.stopReel();
  const spot = currentSpot(world);
  const caught = rollCatch(world.rng, world.fight.species, spot.depth);
  world.lastCatch = caught;
  world.catches.push(caught);
  world.allCatches.push(caught);
  world.coins += caught.coins;
  world.stats.caught += 1;
  world.phase = PHASE_CAUGHT;
  world.flash = 1;
  burst(world, world.bobber.x, world.bobber.y - 10, '#f7c948', 26);
  addRipple(world, world.bobber.x, world.bobber.y, true);
  audio.catch();
  setTimeout(() => audio.coin(), 350);
}

function endDay(world) {
  world.dayTotals.push({ day: world.day, fish: world.catches.length, coins: dayCoins(world) });
  if (world.day >= DAYS_TOTAL) {
    world.screen = SCREEN_FINAL;
  } else {
    world.screen = SCREEN_DAYEND;
  }
  world.shopOpen = false;
}

export function startDay(world) {
  world.day += 1;
  world.timeIndex = 0;
  world.castsLeft = DAY_CASTS;
  world.catches = [];
  world.phase = PHASE_IDLE;
  world.screen = SCREEN_PLAY;
  world.message = `Day ${world.day} — the water is waiting.`;
  world.messageT = 2.5;
}

export function resetRun(world, seed) {
  const fresh = createWorld(seed);
  Object.keys(fresh).forEach((k) => { world[k] = fresh[k]; });
  world.screen = SCREEN_TITLE;
}

function buyItem(world, audio, kind, id) {
  const list = kind === 'rod' ? RODS : BAITS;
  const item = list.find((i) => i.id === id);
  if (!item) return;
  const owned = kind === 'rod' ? world.rodId === id : world.baitId === id;
  if (owned) { world.shopMsg = `${item.name} is already yours.`; return; }
  if (world.coins < item.price) { world.shopMsg = `Not enough coins for the ${item.name} (${item.price}c).`; return; }
  world.coins -= item.price;
  if (kind === 'rod') world.rodId = id; else world.baitId = id;
  world.shopMsg = `Bought the ${item.name}!`;
  audio.buy();
}

// Buttons the renderer draws; the world answers clicks in the same coordinates.
export function buttonRects() {
  return {
    spots: SPOTS.map((s, i) => ({ id: s.id, x: 24 + i * 158, y: 664, w: 146, h: 40 })),
    shop: { x: 1128, y: 24, w: 128, h: 40 },
    shopClose: { x: 820, y: 96, w: 100, h: 36 },
    rodBuy: RODS.map((r, i) => ({ id: r.id, x: 748, y: 185 + i * 84, w: 96, h: 34 })),
    baitBuy: BAITS.map((b, i) => ({ id: b.id, x: 748, y: 447 + i * 68, w: 96, h: 34 })),
    start: { x: 490, y: 560, w: 300, h: 56 },
    next: { x: 490, y: 560, w: 300, h: 56 },
    again: { x: 490, y: 580, w: 300, h: 56 },
  };
}

export function step(world, input, audio, dt) {
  world.time += dt;
  if (world.flash > 0) world.flash = Math.max(0, world.flash - dt * 1.4);
  if (world.messageT > 0) world.messageT -= dt;
  // Ambient water life.
  for (const s of world.shadows) {
    s.x += s.speed * dt;
    s.wobble += dt * 2;
    if (s.x > 1260) { s.x = 1260; s.speed = -Math.abs(s.speed); }
    if (s.x < 260) { s.x = 260; s.speed = Math.abs(s.speed); }
  }
  for (const r of world.ripples) { r.r += 42 * dt; r.alpha -= dt * 0.9; }
  world.ripples = world.ripples.filter((r) => r.alpha > 0);
  for (const p of world.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt; }
  world.particles = world.particles.filter((p) => p.life > 0);
  if (world.bobber.splash > 0) world.bobber.splash = Math.max(0, world.bobber.splash - dt * 1.6);

  const inp = input.state;
  const clicked = inp.clicked;
  const cx = inp.clickX; const cy = inp.clickY;

  if (world.screen === SCREEN_TITLE) {
    if (clicked || inp.pressed.has('Enter') || inp.pressed.has('Space')) {
      audio.unlock();
      world.screen = SCREEN_PLAY;
      world.message = 'Click the water to cast. Watch the bobber — strike when it dips!';
      world.messageT = 3.5;
    }
    return;
  }
  if (world.screen === SCREEN_DAYEND) {
    if (clicked || inp.pressed.has('Enter')) startDay(world);
    return;
  }
  if (world.screen === SCREEN_FINAL) {
    if (clicked || inp.pressed.has('Enter')) resetRun(world, Math.floor(world.rng() * 1e9));
    return;
  }

  // --- play screen ---
  if (inp.pressed.has('KeyM')) { const m = audio.toggleMute(); world.message = m ? 'Sound off.' : 'Sound on.'; world.messageT = 1.2; }
  if (inp.pressed.has('KeyS') || inp.pressed.has('Escape')) {
    if (world.phase === PHASE_IDLE || world.phase === PHASE_CAUGHT || world.phase === PHASE_LOST) {
      world.shopOpen = !world.shopOpen;
      world.shopMsg = '';
    }
  }

  if (world.shopOpen) {
    if (clicked) {
      const b = buttonRects();
      if (hit(cx, cy, b.shopClose)) { world.shopOpen = false; }
      for (const r of b.rodBuy) if (hit(cx, cy, r)) buyItem(world, audio, 'rod', r.id);
      for (const r of b.baitBuy) if (hit(cx, cy, r)) buyItem(world, audio, 'bait', r.id);
    }
    return;
  }

  if (clicked) {
    const b = buttonRects();
    if (hit(cx, cy, b.shop)) { world.shopOpen = true; world.shopMsg = ''; return; }
    for (const s of b.spots) {
      if (hit(cx, cy, s)) {
        if (world.phase === PHASE_IDLE && world.spotId !== s.id) {
          world.spotId = s.id;
          world.message = `${currentSpot(world).name} — ${currentSpot(world).hint}`;
          world.messageT = 2.5;
        }
        return;
      }
    }
  }

  switch (world.phase) {
    case PHASE_IDLE: {
      if (world.castsLeft <= 0) { endDay(world); return; }
      if (clicked && cy > WATER_TOP + 8 && cy < 700) {
        audio.unlock();
        world.castsLeft -= 1;
        world.stats.casts += 1;
        startCast(world, cx);
      }
      break;
    }
    case PHASE_CASTING: {
      world.bobber.castT += dt * 2.2;
      const t = clamp(world.bobber.castT, 0, 1);
      const sx = 178; const sy = 250;
      const tx = world.bobber.targetX; const ty = WATER_TOP + 30;
      world.bobber.x = sx + (tx - sx) * t;
      world.bobber.y = sy + (ty - sy) * t - Math.sin(t * Math.PI) * 130;
      if (t >= 1) landBobber(world, audio);
      break;
    }
    case PHASE_WAITING: {
      world.bobber.y = WATER_TOP + 30 + Math.sin(world.time * 1.6) * 3;
      world.biteTimer -= dt;
      // A shadow drifts toward the bobber as the bite nears.
      if (world.biteTimer < 1.2) {
        const near = world.shadows[0];
        near.x += (world.bobber.x - near.x) * dt * 1.2;
        near.y += (world.bobber.y + 14 - near.y) * dt * 1.2;
      }
      if (world.biteTimer <= 0) {
        world.phase = PHASE_BITE;
        world.biteWindow = REEL.hookWindow;
        world.bobber.splash = 1;
        addRipple(world, world.bobber.x, world.bobber.y, true);
        audio.bite();
      }
      break;
    }
    case PHASE_BITE: {
      world.bobber.y = WATER_TOP + 22 + Math.sin(world.time * 22) * 4;
      world.biteWindow -= dt;
      if (clicked || inp.pressed.has('Space')) { hookFish(world, audio); break; }
      if (world.biteWindow <= 0) {
        world.stats.missed += 1;
        world.phase = PHASE_IDLE;
        world.message = 'Too slow — it took the bait and left.';
        world.messageT = 2.0;
        world.bobber.splash = 0;
      }
      break;
    }
    case PHASE_REELING: {
      const reeling = input.reeling();
      stepFight(world.fight, reeling, dt, currentRod(world).line, world.rng);
      // The fish pulls the bobber around; the line stays taut to it.
      const f = world.fight;
      world.bobber.x += ((620 + (f.distance - 50) * 4.4) - world.bobber.x) * dt * 3;
      world.bobber.y = WATER_TOP + 26 + Math.sin(world.time * 9) * (f.running ? 6 : 2);
      if (f.running && world.rng() < dt * 6) addRipple(world, world.bobber.x, world.bobber.y, false);
      if (f.tension >= REEL.maxTension) { loseFish(world, audio, 'snap'); break; }
      if (f.distance >= REEL.maxDistance) { loseFish(world, audio, 'escape'); break; }
      if (f.distance <= 0) { landCatch(world, audio); break; }
      break;
    }
    case PHASE_CAUGHT:
    case PHASE_LOST: {
      if (clicked || inp.pressed.has('Enter') || inp.pressed.has('Space')) {
        world.phase = PHASE_IDLE;
        world.timeIndex = (world.timeIndex + 1) % TIMES.length;
        if (world.castsLeft <= 0) endDay(world);
      }
      break;
    }
    default:
      break;
  }
}
