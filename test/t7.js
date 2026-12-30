let bad = 0, tot = 0; const kinds = {}, ex = [];
// flood from the shelter spawn over walkable tiles (doors count as open), then see which containers touch reached ground
const N = 1728 * 1728, seen = new Uint8Array(N), q = [Math.floor(PL.y / 16) * 1728 + Math.floor(PL.x / 16)]; const s0 = W.shelter.spawn; q[0] = Math.floor(s0.y / 16) * 1728 + Math.floor(s0.x / 16); seen[q[0]] = 1;
const pass = i => { const k = W.wal[i]; if (W.ocol[i] & 1) return false; return k === 0 || k === 4 || k === 5 || k === 6 || k === 3 || k === 9 || k === 10; };
while (q.length) { const c = q.pop(), x = c % 1728, y = (c / 1728) | 0; for (const [ax, ay] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + ax, ny = y + ay; if (nx < 0 || ny < 0 || nx >= 1728 || ny >= 1728) continue; const n = ny * 1728 + nx; if (!seen[n] && pass(n)) { seen[n] = 1; q.push(n); } } }
for (const o of W.objs) { if (!o.d.cont && !o.d.use) continue; tot++; let ok = false; for (let j = -2; j <= o.d.h + 1 && !ok; j++) for (let i = -2; i <= o.d.w + 1 && !ok; i++) { const tx = o.tx + i, ty = o.ty + j; if (tx >= 0 && ty >= 0 && seen[ty * 1728 + tx]) ok = true; } if (!ok) { bad++; kinds[o.d.name] = (kinds[o.d.name] || 0) + 1; if (ex.length < 6) ex.push([o.d.name, o.tx, o.ty, o.b ? W.buildings[o.b].type : '-', o.rt]); } }
// buildings whose interior cannot be reached at all
let bb = 0; const bt = {}; for (const b of W.buildings) { if (!b) continue; let any = false; for (const r of b.rooms) for (let j = 0; j < r.h && !any; j++) for (let i = 0; i < r.w && !any; i++) if (seen[(r.y + j) * 1728 + r.x + i]) any = true; if (!any) { bb++; bt[b.type] = (bt[b.type] || 0) + 1; } }
let rooms = 0, rbad = 0; for (const b of W.buildings) { if (!b) continue; for (const r of b.rooms) { rooms++; let any = false; for (let j = 0; j < r.h && !any; j++) for (let i = 0; i < r.w && !any; i++) if (seen[(r.y + j) * 1728 + r.x + i]) any = true; if (!any) rbad++; } }
const pois = {}; for (const k in W.pois) { const p = W.pois[k]; let ok = false; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (seen[(p.y + j) * 1728 + p.x + i]) ok = true; pois[k] = ok; }
return { tot, bad, kinds, ex, bb, bt, rooms, rbad, pois };
