import { FISH } from "./fish-data.js";
import { addCatch } from "./ledger.js";
import { createFight } from "./fight.js";
import { DEPTHS, WATER_Y } from "./config.js";

// Deterministic screenshot staging. Real game state, preset for the camera.
export function shotMode() {
  const q = new URLSearchParams(location.search);
  const s = q.get("shot");
  return ["cover", "fight", "ledger", "shop"].includes(s) ? s : null;
}
function presetCatch(name, kg, coins) {
  const f = FISH.find(x => x.name === name);
  return { ...f, kg, coins, stars: f.rarity };
}
export function applyShot(state, mode) {
  if (!mode) return;
  state.shotMode = mode;
  state.screen = "play";
  state.world.dayLeft = 96; // 1:36 left — mid-day feel
  state.world.time = 12.5;
  state.shop.coins = 186;
  state.shop.lifetime = 340;
  state.shop.owned = { line: 1, lure: 1, finder: 1, creel: 0 };
  const preset = [
    presetCatch("Glass Minnow", 0.5, 7),
    presetCatch("Ember Perch", 1.4, 17),
    presetCatch("Copper Bream", 2.6, 26),
    presetCatch("Ember Perch", 1.1, 13),
    presetCatch("Lantern Bass", 3.4, 44),
    presetCatch("Moon Eel", 4.2, 61),
  ];
  for (const c of preset) addCatch(state.ledger, c);
  // quest set after preset catches so progress reads an honest 2/3
  state.ledger.quest = { text: "Catch 3 Ember Perch", target: "Ember Perch", need: 3, got: 2, reward: 60, done: false };
  // ledger total = 168; cover will show catch #7 in progress via fight
  state.angler.depthIdx = 1;
  const hooked = presetCatch("Lantern Bass", 3.1, 41);
  state.fightFish = hooked;
  state.angler.bobber.x = 800; state.angler.bobber.y = DEPTHS[1].y - 60;
  state.angler.bend = 0.85;
  state.fight = createFight(hooked, 1);
  state.fight.tension = 52; state.fight.progress = 58; state.fight.strain = 22;
  if (mode === "cover") {
    // Cover = pure scene: line, hooked fish, HUD, ledger strip. No fight panel.
    state.mode = "fight"; state.panel = null; state.hideFightPanel = true;
    state.world.dayLeft = 152; // earlier dawn, sun lower
    state.angler.bobber.x = 648; state.angler.bobber.y = WATER_Y + 22;
    state.angler.bend = 0.95;
    state.fight.tension = 57; state.fight.progress = 44; state.fight.strain = 14;
  } else if (mode === "fight") {
    state.mode = "fight"; state.panel = null;
    state.angler.bobber.x = 820; state.angler.bobber.y = WATER_Y + 24;
    state.fight.tension = 60; state.fight.progress = 68; state.fight.strain = 47;
  } else if (mode === "ledger") {
    state.mode = "idle"; state.panel = "ledger"; state.fight = null; state.fightFish = null; state.angler.bend = 0;
    // add a 7th catch so ledger shows 7 rows incl. a rare
    addCatch(state.ledger, presetCatch("Crown Grouper", 7.8, 128));
  } else if (mode === "shop") {
    state.mode = "idle"; state.panel = "shop"; state.fight = null; state.fightFish = null; state.angler.bend = 0;
    state.shop.message = "Stronger Line Lv1 owned — green zone widened!";
  }
}
