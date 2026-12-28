/* Saves the farm in the browser, so Isla can carry on where she left off. */
const KEY = "islas-farm-save";

export function loadGame() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    return s && s.v === 1 ? s : null;
  } catch { return null; }
}

export function saveGame(data) {
  try { localStorage.setItem(KEY, JSON.stringify({ v: 1, ...data })); } catch { /* storage full or turned off */ }
}

export function clearGame() {
  try { localStorage.removeItem(KEY); } catch { /* nothing to clear */ }
}
