export const W = 1280;
export const H = 720;
export const DAY_SECONDS = 180;
export const WATER_Y = 340;
export const PIER_X = 210;
export const COLORS = {
  ink: "#12212e",
  paper: "#fff7e6",
  gold: "#ffc857",
  coral: "#ff6b5e",
  teal: "#0e7c7b",
  deep: "#0b3552",
};
export const DEPTHS = [
  { id: "surface", label: "SURFACE", y: 390, color: "#7fe7d2" },
  { id: "mid", label: "MID", y: 500, color: "#ffd166" },
  { id: "deep", label: "DEEP", y: 615, color: "#c792ff" },
];
export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
