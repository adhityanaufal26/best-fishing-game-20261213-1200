export const UPGRADES = [
  { id: "line", name: "Stronger Line", desc: "Wider green zone in fights", price: 80, icon: "◠" },
  { id: "lure", name: "Shiny Lure", desc: "Faster bites, rarer fish", price: 110, icon: "✦" },
  { id: "finder", name: "Depth Finder", desc: "Shows fish depth pips", price: 70, icon: "◉" },
  { id: "creel", name: "Bigger Creel", desc: "Carry more before selling", price: 60, icon: "▣" },
];
export function createShop() {
  return { coins: 40, lifetime: 40, owned: { line: 0, lure: 0, finder: 0, creel: 0 }, message: "" };
}
export function creelCap(shop) { return 6 + shop.owned.creel * 4; }
export function buyUpgrade(shop, id) {
  const u = UPGRADES.find(x => x.id === id);
  if (!u) return { ok: false, msg: "Unknown upgrade" };
  const lvl = shop.owned[id] || 0;
  const price = u.price + lvl * 45;
  if (lvl >= 3) return { ok: false, msg: "MAX LEVEL" };
  if (shop.coins < price) return { ok: false, msg: `Need ${price} coins` };
  shop.coins -= price; shop.owned[id] = lvl + 1;
  return { ok: true, msg: `${u.name} Lv${lvl + 1}!` };
}
export function priceFor(shop, u) { return u.price + (shop.owned[u.id] || 0) * 45; }
