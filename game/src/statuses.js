// Status definitions and the arithmetic every hit goes through.
export const STATUS_INFO = {
  burn:   { icon: '🔥', name: 'Burn',       cls: 'st-burn',   tip: 'Takes this much damage at the start of its turn, then Burn drops by 1.' },
  chill:  { icon: '❄️', name: 'Chill',      cls: 'st-chill',  tip: 'Attacks deal 1 less per Chill. At 5+ Chill it skips its attack and Chill halves.' },
  vuln:   { icon: '💢', name: 'Vulnerable', cls: 'st-vuln',   tip: 'Takes 50% more damage from attacks.' },
  weak:   { icon: '🌀', name: 'Weak',       cls: 'st-weak',   tip: 'Deals 25% less damage with attacks.' },
  strength:{ icon: '💪', name: 'Strength',  cls: 'st-str',    tip: 'Attacks deal this much more damage.' },
  dex:    { icon: '🤸', name: 'Dexterity',  cls: 'st-dex',    tip: 'Cards that grant Block grant this much more.' },
  thorns: { icon: '🌵', name: 'Thorns',     cls: 'st-thorns', tip: 'Attackers take this much damage back.' },
  regen:  { icon: '🌿', name: 'Regen',      cls: 'st-regen',  tip: 'Heals this much at the start of your turn.' },
  frail:  { icon: '🥀', name: 'Frail',      cls: 'st-frail',  tip: 'Block gained from cards is reduced by 25%.' },
};
export function emptyStatuses() {
  return { burn: 0, chill: 0, vuln: 0, weak: 0, strength: 0, dex: 0, thorns: 0, regen: 0, frail: 0 };
}
export function activeStatuses(st) {
  return Object.keys(STATUS_INFO).filter(k => st[k] > 0)
    .map(k => ({ key: k, stacks: st[k], ...STATUS_INFO[k] }));
}
// Damage one attack hit deals, after Strength / Weak / Chill / Vulnerable.
export function attackDamage(base, attackerSt, defenderSt) {
  let dmg = base + (attackerSt.strength || 0);
  if (attackerSt.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (attackerSt.chill > 0) dmg -= attackerSt.chill;
  if (defenderSt.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}
export function blockGain(base, st) {
  let b = base + (st.dex || 0);
  if (st.frail > 0) b = Math.floor(b * 0.75);
  return Math.max(0, b);
}
export function decayTurnStatuses(st) {
  for (const k of ['vuln', 'weak', 'frail']) if (st[k] > 0) st[k]--;
}
