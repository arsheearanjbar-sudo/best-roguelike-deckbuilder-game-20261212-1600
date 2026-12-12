// Branching act maps: 7 rows of rooms, edges only to the row above,
// a boss crowning each act. The road ahead is always visible.
export const NODE_INFO = {
  battle:   { icon: '⚔️', label: 'Battle' },
  elite:    { icon: '💀', label: 'Elite' },
  event:    { icon: '❓', label: 'Event' },
  rest:     { icon: '🏕️', label: 'Rest' },
  shop:     { icon: '🛒', label: 'Shop' },
  treasure: { icon: '🎁', label: 'Treasure' },
  boss:     { icon: '👹', label: 'Boss' },
};
export const ACT_NAMES = ['The Ashen Descent', 'The Frozen Deep', 'The Ninth Flame'];
const ROWS = 7;
function rollNodeType(rng, row) {
  if (row === 0) return 'battle';
  if (row === ROWS - 1) return rng.chance(0.6) ? 'rest' : 'shop';
  const roll = rng.next();
  if (roll < 0.42) return 'battle';
  if (roll < 0.55) return 'event';
  if (roll < 0.66) return 'elite';
  if (roll < 0.76) return 'rest';
  if (roll < 0.88) return 'shop';
  return 'treasure';
}
export function generateActMap(rng, act) {
  const nodes = [];
  let id = 0;
  for (let row = 0; row < ROWS; row++) {
    const count = row === 0 ? 3 : rng.int(3, 4);
    for (let i = 0; i < count; i++) {
      nodes.push({
        id: id++, row, act,
        x: count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + rng.next() * 0.04 - 0.02,
        y: 0.92 - (row / (ROWS)) * 0.8,
        type: rollNodeType(rng, row),
        next: [], visited: false,
      });
    }
  }
  const boss = { id: id++, row: ROWS, act, x: 0.5, y: 0.07, type: 'boss', next: [], visited: false };
  nodes.push(boss);
  const byRow = r => nodes.filter(n => n.row === r);
  for (let row = 0; row < ROWS; row++) {
    const here = byRow(row), above = byRow(row + 1);
    for (const node of here) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // guarantee every node above is reachable from somewhere below
    for (const up of above) {
      if (!here.some(n => n.next.includes(up.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return { act, nodes, bossId: boss.id };
}
export function nodeById(map, id) { return map.nodes.find(n => n.id === id); }
export function openNodes(map, currentId) {
  if (currentId === null || currentId === undefined)
    return map.nodes.filter(n => n.row === 0).map(n => n.id);
  const cur = nodeById(map, currentId);
  return cur ? cur.next.slice() : [];
}
export function actProgress(map) {
  const done = map.nodes.filter(n => n.visited).length;
  return { done, total: map.nodes.length };
}
