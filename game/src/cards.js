// The card pool. Four archetypes that combine into plans:
// Ember (stack Burn, then detonate it), Frost (Chill + Block that hits back),
// Combo (0-cost chains and draw/discard engines), Might (Strength scaling).
// fx keys are interpreted by combat.js: dmg hits block draw energy burn chill
// vuln weak strength dex thorns regen frail aoe detonate blockDmg heal
// discardDraw exhaustHand selfHp gainBlockPerBurn doubleBurn retainBlock.
export const KEYWORDS = {
  exhaust: 'Exhaust', ethereal: 'Ethereal', retain: 'Retain', innate: 'Innate',
};
function card(id, name, cost, type, rarity, arch, art, text, upText, fx, upFx, kw = []) {
  return { id, name, cost, type, rarity, arch, art, text, upText, fx, upFx, kw,
           targeted: type === 'attack' && !fx.aoe && !fx.all };
}
export const CARDS = [
  // ---- starters ----
  card('strike', 'Ember Strike', 1, 'attack', 'common', 'ember', '🔥',
    'Deal <b>6</b> damage.', 'Deal <b>9</b> damage.', { dmg: 6 }, { dmg: 9 }),
  card('guard', 'Ashen Guard', 1, 'skill', 'common', 'frost', '🛡️',
    'Gain <b>5</b> Block.', 'Gain <b>8</b> Block.', { block: 5 }, { block: 8 }),
  card('kindle', 'Kindle', 1, 'skill', 'common', 'ember', '🕯️',
    'Apply <b>4</b> Burn.', 'Apply <b>6</b> Burn.', { burn: 4, targeted: 1 }, { burn: 6, targeted: 1 }),
  // ---- Ember ----
  card('cinder-lash', 'Cinder Lash', 1, 'attack', 'common', 'ember', '🌋',
    'Deal <b>5</b> damage. Apply <b>3</b> Burn.', 'Deal <b>7</b> damage. Apply <b>5</b> Burn.',
    { dmg: 5, burn: 3 }, { dmg: 7, burn: 5 }),
  card('fan-flames', 'Fan the Flames', 0, 'skill', 'common', 'ember', '💨',
    'Apply <b>2</b> Burn to ALL enemies.', 'Apply <b>4</b> Burn to ALL enemies.',
    { burn: 2, aoe: 1 }, { burn: 4, aoe: 1 }),
  card('detonate', 'Detonation', 2, 'attack', 'uncommon', 'ember', '💥',
    'Deal damage equal to <b>twice</b> the target\u2019s Burn. Remove its Burn.',
    'Deal damage equal to <b>three times</b> the target\u2019s Burn. Remove its Burn.',
    { detonate: 2 }, { detonate: 3 }),
  card('pyre-heart', 'Pyre Heart', 1, 'power', 'uncommon', 'ember', '❤️‍🔥',
    'At the start of your turn, apply <b>2</b> Burn to ALL enemies.',
    'At the start of your turn, apply <b>3</b> Burn to ALL enemies.',
    { power: 'pyre', amount: 2 }, { power: 'pyre', amount: 3 }),
  card('wildfire', 'Wildfire', 2, 'skill', 'rare', 'ember', '☄️',
    '<b>Double</b> every enemy\u2019s Burn.', '<b>Triple</b> every enemy\u2019s Burn.',
    { doubleBurn: 2, aoe: 1 }, { doubleBurn: 3, aoe: 1 }),
  card('immolate', 'Immolate', 2, 'attack', 'rare', 'ember', '🌟',
    'Deal <b>14</b> damage to ALL enemies. Apply <b>5</b> Burn to ALL.',
    'Deal <b>18</b> damage to ALL enemies. Apply <b>7</b> Burn to ALL.',
    { dmg: 14, burn: 5, aoe: 1 }, { dmg: 18, burn: 7, aoe: 1 }),
  card('smolder', 'Smolder', 0, 'skill', 'uncommon', 'ember', '♨️',
    'Apply <b>3</b> Burn. Draw <b>1</b> card.', 'Apply <b>5</b> Burn. Draw <b>1</b> card.',
    { burn: 3, draw: 1, targeted: 1 }, { burn: 5, draw: 1, targeted: 1 }),
  card('ash-feast', 'Ash Feast', 1, 'skill', 'uncommon', 'ember', '🍂',
    'Gain Block equal to the total Burn on all enemies.',
    'Gain Block equal to the total Burn on all enemies, plus <b>4</b>.',
    { blockPerBurn: 0 }, { blockPerBurn: 4 }, ['exhaust']),
  // ---- Frost / Block ----
  card('frost-shard', 'Frost Shard', 1, 'attack', 'common', 'frost', '❄️',
    'Deal <b>5</b> damage. Apply <b>2</b> Chill.', 'Deal <b>8</b> damage. Apply <b>3</b> Chill.',
    { dmg: 5, chill: 2 }, { dmg: 8, chill: 3 }),
  card('rime-wall', 'Rime Wall', 2, 'skill', 'common', 'frost', '🧊',
    'Gain <b>12</b> Block.', 'Gain <b>16</b> Block.', { block: 12 }, { block: 16 }),
  card('deep-freeze', 'Deep Freeze', 1, 'skill', 'uncommon', 'frost', '🥶',
    'Apply <b>4</b> Chill. Gain <b>4</b> Block.', 'Apply <b>6</b> Chill. Gain <b>6</b> Block.',
    { chill: 4, block: 4, targeted: 1 }, { chill: 6, block: 6, targeted: 1 }),
  card('shatter', 'Shatter', 1, 'attack', 'uncommon', 'frost', '💎',
    'Deal damage equal to your Block.', 'Deal damage equal to your Block, plus <b>6</b>.',
    { blockDmg: 0 }, { blockDmg: 6 }),
  card('glacier', 'Glacier Form', 2, 'power', 'rare', 'frost', '🏔️',
    'Your Block is <b>not removed</b> at the start of your turn.',
    'Your Block is <b>not removed</b>. Gain <b>2</b> Dexterity.',
    { power: 'glacier', amount: 1 }, { power: 'glacier', amount: 1, dex: 2 }),
  card('ice-lance', 'Ice Lance', 0, 'attack', 'common', 'frost', '🗡️',
    'Deal <b>4</b> damage. Apply <b>1</b> Chill.', 'Deal <b>6</b> damage. Apply <b>2</b> Chill.',
    { dmg: 4, chill: 1 }, { dmg: 6, chill: 2 }),
  card('bulwark', 'Bulwark Oath', 1, 'skill', 'uncommon', 'frost', '🏰',
    'Gain <b>7</b> Block. Gain <b>1</b> Dexterity.', 'Gain <b>10</b> Block. Gain <b>1</b> Dexterity.',
    { block: 7, dex: 1 }, { block: 10, dex: 1 }, ['exhaust']),
  card('blizzard', 'Blizzard', 2, 'attack', 'rare', 'frost', '🌨️',
    'Deal <b>9</b> damage to ALL enemies. Apply <b>3</b> Chill to ALL.',
    'Deal <b>13</b> damage to ALL enemies. Apply <b>4</b> Chill to ALL.',
    { dmg: 9, chill: 3, aoe: 1 }, { dmg: 13, chill: 4, aoe: 1 }),
  card('still-water', 'Still Water', 1, 'skill', 'common', 'frost', '🌊',
    'Gain <b>6</b> Block. Draw <b>1</b> card.', 'Gain <b>9</b> Block. Draw <b>1</b> card.',
    { block: 6, draw: 1 }, { block: 9, draw: 1 }, ['retain']),
  // ---- Combo / Draw ----
  card('quick-jab', 'Quick Jab', 0, 'attack', 'common', 'combo', '👊',
    'Deal <b>4</b> damage. Draw <b>1</b> card.', 'Deal <b>6</b> damage. Draw <b>1</b> card.',
    { dmg: 4, draw: 1 }, { dmg: 6, draw: 1 }),
  card('flurry', 'Flurry of Sparks', 1, 'attack', 'common', 'combo', '✨',
    'Deal <b>3</b> damage <b>3</b> times.', 'Deal <b>4</b> damage <b>3</b> times.',
    { dmg: 3, hits: 3 }, { dmg: 4, hits: 3 }),
  card('second-wind', 'Second Wind', 0, 'skill', 'uncommon', 'combo', '🍃',
    'Gain <b>1</b> Energy. Draw <b>1</b> card.', 'Gain <b>1</b> Energy. Draw <b>2</b> cards.',
    { energy: 1, draw: 1 }, { energy: 1, draw: 2 }, ['exhaust']),
  card('sift-ashes', 'Sift the Ashes', 1, 'skill', 'common', 'combo', '🔍',
    'Draw <b>3</b> cards. Discard <b>1</b> card.', 'Draw <b>3</b> cards.',
    { draw: 3, discard: 1 }, { draw: 3 }),
  card('twin-fang', 'Twin Fang', 1, 'attack', 'uncommon', 'combo', '🐍',
    'Deal <b>6</b> damage twice.', 'Deal <b>8</b> damage twice.',
    { dmg: 6, hits: 2 }, { dmg: 8, hits: 2 }),
  card('momentum', 'Momentum', 1, 'power', 'uncommon', 'combo', '🌀',
    'Whenever you play a 0-cost card, gain <b>3</b> Block.',
    'Whenever you play a 0-cost card, gain <b>5</b> Block.',
    { power: 'momentum', amount: 3 }, { power: 'momentum', amount: 5 }),
  card('needle-dance', 'Needle Dance', 0, 'attack', 'uncommon', 'combo', '🪡',
    'Deal <b>2</b> damage. Apply <b>1</b> Vulnerable.', 'Deal <b>3</b> damage. Apply <b>2</b> Vulnerable.',
    { dmg: 2, vuln: 1 }, { dmg: 3, vuln: 2 }),
  card('echo-step', 'Echo Step', 1, 'skill', 'rare', 'combo', '👣',
    'Draw <b>2</b> cards. Gain <b>1</b> Energy.', 'Draw <b>3</b> cards. Gain <b>1</b> Energy.',
    { draw: 2, energy: 1 }, { draw: 3, energy: 1 }, ['retain']),
  card('paper-storm', 'Paper Storm', 2, 'attack', 'rare', 'combo', '📜',
    'Deal <b>4</b> damage to ALL enemies. Draw <b>2</b> cards.',
    'Deal <b>7</b> damage to ALL enemies. Draw <b>2</b> cards.',
    { dmg: 4, draw: 2, aoe: 1 }, { dmg: 7, draw: 2, aoe: 1 }),
  // ---- Might / Strength ----
  card('heavy-blow', 'Heavy Blow', 2, 'attack', 'common', 'might', '🔨',
    'Deal <b>14</b> damage.', 'Deal <b>19</b> damage.', { dmg: 14 }, { dmg: 19 }),
  card('forge-rage', 'Forge Rage', 1, 'skill', 'uncommon', 'might', '⚒️',
    'Gain <b>2</b> Strength.', 'Gain <b>3</b> Strength.',
    { strength: 2 }, { strength: 3 }, ['exhaust']),
  card('iron-skin', 'Iron Skin', 1, 'power', 'uncommon', 'might', '🦾',
    'Gain <b>3</b> Thorns.', 'Gain <b>5</b> Thorns.', { thorns: 3 }, { thorns: 5 }),
  card('executioner', 'Executioner', 2, 'attack', 'uncommon', 'might', '🪓',
    'Deal <b>10</b> damage. Double it if the target is below half HP.',
    'Deal <b>14</b> damage. Double it if the target is below half HP.',
    { dmg: 10, execute: 1 }, { dmg: 14, execute: 1 }),
  card('blood-pact', 'Blood Pact', 0, 'skill', 'rare', 'shadow', '🩸',
    'Lose <b>3</b> HP. Gain <b>2</b> Energy. Draw <b>2</b> cards.',
    'Lose <b>3</b> HP. Gain <b>2</b> Energy. Draw <b>3</b> cards.',
    { selfHp: 3, energy: 2, draw: 2 }, { selfHp: 3, energy: 2, draw: 3 }, ['exhaust']),
  card('colossus', 'Colossus Form', 3, 'power', 'rare', 'might', '🗿',
    'Gain <b>4</b> Strength and <b>2</b> Dexterity. Heal <b>6</b>.',
    'Gain <b>5</b> Strength and <b>3</b> Dexterity. Heal <b>10</b>.',
    { strength: 4, dex: 2, heal: 6 }, { strength: 5, dex: 3, heal: 10 }),
  card('war-cry', 'War Cry', 1, 'skill', 'common', 'might', '📣',
    'Apply <b>2</b> Weak and <b>2</b> Vulnerable to ALL enemies.',
    'Apply <b>3</b> Weak and <b>3</b> Vulnerable to ALL enemies.',
    { weak: 2, vuln: 2, aoe: 1 }, { weak: 3, vuln: 3, aoe: 1 }),
  card('sunder', 'Sunder', 1, 'attack', 'common', 'might', '⚔️',
    'Deal <b>8</b> damage. Apply <b>2</b> Vulnerable.', 'Deal <b>11</b> damage. Apply <b>3</b> Vulnerable.',
    { dmg: 8, vuln: 2 }, { dmg: 11, vuln: 3 }),
  // ---- Shadow / utility ----
  card('veil', 'Veil of Smoke', 1, 'skill', 'common', 'shadow', '🌫️',
    'Gain <b>8</b> Block. Apply <b>1</b> Weak to ALL enemies.',
    'Gain <b>11</b> Block. Apply <b>2</b> Weak to ALL enemies.',
    { block: 8, weak: 1, aoe: 1 }, { block: 11, weak: 2, aoe: 1 }, ['ethereal']),
  card('soul-siphon', 'Soul Siphon', 1, 'attack', 'uncommon', 'shadow', '👻',
    'Deal <b>7</b> damage. Heal <b>3</b> HP.', 'Deal <b>10</b> damage. Heal <b>5</b> HP.',
    { dmg: 7, heal: 3 }, { dmg: 10, heal: 5 }),
  card('regen-rite', 'Regeneration Rite', 1, 'power', 'uncommon', 'shadow', '🌿',
    'Gain <b>3</b> Regen.', 'Gain <b>5</b> Regen.', { regen: 3 }, { regen: 5 }, ['innate']),
  card('doom-bell', 'Doom Bell', 2, 'skill', 'rare', 'shadow', '🔔',
    'Apply <b>3</b> Vulnerable, <b>3</b> Weak and <b>6</b> Burn to ALL enemies.',
    'Apply <b>4</b> Vulnerable, <b>4</b> Weak and <b>9</b> Burn to ALL enemies.',
    { vuln: 3, weak: 3, burn: 6, aoe: 1 }, { vuln: 4, weak: 4, burn: 9, aoe: 1 }, ['exhaust']),
  card('last-ember', 'The Last Ember', 3, 'attack', 'rare', 'ember', '🌠',
    'Deal <b>26</b> damage. Apply <b>8</b> Burn.', 'Deal <b>34</b> damage. Apply <b>10</b> Burn.',
    { dmg: 26, burn: 8 }, { dmg: 34, burn: 10 }, ['exhaust']),
  card('frostbite', 'Frostbite', 1, 'attack', 'uncommon', 'frost', '🦷',
    'Deal <b>6</b> damage. If the target has Chill, deal <b>6</b> more.',
    'Deal <b>8</b> damage. If the target has Chill, deal <b>9</b> more.',
    { dmg: 6, chillBonus: 6 }, { dmg: 8, chillBonus: 9 }),
  card('kindled-blade', 'Kindled Blade', 1, 'attack', 'uncommon', 'ember', '🗡️',
    'Deal <b>7</b> damage. If the target is Burning, gain <b>1</b> Energy.',
    'Deal <b>10</b> damage. If the target is Burning, gain <b>1</b> Energy.',
    { dmg: 7, burnEnergy: 1 }, { dmg: 10, burnEnergy: 1 }),
];
export const CURSE = card('frail-curse', 'Frail Curse', 1, 'skill', 'common', 'shadow', '🥀',
  'A dead card that clogs your hand. Exhausts at end of turn.',
  'A dead card that clogs your hand.', {}, {}, ['ethereal']);
export const CARD_BY_ID = Object.fromEntries([...CARDS, CURSE].map(c => [c.id, c]));
export function starterDeck() {
  return ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'kindle', 'frost-shard']
    .map(id => ({ id, up: false }));
}
export function cardDef(inst) { return CARD_BY_ID[inst.id]; }
export function cardFx(inst) { const d = cardDef(inst); return inst.up ? d.upFx : d.fx; }
export function cardText(inst) { const d = cardDef(inst); return inst.up ? d.upText : d.text; }
export function cardName(inst) { const d = cardDef(inst); return d.name + (inst.up ? '+' : ''); }
export function isTargeted(inst) {
  const d = cardDef(inst), fx = cardFx(inst);
  return !!fx.targeted || (d.type === 'attack' && !fx.aoe);
}
export function rewardPool() { return CARDS.filter(c => !['strike', 'guard', 'kindle'].includes(c.id)); }
export function rollRewardCards(rng, count, rareBoost = 0) {
  const pool = rewardPool(), out = [], used = new Set();
  while (out.length < count) {
    const roll = rng.next();
    const rarity = roll < 0.08 + rareBoost ? 'rare' : roll < 0.42 ? 'uncommon' : 'common';
    const options = pool.filter(c => c.rarity === rarity && !used.has(c.id));
    const pickFrom = options.length ? options : pool.filter(c => !used.has(c.id));
    const c = rng.pick(pickFrom);
    used.add(c.id); out.push({ id: c.id, up: false });
  }
  return out;
}
