// Enemy roster: distinct silhouettes (portrait shape + palette) and intent
// patterns. Intent kinds: atk (dmg x hits), block, buff (strength to allies),
// debuff (frail/weak/vuln on you), steal (gold), summon, charge (telegraphs
// a huge hit next turn), heal. Patterns cycle; bosses swap at half HP.
function foe(id, name, title, hp, shape, hue, pattern, opts = {}) {
  return { id, name, title, hp, shape, hue, pattern, ...opts };
}
export const ENEMIES = [
  foe('cinder-imp', 'Cinder Imp', 'mischief of the coals', [26, 32], 'imp', 18,
    [{ k: 'atk', d: 6 }, { k: 'atk', d: 4, h: 2 }, { k: 'debuff', s: 'weak', n: 1 }]),
  foe('ash-wolf', 'Ash Wolf', 'it hunts by smell of smoke', [34, 42], 'beast', 28,
    [{ k: 'atk', d: 8 }, { k: 'atk', d: 5, h: 2 }, { k: 'buff', n: 1 }, { k: 'atk', d: 11 }]),
  foe('grave-bat', 'Grave Bat', 'a flutter in the dark', [20, 26], 'bat', 265,
    [{ k: 'atk', d: 4, h: 2 }, { k: 'atk', d: 7 }, { k: 'block', n: 8 }]),
  foe('mire-toad', 'Mire Toad', 'it croaks in curses', [38, 46], 'toad', 110,
    [{ k: 'debuff', s: 'frail', n: 2 }, { k: 'atk', d: 9 }, { k: 'block', n: 10 }, { k: 'atk', d: 7, h: 2 }]),
  foe('coin-thief', 'Coin Thief', 'your purse, its pension', [30, 36], 'rogue', 45,
    [{ k: 'steal', n: 18 }, { k: 'atk', d: 7 }, { k: 'steal', n: 12 }, { k: 'atk', d: 10 }]),
  foe('bone-sentry', 'Bone Sentry', 'still on duty', [42, 50], 'skeleton', 40,
    [{ k: 'block', n: 12 }, { k: 'atk', d: 10 }, { k: 'atk', d: 6, h: 2 }, { k: 'buff', n: 2 }]),
  foe('frost-wraith', 'Frost Wraith', 'winter that walks', [36, 44], 'wraith', 195,
    [{ k: 'atk', d: 9 }, { k: 'debuff', s: 'weak', n: 2 }, { k: 'atk', d: 6, h: 2 }]),
  foe('spore-mother', 'Spore Mother', 'she is never alone', [44, 52], 'shroom', 140,
    [{ k: 'summon', id: 'spore-sprout' }, { k: 'atk', d: 8 }, { k: 'buff', n: 1 }, { k: 'atk', d: 12 }]),
  foe('spore-sprout', 'Spore Sprout', 'small, eager, explosive', [14, 18], 'shroom', 90,
    [{ k: 'atk', d: 5 }, { k: 'atk', d: 8 }]),
  foe('iron-golem', 'Iron Golem', 'a door that hits back', [58, 68], 'golem', 210,
    [{ k: 'charge' }, { k: 'atk', d: 20 }, { k: 'block', n: 14 }, { k: 'atk', d: 11 }]),
  foe('cult-chanter', 'Cult Chanter', 'the ninth verse, again', [32, 40], 'cultist', 285,
    [{ k: 'buff', n: 2 }, { k: 'atk', d: 7 }, { k: 'heal', n: 8 }, { k: 'atk', d: 9 }]),
  foe('glass-serpent', 'Glass Serpent', 'beautiful, then bleeding', [40, 48], 'serpent', 170,
    [{ k: 'atk', d: 5, h: 3 }, { k: 'debuff', s: 'vuln', n: 2 }, { k: 'atk', d: 13 }]),
  foe('ember-knight', 'Ember Knight', 'oathbound to the pyre', [52, 62], 'knight', 8,
    [{ k: 'atk', d: 12 }, { k: 'block', n: 12 }, { k: 'atk', d: 7, h: 2 }, { k: 'buff', n: 1 }]),
];
export const ELITES = [
  foe('pyre-warden', 'Pyre Warden', 'elite · keeper of the gate', [110, 125], 'knight', 0,
    [{ k: 'atk', d: 14 }, { k: 'buff', n: 2 }, { k: 'atk', d: 8, h: 2 }, { k: 'block', n: 16 }], { elite: true }),
  foe('hoarfrost-hag', 'Hoarfrost Hag', 'elite · she collects warmth', [95, 110], 'wraith', 205,
    [{ k: 'debuff', s: 'frail', n: 2 }, { k: 'atk', d: 16 }, { k: 'atk', d: 9, h: 2 }, { k: 'heal', n: 12 }], { elite: true }),
  foe('gilded-maw', 'The Gilded Maw', 'elite · it eats coin and bone', [105, 120], 'beast', 48,
    [{ k: 'steal', n: 30 }, { k: 'atk', d: 15 }, { k: 'charge' }, { k: 'atk', d: 24 }], { elite: true }),
];
export const BOSSES = [
  foe('ashen-king', 'The Ashen King', 'boss of the first descent', [150, 150], 'knight', 350,
    [{ k: 'atk', d: 13 }, { k: 'summon', id: 'bone-sentry' }, { k: 'atk', d: 8, h: 2 }, { k: 'block', n: 18 }],
    { boss: true, phase2: [{ k: 'atk', d: 10, h: 2 }, { k: 'buff', n: 2 }, { k: 'charge' }, { k: 'atk', d: 28 }] }),
  foe('winter-mother', 'The Winter Mother', 'boss of the second descent', [190, 190], 'wraith', 190,
    [{ k: 'debuff', s: 'weak', n: 2 }, { k: 'atk', d: 16 }, { k: 'atk', d: 9, h: 2 }, { k: 'heal', n: 14 }],
    { boss: true, phase2: [{ k: 'atk', d: 12, h: 2 }, { k: 'debuff', s: 'frail', n: 2 }, { k: 'charge' }, { k: 'atk', d: 32 }] }),
  foe('ninth-flame', 'The Ninth Flame', 'what waits below everything', [240, 240], 'imp', 16,
    [{ k: 'atk', d: 15 }, { k: 'summon', id: 'cinder-imp' }, { k: 'atk', d: 9, h: 3 }, { k: 'buff', n: 2 }],
    { boss: true, phase2: [{ k: 'atk', d: 13, h: 2 }, { k: 'charge' }, { k: 'atk', d: 36 }, { k: 'summon', id: 'ember-knight' }] }),
];
export const ENEMY_BY_ID = Object.fromEntries(
  [...ENEMIES, ...ELITES, ...BOSSES].map(e => [e.id, e]));
export function encounterFor(rng, act, kind, floor = 0) {
  if (kind === 'boss') return [BOSSES[act - 1].id];
  if (kind === 'elite') return [rng.pick(ELITES).id];
  const pool = ENEMIES.filter(e => e.id !== 'spore-sprout');
  // Gentle first steps, then the descent crowds in.
  let count;
  if (floor <= 1) count = rng.chance(0.45) ? 2 : 1;
  else if (act === 1) count = rng.chance(0.2) ? 3 : rng.chance(0.65) ? 2 : 1;
  else count = rng.chance(0.34) ? 3 : rng.chance(0.68) ? 2 : 1;
  const picks = [];
  for (let i = 0; i < count; i++) picks.push(rng.pick(pool).id);
  return picks;
}
export function scaleEnemy(def, act, floor) {
  const mult = 1 + (act - 1) * 0.32 + floor * 0.035;
  return { hpMult: mult, dmgBonus: Math.floor((act - 1) * 2 + floor / 3) };
}
