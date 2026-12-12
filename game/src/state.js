// The single game state every module reads. Screens swap G.screen;
// combat lives in G.combat; the run (deck, map, gold) survives between rooms.
export const G = {
  screen: 'title',        // title | map | combat | reward | shop | rest | event | treasure | over | victory
  run: null,              // {seed, act, nodeId, hp, maxHp, gold, deck, relics, potions, maps, stats, phoenixUsed}
  combat: null,
  rng: null,
  meta: null,
  settings: { speed: 1 },
  selectedCard: -1,
  busy: false,
  reward: null,
  shop: null,
  event: null,
  treasure: null,
  overlay: null,          // 'help' | 'deck' | 'pause' | 'map' | 'upgrade' | 'remove' | null
  overlayData: null,
  log: [],
  onCombatEnd: null,      // wired by main.js: (won, kind) => ...
  onDeath: null,
  render: () => {},
};
export function hasRelic(id) { return !!G.run && G.run.relics.includes(id); }
export function logLine(text) {
  G.log.push(text);
  if (G.log.length > 40) G.log.shift();
}
export function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms / (G.settings.speed || 1)));
}
export function syncRngState() {
  if (G.run && G.rng) G.run.rngState = G.rng.state;
}
