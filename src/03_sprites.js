// ===================================================================== object sprites (all painted here, no image files)
const K = {}; for (const [k, v] of Object.entries({ wood: '6b4a30', dwood: '47301f', pine: '8c6a42', steel: '6a747c', dsteel: '434b53', iron: '2a2d32', white: 'a6a69a', cream: 'b5ae9a', red: '87372c', dred: '5e2622', must: '96862b', teal: '456662', green: '4b5a37', olive: '55573a', blue: '3f587a', navy: '2b384c', rust: '7a4222', black: '222225', cloth: '7a6d5a', tan: '9a8460', glass: '26343d', glint: '7c97a1', yellow: 'c2a03a', orange: 'b5612a', brass: 'b09a55', paper: 'b3ab92', pink: '8a5a5a', bone: 'c2b9a0', skin: 'c49a78' })) K[k] = hex(v);

const OBJ = {}, OBJS = [];
// w,h: footprint in tiles; up: pixels the sprite rises above the footprint; col: 1 blocks walking, 2 blocks sight, 4 blocks bullets
function defObj(name, w, h, up, col, opt, draw) {
  const d = Object.assign({ name, w, h, up, col, vars: 1, id: OBJS.length, sw: w * T }, opt); d.spr = []; d.ox = (w * T - d.sw) >> 1;
  d.get = v => { v %= d.vars; if (!d.spr[v]) { const c = cv(d.sw + 2, h * T + up + 2); c.g.translate(1, 1); draw(c.g, d.sw, h * T + up, v, RNG(d.id * 977 + v * 31 + 7)); c.g.setTransform(1, 0, 0, 1, 0, 0); d.spr[v] = finish(c, { grit: d.grit, seed: d.id * 3 + v, outline: d.outline }); } return d.spr[v]; };
  OBJ[name] = d; OBJS.push(d); return d;
}
// ---------------------------------------------------------------- indoors
defObj('sofa', 3, 2, 4, 1, { vars: 3, cont: 'sofa' }, (g, W, H, v) => {
  const c = [K.must, K.teal, K.dred][v];
  box(g, 1, 1, 46, 7, 9, c); box(g, 1, 10, 7, 17, 7, shade(c, .94)); box(g, 40, 10, 7, 17, 7, shade(c, .94));
  box(g, 8, 15, 16, 12, 6, shade(c, 1.06)); box(g, 24, 15, 16, 12, 6, c);
  R(g, 12, 21, 7, 1, shade(c, .8)); R(g, 29, 19, 1, 5, shade(c, .8)); R(g, 3, 4, 20, 1, shade(c, 1.4)); if (v === 0) blob(g, 33, 21, 3, 2, shade(c, .7), 5);
});
defObj('armchair', 2, 2, 4, 1, { vars: 3, cont: 'sofa' }, (g, W, H, v) => {
  const c = [K.must, K.cloth, K.teal][v];
  box(g, 3, 1, 26, 7, 9, c); box(g, 3, 10, 7, 16, 7, shade(c, .94)); box(g, 22, 10, 7, 16, 7, shade(c, .94)); box(g, 10, 15, 12, 11, 6, shade(c, 1.06)); R(g, 13, 20, 6, 1, shade(c, .8));
});
defObj('bed', 2, 3, 2, 1, { vars: 4, cont: 'bed' }, (g, W, H, v) => {
  const c = [K.blue, K.dred, K.olive, K.cloth][v];
  box(g, 1, 0, 30, 4, 6, K.dwood); box(g, 2, 8, 28, 36, 5, K.cream);
  R(g, 5, 10, 10, 7, K.white); R(g, 17, 10, 10, 7, shade(K.white, .93)); R(g, 5, 16, 10, 1, shade(K.white, .7)); R(g, 17, 16, 10, 1, shade(K.white, .7));
  R(g, 2, 21, 28, 23, c); R(g, 2, 21, 28, 3, shade(c, 1.35)); R(g, 2, 44, 28, 5, shade(c, .66)); R(g, 29, 22, 1, 22, shade(c, .8));
  for (let i = 0; i < 4; i++) R(g, 6 + i * 6, 28 + (i * 5) % 9, 6, 1, shade(c, .82));
  if (v & 1) { blob(g, 19, 33, 6, 5, RP.blood.c[2], v); blob(g, 20, 34, 3, 2, RP.blood.c[1], v + 2); }
});
defObj('table', 3, 2, 2, 1, { vars: 3 }, (g, W, H, v) => {
  const c = v === 1 ? K.pine : K.wood; box(g, 2, 3, 44, 20, 4, c); for (let y = 8; y < 22; y += 5) R(g, 3, y, 42, 1, shade(c, .9));
  R(g, 3, 27, 3, 6, K.dwood); R(g, 42, 27, 3, 6, K.dwood);
  if (v === 0) { R(g, 9, 8, 8, 6, K.white); R(g, 11, 10, 4, 2, shade(K.white, .75)); R(g, 28, 12, 3, 6, K.dred); R(g, 28, 11, 3, 1, K.brass); R(g, 35, 7, 8, 6, K.paper); R(g, 36, 9, 5, 1, K.dsteel); }
  if (v === 1) { R(g, 20, 7, 9, 9, K.paper); R(g, 21, 9, 6, 1, K.dsteel); R(g, 21, 12, 5, 1, K.dsteel); R(g, 8, 12, 4, 4, K.teal); }
  if (v === 2) { R(g, 7, 7, 5, 8, K.green); R(g, 8, 6, 3, 1, K.cream); R(g, 30, 9, 10, 7, K.dsteel); R(g, 31, 10, 8, 5, K.black); }
});
defObj('tableS', 1, 1, 6, 1, { vars: 2 }, (g, W, H, v) => { box(g, 1, 5, 14, 9, 3, K.wood); R(g, 7, 17, 2, 4, K.dwood); if (v) { R(g, 5, 7, 5, 4, K.paper); } else { R(g, 6, 6, 3, 5, K.green); } });
defObj('chair', 1, 1, 6, 0, { vars: 2 }, (g, W, H, v) => { const c = v ? K.must : K.wood; box(g, 3, 2, 10, 2, 7, c); box(g, 3, 11, 10, 5, 2, shade(c, 1.1)); R(g, 3, 18, 2, 3, K.dwood); R(g, 11, 18, 2, 3, K.dwood); });
defObj('counter', 2, 1, 10, 1, { vars: 3, cont: 'kitchen' }, (g, W, H, v) => {
  box(g, 0, 1, 32, 11, 13, K.cream, hex('8f8e86')); R(g, 15, 13, 1, 12, shade(K.cream, .5)); R(g, 2, 14, 12, 9, shade(K.cream, .82)); R(g, 17, 14, 13, 9, shade(K.cream, .82)); R(g, 12, 17, 1, 3, K.brass); R(g, 18, 17, 1, 3, K.brass);
  if (v === 0) { R(g, 5, 3, 11, 7, K.dsteel); R(g, 6, 4, 9, 5, K.iron); R(g, 10, 2, 1, 4, K.steel); R(g, 9, 2, 3, 1, K.steel); }
  if (v === 1) { R(g, 21, 3, 6, 6, K.dred); R(g, 22, 4, 4, 4, shade(K.dred, .6)); R(g, 5, 4, 6, 5, K.white); R(g, 13, 5, 3, 3, K.must); }
  if (v === 2) { R(g, 6, 2, 4, 8, K.green); R(g, 12, 4, 3, 6, K.teal); R(g, 22, 6, 7, 3, K.pine); }
});
defObj('stove', 1, 1, 12, 1, { cont: 'kitchen' }, (g) => { box(g, 1, 1, 14, 11, 15, K.white); for (const [x, y] of [[3, 3], [9, 3], [3, 7], [9, 7]]) { R(g, x, y, 4, 3, K.black); R(g, x + 1, y + 1, 2, 1, hex('6a3a2c')); } R(g, 3, 17, 10, 7, K.iron); R(g, 4, 18, 8, 4, hex('3a2a22')); R(g, 3, 14, 10, 1, K.dsteel); for (let i = 0; i < 4; i++) R(g, 3 + i * 3, 13, 1, 1, K.black); });
defObj('fridge', 1, 1, 20, 3, { vars: 2, cont: 'fridge' }, (g, W, H, v) => { const c = v ? hex('8a988c') : K.white; box(g, 1, 1, 14, 6, 28, c); R(g, 1, 17, 14, 1, shade(c, .45)); R(g, 12, 10, 1, 5, K.dsteel); R(g, 12, 20, 1, 8, K.dsteel); R(g, 4, 10, 3, 3, K.must); R(g, 8, 12, 2, 2, K.red); if (v) blob(g, 7, 28, 4, 4, K.rust, 3); });
defObj('washer', 1, 1, 10, 1, { cont: 'dresser' }, (g) => { box(g, 1, 1, 14, 9, 15, K.white); R(g, 4, 13, 8, 8, K.dsteel); R(g, 5, 14, 6, 6, K.glass); R(g, 6, 15, 2, 1, K.glint); R(g, 3, 4, 4, 2, K.iron); R(g, 10, 4, 2, 2, K.red); });
defObj('shelf', 3, 1, 16, 3, { vars: 4, cont: 'shelf' }, (g, W, H, v, r) => {
  R(g, 0, 0, 48, 31, K.iron); box(g, 0, 0, 48, 3, 1, K.dsteel);
  for (let k = 0; k < 3; k++) { const y = 5 + k * 9; R(g, 1, y + 7, 46, 2, K.steel); R(g, 1, y + 8, 46, 1, K.dsteel); let x = 2; while (x < 43) { const ww = r.int(3, 6), hh = r.int(3, 6); if (r() < (v === 3 ? .25 : .75)) { const c = r.pick([K.red, K.must, K.blue, K.green, K.white, K.pine, K.teal, K.orange]); R(g, x, y + 7 - hh, ww, hh, c); R(g, x, y + 7 - hh, ww, 1, shade(c, 1.35)); if (ww > 3) R(g, x + 1, y + 9 - hh, ww - 2, 1, shade(c, 1.6)); R(g, x + ww - 1, y + 8 - hh, 1, hh - 1, shade(c, .7)); } x += ww + 1; } }
  R(g, 0, 0, 2, 32, K.dsteel); R(g, 46, 0, 2, 32, K.dsteel);
});
defObj('bookshelf', 2, 1, 18, 3, { vars: 3, cont: 'desk' }, (g, W, H, v, r) => { box(g, 0, 0, 32, 4, 30, K.wood); for (let k = 0; k < 3; k++) { const y = 6 + k * 9; R(g, 2, y, 28, 8, hex('1f1712')); let x = 3; while (x < 28) { const ww = r.int(1, 3); if (r() < .86) { const c = r.pick([K.dred, K.blue, K.green, K.must, K.cloth, K.teal, K.navy]), t = r.int(0, 2); R(g, x, y + t, ww, 8 - t, c); R(g, x, y + t, ww, 1, shade(c, 1.4)); } x += ww + (r() < .25 ? 1 : 0); } } });
defObj('dresser', 2, 1, 10, 1, { vars: 2, cont: 'dresser' }, (g, W, H, v) => { const c = v ? K.pine : K.wood; box(g, 1, 1, 30, 9, 15, c); for (const y of [12, 17, 21]) { R(g, 3, y, 26, 3, shade(c, .88)); R(g, 3, y + 3, 26, 1, shade(c, .45)); R(g, 14, y + 1, 4, 1, K.brass); } R(g, 6, 3, 5, 5, K.iron); R(g, 7, 4, 3, 3, K.glint); R(g, 20, 4, 6, 3, K.paper); });
defObj('wardrobe', 2, 1, 20, 3, { vars: 2, cont: 'dresser' }, (g, W, H, v) => { const c = v ? K.dwood : K.wood; box(g, 1, 0, 30, 6, 29, c); R(g, 3, 8, 12, 24, shade(c, .86)); R(g, 17, 8, 12, 24, shade(c, .86)); R(g, 15, 7, 2, 28, shade(c, .4)); R(g, 13, 19, 1, 4, K.brass); R(g, 18, 19, 1, 4, K.brass); R(g, 4, 9, 10, 1, shade(c, 1.2)); R(g, 18, 9, 10, 1, shade(c, 1.2)); });
defObj('tv', 2, 1, 10, 1, { cont: null }, (g) => { box(g, 2, 13, 28, 5, 7, K.dwood); R(g, 5, 0, 22, 15, K.black); R(g, 6, 1, 20, 12, hex('172024')); R(g, 8, 3, 7, 1, hex('40575d')); R(g, 8, 5, 3, 1, hex('40575d')); for (let i = 0; i < 9; i++) R(g, 17 + (i >> 1), 4 + i, 1, 1, hex('40575d')); R(g, 22, 8, 3, 1, hex('40575d')); });
defObj('toilet', 1, 1, 8, 1, { cont: null }, (g) => { box(g, 3, 0, 10, 4, 7, K.white); box(g, 4, 10, 8, 8, 5, shade(K.white, 1.08)); R(g, 6, 12, 4, 4, hex('4c595b')); R(g, 11, 2, 1, 2, K.steel); });
defObj('sink', 1, 1, 8, 1, { cont: 'medcab' }, (g) => { R(g, 3, 0, 10, 6, hex('8fa3a8')); R(g, 4, 1, 3, 4, hex('bccdd0')); R(g, 9, 2, 3, 1, hex('bccdd0')); box(g, 2, 8, 12, 9, 6, K.white); R(g, 4, 10, 8, 5, hex('6a7a7d')); R(g, 7, 8, 2, 4, K.steel); });
defObj('bath', 2, 1, 8, 1, { vars: 2, cont: null }, (g, W, H, v) => { box(g, 1, 2, 30, 14, 7, K.white); R(g, 4, 5, 24, 9, v ? hex('4f1d1b') : hex('56676a')); R(g, 6, 7, 9, 1, v ? hex('7a2a26') : hex('8aa0a3')); R(g, 2, 8, 2, 3, K.steel); });
defObj('desk', 2, 1, 10, 1, { vars: 3, cont: 'desk' }, (g, W, H, v) => {
  box(g, 0, 2, 32, 11, 11, K.wood); R(g, 20, 15, 10, 4, shade(K.wood, .92)); R(g, 20, 19, 10, 4, shade(K.wood, .82)); R(g, 24, 16, 3, 1, K.brass); R(g, 24, 20, 3, 1, K.brass); R(g, 2, 14, 16, 10, shade(K.wood, .4));
  if (v === 0) { R(g, 6, 0, 13, 9, K.black); R(g, 7, 1, 11, 6, hex('27463f')); R(g, 8, 2, 5, 1, hex('62a087')); R(g, 8, 4, 7, 1, hex('457a66')); R(g, 5, 10, 12, 2, K.dsteel); R(g, 23, 5, 4, 5, K.dred); }
  if (v === 1) { R(g, 4, 4, 9, 7, K.paper); R(g, 5, 6, 6, 1, K.dsteel); R(g, 15, 3, 7, 8, shade(K.paper, .85)); R(g, 25, 4, 4, 4, K.teal); }
  if (v === 2) { R(g, 8, 1, 12, 8, K.black); R(g, 9, 2, 10, 5, K.iron); for (let i = 0; i < 5; i++) R(g, 9 + i * 2, 2 + i, 1, 2, K.glint); R(g, 22, 7, 6, 3, K.paper); }
});
defObj('filecab', 1, 1, 14, 3, { cont: 'desk' }, (g) => { box(g, 2, 0, 12, 6, 23, K.dsteel); for (const y of [8, 15, 22]) { R(g, 3, y, 10, 5, shade(K.dsteel, .9)); R(g, 6, y + 1, 4, 1, K.steel); R(g, 3, y + 5, 10, 1, shade(K.dsteel, .45)); } });
defObj('register', 2, 1, 10, 1, { cont: 'register' }, (g) => { box(g, 0, 3, 32, 10, 12, hex('64564a')); R(g, 0, 16, 32, 2, K.red); box(g, 8, 0, 12, 7, 5, K.dsteel); R(g, 10, 1, 8, 3, hex('4c7a69')); R(g, 10, 8, 8, 3, K.white); R(g, 24, 5, 5, 5, K.must); });
defObj('vending', 1, 1, 20, 3, { vars: 2, cont: 'vending', light: [8, 16, 44, '120,170,190', .32] }, (g, W, H, v, r) => { const c = v ? K.blue : K.red; box(g, 0, 0, 16, 5, 30, c); R(g, 2, 8, 9, 18, hex('1c282e')); for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) R(g, 3 + x * 3, 9 + y * 4, 2, 3, r.pick([K.must, K.white, K.teal, K.red, K.orange])); R(g, 12, 9, 3, 6, hex('9ab2b6')); R(g, 12, 17, 3, 2, K.black); R(g, 3, 28, 8, 4, K.black); });
defObj('crate', 1, 1, 6, 5, { vars: 3, cont: 'crate' }, (g, W, H, v) => { const c = [K.pine, K.wood, K.tan][v]; box(g, 1, 1, 14, 10, 10, c); R(g, 2, 3, 12, 1, shade(c, .85)); R(g, 2, 7, 12, 1, shade(c, .85)); R(g, 3, 11, 2, 10, shade(c, .55)); R(g, 11, 11, 2, 10, shade(c, .55)); for (let i = 0; i < 6; i++) R(g, 5 + i, 13 + i, 1, 2, shade(c, .58)); });
defObj('bigcrate', 2, 2, 6, 5, { vars: 2, cont: 'crate' }, (g, W, H, v) => { const c = v ? K.tan : K.pine; box(g, 1, 1, 30, 20, 16, c); for (let i = 0; i < 4; i++) R(g, 2, 5 + i * 5, 28, 1, shade(c, .86)); R(g, 1, 21, 30, 2, shade(c, .9)); R(g, 5, 21, 3, 16, shade(c, .55)); R(g, 24, 21, 3, 16, shade(c, .55)); for (let i = 0; i < 12; i++) R(g, 9 + i, 23 + i, 2, 2, shade(c, .58)); R(g, 12, 6, 9, 6, shade(c, .7)); R(g, 13, 8, 7, 1, K.black); });
defObj('milcrate', 2, 1, 6, 5, { vars: 2, cont: 'milcrate' }, (g, W, H, v) => { const c = v ? hex('474f33') : K.olive; box(g, 0, 1, 32, 10, 11, c); R(g, 0, 6, 32, 1, shade(c, .8)); R(g, 5, 1, 3, 21, shade(c, .66)); R(g, 24, 1, 3, 21, shade(c, .66)); R(g, 13, 11, 6, 3, K.steel); R(g, 10, 15, 12, 4, hex('a59d74')); R(g, 11, 16, 10, 1, c); R(g, 11, 18, 7, 1, c); });
defObj('barrel', 1, 1, 8, 5, { vars: 4 }, (g, W, H, v) => { const c = [K.rust, K.blue, K.olive, K.dsteel][v]; R(g, 2, 3, 12, 19, c); R(g, 3, 2, 10, 21, c); R(g, 3, 2, 10, 5, shade(c, 1.25)); R(g, 5, 3, 6, 3, shade(c, .55)); R(g, 2, 10, 12, 1, shade(c, .55)); R(g, 2, 17, 12, 1, shade(c, .55)); R(g, 11, 7, 2, 15, shade(c, .66)); R(g, 4, 8, 1, 13, shade(c, 1.4)); if (v < 2) blob(g, 8, 18, 3, 3, K.rust, 9 + v); });
defObj('fuel', 1, 1, 8, 5, { boom: 1 }, (g) => { const c = hex('9a2c20'); R(g, 2, 3, 12, 19, c); R(g, 3, 2, 10, 21, c); R(g, 3, 2, 10, 5, shade(c, 1.25)); R(g, 5, 3, 6, 3, shade(c, .5)); R(g, 2, 9, 12, 1, shade(c, .5)); R(g, 2, 18, 12, 1, shade(c, .5)); R(g, 5, 11, 6, 6, K.yellow); R(g, 7, 12, 2, 3, K.black); R(g, 7, 16, 2, 1, K.black); R(g, 12, 7, 1, 15, shade(c, .6)); R(g, 4, 8, 1, 13, shade(c, 1.4)); });
defObj('locker', 2, 1, 18, 3, { vars: 2, cont: 'locker' }, (g, W, H, v) => { const c = v ? K.teal : K.dsteel; box(g, 1, 0, 30, 5, 28, c); for (const x of [2, 12, 22]) { R(g, x, 7, 8, 25, shade(c, .92)); R(g, x + 1, 9, 6, 1, shade(c, .5)); R(g, x + 1, 11, 6, 1, shade(c, .5)); R(g, x + 6, 19, 1, 3, K.steel); R(g, x + 8, 6, 1, 27, shade(c, .4)); } if (v) R(g, 13, 24, 6, 8, K.iron); });
defObj('gunrack', 2, 1, 16, 3, { cont: 'gunrack' }, (g) => { box(g, 0, 0, 32, 4, 27, K.dsteel); R(g, 2, 6, 28, 23, hex('1c2025')); for (let i = 0; i < 3; i++) { const x = 5 + i * 9; R(g, x + 1, 7, 2, 19, hex('0d0f11')); R(g, x, 14, 4, 6, i & 1 ? K.wood : K.dsteel); R(g, x + 1, 22, 4, 5, i & 1 ? K.pine : K.steel); R(g, x + 3, 11, 2, 4, K.dsteel); } R(g, 2, 20, 28, 1, K.steel); });
defObj('medcab', 1, 1, 16, 1, { cont: 'medcab' }, (g) => { box(g, 1, 0, 14, 5, 26, K.white); R(g, 3, 7, 10, 22, hex('8b9d9f')); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) R(g, 4 + x * 3, 9 + y * 7, 2, 4, [K.red, K.must, K.white, K.teal][(x + y * 2) % 4]); R(g, 3, 14, 10, 1, K.white); R(g, 3, 21, 10, 1, K.white); R(g, 6, 2, 4, 1, K.red); R(g, 7, 1, 2, 3, K.red); });
defObj('safe', 1, 1, 10, 5, { cont: 'safe', drill: 1 }, (g) => { const c = hex('3f4742'); box(g, 0, 0, 16, 8, 17, c); R(g, 2, 10, 12, 13, hex('525c55')); R(g, 2, 10, 12, 1, hex('7a877e')); R(g, 2, 22, 12, 1, hex('272c29')); R(g, 6, 13, 5, 5, K.brass); R(g, 7, 14, 3, 3, hex('3b372a')); R(g, 8, 12, 1, 7, hex('c9b877')); R(g, 5, 15, 7, 1, hex('c9b877')); R(g, 12, 12, 1, 3, hex('272c29')); R(g, 12, 18, 1, 3, hex('272c29')); });
defObj('hospbed', 2, 3, 2, 1, { vars: 2, cont: null }, (g, W, H, v) => { R(g, 2, 1, 28, 3, K.steel); box(g, 3, 4, 26, 38, 5, hex('879a9f')); R(g, 7, 6, 18, 8, hex('b5bab2')); R(g, 4, 20, 24, 22, hex('6b8c8a')); R(g, 4, 20, 24, 2, hex('98b3af')); if (v) { blob(g, 16, 28, 8, 6, RP.blood.c[2], 4); blob(g, 15, 27, 4, 3, RP.blood.c[1], 6); } R(g, 2, 46, 2, 4, K.dsteel); R(g, 28, 46, 2, 4, K.dsteel); R(g, 1, 10, 1, 30, K.steel); R(g, 30, 10, 1, 30, K.steel); });
defObj('server', 1, 1, 20, 3, { cont: null, light: [8, 16, 30, '80,220,150', .28] }, (g, W, H, v, r) => { box(g, 1, 0, 14, 5, 29, K.black); for (let i = 0; i < 9; i++) { R(g, 3, 7 + i * 3, 10, 2, hex('353b41')); R(g, 3, 7 + i * 3, 1, 1, r() < .5 ? hex('6fe39a') : hex('d86a4a')); R(g, 5, 7 + i * 3, 1, 1, hex('6fe39a')); } });
defObj('workbench', 3, 1, 10, 1, { cont: 'toolbox' }, (g) => { box(g, 0, 3, 48, 10, 11, K.wood); R(g, 5, 0, 9, 7, K.dsteel); R(g, 6, 1, 3, 3, K.steel); R(g, 11, 4, 5, 2, K.iron); R(g, 20, 6, 12, 2, K.steel); R(g, 31, 5, 5, 4, K.red); R(g, 38, 5, 6, 5, K.iron); R(g, 39, 6, 4, 1, K.steel); R(g, 3, 16, 3, 8, K.dwood); R(g, 42, 16, 3, 8, K.dwood); R(g, 8, 17, 32, 5, shade(K.wood, .45)); });
defObj('toolbox', 1, 1, 0, 0, { cont: 'toolbox' }, (g) => { box(g, 1, 5, 14, 5, 5, K.red); R(g, 5, 3, 6, 1, K.steel); R(g, 5, 3, 1, 3, K.steel); R(g, 10, 3, 1, 3, K.steel); R(g, 6, 10, 4, 2, K.steel); });
defObj('duffel', 1, 1, 0, 0, { vars: 2, cont: 'duffel' }, (g, W, H, v) => { const c = v ? K.navy : K.olive; box(g, 0, 4, 16, 6, 5, c); R(g, 4, 4, 2, 11, shade(c, .6)); R(g, 10, 4, 2, 11, shade(c, .6)); R(g, 2, 6, 12, 1, K.brass); });
defObj('boxes', 1, 1, 8, 1, { vars: 3, cont: 'crate' }, (g, W, H, v) => { const c = hex('8d7450'); box(g, 1, 9, 13, 7, 7, c); R(g, 7, 9, 1, 7, shade(c, 1.35)); if (v !== 1) { box(g, 3, 1, 10, 6, 6, shade(c, 1.08)); R(g, 7, 1, 1, 6, shade(c, 1.4)); } if (v === 2) R(g, 4, 18, 5, 3, K.red); });
defObj('trash', 1, 1, 6, 1, { vars: 2, cont: 'trash' }, (g, W, H, v) => { R(g, 3, 6, 10, 15, K.dsteel); R(g, 2, 4, 12, 3, K.steel); R(g, 3, 3, 10, 2, shade(K.steel, 1.2)); for (let i = 0; i < 3; i++) R(g, 5 + i * 3, 8, 1, 12, shade(K.dsteel, .6)); if (v) { R(g, 5, 1, 4, 3, K.paper); R(g, 9, 2, 3, 2, K.dred); } });
defObj('dumpster', 3, 2, 4, 5, { vars: 2, cont: 'trash' }, (g, W, H, v) => { const c = v ? K.green : K.navy; box(g, 1, 2, 46, 15, 17, c); R(g, 2, 3, 21, 13, shade(c, .8)); R(g, 25, 3, 21, 13, shade(c, .8)); R(g, 4, 5, 17, 1, shade(c, 1.25)); R(g, 27, 5, 17, 1, shade(c, 1.25)); for (let i = 0; i < 6; i++) R(g, 5 + i * 7, 20, 1, 12, shade(c, .5)); blob(g, 12, 27, 5, 4, K.rust, 2); blob(g, 37, 25, 6, 5, K.rust, 6); R(g, 0, 22, 2, 4, K.iron); R(g, 46, 22, 2, 4, K.iron); });
defObj('plant', 1, 1, 12, 0, {}, (g) => { R(g, 4, 19, 8, 8, K.rust); R(g, 3, 18, 10, 2, shade(K.rust, 1.3)); for (const [x, y] of [[7, 4], [3, 8], [11, 7], [5, 12], [9, 13], [7, 9]]) { R(g, x, y, 3, 6, hex('4a4a2b')); R(g, x, y, 1, 4, hex('6f6d3a')); } });
defObj('machine', 3, 2, 10, 7, { vars: 2, cont: null }, (g, W, H, v) => { const c = v ? K.green : K.dsteel; box(g, 1, 3, 46, 16, 21, c); R(g, 5, 0, 12, 16, shade(c, 1.25)); R(g, 6, 1, 10, 4, shade(c, 1.5)); R(g, 7, 6, 8, 8, K.black); R(g, 22, 7, 20, 6, shade(c, .7)); R(g, 23, 8, 18, 1, shade(c, 1.2)); R(g, 5, 23, 14, 12, shade(c, .5)); R(g, 24, 23, 9, 7, K.must); R(g, 25, 24, 3, 2, K.red); for (let i = 0; i < 3; i++) R(g, 36 + i * 3, 24, 2, 10, K.black); blob(g, 38, 31, 5, 4, K.rust, v + 1); });
defObj('pew', 3, 1, 4, 1, {}, (g) => { box(g, 0, 1, 48, 3, 6, K.dwood); box(g, 0, 10, 48, 6, 3, shade(K.dwood, 1.2)); });
defObj('sdesk', 1, 1, 6, 1, { cont: null }, (g) => { box(g, 1, 3, 14, 9, 3, K.pine); R(g, 2, 15, 2, 6, K.dsteel); R(g, 12, 15, 2, 6, K.dsteel); R(g, 4, 5, 5, 4, K.paper); });
defObj('cart', 1, 1, 6, 0, {}, (g) => { R(g, 2, 3, 12, 11, K.steel); R(g, 3, 4, 10, 9, hex('2a2f34')); for (let i = 0; i < 4; i++) { R(g, 3 + i * 3, 4, 1, 9, K.steel); } R(g, 3, 8, 10, 1, K.steel); R(g, 1, 2, 14, 1, K.red); R(g, 3, 16, 2, 2, K.black); R(g, 11, 16, 2, 2, K.black); R(g, 2, 14, 12, 2, K.dsteel); });
defObj('mannequin', 1, 1, 14, 0, { vars: 2 }, (g, W, H, v) => { R(g, 5, 1, 6, 7, K.bone); R(g, 4, 9, 8, 11, v ? K.blue : K.dred); R(g, 4, 9, 8, 1, shade(v ? K.blue : K.dred, 1.3)); R(g, 5, 20, 2, 8, K.bone); R(g, 9, 20, 2, 8, K.bone); R(g, 3, 28, 10, 2, K.black); });
defObj('stool', 1, 1, 2, 0, {}, (g) => { box(g, 4, 3, 8, 6, 2, K.dred); R(g, 7, 11, 2, 6, K.steel); R(g, 5, 16, 6, 1, K.dsteel); });
// ---------------------------------------------------------------- vehicles (painted from straight above, then given a side)
const CARC = ['2a2b30', '6a2e28', '5c666c', '8b8470', '37504b', '755f2a', '31405a', 'b9b4a4'].map(hex);
function carTop(c, v, r) {
  const t = cv(24, 44), g = t.g;
  R(g, 0, 7, 3, 8, K.black); R(g, 21, 7, 3, 8, K.black); R(g, 0, 30, 3, 8, K.black); R(g, 21, 30, 3, 8, K.black);
  R(g, 2, 2, 20, 40, c); R(g, 3, 0, 18, 44, c); R(g, 5, 0, 14, 1, shade(c, .8));
  R(g, 4, 3, 16, 10, shade(c, 1.16)); R(g, 11, 4, 1, 8, shade(c, .95)); R(g, 5, 3, 14, 1, shade(c, 1.4));
  R(g, 4, 13, 16, 5, K.glass); R(g, 6, 14, 5, 1, K.glint); R(g, 5, 15, 2, 1, K.glint);
  R(g, 4, 18, 16, 12, shade(c, 1.08)); R(g, 4, 18, 16, 1, shade(c, 1.35)); R(g, 3, 19, 1, 10, K.glass); R(g, 20, 19, 1, 10, K.glass);
  R(g, 5, 30, 14, 4, K.glass); R(g, 13, 31, 4, 1, K.glint); R(g, 4, 34, 16, 8, shade(c, .96)); R(g, 6, 38, 12, 1, shade(c, .75));
  R(g, 4, 0, 4, 2, hex('c9c39a')); R(g, 16, 0, 4, 2, hex('c9c39a')); R(g, 4, 42, 4, 2, hex('9a2a20')); R(g, 16, 42, 4, 2, hex('9a2a20'));
  R(g, 2, 3, 1, 38, shade(c, 1.3)); R(g, 21, 3, 1, 38, shade(c, .62));
  if (v % 2) { blob(g, 9, 8, 5, 4, K.rust, v); blob(g, 16, 38, 4, 3, K.rust, v + 3); }
  if (v % 3 === 0) for (let i = 0; i < 6; i++) R(g, 9 + i, 13 + (i % 5), 1, 2, K.glint);
  if (v === 4 || v === 6) blob(g, 12, 24, 5, 4, RP.blood.c[2], 8);
  if (v === 7) { for (let i = 0; i < 40; i++) R(g, r.int(2, 21), r.int(1, 42), r.int(1, 3), 1, r.pick([K.black, K.rust, hex('3a302a')])); }
  return t;
}
function truckTop(c, v) {
  const t = cv(28, 60), g = t.g, b = [hex('8f8d80'), hex('6d5530'), K.olive][v % 3];
  R(g, 0, 8, 3, 9, K.black); R(g, 25, 8, 3, 9, K.black); R(g, 0, 42, 3, 10, K.black); R(g, 25, 42, 3, 10, K.black);
  R(g, 3, 0, 22, 18, c); R(g, 2, 2, 24, 15, c); R(g, 5, 2, 18, 5, shade(c, 1.2)); R(g, 5, 8, 18, 5, K.glass); R(g, 7, 9, 6, 1, K.glint); R(g, 5, 13, 18, 4, shade(c, 1.08));
  R(g, 5, 0, 5, 2, hex('c9c39a')); R(g, 18, 0, 5, 2, hex('c9c39a'));
  R(g, 1, 19, 26, 40, b); R(g, 1, 19, 26, 1, shade(b, 1.4)); R(g, 1, 19, 1, 40, shade(b, 1.2)); R(g, 26, 19, 1, 40, shade(b, .65)); for (let i = 0; i < 4; i++) R(g, 2, 26 + i * 9, 24, 1, shade(b, .84));
  blob(g, 9, 46, 6, 5, K.rust, v + 1); blob(g, 20, 30, 5, 4, K.rust, v + 5);
  return t;
}
function carObj(name, top, w, h, ang, o) {
  defObj(name, w, h, 4, 5, Object.assign({ vars: 8, cont: 'car', alarm: 1 }, o), (g, W, H, v, r) => {
    const t = top(v, r), s = cv(W, H), q = s.g; q.translate(W / 2, (H - 4) / 2 + 1); q.rotate(ang); q.drawImage(t, -t.width / 2, -t.height / 2); q.setTransform(1, 0, 0, 1, 0, 0);
    const d = tinted(s, css(hex('17161a')));
    g.drawImage(d, 0, 3); g.drawImage(d, 0, 2); g.drawImage(s, 0, 0);
  });
}
carObj('carV', (v, r) => carTop(CARC[v], v, r), 2, 3, 0); carObj('carH', (v, r) => carTop(CARC[v], v, r), 3, 2, -PI / 2);
carObj('carD', (v, r) => carTop(CARC[v], v, r), 3, 3, .62); carObj('carE', (v, r) => carTop(CARC[v], v, r), 3, 3, -.5);
carObj('truckV', (v) => truckTop(CARC[v], v), 2, 4, 0, { vars: 6 }); carObj('truckH', (v) => truckTop(CARC[v], v), 4, 2, -PI / 2, { vars: 6 });
// ---------------------------------------------------------------- outdoors
function treeDraw(pal, dead) {
  return (g, W, H, v, r) => {
    const cx = W >> 1, by = H - 2, bark = hex('3a2e25'), barkL = hex('5a493a');
    if (dead) {
      const br = (x, y, a, l, w) => { for (let i = 0; i < l; i++) { x += cos(a); y += sin(a); a += (r() - .5) * .25; const ww = max(1, w * (1 - i / l * .65)); R(g, round(x - ww / 2), round(y), ceil(ww), 1, bark); R(g, round(x - ww / 2), round(y), 1, 1, barkL); if (w > 1.2 && i > 3 && r() < .14) br(x, y, a + (r() < .5 ? -1 : 1) * (.5 + r() * .7), l * .55, w * .55); } };
      br(cx, by, -PI / 2 + (r() - .5) * .2, 40, 5); br(cx, by - 26, -PI / 2 - .8, 20, 2.4); br(cx + 1, by - 32, -PI / 2 + .8, 18, 2.4); R(g, cx - 4, by - 1, 9, 2, bark);
      return;
    }
    R(g, cx - 3, by - 22, 6, 23, bark); R(g, cx - 3, by - 22, 2, 23, barkL); R(g, cx - 5, by - 1, 10, 2, bark);
    const bl = []; for (let i = 0; i < 15; i++) { const a = r() * TAU, q = sqrt(r()) * 16; bl.push([cx + cos(a) * q, 24 + sin(a) * q * .8, 6 + r() * 5]); } bl.sort((a, b) => a[1] - b[1]);
    for (const [x, y, q] of bl) { blob(g, round(x), round(y) + 2, round(q), round(q), pal[0], round(x * 3 + y), .7); blob(g, round(x), round(y), round(q), round(q * .9), pal[1], round(x + y * 5), .8); blob(g, round(x - 2), round(y - 3), round(q * .6), round(q * .5), pal[2], round(x * 7), .9); }
    for (let i = 0; i < 26; i++) { const a = r() * TAU, q = sqrt(r()) * 21; R(g, cx + cos(a) * q, 24 + sin(a) * q * .8, 1, 1, pal[3]); }
  };
}
defObj('treeDead', 1, 1, 50, 5, { vars: 3, sw: 48, grit: .18, shadow: 'tree' }, treeDraw(null, true));
defObj('treeRust', 1, 1, 52, 5, { vars: 4, sw: 56, grit: .2, shadow: 'tree' }, treeDraw(['3a2414', '6b4220', '8f5f28', 'b8842f'].map(hex)));
defObj('treeOlive', 1, 1, 52, 5, { vars: 4, sw: 56, grit: .2, shadow: 'tree' }, treeDraw(['26281a', '3d3f26', '565533', '7a7440'].map(hex)));
defObj('treeGold', 1, 1, 52, 5, { vars: 3, sw: 56, grit: .2, shadow: 'tree' }, treeDraw(['4a3a14', '7d6418', 'a8872a', 'd1b344'].map(hex)));
defObj('pine', 1, 1, 56, 5, { vars: 3, sw: 40, grit: .22, shadow: 'tree' }, (g, W, H, v, r) => {
  const cx = W >> 1; R(g, cx - 2, H - 16, 4, 15, hex('3a2e25')); R(g, cx - 2, H - 16, 1, 15, hex('5a493a'));
  for (let k = 0; k < 6; k++) { const y0 = H - 12 - k * 9, ww = 17 - k * 2.6; for (let j = 0; j < 13; j++) { const q = ww * (j + 3) / 15; for (let x = -q; x <= q; x++) if (r() < .93) R(g, round(cx + x), y0 - 12 + j, 1, 1, j > 10 ? hex('1c2219') : x < -q * .25 ? hex('4a5433') : x > q * .5 ? hex('262e20') : hex('343f29')); } }
});
defObj('bush', 1, 1, 6, 0, { vars: 5, sw: 24, grit: .2, slow: 1 }, (g, W, H, v, r) => {
  const p = (v < 2 ? ['4a3f14', '7d6618', 'a88a26', 'd1b344'] : v < 4 ? ['2a2c1b', '434426', '5d5a33', '807a44'] : ['3a2414', '6b4220', '8f5f28', 'b8842f']).map(hex);
  for (let i = 0; i < 7; i++) { const x = 6 + r() * 12, y = 8 + r() * 8, q = 3 + r() * 3; blob(g, round(x), round(y) + 1, round(q), round(q), p[0], i + v, .7); blob(g, round(x), round(y), round(q), round(q), p[1], i + 9, .8); blob(g, round(x - 1), round(y - 1), round(q * .6), round(q * .6), p[2], i + 3, .9); }
  for (let i = 0; i < 9; i++) R(g, r.int(3, 20), r.int(4, 16), 1, 1, p[3]);
});
defObj('rock', 1, 1, 4, 5, { vars: 3, sw: 24 }, (g, W, H, v, r) => { const c = hex('66625b'); for (let i = 0; i < 3; i++) { const x = 8 + r() * 8, y = 9 + r() * 4; blob(g, round(x), round(y) + 2, 6, 5, shade(c, .58), i + v, .5); blob(g, round(x), round(y), 6, 4, c, i + v * 3, .6); blob(g, round(x - 2), round(y - 1), 3, 2, shade(c, 1.3), i, .7); } });
defObj('hay', 2, 2, 4, 5, { vars: 2 }, (g, W, H, v, r) => { const c = hex('8d7436'); box(g, 1, 3, 30, 17, 14, c); for (let i = 0; i < 70; i++) R(g, 1 + r() * 27, 4 + r() * 29, 3, 1, shade(c, .7 + r() * .7)); R(g, 9, 3, 1, 31, hex('4d3a1a')); R(g, 22, 3, 1, 31, hex('4d3a1a')); });
defObj('lamp', 1, 1, 44, 1, { light: [8, -26, 110, '255,196,120', .85], thin: 1 }, (g, W, H) => { R(g, 7, 10, 2, 48, K.dsteel); R(g, 7, 10, 1, 48, K.steel); R(g, 5, 56, 6, 3, K.iron); R(g, 3, 6, 10, 4, K.iron); R(g, 4, 10, 8, 2, hex('e6c27a')); R(g, 4, 5, 8, 1, K.dsteel); });
defObj('lampOff', 1, 1, 44, 1, { thin: 1 }, (g, W, H) => { R(g, 7, 10, 2, 48, K.dsteel); R(g, 7, 10, 1, 48, K.steel); R(g, 5, 56, 6, 3, K.iron); R(g, 3, 6, 10, 4, K.iron); R(g, 4, 10, 8, 2, hex('4a4a44')); });
defObj('pole', 1, 1, 56, 1, { thin: 1 }, (g, W, H) => { R(g, 6, 2, 3, 69, K.dwood); R(g, 6, 2, 1, 69, K.wood); R(g, 0, 8, 16, 3, K.dwood); R(g, 1, 6, 2, 3, K.white); R(g, 13, 6, 2, 3, K.white); R(g, 5, 15, 5, 2, K.dwood); });
defObj('hydrant', 1, 1, 2, 1, { thin: 1 }, (g) => { R(g, 5, 6, 6, 10, K.red); R(g, 6, 4, 4, 2, K.red); R(g, 3, 9, 10, 3, K.dred); R(g, 6, 6, 1, 9, shade(K.red, 1.4)); R(g, 4, 16, 8, 2, K.dred); });
defObj('mailbox', 1, 1, 6, 1, { thin: 1, cont: 'mail' }, (g) => { R(g, 7, 10, 2, 11, K.dwood); box(g, 3, 3, 10, 4, 5, K.navy); R(g, 12, 5, 2, 3, K.red); });
defObj('bench', 2, 1, 2, 1, {}, (g) => { box(g, 1, 3, 30, 2, 4, K.wood); box(g, 1, 9, 30, 5, 2, shade(K.wood, 1.15)); R(g, 3, 15, 2, 3, K.iron); R(g, 27, 15, 2, 3, K.iron); });
defObj('sign', 1, 1, 22, 1, { vars: 3, sw: 32, thin: 1 }, (g, W, H, v) => { const c = [hex('3d5a48'), K.dred, K.navy][v]; R(g, 15, 15, 2, 22, K.dsteel); R(g, 2, 1, 28, 15, c); R(g, 2, 1, 28, 1, shade(c, 1.6)); R(g, 6, 5, 17, 2, K.bone); R(g, 6, 10, 12, 2, K.bone); blob(g, 25, 11, 3, 3, K.rust, v); });
defObj('sandbag', 2, 1, 6, 5, { low: 1 }, (g) => { for (const [x, y] of [[0, 11], [11, 12], [21, 11], [5, 5], [16, 5]]) { box(g, x, y, 11, 5, 4, hex('786a4c')); R(g, x + 2, y + 2, 6, 1, hex('5a4e38')); } });
defObj('jersey', 2, 1, 4, 5, { low: 1 }, (g) => { box(g, 0, 5, 32, 5, 9, hex('75736c')); R(g, 1, 13, 30, 2, hex('8c6c28')); for (let i = 0; i < 4; i++) R(g, 3 + i * 8, 13, 3, 2, K.black); });
defObj('barricade', 2, 1, 8, 5, { low: 1 }, (g) => { R(g, 2, 4, 3, 19, K.dwood); R(g, 27, 4, 3, 19, K.dwood); box(g, 0, 6, 32, 2, 4, K.pine); box(g, 0, 14, 32, 2, 4, K.wood); for (let i = 0; i < 5; i++) R(g, 2 + i * 7, 8, 3, 4, K.red); R(g, 12, 2, 2, 20, K.pine); });
defObj('tires', 1, 1, 8, 5, { low: 1 }, (g) => { for (const y of [14, 8, 2]) { R(g, 2, y, 12, 8, K.black); R(g, 1, y + 2, 14, 4, K.black); R(g, 3, y + 1, 10, 4, hex('38393d')); R(g, 5, y + 2, 6, 2, hex('151618')); } });
defObj('cone', 1, 1, 0, 0, { thin: 1 }, (g) => { R(g, 3, 13, 10, 2, hex('8a3f1c')); R(g, 5, 7, 6, 6, K.orange); R(g, 6, 4, 4, 3, K.bone); R(g, 7, 1, 2, 3, K.orange); });
defObj('grave', 1, 1, 6, 5, { vars: 3 }, (g, W, H, v) => { const c = hex('72726b'); if (v < 2) { R(g, 3, 3, 10, 17, shade(c, .8)); R(g, 4, 1, 8, 19, c); R(g, 4, 1, 8, 1, shade(c, 1.3)); R(g, 6, 6, 4, 1, K.black); R(g, 5, 9, 6, 1, shade(c, .6)); R(g, 5, 11, 5, 1, shade(c, .6)); } else { R(g, 6, 1, 4, 19, c); R(g, 2, 5, 12, 4, c); R(g, 6, 1, 1, 18, shade(c, 1.3)); } });
defObj('tent', 3, 3, 4, 3, { vars: 3, cont: 'duffel' }, (g, W, H, v) => { const c = [K.olive, hex('6b5843'), K.navy][v]; for (let y = 0; y < 46; y++) { const k = min(1, (y + 8) / 40); R(g, 24 - 23 * k, 3 + y, 23 * k, 1, shade(c, 1.2 - y * .004)); R(g, 24, 3 + y, 23 * k, 1, shade(c, .76 - y * .003)); } for (let y = 0; y < 22; y++) R(g, 24 - y * .36, 27 + y, y * .72 + 1, 1, K.black); R(g, 23, 3, 2, 24, shade(c, .5)); });
defObj('campfire', 1, 1, 0, 0, { light: [8, 6, 92, '255,150,70', .9], fire: 1 }, (g) => { for (const [x, y] of [[1, 9], [4, 12], [9, 12], [12, 9], [3, 5], [10, 5]]) { R(g, x, y, 4, 3, hex('66625a')); R(g, x, y, 3, 1, hex('86827a')); } R(g, 5, 7, 7, 4, hex('24140d')); R(g, 6, 9, 5, 1, K.orange); });
defObj('burnbarrel', 1, 1, 8, 5, { light: [8, 2, 80, '255,150,70', .85], fire: 1 }, (g) => { const c = hex('3b3532'); R(g, 2, 4, 12, 18, c); R(g, 3, 3, 10, 20, c); R(g, 4, 3, 8, 3, hex('1a0f0a')); R(g, 5, 4, 6, 1, K.orange); R(g, 2, 11, 12, 1, shade(c, .6)); for (let i = 0; i < 4; i++) R(g, 4 + i * 3, 14, 1, 2, K.orange); blob(g, 8, 18, 3, 3, K.rust, 4); });
defObj('gaspump', 1, 1, 20, 5, {}, (g) => { box(g, 1, 0, 14, 5, 29, K.red); R(g, 3, 8, 10, 8, K.cream); R(g, 4, 10, 8, 2, K.black); R(g, 4, 13, 6, 1, K.black); R(g, 3, 19, 10, 12, shade(K.red, .6)); R(g, 14, 10, 2, 14, K.black); });
defObj('container', 6, 2, 16, 7, { vars: 4, cont: null }, (g, W, H, v) => { const c = [K.rust, K.blue, K.green, hex('8b8470')][v]; box(g, 0, 0, 96, 22, 26, c); for (let i = 0; i < 24; i++) { R(g, 2 + i * 4, 2, 1, 19, shade(c, .92)); R(g, 2 + i * 4, 24, 2, 23, shade(c, .58)); } R(g, 30, 30, 30, 9, shade(c, 1.5)); R(g, 33, 33, 24, 3, shade(c, .62)); blob(g, 76, 38, 9, 6, K.rust, v); blob(g, 14, 10, 8, 6, K.rust, v + 6); R(g, 0, 22, 96, 1, shade(c, 1.3)); });
defObj('watertank', 2, 2, 14, 5, {}, (g) => { const c = K.blue; R(g, 2, 6, 28, 38, shade(c, .72)); R(g, 1, 10, 30, 30, shade(c, .8)); R(g, 2, 2, 28, 14, shade(c, 1.22)); R(g, 6, 4, 20, 9, shade(c, .92)); R(g, 4, 17, 2, 24, shade(c, 1.35)); R(g, 25, 17, 4, 24, shade(c, .55)); R(g, 1, 24, 30, 1, shade(c, .45)); R(g, 1, 34, 30, 1, shade(c, .45)); blob(g, 20, 30, 5, 5, K.rust, 5); });
defObj('watchtower', 2, 2, 46, 5, { sw: 40 }, (g, W, H) => { for (const x of [3, 33]) { R(g, x, 26, 3, 50, K.dwood); R(g, x, 26, 1, 50, K.wood); } for (let i = 0; i < 44; i++) { R(g, 5 + i * .66, 32 + i, 2, 1, K.dwood); R(g, 33 - i * .66, 32 + i, 2, 1, shade(K.dwood, .8)); } box(g, 0, 8, 40, 14, 8, K.wood); R(g, 0, 22, 40, 1, K.dwood); box(g, 0, 0, 40, 4, 3, K.dsteel); R(g, 2, 7, 2, 4, K.dwood); R(g, 36, 7, 2, 4, K.dwood); for (let i = 0; i < 6; i++) R(g, 2 + i * 7, 23, 1, 7, K.dwood); });
defObj('heli', 5, 4, 8, 7, { cont: 'milcrate' }, (g, W, H, v, r) => { const c = hex('454b38'); for (let i = 0; i < 78; i++) { R(g, 1 + i, 60 - i * .68, 2, 1, K.iron); R(g, 1 + i, 8 + i * .68, 2, 1, shade(K.iron, .8)); } blob(g, 34, 36, 22, 13, shade(c, .6), 3, .2); blob(g, 34, 33, 22, 13, c, 3, .2); R(g, 52, 28, 26, 7, c); R(g, 52, 28, 26, 1, shade(c, 1.4)); R(g, 72, 18, 5, 12, c); blob(g, 22, 31, 9, 7, K.glass, 5, .2); R(g, 17, 28, 6, 1, K.glint); blob(g, 44, 38, 8, 5, K.black, 9, .9); blob(g, 60, 31, 4, 3, K.rust, 2); R(g, 30, 22, 8, 3, K.iron); });
defObj('supply', 2, 2, 4, 5, { cont: 'supply', light: [16, 4, 96, '255,80,60', .7] }, (g) => { box(g, 1, 3, 30, 16, 15, hex('8a5a24')); R(g, 1, 10, 30, 2, hex('c8b27a')); R(g, 14, 3, 3, 31, hex('c8b27a')); R(g, 19, 23, 9, 7, K.bone); R(g, 22, 24, 3, 5, K.red); R(g, 20, 26, 7, 2, K.red); R(g, 4, 1, 3, 4, hex('d8402e')); });
// ---------------------------------------------------------------- shelter
defObj('sBed', 2, 3, 2, 1, { use: 'bed' }, (g) => { box(g, 1, 0, 30, 4, 6, K.dsteel); box(g, 2, 8, 28, 36, 5, hex('8f8a7c')); R(g, 8, 10, 16, 8, K.white); R(g, 8, 17, 16, 1, shade(K.white, .7)); R(g, 2, 21, 28, 23, K.green); R(g, 2, 21, 28, 3, shade(K.green, 1.5)); R(g, 2, 44, 28, 5, shade(K.green, .66)); R(g, 8, 30, 14, 1, shade(K.green, .7)); });
defObj('stash', 2, 1, 10, 1, { use: 'stash' }, (g) => { box(g, 0, 1, 32, 10, 14, K.olive); R(g, 0, 13, 32, 2, shade(K.olive, .5)); R(g, 13, 11, 6, 6, K.brass); R(g, 15, 13, 2, 3, K.black); R(g, 4, 1, 3, 24, K.dsteel); R(g, 25, 1, 3, 24, K.dsteel); R(g, 9, 19, 14, 4, hex('a59d74')); R(g, 10, 20, 12, 1, K.olive); });
defObj('board', 2, 1, 18, 1, { use: 'board', light: [16, 8, 50, '255,200,130', .4] }, (g) => { R(g, 3, 6, 3, 28, K.dwood); R(g, 26, 6, 3, 28, K.dwood); R(g, 0, 0, 32, 23, K.wood); R(g, 2, 2, 28, 19, hex('6f5a3a')); R(g, 4, 4, 9, 8, K.paper); R(g, 5, 6, 6, 1, K.dsteel); R(g, 5, 9, 5, 1, K.dsteel); R(g, 15, 5, 8, 6, shade(K.paper, .9)); R(g, 8, 14, 9, 6, K.paper); R(g, 20, 13, 7, 7, hex('b8a35a')); R(g, 8, 4, 1, 1, K.red); R(g, 19, 5, 1, 1, K.red); R(g, 12, 14, 1, 1, K.red); R(g, 23, 13, 1, 1, K.red); });
defObj('radio', 2, 1, 14, 1, { use: 'radio', light: [16, 8, 36, '110,220,150', .4] }, (g) => { box(g, 0, 10, 32, 8, 11, K.wood); box(g, 5, 2, 22, 5, 9, K.olive); R(g, 7, 9, 8, 5, hex('6fc08a')); R(g, 8, 11, 6, 1, hex('2a5a3c')); R(g, 18, 9, 3, 3, K.black); R(g, 23, 9, 3, 3, K.black); R(g, 24, 0, 1, 4, K.steel); R(g, 2, 22, 28, 5, shade(K.wood, .45)); });
defObj('upbench', 3, 1, 14, 1, { use: 'bench' }, (g) => { box(g, 0, 6, 48, 10, 12, K.dsteel); R(g, 3, 0, 20, 9, K.wood); R(g, 5, 2, 3, 5, K.steel); R(g, 11, 2, 9, 2, K.black); R(g, 13, 4, 2, 3, K.black); R(g, 28, 8, 14, 3, K.black); R(g, 31, 11, 3, 3, K.wood); R(g, 6, 11, 10, 3, K.red); R(g, 3, 19, 42, 6, shade(K.dsteel, .5)); R(g, 20, 20, 8, 4, K.must); });
defObj('garage', 3, 1, 16, 1, { use: 'garage', light: [24, 8, 60, '150,210,240', .45] }, (g) => { box(g, 0, 8, 48, 10, 14, K.dsteel); R(g, 2, 10, 44, 2, shade(K.dsteel, 1.3)); box(g, 2, 0, 20, 9, 9, hex('b0302a')); R(g, 4, 2, 16, 1, shade(hex('b0302a'), .6)); R(g, 4, 5, 16, 1, shade(hex('b0302a'), .6)); R(g, 10, 3, 4, 1, K.brass); R(g, 27, 3, 16, 3, K.black); R(g, 28, 2, 5, 5, K.steel); R(g, 30, 3, 2, 3, K.black); R(g, 40, 2, 4, 5, K.steel); R(g, 6, 24, 9, 9, K.black); R(g, 8, 26, 5, 5, hex('3a3a40')); R(g, 34, 24, 9, 9, K.black); R(g, 36, 26, 5, 5, hex('3a3a40')); });
defObj('stall', 3, 2, 12, 1, { vars: 4, use: 'trader' }, (g, W, H, v) => {
  const c = [K.dred, K.teal, K.olive, hex('4b2b4a')][v];
  R(g, 1, 8, 2, 34, K.dwood); R(g, 45, 8, 2, 34, K.dwood);
  box(g, 0, 26, 48, 9, 8, K.wood); R(g, 0, 37, 48, 1, K.dwood);
  for (let i = 0; i < 8; i++) R(g, i * 6, 0, 6, 9, i & 1 ? c : K.cream); R(g, 0, 9, 48, 2, shade(c, .6)); for (let i = 0; i < 8; i++) R(g, i * 6 + 1, 11, 4, 2, i & 1 ? shade(c, .8) : shade(K.cream, .8));
  if (v === 0) { R(g, 5, 27, 6, 5, K.green); R(g, 14, 28, 5, 4, K.must); R(g, 24, 27, 4, 6, K.blue); R(g, 33, 28, 8, 4, K.pine); }
  if (v === 1) { R(g, 6, 28, 8, 5, K.white); R(g, 9, 29, 2, 3, K.red); R(g, 8, 30, 4, 1, K.red); R(g, 20, 27, 3, 6, K.teal); R(g, 26, 27, 3, 6, K.must); R(g, 34, 28, 6, 4, K.white); }
  if (v === 2) { R(g, 4, 29, 16, 2, K.iron); R(g, 8, 31, 3, 2, K.wood); R(g, 24, 28, 14, 2, K.dsteel); R(g, 27, 30, 3, 3, K.iron); R(g, 40, 28, 4, 5, K.olive); }
  if (v === 3) { R(g, 5, 28, 5, 5, K.brass); R(g, 13, 27, 6, 6, hex('7a5aa0')); R(g, 23, 28, 5, 4, hex('4f9a52')); R(g, 31, 28, 5, 4, K.yellow); R(g, 39, 27, 4, 6, K.dsteel); }
});
defObj('turret', 1, 1, 10, 5, { turret: 1 }, (g) => { box(g, 1, 12, 14, 6, 8, hex('6e6b62')); R(g, 4, 7, 8, 8, K.dsteel); R(g, 5, 6, 6, 3, K.steel); R(g, 3, 20, 10, 1, K.yellow); });
defObj('floodlight', 1, 1, 30, 1, { thin: 1, light: [8, -14, 150, '255,236,190', .95] }, (g) => { R(g, 7, 8, 2, 36, K.dsteel); R(g, 4, 42, 8, 3, K.iron); box(g, 2, 0, 12, 3, 6, K.iron); R(g, 3, 4, 10, 4, hex('f0e2b0')); });
defObj('flag', 1, 1, 40, 1, { thin: 1 }, (g) => { R(g, 7, 2, 2, 53, K.steel); R(g, 9, 3, 7, 9, K.dred); R(g, 9, 3, 7, 1, shade(K.dred, 1.4)); R(g, 11, 6, 3, 3, K.bone); R(g, 5, 53, 6, 3, K.iron); });
const PLOTS = {
  garden(g, lv) { box(g, 1, 6, 62, 37, 4, K.dwood); R(g, 3, 8, 58, 33, hex('35271b')); for (let y = 0; y < 4; y++) { for (let x = 0; x < 58; x++) R(g, 3 + x, 11 + y * 8 + (hash2(x, y) & 1), 1, 4, (hash2(x, y) & 7) < 3 ? hex('47362a') : hex('2e2118')); for (let x = 0; x < 7; x++) { const X = 6 + x * 8 + (hash2(x, y) & 3), Y = 8 + y * 8; R(g, X + 1, Y - 1, 2, 6, hex('4f6a2e')); R(g, X - 1, Y, 6, 2, hex('6d8a3c')); R(g, X, Y + 3, 5, 1, hex('5b7734')); if (hash2(x, y + 9) % 3 === 0) R(g, X + 3, Y + 2, 2, 2, hex('b5442c')); } } },
  water(g) { for (const x of [3, 34]) { R(g, x, 12, 27, 33, shade(K.blue, .7)); R(g, x - 1, 16, 29, 25, shade(K.blue, .82)); R(g, x, 9, 27, 11, shade(K.blue, 1.25)); R(g, x + 4, 11, 19, 7, hex('1f3d48')); R(g, x + 6, 13, 9, 1, hex('6f9aa3')); R(g, x + 2, 22, 2, 20, shade(K.blue, 1.4)); R(g, x + 21, 22, 4, 21, shade(K.blue, .5)); R(g, x, 30, 27, 1, shade(K.blue, .45)); } R(g, 1, 1, 62, 6, K.steel); R(g, 1, 6, 62, 2, shade(K.steel, .5)); R(g, 15, 8, 2, 3, K.dsteel); R(g, 46, 8, 2, 3, K.dsteel); },
  scrap(g) { const r = RNG(5); for (let i = 0; i < 46; i++) { const a = r() * TAU, q = sqrt(r()), x = 30 + cos(a) * q * 26, y = 26 + sin(a) * q * 12 - (1 - q) * 12; const w = r.int(4, 12), h = r.int(3, 7), c = r.pick([K.rust, K.steel, K.dsteel, K.rust, K.must, K.black, K.teal]); box(g, round(x - w / 2), round(y), w, h, 3, c); } R(g, 54, 4, 3, 40, K.must); R(g, 38, 3, 20, 3, K.must); R(g, 40, 6, 1, 10, K.black); R(g, 38, 16, 6, 4, K.steel); },
  generator(g) { box(g, 3, 10, 58, 14, 18, K.must); R(g, 7, 13, 18, 9, K.black); for (let i = 0; i < 4; i++) R(g, 8, 14 + i * 2, 16, 1, K.dsteel); R(g, 30, 12, 10, 10, K.dsteel); R(g, 32, 14, 6, 6, K.black); R(g, 48, 1, 5, 16, K.dsteel); R(g, 48, 1, 5, 2, K.black); R(g, 8, 28, 18, 10, K.dsteel); for (let i = 0; i < 4; i++) R(g, 10 + i * 4, 30, 2, 6, K.black); R(g, 36, 28, 20, 10, hex('2d2f31')); R(g, 39, 30, 4, 4, hex('9bd06a')); R(g, 45, 30, 4, 4, hex('c8432f')); R(g, 51, 30, 3, 4, K.must); },
  workshop(g) { box(g, 1, 12, 62, 14, 17, K.wood); R(g, 1, 0, 62, 11, K.dwood); for (let i = 0; i < 6; i++) { R(g, 6 + i * 10, 2, 2, 8, K.steel); R(g, 4 + i * 10, 2, 6, 3, i & 1 ? K.red : K.dsteel); } R(g, 5, 14, 13, 9, K.dsteel); R(g, 7, 16, 5, 5, K.steel); R(g, 23, 17, 16, 3, K.black); R(g, 27, 20, 3, 4, K.wood); R(g, 44, 14, 14, 10, K.paper); R(g, 46, 17, 9, 1, K.navy); R(g, 46, 20, 7, 1, K.navy); R(g, 5, 30, 18, 10, shade(K.wood, .5)); R(g, 42, 30, 16, 10, shade(K.wood, .5)); }
};
for (const k in PLOTS) defObj('plot_' + k, 4, 3, 0, 5, { use: 'plot', plot: k, light: k === 'generator' ? [32, 20, 70, '255,196,120', .5] : null }, g => PLOTS[k](g));
defObj('plot_empty', 4, 3, 0, 0, { use: 'plot', flat: 1, outline: false, grit: .25 }, (g) => { for (let i = 0; i < 8; i++) { R(g, i * 8, 0, 5, 2, K.dwood); R(g, i * 8, 46, 5, 2, K.dwood); } for (let i = 0; i < 6; i++) { R(g, 0, i * 8, 2, 5, K.dwood); R(g, 62, i * 8, 2, 5, K.dwood); } R(g, 30, 14, 3, 22, K.wood); R(g, 20, 10, 24, 12, K.pine); R(g, 23, 13, 16, 1, K.dwood); R(g, 23, 17, 12, 1, K.dwood); });

// ---------------------------------------------------------------- ground decals (baked into the ground)
const DECAL = {};
function decal(name, w, h, vars, draw, o = {}) { DECAL[name] = []; for (let v = 0; v < vars; v++) { const c = cv(w, h); draw(c.g, RNG(v * 13 + w * h + 3), v); DECAL[name].push(finish(c, { grit: o.grit === undefined ? .18 : o.grit, seed: v + w, outline: !!o.outline })); } }
decal('stones', 18, 14, 4, (g, r) => { for (let i = 0; i < 7; i++) { const x = r.int(1, 13), y = r.int(1, 10), w = r.int(2, 4); R(g, x, y + 1, w, 2, hex('2f2a25')); R(g, x, y, w, 2, hex('77706a')); R(g, x, y, w - 1, 1, hex('948d84')); } });
decal('tuft', 12, 10, 6, (g, r, v) => { const c = v % 3 === 0 ? [hex('6f5d22'), hex('8a7428'), hex('a08a30')] : [hex('4a4a2a'), hex('5d5a33'), hex('6e6a3a')]; for (let i = 0; i < 5; i++) { const x = 1 + i * 2 + r.int(0, 1), h = r.int(2, 6); R(g, x, 9 - h, 1, h, c[r.int(0, 2)]); if (r.chance(.4)) R(g, x + (r.chance(.5) ? 1 : -1), 9 - h, 1, 1, c[2]); } }, { grit: .05 });
decal('weed', 22, 18, 5, (g, r, v) => { const c = (v < 3 ? RP.straw : RP.leaf).c; for (let i = 0; i < 16; i++) { const a = r() * TAU, q = r() * 8, x = 11 + cos(a) * q, y = 9 + sin(a) * q * .8; R(g, x, y, 2, 1, c[r.int(0, 2)]); R(g, x + 1, y - 1, 2, 1, c[r.int(1, 3)]); } for (let i = 0; i < 5; i++) R(g, r.int(4, 17), r.int(3, 14), 1, 1, hex('2a2416')); });
decal('leaves', 20, 16, 4, (g, r) => { for (let i = 0; i < 11; i++) R(g, r.int(0, 17), r.int(0, 14), r.int(1, 2), 1, RP.leaf.c[r.int(0, 3)]); });
decal('paper', 14, 12, 3, (g, r) => { for (let i = 0; i < 3; i++) { const x = r.int(0, 8), y = r.int(0, 8); R(g, x, y, r.int(3, 5), r.int(2, 4), hex('99937f')); R(g, x + 1, y + 1, 2, 1, hex('6a6558')); } });
decal('crack', 28, 20, 4, (g, r) => { let x = 2, y = r.int(4, 14); for (let i = 0; i < 24; i++) { R(g, x, y, 1, 1, hex('1c1c1e')); x++; if (r() < .6) y += r() < .5 ? 1 : -1; if (r() < .2) R(g, x, y + 1, 1, 3, hex('1c1c1e')); } }, { grit: 0 });
decal('oil', 26, 18, 3, (g, r, v) => { blob(g, 13, 9, 9, 6, hex('1d1c1f'), v + 2, .6); blob(g, 11, 8, 4, 2, hex('2a2a30'), v + 5, .6); });
decal('blood', 28, 22, 6, (g, r, v) => { blob(g, 14, 11, 9, 7, RP.blood.c[1], v, .7); blob(g, 13, 10, 6, 4, RP.blood.c[2], v + 4, .8); for (let i = 0; i < 10; i++) R(g, r.int(1, 25), r.int(1, 19), 1 + (r() < .3), 1, RP.blood.c[2]); });
decal('bloodS', 12, 10, 4, (g, r, v) => { blob(g, 6, 5, 4, 3, RP.blood.c[2], v + 9, .9); for (let i = 0; i < 4; i++) R(g, r.int(0, 10), r.int(0, 8), 1, 1, RP.blood.c[2]); });
decal('trail', 12, 40, 3, (g, r) => { for (let y = 0; y < 38; y++) { if (r() < .8) R(g, 3 + (r() < .3), y, 2, 1, RP.blood.c[1]); if (r() < .7) R(g, 8 - (r() < .3), y, 2, 1, RP.blood.c[1]); } });
decal('debris', 22, 16, 4, (g, r) => { for (let i = 0; i < 9; i++) { const c = r.pick([hex('5d5a53'), hex('49382a'), hex('6b6860'), hex('3f4a55')]); const x = r.int(0, 17), y = r.int(0, 12); R(g, x, y + 1, r.int(2, 5), 2, hex('221f1c')); R(g, x, y, r.int(2, 5), r.int(1, 2), c); } });
decal('manhole', 16, 16, 1, (g) => { R(g, 3, 1, 10, 14, hex('2a2b2d')); R(g, 1, 3, 14, 10, hex('2a2b2d')); R(g, 3, 3, 10, 10, hex('454647')); for (let i = 0; i < 4; i++) R(g, 4, 4 + i * 2, 8, 1, hex('2a2b2d')); });
decal('rug', 60, 40, 4, (g, r, v) => { const c = [hex('5e2f2a'), hex('344a55'), hex('5a5230'), hex('4a3350')][v]; R(g, 0, 0, 60, 40, shade(c, .7)); R(g, 2, 2, 56, 36, c); R(g, 5, 5, 50, 30, shade(c, 1.25)); R(g, 7, 7, 46, 26, c); for (let i = 0; i < 6; i++) R(g, 11 + i * 7, 17 - (i % 2) * 3, 4, 7, shade(c, 1.45)); for (let i = 0; i < 30; i++) R(g, i * 2, 0, 1, 1, shade(c, 1.5)), R(g, i * 2, 39, 1, 1, shade(c, 1.5)); });
decal('bones', 20, 14, 3, (g, r, v) => { R(g, 3, 6, 9, 2, K.bone); R(g, 2, 5, 2, 4, K.bone); R(g, 11, 5, 2, 4, K.bone); R(g, 13, 2, 5, 5, K.bone); R(g, 14, 4, 1, 1, K.black); R(g, 16, 4, 1, 1, K.black); R(g, 6, 10, 6, 1, shade(K.bone, .8)); blob(g, 9, 8, 6, 3, RP.blood.c[0], v, .9); R(g, 3, 6, 9, 2, K.bone); }, { outline: true });
decal('puddle', 30, 20, 3, (g, r, v) => { blob(g, 15, 10, 12, 7, hex('1c2a30'), v + 3, .5); blob(g, 13, 9, 7, 3, hex('2c4048'), v + 6, .6); R(g, 9, 7, 5, 1, hex('5a7880')); });
decal('pallet', 30, 30, 2, (g, r, v) => { for (let i = 0; i < 5; i++) { R(g, 0, 1 + i * 6, 30, 4, K.pine); R(g, 0, 4 + i * 6, 30, 1, shade(K.pine, .5)); } R(g, 2, 0, 3, 30, shade(K.pine, .7)); R(g, 25, 0, 3, 30, shade(K.pine, .7)); R(g, 13, 0, 3, 30, shade(K.pine, .7)); }, { outline: true });
decal('tyre', 40, 12, 2, (g, r) => { for (let x = 0; x < 40; x++) { if (r() < .8) R(g, x, 2 + sin(x / 9) * 1.5, 1, 2, hex('1a1a1c')); if (r() < .8) R(g, x, 8 + sin(x / 9) * 1.5, 1, 2, hex('1a1a1c')); } }, { grit: 0 });
decal('ash', 26, 18, 2, (g, r, v) => { blob(g, 13, 9, 10, 6, hex('1f1b1a'), v + 7, .8); for (let i = 0; i < 8; i++) R(g, r.int(3, 22), r.int(3, 14), 2, 1, hex('4a4441')); });
