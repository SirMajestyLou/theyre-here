const out = [], W = D.W;
const find = (type, n = 0, zone = 0) => W.buildings.filter(b => b && b.type === type && (!zone || b.zone === zone))[n];
const go = async (name, x, y, ang, actors) => { D.P.x = x; D.P.y = y; D.P.ang = ang || 0; D.ACT.length = 0; for (const a of (actors || [])) D.ACT.push(D.actor(a[0], a[1], x + a[2], y + a[3], a[4], a[5] || 0, a[6])); for (let i = 0; i < 12; i++) D.draw(); await shot('s_' + name); out.push(name); };
const inside = (b, k = 0) => { const r = b.rooms.slice().sort((p, q) => q.w * q.h - p.w * p.h)[k] || b.rooms[0]; return [(r.x + r.w / 2) * 16, (r.y + r.h - 1.5) * 16]; };
for (const [t, n, z] of (window.SPOTS || [['house', 3, 1], ['grocery', 0, 1], ['police', 0, 0], ['warehouse', 1, 2], ['hospital', 0, 3], ['diner', 0, 1]])) { const b = find(t, n, z); if (!b) { out.push('no ' + t); continue; } const [x, y] = inside(b); await go(t, x, y, -0.4, [['walker', 2, 50, -30, 3, 1], ['walker', 5, -60, -20, 1, 2], ['runner', 0, 30, 20, 3, 0]]); }
return out;
