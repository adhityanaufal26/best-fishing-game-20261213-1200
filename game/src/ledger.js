export function createLedger(rng) {
  const questFish = ["Ember Perch", "Copper Bream", "Glass Minnow", "Lantern Bass"];
  const target = questFish[Math.floor(rng.next() * questFish.length)];
  return {
    catches: [], sold: false,
    quest: { text: `Catch 3 ${target}`, target, need: 3, got: 0, reward: 60, done: false },
  };
}
export function addCatch(ledger, fish) {
  ledger.catches.push({ ...fish, at: ledger.catches.length + 1 });
  if (fish.name === ledger.quest.target && !ledger.quest.done) {
    ledger.quest.got += 1;
    if (ledger.quest.got >= ledger.quest.need) ledger.quest.done = true;
  }
  return ledger.catches.length;
}
export function dayWorth(ledger) { return ledger.catches.reduce((s, c) => s + c.coins, 0); }
export function bestCatch(ledger) {
  if (!ledger.catches.length) return null;
  return [...ledger.catches].sort((a, b) => b.coins - a.coins)[0];
}
export function gradeFor(worth, count) {
  if (worth >= 420 || count >= 10) return "S";
  if (worth >= 260) return "A";
  if (worth >= 140) return "B";
  return "C";
}
