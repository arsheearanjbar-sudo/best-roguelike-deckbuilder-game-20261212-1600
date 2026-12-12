// Keyboard controls: 1-9 select/play cards, E end turn, M map,
// N mute, Esc cancel selection or pause.
export function bindKeys(handlers) {
  window.addEventListener('keydown', event => {
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) {
      if (event.key === 'Enter') handlers.seedEnter();
      return;
    }
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '9') handlers.cardKey(Number(key) - 1);
    else if (key === 'e') handlers.endTurn();
    else if (key === 'm') handlers.map();
    else if (key === 'n') handlers.mute();
    else if (key === 'escape') handlers.escape();
    else if (key === 'h' || key === '?') handlers.help();
  });
}
