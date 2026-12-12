// Relics: passive run-long rules that bend the deck around them.
export const RELICS = [
  { id: 'ember-core', icon: '🔶', name: 'Ember Core', text: 'At the start of each combat, apply 3 Burn to ALL enemies.' },
  { id: 'frost-heart', icon: '💠', name: 'Frost Heart', text: 'Gain 4 Block at the start of each turn.' },
  { id: 'war-banner', icon: '🚩', name: 'War Banner', text: 'Start each combat with 1 Strength.' },
  { id: 'iron-pendant', icon: '🧿', name: 'Iron Pendant', text: 'Start each combat with 1 Dexterity.' },
  { id: 'blood-vial', icon: '🩸', name: 'Blood Vial', text: 'Heal 2 HP after each battle.' },
  { id: 'golden-egg', icon: '🥚', name: 'Golden Egg', text: 'Gain 25% more gold from battles.' },
  { id: 'swift-boots', icon: '🥾', name: 'Swift Boots', text: 'Draw 1 extra card on the first turn of each combat.' },
  { id: 'thorn-crown', icon: '👑', name: 'Thorn Crown', text: 'Start each combat with 3 Thorns.' },
  { id: 'phoenix-feather', icon: '🪶', name: 'Phoenix Feather', text: 'The first time you would die, revive at 30% HP instead.' },
  { id: 'energy-crystal', icon: '🔮', name: 'Energy Crystal', text: 'Gain 1 extra Energy on the first turn of each combat.' },
  { id: 'merchant-seal', icon: '🪙', name: 'Merchant Seal', text: 'Shop prices are 20% lower.' },
  { id: 'ancient-tome', icon: '📖', name: 'Ancient Tome', text: 'Card rewards offer 4 choices instead of 3.' },
  { id: 'stone-heart', icon: '🪨', name: 'Stone Heart', text: 'Gain 12 Max HP. Heal 12.' },
  { id: 'lucky-coin', icon: '🍀', name: 'Lucky Coin', text: 'Potions drop twice as often.' },
  { id: 'ash-cloak', icon: '🧥', name: 'Ash Cloak', text: 'Take 1 less damage from every enemy hit.' },
  { id: 'ninth-key', icon: '🗝️', name: 'The Ninth Key', text: 'Bosses start the fight with 10 Burn.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));
export function rollRelic(rng, owned) {
  const pool = RELICS.filter(r => !owned.includes(r.id));
  return pool.length ? rng.pick(pool).id : null;
}
export const POTIONS = [
  { id: 'heal', icon: '🧪', name: 'Ember Tonic', text: 'Heal 20 HP.' },
  { id: 'energy', icon: '⚡', name: 'Storm Draught', text: 'Gain 2 Energy.' },
  { id: 'damage', icon: '💣', name: 'Firebomb', text: 'Deal 20 damage to ALL enemies.' },
  { id: 'block', icon: '🫧', name: 'Stone Skin', text: 'Gain 15 Block.' },
  { id: 'draw', icon: '🎴', name: 'Foresight', text: 'Draw 3 cards.' },
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map(p => [p.id, p]));
