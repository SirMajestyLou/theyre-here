const W = D.W, T = 16, S = W.shelter;
const go = async (name, x, y, ang, actors, night) => { D.P.x = x; D.P.y = y; D.P.ang = ang || 0; D.ACT.length = 0; for (const a of (actors || [])) D.ACT.push(D.actor(a[0], a[1], a[2], a[3], a[4], a[5] || 0, a[6])); D.RN.dark = night ? 1 : 0; D.RN.amb = night ? [46, 52, 92] : [255, 255, 255]; for (let i = 0; i < 12; i++) D.draw(); await shot('shot_' + name); };
const tr = S.traders.map((t, i) => ['trader', i, t.x, t.y, 0, 0]);
const px = (S.plots[0].x + S.plots[S.plots.length-1].x) / 2, py = S.plots[0].y;
await go(innerWidth<600?'portrait':'yard', (S.traders[0].x + S.traders[3].x) / 2, S.traders[0].y + 60, 1.2, tr);
return JSON.stringify({plots:S.plots.map(p=>[p.x/T|0,p.y/T|0]), tr:S.traders.map(p=>[p.x/T|0,p.y/T|0]), gate:S.gate, sp:S.spawn});
