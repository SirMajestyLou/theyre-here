// ===================================================================== core
const T = 16, MW = 1728, MH = 1728, CT = 16, CP = CT * T, CW = MW / CT, CH = MH / CT, WUP = 12, BAND = T + WUP;
const PI = Math.PI, TAU = PI * 2;
const { abs, min, max, floor, ceil, round, sqrt, sin, cos, atan2, hypot, sign } = Math;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const irand = (a, b) => a + floor(Math.random() * (b - a + 1));
const pick = a => a[floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; else if (d < -PI) d += TAU; return d; };
const TI = (tx, ty) => ty * MW + tx;
const inMap = (tx, ty) => tx >= 0 && ty >= 0 && tx < MW && ty < MH;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// currency: gold, silver and cash. One number underneath, counted in cash: 1 silver = 10 cash, 1 gold = 10 silver. They swap freely.
const coins = n => { n = Math.abs(Math.round(n)); return [Math.floor(n / 100), Math.floor(n % 100 / 10), n % 10]; };
const money = n => { const [g, s, c] = coins(n), p = []; if (g) p.push(g.toLocaleString('en-US') + ' gold'); if (s) p.push(s + ' silver'); if (c || !p.length) p.push('$' + c); return (n < 0 ? '-' : '') + p.join(', '); };
const moneyH = n => { const [g, s, c] = coins(n); return '<span class="coin">' + (n < 0 ? '-' : '') + (g ? '<i class="cg"></i>' + g.toLocaleString('en-US') : '') + (s ? '<i class="cs"></i>' + s : '') + (c || (!g && !s) ? '<i class="cc"></i>' + c : '') + '</span>'; };

// integer hash and seeded generator (the world is always built from the same seed)
function hash2(x, y) { let h = (Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1)) | 0; h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); return (h ^ h >>> 15) >>> 0; }
function RNG(seed) {
  let s = seed >>> 0;
  const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.int = (a, b) => a + floor(f() * (b - a + 1));
  f.pick = a => a[floor(f() * a.length)];
  f.chance = p => f() < p;
  f.range = (a, b) => a + f() * (b - a);
  f.weighted = list => { let t = 0; for (const e of list) t += e[1]; t *= f(); for (const e of list) { t -= e[1]; if (t <= 0) return e[0]; } return list[list.length - 1][0]; };
  return f;
}
function weighted(list) { let t = 0; for (const e of list) t += e[1]; t *= Math.random(); for (const e of list) { t -= e[1]; if (t <= 0) return e[0]; } return list[list.length - 1][0]; }

function cv(w, h) { const c = document.createElement('canvas'); c.width = max(1, w | 0); c.height = max(1, h | 0); c.g = c.getContext('2d', { willReadFrequently: false }); c.g.imageSmoothingEnabled = false; return c; }
const hex = s => [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
const css = c => typeof c === 'string' ? c : `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const u32 = c => (255 << 24 | (c[2] & 255) << 16 | (c[1] & 255) << 8 | (c[0] & 255)) >>> 0;
const shade = (c, f) => [clamp(c[0] * f, 0, 255) | 0, clamp(c[1] * f, 0, 255) | 0, clamp(c[2] * f, 0, 255) | 0];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t | 0, a[1] + (b[1] - a[1]) * t | 0, a[2] + (b[2] - a[2]) * t | 0];

const bus = { m: {}, on(e, f) { (this.m[e] = this.m[e] || []).push(f); }, emit(e, d) { const l = this.m[e]; if (l) for (let i = 0; i < l.length; i++) l[i](d); } };
