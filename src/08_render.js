// ===================================================================== renderer: cached ground chunks, lifted walls, roofs, y-sorted sprites, light
const RN = { V: null, L: null, vw: 480, vh: 270, ps: 4, camX: 0, camY: 0, ox: 0, oy: 0, gc: new Map(), wc: new Map(), rc: new Map(), rcPx: 0, items: [], n: 0, tick: 0, amb: [255, 255, 255], dark: 0, dyn: new Map(), built: 0, inB: 0 };
const isSolidW = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return false; return SOLIDW[W.wal[ty * MW + tx]] === 1; };
const FENCEW = ramp('3a2d22 5a4632 7d6548 9c835f b59c75 cdb891').c;   // weathered boards, paler than the dirt they stand on
const isFence = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return false; const k = W.wal[ty * MW + tx]; return k >= WK.FENCE || SOLIDW[k] === 1; };
function buildGround(cx, cy) {
  const c = cv(CP, CP), g = c.g, im = g.createImageData(CP, CP), d = new Uint32Array(im.data.buffer), X0 = cx * CP, Y0 = cy * CP, gnd = W.gnd;
  const tAt = (px, py) => { let tx = px >> 4, ty = py >> 4; if (tx < 0) tx = 0; else if (tx >= MW) tx = MW - 1; if (ty < 0) ty = 0; else if (ty >= MH) ty = MH - 1; return gnd[ty * MW + tx]; };
  for (let y = 0; y < CP; y++) {
    const wy = Y0 + y;
    for (let x = 0; x < CP; x++) {
      const wx = X0 + x; let t = gnd[(wy >> 4) * MW + (wx >> 4)]; const s = SOFT[t];
      if (s) {
        const dx = (nB(wx * 2 + 17, wy * 2 + 91) - 128) >> 5, dy = (nB(wx * 2 + 400, wy * 2 + 33) - 128) >> 5, a = tAt(wx + dx, wy + dy);
        if (s === 2 && SOFT[a] === 2) t = a; else { const b = tAt(wx + (dx >> 1), wy + (dy >> 1)); if (SOFT[b] && (SOFT[b] === 2) !== (s === 2)) t = b; }
      }
      d[y * CP + x] = groundColor(t, wx, wy);
    }
  }
  g.putImageData(im, 0, 0);
  const tx0 = cx * CT, ty0 = cy * CT;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const ccx = cx + i, ccy = cy + j; if (ccx < 0 || ccy < 0 || ccx >= CW || ccy >= CH) continue; for (const q of W.cdecals[ccy * CW + ccx]) { const s = DECAL[q.n][q.v % DECAL[q.n].length]; if (q.x + s.width > X0 && q.y + s.height > Y0 && q.x < X0 + CP && q.y < Y0 + CP) g.drawImage(s, q.x - X0, q.y - Y0); } }
  const dl = RN.dyn.get(cy * CW + cx); if (dl) for (const q of dl) g.drawImage(DECAL[q.n][q.v % DECAL[q.n].length], q.x - X0, q.y - Y0);
  // contact shadows under walls
  for (let j = -1; j < CT; j++) for (let i = -1; i < CT; i++) {
    const tx = tx0 + i, ty = ty0 + j; if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) continue; const k = W.wal[ty * MW + tx]; if (!k) continue; const px = i * T, py = j * T;
    if (SOLIDW[k]) { if (!isSolidW(tx, ty + 1)) { g.fillStyle = 'rgba(8,6,10,.34)'; g.fillRect(px, py + T, T, 3); g.fillStyle = 'rgba(8,6,10,.16)'; g.fillRect(px, py + T + 3, T, 3); } if (!isSolidW(tx + 1, ty)) { g.fillStyle = 'rgba(8,6,10,.2)'; g.fillRect(px + T, py + 4, 3, T); } }
    else if (k === WK.FENCE || k === WK.FENCE_W) { g.fillStyle = 'rgba(8,6,10,.2)'; g.fillRect(px + 1, py + T - 1, T, 2); }
  }
  // object shadows and flat objects
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const ccx = cx + i, ccy = cy + j; if (ccx < 0 || ccy < 0 || ccx >= CW || ccy >= CH) continue;
    for (const o of W.cobjs[ccy * CW + ccx]) {
      if (o.off) continue; const d2 = o.d, px = o.tx * T - X0, py = o.ty * T - Y0;
      if (px > CP + 40 || py > CP + 40 || px + d2.w * T < -40 || py + d2.h * T < -40) continue;
      if (d2.flat) { g.drawImage(d2.get(o.v), o.x - X0 - 1, o.y - (d2.h * T + d2.up) - Y0 - 1); continue; }
      g.fillStyle = 'rgba(8,6,10,.26)';
      if (d2.shadow === 'tree') { const bx = o.x + d2.sw / 2 - X0, by = o.y - Y0 - 3; g.fillRect(bx - 12, by - 2, 30, 7); g.fillRect(bx - 16, by, 38, 4); g.fillRect(bx - 8, by - 4, 22, 11); }
      else if (d2.thin) g.fillRect(px + 5, py + d2.h * T - 3, 9, 3);
      else { g.fillRect(px + 2, py + d2.h * T - 3, d2.w * T + 1, 5); g.fillRect(px + d2.w * T - 1, py + 4, 4, d2.h * T - 4); }
    }
  }
  return c;
}
const DOORC = { wood: ['3c2414', '5a3a20', '74502e', '8f673c'].map(hex), metal: ['2a3138', '3f4a54', '55626d', '6f7d88'].map(hex) };
const TIERC = [null, hex('58b85c'), hex('a060d8'), hex('e6b42e')];
function buildWalls(cx, cy) {
  const tx0 = cx * CT, ty0 = cy * CT; let rows = 0;
  for (let j = 0; j < CT; j++) for (let i = 0; i < CT; i++) if (W.wal[(ty0 + j) * MW + tx0 + i]) { rows |= 1 << j; break; }
  if (!rows) return { c: null, rows: 0 };
  const c = cv(CP, CT * BAND), g = c.g, im = g.createImageData(CP, CT * BAND), d = new Uint32Array(im.data.buffer), OL = u32(OUTLINE), post = [];
  for (let j = 0; j < CT; j++) {
    if (!(rows >> j & 1)) continue;
    for (let i = 0; i < CT; i++) {
      const tx = tx0 + i, ty = ty0 + j, k = ty * MW + tx, kind = W.wal[k]; if (!kind) continue;
      const bx = i * T, by = j * BAND;
      if (!SOLIDW[kind]) { post.push([kind, bx, by, tx, ty, 0, 0]); continue; }
      const n = isSolidW(tx, ty - 1), s = isSolidW(tx, ty + 1), w = isSolidW(tx - 1, ty), e = isSolidW(tx + 1, ty), vert = n && s, open = kind === WK.DOOR_O || kind === WK.DOOR_B;
      const mat = W.mat[k] || MAT.CONC, cap = CAPS[mat] || CAPS[4];
      if (!(open && vert)) for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
        let col = cap[1];
        if (!n && y === 0) col = OL; else if (!w && x === 0) col = OL; else if (!e && x === 15) col = OL; else if (!n && y === 1) col = cap[2]; else if (!w && x === 1) col = cap[2]; else if (!s && y === 15) col = cap[0]; else if ((hash2(tx * 16 + x, ty * 16 + y) & 15) === 0) col = cap[0];
        d[(by + y) * CP + bx + x] = col;
      }
      if (!s) {
        const sb = ty + 1 < MH ? W.bld[(ty + 1) * MW + tx] : 0, fm = sb ? W.buildings[sb].imat : mat;
        const eL = !w || isSolidW(tx - 1, ty + 1), eR = !e || isSolidW(tx + 1, ty + 1);
        for (let y = 0; y < WUP; y++) for (let x = 0; x < T; x++) d[(by + T + y) * CP + bx + x] = ((x === 0 && eL) || (x === 15 && eR)) ? OL : faceColor(fm, tx * T + x, y, ty);
      }
      if (kind !== WK.WALL) post.push([kind, bx, by, tx, ty, vert ? 1 : 0, s ? 1 : 0]);
    }
  }
  g.putImageData(im, 0, 0);
  for (const [kind, bx, by, tx, ty, vert, sWall] of post) {
    const k = ty * MW + tx, fy = by + T, dr = W.doors.get(k), mat = W.mat[k], dc = (mat === MAT.CONC || mat === MAT.STEEL || mat === MAT.CORR || mat === MAT.RUSTY) ? DOORC.metal : DOORC.wood, tier = dr && dr.lock ? TIERC[dr.lock] : null;
    if (kind === WK.WINDOW || kind === WK.WINDOW_B) {
      const br = kind === WK.WINDOW_B;
      if (vert || sWall) { R(g, bx + 5, by, 6, T, OUTLINE); R(g, bx + 6, by, 4, T, br ? hex('0e1114') : K.glass); if (!br) { R(g, bx + 7, by + 3, 1, 4, K.glint); R(g, bx + 8, by + 9, 1, 3, K.glint); } else { R(g, bx + 6, by + 2, 1, 2, K.glint); R(g, bx + 9, by + 11, 1, 2, K.glint); } }
      else { R(g, bx + 2, fy + 1, 12, 9, OUTLINE); R(g, bx + 3, fy + 2, 10, 7, br ? hex('0e1114') : K.glass); R(g, bx + 2, fy + 10, 12, 1, hex('8a8678')); if (!br) { R(g, bx + 7, fy + 2, 1, 7, hex('3f4c55')); R(g, bx + 4, fy + 3, 2, 1, K.glint); R(g, bx + 5, fy + 4, 1, 1, K.glint); R(g, bx + 10, fy + 6, 2, 1, hex('4a6068')); } else { R(g, bx + 3, fy + 2, 2, 2, K.glint); R(g, bx + 11, fy + 7, 2, 2, K.glint); R(g, bx + 4, fy + 8, 1, 1, K.glint); R(g, bx + 11, fy + 2, 1, 2, hex('4a6068')); } }
    } else if (kind === WK.DOOR) {
      if (vert || sWall) { R(g, bx + 4, by, 8, T, OUTLINE); R(g, bx + 5, by, 6, T, dc[2]); R(g, bx + 5, by, 1, T, dc[3]); R(g, bx + 10, by, 1, T, dc[1]); R(g, bx + 7, by + 7, 2, 2, K.brass); if (tier) R(g, bx + 5, by + 2, 6, 2, tier); }
      else { R(g, bx + 1, fy, 14, WUP, OUTLINE); R(g, bx + 2, fy + 1, 12, WUP - 1, dc[2]); R(g, bx + 2, fy + 1, 12, 1, dc[3]); R(g, bx + 3, fy + 3, 4, 3, dc[1]); R(g, bx + 9, fy + 3, 4, 3, dc[1]); R(g, bx + 3, fy + 7, 4, 4, dc[1]); R(g, bx + 9, fy + 7, 4, 4, dc[1]); R(g, bx + 12, fy + 6, 1, 2, K.brass); if (tier) { R(g, bx + 2, fy + 1, 12, 2, tier); R(g, bx + 11, fy + 5, 2, 2, tier); } }
    } else if (kind === WK.DOOR_O || kind === WK.DOOR_B) {
      const brk = kind === WK.DOOR_B;
      if (vert) { if (!brk) { R(g, bx + 12, by + 2, 4, 14, OUTLINE); R(g, bx + 13, by + 3, 2, 12, dc[2]); R(g, bx + 13, by + 3, 1, 12, dc[3]); } else { R(g, bx + 2, by + 13, 3, 2, dc[1]); R(g, bx + 10, by + 14, 4, 1, dc[2]); } }
      else if (!sWall) { g.clearRect(bx + 2, fy, 12, WUP); R(g, bx + 1, fy, 1, WUP, OUTLINE); R(g, bx + 14, fy, 1, WUP, OUTLINE); if (!brk) { R(g, bx + 2, fy, 3, WUP, OUTLINE); R(g, bx + 2, fy + 1, 2, WUP - 1, dc[1]); } else { R(g, bx + 2, fy + 8, 2, 4, dc[1]); R(g, bx + 11, fy + 10, 3, 2, dc[2]); R(g, bx + 5, fy + 11, 3, 1, dc[1]); } }
    } else if (kind === WK.FENCE || kind === WK.FENCE_W || kind === WK.GATE || kind === WK.GATE_O) {
      const n = isFence(tx, ty - 1), s = isFence(tx, ty + 1), w = isFence(tx - 1, ty), e = isFence(tx + 1, ty), horiz = w || e || (!n && !s);
      if (kind === WK.GATE) { R(g, bx, by + 5, T, 23, OUTLINE); R(g, bx, by + 6, T, 21, RP.steel.c[2]); R(g, bx, by + 6, T, 1, RP.steel.c[4]); for (let q = 0; q < 4; q++) R(g, bx + q * 4, by + 6, 1, 21, RP.steel.c[1]); R(g, bx, by + 15, T, 4, K.yellow); for (let q = -1; q < 4; q++) for (let z = 0; z < 4; z++) R(g, bx + q * 5 + z + 1, by + 15 + z, 2, 1, K.black); R(g, bx, by + 26, T, 1, RP.steel.c[0]); }
      else if (kind === WK.GATE_O) { if (!isFence(tx - 1, ty) || W.wal[k - 1] !== WK.GATE_O) { R(g, bx, by + 5, 4, 23, OUTLINE); R(g, bx + 1, by + 6, 2, 21, RP.steel.c[3]); } else { R(g, bx + 12, by + 5, 4, 23, OUTLINE); R(g, bx + 13, by + 6, 2, 21, RP.steel.c[3]); } }
      else if (kind === WK.FENCE) {
        // chain link: bright rails and posts with a dark outline so it reads against any ground
        const st = RP.steel.c;
        if (horiz) { R(g, bx, by + 9, T, 1, OUTLINE); R(g, bx, by + 27, T, 1, OUTLINE); for (let y = 12; y < 26; y++) for (let x = 0; x < T; x++) if (((x + y) & 3) === 0 || ((x - y) & 3) === 0) R(g, bx + x, by + y, 1, 1, st[4]); R(g, bx, by + 10, T, 2, st[5]); R(g, bx, by + 25, T, 2, st[3]); R(g, bx + 6, by + 7, 4, 21, OUTLINE); R(g, bx + 7, by + 8, 2, 19, st[5]); R(g, bx + 8, by + 8, 1, 19, st[3]); }
        if (n || s) { const y0 = n ? 0 : 8, h = (s ? BAND : 27) - y0; R(g, bx + 5, by + y0, 6, h, OUTLINE); R(g, bx + 6, by + y0, 4, h, st[3]); R(g, bx + 6, by + y0, 1, h, st[5]); for (let y = y0 + 1; y < y0 + h; y += 3) R(g, bx + 7, by + y, 3, 1, st[1]); if (!n) R(g, bx + 5, by + 7, 6, 1, OUTLINE); }
      } else {
        // plank fence: tall pale boards with pointed tops, dark gaps and a dark outline
        const wd = FENCEW;
        if (horiz) { R(g, bx, by + 9, T, 19, OUTLINE); for (let q = 0; q < 4; q++) { const x = bx + q * 4; R(g, x, by + 10, 3, 17, wd[4]); R(g, x, by + 10, 1, 17, wd[5]); R(g, x + 2, by + 11, 1, 16, wd[3]); R(g, x, by + 8, 3, 1, OUTLINE); R(g, x + 1, by + 8, 1, 1, wd[5]); R(g, x, by + 9, 3, 1, wd[5]); } R(g, bx, by + 14, T, 2, wd[2]); R(g, bx, by + 22, T, 2, wd[2]); R(g, bx, by + 14, T, 1, wd[3]); R(g, bx, by + 22, T, 1, wd[3]); }
        if (n || s) { const y0 = n ? 0 : 9, h = (s ? BAND : 28) - y0; R(g, bx + 4, by + y0, 8, h, OUTLINE); R(g, bx + 5, by + y0, 6, h, wd[4]); R(g, bx + 5, by + y0, 2, h, wd[5]); R(g, bx + 10, by + y0, 1, h, wd[3]); for (let y = y0 + (n ? 3 : 4); y < y0 + h; y += 5) R(g, bx + 5, by + y, 6, 1, wd[1]); if (!n) { R(g, bx + 4, by + 8, 8, 1, OUTLINE); } }
      }
    }
  }
  return { c, rows };
}
// ---- roofs
const ROOFP = { corr: [RP.metal, 0], corrR: [RP.rust, 1], shingleR: [ramp('3a1d18 4c261f 5e3027 6f3a2f'), 2], shingleG: [ramp('2a322c 364038 424d44 4f5b50'), 2], shingleB: [ramp('252c36 303945 3b4654 475465'), 2], flat: [ramp('2c2c2e 363638 414143 4d4d4e 5c5c5a'), 3], bunker: [ramp('3c3c3b 474745 525250 5e5e5a 6a6a65'), 3] };
function buildRoof(b) {
  const w = b.w * T, h = b.h * T, c = cv(w, h), g = c.g, im = g.createImageData(w, h), d = new Uint32Array(im.data.buffer), [rp, style] = ROOFP[b.roof] || ROOFP.flat, OL = u32(OUTLINE), sd = b.seed, horiz = b.w >= b.h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let col; const a = nA(x + sd * 7, y + sd * 13), n2 = nB(x * 2 + sd, y * 2 + sd * 3);
    if (x === 0 || y === 0 || x === w - 1 || y === h - 1) col = OL;
    else if (style === 3) { const edge = min(x, y, w - 1 - x, h - 1 - y); let i = edge < 3 ? 4 : edge < 4 ? 0 : 1 + (a > 140 ? 1 : 0) - (a < 60 ? 1 : 0); if (edge >= 4 && (hash2(x, y + sd) & 7) === 0) i++; if (edge >= 4 && n2 > 200 && a > 150) i = 0; col = rp[clamp(i, 0, 4)]; }
    else {
      const u = horiz ? y : x, v = horiz ? x : y, half = (horiz ? h : w) >> 1, ridge = abs(u - half) < 1, lit = u < half;
      let i;
      if (style === 2) { const row = u >> 2, off = (row & 1) * 3; i = (u & 3) === 3 ? 0 : ((v + off) % 6 === 0 ? 0 : 1 + (hash2(((v + off) / 6) | 0, row + sd) % 3 === 0 ? 1 : 0)); i += lit ? 1 : 0; if (a > 205) i -= 1; }
      else if (style === 0) { i = [3, 2, 1, 2][v & 3] + (lit ? 1 : 0); if ((u % 32) === 0) i = 0; if (nA(v * 3 + sd, u + sd * 5) > 200) { col = RP.rust[clamp(n2 * 4 >> 8, 0, 4)]; } if (a > 170) i -= 1; }
      else { i = [3, 2, 1, 2][v & 3] + (lit ? 1 : 0) - (a > 150 ? 1 : 0); if ((u % 32) === 0) i = 0; if (nA(v * 3 + sd, u + sd * 5) > 190) col = RP.metal[clamp(n2 * 5 >> 8, 1, 4)]; }
      if (ridge) i = rp.n - 1; if (col === undefined) col = rp[clamp(i, 0, rp.n - 1)];
      const e2 = min(x, y, w - 1 - x, h - 1 - y); if (e2 === 1) col = rp[min(rp.n - 1, 3)]; if (y >= h - 3 && y < h - 1) col = rp[0];
    }
    d[y * w + x] = col;
  }
  g.putImageData(im, 0, 0);
  const r = RNG(sd);
  if (style === 3) {
    const n = max(1, (b.w * b.h / 90) | 0);
    for (let k = 0; k < n; k++) { const x = r.int(8, max(9, w - 30)), y = r.int(8, max(9, h - 26)), t = r.int(0, 3); if (t === 0) { box(g, x, y, 18, 10, 6, K.dsteel); R(g, x + 2, y + 2, 14, 6, K.iron); for (let q = 0; q < 4; q++) R(g, x + 3 + q * 3, y + 3, 1, 4, K.steel); } else if (t === 1) { box(g, x, y, 8, 6, 4, K.steel); R(g, x + 2, y + 1, 4, 3, K.iron); } else if (t === 2) { R(g, x, y, 14, 12, OUTLINE); R(g, x + 1, y + 1, 12, 10, K.glass); R(g, x + 2, y + 2, 4, 1, K.glint); R(g, x + 7, y + 1, 1, 10, OUTLINE); } else { blob(g, x + 8, y + 5, 8, 4, hex('1c1c20'), k + sd, .7); } }
    if (b.type === 'bunker') { box(g, w / 2 - 10, h / 2 - 8, 20, 12, 3, K.dsteel); R(g, w / 2 - 6, h / 2 - 5, 12, 6, K.iron); R(g, w / 2 - 1, h / 2 - 3, 2, 2, K.yellow); for (let q = 0; q < 6; q++) box(g, 8 + q * 12, 6, 11, 5, 3, hex('786a4c')); R(g, w - 30, 10, 2, 22, K.steel); R(g, w - 36, 12, 14, 1, K.steel); }
  } else if (b.type === 'house' || b.type === 'cabin') { const x = r.int(10, max(11, w - 22)), y = r.int(6, max(7, (h >> 1) - 14)); box(g, x, y, 9, 6, 6, hex('5a3a32')); R(g, x + 2, y + 1, 5, 3, K.black); }
  else if (r.chance(.6)) { const x = r.int(8, max(9, w - 30)), y = r.int(8, max(9, h - 26)); R(g, x, y, 16, 12, OUTLINE); R(g, x + 1, y + 1, 14, 10, hex('0f0d10')); R(g, x + 2, y + 2, 5, 2, RP.wood.c[2]); R(g, x + 9, y + 7, 5, 2, RP.wood.c[1]); }
  for (const dr of b.doors) if (dr.ext) { const px = (dr.x - b.x) * T, py = (dr.y - b.y) * T, ac = dr.lock ? TIERC[dr.lock] : (b.type === 'house' || b.type === 'cabin' || b.type === 'shack') ? hex('6a5a40') : hex('8a3a30'); if (dr.side === 2) { R(g, px - 1, h - 6, 18, 6, OUTLINE); R(g, px, h - 5, 16, 4, ac); for (let q = 0; q < 4; q++) R(g, px + q * 4, h - 5, 2, 4, shade(ac, 1.3)); } else if (dr.side === 0) { R(g, px - 1, 0, 18, 5, OUTLINE); R(g, px, 1, 16, 3, ac); } else { const ex = dr.side === 3 ? 0 : w - 5; R(g, ex, py - 1, 5, 18, OUTLINE); R(g, ex + 1, py, 3, 16, ac); } }
  return c;
}
function getRoof(b) {
  let e = RN.rc.get(b.id); if (e) { e.t = RN.tick; return e.c; }
  const c = buildRoof(b); RN.rc.set(b.id, { c, t: RN.tick, px: c.width * c.height }); RN.rcPx += c.width * c.height;
  if (RN.rcPx > 5e6) for (const [id, q] of RN.rc) { if (q.t < RN.tick - 240 && id !== b.id) { RN.rcPx -= q.px; RN.rc.delete(id); if (RN.rcPx < 3.5e6) break; } }
  return c;
}
function getGround(cx, cy) {
  const k = cy * CW + cx; let e = RN.gc.get(k); if (e) { e.t = RN.tick; return e.c; }
  e = { c: buildGround(cx, cy), t: RN.tick }; RN.gc.set(k, e); RN.built++;
  if (RN.gc.size > 72) { let old = null, ot = Infinity; for (const [kk, q] of RN.gc) if (q.t < ot) { ot = q.t; old = kk; } RN.gc.delete(old); }
  return e.c;
}
function getWalls(cx, cy) {
  const k = cy * CW + cx; let e = RN.wc.get(k); if (e) { e.t = RN.tick; return e; }
  e = buildWalls(cx, cy); e.t = RN.tick; RN.wc.set(k, e);
  if (RN.wc.size > 90) { let old = null, ot = Infinity; for (const [kk, q] of RN.wc) if (q.t < ot) { ot = q.t; old = kk; } RN.wc.delete(old); }
  return e;
}
// call when a tile's wall kind changes (doors, windows, shelter upgrades)
function dirtyTile(tx, ty) { for (const [ax, ay] of [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]]) { const x = tx + ax, y = ty + ay; if (!inMap(x, y)) continue; const k = floor(y / CT) * CW + floor(x / CT); RN.wc.delete(k); } }
function dirtyGround(tx, ty) { RN.gc.delete(floor(ty / CT) * CW + floor(tx / CT)); }
function stain(name, x, y, v) {
  const cx = floor(x / CP), cy = floor(y / CP), k = cy * CW + cx; if (cx < 0 || cy < 0 || cx >= CW || cy >= CH) return;
  let l = RN.dyn.get(k); if (!l) RN.dyn.set(k, l = []); const q = { n: name, x: x | 0, y: y | 0, v: v | 0 }; l.push(q); if (l.length > 48) l.shift();
  const s = DECAL[name][q.v % DECAL[name].length];
  for (let j = 0; j <= 1; j++) for (let i = 0; i <= 1; i++) { const e = RN.gc.get((cy + j) * CW + cx + i); if (e) e.c.g.drawImage(s, q.x - (cx + i) * CP, q.y - (cy + j) * CP); }
}
// build one not-yet-cached chunk (or roof) just outside the view per call, so walking never has to build several in one frame
let PREF = 0;
function prefetch() {
  if (RN.tick & 1) return;
  const ix = RN.ox, iy = RN.oy, vw = RN.vw, vh = RN.vh;
  const cx0 = max(0, floor((ix - 150) / CP)), cy0 = max(0, floor((iy - 150) / CP)), cx1 = min(CW - 1, floor((ix + vw + 150) / CP)), cy1 = min(CH - 1, floor((iy + vh + 190) / CP)), w = cx1 - cx0 + 1, h = cy1 - cy0 + 1, n = w * h;
  for (let k = 0; k < n; k++) { const q = (PREF + k) % n, cx = cx0 + q % w, cy = cy0 + floor(q / w), key = cy * CW + cx; if (!RN.gc.has(key)) { getGround(cx, cy); PREF = q + 1; return; } if (!RN.wc.has(key)) { getWalls(cx, cy); PREF = q + 1; return; } }
  const tx0 = max(0, floor((ix - 150) / T)), ty0 = max(0, floor((iy - 150) / T)), tx1 = min(MW - 1, floor((ix + vw + 150) / T)), ty1 = min(MH - 1, floor((iy + vh + 190) / T));
  for (let ty = ty0; ty <= ty1; ty += 3) for (let tx = tx0; tx <= tx1; tx += 3) { const id = W.bld[ty * MW + tx]; if (id && !RN.rc.has(id)) { getRoof(W.buildings[id]); return; } }
}
// ---- light
const LIGHTS = new Map();
function lightSprite(r, c) { const k = r + '|' + c; let s = LIGHTS.get(k); if (!s) { s = cv(r * 2, r * 2); const gr = s.g.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(.35, `rgba(${c},.62)`); gr.addColorStop(.7, `rgba(${c},.2)`); gr.addColorStop(1, `rgba(${c},0)`); s.g.fillStyle = gr; s.g.fillRect(0, 0, r * 2, r * 2); LIGHTS.set(k, s); } return s; }
let CONE = null;
function coneSprite() { if (CONE) return CONE; const L = 190, c = cv(L, 150), g = c.g; const gr = g.createRadialGradient(0, 75, 4, 0, 75, L); gr.addColorStop(0, 'rgba(255,240,205,1)'); gr.addColorStop(.5, 'rgba(255,236,196,.6)'); gr.addColorStop(1, 'rgba(255,236,196,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 75); g.arc(0, 75, L, -.42, .42); g.closePath(); g.fill(); return CONE = c; }
// ---- frame
function setView(pw, ph, zoom) {
  const base = max(2, round(min(pw, ph) / 250)); RN.ps = clamp(round(base * (zoom || 1)), 1, 12);
  RN.vw = ceil(pw / RN.ps) + 2; RN.vh = ceil(ph / RN.ps) + 2;
  if (!RN.V || RN.V.width !== RN.vw || RN.V.height !== RN.vh) { RN.V = cv(RN.vw, RN.vh); RN.L = cv(RN.vw, RN.vh); RN.L.g.imageSmoothingEnabled = true; }
}
function pushItem(y, k, o, a, b) { const it = RN.items[RN.n] || (RN.items[RN.n] = { y: 0, k: 0, o: null, a: 0, b: 0 }); it.y = y; it.k = k; it.o = o; it.a = a; it.b = b; RN.n++; }
function renderWorld(camX, camY, opt) {
  const V = RN.V, g = V.g, vw = RN.vw, vh = RN.vh; RN.tick++;
  camX = clamp(camX, 0, MW * T - vw + 2); camY = clamp(camY, 0, MH * T - vh + 2);
  const ix = floor(camX), iy = floor(camY); RN.camX = camX; RN.camY = camY; RN.ox = ix; RN.oy = iy;
  const cx0 = max(0, floor(ix / CP)), cy0 = max(0, floor(iy / CP)), cx1 = min(CW - 1, floor((ix + vw) / CP)), cy1 = min(CH - 1, floor((iy + vh) / CP));
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) g.drawImage(getGround(cx, cy), cx * CP - ix, cy * CP - iy);
  RN.n = 0;
  const my0 = max(0, floor((iy - 8) / CP)), my1 = min(CH - 1, floor((iy + vh + 90) / CP)), mx0 = max(0, floor((ix - 110) / CP)), mx1 = min(CW - 1, floor((ix + vw + 60) / CP));
  const seenB = RN.seenB || (RN.seenB = new Set()); seenB.clear();
  for (let cy = my0; cy <= my1; cy++) for (let cx = mx0; cx <= mx1; cx++) {
    const ci = cy * CW + cx, e = getWalls(cx, cy);
    if (e.c) for (let j = 0; j < CT; j++) if (e.rows >> j & 1) { const y = (cy * CT + j + 1) * T; if (y - BAND < iy + vh && y > iy) pushItem(y, 1, e, cx * CP - ix, j); }
    const list = W.cobjs[ci];
    for (let q = 0; q < list.length; q++) { const o = list[q], d = o.d; if (d.flat || o.off) continue; const top = o.y - d.h * T - d.up; if (o.x > ix + vw || o.x + d.sw < ix || top > iy + vh || o.y < iy) continue; const bid = o.b; if (bid && bid !== RN.inB && W.buildings[bid].alpha > .98) continue; pushItem(o.y - (d.thin ? 6 : 0), 2, o, 0, 0); }
  }
  // roofs of buildings that touch the view
  const tx0 = max(0, floor(ix / T) - 1), ty0 = max(0, floor(iy / T) - 1), tx1 = min(MW - 1, floor((ix + vw) / T) + 1), ty1 = min(MH - 1, floor((iy + vh + WUP) / T) + 1);
  if (!opt || opt.roofs !== false) for (let ty = ty0; ty <= ty1; ty += 2) for (let tx = tx0; tx <= tx1; tx += 2) { const id = W.bld[ty * MW + tx]; if (id && !seenB.has(id)) { seenB.add(id); const b = W.buildings[id]; if (b.alpha > .02) pushItem((b.y + b.h) * T + .5, 3, b, 0, 0); } }
  if (opt && opt.entities) opt.entities(ix, iy, vw, vh);
  const arr = RN.items, n = RN.n; for (let i = n; i < arr.length; i++) arr[i].y = Infinity; arr.sort((p, q) => p.y - q.y);
  for (let i = 0; i < n; i++) {
    const it = arr[i];
    if (it.k === 1) g.drawImage(it.o.c, 0, it.b * BAND, CP, BAND, it.a, it.y - BAND - iy, CP, BAND);
    else if (it.k === 2) { const o = it.o, d = o.d, s = d.get(o.v); g.drawImage(s, o.x - ix - 1, o.y - (d.h * T + d.up) - iy - 1); if (d.fire) drawFire(g, o.x - ix + 8, o.y - iy - (d.up ? d.up + 12 : 8), o.id); }
    else if (it.k === 3) { const b = it.o; if (b.alpha < 1) g.globalAlpha = b.alpha; g.drawImage(getRoof(b), b.x * T - ix, b.y * T - WUP - iy); g.globalAlpha = 1; }
    else if (it.k === 4) it.o.draw(g, ix, iy, it.a, it.b);
  }
  if (opt && opt.overlay) opt.overlay(g, ix, iy);
  // light: multiply a low-res light map over the scene
  if (RN.dark > .03 && (!opt || opt.light !== false)) {
    const L = RN.L, lg = L.g, a = RN.amb; lg.globalCompositeOperation = 'source-over'; lg.fillStyle = `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})`; lg.fillRect(0, 0, vw, vh); lg.globalCompositeOperation = 'lighter';
    const k = RN.dark;
    for (const l of W.lights) { if (l.o && l.o.off) continue; const x = l.x - ix, y = l.y - iy; if (x < -l.r || y < -l.r || x > vw + l.r || y > vh + l.r) continue; let al = l.a * k; if (l.fire) al *= .82 + .18 * sin(RN.tick * .31 + l.x); lg.globalAlpha = al; lg.drawImage(lightSprite(l.r, l.c), x - l.r, y - l.r); }
    if (opt && opt.lights) opt.lights(lg, ix, iy, k);
    lg.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(L, 0, 0); g.globalCompositeOperation = 'source-over';
  }
  if (opt && opt.top) opt.top(g, ix, iy);
}
function drawFire(g, x, y, seed) {
  const t = RN.tick * .5 + seed * 7;
  for (let i = 0; i < 5; i++) { const p = (t * .13 + i * .2) % 1, fx = x + sin(t * .2 + i * 2.1) * 2.5 * (1 - p), fy = y + 8 - p * 11, s = p < .3 ? 3 : p < .65 ? 2 : 1; g.fillStyle = p < .3 ? '#f6c84a' : p < .6 ? '#e8862c' : '#b8431f'; g.fillRect(fx - s / 2 | 0, fy | 0, s, s); }
}
// blit the low-res view to the screen with sub-pixel camera motion
function present(ctx, pw, ph) { const fx = RN.camX - RN.ox, fy = RN.camY - RN.oy, ps = RN.ps; ctx.imageSmoothingEnabled = false; ctx.drawImage(RN.V, round(-fx * ps), round(-fy * ps), RN.vw * ps, RN.vh * ps); }
// characters
function drawChar(g, sheet, x, y, face, frame, o) {
  // face: 0 down, 1 right, 2 up, 3 left
  const row = face === 3 ? 1 : face, sx = (frame & 3) * FW, sy = row * FH, src = o && o.flash ? sheet.white : sheet, dx = (x | 0) - FOOTX, dy = (y | 0) - FOOTY;
  if (face === 3) { g.save(); g.translate((x | 0) + FOOTX, dy); g.scale(-1, 1); g.drawImage(src, sx, sy, FW, FH, 0, 0, FW, FH); g.restore(); } else g.drawImage(src, sx, sy, FW, FH, dx, dy, FW, FH);
}
function drawWeapon(g, name, x, y, ang, o) {
  const s = WSPR[name]; if (!s) return; const left = cos(ang) < 0;
  g.save(); g.translate(x | 0, y | 0); g.rotate(ang); g.drawImage(left ? s.flip : s, -s.gx, left ? -(s.height - s.gy) : -s.gy);
  if (o && o.sil) g.drawImage(WSPR.sil, s.len - 1, left ? -(s.height - s.gy) + s.height - s.gy - 2 : -s.gy + 1 - 1);
  g.fillStyle = css(K.skin); g.fillRect(-1, -1, 2, 2); if (s.len > 14) g.fillRect((s.len * .45) | 0, 0, 2, 2);
  g.restore();
}
const faceOf = ang => { const c = cos(ang), s = sin(ang); return abs(c) > abs(s) * 1.1 ? (c > 0 ? 1 : 3) : (s > 0 ? 0 : 2); };
