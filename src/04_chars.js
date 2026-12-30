// ===================================================================== people and zombies, drawn as character grids
const FW = 20, FH = 26, FOOTX = 10, FOOTY = 24;
const CG = {
  fHead: ['...hhhhhh...', '..hhhhhhhh..', '..hHhhhhhH..', '..hsssssSH..', '..ssksskSS..', '..sssssssS..', '...ssmmsS...'],
  bHead: ['...hhhhhh...', '..hhhhhhhh..', '..hhhhhhhH..', '..hhhhhhhH..', '..hhhhhhHH..', '..shhhhHHS..', '...sSSSSS...'],
  sHead: ['...hhhhhh...', '..hhhhhhhh..', '..hhhhhhhss.', '..hhhhHssss.', '..hhhHssksS.', '...hsssssss.', '....sssmmS..'],
  fTorso: ['..ltttttTT..', '.alttttttTA.', '.alttttttTA.', '.alttttttTA.', '.sltttttTTS.', '..ltttttTT..', '..gggggggG..'],
  sTorso: ['....tttT....', '...ltttTT...', '...ltaaTT...', '...ltaaTT...', '...ltssTT...', '...ltttTT...', '...ggggGG...'],
  fLegs: ['..pppPpppP..', '..pppPpppP..', '..ppp..ppP..', '..ppp..ppP..', '..bbb..bbB..'],
  fStepL: ['..pppPpppP..', '..ppp..ppP..', '..bbb..ppP..', '.......bbB..'],
  fStepR: ['..pppPpppP..', '..ppp..ppP..', '..ppp..bbB..', '..bbb.......'],
  sLegs: ['...pppPP....', '...pppPP....', '....ppP.....', '....ppP.....', '....bbbB....'],
  sStride: ['..pppPPp....', '..pp..Ppp...', '.pp....Pp...', '.bb....bbb..'],
  zArmF: ['............', '.a........A.', '.ss......SS.', '..ss....SS..', '..ss....SS..', '..sk....kS..'],
  zArmS: ['............', '......aassss', '......AASSSk', '............'],
  crawlS: ['...........hhhh.', '.r...ttttthhhss.', 'rpppttttttthsks.', '.rPPtTTTTTsssmm.', '....r....ssS.sss', '............ss.k'],
  crawlF: ['....rppr....', '....pPPp....', '...ltttTT...', '...ltttTT...', '..slttTTTS..', '..shhhhhhS..', '..shsssshS..', '..sskssksS..', '..s.smms.S..', '..k......k..'],
  crawlB: ['..k......k..', '..s.hhhh.S..', '..shhhhhhS..', '..shhhhhHS..', '..slttTTTS..', '...ltttTT...', '...ltttTT...', '....pPPp....', '....rppr....', '.....rr.....']
};
function charPal(o) {
  const sk = o.skin, hr = o.hair || sk, st = o.shirt, pt = o.pants, bt = o.boots || hex('1f1b1a'), sl = o.sleeve || st;
  return { h: hr, H: shade(hr, .72), s: sk, S: shade(sk, .76), k: o.eye || hex('1c1416'), m: o.mouth || shade(sk, .6), t: st, T: shade(st, .72), l: shade(st, 1.22), a: shade(sl, 1.05), A: shade(sl, .7), p: pt, P: shade(pt, .7), b: bt, B: shade(bt, .7), g: o.belt || shade(pt, .6), G: shade(o.belt || shade(pt, .6), .7), r: RP.blood.c[2], R: RP.blood.c[3], v: o.vest || st, V: shade(o.vest || st, .72), u: shade(o.vest || st, 1.3), e: o.helm || hr, E: shade(o.helm || hr, .7), f: shade(o.helm || hr, 1.35), n: o.mask || sk, N: shade(o.mask || sk, .72), c: o.pack || st, C: shade(o.pack || st, .7), d: shade(o.pack || st, 1.3), w: hex('d9d2a8'), x: hex('5f7880'), y: hex('a9c0c6'), q: o.trim || hex('b9b4a6') };
}
const put = (grid, rows, y0, x0 = 0) => { for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) { const ch = rows[j][i]; if (ch !== '.') { const y = y0 + j, x = x0 + i; if (grid[y] && x >= 0 && x < grid[y].length) grid[y][x] = ch === '_' ? '.' : ch; } } };
function charFrame(o, dir, f) {
  const step = f === 1 || f === 3, grid = []; for (let j = 0; j < 20; j++) grid.push('............'.split(''));
  const by = step ? 1 : 0;
  if (o.crawl) { const rows = dir === 1 ? CG.crawlS : dir === 0 ? CG.crawlF : CG.crawlB; const g2 = []; for (let j = 0; j < 20; j++) g2.push('................'.split('')); put(g2, rows, dir === 1 ? 13 : 9, dir === 1 ? (step ? 1 : 0) : 2); if (step && dir !== 1) { g2[dir === 0 ? 18 : 9][4] = '.'; } return g2; }
  put(grid, dir === 0 ? CG.fHead : dir === 2 ? CG.bHead : CG.sHead, by);
  let torso = (dir === 1 ? CG.sTorso : CG.fTorso).map(r => r.split(''));
  if (o.noArms || o.z) { if (dir === 1) { for (const j of [2, 3, 4]) { torso[j][5] = 't'; torso[j][6] = 'T'; } } else if (o.noArms || dir === 0) for (let j = 1; j < 5; j++) { torso[j][1] = '.'; torso[j][10] = '.'; } }
  put(grid, torso.map(r => r.join('')), 7 + by);
  if (o.vest) { if (dir === 1) put(grid, ['...uvvVV', '...vvvVV', '...vVvVV', '...vvvVV'], 8 + by); else put(grid, ['..uvvvvvVV', '..vvvvvvVV', '..vVvvVvVV', '..vvvvvvVV'], 8 + by); if (dir === 0) { grid[10 + by][5] = 'V'; grid[9 + by][6] = 'V'; } }
  if (o.pack) { if (dir === 2) put(grid, ['...dcccCC', '...ccccCC', '...cCCcCC', '...ccccCC', '....CCCC'], 8 + by); else if (dir === 1) put(grid, ['.dc', '.cc', '.cC', '.CC'], 8 + by, 0); else { grid[8 + by][3] = 'C'; grid[9 + by][3] = 'C'; grid[8 + by][8] = 'C'; grid[9 + by][8] = 'C'; } }
  if (o.tie && dir === 0) put(grid, ['.....qq', '.....rR', '.....r', '.....r'], 7 + by);
  if (o.apron && dir !== 2) put(grid, dir === 0 ? ['...qqqqqq', '...qqqqqq', '...qqqqqq'] : ['....qqq', '....qqq', '....qqq'], 10 + by);
  if (o.cross && dir === 0) put(grid, ['.......r', '......rrr', '.......r'], 8 + by);
  if (o.z) { if (dir === 0) put(grid, CG.zArmF, 7 + by + (f === 2 ? 1 : 0)); else if (dir === 1) put(grid, CG.zArmS, 7 + by + (f & 1)); }
  // legs
  if (dir === 1) { if (step) { let rows = CG.sStride; if (f === 3) rows = rows.map(r => r.replace(/[pP]/g, c => c === 'p' ? 'P' : 'p')); put(grid, rows, 15); } else put(grid, CG.sLegs, 14); }
  else if (step) put(grid, f === 1 ? CG.fStepL : CG.fStepR, 15); else put(grid, CG.fLegs, 14);
  if (o.gown) for (let j = 14; j < 18; j++) for (let i = 0; i < 12; i++) if (grid[j][i] === 'p' || grid[j][i] === 'P' || (dir !== 1 && j < 17 && (i === 5 || i === 6) && grid[j][i] === '.')) grid[j][i] = grid[j][i] === 'P' ? 'T' : 't';
  // head gear
  const hy = by;
  if (o.long) { if (dir === 0) put(grid, ['.h........H', '.h........H', '.h........H', '.h........H', '.H........H', '.H........H'], hy + 2); else if (dir === 2) put(grid, ['..hhhhhhhH', '..hhhhhhHH', '..hhhHhhHH', '...hhHhHH', '...hH.hH'], hy + 5); else put(grid, ['.hh', '.hhh', '.hhH', '.hhH', '.hH', '.hH', '..H'], hy + 3); }
  if (o.beard && dir !== 2) { if (dir === 0) put(grid, ['..h......H', '..hhmmhhH', '...hhhhH'], hy + 5); else put(grid, ['.......hhh', '......hhhH'], hy + 5); }
  if (o.helm) { if (dir === 1) put(grid, ['...eeeeee', '..feeeeeeE', '..eeeeeeeE', '..eeeeeEEE'], hy); else put(grid, ['...feeeeE', '..feeeeeeE', '..eeeeeeeE', '..eEEEEEEE'], hy); if (o.visor) { if (dir === 0) put(grid, ['..xxyxxxxx', '..xyxxxxxx', '..xxxxxxxx'], hy + 4); else if (dir === 1) put(grid, ['......xyxx', '......xxxxx', '......xxxx'], hy + 3); } }
  if (o.cap) { if (dir === 1) put(grid, ['...eeeeee', '..eeeeeeee', '..EEEEEeeeee'], hy); else if (dir === 0) put(grid, ['...eeeeee', '..eeeeeeeE', '..EeeeeeEE', '.EEEEEEEEEE'], hy); else put(grid, ['...eeeeee', '..eeeeeeeE', '..eeeeeeEE'], hy); }
  if (o.hood) { if (dir === 0) put(grid, ['...tttttt', '..tttttttT', '.tt......TT', '.t........T', '.t........T', '.tt......TT'], hy); else if (dir === 2) put(grid, ['...tttttt', '..tttttttT', '.ttttttttTT', '.ttttttttTT', '.tttttttTTT', '.ttttttTTT', '..tTTTTTT'], hy); else put(grid, ['...tttttt', '..ttttttt', '.tttttT', '.ttttT', '.ttttT', '..ttT', '...T'], hy); }
  if (o.mask && dir !== 2) { if (dir === 0) put(grid, ['..nnnnnnnN', '...nnnnnN'], hy + 5); else put(grid, ['......nnnnN', '.......nnN'], hy + 5); }
  if (o.z) { // dead eyes, open mouth, blood
    if (dir === 0) { grid[hy + 4][4] = 'w'; grid[hy + 4][7] = 'w'; grid[hy + 6][5] = 'r'; grid[hy + 6][6] = 'm'; if (o.scream) put(grid, ['....mmmm', '....mrrm'], hy + 5); } else if (dir === 1) { grid[hy + 4][8] = 'w'; grid[hy + 6][7] = 'r'; if (o.scream) put(grid, ['.......mm', '.......mr'], hy + 5); }
    const r = RNG((o.seed || 1) * 7 + dir); const n = (o.gore || 1) * 4;
    for (let i = 0; i < n; i++) { const y = r.int(8, 13) + by, x = r.int(2, 9); if ('tTlvVu'.includes(grid[y][x])) grid[y][x] = r.chance(.5) ? 'r' : 'R'; }
    if (dir !== 2 && r.chance(.6)) { const y = r.int(15, 17), x = r.int(2, 9); if ('pP'.includes(grid[y][x])) grid[y][x] = 'r'; }
    if (o.torn && dir !== 2) { const y = 11 + by; for (const x of [4, 5]) if ('tTl'.includes(grid[y][x])) grid[y][x] = 's'; }
  }
  if (o.bulk) { // brutes: wider body, taller torso
    for (let j = 0; j < grid.length; j++) { const row = grid[j]; const w = j >= 7 ? [3, 5, 6, 8] : [5]; let out = []; for (let i = 0; i < row.length; i++) { out.push(row[i]); if (w.includes(i)) out.push(row[i]); } grid[j] = out; }
    grid.splice(10, 0, grid[10].slice(), grid[10].slice()); grid.splice(0, 0, new Array(grid[2].length).fill('.')); grid.length = 22;
    for (let j = 0; j < 8; j++) { const row = grid[j]; row.unshift('.'); row.push('.', '.'); }
  }
  return grid;
}
function charSheet(o) {
  const pal = charPal(o), c = cv(FW * 4, FH * 3), big = o.bulk ? 2 : 0;
  for (let d = 0; d < 3; d++) for (let f = 0; f < 4; f++) {
    const grid2 = charFrame(o, d, f), t = cv(FW, FH), w = grid2[2].length, h = grid2.length;
    grid(t.g, FOOTX - (w >> 1), FOOTY - h + (o.crawl ? 1 : 0) + (o.bulk ? 1 : 0) + 1, grid2.map(r => r.join('')), pal);
    finish(t, { grit: .07, seed: (o.seed || 1) + d * 3 + f }); c.g.drawImage(t, f * FW, d * FH);
  }
  c.white = tinted(c, '#f2e8dc'); c.red = tinted(c, '#b02a22', .55);
  const l = cv(30, 22), g = l.g; blob(g, 15, 12, 11, 7, RP.blood.c[1], (o.seed || 1) + 3, .7); blob(g, 13, 11, 7, 4, RP.blood.c[2], (o.seed || 1) + 8, .8);
  g.save(); g.translate(15, 11); g.rotate(((o.seed || 1) & 1 ? 1 : -1) * PI / 2); g.drawImage(c, 0, 0, FW, FH, -FOOTX, -14, FW, FH); g.restore();
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(24,16,14,.3)'; g.fillRect(0, 0, 30, 22); c.dead = l;
  return c;
}
const SKIN = ['c49a78', '9a6e50', '6c4a36', 'd6ae8c'].map(hex), ZSKIN = ['7c8762', '8a8d72', '6c775f', '93876c', '767a52'].map(hex);
const HAIR = ['2a201a', '4a3322', '6b5a3c', '3a3836', '5b2f1c', '8c8579'].map(hex);
let LOOKS = null;
function buildLooks() {
  const z = o => charSheet(Object.assign({ z: 1, gore: 1, eye: hex('d9d2a8'), mouth: hex('3a0d0c') }, o));
  const shirts = ['6b6557', '5a3b38', '3f5260', '6e6238', '54604a', '77736a', '4b3b52', '7a4a2a', '8a8470', '39474a'].map(hex), pants = ['343a46', '4a4236', '2c2d30', '4d4a40', '3a3f34'].map(hex);
  LOOKS = { walker: [], runner: [], crawler: [], brute: [], screamer: [], armored: [], nurse: [], worker: [], soldierZ: [], player: [], bandit: [], soldier: [], trader: [] };
  for (let i = 0; i < 12; i++) LOOKS.walker.push(z({ seed: i + 1, skin: ZSKIN[i % 5], hair: i % 6 === 4 ? null : HAIR[i % 6], shirt: shirts[i % 10], pants: pants[i % 5], long: i % 4 === 1, tie: i % 6 === 0, apron: i === 7, torn: i % 3 === 0, gore: 1 + i % 2, sleeve: i % 4 === 2 ? ZSKIN[i % 5] : null, cap: i === 9, helm: i === 9 ? hex('5b2f2a') : null }));
  for (let i = 0; i < 4; i++) LOOKS.runner.push(z({ seed: i + 20, skin: shade(ZSKIN[i], 1.1), hair: HAIR[(i + 1) % 5], shirt: ['8a3a2e', '3c4f6b', '6a7436', 'a08a4a'].map(hex)[i], pants: [hex('24272c'), hex('3b3f36')][i & 1], boots: hex('8d8a80'), gore: 2, hood: i % 2 === 0, sleeve: i % 2 ? shade(ZSKIN[i], 1.1) : null }));
  for (let i = 0; i < 3; i++) LOOKS.crawler.push(z({ crawl: 1, seed: i + 30, skin: ZSKIN[i + 1], hair: HAIR[i], shirt: shirts[i + 2], pants: pants[i] }));
  for (let i = 0; i < 2; i++) LOOKS.brute.push(z({ bulk: 1, seed: i + 40, skin: shade(ZSKIN[i + 1], .94), hair: null, shirt: [hex('4d483c'), hex('5b3a32')][i], pants: hex('2c2d30'), gore: 3, sleeve: shade(ZSKIN[i + 1], .94) }));
  LOOKS.screamer.push(z({ seed: 50, skin: hex('a5a690'), hair: hex('17141a'), long: 1, shirt: hex('8d8a7e'), pants: hex('8d8a7e'), gown: 1, gore: 2, scream: 1 }));
  LOOKS.armored.push(z({ seed: 60, skin: ZSKIN[2], shirt: hex('232830'), pants: hex('1f2329'), vest: hex('353c46'), helm: hex('2a3038'), visor: 1 }), z({ seed: 61, skin: ZSKIN[0], shirt: hex('3b3f2c'), pants: hex('34382a'), vest: hex('4a4f36'), helm: hex('4a4f36'), visor: 1 }));
  for (let i = 0; i < 2; i++) LOOKS.soldierZ.push(z({ seed: 70 + i, skin: ZSKIN[i], shirt: hex('4d5238'), pants: hex('474a34'), vest: i ? hex('3c4030') : null, helm: hex('4a4f36') }));
  LOOKS.nurse.push(z({ seed: 80, skin: ZSKIN[1], hair: HAIR[3], long: 1, shirt: hex('6f9a98'), pants: hex('6f9a98'), gore: 3, cross: 1 }), z({ seed: 81, skin: ZSKIN[3], hair: HAIR[1], shirt: hex('a3a69c'), pants: hex('4b6a6c'), gore: 2, gown: 1 }));
  LOOKS.worker.push(z({ seed: 85, skin: ZSKIN[0], hair: null, helm: hex('b58a2c'), shirt: hex('8a5a24'), pants: hex('3b3f46'), vest: hex('b5612a') }), z({ seed: 86, skin: ZSKIN[2], cap: 1, helm: hex('38506b'), hair: HAIR[0], shirt: hex('38506b'), pants: hex('2f3d4d') }));
  const h = o => charSheet(Object.assign({ noArms: 1 }, o));
  const armor = [null, '6a675c', '4a5a40', '3d5268', '5a4670', '9a7a2c'].map(c => c && hex(c));
  for (let i = 0; i < 6; i++) LOOKS.player.push(h({ seed: 1, skin: SKIN[0], hair: hex('2e211a'), beard: 1, shirt: hex('5e4b3a'), pants: hex('30343a'), boots: hex('1f1b1a'), belt: hex('6b4a2c'), vest: armor[i], pack: hex('5c5838') }));
  for (let i = 0; i < 4; i++) LOOKS.bandit.push(h({ seed: 90 + i, skin: SKIN[i], hair: HAIR[i], shirt: ['5b2f2a', '35382f', '4d4436', '2f343c'].map(hex)[i], pants: [hex('3a352c'), hex('2c2f33')][i & 1], vest: i > 1 ? hex('33362d') : null, mask: ['8a3a2e', '2b2c2e', '6d6547', '3e4a55'].map(hex)[i], hood: i === 0, cap: i === 1, helm: i === 1 ? hex('3b3a30') : i === 3 ? hex('3b4036') : null, belt: hex('6b4a2c') }));
  for (let i = 0; i < 2; i++) LOOKS.soldier.push(h({ seed: 95 + i, skin: SKIN[i + 1], hair: HAIR[0], shirt: hex('505539'), pants: hex('484b35'), vest: hex('3d4131'), helm: hex('4a4f36'), mask: i ? hex('2b2c2e') : null, belt: hex('2c2d24') }));
  const t = o => charSheet(o);
  LOOKS.trader.push(t({ seed: 101, skin: SKIN[3], hair: HAIR[5], beard: 1, shirt: hex('5a5636'), vest: hex('6e4a2c'), pants: hex('3b3f46'), cap: 1, helm: hex('6b3029') }), t({ seed: 102, skin: SKIN[1], hair: hex('231a18'), long: 1, shirt: hex('b0b0a4'), pants: hex('3f5a5a'), cross: 1 }), t({ seed: 103, skin: SKIN[2], hair: null, shirt: hex('3c4046'), pants: hex('2a2b2e'), vest: hex('57593a'), beard: 0 }), t({ seed: 104, skin: SKIN[0], hair: hex('6d2a22'), long: 1, shirt: hex('2a2630'), pants: hex('1f1d22'), vest: hex('4b2b3a') }));
}
// ---- weapons, side view, muzzle to the right. gx,gy: where the hand grips
const WSPR = {};
function wspr(name, w, h, gx, gy, draw) { const c = cv(w + 2, h + 2); c.g.translate(1, 1); draw(c.g); c.g.setTransform(1, 0, 0, 1, 0, 0); finish(c, { grit: .05, seed: 3 }); c.gx = gx + 1; c.gy = gy + 1; c.len = w - gx; WSPR[name] = c; c.flip = cv(w + 2, h + 2); c.flip.g.translate(0, h + 2); c.flip.g.scale(1, -1); c.flip.g.drawImage(c, 0, 0); }
{
  const m = hex('4a5158'), d = hex('292d32'), l = hex('7f8991'), w = hex('7a5030'), w2 = hex('553520'), wl = hex('a87446'), ol = hex('555a42');
  wspr('fists', 2, 2, 0, 1, g => { R(g, 0, 0, 2, 2, K.skin); });
  wspr('knife', 11, 4, 2, 2, g => { R(g, 0, 1, 4, 2, w2); R(g, 4, 0, 1, 4, m); R(g, 5, 1, 6, 2, hex('b4babd')); R(g, 5, 1, 5, 1, hex('e3e8e8')); });
  wspr('pipe', 17, 4, 3, 2, g => { R(g, 0, 1, 17, 2, hex('77736c')); R(g, 0, 1, 17, 1, hex('a19b91')); R(g, 13, 0, 4, 4, K.rust); R(g, 1, 1, 4, 2, hex('5a4634')); });
  wspr('bat', 19, 5, 3, 2, g => { R(g, 0, 1, 2, 3, w2); R(g, 2, 2, 6, 1, w); R(g, 8, 1, 11, 3, w); R(g, 12, 0, 6, 5, w); R(g, 8, 1, 10, 1, wl); R(g, 14, 0, 1, 5, l); R(g, 17, 0, 1, 5, l); });
  wspr('machete', 18, 5, 3, 3, g => { R(g, 0, 2, 5, 2, w2); R(g, 5, 1, 11, 3, hex('8f979b')); R(g, 6, 0, 11, 2, hex('a9b2b5')); R(g, 5, 3, 11, 1, hex('d5dcdd')); R(g, 10, 1, 3, 2, K.rust); });
  wspr('axe', 19, 9, 4, 4, g => { R(g, 0, 3, 17, 2, w); R(g, 0, 3, 17, 1, wl); R(g, 13, 0, 5, 8, hex('8d2d24')); R(g, 14, 6, 5, 3, hex('c5cbcc')); R(g, 13, 0, 5, 1, hex('b34a3c')); });
  wspr('sledge', 21, 9, 4, 4, g => { R(g, 0, 3, 18, 2, w); R(g, 0, 3, 18, 1, wl); R(g, 15, 0, 6, 9, m); R(g, 15, 0, 6, 1, l); R(g, 20, 1, 1, 7, d); });
  wspr('katana', 23, 5, 3, 3, g => { R(g, 0, 2, 6, 2, hex('2a2230')); R(g, 1, 2, 1, 2, l); R(g, 3, 2, 1, 2, l); R(g, 6, 1, 1, 4, K.must); R(g, 7, 2, 14, 2, hex('b9c1c4')); R(g, 7, 2, 14, 1, hex('eef2f2')); R(g, 19, 1, 4, 2, hex('d5dcdd')); });
  wspr('pistol', 9, 7, 2, 4, g => { R(g, 0, 0, 9, 3, m); R(g, 0, 0, 9, 1, l); R(g, 0, 3, 7, 1, d); R(g, 1, 4, 3, 3, d); R(g, 5, 4, 1, 1, d); });
  wspr('revolver', 11, 7, 2, 4, g => { R(g, 4, 1, 7, 2, l); R(g, 0, 1, 5, 3, m); R(g, 4, 1, 3, 4, m); R(g, 4, 2, 3, 1, l); R(g, 0, 4, 3, 3, w); });
  wspr('mpistol', 11, 9, 3, 4, g => { R(g, 0, 0, 11, 4, d); R(g, 0, 0, 11, 1, m); R(g, 2, 4, 3, 3, d); R(g, 6, 4, 2, 5, m); });
  wspr('smg', 16, 9, 5, 4, g => { R(g, 3, 1, 10, 4, d); R(g, 3, 1, 10, 1, m); R(g, 13, 2, 3, 1, m); R(g, 0, 1, 3, 1, m); R(g, 0, 1, 1, 5, m); R(g, 5, 5, 3, 3, d); R(g, 9, 5, 2, 4, m); });
  wspr('pump', 23, 7, 6, 3, g => { R(g, 7, 1, 16, 2, m); R(g, 7, 1, 16, 1, l); R(g, 7, 3, 13, 1, d); R(g, 13, 3, 6, 3, w); R(g, 0, 2, 6, 4, w); R(g, 0, 2, 6, 1, wl); R(g, 5, 2, 4, 3, d); });
  wspr('sawed', 15, 7, 4, 3, g => { R(g, 5, 0, 10, 2, l); R(g, 5, 2, 10, 2, m); R(g, 0, 2, 4, 4, w2); R(g, 3, 1, 4, 4, w); });
  wspr('autoshot', 24, 9, 6, 4, g => { R(g, 0, 2, 5, 4, d); R(g, 5, 1, 10, 5, m); R(g, 5, 1, 10, 1, l); R(g, 15, 2, 9, 2, d); R(g, 15, 4, 6, 2, m); R(g, 6, 6, 3, 3, d); R(g, 10, 6, 4, 3, d); });
  wspr('carbine', 22, 8, 6, 4, g => { R(g, 0, 2, 6, 3, w); R(g, 5, 2, 8, 3, w2); R(g, 13, 2, 5, 3, w); R(g, 6, 1, 16, 1, l); R(g, 10, 5, 2, 3, d); R(g, 6, 5, 2, 2, w); });
  wspr('ar', 24, 10, 7, 4, g => { R(g, 0, 2, 5, 4, d); R(g, 5, 3, 2, 2, m); R(g, 7, 2, 9, 4, d); R(g, 8, 0, 5, 2, m); R(g, 9, 0, 3, 1, l); R(g, 16, 2, 5, 3, m); R(g, 21, 3, 3, 1, d); R(g, 7, 6, 3, 3, d); R(g, 12, 6, 3, 4, m); R(g, 7, 2, 14, 1, l); });
  wspr('lmg', 27, 10, 7, 4, g => { R(g, 0, 2, 6, 5, d); R(g, 6, 1, 12, 5, ol); R(g, 6, 1, 12, 1, hex('7a8262')); R(g, 18, 2, 9, 2, m); R(g, 18, 5, 1, 5, d); R(g, 21, 5, 1, 5, d); R(g, 11, 6, 5, 4, hex('3c4030')); R(g, 7, 6, 3, 3, d); });
  wspr('hunting', 27, 7, 7, 4, g => { R(g, 0, 3, 7, 4, w); R(g, 0, 3, 7, 1, wl); R(g, 6, 3, 11, 3, w2); R(g, 8, 2, 19, 1, l); R(g, 10, 0, 7, 2, d); R(g, 9, 0, 1, 2, m); R(g, 17, 0, 1, 2, m); });
  wspr('sniper', 31, 9, 8, 4, g => { R(g, 0, 2, 6, 5, hex('4a4f3e')); R(g, 6, 2, 12, 4, ol); R(g, 6, 2, 12, 1, hex('838b6c')); R(g, 18, 3, 11, 2, m); R(g, 28, 2, 3, 4, d); R(g, 9, 0, 8, 2, d); R(g, 7, 6, 3, 3, d); R(g, 12, 6, 4, 3, d); R(g, 21, 5, 1, 4, d); });
  wspr('sil', 8, 3, 0, 1, g => { R(g, 0, 0, 8, 3, d); R(g, 0, 0, 8, 1, m); });
}
