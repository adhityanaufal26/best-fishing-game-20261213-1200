import { clamp } from "./config.js";
export function createFight(fish, lineLevel = 0) {
  return {
    fish, progress: 18, tension: 42, strain: 0,
    greenLo: 36 - lineLevel * 5, greenHi: 66 + lineLevel * 5,
    surgeT: 0, surge: 0, time: 0, done: false, won: false, reelTick: 0,
  };
}
export function updateFight(fight, dt, holding, rng) {
  if (!fight || fight.done) return fight;
  fight.time += dt; fight.surgeT -= dt; fight.reelTick -= dt;
  if (fight.surgeT <= 0) {
    fight.surge = rng.range(-1, 1) * (0.5 + fight.fish.fight * 0.7);
    fight.surgeT = rng.range(0.7, 1.5);
  }
  const pull = holding ? 46 : -30;
  fight.tension = clamp(fight.tension + (pull + fight.surge * 34) * dt, 0, 100);
  const inGreen = fight.tension >= fight.greenLo && fight.tension <= fight.greenHi;
  if (inGreen) {
    fight.progress = clamp(fight.progress + (10 + (holding ? 5 : 0)) * dt, 0, 100);
    fight.strain = clamp(fight.strain - 22 * dt, 0, 100);
  } else if (fight.tension > fight.greenHi) {
    fight.strain = clamp(fight.strain + (fight.tension - fight.greenHi) * 0.9 * dt * 2.2, 0, 100);
    fight.progress = clamp(fight.progress + 2 * dt, 0, 100);
  } else {
    fight.progress = clamp(fight.progress - 7 * dt, 0, 100);
    fight.strain = clamp(fight.strain - 8 * dt, 0, 100);
  }
  if (fight.progress >= 100) { fight.done = true; fight.won = true; }
  if (fight.strain >= 100 || fight.progress <= 0 && fight.time > 4) { fight.done = true; fight.won = false; }
  return fight;
}
export function tensionLabel(fight) {
  if (fight.tension < fight.greenLo) return "TOO SLACK — HOLD!";
  if (fight.tension > fight.greenHi) return "STRAIN! RELEASE!";
  return "PERFECT — KEEP IT HERE";
}
