// ===================================================================== the map: one fixed world, built the same way every time
const DIM = { house: [11, 16, 9, 12], shack: [7, 10, 6, 8], cabin: [8, 11, 7, 9], grocery: [20, 26, 12, 13], pharmacy: [13, 17, 10, 12], hardware: [14, 20, 11, 13], gunshop: [12, 16, 10, 12], clothes: [12, 16, 10, 12], diner: [14, 18, 10, 12], office: [16, 24, 12, 13], apartment: [16, 24, 12, 13], bank: [16, 20, 12, 13], police: [20, 26, 12, 13], garage: [12, 16, 10, 12], warehouse: [24, 40, 16, 26], factory: [28, 42, 18, 26], den: [12, 16, 9, 11], station: [12, 15, 9, 10] };
const SPEC = {
  res: { types: [['house', 10], ['shack', 1], ['garage', .6]], setback: [2, 3], gap: [3, 5], pave: 0 },
  com: { types: [['clothes', 2], ['diner', 2], ['office', 1.5], ['garage', 1.5], ['house', 2], ['hardware', 1], ['grocery', .6]], setback: [1, 1], gap: [1, 3], pave: G.WALK },
  down: { types: [['office', 5], ['apartment', 5], ['clothes', 1.5], ['diner', 1.5], ['grocery', 1], ['pharmacy', .6], ['hardware', .8], ['garage', .8]], setback: [1, 1], gap: [1, 2], pave: G.WALK },
  ruin: { types: [['office', 4], ['apartment', 6], ['garage', 1], ['pharmacy', .7], ['clothes', 1], ['warehouse', 1], ['gunshop', .4]], setback: [1, 1], gap: [1, 3], pave: G.WALK }
};
function genWorld() {
  const r = RNG(20261229), dir = new Uint8Array(NT), roads = [];
  // ---- terrain
  for (let ty = 0; ty < MH; ty++) {
    const rx = riverX(ty);
    for (let tx = 0; tx < MW; tx++) {
      const z = tx >= QWALL ? 3 : tx >= rx + RIVER_W ? 2 : 1, n = nA(tx * 7, ty * 7), f = nA(tx * 3 + 900, ty * 3 + 400);
      let g = n > (z === 1 ? 92 : z === 2 ? 150 : 185) ? G.GRASS : G.DIRT;
      if ((z === 1 && ty > 528 && f > 64) || (tx < 56 && f > 80) || (ty < 26 && f > 70) || (ty > MH - 28 && f > 60) || f > 214 || (z === 1 && ty < 240 && tx < 150 && f > 118) || (tx > MW - 30 && f > 70)) g = G.FOREST;
      if (tx >= rx && tx < rx + RIVER_W) g = G.WATER; else if (tx >= rx - 2 && tx < rx + RIVER_W + 2) g = G.GRAVEL;
      W.gnd[ty * MW + tx] = g;
    }
  }
  // ---- roads
  function road(x0, y0, x1, y1, w, o = {}) {
    const horiz = y0 === y1 && x0 !== x1; roads.push({ x0, y0, x1, y1, w, horiz, o });
    const put = (x, y) => { if (!inMap(x, y)) return; const i = y * MW + x; W.gnd[i] = G.ROAD; dir[i] |= horiz ? 1 : 2; };
    const walk = (x, y) => { if (!inMap(x, y)) return; const i = y * MW + x; if (!dir[i] && (o.walk || W.gnd[i] === G.WATER)) W.gnd[i] = G.WALK; };
    if (horiz) { for (let x = x0; x <= x1; x++) { for (let k = 0; k < w; k++) put(x, y0 + k); } for (let x = x0; x <= x1; x++) { walk(x, y0 - 1); walk(x, y0 + w); } }
    else { for (let y = y0; y <= y1; y++) { for (let k = 0; k < w; k++) put(x0 + k, y); } for (let y = y0; y <= y1; y++) { walk(x0 - 1, y); walk(x0 + w, y); } }
  }
  road(4, HWY, MW - 5, HWY, HWY_W);
  road(60, 150, MW - 20, 150, 5); road(60, 620, MW - 20, 620, 5);
  road(120, 150, 120, 624, 5); road(211, 150, 211, 624, 5); road(313, 150, 313, 624, 5);
  road(470, 150, 470, 624, 5); road(755, 150, 755, 624, 5); road(830, 150, 830, 624, 5); road(1115, 150, 1115, 624, 5);
  road(641, 60, 641, 150, 5); road(641, 624, 641, 720, 5); road(944, 100, 944, 150, 5); road(1001, 624, 1001, 660, 5);
  road(60, 150, 60, 240, 3); road(160, 624, 160, 668, 3);
  const blocks = [];
  function cityGrid(xs, ys, kindFn) {
    const X0 = xs[0][0], X1 = xs[xs.length - 1][0] + xs[xs.length - 1][1] - 1, Y0 = ys[0][0], Y1 = ys[ys.length - 1][0] + ys[ys.length - 1][1] - 1;
    for (const [x, w] of xs) road(x, Y0, x, Y1, w, { walk: 1 });
    for (const [y, w] of ys) road(X0, y, X1, y, w, { walk: 1 });
    for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) blocks.push({ x0: xs[i][0] + xs[i][1] + 1, x1: xs[i + 1][0] - 2, y0: ys[j][0] + ys[j][1] + 1, y1: ys[j + 1][0] - 2, kind: kindFn(i, j), i, j });
  }
  const YS = [[269, 5], [306, 5], [343, 5], [HWY, HWY_W], [419, 5], [456, 5], [493, 5]];
  const YS2 = [[232, 5]].concat(YS, [[530, 5]]);
  // zone 1: the town of Ashford
  cityGrid([[160, 5], [211, 5], [262, 5], [313, 5], [364, 5]], YS, (i, j) => (j === 2 || j === 3) ? (i === 0 ? (j === 2 ? 'gas' : 'church') : i === 3 ? (j === 2 ? 'school' : 'com') : 'com') : (i === 1 && j === 0 ? 'park' : 'res'));
  // zone 2: the city of Harlow
  const XS2 = [[470, 5], [527, 5], [584, 5], [641, 5], [698, 5], [755, 5]];
  cityGrid(XS2, YS2, (i, j) => { const k = i + j * 5; return k === 17 ? 'plaza' : k === 6 ? 'parking' : k === 28 ? 'parking' : k === 12 ? 'school' : (j === 0 || j === 7) ? (i % 2 ? 'res' : 'down') : 'down'; });
  cityGrid(XS2, [[150, 5], [232, 5]], (i) => i === 2 ? 'yard' : 'ind');
  cityGrid(XS2, [[530, 5], [620, 5]], (i) => i === 3 ? 'gang' : i === 1 ? 'ind' : 'slum');
  // zone 3: the quarantine zone
  const XS3 = [[830, 5], [887, 5], [944, 5], [1001, 5], [1058, 5], [1115, 5]];
  cityGrid(XS3, YS2, (i, j) => { const k = i + j * 5; return k === 11 ? 'hospital' : k === 23 ? 'crash' : k === 2 ? 'parking' : k === 33 ? 'plaza' : 'ruin'; });
  // centre lines and crossings, now that every junction is known
  for (const rd of roads) {
    if (rd.w < 5) continue; const c = rd.w >> 1;
    if (rd.horiz) { for (let x = rd.x0; x <= rd.x1; x++) { const i = (rd.y0 + c) * MW + x; if (dir[i] === 1) W.gnd[i] = G.ROADH; if (rd.o.walk && x < rd.x1) { const a = dir[rd.y0 * MW + x] & 2, b = dir[rd.y0 * MW + x + 1] & 2; if (!a !== !b) { const cx = a ? x + 1 : x; for (let k = 0; k < rd.w; k++) if (dir[(rd.y0 + k) * MW + cx] === 1) W.gnd[(rd.y0 + k) * MW + cx] = G.CROSSV; } } } }
    else for (let y = rd.y0; y <= rd.y1; y++) { const i = y * MW + rd.x0 + c; if (dir[i] === 2) W.gnd[i] = G.ROADV; if (rd.o.walk && y < rd.y1) { const a = dir[y * MW + rd.x0] & 1, b = dir[(y + 1) * MW + rd.x0] & 1; if (!a !== !b) { const cy = a ? y + 1 : y; for (let k = 0; k < rd.w; k++) if (dir[cy * MW + rd.x0 + k] === 2) W.gnd[cy * MW + rd.x0 + k] = G.CROSSH; } } }
  }
  // quarantine wall with open gates where the roads pass
  for (let ty = 0; ty < MH; ty++) for (let k = 0; k < 2; k++) { const i = ty * MW + QWALL + k; if (!dir[i]) { W.gnd[i] = G.CONC; W.wal[i] = WK.WALL; W.mat[i] = MAT.CONC; } }
  const clearArea = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (!inMap(x + i, y + j)) return false; const k = (y + j) * MW + x + i; if (dir[k] || W.wal[k] || W.bld[k] || W.ocol[k] || W.res[k] || W.gnd[k] === G.WATER) return false; } return true; };
  const path = (x0, y0, x1, y1, g) => { let x = x0, y = y0; for (let n = 0; n < 200; n++) { const i = y * MW + x; if (inMap(x, y) && !dir[i] && !W.wal[i] && W.gnd[i] !== G.WALK) { W.gnd[i] = g; W.res[i] = 1; } if (x === x1 && y === y1) break; if (y !== y1) y += sign(y1 - y); else x += sign(x1 - x); } };
  const scatter = (name, x, y, w, h, n, v) => { for (let k = 0; k < n; k++) { const d = OBJ[name], tx = x + r.int(0, max(0, w - d.w)), ty = y + r.int(0, max(0, h - d.h)); if (clearArea(tx, ty, d.w, d.h)) addObj(name, tx, ty, v === undefined ? r.int(0, d.vars - 1) : v); } };
  const fence = (x0, y0, x1, y1, kind, mat, gaps = []) => { for (let x = x0; x <= x1; x++) for (const y of [y0, y1]) if (!gaps.some(q => q[1] === y && abs(q[0] - x) <= (q[2] || 1)) && clearArea(x, y, 1, 1)) setW(x, y, kind, mat); for (let y = y0; y <= y1; y++) for (const x of [x0, x1]) if (!gaps.some(q => q[0] === x && abs(q[1] - y) <= (q[2] || 1)) && clearArea(x, y, 1, 1)) setW(x, y, kind, mat); };
  // ---- blocks
  const queues = { 1: ['grocery', 'pharmacy', 'hardware', 'diner', 'police', 'garage', 'clothes', 'gunshop'], 2: ['bank', 'police', 'pharmacy', 'gunshop', 'grocery', 'hardware', 'bank', 'pharmacy', 'grocery', 'gunshop', 'police'], 3: ['pharmacy', 'gunshop', 'police', 'bank', 'pharmacy', 'gunshop', 'bank', 'grocery'] };
  function dress(b, bk, spec, sd) {
    const f = b.front; if (f && f.ext) { if (f.side === 0) path(f.ox, f.oy, f.ox, bk.y0 - 1, G.PAD); else if (f.side === 2) path(f.ox, f.oy, f.ox, bk.y1 + 1, G.PAD); }
    for (const d of b.doors) if (d.ext && inMap(d.ox, d.oy)) { const i = d.oy * MW + d.ox; if (!dir[i] && SOFT[W.gnd[i]] === 2) W.gnd[i] = G.PAD; W.res[i] = 1; }
    if (b.type === 'house' || b.type === 'shack') {
      const dx = r.chance(.5) ? b.x - 3 : b.x + b.w + 1, dy = sd === 0 ? b.y + 1 : b.y + b.h - 4;
      if (r.chance(.55) && clearArea(dx, dy, 2, 3)) { rectG(dx, sd === 0 ? bk.y0 : dy, 2, sd === 0 ? dy + 3 - bk.y0 : bk.y1 - dy + 1, G.GRAVEL); addObj('carV', dx, dy, r.int(0, 7)); }
      if (f && r.chance(.6)) { const mx = f.ox + (r.chance(.5) ? 1 : -1), my = sd === 0 ? bk.y0 : bk.y1; if (clearArea(mx, my, 1, 1)) addObj('mailbox', mx, my, 0); }
      scatter(r.pick(['treeRust', 'treeOlive', 'treeGold', 'treeDead']), b.x - 3, sd === 0 ? b.y + b.h + 1 : b.y - 4, b.w + 6, 3, r.int(0, 2));
      scatter('bush', b.x - 1, sd === 0 ? b.y - 2 : b.y + b.h, b.w + 2, 2, r.int(0, 3));
      if (r.chance(.3)) scatter('trash', b.x - 2, b.y, 1, b.h, 1);
    } else {
      if (r.chance(.5)) scatter('trash', b.x - 1, sd === 0 ? bk.y0 : bk.y1, b.w, 1, 1);
      if (r.chance(.35)) scatter('bench', b.x, sd === 0 ? bk.y0 : bk.y1, b.w, 1, 1);
    }
  }
  function lotRow(bk, sd, spec, zone) {
    const depth = ((bk.y1 - bk.y0 + 1) >> 1) - 1; let x = bk.x0 + r.int(0, 2);
    for (let guard = 0; guard < 12; guard++) {
      const q = queues[zone], useQ = spec !== SPEC.res && q.length && r.chance(.45);
      let type = useQ ? q[0] : r.weighted(spec.types), dm = DIM[type] || DIM.house;
      const sb = r.int(spec.setback[0], spec.setback[1]);
      let bw = r.int(dm[0], dm[1]), bh = min(r.int(dm[2], dm[3]), depth - sb);
      const left = bk.x1 - x + 1; if (left < 9) break;
      if (bw > left) { if (left >= dm[0]) bw = left; else { type = spec === SPEC.res ? 'shack' : 'garage'; dm = DIM[type]; if (left < dm[0]) break; bw = min(left, dm[1]); bh = min(bh, dm[3]); } }
      else if (left - bw < 9 && left <= dm[1] + 2) bw = min(left, dm[1]);
      const by = sd === 0 ? bk.y0 + sb : bk.y1 - sb - bh + 1;
      if (clearArea(x, by, bw, bh)) { const b = mkBuilding(x, by, bw, bh, type, sd, r); if (useQ && type === q[0]) q.shift(); dress(b, bk, spec, sd); }
      x += bw + r.int(spec.gap[0], spec.gap[1]);
    }
  }
  function parkingLot(x0, y0, x1, y1, fill) {
    rectG(x0, y0, x1 - x0 + 1, y1 - y0 + 1, G.ROAD);
    for (let y = y0 + 1; y + 3 <= y1; y += 8) { rectG(x0 + 1, y, x1 - x0 - 1, 3, G.PARK); for (let x = x0 + 1 + (x0 & 1); x + 1 < x1; x += 2) if (r.chance(fill)) { if (clearArea(x, y, 2, 3)) addObj('carV', x, y, r.int(0, 7)); } }
  }
  for (const bk of blocks) {
    const w = bk.x1 - bk.x0 + 1, h = bk.y1 - bk.y0 + 1, zone = zoneAt(bk.x0, bk.y0), cx = bk.x0 + (w >> 1), cy = bk.y0 + (h >> 1);
    const spec = SPEC[bk.kind];
    if (spec) {
      if (spec.pave) rectG(bk.x0, bk.y0, w, h, spec.pave);
      lotRow(bk, 0, spec, zone); lotRow(bk, 2, spec, zone);
      const my = bk.y0 + (h >> 1) - 1;
      if (spec.pave) { rectG(bk.x0, my, w, 2, G.ROAD); scatter('dumpster', bk.x0 + 2, my, w - 6, 1, r.int(1, 3)); scatter('trash', bk.x0, my, w, 2, r.int(1, 4)); scatter('boxes', bk.x0, my, w, 2, r.int(0, 3)); if (zone > 1) scatter('burnbarrel', bk.x0, my, w, 2, r.int(0, 1)); }
      else { for (let x = bk.x0; x <= bk.x1; x++) if (r.chance(.8) && clearArea(x, my, 1, 1)) setW(x, my, WK.FENCE_W, 0); }
    } else if (bk.kind === 'park') {
      rectG(bk.x0, cy - 1, w, 2, G.GRAVEL); rectG(cx - 1, bk.y0, 2, h, G.GRAVEL);
      scatter('treeGold', bk.x0, bk.y0, w, h, 9); scatter('treeRust', bk.x0, bk.y0, w, h, 8); scatter('bench', bk.x0, cy - 2, w, 1, 4); scatter('bush', bk.x0, bk.y0, w, h, 14); scatter('tent', bk.x0 + 4, bk.y0 + 3, w - 8, h - 8, 3); scatter('campfire', cx - 4, cy + 2, 6, 4, 1);
    } else if (bk.kind === 'plaza') {
      rectG(bk.x0, bk.y0, w, h, G.WALK); scatter('tent', bk.x0 + 2, bk.y0 + 2, w - 6, h - 6, 7); scatter('jersey', bk.x0, bk.y0, w, 1, 6); scatter('jersey', bk.x0, bk.y1, w, 1, 6); scatter('milcrate', bk.x0 + 2, bk.y0 + 2, w - 4, h - 4, 4); scatter('truckH', bk.x0 + 2, bk.y0 + 2, w - 8, h - 5, 2, 2); scatter('sandbag', bk.x0, bk.y0, w, h, 8); scatter('burnbarrel', bk.x0, bk.y0, w, h, 3); scatter('floodlight', bk.x0 + 2, bk.y0 + 2, w - 4, h - 4, 2);
      if (zone === 3) W.pois.fema = { x: cx, y: cy };
    } else if (bk.kind === 'parking') {
      parkingLot(bk.x0, bk.y0, bk.x1, bk.y1, .34); scatter('lampOff', bk.x0, bk.y0, w, h, 4);
    } else if (bk.kind === 'gas') {
      rectG(bk.x0, bk.y0, w, h, G.ROAD);
      const b = mkBuilding(bk.x0 + 4, bk.y0 + 2, 15, 10, 'station', 2, r); dress(b, bk, SPEC.com, 2);
      const g2 = mkBuilding(bk.x0 + 26, bk.y0 + 2, 14, 11, 'garage', 2, r); dress(g2, bk, SPEC.com, 2);
      rectG(bk.x0 + 6, bk.y0 + 17, 20, 8, G.CONC); for (const px of [8, 14, 20]) { addObj('gaspump', bk.x0 + px, bk.y0 + 19, 0); addObj('gaspump', bk.x0 + px, bk.y0 + 22, 0); }
      scatter('carV', bk.x0 + 9, bk.y0 + 17, 16, 8, 2); scatter('fuel', bk.x0 + 28, bk.y0 + 15, 10, 4, 3); scatter('tires', bk.x0 + 28, bk.y0 + 14, 14, 6, 3); scatter('truckH', bk.x0 + 28, bk.y0 + 20, 12, 6, 1); addObj('sign', bk.x0 + 1, bk.y1 - 2, 1);
      W.pois.gas = { x: bk.x0 + 16, y: bk.y0 + 20 };
    } else if (bk.kind === 'church') {
      const b = mkBuilding(bk.x0 + 3, bk.y0 + 4, 15, 22, 'church', 2, r, { oneDoor: 1 }); dress(b, bk, SPEC.res, 2);
      fence(bk.x0 + 22, bk.y0 + 3, bk.x1 - 2, bk.y1 - 3, WK.FENCE_W, 0, [[bk.x0 + 22, cy, 1], [bk.x0 + 32, bk.y1 - 3, 1]]);
      for (let gy = bk.y0 + 6; gy < bk.y1 - 6; gy += 4) for (let gx = bk.x0 + 25; gx < bk.x1 - 4; gx += 3) if (r.chance(.8) && clearArea(gx, gy, 1, 1)) { addObj('grave', gx, gy, r.int(0, 2)); if (r.chance(.35)) addDecal('ash', gx * T - 4, (gy + 1) * T, r.int(0, 1)); }
      scatter('treeDead', bk.x0 + 23, bk.y0 + 4, w - 28, h - 8, 5); W.pois.church = { x: bk.x0 + 10, y: bk.y1 };
    } else if (bk.kind === 'school') {
      rectG(bk.x0, bk.y0, w, h, G.WALK); const b = mkBuilding(bk.x0 + 3, bk.y0 + 2, w - 6, 15, 'school', 2, r); dress(b, bk, SPEC.com, 2);
      rectG(bk.x0 + 3, bk.y0 + 19, w - 6, 9, G.PARK); scatter('carV', bk.x0 + 3, bk.y0 + 20, w - 8, 6, 4); scatter('truckH', bk.x0 + 3, bk.y0 + 20, w - 8, 6, 1, 0); scatter('bench', bk.x0, bk.y1, w, 1, 2);
    } else if (bk.kind === 'hospital') {
      rectG(bk.x0, bk.y0, w, h, G.WALK); const b = mkBuilding(bk.x0 + 2, bk.y0 + 1, w - 4, 22, 'hospital', 2, r); dress(b, bk, SPEC.com, 2);
      scatter('truckH', bk.x0 + 2, bk.y0 + 24, w - 6, 4, 2, 0); scatter('hospbed', bk.x0 + 2, bk.y0 + 24, w - 4, 3, 3); scatter('jersey', bk.x0, bk.y1, w, 1, 5); scatter('tent', bk.x0 + 2, bk.y0 + 24, w - 6, 3, 2); W.pois.hospital = { x: cx, y: bk.y1 };
    } else if (bk.kind === 'crash') {
      rectG(bk.x0, bk.y0, w, h, G.WALK); for (let k = 0; k < 14; k++) addDecal('ash', (bk.x0 + r.range(8, w - 12)) * T, (bk.y0 + r.range(6, h - 8)) * T, r.int(0, 1));
      addObj('heli', cx - 3, cy - 2, 0); scatter('milcrate', cx - 10, cy - 6, 20, 12, 5); scatter('supply', cx - 12, cy - 8, 24, 16, 2); scatter('burnbarrel', cx - 10, cy - 6, 20, 12, 2); scatter('sandbag', bk.x0 + 2, bk.y0 + 2, w - 4, h - 4, 8);
      W.pois.crash = { x: cx, y: cy };
    } else if (bk.kind === 'ind' || bk.kind === 'yard') {
      rectG(bk.x0, bk.y0, w, h, G.GRAVEL); fence(bk.x0, bk.y0, bk.x1, bk.y1, WK.FENCE, 0, [[cx, bk.y0, 2], [cx, bk.y1, 2], [bk.x0, cy, 2], [bk.x1, cy, 2]]);
      if (bk.kind === 'ind') {
        const t1 = r.chance(.6) ? 'warehouse' : 'factory', bw = r.int(30, w - 8), bh = r.int(20, min(28, h - 30));
        dress(mkBuilding(bk.x0 + 3 + r.int(0, w - 6 - bw), bk.y0 + 3, bw, bh, t1, 2, r), bk, SPEC.com, 2);
        const bw2 = r.int(22, w - 12), bh2 = r.int(16, 22); dress(mkBuilding(bk.x0 + 3 + r.int(0, w - 6 - bw2), bk.y1 - 3 - bh2, bw2, bh2, r.chance(.5) ? 'warehouse' : 'garage', 0, r), bk, SPEC.com, 0);
        rectG(bk.x0 + 1, cy - 4, w - 2, 9, G.CONC); scatter('truckH', bk.x0 + 3, cy - 3, w - 10, 6, 2); scatter('container', bk.x0 + 3, cy - 3, w - 12, 6, 2);
      } else {
        rectG(bk.x0 + 1, bk.y0 + 1, w - 2, h - 2, G.CONC);
        for (let yy = bk.y0 + 5; yy + 4 < bk.y1; yy += 7) for (let xx = bk.x0 + 3; xx + 6 < bk.x1; xx += 7) if ((yy < cy - 6 || yy > cy + 3) && abs(xx + 3 - cx) > 4 && r.chance(.72) && clearArea(xx, yy, 6, 2)) addObj('container', xx, yy, r.int(0, 3));
        scatter('truckV', bk.x0 + 3, cy - 4, w - 6, 8, 3); scatter('supply', bk.x0 + 3, bk.y0 + 3, w - 6, h - 6, 1); W.pois.yard = { x: cx, y: cy };
      }
      scatter('barrel', bk.x0 + 2, bk.y0 + 2, w - 4, h - 4, 10); scatter('bigcrate', bk.x0 + 2, bk.y0 + 2, w - 4, h - 4, 6); scatter('fuel', bk.x0 + 2, bk.y0 + 2, w - 4, h - 4, 4); scatter('tires', bk.x0 + 2, bk.y0 + 2, w - 4, h - 4, 4); scatter('lampOff', bk.x0 + 2, bk.y0 + 2, w - 4, h - 4, 3);
    } else if (bk.kind === 'slum' || bk.kind === 'gang') {
      rectG(bk.x0, bk.y0, w, h, G.DIRT);
      if (bk.kind === 'gang') {
        const x0 = bk.x0 + 5, y0 = bk.y0 + 12, x1 = bk.x1 - 5, y1 = bk.y1 - 12;
        for (let x = x0; x <= x1; x++) for (const y of [y0, y1]) if (abs(x - cx) > 1 || y === y0) setW(x, y, WK.WALL, MAT.RUSTY); for (let y = y0; y <= y1; y++) for (const x of [x0, x1]) setW(x, y, WK.WALL, MAT.RUSTY);
        rectG(x0 + 1, y0 + 1, x1 - x0 - 1, y1 - y0 - 1, G.GRAVEL);
        mkBuilding(x0 + 3, y0 + 3, 16, 11, 'den', 2, r, { doorKind: WK.DOOR }); mkBuilding(x1 - 18, y0 + 3, 15, 10, 'den', 2, r, { doorKind: WK.DOOR }); mkBuilding(cx - 9, y1 - 16, 18, 12, 'warehouse', 0, r, { doorKind: WK.DOOR_O });
        addObj('watchtower', cx - 5, y1 - 3, 0); addObj('watchtower', cx + 3, y1 - 3, 0); addObj('campfire', cx, cy, 0); scatter('sandbag', cx - 6, y1 + 1, 12, 2, 3); scatter('milcrate', x0 + 2, cy - 4, x1 - x0 - 4, 8, 5); scatter('barrel', x0 + 2, y0 + 2, x1 - x0 - 4, y1 - y0 - 4, 8); scatter('carD', x0 + 2, cy - 5, x1 - x0 - 6, 9, 2); scatter('burnbarrel', x0 + 2, y0 + 2, x1 - x0 - 4, y1 - y0 - 4, 3); scatter('supply', x0 + 4, cy - 3, x1 - x0 - 8, 6, 1);
        W.humans.push({ kind: 'bandit', tier: 2, x0: x0 + 1, y0: y0 + 1, x1: x1 - 1, y1: y1 - 1, n: 11, name: 'Ironside Yard' }); W.pois.gang = { x: cx, y: y1 + 2 };
      }
      for (let k = 0; k < 60; k++) { const bw = r.int(7, 10), bh = r.int(6, 8), x = bk.x0 + r.int(1, w - bw - 2), y = bk.y0 + r.int(1, h - bh - 2); if (clearArea(x - 1, y - 1, bw + 2, bh + 3)) dress(mkBuilding(x, y, bw, bh, 'shack', r.chance(.75) ? 2 : 0, r), bk, SPEC.res, 5); }
      scatter('tent', bk.x0 + 1, bk.y0 + 1, w - 4, h - 4, 8); scatter('burnbarrel', bk.x0, bk.y0, w, h, 5); scatter('barrel', bk.x0, bk.y0, w, h, 8); scatter('tires', bk.x0, bk.y0, w, h, 6); scatter('boxes', bk.x0, bk.y0, w, h, 8); scatter('carD', bk.x0, bk.y0, w - 3, h - 3, 3); scatter('treeDead', bk.x0, bk.y0, w, h, 6);
    }
  }
  genSites(r, dir, { road, clearArea, path, scatter, fence, parkingLot });
  genNature(r, dir, clearArea);
  genStreets(r, dir, roads, clearArea);
  for (let i = 0; i < NT; i++) { if (W.gnd[i] === G.WATER) W.ocol[i] |= 1; W.col[i] = WKCOL[W.wal[i]] | W.ocol[i]; }
  W.ready = true;
}
