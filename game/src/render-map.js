// Full act map: branching rooms, edges to the row above, the path taken
// lit in gold, open rooms pulsing, boss crowning the top.
import { G } from './state.js';
import { NODE_INFO, ACT_NAMES, openNodes, nodeById } from './map-gen.js';
import { esc } from './hud.js';

export function renderMap(onNode, opts = {}) {
  const run = G.run;
  const map = run.maps[run.act - 1];
  const open = new Set(openNodes(map, run.nodeId));
  const edges = [];
  for (const node of map.nodes) {
    for (const nextId of node.next) {
      const up = nodeById(map, nextId);
      const taken = node.visited && up.visited;
      const isOpen = node.id === run.nodeId && open.has(nextId);
      edges.push(`<line x1="${node.x * 100}" y1="${node.y * 100}" x2="${up.x * 100}" y2="${up.y * 100}"
        stroke="${taken ? '#ffb347' : isOpen ? '#ffd98a' : '#57402c'}"
        stroke-width="${taken || isOpen ? 0.9 : 0.5}" stroke-dasharray="${taken ? '' : '1.6 1.2'}" opacity="${taken || isOpen ? 1 : 0.75}"/>`);
    }
  }
  const nodes = map.nodes.map(node => {
    const info = NODE_INFO[node.type];
    const isHere = node.id === run.nodeId;
    const isOpen = open.has(node.id) && !opts.readOnly;
    const cls = ['map-node', node.type === 'boss' ? 'boss' : '',
      node.visited ? 'done' : '', isHere ? 'here' : '',
      isOpen ? 'open' : !node.visited ? 'locked' : ''].join(' ');
    return `<button type="button" class="${cls}" data-node="${node.id}"
        style="left:${node.x * 100}%;top:${node.y * 100}%"
        ${isOpen ? '' : 'disabled'}
        title="${info.label}${isHere ? ' — you are here' : node.visited ? ' — visited' : isOpen ? ' — click to enter' : ''}"
        aria-label="${info.label} room">${info.icon}<small>${info.label}</small></button>`;
  }).join('');
  const legend = Object.values(NODE_INFO).map(info =>
    `<div>${info.icon} ${info.label}</div>`).join('');
  return `<div class="map-wrap">
    <div class="map-board" role="group" aria-label="Act map">
      <svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges.join('')}</svg>
      ${nodes}
    </div>
    <div class="map-side">
      <div class="legend"><h3>ACT ${run.act} — ${esc(ACT_NAMES[run.act - 1]).toUpperCase()}</h3>
        <div style="color:var(--dim);font-size:13.5px;line-height:1.5">
          ${opts.readOnly ? 'The road so far, and the road ahead.' :
            'Choose the next room. Gold rooms pulse — the boss waits at the top.'}</div>
      </div>
      <div class="legend"><h3>ROOMS</h3>${legend}</div>
      <div class="legend"><h3>THE DELVER</h3>
        <div>❤️ ${Math.max(0, run.hp)} / ${run.maxHp} HP</div>
        <div>🪙 ${run.gold} gold · 🂠 ${run.deck.length} cards</div>
        <div>🔶 ${run.relics.length} relics · 🧪 ${run.potions.filter(Boolean).length} potions</div>
      </div>
    </div>
  </div>`;
}
export function wireMap(root, onNode) {
  root.querySelectorAll('[data-node]').forEach(el =>
    el.addEventListener('click', () => onNode(Number(el.dataset.node))));
}
