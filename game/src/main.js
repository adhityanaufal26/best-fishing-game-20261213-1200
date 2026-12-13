import { W, H, DEPTHS, clamp } from "./config.js";
import { makeRng, seedFromUrl } from "./rng.js";
import { AudioSynth } from "./audio.js";
import { fishFor, SPOTS } from "./fish-data.js";
import { createWorld, updateWorld } from "./world.js";
import { createAngler, launchCast, updateAngler, splash } from "./angler.js";
import { createFight, updateFight } from "./fight.js";
import { createLedger, addCatch, dayWorth } from "./ledger.js";
import { createShop, buyUpgrade, creelCap } from "./shop.js";
import { drawScene } from "./render.js";
import { drawHud, drawFightPanel, drawCatchCard, drawLedgerPanel, drawShopPanel, drawHelp, drawTitle, drawDayEnd } from "./hud.js";
import { attachInput, hit } from "./input.js";
import { shotMode, applyShot } from "./shots.js";

const canvas = document.getElementById("game");
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext("2d");
const rng = makeRng(seedFromUrl());
const audio = new AudioSynth();

const state = {
  screen: "title", mode: "idle", panel: null, paused: false,
  world: createWorld(rng), angler: createAngler(),
  ledger: createLedger(rng), shop: createShop(),
  fight: null, fightFish: null, lastCatch: null,
  waitT: 0, biteT: 0, catchT: 0, snapT: 0, bestWorth: 0,
  shotMode: null, shopRects: [], day: 1, questPaid: false,
};
applyShot(state, shotMode());
window.__saltline = state; // test hook for headless play-tests

function depthY() { return DEPTHS[state.angler.depthIdx].y; }
function startDay(keepProgress) {
  const worth = dayWorth(state.ledger);
  state.bestWorth = Math.max(state.bestWorth, worth);
  if (!keepProgress) { state.shop = createShop(); }
  state.ledger = createLedger(rng);
  state.world.dayLeft = state.world.dayTotal;
  state.mode = "idle"; state.panel = null; state.fight = null; state.fightFish = null;
  state.lastCatch = null; state.angler = createAngler(); state.questPaid = false;
  state.screen = "play";
}
function tryHook() {
  if (state.mode !== "bite") return;
  const lure = state.shop.owned.lure || 0;
  const fish = fishFor(state.world.spot, DEPTHS[state.angler.depthIdx].id, rng, lure);
  state.fightFish = fish;
  state.fight = createFight(fish, state.shop.owned.line || 0);
  state.mode = "fight"; state.angler.state = "fight"; state.angler.bend = 0.7;
  splash(state.angler, state.angler.bobber.x, 344, 18);
  audio.splash();
}
function landFish() {
  const fish = state.fightFish;
  addCatch(state.ledger, fish);
  state.lastCatch = state.ledger.catches[state.ledger.catches.length - 1];
  if (state.ledger.quest.done && !state.questPaid) {
    state.questPaid = true; state.shop.coins += state.ledger.quest.reward; state.shop.lifetime += state.ledger.quest.reward;
  }
  state.mode = "catch"; state.catchT = 0; state.angler.bend = 0.15;
  audio.catchJingle(); setTimeout(() => audio.coin(), 350);
  splash(state.angler, 330, 330, 20);
}
function snapLine() {
  state.mode = "snap"; state.snapT = 0; state.angler.bend = 0;
  state.fight = null; state.fightFish = null; audio.snap();
}
function endFightCheck() {
  if (state.fight && state.fight.done) {
    if (state.fight.won) landFish(); else snapLine();
  }
}
function sellCatch() {
  const worth = dayWorth(state.ledger);
  if (worth <= 0) { state.shop.message = "Creel is empty — catch something first!"; return; }
  state.shop.coins += worth; state.shop.lifetime += worth;
  state.ledger.catches = []; state.shop.message = `Sold! +${worth} coins. Balance ${state.shop.coins}.`;
  audio.coin();
}
function togglePanel(p) { state.panel = state.panel === p ? null : p; }
function travel(spotIdx) {
  const s = SPOTS[spotIdx];
  if (!s) return;
  if (state.shop.lifetime < s.unlock) { state.shop.message = `${s.name} unlocks at ${s.unlock} lifetime coins`; return; }
  state.world.spot = spotIdx;
}

const BUTTONS = {
  ledger: { x: 14, y: H - 58, w: 150, h: 44 },
  shop: { x: 174, y: H - 58, w: 150, h: 44 },
  help: { x: 334, y: H - 58, w: 150, h: 44 },
};
function onDown(x, y) {
  audio.ensure();
  if (state.shotMode) return; // staged screenshots stay frozen
  if (state.screen === "title") { state.screen = "play"; return; }
  if (state.screen === "dayend") { state.day += 1; startDay(true); return; }
  if (hit(x, y, BUTTONS.ledger)) return togglePanel("ledger");
  if (hit(x, y, BUTTONS.shop)) return togglePanel("shop");
  if (hit(x, y, BUTTONS.help)) return togglePanel("help");
  if (state.panel === "shop") {
    if (y >= 182 && y <= 230 && x >= 268 && x <= 1012) return sellCatch();
    for (const r of state.shopRects || []) {
      if (hit(x, y, r)) { const res = buyUpgrade(state.shop, r.id); state.shop.message = res.msg; if (res.ok) audio.coin(); return; }
    }
    return;
  }
  if (state.panel) { state.panel = null; return; }
  if (state.mode === "catch") { state.mode = "idle"; state.lastCatch = null; return; }
  if (state.mode === "bite") return tryHook();
  if (state.mode === "idle") {
    if (state.ledger.catches.length >= creelCap(state.shop)) { state.panel = "shop"; state.shop.message = "Creel full! Sell your catch."; return; }
    state.angler.charging = true; state.angler.power = 0;
  }
}
function onUp() {
  if (state.shotMode) return;
  if (state.angler.charging) {
    state.angler.charging = false;
    launchCast(state.angler, Math.max(0.18, state.angler.power));
    state.mode = "casting"; audio.cast();
  }
}
function onKey(code, down) {
  if (state.shotMode) return;
  if (!down) {
    if (code === "Space") onUp();
    return;
  }
  audio.ensure();
  if (state.screen === "title" && (code === "Space" || code === "Enter")) { state.screen = "play"; return; }
  if (state.screen === "dayend" && (code === "Space" || code === "Enter")) { state.day += 1; startDay(true); return; }
  switch (code) {
    case "KeyW": case "ArrowUp": state.angler.depthIdx = clamp(state.angler.depthIdx - 1, 0, 2); break;
    case "KeyS": case "ArrowDown":
      // S opens shop when idle-panel context, else depth down with Shift-less conflict: S = shop per spec, ArrowDown = depth
      if (code === "KeyS") togglePanel("shop"); else state.angler.depthIdx = clamp(state.angler.depthIdx + 1, 0, 2);
      break;
    case "KeyL": togglePanel("ledger"); break;
    case "KeyH": togglePanel("help"); break;
    case "KeyP": case "Escape": if (state.panel) state.panel = null; else state.paused = !state.paused; break;
    case "KeyM": audio.toggleMute(); break;
    case "Enter": if (state.panel === "shop") sellCatch(); break;
    case "Digit1": travel(0); break;
    case "Digit2": travel(1); break;
    case "Digit3": travel(2); break;
    case "Space":
      if (state.mode === "bite") tryHook();
      else if (state.mode === "catch") { state.mode = "idle"; state.lastCatch = null; }
      else if (state.mode === "idle" && !state.panel) { state.angler.charging = true; state.angler.power = 0; }
      break;
  }
}
const input = attachInput(canvas, { onDown, onUp, onKey });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!state.paused && state.screen === "play" && !state.shotMode) update(dt);
  else if (state.shotMode) { state.world.time += dt * 0.25; } // gentle shimmer, state frozen
  draw();
  requestAnimationFrame(frame);
}
function update(dt) {
  updateWorld(state.world, dt);
  if (state.world.dayLeft <= 0) { state.screen = "dayend"; return; }
  const holding = input.down || input.keys.has("Space");
  if (state.angler.charging) state.angler.power = clamp(state.angler.power + dt * 0.85, 0, 1);
  const ev = updateAngler(state.angler, dt, depthY());
  if (ev === "splash") {
    state.mode = "waiting";
    const lure = state.shop.owned.lure || 0;
    state.waitT = rng.range(1.4, 3.6) * (lure ? 0.65 : 1);
    audio.splash();
  }
  if (state.mode === "waiting") {
    state.waitT -= dt;
    if (state.waitT <= 0) { state.mode = "bite"; state.angler.state = "bite"; state.biteT = 1.15; audio.bite(); splash(state.angler, state.angler.bobber.x, 344, 10); }
  } else if (state.mode === "bite") {
    state.biteT -= dt;
    if (state.biteT <= 0) { state.mode = "idle"; state.angler.state = "idle"; }
  } else if (state.mode === "fight") {
    state.angler.bend = clamp(0.35 + state.fight.tension / 130, 0, 1);
    updateFight(state.fight, dt, holding, rng);
    if (holding && state.fight.reelTick <= 0) { audio.reel(); state.fight.reelTick = 0.09; }
    if (rng.chance(dt * 3)) splash(state.angler, state.angler.bobber.x, 344, 3);
    endFightCheck();
  } else if (state.mode === "catch") {
    state.catchT += dt; if (state.catchT > 3.2) { state.mode = "idle"; state.lastCatch = null; }
  } else if (state.mode === "snap") {
    state.snapT += dt; if (state.snapT > 1.4) state.mode = "idle";
  }
  if (state.mode === "casting" && state.angler.state === "waiting") state.mode = "waiting";
}
function draw() {
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, state);
  if (state.screen === "title") { drawTitle(ctx, state); return; }
  drawHud(ctx, state);
  if (state.mode === "fight" && !state.hideFightPanel) drawFightPanel(ctx, state);
  if (state.mode === "catch") drawCatchCard(ctx, state);
  if (state.panel === "ledger") drawLedgerPanel(ctx, state);
  if (state.panel === "shop") drawShopPanel(ctx, state);
  if (state.panel === "help") drawHelp(ctx, state);
  if (state.screen === "dayend") drawDayEnd(ctx, state);
}
requestAnimationFrame(frame);
