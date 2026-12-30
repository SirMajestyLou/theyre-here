// A bot that plays the real loop: walk out, search, fight, carry it home, sell, upgrade. Reports money per hour, deaths, stuck spots.
// set window.BOT_MIN before running to change the length (minutes of play)
const MINUTES = +(window.BOT_MIN || 40), MWd = 1728, MHd = 1728, E = n => (0, eval)(n);
D.startGame(true); let GS = D.GS; const R = { deaths: [], stuck: [], lvlAt: {}, income: [], runs: 0, searched: 0, shots: 0 };
const adj = new Map(); for (const o of W.objs) { if (!o.d.cont || o.nl || o.d.drill) continue; for (let j = -1; j <= o.d.h; j++) for (let i = -1; i <= o.d.w; i++) { if ((i === -1 || i === o.d.w) && (j === -1 || j === o.d.h)) continue; if (i >= 0 && i < o.d.w && j >= 0 && j < o.d.h) continue; const k = (o.ty + j) * MWd + o.tx + i; if (!(W.col[k] & 1)) { if (!adj.has(k)) adj.set(k, []); adj.get(k).push(o); } } }
const pass = i => { if (!(W.col[i] & 1)) return true; const k = W.wal[i]; if (k === 4) { const d = W.doors.get(i); return !(d && d.lock); } return k === 9; };
const prev = new Int32Array(MWd * MHd), seenG = new Uint32Array(MWd * MHd); let gen = 0;
function bfs(goal, cap) { gen++; const s = Math.floor(PL.y / 16) * MWd + Math.floor(PL.x / 16), q = [s]; seenG[s] = gen; prev[s] = -1; let h = 0;
  while (h < q.length && h < cap) { const c = q[h++]; if (goal(c)) { const path = []; let n = c; while (n !== -1) { path.push(n); n = prev[n]; } return path.reverse(); } const x = c % MWd, y = (c / MWd) | 0;
    for (let a = 0; a < 4; a++) { const nx = x + (a === 0) - (a === 1), ny = y + (a === 2) - (a === 3); if (nx < 0 || ny < 0 || nx >= MWd || ny >= MHd) continue; const n = ny * MWd + nx; if (seenG[n] !== gen && pass(n)) { seenG[n] = gen; prev[n] = c; q.push(n); } } }
  return null; }
const lootedNow = o => E('isLooted')(o) || o.botSkip > GS.day;
let mode = 'loot', path = null, pathT = 0, lastPos = [PL.x, PL.y], stuckT = 0, homeT = 0, lastBank = 0, lastDay = 1;
const S = W.shelter, homeTile = Math.floor(S.spawn.y / 16) * MWd + Math.floor(S.spawn.x / 16);
function atHome() {
  R.runs++; E('sellValuables')(); E('equipBest')(false);
  for (let i = GS.inv.length - 1; i >= 0; i--) { const it = GS.inv[i]; if (it.k === 'w') E('sellInv')(i); else { const ty = D.ITEMS[it.id].type; if (ty === 'key' || ty === 'tool' || ty === 'mod' || ty === 'armor' || ty === 'pack') E('sellInv')(i, true); } }
  for (const k of ['garden', 'water', 'scrap', 'generator', 'workshop']) { if (!GS.sh.plots[k]) E('buildPlot')(k); else { E('collectPlot')(k); } }
  while (GS.sh.lvl < 12 && E('wallet')() >= E('SHELTER_COST')[GS.sh.lvl - 1]) D.shelterUpgrade();
  for (let i = 0; i < 4; i++) if (!GS.sh.turrets[i] && GS.sh.lvl >= [3, 5, 7, 9][i] && E('wallet')() > [600, 1400, 3000, 6000][i] + 400) E('buildTurret')(i);
  if (E('repairCost')() && E('wallet')() > E('repairCost')()) E('repairWalls')();
  if (!R.lvlAt[GS.sh.lvl]) R.lvlAt[GS.sh.lvl] = Math.round(GS.t / 60);
  D.UI.act('st_all', {}); for (const id of ['bandage', 'medkit', 'antib', 'water', 'beans', 'veg', 'mre', 'grenade', 'molotov']) { const i = GS.stash.findIndex(x => x.id === id); if (i >= 0) D.UI.act('st_out', { i }); }
  // buy a few supplies
  const want = { bandage: 3, water: 2, beans: 2 }; for (const tr of ['general', 'medic']) { const st = GS.sh.stock[tr]; st.items.forEach((e, i) => { let guard = 0; while (guard++ < 6 && want[e[0]] && D.GS.inv.filter(x => x.id === e[0]).reduce((a, x) => a + x.n, 0) < want[e[0]] && e[1] > 0 && E('wallet')() > 40) E('buyItem')(tr, i); }); }
  if (GS.p.hp < 60 || GS.p.inf > 30) E('treat')();
  if (E('canSleep')() && !D.SIEGE.on) { GS.flags.noSiege = 0; D.sleep(); }
}
const total = MINUTES * 60 * 60; let tAcc = 0;
for (let step = 0; step < total; step++) {
  GS = D.GS;
  if (GS.dead) { R.deaths.push([Math.round(GS.t / 60), Math.floor(PL.x / 16), Math.floor(PL.y / 16), mode, GS.p.inf > 99 ? 'inf' : GS.p.hun <= 0 ? 'hun' : GS.p.thi <= 0 ? 'thi' : 'hp', D.ZS.filter(z => z.st === 3).length]); for (let k = 0; k < 20; k++) D.update(1 / 60); D.respawn(); mode = 'loot'; path = null; E('equipBest')(true); continue; }
  if (window.BOT_GOD) { PL.god = true; GS.p.hun = GS.p.thi = 90; GS.p.inf = 0; if (GS.inv.length >= 8) { R.haul = (R.haul || 0) + GS.inv.reduce((a, it) => a + E('sellPrice')(it) * (it.n || 1), 0); GS.inv.length = 0; } GS.clock = 12; mode = 'loot';
    if (step % (60 * 60 * 3) === 0) { const ks = Object.keys(W.pois), p = W.pois[ks[(step / (60 * 60 * 3)) % ks.length]]; let tx = p.x, ty = p.y; for (let k = 0; k < 400 && (W.col[ty * MWd + tx] & 1); k++) { tx = p.x + Math.floor(Math.random() * 24 - 12); ty = p.y + Math.floor(Math.random() * 24 - 12); } tp(tx, ty); path = null; (R.visited = R.visited || []).push(ks[(step / (60 * 60 * 3)) % ks.length]); } }
  const keys = {}; let fire = false;
  // needs
  if (GS.p.hun < 40) IN.tap.eat = true; if (GS.p.thi < 40) IN.tap.drink = true; if (GS.p.hp < 55 && PL.lastHurt > 1.5) IN.tap.heal = true; if (GS.p.inf > 40 && GS.inv.some(i => i.id === 'antib')) IN.tap.heal = true;
  // threats
  let near = null, nd = 1e9, chasing = 0; for (const z of D.ZS) { if (z.dead) continue; const d = Math.hypot(z.x - PL.x, z.y - PL.y); if (z.st === 3) chasing++; if ((z.st === 3 && d < 190) || d < 46) { if (d < nd && E('canSee')(PL.x, PL.y - 2, z.x, z.y - 2)) { nd = d; near = z; } } }
  const w = E('curW')(), wd = D.WEAP[w.id];
  if (near) { IN.ang = Math.atan2(near.y - 3 - (PL.y - 9) + 6, near.x - PL.x); IN.aimDist = nd; const reach = wd.cls === 'melee' ? wd.range + 3 : wd.range * .9; if (nd < reach) { fire = true; R.shots++; }
    if (wd.cls !== 'melee' && w.mag <= 0 && nd < 40) IN.tap.w1 = true; else if (wd.cls === 'melee' && nd > 60 && GS.eq[GS.cur === 'melee' ? 'pistol' : GS.cur]) { for (const c of ['rifle', 'smg', 'shotgun', 'pistol', 'sniper']) if (GS.eq[c]) { IN.tap['w' + (['melee', 'pistol', 'smg', 'shotgun', 'rifle', 'sniper'].indexOf(c) + 1)] = true; break; } } }
  else if (wd.cls !== 'melee' && w.mag < wd.mag && PL.reloadT <= 0) IN.tap.reload = true;
  // mode
  const cap = [12, 18, 24, 30][GS.eq.pack] || 12, far = Math.hypot(PL.x - S.spawn.x, PL.y - S.spawn.y);
  if (mode === 'loot' && (GS.inv.length >= cap - 1 || GS.p.hp < 40 || (GS.clock > 19.5 && far > 300) || (GS.p.hun < 25 && !GS.inv.some(i => D.ITEMS[i.id] && D.ITEMS[i.id].type === 'food')))) { mode = 'home'; path = null; }
  if (mode === 'home' && PL.safe) { atHome(); mode = 'wait'; path = null; R.income.push([Math.round(GS.t / 60), GS.stats.cash]); }
  if (mode === 'wait') { if (E('canSleep')() && !D.SIEGE.on && !D.ZS.some(z => z.st === 3)) D.sleep(); if (GS.clock >= 6 && GS.clock < 19.5 && GS.p.hp > 85 && !(GS.p.hun < 25 && !GS.inv.some(i => D.ITEMS[i.id] && D.ITEMS[i.id].type === 'food'))) mode = 'loot'; if (GS.p.hun < 25) { atHome(); } }
  // path
  pathT -= 1 / 60; if ((!path || pathT <= 0) && mode !== 'wait') { pathT = .7; path = mode === 'home' ? bfs(c => c === homeTile, 900000) : bfs(c => { const l = adj.get(c); return l && l.some(o => !lootedNow(o)); }, 400000); if (!path && mode === 'loot') { mode = 'home'; } }
  // act
  if (PL.act) { /* searching */ }
  else if (mode === 'loot' && PL.target && PL.target.type === 'search' && PL.target.ok && !near) { IN.tap.interact = true; R.searched++; path = null; pathT = 0; }
  else if (near && nd < 34 && wd.cls !== 'melee') { const a = Math.atan2(PL.y - near.y, PL.x - near.x); if (Math.cos(a) > .3) keys.d = 1; if (Math.cos(a) < -.3) keys.a = 1; if (Math.sin(a) > .3) keys.s = 1; if (Math.sin(a) < -.3) keys.w = 1; }
  else if (path && path.length > 1) { const me = Math.floor(PL.y / 16) * MWd + Math.floor(PL.x / 16); let idx = path.indexOf(me); if (idx < 0) { path = null; } else { const nx = path[Math.min(idx + 1, path.length - 1)], cx = (nx % MWd) * 16 + 8, cy = ((nx / MWd) | 0) * 16 + 9, dx = cx - PL.x, dy = cy - PL.y; if (dx > 1.5) keys.d = 1; if (dx < -1.5) keys.a = 1; if (dy > 1.5) keys.s = 1; if (dy < -1.5) keys.w = 1; if (idx >= path.length - 1 && mode === 'loot' && !PL.target) { const l = adj.get(me); if (l) for (const o of l) if (!lootedNow(o)) { stuckT += 1 / 60; } } if (chasing > 2 && GS.p.sta > 30 && mode === 'home') keys.shift = 1; } }
  // a container that never gives a prompt: skip it
  if (mode === 'loot' && path && path.length <= 1 && !PL.act && !PL.target) { const me = Math.floor(PL.y / 16) * MWd + Math.floor(PL.x / 16), l = adj.get(me); if (l) { for (const o of l) if (!lootedNow(o)) { o.botSkip = GS.day + 99; R.noPrompt = (R.noPrompt || 0) + 1; if ((R.npEx = R.npEx || []).length < 8) R.npEx.push([o.d.name, o.tx, o.ty, me % MWd, (me / MWd) | 0]); } } path = null; pathT = 0; }
  IN.keys = keys; IN.mouseFire = fire; IN.mouseSeen = false; D.update(1 / 60);
  // stuck detector
  if (step % 60 === 0) { const mv = Math.hypot(PL.x - lastPos[0], PL.y - lastPos[1]); if (mv < 2 && !PL.act && mode !== 'wait' && !near && path && path.length > 1) { stuckT += 1; if (stuckT > 6) { if (R.stuck.length < 12) R.stuck.push([Math.floor(PL.x / 16), Math.floor(PL.y / 16), mode, path.length]); const nx = path[1]; PL.x = (nx % MWd) * 16 + 8; PL.y = ((nx / MWd) | 0) * 16 + 8; stuckT = 0; R.stuckN = (R.stuckN || 0) + 1; } } else stuckT = 0; lastPos = [PL.x, PL.y]; }
}
GS = D.GS; R.end = { min: Math.round(GS.t / 60), day: GS.day, lvl: GS.sh.lvl, bank: GS.bank, made: GS.stats.cash, kills: GS.stats.kills, looted: GS.stats.looted, plots: Object.keys(GS.sh.plots), eq: Object.entries(GS.eq).filter(e => e[1] && e[1].id).map(e => e[1].id + ':' + e[1].r).join(' '), armor: GS.eq.armor, pack: GS.eq.pack, far: GS.stats.far };
R.income = R.income.filter((_, i) => i % 4 === 0).slice(-12); R.nDeaths = R.deaths.length; R.deaths = R.deaths.slice(0, 14);
return R;
