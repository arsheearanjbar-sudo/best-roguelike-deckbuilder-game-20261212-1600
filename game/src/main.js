// Ember Deck — The Ninth Descent. Boot, run flow, room dispatch,
// overlays, save/resume, and screenshot state hooks (#shot=cover|map|reward|shop).
import { G, syncRngState } from './state.js';
import { makeRng, randomSeedText } from './rng.js';
import { starterDeck, rollRewardCards, cardName, isTargeted } from './cards.js';
import { generateActMap, openNodes, nodeById } from './map-gen.js';
import { startCombat, playCard, endTurn, usePotion, makeEnemy, canPlay } from './combat.js';
import { buildReward, claimRewardExtras } from './rewards.js';
import { buildShop, buyCard, buyRelic, buyPotion, removeCardAt } from './shop.js';
import { rollEvent } from './events.js';
import { rollRelic, POTIONS, RELIC_BY_ID } from './relics.js';
import { renderHud, renderMinimap, toast, floaterAt, floater } from './hud.js';
import {
  renderTitle, renderCombatScreen, renderMapScreen, renderReward, renderShop,
  renderRest, renderEvent, renderTreasure, renderEnd, helpHtml, deckHtml,
  pauseHtml, wireActions,
} from './screens.js';
import { renderMap, wireMap } from './render-map.js';
import { sfx, isMuted, setMuted } from './audio.js';
import { startEmbers } from './particles.js';
import { saveRun, loadRun, clearRun, loadMeta, recordRunEnd, loadSettings, saveSettings } from './save.js';
import { bindKeys } from './input.js';

const stage = document.getElementById('stage');
const overlayEl = document.getElementById('overlay');

function newRun(seedText) {
  const seed = (seedText || '').trim() || randomSeedText();
  G.rng = makeRng(seed);
  const maps = [1, 2, 3].map(act => generateActMap(G.rng, act));
  G.run = {
    seed, act: 1, nodeId: null, hp: 75, maxHp: 75, gold: 99,
    deck: starterDeck(), relics: [], potions: ['heal', null, null],
    maps, phoenixUsed: false, recorded: false,
    stats: { floors: 0, kills: 0, cardsPlayed: 0, damageDealt: 0 },
    rngState: G.rng.state,
  };
  G.combat = null; G.reward = null; G.shop = null; G.event = null;
  G.screen = 'map'; G.overlay = null; G.busy = false; G.selectedCard = -1;
  toast(`🌱 New descent — seed ${seed}. Choose your first room.`);
  render();
}
function continueRun() {
  const saved = loadRun();
  if (!saved) { toast('No saved descent found'); return; }
  G.run = saved;
  G.rng = makeRng(saved.seed);
  if (saved.rngState) G.rng.state = saved.rngState;
  G.combat = null; G.screen = 'map'; G.overlay = null; G.busy = false;
  toast('▶ Descent resumed — choose the next room.');
  render();
}
function persist() {
  if (G.run && !['title', 'over', 'victory'].includes(G.screen)) {
    syncRngState();
    saveRun(G.run);
  }
}
function finishRun(won) {
  if (!G.run.recorded) {
    G.run.recorded = true;
    G.meta = recordRunEnd(G.meta, G.run, won);
  }
  clearRun();
  G.screen = won ? 'victory' : 'over';
  G.overlay = null; G.busy = false;
  render();
}
function advanceAfterBoss() {
  if (G.run.act >= 3) { finishRun(true); return; }
  G.run.act += 1;
  G.run.nodeId = null;
  const heal = Math.floor(G.run.maxHp * 0.25);
  G.run.hp = Math.min(G.run.maxHp, G.run.hp + heal);
  G.screen = 'map';
  toast(`👑 Act cleared! You descend to Act ${G.run.act} and recover ${heal} HP.`, 3600);
  sfx.victory();
  render();
}
function backToMap() {
  G.combat = null; G.reward = null; G.shop = null; G.event = null; G.treasure = null;
  G.screen = 'map'; G.overlay = null;
  render();
}
function enterNode(nodeId) {
  const run = G.run;
  const map = run.maps[run.act - 1];
  if (!openNodes(map, run.nodeId).includes(nodeId)) { toast('That room is not connected to your road'); return; }
  const node = nodeById(map, nodeId);
  node.visited = true;
  run.nodeId = nodeId;
  run.stats.floors += 1;
  sfx.select();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(node.type);
    G.screen = 'combat';
  } else if (node.type === 'shop') {
    G.shop = buildShop(); G.screen = 'shop'; sfx.coin();
  } else if (node.type === 'rest') {
    G.screen = 'rest';
  } else if (node.type === 'event') {
    G.event = rollEvent(G.rng); G.screen = 'event';
  } else if (node.type === 'treasure') {
    G.treasure = { gold: G.rng.int(40, 80), relic: rollRelic(G.rng, run.relics) };
    G.screen = 'treasure'; sfx.coin();
  }
  render();
}
G.onCombatEnd = (won, kind) => {
  if (!won) return;
  G.reward = buildReward(kind);
  claimRewardExtras(G.reward);
  G.screen = 'reward';
  render();
};
G.onDeath = () => { setTimeout(() => finishRun(false), 900 / (G.settings.speed || 1)); };

function afterReward() {
  const kind = G.reward ? G.reward.kind : 'battle';
  G.reward = null; G.combat = null;
  if (kind === 'boss') advanceAfterBoss();
  else backToMap();
}
function openPickOverlay(title, onPick) {
  G.overlay = 'pick';
  G.overlayData = { title, cards: G.run.deck, onPick };
  render();
}
function upgradeCardAt(index) {
  const inst = G.run.deck[index];
  if (!inst) return false;
  if (inst.up) { toast(`${cardName(inst)} is already upgraded`); return false; }
  inst.up = true;
  toast(`⚒️ Upgraded to ${cardName(inst)}!`);
  sfx.victory();
  return true;
}
function applyEventFx(fx) {
  const run = G.run;
  if (fx.gold && fx.gold < 0 && run.gold < -fx.gold) { toast('Not enough gold for that choice'); return false; }
  if (fx.hp) run.hp = Math.min(run.maxHp, run.hp + fx.hp);
  if (fx.maxHp) { run.maxHp = Math.max(10, run.maxHp + fx.maxHp); run.hp = Math.min(run.hp, run.maxHp); }
  if (fx.gold) run.gold += fx.gold;
  if (fx.relic) {
    const id = rollRelic(G.rng, run.relics);
    if (id) { run.relics.push(id); toast(`${RELIC_BY_ID[id].icon} Gained relic: ${RELIC_BY_ID[id].name}`); }
  }
  if (fx.card) { const c = rollRewardCards(G.rng, 1)[0]; run.deck.push(c); toast(`🂠 Gained ${cardName(c)}`); }
  if (fx.rareCard) { const c = rollRewardCards(G.rng, 1, 1)[0]; run.deck.push(c); toast(`🌟 Gained rare card ${cardName(c)}`); }
  if (fx.curse) { run.deck.push({ id: 'frail-curse', up: false }); toast('🥀 A Frail Curse joins your deck…'); }
  if (fx.potion) {
    const slot = run.potions.indexOf(null);
    if (slot >= 0) { run.potions[slot] = G.rng.pick(POTIONS).id; toast('🧪 Gained a potion'); }
    else toast('Potion slots full — it stays behind');
  }
  if (fx.upgradeRandom) {
    const options = run.deck.map((c, i) => i).filter(i => !run.deck[i].up);
    if (options.length) upgradeCardAt(G.rng.pick(options));
  }
  if (fx.gamble) {
    if (run.gold < fx.gamble) { toast('Not enough gold to gamble'); return false; }
    if (G.rng.chance(0.5)) { run.gold += 90; toast('🎲 The ghost cackles — you win 90 gold!'); sfx.coin(); }
    else { run.gold -= fx.gamble; toast('🎲 The dice betray you — 40 gold gone.'); sfx.hurt(); }
  }
  if (run.hp <= 0) { finishRun(false); return true; }
  if (fx.upgradeChoice) { openPickOverlay('⚒️ Choose a card to upgrade', i => { upgradeCardAt(i); backToMap(); }); return true; }
  if (fx.removeChoice) {
    openPickOverlay('✂️ Choose a card to remove', i => {
      const [gone] = run.deck.splice(i, 1);
      toast(`✂️ Removed ${cardName(gone)} from your deck`);
      backToMap();
    });
    return true;
  }
  return true;
}

const A = {
  action(name) {
    if (name === 'new') newRun('');
    else if (name === 'continue') continueRun();
    else if (name === 'seeded') {
      const input = document.getElementById('seed-input');
      newRun(input ? input.value : '');
    }
    else if (name === 'title') { G.screen = 'title'; G.overlay = null; render(); }
    else if (name === 'help') { G.overlay = 'help'; render(); }
    else if (name === 'deck') {
      if (G.run) { G.overlay = 'pick'; G.overlayData = { title: '🂠 Your deck', cards: G.run.deck, onPick: null }; render(); }
    }
    else if (name === 'map') {
      if (G.run && G.screen !== 'map') { G.overlay = 'map'; render(); }
      else if (G.overlay === 'map') { G.overlay = null; render(); }
    }
    else if (name === 'mute') { setMuted(!isMuted()); toast(isMuted() ? '🔇 Sound off' : '🔊 Sound on'); render(); }
    else if (name === 'pause') { if (G.run) { G.overlay = 'pause'; render(); } }
    else if (name === 'close-overlay') { G.overlay = null; G.overlayData = null; render(); }
    else if (name === 'speed') {
      G.settings.speed = G.settings.speed >= 3 ? 1 : G.settings.speed + 1;
      saveSettings(G.settings); render();
    }
    else if (name === 'abandon') { clearRun(); G.run = null; G.combat = null; G.screen = 'title'; G.overlay = null; render(); }
    else if (name === 'end-turn') endTurn();
    else if (name === 'skip-reward') afterReward();
    else if (name === 'leave-room') backToMap();
    else if (name === 'claim-treasure') {
      G.run.gold += G.treasure.gold;
      if (G.treasure.relic) {
        G.run.relics.push(G.treasure.relic);
        if (G.treasure.relic === 'stone-heart') { G.run.maxHp += 12; G.run.hp += 12; }
      }
      sfx.coin(); backToMap();
    }
    else if (name === 'rest-heal') {
      const heal = Math.floor(G.run.maxHp * 0.3);
      G.run.hp = Math.min(G.run.maxHp, G.run.hp + heal);
      toast(`😴 Rested — healed ${heal} HP`); sfx.potion(); backToMap();
    }
    else if (name === 'rest-upgrade') {
      openPickOverlay('⚒️ Choose a card to upgrade', i => { if (upgradeCardAt(i)) backToMap(); else render(); });
    }
  },
  enterNode,
  cardClick(index) {
    const c = G.combat;
    if (!c || G.busy) return;
    const inst = c.hand[index];
    if (!inst) return;
    if (!canPlay(index)) { toast(`⚡ ${cardName(inst)} costs more Energy than you have`); return; }
    if (isTargeted(inst)) {
      G.selectedCard = G.selectedCard === index ? -1 : index;
      sfx.select();
      render();
    } else {
      playCard(index);
    }
  },
  enemyClick(uid) {
    if (G.selectedCard < 0 || G.busy) return;
    const index = G.selectedCard;
    playCard(index, uid);
  },
  viewPile(which) {
    const c = G.combat;
    G.overlay = 'pick';
    G.overlayData = {
      title: which === 'draw' ? '🂠 Draw pile' : '🗑️ Discard pile',
      cards: which === 'draw' ? c.draw : c.discard, onPick: null,
    };
    render();
  },
  rewardPick(index) {
    const inst = G.reward.cards[index];
    G.run.deck.push({ ...inst });
    toast(`🂠 ${cardName(inst)} joins your deck (${G.run.deck.length} cards)`);
    sfx.card();
    afterReward();
  },
  shopBuy(what) {
    let ok = false;
    if (what.startsWith('card-')) ok = buyCard(Number(what.slice(5)));
    else if (what === 'relic') ok = buyRelic();
    else if (what.startsWith('potion-')) ok = buyPotion(Number(what.slice(7)));
    else if (what === 'remove') {
      if (G.shop.removed) { toast('The merchant already removed a card'); return; }
      if (G.run.gold < G.shop.removePrice) { toast('Not enough gold'); return; }
      openPickOverlay('✂️ Choose a card to remove forever', i => {
        if (removeCardAt(i)) { toast('✂️ Card removed — the deck breathes easier'); sfx.coin(); }
        G.overlay = null; render();
      });
      return;
    }
    if (ok) { sfx.coin(); toast('🛒 Purchased!'); }
    else toast('Cannot buy that (gold, slots, or already sold)');
    render();
  },
  eventChoice(index) {
    const fx = G.event.choices[index].fx;
    const before = G.screen;
    if (applyEventFx(fx)) {
      if (G.screen === before && !G.overlay) backToMap();
      else render();
    }
  },
};

function renderOverlay() {
  if (!G.overlay) { overlayEl.className = ''; overlayEl.innerHTML = ''; return; }
  overlayEl.className = 'show';
  if (G.overlay === 'help') overlayEl.innerHTML = helpHtml();
  else if (G.overlay === 'pause') overlayEl.innerHTML = pauseHtml();
  else if (G.overlay === 'map') {
    overlayEl.innerHTML = `<div class="panel" style="max-width:980px;padding:16px">
      <h2 class="screen-title" style="font-size:24px">🗺️ The road ahead</h2>
      ${renderMap(() => {}, { readOnly: true })}
      <div class="btn-row"><button class="ghost-btn" data-act="close-overlay">Close (M)</button></div></div>`;
    wireMap(overlayEl, () => {});
  } else if (G.overlay === 'pick' && G.overlayData) {
    overlayEl.innerHTML = deckHtml(G.overlayData.title, G.overlayData.cards, !!G.overlayData.onPick);
    overlayEl.querySelectorAll('[data-pick]').forEach(el =>
      el.addEventListener('click', () => {
        const onPick = G.overlayData.onPick;
        G.overlay = null; G.overlayData = null;
        if (onPick) onPick(Number(el.dataset.pick));
      }));
  }
  wireActions(overlayEl, A);
}
function render() {
  renderHud(index => { usePotion(index); });
  document.querySelectorAll('#hud [data-act]').forEach(el =>
    el.addEventListener('click', () => A.action(el.dataset.act)));
  renderMinimap();
  if (G.screen === 'title') renderTitle(stage, A, !!loadRun());
  else if (G.screen === 'map') renderMapScreen(stage, A);
  else if (G.screen === 'combat') renderCombatScreen(stage, A);
  else if (G.screen === 'reward') renderReward(stage, A);
  else if (G.screen === 'shop') renderShop(stage, A);
  else if (G.screen === 'rest') renderRest(stage, A);
  else if (G.screen === 'event') renderEvent(stage, A);
  else if (G.screen === 'treasure') renderTreasure(stage, A);
  else if (G.screen === 'over') renderEnd(stage, A, false);
  else if (G.screen === 'victory') renderEnd(stage, A, true);
  renderOverlay();
  persist();
}
G.render = render;

// ---- screenshot hooks: rich mid-run states built by the real systems ----
function setupShot(kind) {
  newRun('ember-ninth-7');
  const run = G.run;
  run.gold = 342; run.hp = 58; run.maxHp = 82;
  run.deck.push(
    { id: 'detonate', up: false }, { id: 'frost-shard', up: true },
    { id: 'quick-jab', up: false }, { id: 'rime-wall', up: false },
    { id: 'kindle', up: true }, { id: 'flurry', up: false },
    { id: 'forge-rage', up: false }, { id: 'sunder', up: true });
  run.relics = ['ember-core', 'frost-heart', 'war-banner', 'swift-boots'];
  run.potions = ['heal', 'energy', 'damage'];
  run.stats = { floors: 5, kills: 11, cardsPlayed: 47, damageDealt: 412 };
  // walk a visible path up the act map
  const map = run.maps[0];
  let current = map.nodes.find(n => n.row === 0);
  for (let step = 0; step < 4 && current; step++) {
    current.visited = true;
    run.nodeId = current.id;
    const nextId = current.next[0];
    current = nodeById(map, nextId);
  }
  if (kind === 'map') { G.screen = 'map'; render(); return; }
  if (kind === 'reward') {
    G.reward = buildReward('elite');
    G.reward.cards = [{ id: 'immolate', up: false }, { id: 'glacier', up: false }, { id: 'twin-fang', up: true }];
    G.reward.gold = 48;
    if (!G.reward.relic) G.reward.relic = 'phoenix-feather';
    G.reward.potion = 'damage';
    G.screen = 'reward'; render(); return;
  }
  if (kind === 'shop') {
    G.shop = buildShop();
    G.shop.cards[0].inst = { id: 'wildfire', up: false };
    G.shop.cards[1].inst = { id: 'blizzard', up: false };
    G.screen = 'shop'; render(); return;
  }
  // cover: mid-combat against an elite and two allies
  startCombat('elite');
  const c = G.combat;
  c.enemies = [makeEnemy('pyre-warden', 1, 5), makeEnemy('cinder-imp', 1, 5), makeEnemy('frost-wraith', 1, 5)];
  c.enemies[0].hp = 84; c.enemies[0].st.burn = 9; c.enemies[0].st.vuln = 2;
  c.enemies[0].intent = { k: 'atk', d: 8, h: 2 };
  c.enemies[1].hp = 19; c.enemies[1].st.burn = 4;
  c.enemies[1].intent = { k: 'atk', d: 6 };
  c.enemies[2].hp = 31; c.enemies[2].st.chill = 3; c.enemies[2].block = 8;
  c.enemies[2].intent = { k: 'debuff', s: 'weak', n: 2 };
  c.hand = [
    { id: 'detonate', up: false }, { id: 'frost-shard', up: true },
    { id: 'quick-jab', up: false }, { id: 'rime-wall', up: false },
    { id: 'kindle', up: true }];
  c.draw = run.deck.slice(0, 8).map(x => ({ ...x }));
  c.discard = run.deck.slice(8, 12).map(x => ({ ...x }));
  c.energy = 3; c.turn = 3;
  c.playerBlock = 9;
  c.playerSt.strength = 2; c.playerSt.thorns = 3;
  c.banner = '⚔️ Your turn 3 — the Warden is Burning: detonate it!';
  G.screen = 'combat';
  render();
  setTimeout(() => {
    const el = document.querySelector(`[data-enemy="${c.enemies[0].uid}"]`);
    floaterAt(el, '-18', '#ffd98a', 46);
    if (el) {
      const r = el.getBoundingClientRect();
      floater(r.left + r.width / 2, r.top + r.height / 3 + 52, '🔥 Burn 9', '#ff9a5c', 24);
    }
  }, 2650);
}

G.meta = loadMeta();
G.settings = loadSettings();
startEmbers();
bindKeys({
  cardKey(index) { if (G.screen === 'combat' && !G.overlay) A.cardClick(index); },
  endTurn() { if (G.screen === 'combat' && !G.overlay) endTurn(); },
  map() { A.action('map'); },
  mute() { A.action('mute'); },
  help() { A.action('help'); },
  escape() {
    if (G.overlay) { G.overlay = null; G.overlayData = null; render(); }
    else if (G.selectedCard >= 0) { G.selectedCard = -1; render(); }
    else if (G.run && G.screen !== 'title') { G.overlay = 'pause'; render(); }
  },
  seedEnter() { A.action('seeded'); },
});
const shotMatch = window.location.hash.match(/shot=(cover|map|reward|shop)/);
if (shotMatch) setupShot(shotMatch[1]);
else { G.screen = 'title'; render(); }
window.__emberDeck = { G, newRun, enterNode, playCard, endTurn, startCombat, setupShot };
