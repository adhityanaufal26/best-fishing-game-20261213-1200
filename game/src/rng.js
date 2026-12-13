export function makeRng(seed = 20261213) {
  let s = (seed >>> 0) || 1;
  return {
    next() {
      s ^= s << 13; s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    },
    range(a, b) { return a + this.next() * (b - a); },
    int(a, b) { return Math.floor(this.range(a, b + 1)); },
    pick(arr) { return arr[Math.floor(this.next() * arr.length)]; },
    chance(p) { return this.next() < p; },
  };
}
export function seedFromUrl() {
  const q = new URLSearchParams(location.search);
  const v = parseInt(q.get("seed") || "20261213", 10);
  return Number.isFinite(v) ? v : 20261213;
}
