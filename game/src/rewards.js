// Post-battle rewards: gold, a choice of cards, relics from elites and
// bosses, the odd potion. Skipping a card is a real strategy.
import { G, hasRelic } from './state.js';
import { rollRewardCards } from './cards.js';
import { rollRelic, POTIONS } from './relics.js';

export function buildReward(kind) {
  const run = G.run, rng = G.rng;
  let gold = kind === 'boss' ? rng.int(80, 110) : kind === 'elite' ? rng.int(35, 55) : rng.int(14, 30);
  if (hasRelic('golden-egg')) gold = Math.round(gold * 1.25);
  const cardCount = hasRelic('ancient-tome') ? 4 : 3;
  const cards = rollRewardCards(rng, cardCount, kind === 'boss' ? 0.55 : kind === 'elite' ? 0.18 : 0);
  if (kind === 'boss') cards[0] = rollRewardCards(rng, 1, 1)[0];
  const relic = (kind === 'elite' || kind === 'boss') ? rollRelic(rng, run.relics) : null;
  const potionChance = hasRelic('lucky-coin') ? 0.7 : 0.38;
  const potion = rng.chance(potionChance) ? rng.pick(POTIONS).id : null;
  return { kind, gold, cards, relic, potion, claimedGold: false, claimedRelic: false, claimedPotion: false };
}
export function claimRewardExtras(reward) {
  const run = G.run;
  if (!reward.claimedGold) { run.gold += reward.gold; reward.claimedGold = true; }
  if (reward.relic && !reward.claimedRelic) {
    run.relics.push(reward.relic);
    reward.claimedRelic = true;
    if (reward.relic === 'stone-heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  }
  if (reward.potion && !reward.claimedPotion) {
    const slot = run.potions.indexOf(null);
    if (slot >= 0) run.potions[slot] = reward.potion;
    reward.claimedPotion = true;
  }
  if (hasRelic('blood-vial')) run.hp = Math.min(run.maxHp, run.hp + 2);
}
