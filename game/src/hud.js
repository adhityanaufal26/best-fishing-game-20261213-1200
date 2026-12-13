import { W, H, DEPTHS, COLORS } from "./config.js";
import { SPOTS, stars } from "./fish-data.js";
import { dayWorth, bestCatch, gradeFor } from "./ledger.js";
import { UPGRADES, priceFor, creelCap } from "./shop.js";
import { dayLabel } from "./world.js";
import { roundRect } from "./render.js";
import { tensionLabel } from "./fight.js";

export function pill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = "rgba(18,33,46,0.35)"; ctx.lineWidth = 2; ctx.stroke();
}
export function drawHud(ctx, state) {
  const worth = dayWorth(state.ledger);
  const n = state.ledger.catches.length;
  // top bar
  pill(ctx, 14, 12, 470, 58, "rgba(255,247,230,0.96)");
  ctx.fillStyle = COLORS.ink; ctx.textAlign = "left";
  ctx.font = "900 24px system-ui, sans-serif";
  ctx.fillText(`CATCH #${n + (state.mode === "fight" ? 1 : 0) || n}`, 28, 40);
  ctx.font = "800 19px system-ui, sans-serif";
  ctx.fillText(`🪙 ${state.shop.coins}`, 190, 40);
  ctx.fillText(`⏱ ${dayLabel(state.world)}`, 292, 40);
  ctx.font = "700 13px system-ui, sans-serif"; ctx.fillStyle = "#5a6b7a";
  ctx.fillText(`${SPOTS[state.world.spot].name} · ${state.world.weather}`, 28, 60);
  ctx.fillText(`Creel ${n}/${creelCap(state.shop)}`, 292, 60);
  // day's worth pill (always visible — required element)
  pill(ctx, 500, 12, 300, 58, "#12212e");
  ctx.fillStyle = "#ffc857"; ctx.font = "900 15px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText("DAY'S WORTH", 650, 34);
  ctx.font = "900 28px system-ui, sans-serif"; ctx.fillStyle = "#ffffff";
  ctx.fillText(`${worth} coins`, 650, 62);
  // quest pill
  pill(ctx, 816, 12, 300, 58, "rgba(255,247,230,0.96)");
  ctx.fillStyle = COLORS.ink; ctx.font = "900 14px system-ui, sans-serif";
  ctx.fillText("QUEST", 966, 32);
  ctx.font = "800 16px system-ui, sans-serif";
  const q = state.ledger.quest;
  ctx.fillText(`${q.text}  ${Math.min(q.got, q.need)}/${q.need}${q.done ? " ✓ +60" : ""}`, 966, 56);
  // depth selector
  pill(ctx, 14, 80, 330, 40, "rgba(18,33,46,0.9)");
  ctx.fillStyle = "#ffffff"; ctx.font = "800 13px system-ui, sans-serif"; ctx.textAlign = "left";
  ctx.fillText("DEPTH (W/S):", 26, 105);
  let dx = 122;
  DEPTHS.forEach((d, i) => {
    const active = i === state.angler.depthIdx;
    if (active) { roundRect(ctx, dx - 5, 88, 66, 24, 6); ctx.fillStyle = d.color; ctx.fill(); }
    ctx.fillStyle = active ? "#12212e" : "rgba(255,255,255,0.72)";
    ctx.font = "900 12px system-ui, sans-serif";
    ctx.fillText(d.label === "SURFACE" ? "SURF" : d.label, dx, 105);
    dx += 70;
  });
  drawSpotTabs(ctx, state);
  // buttons row bottom-left
  drawButton(ctx, 14, H - 58, 150, 44, "📒 LEDGER (L)", state.panel === "ledger");
  drawButton(ctx, 174, H - 58, 150, 44, "🛒 SHOP (S)", state.panel === "shop");
  drawButton(ctx, 334, H - 58, 150, 44, "? HELP (H)", state.panel === "help");
  // compact ledger strip (cover requirement) — bottom right, hidden while a full panel is open
  if (n > 0 && !state.panel) drawLedgerStrip(ctx, state);
  // power meter while charging
  if (state.angler.charging) {
    pill(ctx, 500, H - 86, 280, 52, "rgba(18,33,46,0.92)");
    ctx.fillStyle = "#ffffff"; ctx.font = "900 14px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("CAST POWER — RELEASE TO CAST", 640, H - 64);
    ctx.fillStyle = "rgba(255,255,255,0.25)"; roundRect(ctx, 520, H - 54, 240, 14, 7); ctx.fill();
    ctx.fillStyle = "#ffc857"; roundRect(ctx, 520, H - 54, 240 * state.angler.power, 14, 7); ctx.fill();
  }
  // status line
  ctx.textAlign = "center"; ctx.font = "900 21px system-ui, sans-serif";
  ctx.fillStyle = "rgba(18,33,46,0.88)";
  const msg = statusText(state);
  if (msg) {
    const w = ctx.measureText(msg).width + 36;
    pill(ctx, W / 2 - w / 2, 128, w, 36, "rgba(255,247,230,0.96)");
    ctx.fillStyle = COLORS.ink; ctx.fillText(msg, W / 2, 152);
  }
  if (state.paused) {
    ctx.fillStyle = "rgba(10,20,32,0.55)"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff"; ctx.font = "900 44px system-ui, sans-serif"; ctx.fillText("PAUSED — P to resume", W / 2, H / 2);
  }
}
function drawSpotTabs(ctx, state) {
  pill(ctx, 1128, 80, 138, 66, "rgba(18,33,46,0.88)");
  ctx.textAlign = "left"; ctx.font = "800 11.5px system-ui, sans-serif";
  SPOTS.forEach((s, i) => {
    const unlocked = state.shop.lifetime >= s.unlock;
    ctx.fillStyle = i === state.world.spot ? "#ffc857" : unlocked ? "#ffffff" : "rgba(255,255,255,0.55)";
    const label = `${i === state.world.spot ? "▸ " : unlocked ? "" : "🔒 "}${s.name.replace(" Shade", "")}${unlocked ? "" : ` ${s.unlock}`}`;
    ctx.fillText(label, 1140, 100 + i * 19);
  });
}
export function drawButton(ctx, x, y, w, h, label, active) {
  ctx.fillStyle = active ? "#ffc857" : "rgba(255,247,230,0.97)";
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = "#12212e"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "#12212e"; ctx.font = "900 16px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(label, x + w / 2, y + h / 2 + 6);
  return { x, y, w, h, label };
}
function drawLedgerStrip(ctx, state) {
  const recent = state.ledger.catches.slice(-4);
  const worth = dayWorth(state.ledger);
  pill(ctx, W - 330, H - 196, 316, 182, "rgba(255,247,230,0.97)");
  ctx.fillStyle = "#12212e"; ctx.textAlign = "left"; ctx.font = "900 16px system-ui, sans-serif";
  ctx.fillText("📒 TODAY'S LEDGER", W - 314, H - 168);
  ctx.font = "700 13px system-ui, sans-serif";
  recent.forEach((c, i) => {
    const y = H - 142 + i * 24;
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(W - 304, y - 4, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#12212e";
    ctx.fillText(`#${c.at} ${c.name} ${c.kg}kg`, W - 292, y);
    ctx.textAlign = "right"; ctx.fillText(`🪙${c.coins}`, W - 28, y); ctx.textAlign = "left";
  });
  ctx.strokeStyle = "rgba(18,33,46,0.25)"; ctx.beginPath(); ctx.moveTo(W - 314, H - 44); ctx.lineTo(W - 30, H - 44); ctx.stroke();
  ctx.font = "900 17px system-ui, sans-serif"; ctx.fillStyle = "#0e7c7b";
  ctx.fillText(`Day's worth: ${worth} coins`, W - 314, H - 22);
}
export function statusText(state) {
  switch (state.mode) {
    case "idle": return state.angler.charging ? "" : "HOLD mouse / SPACE to charge cast · W/S depth";
    case "casting": return "Cast away…";
    case "waiting": return "Waiting for a bite… watch the bobber";
    case "bite": return "BITE! Click / SPACE now!";
    case "fight": return "FIGHT! Hold & release to stay in the GREEN";
    case "catch": return state.lastCatch ? `Caught ${state.lastCatch.name}!` : "";
    case "snap": return "Line snapped! Cast again";
    default: return "";
  }
}
export function drawFightPanel(ctx, state) {
  const f = state.fight; if (!f) return;
  const x = 310, y = 448, w = 620, h = 138;
  pill(ctx, x, y, w, h, "rgba(18,33,46,0.94)");
  ctx.textAlign = "left"; ctx.fillStyle = "#ffffff";
  ctx.font = "900 20px system-ui, sans-serif";
  ctx.fillText(`🎣 FIGHTING: ???  (land it to reveal)`, x + 20, y + 30);
  ctx.font = "800 14px system-ui, sans-serif"; ctx.fillStyle = "#ffd166";
  ctx.fillText(tensionLabel(f), x + 20, y + 52);
  // tension bar
  const bx = x + 20, bw = w - 40, by = y + 62;
  ctx.fillStyle = "#3a4a5a"; roundRect(ctx, bx, by, bw, 22, 8); ctx.fill();
  ctx.fillStyle = "#ff6b5e"; roundRect(ctx, bx + bw * f.greenHi / 100, by, bw * (100 - f.greenHi) / 100, 22, 8); ctx.fill();
  ctx.fillStyle = "#2ecc71"; ctx.fillRect(bx + bw * f.greenLo / 100, by, bw * (f.greenHi - f.greenLo) / 100, 22);
  ctx.fillStyle = "#ffffff"; ctx.font = "900 12px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText("GREEN ZONE", bx + bw * (f.greenLo + f.greenHi) / 200, by + 15);
  // marker
  const mx = bx + bw * f.tension / 100;
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(mx, by - 8); ctx.lineTo(mx - 8, by - 20); ctx.lineTo(mx + 8, by - 20); ctx.closePath(); ctx.fill();
  ctx.fillRect(mx - 2, by - 2, 4, 26);
  ctx.textAlign = "right"; ctx.font = "800 12px system-ui, sans-serif"; ctx.fillStyle = "#ffffff";
  ctx.fillText("◀ SLACK · TENSION · STRAIN ▶", bx + bw, y + 52);
  ctx.textAlign = "left";
  // progress + strain
  ctx.fillText(`REEL PROGRESS ${Math.round(f.progress)}%`, bx, y + 106);
  ctx.fillStyle = "rgba(255,255,255,0.25)"; roundRect(ctx, bx + 170, y + 94, 180, 12, 6); ctx.fill();
  ctx.fillStyle = "#38bdf8"; roundRect(ctx, bx + 170, y + 94, 180 * f.progress / 100, 12, 6); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.fillText(`STRAIN ${Math.round(f.strain)}%`, bx + 370, y + 106);
  ctx.fillStyle = "rgba(255,255,255,0.25)"; roundRect(ctx, bx + 460, y + 94, 100, 12, 6); ctx.fill();
  ctx.fillStyle = f.strain > 65 ? "#ff3b30" : "#ffc857"; roundRect(ctx, bx + 460, y + 94, 100 * f.strain / 100, 12, 6); ctx.fill();
}
export function drawCatchCard(ctx, state) {
  const c = state.lastCatch; if (!c) return;
  const x = 440, y = 190, w = 400, h = 210;
  pill(ctx, x, y, w, h, "#fff7e6");
  ctx.strokeStyle = "#ffc857"; ctx.lineWidth = 5; roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.textAlign = "center"; ctx.fillStyle = "#0e7c7b"; ctx.font = "900 20px system-ui, sans-serif";
  ctx.fillText(`🎉 CATCH #${state.ledger.catches.length}!`, x + w / 2, y + 36);
  ctx.fillStyle = "#12212e"; ctx.font = "900 30px system-ui, sans-serif";
  ctx.fillText(c.name, x + w / 2, y + 76);
  ctx.font = "900 22px system-ui, sans-serif"; ctx.fillStyle = "#e8a317";
  ctx.fillText(stars(c.stars), x + w / 2, y + 108);
  ctx.fillStyle = "#12212e"; ctx.font = "800 20px system-ui, sans-serif";
  ctx.fillText(`${c.kg} kg   ·   🪙 ${c.coins} coins`, x + w / 2, y + 140);
  ctx.font = "700 14px system-ui, sans-serif"; ctx.fillStyle = "#5a6b7a";
  ctx.fillText(`Day's worth now ${dayWorth(state.ledger)} coins · click to continue`, x + w / 2, y + 172);
}
export function drawLedgerPanel(ctx, state) {
  const x = 240, y = 90, w = 800, h = 520;
  pill(ctx, x, y, w, h, "#fff7e6");
  ctx.textAlign = "left"; ctx.fillStyle = "#12212e"; ctx.font = "900 28px system-ui, sans-serif";
  ctx.fillText("📒 DAWN LEDGER — Today's Catch", x + 28, y + 44);
  ctx.font = "800 15px system-ui, sans-serif"; ctx.fillStyle = "#5a6b7a";
  const q = state.ledger.quest;
  ctx.fillText(`Quest: ${q.text} — ${Math.min(q.got, q.need)}/${q.need}${q.done ? " ✓ DONE +60" : ` (reward 60)`} · ${SPOTS[state.world.spot].name}`, x + 28, y + 72);
  // header row
  ctx.fillStyle = "#12212e"; roundRect(ctx, x + 20, y + 86, w - 40, 30, 8); ctx.fill();
  ctx.fillStyle = "#ffc857"; ctx.font = "900 14px system-ui, sans-serif";
  ctx.fillText("#", x + 36, y + 107); ctx.fillText("SPECIES", x + 70, y + 107);
  ctx.fillText("WEIGHT", x + 330, y + 107); ctx.fillText("RARITY", x + 440, y + 107);
  ctx.fillText("DEPTH", x + 570, y + 107); ctx.fillText("VALUE", x + 680, y + 107);
  ctx.font = "700 16px system-ui, sans-serif";
  state.ledger.catches.slice(0, 11).forEach((c, i) => {
    const ry = y + 140 + i * 30;
    if (i % 2 === 0) { ctx.fillStyle = "rgba(18,33,46,0.06)"; ctx.fillRect(x + 20, ry - 20, w - 40, 28); }
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(x + 42, ry - 5, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#12212e";
    ctx.fillText(`${c.at}`, x + 36, ry);
    ctx.fillText(c.name, x + 70, ry);
    ctx.fillText(`${c.kg} kg`, x + 330, ry);
    ctx.fillStyle = "#e8a317"; ctx.fillText(stars(c.stars), x + 440, ry);
    ctx.fillStyle = "#12212e"; ctx.fillText(c.depth.toUpperCase(), x + 570, ry);
    ctx.textAlign = "right"; ctx.fillText(`🪙 ${c.coins}`, x + w - 36, ry); ctx.textAlign = "left";
  });
  if (!state.ledger.catches.length) { ctx.fillStyle = "#5a6b7a"; ctx.fillText("No catches yet — cast your line!", x + 36, y + 150); }
  ctx.strokeStyle = "rgba(18,33,46,0.3)"; ctx.beginPath(); ctx.moveTo(x + 24, y + h - 84); ctx.lineTo(x + w - 24, y + h - 84); ctx.stroke();
  ctx.font = "900 22px system-ui, sans-serif"; ctx.fillStyle = "#0e7c7b";
  ctx.fillText(`TOTAL DAY'S WORTH: ${dayWorth(state.ledger)} coins`, x + 28, y + h - 48);
  ctx.font = "700 14px system-ui, sans-serif"; ctx.fillStyle = "#5a6b7a";
  const b = bestCatch(state.ledger);
  ctx.fillText(b ? `Best fish: ${b.name} (${b.kg} kg, ${b.coins} coins) · Press L / click LEDGER to close` : "Press L to close", x + 28, y + h - 22);
}
export function drawShopPanel(ctx, state) {
  const x = 240, y = 90, w = 800, h = 520;
  pill(ctx, x, y, w, h, "#fff7e6");
  ctx.textAlign = "left"; ctx.fillStyle = "#12212e"; ctx.font = "900 28px system-ui, sans-serif";
  ctx.fillText("🛒 PIER SHOP", x + 28, y + 44);
  ctx.font = "900 20px system-ui, sans-serif"; ctx.fillStyle = "#b7791f";
  ctx.fillText(`Balance: 🪙 ${state.shop.coins} coins`, x + 28, y + 76);
  ctx.font = "700 14px system-ui, sans-serif"; ctx.fillStyle = "#5a6b7a";
  ctx.fillText(`Lifetime earned: ${state.shop.lifetime} · Mangrove unlocks at 120 · Deep Reef at 350`, x + 300, y + 76);
  // sell button
  const worth = dayWorth(state.ledger);
  ctx.fillStyle = worth > 0 ? "#0e7c7b" : "#9aa7b1"; roundRect(ctx, x + 28, y + 92, w - 56, 48, 10); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "900 20px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(worth > 0 ? `SELL TODAY'S CATCH  →  +${worth} COINS  (click / Enter)` : "SELL CATCH — creel is empty", x + w / 2, y + 123);
  ctx.textAlign = "left";
  state.shopRects = [];
  UPGRADES.forEach((u, i) => {
    const uy = y + 160 + i * 74;
    const lvl = state.shop.owned[u.id] || 0;
    const price = priceFor(state.shop, u);
    ctx.fillStyle = "rgba(18,33,46,0.06)"; roundRect(ctx, x + 24, uy, w - 48, 62, 10); ctx.fill();
    ctx.fillStyle = "#12212e"; ctx.font = "900 24px system-ui, sans-serif";
    ctx.fillText(u.icon, x + 44, uy + 40);
    ctx.font = "900 19px system-ui, sans-serif";
    ctx.fillText(`${u.name}  ${lvl ? `Lv${lvl} ${"●".repeat(lvl)}${"○".repeat(3 - lvl)}` : ""}`, x + 84, uy + 28);
    ctx.font = "700 14px system-ui, sans-serif"; ctx.fillStyle = "#5a6b7a";
    ctx.fillText(u.desc, x + 84, uy + 50);
    // buy button
    const bx = x + w - 210, by = uy + 12;
    const afford = state.shop.coins >= price && lvl < 3;
    ctx.fillStyle = lvl >= 3 ? "#9aa7b1" : afford ? "#ffc857" : "#e5d9bd";
    roundRect(ctx, bx, by, 170, 38, 9); ctx.fill();
    ctx.strokeStyle = "#12212e"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#12212e"; ctx.font = "900 16px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(lvl >= 3 ? "MAX ✓" : `BUY 🪙 ${price}`, bx + 85, by + 25);
    ctx.textAlign = "left";
    state.shopRects.push({ x: bx, y: by, w: 170, h: 38, id: u.id });
  });
  if (state.shop.message) {
    ctx.fillStyle = "#0e7c7b"; ctx.font = "900 16px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(state.shop.message, x + w / 2, y + h - 18);
  }
}
export function drawHelp(ctx, state) {
  const x = 290, y = 110, w = 700, h = 460;
  pill(ctx, x, y, w, h, "#fff7e6");
  ctx.textAlign = "left"; ctx.fillStyle = "#12212e"; ctx.font = "900 26px system-ui, sans-serif";
  ctx.fillText("HOW TO FISH — SALTLINE: Dawn Ledger", x + 26, y + 42);
  ctx.font = "700 16px system-ui, sans-serif";
  const lines = [
    "🎣 CAST: hold Mouse / SPACE to charge power, release to cast.",
    "↕ DEPTH: W/S or ↑/↓ chooses SURFACE / MID / DEEP before casting.",
    "❗ BITE: when the bobber dips and “!” shows, click / SPACE fast.",
    "💪 FIGHT: hold & release to keep tension in the GREEN zone.",
    "     Too high = line strain. Too low = fish escapes. Fill REEL to land it.",
    "📒 LEDGER (L): every catch is counted with weight, stars & coin value.",
    "🛒 SHOP (S): sell the day's catch, buy line / lure / finder / creel upgrades.",
    "🗺 SPOTS: earn coins to unlock Mangrove Shade (120) & Deep Reef (350).",
    "     Press 1 / 2 / 3 to travel. Each spot hides different species.",
    "⏱ DAY: 3 minutes per day. At sunset you get a grade — start a new day,",
    "     upgrades carry over. Best day's worth is remembered.",
    "⌨ P/Esc pause · M mute · H help · Enter sell in shop.",
  ];
  lines.forEach((l, i) => ctx.fillText(l, x + 28, y + 84 + i * 29));
}
export function drawTitle(ctx, state) {
  ctx.fillStyle = "rgba(10,24,38,0.42)"; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffc857"; ctx.font = "900 26px system-ui, sans-serif";
  ctx.fillText("🎣  A 3-MINUTE DAWN FISHING LEDGER  🎣", W / 2, 150);
  ctx.fillStyle = "#ffffff"; ctx.font = "900 92px system-ui, sans-serif";
  ctx.strokeStyle = "#12212e"; ctx.lineWidth = 10;
  ctx.strokeText("SALTLINE", W / 2, 246); ctx.fillText("SALTLINE", W / 2, 246);
  ctx.font = "900 40px system-ui, sans-serif"; ctx.fillStyle = "#ffe9a8";
  ctx.strokeText("Dawn Ledger", W / 2, 296); ctx.fillText("Dawn Ledger", W / 2, 296);
  pill(ctx, W / 2 - 360, 330, 720, 110, "rgba(255,247,230,0.97)");
  ctx.fillStyle = "#12212e"; ctx.font = "800 19px system-ui, sans-serif";
  ctx.fillText("Cast · Hook the bite · Win the fight · Ledger every catch · Sell & upgrade", W / 2, 366);
  ctx.font = "700 16px system-ui, sans-serif"; ctx.fillStyle = "#41556a";
  ctx.fillText("Hold Mouse/SPACE to cast · W/S depth · keep tension in the GREEN", W / 2, 394);
  ctx.fillText(state.bestWorth ? `Best day's worth so far: ${state.bestWorth} coins` : "12+ species · 3 spots · daily quest · shop upgrades", W / 2, 420);
  const pulse = 1 + Math.sin(state.world.time * 3) * 0.04;
  ctx.save(); ctx.translate(W / 2, 500); ctx.scale(pulse, pulse);
  ctx.fillStyle = "#ff6b5e"; roundRect(ctx, -170, -32, 340, 64, 14); ctx.fill();
  ctx.strokeStyle = "#12212e"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.font = "900 26px system-ui, sans-serif";
  ctx.fillText("▶  CLICK TO START", 0, 9);
  ctx.restore();
  ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.font = "700 14px system-ui, sans-serif";
  ctx.fillText("Keyboard + mouse · H help · P pause · M mute", W / 2, 560);
}
export function drawDayEnd(ctx, state) {
  ctx.fillStyle = "rgba(10,24,38,0.62)"; ctx.fillRect(0, 0, W, H);
  const x = 340, y = 120, w = 600, h = 440;
  pill(ctx, x, y, w, h, "#fff7e6");
  ctx.textAlign = "center"; ctx.fillStyle = "#12212e";
  ctx.font = "900 32px system-ui, sans-serif"; ctx.fillText("🌅 DAY COMPLETE", x + w / 2, y + 52);
  const worth = dayWorth(state.ledger); const n = state.ledger.catches.length;
  const grade = gradeFor(worth, n);
  ctx.font = "900 84px system-ui, sans-serif"; ctx.fillStyle = grade === "S" ? "#e8a317" : "#0e7c7b";
  ctx.fillText(grade, x + w / 2, y + 150);
  ctx.font = "800 20px system-ui, sans-serif"; ctx.fillStyle = "#12212e";
  const b = bestCatch(state.ledger);
  ctx.fillText(`Catches: ${n}   ·   Day's worth: ${worth} coins`, x + w / 2, y + 196);
  ctx.fillText(b ? `Best fish: ${b.name} — ${b.kg} kg (${b.coins} coins)` : "Best fish: —", x + w / 2, y + 230);
  ctx.fillText(`Quest: ${state.ledger.quest.done ? "COMPLETE ✓" : `${state.ledger.quest.got}/${state.ledger.quest.need}`}`, x + w / 2, y + 264);
  ctx.fillText(`Best day ever: ${Math.max(state.bestWorth, worth)} coins`, x + w / 2, y + 298);
  ctx.font = "700 15px system-ui, sans-serif"; ctx.fillStyle = "#5a6b7a";
  ctx.fillText("Upgrades and coins carry into the next dawn.", x + w / 2, y + 330);
  ctx.fillStyle = "#ff6b5e"; roundRect(ctx, x + w / 2 - 170, y + 352, 340, 56, 12); ctx.fill();
  ctx.strokeStyle = "#12212e"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.font = "900 22px system-ui, sans-serif";
  ctx.fillText("▶  START NEW DAY", x + w / 2, y + 388);
}
