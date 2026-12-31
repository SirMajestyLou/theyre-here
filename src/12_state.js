// ===================================================================== settings, save data, inventory
const store = {
  mem: {},
  get(k) { try { const v = localStorage.getItem(k); if (v !== null) return v; } catch (e) { } return k in this.mem ? this.mem[k] : null; },
  set(k, v) { this.mem[k] = v; try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  del(k) { delete this.mem[k]; try { localStorage.removeItem(k); } catch (e) { } }
};
const CFG_DEF = { master: .8, sfx: .9, music: .55, quality: 2, zoom: 1, shake: 1, blood: 1, fps: 0, hints: 1, resScale: 1, fpsCap: 0, lighting: 1, particles: 1, minimap: 1, aimAssist: 1, ctlSize: 1, ctlAlpha: .62, lefty: 0, fixedSticks: 0, edgeFire: 0, vibrate: 1, noiseRings: 1, dmgNums: 1 };
const CFG = Object.assign({}, CFG_DEF);
function loadCfg() { try { const s = store.get('theyrehere.cfg'); if (s) { const o = JSON.parse(s); for (const k in CFG_DEF) if (typeof o[k] === typeof CFG_DEF[k]) CFG[k] = o[k]; } } catch (e) { } }
function saveCfg() { store.set('theyrehere.cfg', JSON.stringify(CFG)); }
const IS_TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches);

const DAYLEN = 1200;            // seconds of play per in-game day
const SAVE_KEY = 'theyrehere.save.v1';
let GS = null;
function newGame() {
  GS = {
    v: 1, t: 0, day: 1, clock: 7.5, p: { x: W.shelter.spawn.x, y: W.shelter.spawn.y, hp: 100, sta: 100, hun: 85, thi: 85, inf: 0 },
    inv: [mkI('beans', 2), mkI('water', 2), mkI('bandage', 2)], eq: { melee: mkW('knife', 0), pistol: mkW('pistol', 0), smg: null, shotgun: null, rifle: null, sniper: null, armor: 0, pack: 0, thr: 'decoy' }, cur: 'pistol',
    cash: 40, bank: 0, stash: [mkI('decoy', 2)],
    sh: { lvl: 1, plots: {}, turrets: [0, 0, 0, 0], broken: [], heat: 0, lastAttack: 0, stockDay: 0, stock: {} },
    map: 2, dead: false, chase: 0, veh: [], looted: {}, unlocked: [], quests: { offers: [], active: [], done: 0, seq: 1, day: 0 }, stats: { kills: 0, deaths: 0, cash: 0, looted: 0, quests: 0, far: 0, best: 0 }, flags: {}
  };
  return GS;
}
function saveGame() {
  if (!GS) return false;
  // a death is written down at once, so closing the game cannot undo it; so is a pack of the dead on your heels
  if (!GS.dead) { GS.p.x = round(PL.x); GS.p.y = round(PL.y); let n = 0; if (!PL.safe) for (const z of ZS) if (!z.dead && z.st === Z_CHASE && hypot(z.x - PL.x, z.y - PL.y) < 330) n++; GS.chase = min(12, n); }
  GS.savedAt = Date.now();
  const ok = store.set(SAVE_KEY, JSON.stringify(GS)); cloudPush(); return ok;
}
function hasSave() { const s = store.get(SAVE_KEY); return !!s && s.length > 20; }
function loadGame() {
  try {
    const s = store.get(SAVE_KEY); if (!s) return false; const o = JSON.parse(s); if (!o || o.v !== 1 || !o.p || !o.eq || !o.sh) return false;
    const base = newGame();
    // merge onto a fresh game so saves from older builds keep working
    for (const k in o) if (k in base) { if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) && base[k] && typeof base[k] === 'object') Object.assign(base[k], o[k]); else base[k] = o[k]; }
    // a save from the old, smaller map keeps the shelter, bank, stash and gear, but everything tied to a place starts over
    if (o.map !== 2) { GS.map = 2; GS.p.x = W.shelter.spawn.x; GS.p.y = W.shelter.spawn.y; GS.looted = {}; GS.unlocked = []; GS.chase = 0; GS.sh.broken = []; GS.quests.active = []; GS.quests.offers = []; GS.quests.day = 0; GS.stats.far = 0; }
    const okIt = it => it && ((it.k === 'w' && WEAP[it.id]) || (it.k === 'i' && ITEMS[it.id] && it.n > 0));
    GS.inv = (GS.inv || []).filter(okIt); GS.stash = (GS.stash || []).filter(okIt); for (const c of CLS) if (GS.eq[c] && !(GS.eq[c].k === 'w' && WEAP[GS.eq[c].id] && WEAP[GS.eq[c].id].cls === c)) GS.eq[c] = null;
    if (!CLS.includes(GS.cur)) GS.cur = 'melee';
    // sell-only items and backpacks are gone from the game: whatever an older save still holds is paid out as money
    if (GS.eq.pack) { GS.bank += floor(ITEMS['pack' + GS.eq.pack].val * SELL_MULT); GS.eq.pack = 0; }
    for (const [list, to] of [[GS.inv, 'cash'], [GS.stash, 'bank']]) for (let i = list.length - 1; i >= 0; i--) { const it = list[i]; if (it.k === 'i' && ITEMS[it.id].type === 'value') { GS[to] += floor(ITEMS[it.id].val * SELL_MULT) * it.n; list.splice(i, 1); } }
    for (const q of GS.quests.active.concat(GS.quests.offers)) if (q.type === 'fetch' && q.data && ITEMS[q.data.item] && ITEMS[q.data.item].type === 'value') q.dead = 1;
    GS.quests.active = GS.quests.active.filter(q => !q.dead); GS.quests.offers = GS.quests.offers.filter(q => !q.dead);
    for (const k of ['hp', 'sta', 'hun', 'thi', 'inf', 'x', 'y']) if (!isFinite(GS.p[k])) return false;
    return true;
  } catch (e) { return false; }
}
function wipeSave() { store.del(SAVE_KEY); CLOUD.pending = null; cloudPush(true); }

// ---- time of day
const darkAt = h => h < 4.5 || h >= 21.5 ? 1 : h < 6.5 ? 1 - (h - 4.5) / 2 : h >= 19.5 ? (h - 19.5) / 2 : 0;
const isNight = () => GS.clock >= 21 || GS.clock < 5;
function clockStr() { const h = floor(GS.clock), m = floor((GS.clock - h) * 60); return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }

// ---- inventory. Stacks merge on their own; weapons, armor and packs take a slot each
const invCap = () => 9999;   // no bag limit: you can carry everything you find
function addTo(list, it, cap) {
  // returns how many could not be stored
  if (it.k === 'w') { if (list.length >= cap) return 1; list.push(it); return 0; }
  let n = it.n; const st = ITEMS[it.id].stack;
  if (st > 1) for (const e of list) { if (e.k === 'i' && e.id === it.id && e.n < st) { const m = min(st - e.n, n); e.n += m; n -= m; if (!n) return 0; } }
  while (n > 0 && list.length < cap) { const m = min(st, n); list.push({ k: 'i', id: it.id, n: m }); n -= m; }
  return n;
}
function canFit(list, it, cap) { if (it.k === 'w') return list.length < cap; let n = it.n; const st = ITEMS[it.id].stack; for (const e of list) if (e.k === 'i' && e.id === it.id) n -= st - e.n; return n <= 0 || list.length + ceil(n / st) <= cap; }
// give to the player. Cash goes to the wallet (carried, not yet banked). Returns leftover count.
function give(it, quiet) {
  if (it.k === 'c') { GS.cash += it.n; GS.stats.cash += it.n; if (!quiet) { pickupText('+ ' + money(it.n), it.n >= 100 ? '#ecb832' : it.n >= 10 ? '#c8d0d8' : '#8ad07a'); sfx('cash'); } bus.emit('cash', it.n); return 0; }
  const before = it.k === 'w' ? 1 : it.n, left = addTo(GS.inv, it.k === 'w' ? it : { k: 'i', id: it.id, n: it.n }, invCap()), got = before - left;
  if (got > 0) { if (!quiet) { pickupText((it.k === 'i' && got > 1 ? got + ' × ' : '') + invName(it), it.k === 'w' ? RAR[it.r].c : '#e6dfd0'); sfx('pickup'); } bus.emit('got', { it, n: got }); }
  return left;
}
const countItem = id => { let n = 0; for (const e of GS.inv) if (e.k === 'i' && e.id === id) n += e.n; return n; };
function takeItem(id, n = 1) { for (let i = GS.inv.length - 1; i >= 0 && n > 0; i--) { const e = GS.inv[i]; if (e.k === 'i' && e.id === id) { const m = min(e.n, n); e.n -= m; n -= m; if (!e.n) GS.inv.splice(i, 1); } } return n === 0; }
const curW = () => GS.eq[GS.cur] || FIST;
const FIST = { k: 'w', id: 'fists', r: 0, sil: false, mag: 0 };
const wScore = it => it.r * 100000 + WEAP[it.id].val + (it.sil ? 50 : 0);
const wDmg = it => WEAP[it.id].dmg * RAR[it.r].m * (it.sil ? .92 : 1);
const wReload = it => WEAP[it.id].reload * (1 - it.r * .05);
const wNoise = it => WEAP[it.id].noise * (it.sil ? .27 : 1);
// the one-button loadout: the highest rarity of every weapon class, the best armor and the biggest pack
function equipBest(useStash) {
  let changed = 0; const pools = useStash ? [GS.inv, GS.stash] : [GS.inv];
  for (const c of CLS) {
    let best = GS.eq[c], from = null, idx = -1;
    for (const list of pools) for (let i = 0; i < list.length; i++) { const it = list[i]; if (it.k === 'w' && WEAP[it.id].cls === c && (!best || wScore(it) > wScore(best))) { best = it; from = list; idx = i; } }
    if (from) { const old = GS.eq[c]; from.splice(idx, 1); GS.eq[c] = best; if (old) from.push(old); changed++; }
  }
  for (const [type, slot] of [['armor', 'armor'], ['pack', 'pack']]) {
    let bt = GS.eq[slot], from = null, idx = -1;
    for (const list of pools) for (let i = 0; i < list.length; i++) { const it = list[i]; if (it.k === 'i' && ITEMS[it.id].type === type && ITEMS[it.id].tier > bt) { bt = ITEMS[it.id].tier; from = list; idx = i; } }
    if (from) { const old = GS.eq[slot]; from.splice(idx, 1); GS.eq[slot] = bt; if (old) from.push(mkI(type + old, 1)); changed++; }
  }
  if (!GS.eq[GS.cur]) GS.cur = CLS.slice().reverse().find(c => GS.eq[c]) || 'melee';
  bus.emit('loadout'); return changed;
}
