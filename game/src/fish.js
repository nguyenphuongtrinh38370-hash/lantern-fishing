// Fish: what lives in each water, how a hooked fish fights, and how a catch
// is valued. Species are original to Lantern Fishing.
import { REEL, SPECIES, SPOTS, TIMES } from './config.js';
import { clamp, pick, range } from './random.js';

// Pick the species that bites at this spot and time, with the equipped bait.
// Rare fish only show at their water's best time, or on a glow lure.
export function chooseBite(rng, spotId, timeIndex, bait) {
  const spot = SPOTS.find((s) => s.id === spotId);
  const time = TIMES[timeIndex];
  const bestTime = spotId === 'pier' ? 0 : spotId === 'pond' ? 1 : 2;
  let pool = [...spot.fish];
  const rareChance = bait.rare + (timeIndex === bestTime ? 0.12 : 0);
  if (rng() < rareChance) {
    const rares = pool.filter((id) => SPECIES[id].rare);
    if (rares.length > 0) return pick(rng, rares);
  }
  // At the wrong time the water's best fish hide: drop the last (best) species.
  if (timeIndex !== bestTime) pool = pool.slice(0, Math.max(1, pool.length - 1));
  void time;
  return pick(rng, pool);
}

// Roll one caught fish: species, weight, value in coins.
export function rollCatch(rng, speciesId, spotDepth) {
  const spec = SPECIES[speciesId];
  const kg = range(rng, spec.minKg, spec.maxKg) * (0.9 + spotDepth * 0.15);
  const coins = Math.max(1, Math.round(kg * spec.value));
  return { species: speciesId, name: spec.name, kg: Math.round(kg * 10) / 10, coins };
}

// A hooked fish's fight: it runs in bursts, rests, then runs again.
export function createFight(rng, speciesId) {
  const spec = SPECIES[speciesId];
  return {
    species: speciesId,
    fight: spec.fight,
    distance: 62 + rng() * 18, // how far out the fish is, 0 = landed
    tension: 18,
    runTimer: range(rng, 0.6, 1.6), // seconds until the next run starts
    running: false,
    runLeft: 0,
    tired: 0, // grows as the fight goes on; a tired fish runs less
  };
}

export function stepFight(fight, reeling, dt, lineStrength, rng) {
  // Decide whether the fish runs this frame.
  fight.runTimer -= dt;
  if (!fight.running && fight.runTimer <= 0) {
    fight.running = true;
    fight.runLeft = range(rng, 0.5, 1.1) * (1 - fight.tired * 0.4);
  }
  if (fight.running) {
    fight.runLeft -= dt;
    if (fight.runLeft <= 0) {
      fight.running = false;
      fight.runTimer = range(rng, 0.8, 2.0);
      fight.tired = Math.min(1, fight.tired + 0.25);
    }
  }
  if (reeling) {
    fight.distance -= REEL.reelSpeed * dt * (fight.running ? 0.45 : 1);
    fight.tension += REEL.tensionGain * lineStrength * dt * (fight.running ? 1.6 : 1);
  } else {
    fight.distance += REEL.escapeSpeed * dt;
    fight.tension -= REEL.tensionDrop * dt;
  }
  if (fight.running) {
    fight.distance += REEL.runSpeed * dt * fight.fight * 0.55;
    fight.tension += REEL.runTension * dt;
  }
  fight.distance = clamp(fight.distance, 0, 100);
  fight.tension = clamp(fight.tension, 0, 100);
  return fight;
}
