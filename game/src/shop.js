// The shop room: priced cards, a relic, potions, and card removal —
// the quiet engine that turns a pile of cards into a deck.
import { G, hasRelic } from './state.js';
import { rollRewardCards, cardDef } from './cards.js';
import { rollRelic, POTIONS } from './relics.js';

function price(base) {
  return hasRelic('merchant-seal') ? Math.round(base * 0.8) : base;
}
export function buildShop() {
  const rng = G.rng, run = G.run;
  const cards = rollRewardCards(rng, 4, 0.12).map(inst => ({
    inst, price: price(cardDef(inst).rarity === 'rare' ? rng.int(140, 170)
      : cardDef(inst).rarity === 'uncommon' ? rng.int(75, 95) : rng.int(45, 65)),
    sold: false,
  }));
  const relicId = rollRelic(rng, run.relics);
  return {
    cards,
    relic: relicId ? { id: relicId, price: price(rng.int(150, 190)), sold: false } : null,
    potions: rng.sample(POTIONS, 2).map(p => ({ id: p.id, price: price(rng.int(45, 65)), sold: false })),
    removePrice: price(75),
    removed: false,
  };
}
export function buyCard(index) {
  const item = G.shop.cards[index];
  if (!item || item.sold || G.run.gold < item.price) return false;
  G.run.gold -= item.price;
  item.sold = true;
  G.run.deck.push({ ...item.inst });
  return true;
}
export function buyRelic() {
  const item = G.shop.relic;
  if (!item || item.sold || G.run.gold < item.price) return false;
  G.run.gold -= item.price;
  item.sold = true;
  G.run.relics.push(item.id);
  if (item.id === 'stone-heart') { G.run.maxHp += 12; G.run.hp = Math.min(G.run.maxHp, G.run.hp + 12); }
  return true;
}
export function buyPotion(index) {
  const item = G.shop.potions[index];
  const slot = G.run.potions.indexOf(null);
  if (!item || item.sold || G.run.gold < item.price || slot < 0) return false;
  G.run.gold -= item.price;
  item.sold = true;
  G.run.potions[slot] = item.id;
  return true;
}
export function removeCardAt(deckIndex) {
  if (G.shop.removed || G.run.gold < G.shop.removePrice) return false;
  if (deckIndex < 0 || deckIndex >= G.run.deck.length) return false;
  G.run.gold -= G.shop.removePrice;
  G.shop.removed = true;
  G.run.deck.splice(deckIndex, 1);
  return true;
}
