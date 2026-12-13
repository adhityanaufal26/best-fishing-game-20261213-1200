import { W, H, WATER_Y, DEPTHS } from "./config.js";
import { SPOTS } from "./fish-data.js";
import { sunPos } from "./world.js";
import { rodTipFor } from "./angler.js";

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function drawFishShape(ctx, x, y, size, color, dir = 1, shape = "slim", alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * size, size); ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  if (shape === "eel") {
    ctx.ellipse(0, 0, 34, 8, 0, 0, Math.PI * 2);
  } else if (shape === "round") {
    ctx.ellipse(0, 0, 26, 18, 0, 0, Math.PI * 2);
  } else if (shape === "perch") {
    ctx.ellipse(0, 0, 30, 14, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(0, 0, 32, 10, 0, 0, Math.PI * 2);
  }
  ctx.fill();
  // tail
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-44, -13); ctx.lineTo(-44, 13); ctx.closePath(); ctx.fill();
  // fin
  ctx.globalAlpha = alpha * 0.75; ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(8, -18); ctx.lineTo(14, -6); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#10222e"; ctx.beginPath(); ctx.arc(16, -3, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.beginPath(); ctx.arc(17, -4, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, state) {
  const spot = SPOTS[state.world.spot];
  const t = state.world.time;
  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, spot.sky[0]); sky.addColorStop(0.55, spot.sky[1]); sky.addColorStop(1, spot.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, WATER_Y);
  // Sun
  const sun = sunPos(state.world);
  const sg = ctx.createRadialGradient(sun.x, sun.y, 4, sun.x, sun.y, 90);
  sg.addColorStop(0, "rgba(255,240,170,0.95)"); sg.addColorStop(0.35, "rgba(255,200,90,0.55)"); sg.addColorStop(1, "rgba(255,200,90,0)");
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sun.x, sun.y, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff2b0"; ctx.beginPath(); ctx.arc(sun.x, sun.y, 26, 0, Math.PI * 2); ctx.fill();
  // Clouds
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  for (const c of state.world.clouds) {
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 52 * c.s, 17 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x + 34 * c.s, c.y + 4, 38 * c.s, 13 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x - 36 * c.s, c.y + 5, 34 * c.s, 12 * c.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant hills + lighthouse
  ctx.fillStyle = "rgba(90,70,110,0.35)";
  ctx.beginPath(); ctx.moveTo(0, WATER_Y); ctx.quadraticCurveTo(300, 250, 620, WATER_Y); ctx.quadraticCurveTo(920, 265, 1280, WATER_Y); ctx.closePath(); ctx.fill();
  // lighthouse
  ctx.fillStyle = "#fff7e6"; ctx.fillRect(1092, 208, 26, 96);
  ctx.fillStyle = "#ff6b5e"; ctx.fillRect(1092, 230, 26, 16); ctx.fillRect(1092, 262, 26, 16);
  ctx.fillStyle = "#12212e"; ctx.fillRect(1088, 194, 34, 16);
  ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.arc(1105, 202, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,224,102,0.22)"; ctx.beginPath(); ctx.moveTo(1105, 202); ctx.lineTo(980, 180); ctx.lineTo(980, 230); ctx.closePath(); ctx.fill();
  // Water
  const wat = ctx.createLinearGradient(0, WATER_Y, 0, H);
  wat.addColorStop(0, spot.water[0]); wat.addColorStop(0.45, spot.water[1]); wat.addColorStop(1, spot.water[2]);
  ctx.fillStyle = wat; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter
  ctx.fillStyle = "rgba(255,230,150,0.35)";
  for (let i = 0; i < 26; i++) {
    const gx = sun.x + Math.sin(i * 7.3 + t * 2) * 90; const gy = WATER_Y + 12 + i * 7;
    ctx.fillRect(gx, gy, 22 + (i % 4) * 8, 3);
  }
  // depth bands
  ctx.font = "bold 13px system-ui, sans-serif"; ctx.textAlign = "left";
  for (const d of DEPTHS) {
    ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(270, d.y); ctx.lineTo(1270, d.y); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = d.color; ctx.fillText(d.label, 966, d.y - 8);
    if (state.shop.owned.finder > 0 || state.shotMode) {
      const n = state.world.swimmers.filter(s => s.depth === d.id).length;
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillText("●".repeat(Math.min(5, n)), 966, d.y + 14);
    }
  }
  // underwater swimmers
  for (const s of state.world.swimmers) {
    const bob = Math.sin(s.phase) * 4;
    drawFishShape(ctx, s.x, s.y + bob, s.size, s.color, s.dir, s.shape, 0.82);
  }
  // reeds right
  ctx.strokeStyle = "#1f7a4d"; ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) {
    const rx = 1205 + i * 9; const sway = Math.sin(t * 1.4 + i) * 6;
    ctx.beginPath(); ctx.moveTo(rx, WATER_Y + 26); ctx.quadraticCurveTo(rx + sway, WATER_Y - 30, rx + sway * 1.6, WATER_Y - 62 - (i % 3) * 10); ctx.stroke();
  }
  // seaweed bottom
  ctx.strokeStyle = "rgba(60,220,170,0.5)"; ctx.lineWidth = 5;
  for (let i = 0; i < 14; i++) {
    const sx = 330 + i * 66; const sway = Math.sin(t * 1.1 + i * 1.7) * 10;
    ctx.beginPath(); ctx.moveTo(sx, H); ctx.quadraticCurveTo(sx + sway, H - 44, sx + sway * 1.4, H - 78 - (i % 4) * 12); ctx.stroke();
  }
  // waves surface
  ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = WATER_Y + Math.sin(x / 46 + t * 2.4) * 4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // Pier
  ctx.fillStyle = "#7a4a22"; ctx.fillRect(0, 300, 280, 18);
  ctx.fillStyle = "#9a6530";
  for (let x = 6; x < 280; x += 34) ctx.fillRect(x, 300, 26, 18);
  ctx.fillStyle = "#5e3717"; ctx.fillRect(36, 318, 16, 120); ctx.fillRect(150, 318, 16, 120); ctx.fillRect(248, 318, 16, 120);
  ctx.fillStyle = "#3b2410"; ctx.fillRect(0, 292, 280, 8);
  // bucket + creel on pier
  ctx.fillStyle = "#ff6b5e"; ctx.fillRect(66, 272, 30, 26); ctx.fillStyle = "#c0392b"; ctx.fillRect(66, 272, 30, 6);
  ctx.fillStyle = "#d9a441"; roundRect(ctx, 110, 276, 40, 24, 4); ctx.fill();
  ctx.strokeStyle = "#8a5a1e"; ctx.lineWidth = 2; ctx.stroke();
  // Angler
  drawAngler(ctx, state);
  // Line + bobber + hooked fish
  drawLineAndBobber(ctx, state);
  // particles
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  for (const p of state.angler.particles) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
  // ripple rings on bite / waiting
  if (state.mode === "bite" || state.mode === "waiting") {
    const b = state.angler.bobber;
    ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      const r = 14 + ((t * 40 + i * 16) % 44);
      ctx.beginPath(); ctx.ellipse(b.x, WATER_Y + 6, r, r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

function drawAngler(ctx, state) {
  const a = state.angler;
  const tip = rodTipFor(a);
  // legs / body
  ctx.fillStyle = "#1f3a5f"; ctx.fillRect(a.x - 10, a.y + 18, 9, 34); ctx.fillRect(a.x + 4, a.y + 18, 9, 34);
  ctx.fillStyle = "#ffcf4d"; roundRect(ctx, a.x - 16, a.y - 26, 34, 48, 8); ctx.fill(); // jacket
  ctx.fillStyle = "#f2b183"; ctx.beginPath(); ctx.arc(a.x + 1, a.y - 40, 13, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = "#ff6b5e"; ctx.beginPath(); ctx.arc(a.x + 1, a.y - 47, 14, Math.PI, 0); ctx.fill(); // cap
  ctx.fillRect(a.x + 1, a.y - 48, 22, 5);
  // arm to rod
  ctx.strokeStyle = "#f2b183"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(a.x + 10, a.y - 12); ctx.lineTo(a.x + 44, a.y - 26); ctx.stroke();
  // rod (bends with a.bend)
  ctx.strokeStyle = "#3b2410"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(a.x + 30, a.y - 18);
  ctx.quadraticCurveTo(a.x + 70, a.y - 78 + a.bend * 26, tip.x, tip.y); ctx.stroke();
  ctx.fillStyle = "#c0c8d0"; ctx.beginPath(); ctx.arc(a.x + 38, a.y - 24, 6, 0, Math.PI * 2); ctx.fill();
}

function drawLineAndBobber(ctx, state) {
  const a = state.angler; const tip = rodTipFor(a); const b = a.bobber;
  const showLine = ["casting", "waiting", "bite", "fight", "catch"].includes(state.mode) || state.shotMode;
  if (!showLine) return;
  ctx.strokeStyle = "rgba(255,255,255,0.92)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  const midX = (tip.x + b.x) / 2; const sag = state.mode === "fight" ? 6 : 34;
  ctx.quadraticCurveTo(midX, Math.max(tip.y, b.y) + sag, b.x, b.y);
  ctx.stroke();
  // bobber
  ctx.fillStyle = "#ff3b30"; ctx.beginPath(); ctx.arc(b.x, b.y, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(b.x, b.y - 3, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#12212e"; ctx.fillRect(b.x - 1.5, b.y - 18, 3, 10);
  // hooked fish visible on the line
  const f = state.fightFish || (state.fight && state.fight.fish);
  if ((state.mode === "fight" || state.shotMode === "cover" || state.shotMode === "fight") && f) {
    const fx = b.x + 52 + Math.sin(state.world.time * 3) * 12;
    const fy = Math.min(b.y + 34, WATER_Y + 52 + Math.sin(state.world.time * 5) * 10);
    // line continues to fish mouth
    ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(fx + 22, fy - 2); ctx.stroke();
    drawFishShape(ctx, fx, fy, 1.95, f.color, -1, f.shape, 1);
    // splashes around fish
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < 8; i++) {
      const px = fx + Math.sin(state.world.time * 6 + i * 1.9) * 42;
      const py = WATER_Y + 4 - Math.abs(Math.sin(state.world.time * 4 + i)) * 20;
      ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(fx, WATER_Y + 8, 58, 15, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (state.mode === "bite") {
    ctx.fillStyle = "#ff3b30"; ctx.font = "900 44px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("!", b.x, b.y - 34);
    ctx.fillStyle = "#ffffff"; ctx.font = "900 20px system-ui, sans-serif";
    ctx.fillText("BITE! CLICK!", b.x, b.y - 62);
  }
}
