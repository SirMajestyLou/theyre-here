// can a car actually get around? Flood the map from the garage over every spot where a car body fits.
D.startGame(true); await wait(1200); const MW = 1728, S = W.shelter, col = W.col, bld = W.bld, gnd = W.gnd;
const free = i => !(col[i] & 1) && !bld[i];
const okV = new Uint8Array(MW * MW); for (let y = 1; y < MW; y++) for (let x = 1; x < MW; x++) { const i = y * MW + x; if (free(i) && free(i - 1) && free(i - MW) && free(i - MW - 1)) okV[i] = 1; }
// gates count as open
for (const q of S.gates) for (const t of q.tiles) for (const d of [0, 1, MW, MW + 1]) { const i = t + d, x = i % MW, y = (i / MW) | 0; okV[i] = 1; }
const seen = new Uint8Array(MW * MW), st = [Math.round(S.bays[0].y / 16) * MW + Math.round(S.bays[0].x / 16)]; seen[st[0]] = 1; let n = 0;
while (st.length) { const i = st.pop(); n++; for (const d of [1, -1, MW, -MW]) { const j = i + d; if (j > MW && j < MW * MW - MW && okV[j] && !seen[j]) { seen[j] = 1; st.push(j); } } }
let road = 0, got = 0; const miss = [];
for (let y = 2; y < MW - 2; y++) for (let x = 2; x < MW - 2; x++) { const i = y * MW + x, g = gnd[i]; if (g >= 2 && g <= 6) { road++; if (seen[i] || seen[i + 1] || seen[i + MW] || seen[i + MW + 1]) got++; else if (miss.length < 4000) miss.push([x, y]); } }
const pois = {}; for (const k in W.pois) { const p = W.pois[k]; let best = 1e9; for (let dy = -40; dy <= 40; dy++) for (let dx = -40; dx <= 40; dx++) { const x = Math.round(p.x) + dx, y = Math.round(p.y) + dy; if (x > 0 && y > 0 && x < MW && y < MW && seen[y * MW + x]) best = Math.min(best, Math.hypot(dx, dy)); } pois[k] = Math.round(best); }
// cluster the unreachable road tiles roughly
const cl = {}; for (const [x, y] of miss) { const k = (x >> 5) + ',' + (y >> 5); cl[k] = (cl[k] || 0) + 1; }
return { reach: n, road, got, pct: +(got / road * 100).toFixed(2), pois, missCells: Object.entries(cl).sort((a, b) => b[1] - a[1]).slice(0, 12) };
