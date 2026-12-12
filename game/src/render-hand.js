// Card rendering and the fanned hand: hover lift, fan rotation,
// click to play / click to target, number-key hints.
import { G } from './state.js';
import { cardDef, cardText, cardName, KEYWORDS } from './cards.js';
import { esc } from './hud.js';

export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const kw = def.kw.map(k => KEYWORDS[k]).join(' · ');
  return `<div class="card r-${def.rarity} ${opts.cls || ''}" ${opts.attrs || ''}
      title="${esc(def.name)} — ${esc(def.type)}, ${esc(def.rarity)}">
    <div class="cost" title="Energy cost">${def.cost}</div>
    <div class="cname">${esc(cardName(inst))}</div>
    <div class="ctype">${def.type} · ${def.rarity}</div>
    <div class="art art-${def.arch}">${def.art}</div>
    <div class="ctext">${cardText(inst)}</div>
    ${kw ? `<div class="kw">${kw}</div>` : ''}
    <div class="arch">${def.arch} path</div>
    ${opts.keyHint ? `<div class="key-hint">${opts.keyHint}</div>` : ''}
  </div>`;
}
export function renderHand(onCardClick) {
  const c = G.combat;
  const n = c.hand.length;
  const cards = c.hand.map((inst, i) => {
    const def = cardDef(inst);
    const mid = (n - 1) / 2;
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 7;
    const playable = def.cost <= c.energy && !G.busy;
    const selected = G.selectedCard === i;
    return `<button type="button" class="hand-card" data-hand="${i}"
        style="background:none;border:none;padding:0"
        aria-label="Play ${esc(cardName(inst))}, cost ${def.cost}">
      ${cardHtml(inst, {
        cls: `${playable ? '' : 'unplayable'} ${selected ? 'selected' : ''}`,
        attrs: `style="transform:rotate(${rot}deg) translateY(${lift}px)"`,
        keyHint: i < 9 ? String(i + 1) : '',
      })}
    </button>`;
  }).join('');
  return `<div class="hand" role="group" aria-label="Your hand">${cards ||
    '<div style="color:var(--dim);font-size:17px;padding-bottom:70px">Hand empty — end the turn (E)</div>'}</div>`;
}
export function wireHand(root, onCardClick) {
  root.querySelectorAll('[data-hand]').forEach(el =>
    el.addEventListener('click', () => onCardClick(Number(el.dataset.hand), el)));
}
export function renderPiles(onPile) {
  const c = G.combat;
  return `
    <button class="pile" data-pile="draw" title="Draw pile — click to view">
      <div class="stack">🂠</div><b>${c.draw.length}</b><span>DRAW</span></button>`;
}
export function renderDiscardPile() {
  const c = G.combat;
  return `
    <button class="pile" data-pile="discard" title="Discard pile — click to view">
      <div class="stack" style="background:repeating-linear-gradient(45deg,#3e2a20 0 7px,#2e1f16 7px 14px)">🗑️</div>
      <b>${c.discard.length}</b><span>DISCARD</span></button>`;
}
export function renderEnergy() {
  const c = G.combat;
  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<div class="orb ${i < c.energy ? 'full' : ''}">⚡</div>`).join('');
  return `<div class="energy"><div class="orbs">${orbs}</div>
    <span>ENERGY ${c.energy}/${c.maxEnergy}</span></div>`;
}
