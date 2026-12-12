// Every screen of the descent: title, map, combat, reward, shop, rest,
// event, treasure, victory and defeat — plus overlays (help, deck, pause).
import { G } from './state.js';
import { esc, toast } from './hud.js';
import { cardHtml, renderHand, wireHand, renderPiles, renderDiscardPile, renderEnergy } from './render-hand.js';
import { renderArena, wireArena } from './render-enemies.js';
import { renderMap, wireMap } from './render-map.js';
import { RELIC_BY_ID, POTION_BY_ID } from './relics.js';
import { cardName } from './cards.js';
import { isMuted } from './audio.js';

function statsGrid(run) {
  const s = run.stats;
  const item = (lab, val) => `<div><span class="lab">${lab}</span>${val}</div>`;
  return `<div class="stats-grid">
    ${item('FLOORS', s.floors)}${item('KILLS', s.kills)}
    ${item('CARDS PLAYED', s.cardsPlayed)}${item('DAMAGE DEALT', s.damageDealt)}
    ${item('ACT REACHED', run.act)}${item('DECK SIZE', run.deck.length)}
    ${item('RELICS', run.relics.length)}${item('SEED', esc(run.seed))}
  </div>`;
}
export function renderTitle(stage, A, hasSave) {
  const meta = G.meta;
  stage.innerHTML = `<div class="screen">
    <div style="font-size:64px">🔥</div>
    <h1 class="title">EMBER DECK</h1>
    <div class="subtitle">— THE NINTH DESCENT —</div>
    <p class="lede">A roguelike deckbuilder. Descend three acts of branching rooms,
      read every enemy intent before it lands, and forge a deck of
      <b style="color:#ff9a5c">Burn</b>, <b style="color:#bdeefc">Frost</b>,
      <b style="color:#c8f0a8">Combo</b> and <b style="color:#ffd98a">Might</b>
      strong enough to snuff the Ninth Flame.</p>
    <div class="btn-row">
      ${hasSave ? '<button class="big-btn" data-act="continue">▶ Continue the descent</button>' : ''}
      <button class="big-btn" data-act="new">🆕 New Run</button>
      <button class="ghost-btn" data-act="help">❓ How to play</button>
    </div>
    <div class="btn-row">
      <input class="seed" id="seed-input" placeholder="enter a seed (optional)" maxlength="24" aria-label="Seed">
      <button class="ghost-btn" data-act="seeded">🌱 Start with seed</button>
    </div>
    <div style="color:var(--dim);font-size:15px">
      🏆 ${meta.wins} victories · ${meta.runs} runs · best floor ${meta.bestFloor} · ${meta.kills} lifetime kills
    </div>
    <div style="color:var(--dim);font-size:13px">Keyboard + mouse · works fully offline · progress saves automatically</div>
  </div>`;
  wireActions(stage, A);
}
export function renderCombatScreen(stage, A) {
  stage.innerHTML = `
    ${renderArena(A.enemyClick)}
    <div class="combat-bar">
      ${renderPiles()}
      ${renderEnergy()}
      ${renderHand(A.cardClick)}
      <button class="end-turn" data-act="end-turn" ${G.busy ? 'disabled' : ''}>
        End Turn<small>KEY E · ENEMIES ACT</small></button>
      ${renderDiscardPile()}
    </div>`;
  wireHand(stage, A.cardClick);
  wireArena(stage, A.enemyClick);
  wireActions(stage, A);
  stage.querySelectorAll('[data-pile]').forEach(el =>
    el.addEventListener('click', () => A.viewPile(el.dataset.pile)));
}
export function renderMapScreen(stage, A) {
  stage.innerHTML = `
    <div style="text-align:center;padding-top:8px">
      <h2 class="screen-title">🗺️ Choose your road</h2>
      <div style="color:var(--dim)">Every room is a wager: elites pay relics, shops thin the deck, rest mends or sharpens.</div>
    </div>
    ${renderMap(A.enterNode)}`;
  wireMap(stage, A.enterNode);
}
export function renderReward(stage, A) {
  const r = G.reward, run = G.run;
  const extras = [
    `<span>🪙 +${r.gold} gold</span>`,
    r.relic ? `<span title="${esc(RELIC_BY_ID[r.relic].text)}">${RELIC_BY_ID[r.relic].icon} ${esc(RELIC_BY_ID[r.relic].name)} (relic)</span>` : '',
    r.potion ? `<span title="${esc(POTION_BY_ID[r.potion].text)}">${POTION_BY_ID[r.potion].icon} ${esc(POTION_BY_ID[r.potion].name)}</span>` : '',
    `<span>🂠 Deck: ${run.deck.length} cards</span>`,
    `<span>❤️ ${Math.max(0, run.hp)}/${run.maxHp}</span>`,
  ].filter(Boolean).join('<span style="color:var(--line)">|</span>');
  stage.innerHTML = `<div class="screen">
    <h2 class="screen-title">${r.kind === 'boss' ? '👑 Boss slain!' : r.kind === 'elite' ? '💀 Elite slain!' : '⚔️ Victory!'}</h2>
    <div class="reward-strip">${extras}</div>
    <p class="lede">Choose <b>one</b> card for your deck — or skip, and keep the deck lean.</p>
    <div class="choice-row">
      ${r.cards.map((inst, i) =>
        `<button class="choice-card" data-reward="${i}" aria-label="Take ${esc(cardName(inst))}">${cardHtml(inst, { cls: 'big' })}</button>`).join('')}
    </div>
    <button class="ghost-btn" data-act="skip-reward">Skip — take only the spoils</button>
  </div>`;
  stage.querySelectorAll('[data-reward]').forEach(el =>
    el.addEventListener('click', () => A.rewardPick(Number(el.dataset.reward))));
  wireActions(stage, A);
}
export function renderShop(stage, A) {
  const shop = G.shop, run = G.run;
  const priceTag = (p, sold) => sold
    ? '<div class="price cant">SOLD</div>'
    : `<div class="price ${run.gold < p ? 'cant' : ''}">🪙 ${p}</div>`;
  const relicWare = shop.relic ? `
    <button class="shop-item" data-buy="relic" aria-label="Buy relic">
      <div class="ware"><div class="wic">${RELIC_BY_ID[shop.relic.id].icon}</div>
        <div class="wname">${esc(RELIC_BY_ID[shop.relic.id].name)}</div>
        <div class="wtext">${esc(RELIC_BY_ID[shop.relic.id].text)}</div></div>
      ${priceTag(shop.relic.price, shop.relic.sold)}</button>` : '';
  const potionWares = shop.potions.map((p, i) => `
    <button class="shop-item" data-buy="potion-${i}" aria-label="Buy potion">
      <div class="ware" style="height:128px;width:128px"><div class="wic" style="font-size:38px">${POTION_BY_ID[p.id].icon}</div>
        <div class="wname">${esc(POTION_BY_ID[p.id].name)}</div>
        <div class="wtext">${esc(POTION_BY_ID[p.id].text)}</div></div>
      ${priceTag(p.price, p.sold)}</button>`).join('');
  stage.innerHTML = `<div class="screen" style="justify-content:flex-start;gap:10px;padding-top:8px">
    <h2 class="screen-title">🛒 The Ember Merchant</h2>
    <div class="reward-strip"><span>🪙 ${run.gold} gold</span><span>🂠 Deck: ${run.deck.length} cards</span>
      <span>❤️ ${Math.max(0, run.hp)}/${run.maxHp}</span>
      <span>🧪 ${run.potions.filter(Boolean).length}/3 potions</span></div>
    <div class="shop-grid">
      ${shop.cards.map((item, i) => `
        <button class="shop-item" data-buy="card-${i}" aria-label="Buy ${esc(cardName(item.inst))}">
          ${cardHtml(item.inst, { cls: 'mini' })}${priceTag(item.price, item.sold)}</button>`).join('')}
      ${relicWare}
    </div>
    <div class="shop-grid">
      ${potionWares}
      <button class="shop-item" data-buy="remove" aria-label="Remove a card">
        <div class="ware" style="height:128px;width:128px;border-color:#e5484d"><div class="wic" style="font-size:38px">✂️</div>
          <div class="wname">Card Removal</div>
          <div class="wtext">Thin your deck: remove one card forever.</div></div>
        ${priceTag(shop.removePrice, shop.removed)}</button>
    </div>
    <button class="big-btn" data-act="leave-room">Leave the shop →</button>
  </div>`;
  stage.querySelectorAll('[data-buy]').forEach(el =>
    el.addEventListener('click', () => A.shopBuy(el.dataset.buy)));
  wireActions(stage, A);
}
export function renderRest(stage, A) {
  const run = G.run;
  const heal = Math.floor(run.maxHp * 0.3);
  stage.innerHTML = `<div class="screen">
    <div class="event-art">🏕️</div>
    <h2 class="screen-title">A quiet campfire</h2>
    <p class="lede">The descent pauses. Mend your wounds, or sharpen a card for the road below.
      (❤️ ${Math.max(0, run.hp)}/${run.maxHp})</p>
    <div class="btn-row">
      <button class="big-btn" data-act="rest-heal">😴 Rest — heal ${heal} HP</button>
      <button class="big-btn" data-act="rest-upgrade">⚒️ Smith — upgrade a card</button>
    </div>
  </div>`;
  wireActions(stage, A);
}
export function renderEvent(stage, A) {
  const ev = G.event;
  stage.innerHTML = `<div class="screen">
    <div class="event-art">${ev.art}</div>
    <h2 class="screen-title">${esc(ev.title)}</h2>
    <p class="lede">${esc(ev.text)}</p>
    <div class="event-choices">
      ${ev.choices.map((ch, i) =>
        `<button class="event-choice" data-choice="${i}">${ch.label}</button>`).join('')}
    </div>
    <div style="color:var(--dim)">❤️ ${Math.max(0, G.run.hp)}/${G.run.maxHp} · 🪙 ${G.run.gold} · 🂠 ${G.run.deck.length} cards</div>
  </div>`;
  stage.querySelectorAll('[data-choice]').forEach(el =>
    el.addEventListener('click', () => A.eventChoice(Number(el.dataset.choice))));
}
export function renderTreasure(stage, A) {
  const t = G.treasure;
  stage.innerHTML = `<div class="screen">
    <div class="event-art">🎁</div>
    <h2 class="screen-title">A forgotten cache</h2>
    <div class="reward-strip">
      <span>🪙 +${t.gold} gold</span>
      ${t.relic ? `<span title="${esc(RELIC_BY_ID[t.relic].text)}">${RELIC_BY_ID[t.relic].icon} ${esc(RELIC_BY_ID[t.relic].name)} — ${esc(RELIC_BY_ID[t.relic].text)}</span>` : '<span>No relic this time</span>'}
    </div>
    <button class="big-btn" data-act="claim-treasure">Claim and descend →</button>
  </div>`;
  wireActions(stage, A);
}
export function renderEnd(stage, A, won) {
  const run = G.run;
  stage.innerHTML = `<div class="screen">
    <div class="event-art">${won ? '👑' : '💀'}</div>
    <h2 class="screen-title">${won ? 'THE NINTH FLAME IS SNUFFED' : 'THE DESCENT CLAIMS YOU'}</h2>
    <p class="lede">${won
      ? 'Three acts, one deck, and a fire that will not rise again. The ember deck cools in your hands — a legend now.'
      : 'Your cards scatter like ash on the stair. But every run teaches the deck a new shape. Descend again.'}</p>
    <div class="panel">${statsGrid(run)}
      <div style="margin-top:12px;color:var(--dim)">🏆 ${G.meta.wins} victories in ${G.meta.runs} runs</div></div>
    <div class="btn-row">
      <button class="big-btn" data-act="new">🆕 New Run</button>
      <button class="ghost-btn" data-act="title">Title screen</button>
    </div>
  </div>`;
  wireActions(stage, A);
}
export function helpHtml() {
  return `<div class="panel" style="max-width:760px">
    <h2 class="screen-title" style="font-size:27px">How to play</h2>
    <div class="help-grid" style="margin-top:14px">
      <div><b>Goal</b> — clear 3 acts of branching rooms and slay the Ninth Flame.</div>
      <div><b>Intents</b> — the badge above each enemy is exactly what it will do. Plan around it.</div>
      <div><b>Energy ⚡</b> — 3 per turn. Cards cost 0–3. Unspent energy is lost.</div>
      <div><b>Block 🛡️</b> — absorbs damage, then fades at your next turn (unless Glacier Form).</div>
      <div><b>Burn 🔥</b> — damage at the enemy\u2019s turn start, decays by 1. Detonate it!</div>
      <div><b>Chill ❄️</b> — weakens attacks; at 5+ the enemy skips its attack.</div>
      <div><b>Vulnerable 💢 / Weak 🌀</b> — +50% damage taken / −25% damage dealt.</div>
      <div><b>Deckbuilding</b> — rewards, shops, removal and upgrades shape every run.</div>
      <div><b>Mouse</b> — click a card; targeted cards then click an enemy.</div>
      <div><b>Keys</b> — 1–9 select cards · E end turn · M map · N mute · Esc cancel/pause</div>
    </div>
    <div class="btn-row" style="margin-top:18px"><button class="big-btn" data-act="close-overlay">Back to the descent</button></div>
  </div>`;
}
export function deckHtml(title, cards, pickAction) {
  const sorted = cards.slice().sort((a, b) => cardName(a).localeCompare(cardName(b)));
  return `<div class="panel" style="max-width:1120px">
    <h2 class="screen-title" style="font-size:27px">${esc(title)} (${cards.length})</h2>
    <div class="deck-grid">
      ${sorted.map(inst => {
        const realIndex = cards.indexOf(inst);
        return pickAction
          ? `<button class="choice-card" data-pick="${realIndex}">${cardHtml(inst, { cls: 'mini' })}</button>`
          : cardHtml(inst, { cls: 'mini' });
      }).join('') || '<p class="lede">Empty.</p>'}
    </div>
    <div class="btn-row"><button class="ghost-btn" data-act="close-overlay">Close</button></div>
  </div>`;
}
export function pauseHtml() {
  return `<div class="panel">
    <h2 class="screen-title" style="font-size:27px">⏸️ Paused</h2>
    <p class="lede">Seed <b>${esc(G.run ? G.run.seed : '—')}</b> · progress is saved automatically.</p>
    <div class="btn-row" style="margin-top:14px">
      <button class="big-btn" data-act="close-overlay">▶ Resume</button>
      <button class="ghost-btn" data-act="mute">${isMuted() ? '🔇 Sound off' : '🔊 Sound on'} (N)</button>
      <button class="ghost-btn" data-act="speed">⏩ Animation speed: ${G.settings.speed}×</button>
      <button class="ghost-btn" data-act="help">❓ How to play</button>
      <button class="ghost-btn" data-act="abandon">🏳️ Abandon run</button>
    </div>
  </div>`;
}
export function wireActions(root, A) {
  root.querySelectorAll('[data-act]').forEach(el =>
    el.addEventListener('click', () => A.action(el.dataset.act, el)));
}
export function showToastOnce(text) { toast(text); }
