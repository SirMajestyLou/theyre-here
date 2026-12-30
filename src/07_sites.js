// ===================================================================== hand-placed sites, wilderness and street dressing
function genSites(r, dir, h) {
  const { road, clearArea, path, scatter, fence } = h;
  const wipe = (x, y, w, hh, g) => { for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) { const k = (y + j) * MW + x + i; W.nonat[k] = 1; if (!dir[k]) { W.gnd[k] = g; W.wal[k] = 0; } } };
  // ---- the shelter: a walled yard with the bunker, traders and plots
  {
    const x0 = 72, y0 = 334, x1 = 118, y1 = 375, S = W.shelter = { x0, y0, x1, y1, wall: [], gate: [], plots: [], traders: [], turrets: [], lights: [], spawn: { x: 95.5 * T, y: 345.5 * T } };
    wipe(x0 - 2, y0 - 2, x1 - x0 + 5, y1 - y0 + 5, G.DIRT); rectG(x0 + 1, y0 + 1, x1 - x0 - 1, y1 - y0 - 1, G.DIRT);
    for (let x = x0; x <= x1; x++) for (const y of [y0, y1]) { if (y === y1 && (x === 94 || x === 95)) { S.gate.push(y * MW + x); setW(x, y, WK.GATE, MAT.STEEL); } else { S.wall.push(y * MW + x); setW(x, y, WK.FENCE_W, MAT.SIDING); } }
    for (let y = y0 + 1; y < y1; y++) for (const x of [x0, x1]) { S.wall.push(y * MW + x); setW(x, y, WK.FENCE_W, MAT.SIDING); }
    rectG(93, y1 + 1, 4, HWY - y1 - 1, G.ROAD); rectG(93, 349, 4, y1 - 349, G.GRAVEL); rectG(77, 355, 34, 3, G.GRAVEL);
    for (let y = y1 - 2; y <= HWY - 1; y++) for (let x = 92; x <= 97; x++) W.res[y * MW + x] = 1;
    const b = S.bunker = mkBuilding(84, 337, 23, 12, 'bunker', 2, r, { rooms: [{ x: 85, y: 338, w: 21, h: 10, type: 'bunker' }], doorKind: WK.DOOR, noWin: 1, oneDoor: 1, empty: 1, mat: MAT.CONC, centerDoor: 1 });
    rectG(85, 338, 21, 10, G.CONC); b.safe = true; S.door = b.front;
    addObj('sBed', 86, 338, 0); addObj('stash', 89, 338, 0); addObj('upbench', 92, 338, 0); addObj('radio', 96, 338, 0); addObj('locker', 99, 338, 1); addObj('shelf', 102, 338, 3);
    addObj('table', 87, 344, 2); addObj('chair', 90, 344, 0); addObj('crate', 104, 345, 0); addObj('boxes', 105, 344, 0); addObj('barrel', 104, 343, 1);
    addDecal('rug', 93 * T, 342 * T, 2); W.lights.push({ x: 95.5 * T, y: 342 * T, r: 150, c: '255,214,160', a: .75 });
    path(S.door.ox, S.door.oy, S.door.ox, 355, G.GRAVEL);
    S.board = addObj('board', 98, 350, 0); addObj('campfire', 95, 361, 0); addObj('bench', 92, 363, 0); addObj('bench', 97, 363, 0); addObj('flag', 101, 349, 0);
    const kinds = ['general', 'medic', 'gunsmith', 'locksmith'];
    [[74, 338], [79, 338], [74, 345], [79, 345]].forEach(([sx, sy], i) => { const o = addObj('stall', sx, sy, i, { trader: kinds[i] }); S.traders.push({ kind: kinds[i], o, x: (sx + 3.5) * T, y: (sy + 1.6) * T, stand: [sx + 3, sy + 1] }); W.res[(sy + 1) * MW + sx + 3] = 1; W.res[(sy + 2) * MW + sx + 1] = 1; });
    ['garden', 'water', 'scrap', 'generator', 'workshop'].forEach((k, i) => { const px = [108, 113, 108, 113, 108][i], py = [359, 359, 365, 365, 371 - 1][i]; const o = addObj('plot_empty', px, py - (i === 4 ? 0 : 0), 0, { plot: k, slot: i }); S.plots.push({ kind: k, o }); });
    for (const [tx, ty] of [[91, 372], [98, 372], [75, 372], [115, 337]]) S.turrets.push({ tx, ty, o: null });
    for (const [tx, ty] of [[92, 373], [97, 373]]) S.lights.push({ tx, ty, o: null });
    addObj('watertank', 108, 338, 0); scatter('barrel', 111, 338, 6, 3, 3); scatter('crate', 108, 342, 9, 3, 3); addObj('pole', 83, 336, 0);
    addObj('sign', 98, 377, 0); W.pois.shelter = { x: 95, y: 356 };
  }
  // ---- farms north of town
  const farm = (x, y, w, hh, flip) => {
    if (!clearArea(x, y, w, hh)) return;
    const hx = flip ? x + w - 16 : x + 2, b = mkBuilding(hx, y + hh - 13, 14, 10, 'house', 2, r), bx = flip ? x + 2 : x + w - 20, bn = mkBuilding(bx, y + hh - 16, 18, 13, 'barn', 2, r, { doorKind: WK.DOOR_O });
    for (const q of [b, bn]) if (q.front) path(q.front.ox, q.front.oy, q.front.ox, y + hh, G.DIRT);
    const fw = w - 4, fh = hh - 20; rectG(x + 2, y + 1, fw, fh, G.FIELD); rectG(x + 2 + (fw >> 1), y + 1, fw >> 1, fh, G.CROP); fence(x, y, x + w - 1, y + hh - 1, WK.FENCE_W, 0, [[x + (w >> 1), y + hh - 1, 3], [x, y + hh - 8, 1], [x + w - 1, y + hh - 8, 1]]);
    scatter('hay', x + 2, y + fh + 2, w - 6, 3, 3); scatter('truckH', x + 6, y + hh - 5, w - 12, 3, 1); scatter('barrel', x + 2, y + hh - 6, w - 4, 4, 3); scatter('treeGold', x + 1, y + fh + 1, w - 2, 4, 2);
  };
  farm(134, 98, 56, 48, 0); farm(236, 96, 60, 50, 1); farm(332, 100, 46, 46, 0); farm(132, 160, 60, 46, 1); farm(232, 162, 58, 44, 0); farm(330, 160, 40, 44, 1); farm(20, 96, 34, 44, 0);
  // ---- trailer park
  { const x0 = 66, y0 = 166; rectG(x0, y0 + 14, 46, 3, G.GRAVEL); for (let i = 0; i < 5; i++) { for (const yy of [y0 + 4, y0 + 19]) if (clearArea(x0 + i * 9, yy, 8, 7)) { const b = mkBuilding(x0 + i * 9, yy, r.int(7, 8), 7, 'shack', yy === y0 + 4 ? 2 : 0, r, { mat: r.chance(.5) ? MAT.SIDING : MAT.CORR }); if (b.front) path(b.front.ox, b.front.oy, b.front.ox, y0 + 15, G.GRAVEL); } } scatter('carV', x0, y0 + 12, 44, 6, 3); scatter('barrel', x0, y0, 46, 30, 5); scatter('burnbarrel', x0, y0 + 13, 44, 4, 2); scatter('tires', x0, y0, 46, 30, 4); W.pois.trailers = { x: x0 + 22, y: y0 + 15 }; }
  // ---- cabins and camps in the southern woods
  for (let k = 0, n = 0; k < 400 && n < 11; k++) { const x = r.int(24, 372), y = r.int(540, 730), w = r.int(8, 11), hh = r.int(7, 9); if (clearArea(x - 2, y - 2, w + 4, hh + 6)) { wipe(x - 2, y - 2, w + 4, hh + 6, G.DIRT); const b = mkBuilding(x, y, w, hh, 'cabin', 2, r); scatter('crate', x - 2, y + hh, w + 4, 3, 2); scatter('barrel', x - 2, y, 2, hh, 1); if (r.chance(.5)) scatter('campfire', x, y + hh + 2, w, 2, 1); n++; } }
  for (let k = 0, n = 0; k < 300 && n < 6; k++) { const x = r.int(24, 372), y = r.int(540, 730); if (clearArea(x, y, 12, 10)) { wipe(x, y, 12, 10, G.DIRT); addObj('campfire', x + 6, y + 5, 0); scatter('tent', x, y, 12, 10, 3); scatter('duffel', x + 2, y + 2, 8, 6, 2); scatter('crate', x, y, 12, 10, 2); n++; } }
  // ---- Hollow Camp: scavengers in the woods (tier 1 human base)
  {
    const x0 = 146, y0 = 668, x1 = 186, y1 = 704; wipe(x0 - 1, y0 - 1, x1 - x0 + 3, y1 - y0 + 3, G.DIRT);
    for (let x = x0; x <= x1; x++) for (const y of [y0, y1]) if (!(y === y0 && x >= 159 && x <= 163)) setW(x, y, WK.FENCE_W, 0); for (let y = y0; y <= y1; y++) for (const x of [x0, x1]) setW(x, y, WK.FENCE_W, 0);
    mkBuilding(x0 + 3, y0 + 14, 14, 10, 'den', 2, r, { doorKind: WK.DOOR }); mkBuilding(x1 - 16, y0 + 12, 13, 9, 'den', 2, r, { doorKind: WK.DOOR_O });
    addObj('campfire', 166, 695, 0); addObj('watchtower', 155, y0 + 2, 0); addObj('watchtower', 165, y0 + 2, 0);
    scatter('tent', x0 + 2, y0 + 26, x1 - x0 - 6, 8, 4); scatter('crate', x0 + 2, y0 + 2, x1 - x0 - 4, y1 - y0 - 4, 6); scatter('barrel', x0 + 2, y0 + 2, x1 - x0 - 4, y1 - y0 - 4, 5); scatter('sandbag', 156, y0 + 6, 10, 2, 2); scatter('supply', x0 + 6, y0 + 26, 20, 6, 1); scatter('burnbarrel', x0 + 2, y0 + 2, x1 - x0 - 4, 10, 2);
    W.humans.push({ kind: 'bandit', tier: 1, x0: x0 + 1, y0: y0 + 1, x1: x1 - 1, y1: y1 - 1, n: 6, name: 'Hollow Camp' }); W.pois.camp = { x: 161, y: y0 - 3 };
  }
  // ---- freight depot and water works on the edges of the city
  {
    wipe(596, 62, 100, 84, G.GRAVEL); fence(596, 62, 695, 145, WK.FENCE, 0, [[643, 145, 3], [596, 100, 2], [695, 100, 2]]);
    mkBuilding(602, 68, 34, 24, 'warehouse', 2, r); mkBuilding(652, 68, 36, 22, 'warehouse', 2, r); mkBuilding(604, 112, 26, 18, 'factory', 0, r);
    for (let yy = 100; yy < 138; yy += 6) for (let xx = 650; xx + 6 < 692; xx += 7) if (r.chance(.7) && clearArea(xx, yy, 6, 2)) addObj('container', xx, yy, r.int(0, 3));
    scatter('truckV', 600, 94, 90, 16, 4); scatter('bigcrate', 600, 64, 92, 80, 8); scatter('fuel', 600, 64, 92, 80, 5); scatter('barrel', 600, 64, 92, 80, 10); W.pois.depot = { x: 643, y: 147 };
    wipe(600, 636, 92, 80, G.CONC); fence(600, 636, 691, 715, WK.FENCE, 0, [[643, 636, 3]]);
    mkBuilding(606, 642, 30, 22, 'factory', 2, r); mkBuilding(654, 644, 30, 18, 'warehouse', 2, r);
    for (let i = 0; i < 6; i++) { const tx = 608 + (i % 3) * 5, ty = 682 + floor(i / 3) * 8; if (clearArea(tx, ty, 2, 2)) addObj('watertank', tx, ty, 0); }
    scatter('truckH', 650, 670, 36, 40, 3); scatter('barrel', 602, 638, 88, 76, 12); scatter('machine', 640, 680, 46, 30, 3); W.pois.works = { x: 643, y: 632 };
  }
  // ---- Fort Kessler: army holdouts (tier 3 human base)
  {
    const x0 = 852, y0 = 34, x1 = 1104, y1 = 140; wipe(x0, y0, x1 - x0 + 1, y1 - y0 + 1, G.GRAVEL); rectG(x0 + 2, y0 + 2, x1 - x0 - 3, y1 - y0 - 3, G.CONC);
    for (let x = x0; x <= x1; x++) for (const y of [y0, y1]) if (!dir[y * MW + x]) setW(x, y, WK.WALL, MAT.CONC); for (let y = y0; y <= y1; y++) for (const x of [x0, x1]) setW(x, y, WK.WALL, MAT.CONC);
    for (const [bx, by, bw, bh, t, sd] of [[862, 44, 30, 14, 'barracks', 2], [900, 44, 30, 14, 'barracks', 2], [862, 70, 30, 14, 'barracks', 2], [962, 42, 34, 20, 'command', 2], [1006, 42, 26, 18, 'armory', 2], [1042, 44, 50, 26, 'hangar', 2], [1044, 100, 44, 26, 'hangar', 0], [900, 72, 24, 14, 'garage', 2]]) { const b = mkBuilding(bx, by, bw, bh, t, sd, r, { doorKind: WK.DOOR }); b.base = 'soldier'; }
    rectG(975, 96, 22, 22, G.PARK); addObj('heli', 983, 104, 0);
    for (const [tx, ty] of [[x0 + 2, y0 + 2], [x1 - 4, y0 + 2], [x0 + 2, y1 - 4], [x1 - 4, y1 - 4], [938, y1 - 4], [952, y1 - 4]]) if (clearArea(tx, ty, 2, 2)) addObj('watchtower', tx, ty, 0);
    scatter('sandbag', 934, 128, 26, 8, 6); scatter('jersey', 936, 143, 20, 3, 4); scatter('truckH', 860, 96, 100, 30, 6, 2); scatter('milcrate', x0 + 4, y0 + 4, x1 - x0 - 8, y1 - y0 - 8, 16); scatter('fuel', x0 + 4, y0 + 4, x1 - x0 - 8, y1 - y0 - 8, 8); scatter('floodlight', x0 + 4, y0 + 4, x1 - x0 - 8, y1 - y0 - 8, 8); scatter('supply', 960, 70, 80, 24, 3); scatter('barrel', x0 + 4, y0 + 4, x1 - x0 - 8, y1 - y0 - 8, 12);
    W.humans.push({ kind: 'soldier', tier: 3, x0: x0 + 1, y0: y0 + 1, x1: x1 - 1, y1: y1 - 1, n: 18, name: 'Fort Kessler' }); W.pois.base = { x: 946, y: 146 };
  }
  // ---- Meridian Labs, sealed and overrun
  {
    const x0 = 940, y0 = 650, x1 = 1062, y1 = 716; wipe(x0, y0, x1 - x0 + 1, y1 - y0 + 1, G.CONC);
    for (let x = x0; x <= x1; x++) for (const y of [y0, y1]) if (!dir[y * MW + x] && !(y === y0 && abs(x - 1003) < 3)) setW(x, y, WK.WALL, MAT.CONC); for (let y = y0; y <= y1; y++) for (const x of [x0, x1]) setW(x, y, WK.WALL, MAT.CONC);
    const b = mkBuilding(964, 664, 76, 40, 'lab', 0, r, { doorKind: WK.DOOR, lock: 2 }); if (b.front) { b.front.lock = 2; b.front.hp = 600; path(b.front.ox, b.front.oy, b.front.ox, y0 + 1, G.PAD); }
    scatter('truckH', x0 + 3, y0 + 3, x1 - x0 - 8, 9, 3, 2); scatter('jersey', 992, y0 + 2, 24, 4, 4); scatter('floodlight', x0 + 3, y0 + 3, x1 - x0 - 6, y1 - y0 - 6, 6); scatter('milcrate', x0 + 3, y0 + 3, x1 - x0 - 6, y1 - y0 - 6, 6); scatter('hospbed', x0 + 3, y0 + 3, 18, 40, 3); scatter('tent', x0 + 3, y0 + 3, 20, 50, 3);
    W.pois.lab = { x: 1003, y: y0 - 2 };
  }
}
function genNature(r, dir, clearArea) {
  const near = (tx, ty, d) => { for (const [ax, ay] of [[-d, -d], [d, -d], [-d, d], [d, d], [0, -d], [0, d], [-d, 0], [d, 0], [0, 0]]) { const x = tx + ax, y = ty + ay; if (!inMap(x, y)) continue; const k = y * MW + x; if (W.bld[k] || dir[k] || W.wal[k]) return true; } return false; };
  const TREES = { [G.FOREST]: [['pine', 5], ['treeOlive', 2.5], ['treeRust', 1.6], ['treeDead', 1], ['treeGold', .8]], [G.GRASS]: [['treeRust', 3], ['treeGold', 2], ['treeOlive', 2], ['treeDead', 2]], [G.DIRT]: [['treeDead', 5], ['treeRust', 1]] };
  for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
    const i = ty * MW + tx, g = W.gnd[i], edge = tx < 5 || ty < 5 || tx >= MW - 5 || ty >= MH - 5;
    if (edge) { if (g !== G.WATER && !dir[i]) { W.gnd[i] = G.FOREST; } if (tx < 2 || ty < 2 || tx >= MW - 2 || ty >= MH - 2) W.ocol[i] |= 7; }
    if (SOFT[g] !== 2 || g === G.WATER || dir[i] || W.wal[i] || W.bld[i] || W.ocol[i] || W.res[i]) continue;
    const tame = W.nonat[i];
    const h = hash2(tx * 3 + 11, ty * 5 + 7), p = h % 1000, q = (h >>> 12) % 1000;
    if (g === G.FIELD || g === G.CROP) { if (q < 12) addDecal('stones', tx * T, ty * T, h & 3); continue; }
    if (!(tx & 1) && !(ty & 1)) {
      const dens = edge ? 900 : g === G.FOREST ? 300 : g === G.GRASS ? 26 : g === G.DIRT ? 9 : 0;
      if (!tame && p < dens && !near(tx, ty, 2) && !near(tx, ty, 1)) { const rr = RNG(h); const o = addObj(rr.weighted(TREES[edge ? G.FOREST : g] || TREES[G.DIRT]), tx, ty, h >>> 20); o.x += (h >>> 7 & 7) - 3; continue; }
      if (!tame && p >= 990 && g !== G.FOREST && !near(tx, ty, 1)) { addObj('rock', tx, ty, h >>> 20); continue; }
    }
    if (q < (g === G.FOREST ? 30 : 16)) { if (!tame && !near(tx, ty, 0)) { const o = addObj('bush', tx, ty, h >>> 18); o.x += (h >>> 9 & 7) - 3; } continue; }
    const px = tx * T + (h >>> 4 & 7), py = ty * T + (h >>> 8 & 7);
    if (q < 90) addDecal('tuft', px, py, h >>> 16); else if (q < 120) addDecal('weed', px - 4, py - 4, h >>> 16); else if (q < 160) addDecal('stones', px, py, h >>> 16); else if (q < (g === G.FOREST ? 260 : 175)) addDecal('leaves', px, py, h >>> 16);
  }
}
function genStreets(r, dir, roads, clearArea) {
  const free = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (!inMap(x + i, y + j)) return false; const k = (y + j) * MW + x + i; if (!dir[k] || W.wal[k] || W.ocol[k] || W.res[k]) return false; } return true; };
  for (const rd of roads) {
    const len = rd.horiz ? rd.x1 - rd.x0 : rd.y1 - rd.y0;
    for (let s = 3; s < len - 3; s++) {
      const x = rd.horiz ? rd.x0 + s : rd.x0, y = rd.horiz ? rd.y0 : rd.y0 + s, z = zoneAt(x, y), k = y * MW + x;
      const cross = rd.horiz ? (dir[k] & 2) : (dir[k] & 1);
      // wrecks: never more than one lane wide, so every road stays passable
      if (rd.w >= 5 && !cross && r.chance(.012 + z * .011)) {
        const t = r.weighted(rd.horiz ? [['carH', 6], ['carD', 1.5], ['carE', 1.5], ['truckH', 1.2]] : [['carV', 6], ['carD', 1.5], ['carE', 1.5], ['truckV', 1.2]]), d = OBJ[t], span = rd.horiz ? d.h : d.w, off = r.chance(.5) ? 0 : rd.w - span;
        const cx = rd.horiz ? x : x + off, cy = rd.horiz ? y + off : y;
        if (free(cx - 1, cy - 1, d.w + 2, d.h + 2) || free(cx, cy, d.w, d.h)) { if (free(cx, cy, d.w, d.h)) { addObj(t, cx, cy, r.int(0, d.vars - 1)); if (r.chance(.5)) addDecal('oil', cx * T + r.int(0, 12), (cy + d.h) * T - 8, r.int(0, 2)); if (r.chance(.3)) addDecal('blood', (cx + d.w) * T - 4, cy * T + r.int(0, 20), r.int(0, 5)); s += 3; } }
      }
      const px = (rd.horiz ? x : x + r.range(0, rd.w - 1)) * T, py = (rd.horiz ? y + r.range(0, rd.w - 1) : y) * T;
      if (r.chance(.05)) addDecal('crack', px, py, r.int(0, 3)); if (r.chance(.012)) addDecal('tyre', px, py, r.int(0, 1)); if (r.chance(.01 + z * .008)) addDecal(r.chance(.5) ? 'blood' : 'bloodS', px, py, r.int(0, 5));
      if (r.chance(.012 * z)) addDecal(r.pick(['debris', 'paper', 'paper', 'puddle', 'bones']), px, py, r.int(0, 2)); if (rd.o.walk && r.chance(.01)) addDecal('manhole', px, py, 0);
      if (rd.o.walk && !cross) {
        const side = (s & 1) ? -1 : rd.w, sx = rd.horiz ? x : x + side, sy = rd.horiz ? y + side : y, kk = sy * MW + sx;
        if (inMap(sx, sy) && W.gnd[kk] === G.WALK && !W.ocol[kk] && !W.res[kk] && !W.wal[kk]) {
          if (s % 13 === 6) addObj(r.chance(.18) ? 'lamp' : 'lampOff', sx, sy, 0); else if (r.chance(.012)) addObj('hydrant', sx, sy, 0); else if (r.chance(.014)) addObj('trash', sx, sy, r.int(0, 1)); else if (r.chance(.006)) addObj('cone', sx, sy, 0); else if (r.chance(.05)) addDecal(r.chance(.5) ? 'paper' : 'leaves', sx * T, sy * T, r.int(0, 2));
        }
      }
    }
  }
  // road blocks at the river bridges and quarantine gates: staggered, always leaving a way through
  const block = (x, y, w, heavy) => { for (let k = 0; k < 3; k++) { const bx = x + k * 4, by = y + (k & 1 ? w - 3 : 0); for (let j = 0; j < 3; j++) if (free(bx, by + j, 2, 1) && (j < 2 || heavy)) addObj(j === 1 && heavy ? 'sandbag' : 'jersey', bx, by + j, 0); } };
  for (const ry of [HWY, 150, 620]) { const w = ry === HWY ? HWY_W : 5; block(riverX(ry) - 16, ry, w, false); block(QWALL - 18, ry, w, true); block(QWALL + 6, ry, w, true); for (const sx of [QWALL - 4, QWALL + 3]) for (const sy of [ry - 2, ry + w + 1]) if (clearArea(sx, sy, 1, 1)) addObj('floodlight', sx, sy, 0); addObj('sign', QWALL - 8, ry - 2, 1); }
}
