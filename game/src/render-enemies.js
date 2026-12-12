// The arena: delver on the left, enemies on the right, each with a big
// intent badge readable before the hit lands.
import { G } from './state.js';
import { intentInfo } from './combat.js';
import { activeStatuses } from './statuses.js';
import { enemyPortrait, delverPortrait } from './portraits.js';
import { esc, hpBar } from './hud.js';
import { isTargeted } from './cards.js';

export function statusChips(st) {
  const list = activeStatuses(st);
  if (!list.length) return '<div class="status-row"></div>';
  return `<div class="status-row">${list.map(s =>
    `<span class="status ${s.cls}" title="${esc(s.name)}: ${esc(s.tip)}">${s.icon} ${s.name} ${s.stacks}</span>`
  ).join('')}</div>`;
}
export function renderArena(onEnemyClick) {
  const c = G.combat, run = G.run;
  const targeting = G.selectedCard >= 0 && c.hand[G.selectedCard] && isTargeted(c.hand[G.selectedCard]);
  const foes = c.enemies.filter(e => e.hp > 0 || e.dying).map(enemy => {
    const intent = intentInfo(enemy);
    return `<div class="fighter ${targeting && enemy.hp > 0 ? 'targetable' : ''}"
        data-enemy="${enemy.uid}" ${targeting ? 'role="button" tabindex="0"' : ''}
        aria-label="${esc(enemy.name)}, ${enemy.hp} HP, intent ${intent.label} ${intent.text}">
      <div class="intent ${intent.cls}" title="Intent: ${intent.label}">
        <span class="ic">${intent.icon}</span>
        <span>${intent.text}<small>${intent.label}</small></span>
      </div>
      <div class="ring"></div>
      ${enemyPortrait(enemy.shape, enemy.hue, enemy.boss ? 196 : enemy.elite ? 184 : 164)}
      ${enemy.block > 0 ? `<div class="blockchip">🛡️ ${enemy.block}</div>` : ''}
      <div class="nameplate">${esc(enemy.name)}<small>${esc(enemy.title)}${enemy.phase === 2 ? ' · PHASE 2' : ''}</small></div>
      ${hpBar(enemy.hp, enemy.maxHp)}
      ${statusChips(enemy.st)}
    </div>`;
  }).join('');
  const powers = [
    c.powers.pyre ? `<span class="status st-burn">❤️‍🔥 Pyre Heart ${c.powers.pyre}</span>` : '',
    c.powers.momentum ? `<span class="status st-dex">🌀 Momentum ${c.powers.momentum}</span>` : '',
    c.powers.glacier ? `<span class="status st-chill">🏔️ Glacier Form</span>` : '',
  ].join('');
  return `<div class="arena">
    <div class="turn-banner">${esc(c.banner)}${targeting ? ' — 🎯 choose a target (Esc to cancel)' : ''}</div>
    <div class="fighter" data-player>
      ${delverPortrait(172)}
      ${c.playerBlock > 0 ? `<div class="blockchip">🛡️ ${c.playerBlock}</div>` : ''}
      <div class="nameplate">The Delver<small>keeper of the ember deck</small></div>
      ${hpBar(run.hp, run.maxHp)}
      ${statusChips(c.playerSt)}
      ${powers ? `<div class="status-row">${powers}</div>` : ''}
    </div>
    <div class="foes">${foes}</div>
  </div>`;
}
export function wireArena(root, onEnemyClick) {
  root.querySelectorAll('[data-enemy]').forEach(el => {
    el.addEventListener('click', () => onEnemyClick(Number(el.dataset.enemy)));
    el.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ' ') onEnemyClick(Number(el.dataset.enemy));
    });
  });
}
