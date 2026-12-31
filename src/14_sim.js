// ===================================================================== simulation helpers: doors, noise, paths, bullets, effects
const PL = { autoD: [], x: 0, y: 0, ang: 0, frame: 0, moving: false, sprint: false, sneak: false, flash: false, fireCd: 0, reloadT: 0, reloadTot: 0, swing: 0, swingHit: false, act: null, hurtT: 0, lastHurt: 99, kick: 0, stepD: 0, noise: 0, inB: 0, staDelay: 0, tx: 0, ty: 0, safe: false, atShelter: false, seenBy: 0, throwCd: 0 };
const ZS = [], HS = [], FX = [], TR = [], NR = [], PJ = [], FIRES = [], DECOYS = [], ALARMS = [], CORPSES = [], DROPS = [], DL = [], NUMS = [], MARKS = [];
const CAM = { x: 0, y: 0, shake: 0, sx: 0, sy: 0 };
const pxSolid = (x, y, m) => { const tx = x >> 4, ty = y >> 4; return (tx < 0 || ty < 0 || tx >= MW || ty >= MH) ? 7 & m : W.col[ty * MW + tx] & m; };
const boxHit = (x, y, r, m) => pxSolid(x - r, y - r, m) || pxSolid(x + r, y - r, m) || pxSolid(x - r, y + r - 1, m) || pxSolid(x + r, y + r - 1, m);
const tileOf = v => floor(v / T);
const inShelter = (x, y, pad = 0) => { const S = W.shelter; return x >= (S.x0 - pad) * T && x < (S.x1 + 1 + pad) * T && y >= (S.y0 - pad) * T && y < (S.y1 + 1 + pad) * T; };
const baseAt = (x, y, pad = 0) => { for (const h of W.humans) if (x >= (h.x0 - pad) * T && x < (h.x1 + 1 + pad) * T && y >= (h.y0 - pad) * T && y < (h.y1 + 1 + pad) * T) return h; return null; };

// ---- doors, windows, walls
let FLOWDIRTY = true;
const CHG = new Set();
function setWall(tx, ty, kind) { const i = ty * MW + tx; CHG.add(i); W.wal[i] = kind; recol(i); dirtyTile(tx, ty); if (kind === 0 || kind === WK.DOOR_B || kind === WK.WINDOW_B) RN.gc.delete(floor(ty / CT) * CW + floor(tx / CT)); FLOWDIRTY = true; }
const doorLocked = dr => dr && dr.lock && !GS.unlocked.some(u => u[0] === dr.y * MW + dr.x);
function openDoor(tx, ty, quiet) { const i = ty * MW + tx; if (W.wal[i] !== WK.DOOR) return false; const dr = W.doors.get(i); if (doorLocked(dr)) return false; setWall(tx, ty, WK.DOOR_O); if (!quiet) { sfx('door', tx * T + 8, ty * T + 8); noise(tx * T + 8, ty * T + 8, 46); } return true; }
function closeDoor(tx, ty) { const i = ty * MW + tx; if (W.wal[i] !== WK.DOOR_O) return false; for (const z of ZS) if (tileOf(z.x) === tx && tileOf(z.y) === ty) return false; if (tileOf(PL.x) === tx && tileOf(PL.y) === ty) return false; setWall(tx, ty, WK.DOOR); const dr = W.doors.get(i); if (dr) dr.hp = dr.ext ? 100 : 60; sfx('doorShut', tx * T + 8, ty * T + 8); noise(tx * T + 8, ty * T + 8, 40); return true; }
function breakDoor(tx, ty) { setWall(tx, ty, WK.DOOR_B); sfx('doorBreak', tx * T + 8, ty * T + 8); noise(tx * T + 8, ty * T + 8, 200); burst(tx * T + 8, ty * T + 6, 8, '#6b4a30', 60); }
function breakWindow(tx, ty) { if (W.wal[ty * MW + tx] !== WK.WINDOW) return; setWall(tx, ty, WK.WINDOW_B); sfx('glass', tx * T + 8, ty * T + 8); noise(tx * T + 8, ty * T + 8, 210); burst(tx * T + 8, ty * T + 4, 9, '#9fc0cc', 70); }
// shelter perimeter: every tile has its own strength, the kind follows the shelter level
const SWALL = new Map();
function shelterWallKind() { const t = wallTier(GS.sh.lvl); return t === 0 ? [WK.FENCE_W, MAT.SIDING] : t === 1 ? [WK.WALL, MAT.CORR] : [WK.WALL, MAT.CONC]; }
function applyShelter() {
  const S = W.shelter, [kind, mat] = shelterWallKind(), broken = new Set(GS.sh.broken);
  for (const i of S.wall) { const k = broken.has(i) ? 0 : kind; if (W.wal[i] !== k || W.mat[i] !== mat) { W.mat[i] = mat; W.wal[i] = k; recol(i); dirtyTile(i % MW, floor(i / MW)); RN.gc.delete(floor(floor(i / MW) / CT) * CW + floor((i % MW) / CT)); } }
  for (let n = 0; n < S.turrets.length; n++) { const t = S.turrets[n]; if (GS.sh.turrets[n] && !t.o) t.o = addObj('turret', t.tx, t.ty, 0), recol(t.ty * MW + t.tx), t.cd = 0, t.ang = PI / 2; else if (!GS.sh.turrets[n] && t.o) { removeObj(t.o); t.o = null; recol(t.ty * MW + t.tx); } }
  const gen = GS.sh.plots.generator; for (const l of S.lights) { if (gen && !l.o) l.o = addObj('floodlight', l.tx, l.ty, 0), recol(l.ty * MW + l.tx); else if (!gen && l.o) { removeObj(l.o); l.o = null; recol(l.ty * MW + l.tx); } }
  for (const p of S.plots) { const st = GS.sh.plots[p.kind], want = st ? 'plot_' + p.kind : 'plot_empty'; if (p.o.d.name !== want) { const tx = p.o.tx, ty = p.o.ty, slot = p.o.slot; removeObj(p.o); p.o = addObj(want, tx, ty, 0, { plot: p.kind, slot }); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) recol((ty + j) * MW + tx + i); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) RN.gc.delete((floor(ty / CT) + j) * CW + floor(tx / CT) + i); } }
  S.gateOpen = false; for (const q of S.gates) q.open = false; for (const i of S.gate) { const k = broken.has(i) ? 0 : WK.GATE; if (W.wal[i] !== k) { W.wal[i] = k; recol(i); dirtyTile(i % MW, floor(i / MW)); } }
  SWALL.clear(); FLOWDIRTY = true;
}
function hitShelterWall(i, dmg) {
  const max0 = WALL_HP[wallTier(GS.sh.lvl)]; let hp = SWALL.has(i) ? SWALL.get(i) : max0; hp -= dmg; SWALL.set(i, hp);
  if (hp <= 0) { GS.sh.broken.push(i); SWALL.delete(i); const tx = i % MW, ty = floor(i / MW); setWall(tx, ty, 0); sfx('doorBreak', tx * T + 8, ty * T + 8); burst(tx * T + 8, ty * T + 4, 10, '#7a6d5a', 70); toast('The shelter wall is breached!', 'bad'); return true; }
  return false;
}
function gateSet(open, g) { const S = W.shelter; for (const q of g ? [g] : S.gates) { if (q.open === open) continue; q.open = open; for (const i of q.tiles) { if (GS.sh.broken.includes(i)) continue; W.wal[i] = open ? WK.GATE_O : WK.GATE; recol(i); dirtyTile(i % MW, floor(i / MW)); } FLOWDIRTY = true; sfx(open ? 'door' : 'doorShut', q.x, q.y); } S.gateOpen = S.gates.some(q => q.open); }

// ---- noise: the heart of the game. Everything loud calls this.
function noise(x, y, r, o) {
  if (r <= 0) return;
  if (!o || !o.quiet) { if (CFG.noiseRings && r >= 30) NR.push({ x, y, r, t: 0, d: .5 + r / 900 }); }
  if (!o || !o.npc) { const d = hypot(x - PL.x, y - PL.y); if (d < 30) PL.noise = max(PL.noise, r); }
  for (let i = 0; i < ZS.length; i++) { const z = ZS[i]; if (z.dead) continue; const dx = z.x - x, dy = z.y - y, rr = r * z.T.hear; if (dx * dx + dy * dy < rr * rr) zHear(z, x, y, r); }
  if (GS && inShelter(x, y, 14) && r > 120) GS.sh.heat = min(100, GS.sh.heat + r / 260);
  bus.emit('noise', { x, y, r });
}

// ---- line tests on the tile grid (m: 1 walk, 2 sight, 4 bullets). Returns the fraction travelled before a hit, 1 if clear.
function rayTiles(x0, y0, x1, y1, m) {
  const dx = x1 - x0, dy = y1 - y0, len = hypot(dx, dy); if (len < .001) return 1;
  let tx = floor(x0 / T), ty = floor(y0 / T); const ex = floor(x1 / T), ey = floor(y1 / T), sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
  const ddx = dx === 0 ? Infinity : abs(T / dx), ddy = dy === 0 ? Infinity : abs(T / dy);
  let tmx = dx === 0 ? Infinity : ((dx > 0 ? (tx + 1) * T - x0 : x0 - tx * T) / abs(dx)), tmy = dy === 0 ? Infinity : ((dy > 0 ? (ty + 1) * T - y0 : y0 - ty * T) / abs(dy));
  for (let n = 0; n < 200; n++) {
    if (tx === ex && ty === ey) return 1;
    let t; if (tmx < tmy) { t = tmx; tmx += ddx; tx += sx; } else { t = tmy; tmy += ddy; ty += sy; }
    if (t > 1) return 1;
    if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return t;
    if (W.col[ty * MW + tx] & m) { RAYT.x = tx; RAYT.y = ty; return t; }
  }
  return 1;
}
const RAYT = { x: 0, y: 0 };
const canSee = (x0, y0, x1, y1) => rayTiles(x0, y0, x1, y1, 2) >= 1;
const canWalk = (x0, y0, x1, y1) => rayTiles(x0, y0, x1, y1, 1) >= 1;

// ---- flow field toward the player: zombies read it instead of each finding a path
const FN = 76, FH2 = FN >> 1, FLOW = new Uint16Array(FN * FN), FCOST = new Uint8Array(FN * FN), FQ = []; for (let i = 0; i < 40; i++) FQ.push([]);
let FOX = 0, FOY = 0, FLOWT = 0, FLTX = -1, FLTY = -1;
function tileCost(i) {
  const k = W.wal[i];
  if (k === 0 || k === WK.DOOR_O || k === WK.DOOR_B || k === WK.GATE_O) return (W.ocol[i] & 1) ? 0 : 1;
  if (k === WK.DOOR) { const dr = W.doors.get(i); return dr && doorLocked(dr) ? 0 : 7; }
  if (k === WK.WINDOW) return 11; if (k === WK.WINDOW_B) return 4;
  if (SHW.has(i)) return k === WK.GATE ? 14 : 22;
  return 0;
}
const SHW = new Set();
function buildFlow() {
  const ptx = tileOf(PL.x), pty = tileOf(PL.y); FOX = ptx - FH2; FOY = pty - FH2; FLTX = ptx; FLTY = pty; FLOWDIRTY = false;
  for (let j = 0; j < FN; j++) { const ty = FOY + j; for (let i = 0; i < FN; i++) { const tx = FOX + i; FCOST[j * FN + i] = (tx < 0 || ty < 0 || tx >= MW || ty >= MH) ? 0 : tileCost(ty * MW + tx); } }
  FLOW.fill(65535); for (const q of FQ) q.length = 0;
  const s = FH2 * FN + FH2; FLOW[s] = 0; FQ[0].push(s); let left = 1, d = 0;
  while (left > 0 && d < 4000) {
    const q = FQ[d % 40];
    for (let n = 0; n < q.length; n++) {
      const c = q[n]; if (FLOW[c] !== d) continue; const cx = c % FN, cy = (c / FN) | 0;
      for (let a = 0; a < 4; a++) { const nx = cx + (a === 0 ? 1 : a === 1 ? -1 : 0), ny = cy + (a === 2 ? 1 : a === 3 ? -1 : 0); if (nx < 0 || ny < 0 || nx >= FN || ny >= FN) continue; const ni = ny * FN + nx, co = FCOST[ni]; if (!co) continue; const nd = d + co; if (nd < FLOW[ni]) { FLOW[ni] = nd; FQ[nd % 40].push(ni); left++; } }
    }
    left -= q.length; q.length = 0; d++;
  }
}
const flowAt = (tx, ty) => { const i = tx - FOX, j = ty - FOY; return (i < 0 || j < 0 || i >= FN || j >= FN) ? 65535 : FLOW[j * FN + i]; };
// best neighbouring tile for a walker standing on (tx,ty); writes into NEXT
const NEXT = { x: 0, y: 0, ok: false };
function flowNext(tx, ty) {
  const i = tx - FOX, j = ty - FOY; NEXT.ok = false; if (i < 1 || j < 1 || i >= FN - 1 || j >= FN - 1) return false;
  const c = j * FN + i; let best = FLOW[c], bx = 0, by = 0; if (best === 65535) return false;
  const e = FLOW[c + 1], w = FLOW[c - 1], s = FLOW[c + FN], n = FLOW[c - FN];
  if (e < best) { best = e; bx = 1; by = 0; } if (w < best) { best = w; bx = -1; by = 0; } if (s < best) { best = s; bx = 0; by = 1; } if (n < best) { best = n; bx = 0; by = -1; }
  // diagonals only between plain open tiles, so nobody clips a corner
  for (const [ax, ay] of DIAG) { const v = FLOW[c + ay * FN + ax]; if (v < best && FCOST[c + ax] === 1 && FCOST[c + ay * FN] === 1 && FCOST[c + ay * FN + ax] === 1) { best = v; bx = ax; by = ay; } }
  if (!bx && !by) return false; NEXT.x = tx + bx; NEXT.y = ty + by; NEXT.ok = true; return true;
}
const DIAG = [[1, 1], [-1, 1], [1, -1], [-1, -1]];

// ---- small effects
function burst(x, y, n, col, sp, o) { if (!CFG.particles) return; n = ceil(n * (CFG.quality === 0 ? .4 : CFG.quality === 1 ? .7 : 1)); for (let i = 0; i < n && FX.length < 420; i++) { const a = o && o.ang !== undefined ? o.ang + rand(-.6, .6) : rand(TAU), s = rand(.3, 1) * sp; FX.push({ x, y, vx: cos(a) * s, vy: sin(a) * s - (o && o.up || 0), t: 0, d: rand(.25, .6) * (o && o.life || 1), c: col, s: o && o.size || 1, g: o && o.g !== undefined ? o.g : 160, z: o && o.z || 0 }); } }
function blood(x, y, ang, n) { if (!CFG.blood) return; burst(x, y - 8, n, chance(.5) ? '#8a1c1c' : '#6a1414', 70, { ang, g: 240 }); if (chance(.3 * n / 4)) stain('bloodS', x - 6 + rand(-6, 6), y - 5 + rand(-4, 4), irand(0, 3)); }
function tracer(x0, y0, x1, y1, col, w) { TR.push({ x0, y0, x1, y1, t: 0, d: .07, c: col || '#f6e2a0', w: w || 1 }); }
function dynLight(x, y, r, c, a, d) { DL.push({ x, y, r, c, a, t: 0, d }); }
function dmgNum(x, y, n, crit, col) { if (CFG.dmgNums) NUMS.push({ x: x + rand(-3, 3), y, s: String(round(n)), t: 0, c: col || (crit ? '#f6c84a' : '#e6dfd0'), crit }); }
function mark(e, ch, col) { MARKS.push({ e, ch, c: col, t: 0 }); }
function shake(n) { CAM.shake = min(9, max(CAM.shake, n * CFG.shake)); }
function pickupText(s, col) { UI.pickup(s, col); }
function toast(s, kind) { UI.toast(s, kind); }
// 3x5 pixel digits for damage numbers
const DIGITS = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '111101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101111011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111', '!': '010010010000010', '?': '111001011000010', '+': '000010111010000', '$': '011110010011110' };
function drawTiny(g, s, x, y, col) { let w = s.length * 4 - 1; x = (x - w / 2) | 0; y |= 0; g.fillStyle = '#141116'; g.fillRect(x - 1, y - 1, w + 2, 7); g.fillStyle = col; for (let c = 0; c < s.length; c++) { const p = DIGITS[s[c]]; if (p) for (let k = 0; k < 15; k++) if (p[k] === '1') g.fillRect(x + c * 4 + k % 3, y + (k / 3 | 0), 1, 1); } }

// ---- bullets: instant rays. owner: 'p' player, 'h' human, 't' turret. Returns the end point in HIT.
const HIT = { x: 0, y: 0 }, HITS = [];
function fireRay(x, y, ang, range, dmg, o) {
  const dx = cos(ang), dy = sin(ang); let ex = x + dx * range, ey = y + dy * range, f = o.owner === 't' ? 1 : rayTiles(x, y, ex, ey, 4), wallT = null;
  if (f < 1) { wallT = { x: RAYT.x, y: RAYT.y }; ex = x + dx * range * f; ey = y + dy * range * f; }
  const len = range * f; HITS.length = 0;
  const test = (e, kind, r) => { const px = e.x - x, py = e.y - 3 - y, t = px * dx + py * dy; if (t < 0 || t > len) return; const perp = abs(px * dy - py * dx); if (perp < r) HITS.push({ e, t, kind }); };
  if (o.owner !== 'z') for (const z of ZS) if (!z.dead) test(z, 'z', z.T.low ? 5 : 6.5);
  if (o.owner === 'p') for (const h of HS) if (!h.dead) test(h, 'h', 6.5);
  if (o.owner === 'h' && !GS.dead) test(PL, 'p', 5.5);
  HITS.sort((a, b) => a.t - b.t);
  let pierce = o.pierce || 1, stopped = false, hitAny = false;
  for (const h of HITS) {
    hitAny = true;
    if (h.kind === 'z') hurtZombie(h.e, dmg * (pierce < (o.pierce || 1) ? .7 : 1), ang, o);
    else if (h.kind === 'h') hurtHuman(h.e, dmg, ang, o); else hurtPlayer(dmg, o.from, 'shot');
    if (--pierce <= 0) { ex = x + dx * h.t; ey = y + dy * h.t; stopped = true; break; }
  }
  if (!stopped && wallT) {
    const i = wallT.y * MW + wallT.x, k = W.wal[i];
    if (k === WK.WINDOW) breakWindow(wallT.x, wallT.y);
    else { burst(ex, ey - 8, 3, '#c8c0a8', 50, { ang: ang + PI }); if (W.ocol[i] & 4) { const ob = objAt(wallT.x, wallT.y); if (ob && ob.d.boom && !ob.off) explodeObj(ob); else if (ob && ob.d.alarm && o.owner === 'p' && chance(.12)) startAlarm(ob); if (o.owner === 'p' && chance(.3)) sfx('clang', ex, ey, .5); } }
  }
  HIT.x = ex; HIT.y = ey; return hitAny;
}
function objAt(tx, ty) {
  const cx = floor(tx / CT), cy = floor(ty / CT);
  for (let j = -1; j <= 0; j++) for (let i = -1; i <= 0; i++) { const X = cx + i, Y = cy + j; if (X < 0 || Y < 0) continue; for (const o of W.cobjs[Y * CW + X]) if (!o.off && tx >= o.tx && tx < o.tx + o.d.w && ty >= o.ty && ty < o.ty + o.d.h) return o; }
  return null;
}
function explodeObj(o) { o.off = true; for (let j = 0; j < o.d.h; j++) for (let i = 0; i < o.d.w; i++) { const k = (o.ty + j) * MW + o.tx + i; W.ocol[k] = 0; recol(k); } RN.gc.delete(floor(o.ty / CT) * CW + floor(o.tx / CT)); FLOWDIRTY = true; explode(o.x + 8, o.y - 6, 62, 190, { fire: true }); }
function explode(x, y, r, dmg, o) {
  sfx('explode', x, y); noise(x, y, 640); shake(7 * clamp(1 - hypot(x - PL.x, y - PL.y) / 320, 0, 1) + 1); dynLight(x, y - 6, r * 2.4, '255,190,110', 1, .35);
  burst(x, y - 6, 26, '#f6c84a', 190, { life: .8, size: 2, g: 60 }); burst(x, y - 6, 22, '#e8862c', 130, { life: 1.1, size: 2, g: 40 }); burst(x, y - 8, 18, '#3a3634', 60, { life: 2.2, size: 3, g: -30 }); stain('ash', x - 13, y - 9, irand(0, 1));
  for (const z of ZS) { if (z.dead) continue; const d = hypot(z.x - x, z.y - y); if (d < r) hurtZombie(z, dmg * (1 - d / r * .7), atan2(z.y - y, z.x - x), { owner: o && o.owner || 'p', boom: true, kb: 3 }); }
  for (const h of HS) { if (h.dead) continue; const d = hypot(h.x - x, h.y - y); if (d < r) hurtHuman(h, dmg * (1 - d / r * .7), atan2(h.y - y, h.x - x), { owner: 'p', boom: true }); }
  const pd = hypot(PL.x - x, PL.y - y); if (pd < r) hurtPlayer(dmg * .45 * (1 - pd / r * .7), { x, y }, 'blast');
  const t0x = tileOf(x - r * .6), t1x = tileOf(x + r * .6), t0y = tileOf(y - r * .6), t1y = tileOf(y + r * .6);
  for (let ty = t0y; ty <= t1y; ty++) for (let tx = t0x; tx <= t1x; tx++) { if (!inMap(tx, ty)) continue; const i = ty * MW + tx, k = W.wal[i]; if (k === WK.WINDOW) breakWindow(tx, ty); else if (k === WK.DOOR) { const dr = W.doors.get(i); if (dr && !dr.lock) breakDoor(tx, ty); } else if (W.ocol[i] & 4) { const ob = objAt(tx, ty); if (ob && ob.d.boom && !ob.off && !ob.pend) { ob.pend = true; setTimeout(() => { if (!ob.off && GS && !GS.dead) explodeObj(ob); }, 120 + Math.random() * 200); } } }
  if (o && o.fire) FIRES.push({ x, y, r: 26, t: 5, tick: 0 });
  bus.emit('boom', { x, y });
}
function startAlarm(o) { if (ALARMS.some(a => a.o === o)) return; ALARMS.push({ o, x: o.x + o.d.w * 8, y: o.y - o.d.h * 8, t: 10, tick: 0 }); toast('Car alarm!', 'bad'); bus.emit('alarm', o); }
// ---- thrown things
function throwItem(id, x, y, ang, dist) {
  let tx = x + cos(ang) * dist, ty = y + sin(ang) * dist; const f = rayTiles(x, y, tx, ty, 4); if (f < 1) { const d = max(6, dist * f - 7); tx = x + cos(ang) * d; ty = y + sin(ang) * d; }
  PJ.push({ id, sx: x, sy: y, tx, ty, t: 0, d: .35 + dist / 260, x, y, h: 0, fuse: id === 'grenade' ? 1.1 : 0, landed: false }); sfx('throw', x, y); bus.emit('throw', id);
}
function updateThrown(dt) {
  for (let i = PJ.length - 1; i >= 0; i--) {
    const p = PJ[i];
    if (!p.landed) { p.t += dt; const k = min(1, p.t / p.d); p.x = lerp(p.sx, p.tx, k); p.y = lerp(p.sy, p.ty, k); p.h = sin(k * PI) * 22; if (k >= 1) { p.landed = true; sfx('thump', p.x, p.y, .5); if (p.id === 'molotov') { sfx('glass', p.x, p.y); noise(p.x, p.y, 110); FIRES.push({ x: p.x, y: p.y, r: 34, t: 8, tick: 0 }); PJ.splice(i, 1); } else if (p.id === 'decoy') { DECOYS.push({ x: p.x, y: p.y, t: 12, tick: 0 }); PJ.splice(i, 1); } } }
    else { p.fuse -= dt; if (p.fuse <= 0) { PJ.splice(i, 1); explode(p.x, p.y, 70, 260); } }
  }
  for (let i = DECOYS.length - 1; i >= 0; i--) { const d = DECOYS[i]; d.t -= dt; d.tick -= dt; if (d.tick <= 0) { d.tick = .7; sfx('beep', d.x, d.y); noise(d.x, d.y, 330, { npc: true }); } if (d.t <= 0) DECOYS.splice(i, 1); }
  for (let i = ALARMS.length - 1; i >= 0; i--) { const a = ALARMS[i]; a.t -= dt; a.tick -= dt; if (a.tick <= 0) { a.tick = .42; sfx('alarm', a.x, a.y); noise(a.x, a.y, 520, { npc: true }); } if (a.t <= 0) ALARMS.splice(i, 1); }
  for (let i = FIRES.length - 1; i >= 0; i--) {
    const f = FIRES[i]; f.t -= dt; f.tick -= dt;
    if (f.tick <= 0) { f.tick = .25; sfx('fire', f.x, f.y, .6); burst(f.x + rand(-f.r, f.r) * .7, f.y + rand(-f.r, f.r) * .5, 2, chance(.5) ? '#f6c84a' : '#e8862c', 30, { g: -90, life: 1.2, size: 2 }); for (const z of ZS) if (!z.dead && hypot(z.x - f.x, (z.y - f.y) * 1.3) < f.r) hurtZombie(z, 11, rand(TAU), { owner: 'p', fire: true, kb: 0 }); for (const h of HS) if (!h.dead && hypot(h.x - f.x, (h.y - f.y) * 1.3) < f.r) hurtHuman(h, 9, rand(TAU), { owner: 'p' }); if (hypot(PL.x - f.x, (PL.y - f.y) * 1.3) < f.r) hurtPlayer(5, null, 'fire'); }
    if (f.t <= 0) { stain('ash', f.x - 13, f.y - 9, irand(0, 1)); FIRES.splice(i, 1); }
  }
}
// ---- things on the ground: loot bags and the dead
function dropBag(x, y, items) { if (items.length) DROPS.push({ x, y, items, t: 0 }); }
function addCorpse(sheet, x, y, flip) { CORPSES.push({ sheet, x, y, t: 0, flip }); if (CORPSES.length > (CFG.quality === 0 ? 24 : 60)) CORPSES.shift(); }
function updateFx(dt) {
  for (let i = FX.length - 1; i >= 0; i--) { const p = FX[i]; p.t += dt; if (p.t >= p.d) { FX[i] = FX[FX.length - 1]; FX.pop(); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 3 * dt; }
  for (let i = TR.length - 1; i >= 0; i--) { TR[i].t += dt; if (TR[i].t >= TR[i].d) TR.splice(i, 1); }
  for (let i = NR.length - 1; i >= 0; i--) { NR[i].t += dt; if (NR[i].t >= NR[i].d) NR.splice(i, 1); }
  for (let i = DL.length - 1; i >= 0; i--) { DL[i].t += dt; if (DL[i].t >= DL[i].d) DL.splice(i, 1); }
  for (let i = NUMS.length - 1; i >= 0; i--) { NUMS[i].t += dt; if (NUMS[i].t >= .7) NUMS.splice(i, 1); }
  for (let i = MARKS.length - 1; i >= 0; i--) { MARKS[i].t += dt; if (MARKS[i].t >= 1.1 || MARKS[i].e.dead) MARKS.splice(i, 1); }
  for (let i = CORPSES.length - 1; i >= 0; i--) { CORPSES[i].t += dt; if (CORPSES[i].t > 90) CORPSES.splice(i, 1); }
  for (let i = DROPS.length - 1; i >= 0; i--) { const d = DROPS[i]; d.t += dt; if (d.t > 240) { DROPS.splice(i, 1); continue; } if (d.t > .4 && !GS.dead && hypot(d.x - PL.x, d.y - PL.y) < 13) { for (let k = d.items.length - 1; k >= 0; k--) { const it = d.items[k], left = give(it); if (left === 0) d.items.splice(k, 1); else if (it.k === 'i') it.n = left; } if (!d.items.length) DROPS.splice(i, 1); else if (!d.warn || GS.t - d.warn > 4) { d.warn = GS.t; toast('Backpack full', 'bad'); } } }
}

// Some crates end up walled in by other crates. Flood the walkable ground from the shelter and mark any
// container nobody could ever get next to as plain scenery, so it never shows a search prompt or holds a quest.
function markUnreachable() {
  const seen = new Uint8Array(NT), s0 = W.shelter.spawn, q = [tileOf(s0.y) * MW + tileOf(s0.x)]; seen[q[0]] = 1;
  const pass = i => { if (W.ocol[i] & 1) return false; const k = W.wal[i]; return k === 0 || k === WK.WINDOW_B || k === WK.DOOR || k === WK.DOOR_O || k === WK.DOOR_B || k === WK.GATE || k === WK.GATE_O; };
  while (q.length) { const c = q.pop(), x = c % MW, y = (c / MW) | 0; for (let a = 0; a < 4; a++) { const nx = x + (a === 0) - (a === 1), ny = y + (a === 2) - (a === 3); if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue; const n = ny * MW + nx; if (!seen[n] && pass(n)) { seen[n] = 1; q.push(n); } } }
  let n = 0;
  for (const o of W.objs) { if (!o.d.cont) continue; let ok = false; for (let j = -2; j <= o.d.h + 1 && !ok; j++) for (let i = -2; i <= o.d.w + 1 && !ok; i++) { const tx = o.tx + i, ty = o.ty + j; if (inMap(tx, ty) && seen[ty * MW + tx]) ok = true; } if (!ok) { o.nl = 1; n++; } }
  return n;
}

// Doors kicked in, windows smashed, drums blown up: put the world back the way it was built before a game starts,
// so nothing from one game (an opened keycard door, say) leaks into the next.
function resetWorld() {
  if (!W.wal0) { W.wal0 = W.wal.slice(); for (const dr of W.doors.values()) dr.hp0 = dr.hp; return; }
  for (const i of CHG) { if (W.wal[i] !== W.wal0[i]) { W.wal[i] = W.wal0[i]; recol(i); const tx = i % MW, ty = floor(i / MW); dirtyTile(tx, ty); RN.gc.delete(floor(ty / CT) * CW + floor(tx / CT)); } }
  CHG.clear(); for (const dr of W.doors.values()) dr.hp = dr.hp0;
  for (const o of W.objs) { o.alarmDone = false; o.pend = false; if (o.off) { o.off = false; const d = o.d; for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) { const k = (o.ty + j) * MW + o.tx + i; if (d.col) W.ocol[k] |= d.col; recol(k); } RN.gc.delete(floor(o.ty / CT) * CW + floor(o.tx / CT)); } }
  FLOWDIRTY = true;
}
