// Seeded randomness: one stream per run, so a seed replays the same descent.
export function hashSeed(text) {
  let h = 2166136261;
  const s = String(text || 'ember');
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function makeRng(seedText) {
  let state = hashSeed(seedText) || 123456789;
  const rng = {
    get state() { return state; },
    set state(v) { state = v >>> 0; },
    next() {
      state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
      state = state >>> 0;
      return state / 4294967296;
    },
    int(lo, hi) { return lo + Math.floor(rng.next() * (hi - lo + 1)); },
    pick(list) { return list[Math.floor(rng.next() * list.length)]; },
    chance(p) { return rng.next() < p; },
    shuffle(list) {
      const a = list.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rng.next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    sample(list, n) { return rng.shuffle(list).slice(0, n); },
  };
  return rng;
}
export function randomSeedText() {
  const words = ['ash', 'ember', 'frost', 'ninth', 'cinder', 'vault', 'pyre', 'hoarfrost', 'lantern', 'abyss'];
  const n = Math.floor(Math.random() * 9000 + 1000);
  return words[Math.floor(Math.random() * words.length)] + '-' + n;
}
