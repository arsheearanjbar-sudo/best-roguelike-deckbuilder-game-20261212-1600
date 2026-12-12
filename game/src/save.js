// Persistence: mid-run save/resume plus the meta record (wins, best floor).
const RUN_KEY = 'ember-deck-run-v1';
const META_KEY = 'ember-deck-meta-v1';
function readJson(key) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; }
  catch (e) { return null; }
}
function writeJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage full/blocked */ }
}
export function saveRun(run) { if (run) writeJson(RUN_KEY, run); }
export function loadRun() { return readJson(RUN_KEY); }
export function clearRun() { try { localStorage.removeItem(RUN_KEY); } catch (e) { /* ignore */ } }
export function loadMeta() {
  return readJson(META_KEY) || { wins: 0, runs: 0, bestFloor: 0, bestAct: 0, kills: 0 };
}
export function recordRunEnd(meta, run, won) {
  meta.runs += 1;
  if (won) meta.wins += 1;
  meta.bestFloor = Math.max(meta.bestFloor, run.stats.floors);
  meta.bestAct = Math.max(meta.bestAct, run.act);
  meta.kills += run.stats.kills;
  writeJson(META_KEY, meta);
  return meta;
}
export function loadSettings() {
  return readJson('ember-deck-settings') || { speed: 1 };
}
export function saveSettings(settings) { writeJson('ember-deck-settings', settings); }
