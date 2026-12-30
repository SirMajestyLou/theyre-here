// ===================================================================== palette, noise, ground and wall painters
// A ramp is a short run of hand-picked tones, dark to light. Painters step through ramps instead of blending,
// which keeps everything in clean pixel-art bands.
function ramp(s) { const c = s.split(' ').map(hex), r = new Uint32Array(c.length); c.forEach((v, i) => r[i] = u32(v)); r.c = c; r.n = c.length; return r; }
const RP = {
  dirt: ramp('3a2e25 46372b 524132 5e4b39 6a5540 77604a'),
  grass: ramp('33321f 3e3c25 4a472b 565231 635d38'),
  straw: ramp('7d6824 9a8029 b89a33 d1b344'),
  forest: ramp('25271a 2e2f1d 383822 434227'),
  leaf: ramp('6e3f1a 8d5720 ab7228 c48f35'),
  asph: ramp('222225 2a2a2d 323235 3b3b3d 454546'),
  line: ramp('7d6a30 9a843b b39b48'),
  wline: ramp('77766d 8f8e84 a5a498'),
  walk: ramp('4a4844 56544f 62605a 6f6c65 7c7971'),
  conc: ramp('3c3c3b 474745 525250 5e5e5a 6a6a65'),
  wood: ramp('37291f 443327 513e2f 5f4a38 6d5642 7b6350'),
  dwood: ramp('2a1e18 33251d 3d2d23 48362a'),
  tile: ramp('596059 687068 778077 868f85'),
  hosp: ramp('5b6a64 6a7a73 7a8a82 8a9a91'),
  linoA: ramp('3d3f3c 4a4c48'), linoB: ramp('7c7a6c 8a8878'),
  carpR: ramp('421f1d 502523 5e2c29 6b332f'), carpB: ramp('27313c 2f3b48 384654 415161'), carpG: ramp('2b3526 344030 3e4b39 485743'),
  water: ramp('14222a 192b33 1f353d 284349 3a5a5c'),
  gravel: ramp('46413a 544e45 635c51 726a5e 81786a'),
  field: ramp('33271c 403123 4d3c2a 5a4732'),
  metal: ramp('2b3540 384552 485867 5a6c7c 6f8291 879aa6'),
  rust: ramp('43200f 5d2e14 7a3f19 96531f b06c2a'),
  steel: ramp('2a2f34 383f45 485057 596269 6c767d 838d93'),
  brick: ramp('4a2a24 5d342b 703f33 834b3c'), mortar: ramp('3a2a26 4d3b35'),
  siding: ramp('5c5749 6e6858 807a67 938c76 a59d85'),
  plaster: ramp('6a6253 7c7362 8e8571 a09680'),
  barn: ramp('3f1915 53211b 672a22 7b342a'),
  log: ramp('2e2018 3d2b1f 4e3827 5f4530'),
  blood: ramp('2e0909 470d0d 631211 82191b a32420'),
  black: ramp('121013 1b181c 252227')
};
const OUTLINE = hex('141116');

// ---- tileable value noise
const NS = 1024, NM = NS - 1;
function makeNoise(seed, octs) {
  const r = RNG(seed), acc = new Float32Array(NS * NS); let tot = 0;
  for (const [cell, amp] of octs) {
    const n = NS / cell, g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = r(); tot += amp;
    const w = new Float32Array(cell); for (let i = 0; i < cell; i++) { const t = i / cell; w[i] = t * t * (3 - 2 * t); }
    for (let y = 0; y < NS; y++) {
      const gy = (y / cell) | 0, wy = w[y % cell], a = gy * n, b = ((gy + 1) % n) * n;
      for (let gx = 0; gx < n; gx++) {
        const x1 = (gx + 1) % n, l = g[a + gx] + (g[b + gx] - g[a + gx]) * wy, q = g[a + x1] + (g[b + x1] - g[a + x1]) * wy, o = y * NS + gx * cell;
        for (let i = 0; i < cell; i++) acc[o + i] += (l + (q - l) * w[i]) * amp;
      }
    }
  }
  const out = new Uint8Array(NS * NS); for (let i = 0; i < acc.length; i++) out[i] = clamp((acc[i] / tot - .5) * 1.75 + .5, 0, .999) * 256;
  return out;
}
const noiseA = makeNoise(9001, [[64, 1], [16, .6], [4, .3]]);   // broad blotches
const noiseB = makeNoise(4242, [[16, .7], [8, 1], [2, .55]]);   // fine grain
const nA = (x, y) => noiseA[(y & NM) << 10 | x & NM], nB = (x, y) => noiseB[(y & NM) << 10 | x & NM];

// ---- ground types
const G = { GRASS: 0, DIRT: 1, ROAD: 2, ROADH: 3, ROADV: 4, CROSSH: 5, CROSSV: 6, WALK: 7, WOOD: 8, TILE: 9, LINO: 10, CONC: 11, CARPR: 12, CARPB: 13, CARPG: 14, WATER: 15, GRAVEL: 16, FIELD: 17, FOREST: 18, METAL: 19, PARK: 20, PLANK: 21, HOSP: 22, DWOOD: 23, PAD: 24, CROP: 25 };
const SOFT = new Uint8Array(32); // 2 natural, 1 paved outdoors, 0 indoors (hard edges)
for (const k of [G.GRASS, G.DIRT, G.GRAVEL, G.FIELD, G.FOREST, G.WATER, G.CROP]) SOFT[k] = 2;
for (const k of [G.ROAD, G.ROADH, G.ROADV, G.CROSSH, G.CROSSV, G.WALK, G.PARK]) SOFT[k] = 1;
const INDOOR = new Uint8Array(32); for (const k of [G.WOOD, G.TILE, G.LINO, G.CONC, G.CARPR, G.CARPB, G.CARPG, G.METAL, G.HOSP, G.DWOOD]) INDOOR[k] = 1;
const STEP = { [G.GRASS]: 'grass', [G.FOREST]: 'grass', [G.FIELD]: 'dirt', [G.CROP]: 'grass', [G.DIRT]: 'dirt', [G.GRAVEL]: 'gravel', [G.WATER]: 'water', [G.WOOD]: 'wood', [G.DWOOD]: 'wood', [G.PLANK]: 'wood', [G.METAL]: 'metal', [G.CARPR]: 'carpet', [G.CARPB]: 'carpet', [G.CARPG]: 'carpet' };

function groundColor(t, x, y) {
  const a = nA(x, y), b = nB(x, y), h = hash2(x, y);
  let v, r;
  switch (t) {
    case G.GRASS: {
      v = (a * 3 + b * 2) / 5; r = RP.grass; let i = v * 5 >> 8;
      const hh = h & 255; if (hh < 5) return RP.straw[hh & 1]; if (hh < 11) i = max(0, i - 1);
      if ((hash2(x, y >> 1) & 127) === 0 && a > 110) return RP.straw[1 + (h >> 9 & 1)];
      return r[i];
    }
    case G.FOREST: {
      v = (a + b) >> 1; const hh = h & 255; if (hh < 4) return RP.leaf[hh & 3]; if (hh < 9) return RP.forest[0];
      return RP.forest[v * 4 >> 8];
    }
    case G.DIRT: {
      v = (a * 3 + b * 2) / 5; let i = v * 6 >> 8; const hh = h & 255; if (hh < 4) i = min(5, i + 1); else if (hh < 9) i = max(0, i - 1);
      return RP.dirt[i];
    }
    case G.GRAVEL: { v = ((hash2(x >> 1, y >> 1) & 127) + b) >> 1; return RP.gravel[clamp(v * 5 >> 7, 0, 4)]; }
    case G.FIELD: { const f = y & 7; v = (a + b) / 2 + (f < 2 ? -70 : f < 5 ? 40 : 0); return RP.field[clamp(v * 4 >> 8, 0, 3)]; }
    case G.CROP: { const f = y & 7; if (f > 1 && f < 5 && (h & 3) && nB(x * 2, y) > 90) return (h >> 4 & 7) === 0 ? RP.straw[2] : RP.straw[(h >> 8 & 1)]; v = (a + b) / 2 + (f < 2 ? -70 : 10); return RP.field[clamp(v * 4 >> 8, 0, 3)]; }
    case G.WATER: {
      v = (nA(x + 300, y * 3) * 3 + nB(x, y * 4) * 2) / 5; if (v > 186 && (h & 3)) return RP.water[4]; return RP.water[clamp(v * 4 >> 8, 0, 3)];
    }
    case G.ROAD: case G.ROADH: case G.ROADV: case G.CROSSH: case G.CROSSV: case G.PARK: {
      v = (a * 2 + b * 2 + (h & 127)) / 5; let i = clamp(v * 5 >> 8, 0, 4);
      const c1 = nB(x + 511, y + 77), c2 = nA(x * 3 + 90, y * 3);
      if (c1 > 125 && c1 < 130 && c2 > 120) return RP.asph[0];            // hairline cracks
      const worn = nA(x + 517, y + 301) > 48 && (h & 31) !== 0 && b > 34;
      if (t === G.ROADH && (y & 15) >= 7 && (y & 15) <= 8 && (x % 40) < 22 && worn) return RP.line[(h >> 5) % 3];
      if (t === G.ROADV && (x & 15) >= 7 && (x & 15) <= 8 && (y % 40) < 22 && worn) return RP.line[(h >> 5) % 3];
      if (t === G.CROSSH && (x & 7) < 4 && (y & 15) > 1 && (y & 15) < 14 && worn) return RP.wline[(h >> 5) % 3];
      if (t === G.CROSSV && (y & 7) < 4 && (x & 15) > 1 && (x & 15) < 14 && worn) return RP.wline[(h >> 5) % 3];
      if (t === G.PARK && (x & 31) < 2 && worn) return RP.wline[(h >> 5) % 2];
      return RP.asph[i];
    }
    case G.WALK: case G.PAD: {
      const mx = x & 15, my = y & 15; if (mx === 0 || my === 0) return RP.walk[0];
      v = (a + b) / 2 + ((hash2(x >> 4, y >> 4) & 63) - 32); let i = clamp(v * 5 >> 8, 0, 4); if (mx === 1 || my === 1) i = min(4, i + 1);
      const c1 = nB(x + 91, y + 13); if (c1 > 126 && c1 < 130 && a > 140) return RP.walk[0];
      return RP.walk[i];
    }
    case G.WOOD: case G.DWOOD: case G.PLANK: {
      r = t === G.DWOOD ? RP.dwood : RP.wood; const bx = x >> 3, off = hash2(bx, 3) & 63, seg = ((y + off) / 40) | 0, j = (y + off) % 40, bh = hash2(bx, seg);
      if ((x & 7) === 0 || j === 0) return r[0];
      v = 60 + (bh & 63) + ((nB(x * 4, (y >> 2) + (bh & 255)) - 128) >> 1) + ((a - 128) >> 1);
      let i = clamp(v * r.n >> 8, 0, r.n - 1); if ((x & 7) === 1) i = min(r.n - 1, i + 1);
      if ((j === 3 || j === 37) && ((x & 7) === 2 || (x & 7) === 6)) return r[0];   // nail heads
      return r[i];
    }
    case G.TILE: case G.HOSP: {
      r = t === G.TILE ? RP.tile : RP.hosp; if ((x & 7) === 0 || (y & 7) === 0) return r[0];
      v = 120 + ((hash2(x >> 3, y >> 3) & 63) - 32) + ((a - 128) >> 1); let i = clamp(v * 4 >> 8, 1, 3); if (a > 200 && b > 120) i = 1;
      return r[i];
    }
    case G.LINO: { const k = ((x >> 3) + (y >> 3)) & 1, q = (a > 150 || (h & 15) === 0) ? 0 : 1; return k ? RP.linoA[q] : RP.linoB[q]; }
    case G.CONC: {
      if ((x & 63) === 0 || (y & 63) === 0) return RP.conc[0];
      v = (a * 3 + b * 2) / 5; let i = clamp(v * 5 >> 8, 0, 4); const c1 = nB(x + 300, y + 700); if (c1 > 126 && c1 < 129 && a > 150) return RP.conc[0];
      return RP.conc[i];
    }
    case G.CARPR: case G.CARPB: case G.CARPG: {
      r = t === G.CARPR ? RP.carpR : t === G.CARPB ? RP.carpB : RP.carpG; v = 100 + ((h & 63) - 32) + ((a - 128) >> 1);
      let i = clamp(v * 4 >> 8, 0, 3); if (((x + y) & 3) === 0) i = max(0, i - 1); return r[i];
    }
    case G.METAL: {
      if ((x & 31) === 0 || (y & 31) === 0) return RP.steel[0];
      if (nA(x + 600, y + 20) > 196) return RP.rust[clamp(b * 4 >> 8, 0, 3)];
      const mx = x & 7, my = y & 7; v = 90 + ((a - 128) >> 1) + ((b - 128) >> 2); let i = clamp(v * 5 >> 8, 1, 3); if ((mx === 1 && my === 2) || (mx === 2 && my === 1) || (mx === 5 && my === 5) || (mx === 6 && my === 6)) i++;
      return RP.steel[i];
    }
  }
  return RP.black[0];
}

// ---- wall materials
const MAT = { CORR: 1, BRICK: 2, SIDING: 3, CONC: 4, PLASTER: 5, BARN: 6, STEEL: 7, LOG: 8, RUSTY: 9 };
const CAPS = [null, ramp('222b36 2e3946 3d4a5a'), ramp('38231f 482e28 5a3a32'), ramp('48443a 575246 676154'), ramp('383837 454543 535350'), ramp('4a453b 585246 676053'), ramp('321613 401d19 50251f'), ramp('252a2f 32383e 41484f'), ramp('261a12 322318 402d1f'), ramp('301e15 3e271a 4d3221')];
// one pixel of a wall's front face. fx: world pixel x, j: 0 (under the cap) .. 11 (ground line), ty: tile row
function faceColor(m, fx, j, ty) {
  const a = nA(fx * 2 + 311, ty * 53 + j * 3), b = nB(fx + 100, ty * 29 + j), h = hash2(fx, ty * 16 + j);
  let i, r;
  switch (m) {
    case MAT.CORR: case MAT.RUSTY: {
      r = RP.metal; i = [3, 2, 1, 2][fx & 3] + (a > 160 ? 1 : 0); if (j === 0) i -= 2; else if (j === 1 || j === 11) i -= 1;
      if ((fx & 31) === 0) i = 0;
      const ru = nA(fx * 3 + 77, ty * 91 + (j >> 1)) + j * 5 + (m === MAT.RUSTY ? 60 : 0);
      if (ru > 205) return RP.rust[clamp(((b * 4) >> 8) + (j === 0 ? -1 : 0), 0, 4)];
      if (ru > 190) i -= 1;
      return r[clamp(i, 0, 5)];
    }
    case MAT.BRICK: {
      const row = j >> 2, bx = fx + ((row + ty) & 1 ? 4 : 0); if ((j & 3) === 3 || (bx & 7) === 0) return RP.mortar[j === 11 ? 0 : 1];
      i = 1 + (hash2(bx >> 3, row + ty * 7) % 3); if (j === 0) i--; if (a > 205) i = 0; return RP.brick[clamp(i, 0, 3)];
    }
    case MAT.SIDING: {
      const q = j & 3; i = q === 3 ? 0 : q === 0 ? 4 : 3; if (a > 178) i -= 1; if (a > 214) i -= 1; if (j === 0) i -= 1; if ((h & 63) === 0) i -= 1; if (j === 11) i = 0;
      return RP.siding[clamp(i, 0, 4)];
    }
    case MAT.CONC: {
      i = 2 + (a > 150 ? 1 : 0) + (b > 190 ? 1 : 0) - (a < 70 ? 1 : 0); if (j === 0) i -= 2; if (j === 11) i -= 1; if ((fx & 31) === 0) i -= 1;
      const st = nA(fx * 4 + 40, ty * 17 + (j >> 2)); if (st > 200 && j > 1) i -= 1; const c1 = nB(fx * 2 + 5, ty * 77 + j * 2); if (c1 > 126 && c1 < 129 && a > 110) i = 0;
      return RP.conc[clamp(i, 0, 4)];
    }
    case MAT.PLASTER: {
      if (j >= 10) return RP.dwood[j === 10 ? 2 : 0];
      i = 2 + (a > 140 ? 1 : 0) - (a < 60 ? 1 : 0); if (j === 0) i -= 2; else if (j === 1) i -= 1; if (nA(fx * 3 + 900, ty * 31 + j * 2) > 208) i -= 1;
      return RP.plaster[clamp(i, 0, 3)];
    }
    case MAT.BARN: { const q = fx & 3; i = q === 0 ? 0 : q === 1 ? 3 : 2; if (a > 180) i -= 1; if (j === 0) i -= 1; if (j === 11) i = 0; return RP.barn[clamp(i, 0, 3)]; }
    case MAT.STEEL: {
      const q = fx & 15; i = 3 + (a > 170 ? 1 : 0); if (q === 0) i = 0; else if (q === 1) i = 5; if (j === 0) i -= 2; if (j === 11) i -= 2; if ((j === 2 || j === 9) && (q === 4 || q === 12)) i = 5;
      return RP.steel[clamp(i, 0, 5)];
    }
    case MAT.LOG: { const q = j & 3; i = q === 0 ? 3 : q === 3 ? 0 : 2; if (b > 190) i -= 1; if ((fx & 31) === 0) i = 0; return RP.log[clamp(i, 0, 3)]; }
  }
  return RP.black[1];
}

// ---- small painter kit for object sprites
function R(g, x, y, w, h, c) { g.fillStyle = css(c); g.fillRect(x | 0, y | 0, w | 0, h | 0); }
// a box seen from above and in front: lit top, darker front
function box(g, x, y, w, d, h, c, top) {
  top = top || shade(c, 1.18); const fr = shade(c, .74);
  R(g, x, y, w, d, top); R(g, x, y + d, w, h, fr);
  R(g, x, y, w, 1, shade(top, 1.22)); R(g, x, y, 1, d, shade(top, 1.1)); R(g, x + w - 1, y + 1, 1, d - 1, shade(top, .82));
  R(g, x, y + d, w, 1, shade(c, .98)); R(g, x + w - 1, y + d, 1, h, shade(c, .55)); if (h > 1) R(g, x, y + d + h - 1, w, 1, shade(c, .48));
}
function blob(g, cx, cy, rx, ry, c, seed = 1, rough = .5) {
  g.fillStyle = css(c);
  for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const q = hypot(i / rx, j / ry) + (nB(i * 5 + seed * 97, j * 5 + seed * 31) / 255 - .5) * rough; if (q < .95) g.fillRect(cx + i, cy + j, 1, 1); }
}
// grit + dark outline; the pass that turns flat shapes into finished sprites
function finish(c, o = {}) {
  const g = c.g, w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, src = new Uint8ClampedArray(d), grit = o.grit === undefined ? .1 : o.grit, seed = o.seed || 1;
  const A = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 127;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (src[i + 3] > 127) {
      d[i + 3] = 255;
      if (grit) { const n = 1 + (((hash2(x + seed * 131, y + seed * 17) & 255) / 255 - .5) * .7 + (nB(x * 3 + seed * 53, y * 3 + seed * 11) / 255 - .5) * 1.5) * grit; d[i] *= n; d[i + 1] *= n; d[i + 2] *= n; }
    } else {
      d[i + 3] = 0;
      if (o.outline !== false && (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1))) { d[i] = OUTLINE[0]; d[i + 1] = OUTLINE[1]; d[i + 2] = OUTLINE[2]; d[i + 3] = 235; }
    }
  }
  g.putImageData(im, 0, 0); return c;
}
// art written as rows of characters; each character is a palette key
function grid(g, x, y, rows, pal) { for (let j = 0; j < rows.length; j++) { const row = rows[j]; for (let i = 0; i < row.length; i++) { const c = pal[row[i]]; if (c) { g.fillStyle = css(c); g.fillRect(x + i, y + j, 1, 1); } } } }
function flipH(c) { const o = cv(c.width, c.height); o.g.translate(c.width, 0); o.g.scale(-1, 1); o.g.drawImage(c, 0, 0); return o; }
function tinted(c, color, a = 1) { const o = cv(c.width, c.height); o.g.drawImage(c, 0, 0); o.g.globalCompositeOperation = 'source-atop'; o.g.globalAlpha = a; o.g.fillStyle = color; o.g.fillRect(0, 0, c.width, c.height); return o; }
