// Draws the game's icon and cover art in code and writes the PNGs into art/.  usage: node tools/art.mjs
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const pg = await b.newPage();
await pg.goto('file://' + root + '/index.html?test');
await pg.waitForFunction(() => window.__TH, null, { timeout: 60000 });
const out = await pg.evaluate(async () => {
  await document.fonts.load('600 40px Pix'); await document.fonts.ready;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const hash = (x, y) => { let h = (Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1)) | 0; h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
  const up = (c, w, h) => { const [o, g] = mk(w, h); g.drawImage(c, 0, 0, w, h); return o; };
  const C = { bg: '#0d0a0f', bg2: '#1a0f14', m0: '#5c1a16', m1: '#7d241b', m2: '#9c3222', m3: '#b8452c', sk0: '#4d5c50', sk1: '#6f8170', sk2: '#8fa08a', sk3: '#aebba3', eye: '#f4e9a4', eyeg: '#c9b45a', dk: '#141116', hair: '#221a1c', bl: '#7a1712', w0: '#5a4632', w1: '#7d6548', w2: '#9c835f', w3: '#b59c75', w4: '#cdb891', sh: '#2a2832', sh2: '#3a3844' };
  // moon: disc with shaded rim and craters
  function moon(g, cx, cy, r) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x + .5, y + .5); if (d > r) continue; const l = (-x - y) / r * .5 + (1 - d / r) * .6 + (hash(x + 99, y + 7) - .5) * .25; R(g, cx + x, cy + y, 1, 1, l > .62 ? C.m3 : l > .3 ? C.m2 : l > -.05 ? C.m1 : C.m0); }
    for (const [x, y, s] of [[-.35, -.3, .16], [.3, .1, .22], [-.1, .45, .13], [.45, -.45, .1], [-.55, .2, .1]]) { const rr = Math.max(1, r * s | 0); for (let yy = -rr; yy <= rr; yy++) for (let xx = -rr; xx <= rr; xx++) if (xx * xx + yy * yy <= rr * rr && Math.hypot(x * r + xx, y * r + yy) < r - 1) R(g, cx + x * r + xx, cy + y * r + yy, 1, 1, yy < 0 ? C.m0 : C.m1); }
  }
  // zombie head and shoulders facing the viewer; u = size unit (head is 14u wide)
  function zombie(g, cx, top, u) {
    const P = (x, y, w, h, c) => R(g, cx + x * u, top + y * u, w * u, h * u, c);
    P(-11, 15, 22, 12, C.dk); P(-10, 16, 20, 11, C.sh); P(-10, 16, 20, 1, C.sh2); P(-3, 14, 6, 3, C.sk0);           // shoulders, neck
    P(-8, 0, 16, 16, C.dk); P(-7, 1, 14, 14, C.sk1); P(-7, 1, 14, 2, C.sk2); P(-6, 1, 5, 6, C.sk2); P(-5, 2, 3, 2, C.sk3); // head
    P(4, 3, 3, 12, C.sk0); P(-7, 12, 14, 3, C.sk0); P(-6, 15, 12, 1, C.dk);
    P(-7, 0, 6, 2, C.hair); P(-8, 1, 2, 4, C.hair); P(2, 0, 5, 1, C.hair); P(5, 1, 2, 3, C.hair);                    // thin hair
    P(-6, 5, 5, 4, C.dk); P(1, 5, 5, 4, C.dk); P(-5, 6, 3, 2, C.eye); P(2, 6, 3, 2, C.eye); P(-4, 6, 1, 1, '#fffbe0'); P(3, 6, 1, 1, '#fffbe0'); // eyes
    P(-1, 9, 2, 2, C.sk0); P(-4, 11, 8, 3, C.dk); P(-3, 11, 1, 1, C.sk3); P(-1, 11, 1, 1, C.sk3); P(1, 11, 1, 1, C.sk3); P(2, 13, 1, 1, C.sk3); P(-2, 13, 1, 1, C.sk3); // mouth
    P(-4, 14, 2, 3, C.bl); P(-3, 17, 1, 2, C.bl); P(3, 13, 1, 2, C.bl);
  }
  // plank fence with pointed tops; hands = x positions of gripping hands (in planks)
  function fence(g, x0, x1, top, bot, pw, hands) {
    for (let x = x0, i = 0; x < x1; x += pw + 1, i++) { const d = (hash(i, 5) * 3 | 0) - 1; R(g, x - 1, top + d - 1, pw + 2, bot - top - d + 1, C.dk); R(g, x, top + d + 1, pw, bot - top - d, C.w2); R(g, x + 1, top + d, pw - 2, 1, C.w3); R(g, x, top + d + 1, 1, bot - top, C.w4); R(g, x + pw - 1, top + d + 2, 1, bot - top, C.w1); if (hash(i, 9) > .6) R(g, x + 1, top + d + 4 + (hash(i, 2) * 5 | 0), pw - 2, 1, C.w1); }
    const ry = top + Math.max(4, (bot - top) * .45 | 0); R(g, x0, ry, x1 - x0, 2, C.w0); R(g, x0, ry, x1 - x0, 1, C.w1);
    for (const hh of hands || []) { const hx = hh[0] || hh, k = hh[1] || 1; for (let f = 0; f < 4; f++) { const fx = hx + f * 2 * k; R(g, fx - 1, top - 2 * k, k + 2, 5 * k + 1, C.dk); R(g, fx, top - 2 * k + 1, k, 4 * k, f === 0 ? C.sk3 : C.sk2); R(g, fx, top + k + 1, k, k, C.sk0); } }
  }
  // ---- icon: 36 px grid ----
  const [ic, ig] = mk(36, 36);
  R(ig, 0, 0, 36, 36, C.bg); for (let y = 0; y < 36; y++) for (let x = 0; x < 36; x++) if (hash(x, y) < .25 * (y / 36)) R(ig, x, y, 1, 1, C.bg2);
  for (const [x, y] of [[3, 3], [31, 5], [6, 12], [33, 14], [28, 1]]) R(ig, x, y, 1, 1, '#6c6470');
  moon(ig, 18, 13, 21); zombie(ig, 18, 9, 1); fence(ig, 0, 36, 27, 36, 4, [3, 25]);
  // ---- cover: 200 x 105 grid ----
  const CW = 200, CH = 105, [cc, cg] = mk(CW, CH);
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const t = y / 70 + (hash(x, y) - .5) * .18; R(cg, x, y, 1, 1, t > 1.0 ? '#5a2220' : t > .82 ? '#3d181a' : t > .6 ? '#28121a' : t > .4 ? C.bg2 : C.bg); }
  for (let i = 0; i < 40; i++) R(cg, hash(i, 1) * CW, hash(i, 2) * 45, 1, 1, hash(i, 3) > .7 ? '#8d8792' : '#4a4450');
  moon(cg, 100, 40, 34);
  // ruined skyline
  for (let x = 0, i = 0; x < CW; i++) { const w = 7 + (hash(i, 11) * 12 | 0), h = 8 + (hash(i, 12) * 22 | 0); R(cg, x, 72 - h, w, h + 10, '#120c11'); if (hash(i, 13) > .5) R(cg, x + 1, 72 - h - 2, 2 + (hash(i, 14) * 3 | 0), 2, '#120c11'); for (let k = 0; k < 3; k++) if (hash(i, 20 + k) > .78) R(cg, x + 2 + (hash(i, 30 + k) * (w - 4) | 0), 72 - h + 3 + (hash(i, 40 + k) * (h - 5) | 0), 1, 2, '#c8913a'); x += w + (hash(i, 15) * 4 | 0); }
  // the horde: far silhouettes, then nearer ones with eyes
  function sil(g, x, base, h, col, eyes, i) { const w = Math.max(3, h * .42 | 0), lean = (hash(i, 50) * 3 | 0) - 1, hd = Math.max(2, h * .2 | 0); R(g, x - w / 2, base - h + hd, w, h * .5, col); R(g, x - hd / 2 + lean, base - h, hd + 1, hd + 1, col); R(g, x - w / 2, base - h * .45, w * .42, h * .45, col); R(g, x + w * .1, base - h * .45, w * .42, h * .45, col); const ay = base - h + hd + 1, al = h * .3 | 0; if (hash(i, 51) > .45) { R(g, x - w / 2 - al, ay + 1, al, 2, col); R(g, x + w / 2 - 1, ay + 1, al * .8, 2, col); } else { R(g, x - w / 2 - 2, ay, 2, al + 2, col); R(g, x + w / 2, ay, 2, al + 2, col); } if (eyes) { R(g, x - hd / 2 + lean + 1, base - h + hd * .45, 1, 1, C.eye); R(g, x + lean + (hd > 3 ? 2 : 1), base - h + hd * .45, 1, 1, C.eye); } }
  for (let i = 0; i < 34; i++) sil(cg, 3 + i * 6 + hash(i, 60) * 4, 82, 13 + hash(i, 61) * 5, '#24131a', false, i);
  for (let y = 74; y < 84; y++) for (let x = 0; x < CW; x++) if (hash(x, y + 300) < .45) R(cg, x, y, 1, 1, '#4a1e1e');     // fog
  R(cg, 0, 84, CW, 21, '#2e1519'); for (let y = 84; y < 92; y++) for (let x = 0; x < CW; x++) if (hash(x, y + 500) < .5) R(cg, x, y, 1, 1, '#3d181a');
  for (let i = 0; i < 17; i++) sil(cg, 6 + i * 12 + hash(i, 62) * 6, 92, 24 + hash(i, 63) * 8, '#0f0a0e', true, i + 100); zombie(cg, 100, 50, 2); fence(cg, 0, CW, 88, CH, 5, [[70, 2], [116, 2], 20, 168, 44, 146]);
  // big cover with the title lettering
  const [big, bg] = mk(1200, 630); bg.drawImage(cc, 0, 0, 1200, 630);
  const gr = bg.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, 'rgba(8,6,10,.75)'); gr.addColorStop(1, 'rgba(8,6,10,0)'); bg.fillStyle = gr; bg.fillRect(0, 0, 1200, 300);
  bg.font = '600 150px Pix'; bg.textAlign = 'center'; bg.textBaseline = 'middle'; bg.fillStyle = '#000'; bg.fillText("THEY'RE HERE", 608, 128); bg.fillStyle = '#e8d9b0'; bg.fillText("THEY'RE HERE", 600, 120);
  return { 'icon-180.png': up(ic, 180, 180).toDataURL(), 'icon-512.png': up(ic, 504, 504).toDataURL(), 'cover.png': big.toDataURL() };
});
for (const k in out) fs.writeFileSync(path.join(root, 'art', k), Buffer.from(out[k].split(',')[1], 'base64'));
console.log(Object.keys(out).join(' ')); await b.close();
