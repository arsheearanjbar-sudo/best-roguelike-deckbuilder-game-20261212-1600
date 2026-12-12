// Combat engine: turns, energy, card effects, enemy intents executing
// one by one. Rendering is delegated to render-*.js via G.render().
import { G, hasRelic, logLine, delay } from './state.js';
import { cardDef, cardFx, cardName, isTargeted } from './cards.js';
import { ENEMY_BY_ID, encounterFor, scaleEnemy } from './enemies.js';
import { emptyStatuses, attackDamage, blockGain, decayTurnStatuses } from './statuses.js';
import { sfx } from './audio.js';
import { burst } from './particles.js';
import { floaterAt, shakeStage, toast } from './hud.js';
import { POTION_BY_ID } from './relics.js';

let uidCounter = 1;
export function makeEnemy(defId, act, floor) {
  const def = ENEMY_BY_ID[defId];
  const scale = scaleEnemy(def, act, floor);
  const hp = Math.round(G.rng.int(def.hp[0], def.hp[1]) * (def.boss ? 1 : scale.hpMult));
  const enemy = {
    uid: uidCounter++, defId, name: def.name, title: def.title,
    shape: def.shape, hue: def.hue, hp, maxHp: hp, block: 0,
    st: emptyStatuses(), intentIdx: G.rng.int(0, def.pattern.length - 1),
    elite: !!def.elite, boss: !!def.boss, phase: 1, dmgBonus: def.boss ? 0 : scale.dmgBonus,
    pattern: def.pattern, phase2: def.phase2 || null, dying: false,
  };
  enemy.intent = enemy.pattern[enemy.intentIdx % enemy.pattern.length];
  return enemy;
}
export function startCombat(kind) {
  const run = G.run;
  const ids = encounterFor(G.rng, run.act, kind, run.stats.floors);
  const drawPile = G.rng.shuffle(run.deck.map(c => ({ ...c })));
  const innate = drawPile.filter(c => cardDef(c).kw.includes('innate'));
  const rest = drawPile.filter(c => !cardDef(c).kw.includes('innate'));
  G.combat = {
    kind, turn: 1, energy: 3, maxEnergy: 3,
    enemies: ids.map(id => makeEnemy(id, run.act, run.stats.floors)),
    draw: rest, hand: [], discard: [], exhausted: [],
    playerBlock: 0, playerSt: emptyStatuses(),
    powers: { pyre: 0, momentum: 0, glacier: 0 },
    banner: kind === 'boss' ? '👹 BOSS — read its intent!' : kind === 'elite' ? '💀 ELITE — a relic awaits' : '⚔️ Your turn',
    over: false,
  };
  const c = G.combat;
  if (hasRelic('war-banner')) c.playerSt.strength += 1;
  if (hasRelic('iron-pendant')) c.playerSt.dex += 1;
  if (hasRelic('thorn-crown')) c.playerSt.thorns += 3;
  if (hasRelic('energy-crystal')) c.energy += 1;
  if (hasRelic('ember-core')) c.enemies.forEach(e => { e.st.burn += 3; });
  if (hasRelic('ninth-key')) c.enemies.forEach(e => { if (e.boss) e.st.burn += 10; });
  c.hand.push(...innate);
  drawCards(5 - innate.length + (hasRelic('swift-boots') ? 1 : 0));
  G.selectedCard = -1;
  logLine(`Combat started (${kind}) vs ${c.enemies.map(e => e.name).join(', ')}`);
  return c;
}
export function livingEnemies() { return G.combat.enemies.filter(e => e.hp > 0); }
export function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.draw.length) {
      if (!c.discard.length) return;
      c.draw = G.rng.shuffle(c.discard);
      c.discard = [];
      toast('Discard pile shuffled into the draw pile');
    }
    c.hand.push(c.draw.pop());
  }
}
function enemyElement(enemy) {
  return document.querySelector(`[data-enemy="${enemy.uid}"]`);
}
function playerElement() { return document.querySelector('[data-player]'); }

export function damageEnemy(enemy, raw, opts = {}) {
  if (enemy.hp <= 0) return 0;
  let dmg = Math.max(0, Math.round(raw));
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  G.run.stats.damageDealt += dmg;
  const el = enemyElement(enemy);
  if (blocked > 0 && dmg === 0) { floaterAt(el, `🛡️ blocked`, '#bdeefc', 22); sfx.block(); }
  else if (dmg > 0) {
    floaterAt(el, `-${dmg}`, opts.burn ? '#ff9a5c' : '#ffd98a', dmg >= 18 ? 44 : 32);
    sfx.hit(dmg >= 16);
    if (dmg >= 16) shakeStage();
    if (el) {
      el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
      const r = el.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 3, opts.frost ? 195 : 26, dmg >= 16 ? 30 : 16);
    }
  }
  if (enemy.boss && enemy.phase === 1 && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2 && enemy.phase2) {
    enemy.phase = 2;
    enemy.pattern = enemy.phase2;
    enemy.intentIdx = 0;
    enemy.intent = enemy.pattern[0];
    enemy.hue = (enemy.hue + 40) % 360;
    enemy.st.strength += 2;
    toast(`⚠️ ${enemy.name} enters its second phase! New intents!`, 3400);
    sfx.death(); shakeStage();
    logLine(`${enemy.name} phase 2`);
  }
  if (enemy.hp <= 0 && !enemy.dying) {
    enemy.dying = true;
    G.run.stats.kills += 1;
    sfx.death();
    const el2 = enemyElement(enemy);
    if (el2) { el2.classList.add('dying'); const r = el2.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 90, 32, 36); }
    logLine(`${enemy.name} slain`);
  }
  return dmg;
}
export function damagePlayer(raw, attacker = null) {
  const c = G.combat, run = G.run;
  let dmg = Math.max(0, Math.round(raw));
  if (hasRelic('ash-cloak') && dmg > 0) dmg = Math.max(0, dmg - 1);
  const blocked = Math.min(c.playerBlock, dmg);
  c.playerBlock -= blocked;
  dmg -= blocked;
  run.hp -= dmg;
  const el = playerElement();
  if (blocked > 0 && dmg === 0) { floaterAt(el, '🛡️ blocked', '#bdeefc', 22); sfx.block(); }
  else if (dmg > 0) {
    floaterAt(el, `-${dmg}`, '#ff8a8a', dmg >= 15 ? 44 : 32);
    sfx.hurt();
    if (dmg >= 14) shakeStage();
    if (el) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
  }
  if (attacker && c.playerSt.thorns > 0 && attacker.hp > 0) {
    damageEnemy(attacker, c.playerSt.thorns, {});
  }
  if (run.hp <= 0 && hasRelic('phoenix-feather') && !run.phoenixUsed) {
    run.phoenixUsed = true;
    run.hp = Math.ceil(run.maxHp * 0.3);
    toast('🪶 The Phoenix Feather burns — you rise at 30% HP!', 3600);
    sfx.victory();
  }
  return dmg;
}
function gainBlock(base) {
  const amount = blockGain(base, G.combat.playerSt);
  G.combat.playerBlock += amount;
  floaterAt(playerElement(), `🛡️ +${amount}`, '#bdeefc', 24);
  sfx.block();
  return amount;
}
function applyToEnemy(enemy, fx) {
  if (fx.burn) { enemy.st.burn += fx.burn; floaterAt(enemyElement(enemy), `🔥 Burn ${enemy.st.burn}`, '#ff9a5c', 22); sfx.burn(); }
  if (fx.chill) { enemy.st.chill += fx.chill; floaterAt(enemyElement(enemy), `❄️ Chill ${enemy.st.chill}`, '#bdeefc', 22); sfx.frost(); }
  if (fx.vuln) enemy.st.vuln += fx.vuln;
  if (fx.weak) enemy.st.weak += fx.weak;
}
export function canPlay(index) {
  const c = G.combat;
  if (!c || c.over || G.busy) return false;
  const inst = c.hand[index];
  return !!inst && cardDef(inst).cost <= c.energy;
}
export async function playCard(index, targetUid = null) {
  const c = G.combat;
  if (!canPlay(index)) { toast('Not enough Energy ⚡'); return false; }
  const inst = c.hand[index];
  const def = cardDef(inst), fx = cardFx(inst);
  let target = null;
  if (isTargeted(inst)) {
    target = c.enemies.find(e => e.uid === targetUid && e.hp > 0) || livingEnemies()[0];
    if (!target) return false;
  }
  c.energy -= def.cost;
  c.hand.splice(index, 1);
  G.selectedCard = -1;
  G.run.stats.cardsPlayed += 1;
  sfx.card();
  logLine(`Played ${cardName(inst)}${target ? ' on ' + target.name : ''}`);
  const targets = fx.aoe ? livingEnemies() : target ? [target] : [];
  // --- damage first, so Burn/Chill riders land on survivors ---
  if (fx.detonate && target) {
    const amount = target.st.burn * fx.detonate;
    target.st.burn = 0;
    damageEnemy(target, amount + c.playerSt.strength, { burn: true });
    toast(`💥 Detonation for ${amount}!`);
  }
  if (fx.blockDmg !== undefined && target) {
    damageEnemy(target, attackDamage(c.playerBlock + fx.blockDmg, c.playerSt, target.st), { frost: true });
  }
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (const t of targets) {
      for (let h = 0; h < hits && t.hp > 0; h++) {
        let base = fx.dmg;
        if (fx.execute && t.hp <= t.maxHp / 2) base *= 2;
        if (fx.chillBonus && t.st.chill > 0) base += fx.chillBonus;
        damageEnemy(t, attackDamage(base, c.playerSt, t.st), { frost: def.arch === 'frost' });
        if (hits > 1) await delay(160);
      }
    }
  }
  for (const t of targets) if (t.hp > 0) applyToEnemy(t, fx);
  if (fx.doubleBurn) livingEnemies().forEach(e => { e.st.burn *= fx.doubleBurn; });
  if (fx.burnEnergy && target && target.st.burn > 0) c.energy += fx.burnEnergy;
  // --- self effects ---
  if (fx.block) gainBlock(fx.block);
  if (fx.blockPerBurn !== undefined) {
    const total = livingEnemies().reduce((s, e) => s + e.st.burn, 0);
    gainBlock(total + fx.blockPerBurn);
  }
  if (fx.strength) { c.playerSt.strength += fx.strength; floaterAt(playerElement(), `💪 +${fx.strength}`, '#ffd98a', 24); }
  if (fx.dex) c.playerSt.dex += fx.dex;
  if (fx.thorns) c.playerSt.thorns += fx.thorns;
  if (fx.regen) c.playerSt.regen += fx.regen;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) { G.run.hp = Math.min(G.run.maxHp, G.run.hp + fx.heal); floaterAt(playerElement(), `❤️ +${fx.heal}`, '#8fd16a', 24); }
  if (fx.selfHp) damagePlayer(fx.selfHp);
  if (fx.power) { c.powers[fx.power] += fx.amount; toast(`✨ ${def.name} — power active`); }
  if (def.cost === 0 && c.powers.momentum > 0) gainBlock(c.powers.momentum);
  if (fx.draw) drawCards(fx.draw);
  if (fx.discard) {
    for (let i = 0; i < fx.discard && c.hand.length; i++) {
      const at = Math.floor(G.rng.next() * c.hand.length);
      c.discard.push(c.hand.splice(at, 1)[0]);
    }
    toast('Discarded a card to sift deeper');
  }
  if (def.type !== 'power') {
    if (def.kw.includes('exhaust')) c.exhausted.push(inst);
    else c.discard.push(inst);
  } else c.exhausted.push(inst);
  G.render();
  await delay(240);
  checkCombatEnd();
  return true;
}
export function intentInfo(enemy) {
  const it = enemy.intent;
  const st = enemy.st;
  switch (it.k) {
    case 'atk': {
      const per = attackDamage(it.d + enemy.dmgBonus, st, G.combat.playerSt);
      return { icon: '⚔️', text: it.h > 1 ? `${per}×${it.h}` : `${per}`,
               label: st.chill >= 5 ? 'FROZEN — will skip' : 'ATTACK', cls: '' };
    }
    case 'block': return { icon: '🛡️', text: `${it.n}`, label: 'BLOCK', cls: 'calm' };
    case 'buff': return { icon: '🌀', text: `+${it.n}💪`, label: 'BUFF ALLIES', cls: 'buff' };
    case 'debuff': return { icon: '💀', text: `${it.n}`, label: it.s === 'frail' ? 'FRAIL YOU' : it.s === 'weak' ? 'WEAKEN YOU' : 'EXPOSE YOU', cls: 'buff' };
    case 'steal': return { icon: '🪙', text: `-${it.n}`, label: 'STEAL GOLD', cls: 'buff' };
    case 'summon': return { icon: '🥚', text: '', label: 'SUMMON', cls: 'buff' };
    case 'heal': return { icon: '💚', text: `+${it.n}`, label: 'HEAL', cls: 'calm' };
    case 'charge': return { icon: '⚠️', text: '?!', label: 'CHARGING — BIG HIT NEXT', cls: '' };
    default: return { icon: '❓', text: '', label: 'UNKNOWN', cls: 'calm' };
  }
}
async function enemyAct(enemy) {
  const c = G.combat, it = enemy.intent;
  enemy.block = 0;
  // Burn ticks at the start of the enemy's turn, then decays.
  if (enemy.st.burn > 0) {
    damageEnemy(enemy, enemy.st.burn, { burn: true });
    enemy.st.burn = Math.max(0, enemy.st.burn - 1);
    G.render();
    await delay(420);
    if (enemy.hp <= 0) return;
  }
  const frozen = enemy.st.chill >= 5;
  if (frozen && it.k === 'atk') {
    toast(`❄️ ${enemy.name} is frozen solid and skips its attack!`);
    enemy.st.chill = Math.floor(enemy.st.chill / 2);
    sfx.frost();
  } else if (it.k === 'atk') {
    const hits = it.h || 1;
    for (let h = 0; h < hits; h++) {
      if (enemy.hp <= 0 || G.run.hp <= 0) break;
      const dmg = attackDamage(it.d + enemy.dmgBonus, enemy.st, c.playerSt);
      damagePlayer(dmg, enemy);
      G.render();
      await delay(380);
    }
  } else if (it.k === 'block') {
    enemy.block += it.n;
    floaterAt(enemyElement(enemy), `🛡️ +${it.n}`, '#bdeefc', 24); sfx.block();
  } else if (it.k === 'buff') {
    livingEnemies().forEach(e => { e.st.strength += it.n; });
    toast(`🌀 ${enemy.name} empowers its allies (+${it.n} Strength)`);
  } else if (it.k === 'debuff') {
    c.playerSt[it.s] += it.n;
    toast(`💀 ${enemy.name} inflicts ${it.n} ${it.s === 'frail' ? 'Frail' : it.s === 'weak' ? 'Weak' : 'Vulnerable'} on you`);
    sfx.hurt();
  } else if (it.k === 'steal') {
    const taken = Math.min(G.run.gold, it.n);
    G.run.gold -= taken;
    floaterAt(enemyElement(enemy), `🪙 +${taken}`, '#ffd98a', 26);
    toast(`🪙 ${enemy.name} stole ${taken} gold!`);
    sfx.coin();
  } else if (it.k === 'summon') {
    if (livingEnemies().length < 3) {
      const summoned = makeEnemy(it.id, G.run.act, G.run.stats.floors);
      c.enemies.push(summoned);
      toast(`🥚 ${enemy.name} summons a ${summoned.name}!`);
    } else toast(`${enemy.name} tries to summon, but the arena is full`);
  } else if (it.k === 'heal') {
    const target = livingEnemies().slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] || enemy;
    target.hp = Math.min(target.maxHp, target.hp + it.n);
    floaterAt(enemyElement(target), `💚 +${it.n}`, '#8fd16a', 24);
  } else if (it.k === 'charge') {
    toast(`⚠️ ${enemy.name} is charging a devastating blow — block or freeze it!`, 3000);
    sfx.turn();
  }
  decayTurnStatuses(enemy.st);
  enemy.intentIdx += 1;
  enemy.intent = enemy.pattern[enemy.intentIdx % enemy.pattern.length];
  G.render();
  await delay(430);
}
export async function endTurn() {
  const c = G.combat;
  if (!c || c.over || G.busy) return;
  G.busy = true;
  G.selectedCard = -1;
  c.banner = '🌑 Enemy turn — intents execute…';
  // Hand discards decisively; Retain stays, Ethereal exhausts.
  const kept = [];
  for (const inst of c.hand) {
    const kw = cardDef(inst).kw;
    if (kw.includes('retain')) kept.push(inst);
    else if (kw.includes('ethereal')) c.exhausted.push(inst);
    else c.discard.push(inst);
  }
  c.hand = kept;
  sfx.turn();
  G.render();
  await delay(520);
  for (const enemy of c.enemies.slice()) {
    if (enemy.hp > 0 && G.run.hp > 0) await enemyAct(enemy);
    if (checkCombatEnd()) { G.busy = false; return; }
  }
  if (G.run.hp <= 0) { G.busy = false; checkCombatEnd(); return; }
  // --- new player turn ---
  c.turn += 1;
  if (!c.powers.glacier) c.playerBlock = 0;
  if (hasRelic('frost-heart')) c.playerBlock += 4;
  c.energy = c.maxEnergy;
  if (c.playerSt.regen > 0) {
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + c.playerSt.regen);
    floaterAt(playerElement(), `🌿 +${c.playerSt.regen}`, '#8fd16a', 22);
  }
  if (c.powers.pyre > 0) livingEnemies().forEach(e => { e.st.burn += c.powers.pyre; });
  decayTurnStatuses(c.playerSt);
  drawCards(5);
  c.banner = `⚔️ Your turn ${c.turn} — read the intents`;
  sfx.turn();
  G.busy = false;
  G.render();
}
export function usePotion(index) {
  const run = G.run, c = G.combat;
  const id = run.potions[index];
  if (!id) return false;
  if (id !== 'heal' && (!c || G.screen !== 'combat')) { toast('That potion is for combat'); return false; }
  run.potions[index] = null;
  sfx.potion();
  if (id === 'heal') { run.hp = Math.min(run.maxHp, run.hp + 20); toast('🧪 Healed 20 HP'); }
  if (id === 'energy') { c.energy += 2; toast('⚡ +2 Energy'); }
  if (id === 'damage') livingEnemies().slice().forEach(e => damageEnemy(e, 20, { burn: true }));
  if (id === 'block') gainBlock(15);
  if (id === 'draw') drawCards(3);
  toast(`${POTION_BY_ID[id].icon} ${POTION_BY_ID[id].name} used`);
  G.render();
  if (c) checkCombatEnd();
  return true;
}
export function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.over) return false;
  if (G.run.hp <= 0) {
    c.over = true;
    sfx.defeat();
    logLine('The delver has fallen');
    if (G.onDeath) G.onDeath();
    return true;
  }
  if (livingEnemies().length === 0) {
    c.over = true;
    sfx.victory();
    logLine('Combat won');
    const kind = c.kind;
    setTimeout(() => { if (G.onCombatEnd) G.onCombatEnd(true, kind); }, 650 / (G.settings.speed || 1));
    return true;
  }
  return false;
}
