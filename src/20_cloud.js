// ===================================================================== cloud save
// The save always goes to the browser first. When the page runs as a Claude artifact it is also copied to the
// player's own private space there, so progress follows them to another device and survives cleared browser data.
// Everything here is optional: with no cloud the game plays exactly the same.
const CLOUD = { doc: null, busy: false, dirty: false, timer: 0, pending: null, last: '' };
const saveStamp = s => { try { const o = JSON.parse(s); return { at: o.savedAt || 0, t: o.t || 0 }; } catch (e) { return { at: 0, t: 0 }; } };
async function cloudInit() {
  try {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    CLOUD.doc = db.collection('data/users/' + id).doc('save');
    const snap = await CLOUD.doc.get(), d = snap && snap.exists ? snap.data() : null;
    if (d && typeof d.json === 'string' && d.json.length > 20) {
      CLOUD.last = d.json; const c = saveStamp(d.json), l = saveStamp(store.get(SAVE_KEY) || '');
      if (c.at > l.at) { if (UI.playing) { CLOUD.pending = d.json; toast('A newer saved game was found. Quit to the title screen to pick it up.', 'info'); } else { store.set(SAVE_KEY, d.json); if (!UI.panel) UI.title(); } }
    }
    if (hasSave() && !CLOUD.pending) cloudPush(true);
  } catch (e) { CLOUD.doc = null; }
}
// called when the title screen opens: a cloud save that arrived mid-game wins if it holds more play time
function cloudAdopt() { if (!CLOUD.pending) return; const p = CLOUD.pending; CLOUD.pending = null; if (saveStamp(p).t > saveStamp(store.get(SAVE_KEY) || '').t) store.set(SAVE_KEY, p); }
async function cloudFlush() {
  if (!CLOUD.doc || CLOUD.busy || CLOUD.pending) return; const s = store.get(SAVE_KEY);
  CLOUD.dirty = false; if (s === CLOUD.last) return; CLOUD.busy = true;
  try { if (s) await CLOUD.doc.set({ json: s, savedAt: Date.now() }); else await CLOUD.doc.delete(); CLOUD.last = s; } catch (e) { }
  CLOUD.busy = false; if (CLOUD.dirty) cloudPush();
}
function cloudPush(now) { if (!CLOUD.doc) return; CLOUD.dirty = true; clearTimeout(CLOUD.timer); if (now) cloudFlush(); else CLOUD.timer = setTimeout(cloudFlush, 15000); }
// When the page is refreshed under the player (an update going live), the current game is handed across the refresh,
// so a death or a haul that had not reached the cloud yet is never rolled back.
const HOT = { h: null, snap() { if (UI.playing && GS) saveGame(); return { save: store.get(SAVE_KEY) || '' }; } };
function hotInit() {
  try {
    const h = window.claude && window.claude.hot; if (!h) return; HOT.h = h; if (h.snapshot) h.snapshot(HOT.snap);
    const take = d => { if (d && typeof d.save === 'string' && d.save.length > 20 && saveStamp(d.save).at > saveStamp(store.get(SAVE_KEY) || '').at) { store.set(SAVE_KEY, d.save); if (!UI.playing && !UI.panel) UI.title(); } };
    if (h.ready) h.ready(take); else take(h.data);
  } catch (e) { }
}
