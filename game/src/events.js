// Choice-based events with real trade-offs: HP for power, gold for
// safety, a curse of a card for a relic. Effects are applied by screens.js.
export const EVENTS = [
  {
    id: 'ember-shrine', art: '⛩️', title: 'The Ember Shrine',
    text: 'A shrine of banked coals hums in the dark. The old rite is simple: feed it warmth, and it feeds you fire.',
    choices: [
      { label: '<b>Offer blood</b> — lose 8 HP, upgrade a random card', fx: { hp: -8, upgradeRandom: 1 } },
      { label: '<b>Pray quietly</b> — heal 12 HP', fx: { hp: 12 } },
      { label: '<b>Leave</b> — nothing happens', fx: {} },
    ],
  },
  {
    id: 'frozen-vault', art: '🧊', title: 'The Frozen Vault',
    text: 'Something glitters inside a block of ancient ice. Your fingers already ache just looking at it.',
    choices: [
      { label: '<b>Chip it free</b> — lose 6 HP, gain a relic', fx: { hp: -6, relic: 1 } },
      { label: '<b>Melt it slowly</b> — gain 60 gold', fx: { gold: 60 } },
      { label: '<b>Walk on</b>', fx: {} },
    ],
  },
  {
    id: 'wandering-smith', art: '⚒️', title: 'The Wandering Smith',
    text: 'A smith with ember-orange eyes offers to reforge one of your cards — for a fair price, she says.',
    choices: [
      { label: '<b>Pay 50 gold</b> — upgrade a card of your choice', fx: { gold: -50, upgradeChoice: 1 } },
      { label: '<b>Trade a card</b> — remove a card of your choice, free', fx: { removeChoice: 1 } },
      { label: '<b>Decline</b>', fx: {} },
    ],
  },
  {
    id: 'gamblers-ghost', art: '🎲', title: 'The Gambler\u2019s Ghost',
    text: '\u201COne roll,\u201D whispers the ghost, rattling dice of knucklebone. \u201CDouble your purse, or feed mine.\u201D',
    choices: [
      { label: '<b>Gamble 40 gold</b> — 50%: gain 90 gold, else lose the 40', fx: { gamble: 40 } },
      { label: '<b>Ask its story</b> — gain a random card', fx: { card: 1 } },
      { label: '<b>Leave the ghost to its dice</b>', fx: {} },
    ],
  },
  {
    id: 'mushroom-ring', art: '🍄', title: 'The Mushroom Ring',
    text: 'Pale mushrooms circle a patch of warm earth. Eating one is either medicine or a very bad evening.',
    choices: [
      { label: '<b>Eat one</b> — heal 18 HP, but gain a Frail curse card', fx: { hp: 18, curse: 1 } },
      { label: '<b>Harvest carefully</b> — gain a potion', fx: { potion: 1 } },
      { label: '<b>Step around the ring</b>', fx: {} },
    ],
  },
  {
    id: 'mirror-pool', art: '🪞', title: 'The Mirror Pool',
    text: 'Your reflection in the black pool is holding a card you do not own. It smiles when you do not.',
    choices: [
      { label: '<b>Take the card</b> — gain a rare card, lose 5 Max HP', fx: { rareCard: 1, maxHp: -5 } },
      { label: '<b>Shatter the reflection</b> — gain 8 Max HP', fx: { maxHp: 8 } },
      { label: '<b>Look away</b>', fx: {} },
    ],
  },
  {
    id: 'fallen-delver', art: '🎒', title: 'A Fallen Delver',
    text: 'A pack, a cold lantern, and a deck scattered like fallen leaves. Whoever this was, they almost made it.',
    choices: [
      { label: '<b>Take the pack</b> — gain 45 gold and a potion', fx: { gold: 45, potion: 1 } },
      { label: '<b>Study their deck</b> — gain a card, upgrade a random card', fx: { card: 1, upgradeRandom: 1 } },
      { label: '<b>Bury them</b> — heal 10 HP, the descent approves', fx: { hp: 10 } },
    ],
  },
  {
    id: 'ninth-door', art: '🚪', title: 'The Ninth Door',
    text: 'A door with nine locks and no wall around it. Behind it: breathing. Slow, patient breathing.',
    choices: [
      { label: '<b>Knock three times</b> — lose 10 HP, gain a relic', fx: { hp: -10, relic: 1 } },
      { label: '<b>Listen</b> — gain 70 gold from the cracks', fx: { gold: 70 } },
      { label: '<b>Never open it</b>', fx: {} },
    ],
  },
];
export function rollEvent(rng) { return rng.pick(EVENTS); }
