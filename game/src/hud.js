// Top HUD (HP, gold, deck, relics, potions), the always-visible mini-map
// strip, toasts, floating combat numbers and screen shake.
import { G } from './state.js';
import { RELIC_BY_ID, POTION_BY_ID } from './relics.js';
import { NODE_INFO, ACT_NAMES } from './map-gen.js';
import { isMuted } from './audio.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export function hpBar(hp, maxHp, extra = '') {
  const pct = Math.max(0, Math.min(100, (hp / Math.max(1, maxHp)) * 100));
  return `<div class="hpbar" ${extra}><i style="width:${pct}%"></i><b>❤️ ${Math.max(0, hp)} / ${maxHp}</b></div>`;
}
export function renderHud(onPotion) {
  const el = document.getElementById('hud');
  const run = G.run;
  if (!run) {
    el.innerHTML = `<div class="logo">🔥 EMBER DECK<small>THE NINTH DESCENT</small></div>
      <div class="spacer"></div>
      <button class="hud-btn" data-act="help">❓ How to play</button>
      <button class="hud-btn" data-act="mute">${isMuted() ? '🔇 Sound off' : '🔊 Sound on'}</button>`;
    return;
  }
  const relics = run.relics.map(id => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</div>`;
  }).join('') || '<span style="color:var(--dim);font-size:12px">no relics yet</span>';
  const potions = run.potions.map((p, i) => p
    ? `<button class="potion" data-potion="${i}" title="${esc(POTION_BY_ID[p].name)} — ${esc(POTION_BY_ID[p].text)} (click to use)">${POTION_BY_ID[p].icon}</button>`
    : `<div class="potion empty" title="Empty potion slot">·</div>`).join('');
  el.innerHTML = `
    <div class="logo">🔥 EMBER DECK<small>THE NINTH DESCENT</small></div>
    <div><span class="lab" style="font-size:10px;letter-spacing:2px;color:var(--dim)">THE DELVER</span>${hpBar(run.hp, run.maxHp)}</div>
    <div class="hud-stat"><span class="lab">GOLD</span>🪙 ${run.gold}</div>
    <div class="hud-stat"><span class="lab">ACT–FLOOR</span>${run.act}–${run.stats.floors + 1}</div>
    <button class="hud-btn" data-act="deck" title="View your deck">🂠 Deck ${run.deck.length}</button>
    <div class="relic-bar" title="Relics">${relics}</div>
    <div class="relic-bar" title="Potions — click to use">${potions}</div>
    <div class="spacer"></div>
    <div class="hud-stat" style="font-size:12px;color:var(--dim)"><span class="lab">SEED</span>${esc(run.seed)}</div>
    <button class="hud-btn" data-act="map">🗺️ Map (M)</button>
    <button class="hud-btn" data-act="help">❓</button>
    <button class="hud-btn" data-act="mute">${isMuted() ? '🔇' : '🔊'}</button>
    <button class="hud-btn" data-act="pause">⏸️</button>`;
  el.querySelectorAll('[data-potion]').forEach(btn =>
    btn.addEventListener('click', () => onPotion && onPotion(Number(btn.dataset.potion))));
}
export function renderMinimap() {
  const el = document.getElementById('minimap');
  const run = G.run;
  if (!run) { el.innerHTML = '<span>Descend through three acts. Build a deck. Burn the Ninth Flame.</span>'; return; }
  const map = run.maps[run.act - 1];
  // The strip shows one node per row: the road you took, then the road ahead.
  const byRow = [];
  for (const node of map.nodes) {
    if (!byRow[node.row]) byRow[node.row] = [];
    byRow[node.row].push(node);
  }
  let html = `<span class="act-lab">ACT ${run.act} · ${esc(ACT_NAMES[run.act - 1]).toUpperCase()}</span>`;
  byRow.forEach((rowNodes, row) => {
    const visited = rowNodes.find(n => n.visited);
    const here = rowNodes.find(n => n.id === run.nodeId);
    const shown = here || visited || rowNodes[0];
    const info = NODE_INFO[shown.type];
    const cls = here ? 'here' : visited ? 'done' : shown.type === 'boss' ? 'boss' : '';
    if (row > 0) html += `<span class="mm-edge ${visited || here ? 'done' : ''}"></span>`;
    html += `<span class="mm-node ${cls}" title="Row ${row + 1}: ${info.label}${rowNodes.length > 1 ? ` (${rowNodes.length} rooms)` : ''}">${info.icon}</span>`;
  });
  html += `<span style="margin-left:14px">❤️ ${Math.max(0, run.hp)}/${run.maxHp} · 🪙 ${run.gold} · 🂠 ${run.deck.length} cards · 🏆 ${G.meta ? G.meta.wins : 0} wins</span>`;
  el.innerHTML = html;
}
let toastTimer = 0;
export function toast(text, ms = 2600) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}
export function floater(x, y, text, color = '#ffd98a', size = 30) {
  const layer = document.getElementById('floaters');
  const el = document.createElement('div');
  el.className = 'floater';
  el.textContent = text;
  el.style.left = x + 'px'; el.style.top = y + 'px';
  el.style.color = color; el.style.fontSize = size + 'px';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}
export function floaterAt(element, text, color, size) {
  if (!element) return;
  const r = element.getBoundingClientRect();
  floater(r.left + r.width / 2, r.top + r.height / 3, text, color, size);
}
export function shakeStage() {
  const app = document.getElementById('app');
  app.classList.remove('shake');
  void app.offsetWidth;
  app.classList.add('shake');
}
