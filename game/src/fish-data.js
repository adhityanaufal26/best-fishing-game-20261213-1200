// Original species tables per spot and depth band.
export const SPOTS = [
  {
    id: "dawn-pier", name: "Dawn Pier", unlock: 0,
    sky: ["#ff9a6b", "#ffd9a0", "#fff3c4"], water: ["#2fb3a6", "#0e6f8f", "#083a5e"],
    accent: "#ffc857",
  },
  {
    id: "mangrove", name: "Mangrove Shade", unlock: 120,
    sky: ["#7ed6a5", "#c9f2c0", "#fff7c4"], water: ["#3fbf8f", "#147a6e", "#0a4a44"],
    accent: "#8affc1",
  },
  {
    id: "deep-reef", name: "Deep Reef", unlock: 350,
    sky: ["#5a7bff", "#9db8ff", "#ffe9f3"], water: ["#3a9bdc", "#1b4f9c", "#0b1e4b"],
    accent: "#ff8fb2",
  },
];
export const FISH = [
  // Dawn Pier
  { name: "Glass Minnow", spot: 0, depth: "surface", rarity: 1, kg: [0.2, 0.7], coins: 6, color: "#b8f1ff", shape: "slim", fight: 0.35 },
  { name: "Ember Perch", spot: 0, depth: "surface", rarity: 2, kg: [0.6, 1.8], coins: 14, color: "#ff8a3d", shape: "perch", fight: 0.55 },
  { name: "Dawn Darter", spot: 0, depth: "surface", rarity: 2, kg: [0.5, 1.4], coins: 12, color: "#ffe066", shape: "slim", fight: 0.5 },
  { name: "Copper Bream", spot: 0, depth: "mid", rarity: 2, kg: [1.2, 3.2], coins: 22, color: "#d98c4a", shape: "round", fight: 0.65 },
  { name: "Lantern Bass", spot: 0, depth: "mid", rarity: 3, kg: [2.0, 4.5], coins: 38, color: "#7bd88a", shape: "perch", fight: 0.75 },
  { name: "Moon Eel", spot: 0, depth: "deep", rarity: 4, kg: [2.5, 6.0], coins: 65, color: "#c792ff", shape: "eel", fight: 0.85 },
  { name: "Crown Grouper", spot: 0, depth: "deep", rarity: 5, kg: [5.0, 11.0], coins: 120, color: "#ff5e7a", shape: "round", fight: 1.0 },
  // Mangrove Shade
  { name: "Reed Sprat", spot: 1, depth: "surface", rarity: 1, kg: [0.2, 0.8], coins: 8, color: "#a7f3d0", shape: "slim", fight: 0.4 },
  { name: "Mudskipper King", spot: 1, depth: "surface", rarity: 3, kg: [0.8, 2.0], coins: 30, color: "#a3e635", shape: "perch", fight: 0.6 },
  { name: "Shade Snapper", spot: 1, depth: "mid", rarity: 3, kg: [1.8, 4.2], coins: 44, color: "#fbbf24", shape: "round", fight: 0.8 },
  { name: "Root Catfish", spot: 1, depth: "deep", rarity: 4, kg: [3.0, 7.5], coins: 78, color: "#94a3b8", shape: "eel", fight: 0.9 },
  // Deep Reef
  { name: "Prism Wrasse", spot: 2, depth: "surface", rarity: 3, kg: [0.7, 2.2], coins: 48, color: "#38bdf8", shape: "slim", fight: 0.65 },
  { name: "Coral Knight", spot: 2, depth: "mid", rarity: 4, kg: [2.2, 5.5], coins: 92, color: "#fb7185", shape: "perch", fight: 0.9 },
  { name: "Abyss Lanternfish", spot: 2, depth: "deep", rarity: 5, kg: [3.5, 8.0], coins: 150, color: "#818cf8", shape: "round", fight: 1.05 },
  { name: "Sovereign Tuna", spot: 2, depth: "deep", rarity: 5, kg: [8.0, 18.0], coins: 220, color: "#facc15", shape: "slim", fight: 1.15 },
];
export function fishFor(spot, depth, rng, lureBoost = 0) {
  const pool = FISH.filter(f => f.spot === spot && f.depth === depth);
  const fallback = FISH.filter(f => f.spot === spot);
  const list = pool.length ? pool : fallback;
  const weighted = [];
  for (const f of list) {
    const w = Math.max(1, Math.round((6 - f.rarity) * 2 + (f.rarity >= 4 ? lureBoost * 3 : 0)));
    for (let i = 0; i < w; i++) weighted.push(f);
  }
  const base = rng.pick(weighted);
  const kg = Math.round(rng.range(base.kg[0], base.kg[1]) * 10) / 10;
  const coins = Math.max(3, Math.round(base.coins * (0.75 + kg / base.kg[1] * 0.6)));
  return { ...base, kg, coins, stars: base.rarity };
}
export function stars(n) { return "★".repeat(n) + "☆".repeat(5 - n); }
