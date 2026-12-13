import { DAY_SECONDS, DEPTHS } from "./config.js";
import { FISH } from "./fish-data.js";
export function createWorld(rng) {
  const swimmers = [];
  for (let i = 0; i < 16; i++) {
    const d = DEPTHS[i % 3];
    const pool = FISH.filter(f => f.depth === d.id);
    const f = pool[i % pool.length];
    swimmers.push({
      x: 320 + rng.range(0, 880), y: d.y + rng.range(-22, 22), depth: d.id,
      dir: i % 2 ? 1 : -1, speed: rng.range(18, 46), size: rng.range(0.7, 1.5),
      color: f.color, shape: f.shape, phase: rng.range(0, 6.28), name: f.name,
    });
  }
  const clouds = Array.from({ length: 7 }, (_, i) => ({ x: 80 + i * 180 + rng.range(-30, 30), y: 45 + rng.range(0, 110), s: rng.range(0.7, 1.4), v: rng.range(3, 9) }));
  return { swimmers, clouds, time: 0, dayLeft: DAY_SECONDS, dayTotal: DAY_SECONDS, spot: 0, weather: "Dawn calm" };
}
export function updateWorld(world, dt) {
  world.time += dt;
  world.dayLeft = Math.max(0, world.dayLeft - dt);
  for (const s of world.swimmers) {
    s.x += s.dir * s.speed * dt;
    s.phase += dt * 4;
    if (s.x > 1260) { s.x = 1260; s.dir = -1; }
    if (s.x < 300) { s.x = 300; s.dir = 1; }
  }
  for (const c of world.clouds) { c.x += c.v * dt; if (c.x > 1400) c.x = -160; }
}
export function dayLabel(world) {
  const s = Math.ceil(world.dayLeft);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
export function sunPos(world) {
  const t = 1 - world.dayLeft / world.dayTotal;
  return { x: 180 + t * 880, y: 250 - Math.sin(t * Math.PI) * 150, t };
}
