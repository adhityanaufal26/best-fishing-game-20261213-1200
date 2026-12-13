import { WATER_Y, clamp } from "./config.js";
export function createAngler() {
  return {
    x: 196, y: 282, rodTip: { x: 292, y: 196 }, bend: 0,
    state: "idle", power: 0, charging: false,
    bobber: { x: 292, y: 196, vx: 0, vy: 0, flying: false, splashed: false },
    depthIdx: 1, targetX: 760, castT: 0, particles: [],
  };
}
export function rodTipFor(angler) {
  const bend = angler.bend || 0;
  return { x: 292 + bend * 36, y: 196 + bend * 46 };
}
export function launchCast(angler, power) {
  const tip = rodTipFor(angler);
  angler.bobber = { x: tip.x, y: tip.y, vx: 260 + power * 520, vy: -240 - power * 160, flying: true, splashed: false };
  angler.state = "casting"; angler.castT = 0;
}
export function updateAngler(angler, dt, depthY) {
  const b = angler.bobber;
  if (b.flying) {
    angler.castT += dt;
    b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y >= WATER_Y + 6 && b.vy > 0) {
      b.y = WATER_Y + 6; b.flying = false; b.splashed = true; angler.state = "waiting";
      splash(angler, b.x, WATER_Y + 4, 22);
      return "splash";
    }
  } else if (angler.state === "waiting" || angler.state === "bite" || angler.state === "fight") {
    // bobber sinks toward chosen depth band, bobs gently
    const goal = depthY + Math.sin(performance.now() / 420) * 3;
    b.y += (goal - b.y) * Math.min(1, dt * 2.2);
    if (angler.state === "bite") b.y += 8;
  }
  for (const p of angler.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.life -= dt; }
  angler.particles = angler.particles.filter(p => p.life > 0);
  angler.bend = clamp(angler.bend, 0, 1);
  return null;
}
export function splash(angler, x, y, n = 16) {
  for (let i = 0; i < n; i++) {
    angler.particles.push({ x, y, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 190 - 30, life: 0.45 + Math.random() * 0.4, r: 2 + Math.random() * 3.5 });
  }
}
