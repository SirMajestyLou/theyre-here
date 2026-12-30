D.startGame(true); await wait(2300); PL.god = true;
const R = {};
const bench = (label) => { sim(3); let tu = 0, td = 0; const n = 120; for (let i = 0; i < n; i++) { const a = performance.now(); D.update(1/60); const b = performance.now(); D.draw(1/60); D.UI.hud(1/60); td += performance.now() - b; tu += b - a; } R[label] = { update: +(tu / n).toFixed(2), draw: +(td / n).toFixed(2), z: D.ZS.length, fx: D.FX.length, items: D.RN.n }; };
tp(1000, 889); bench('town_day');
tp(1330, 889); bench('city_day');
D.GS.clock = 23.5; PL.flash = true; bench('city_night');
tp(1600, 889); bench('zone3_night');
// worst case: everything chasing, firing
for (const z of D.ZS) { z.st = 3; z.lost = 0; } IN.mouseFire = true; D.GS.eq.rifle = D.mkW('ar', 4); D.GS.cur = 'rifle'; bench('zone3_fight'); IN.mouseFire = false;
// moving fast through fresh chunks (cache builds)
let worst = 0; keys({ d: 1, shift: 1 }); D.GS.p.sta = 100; for (let i = 0; i < 600; i++) { D.GS.p.sta = 100; const a = performance.now(); D.update(1/60); D.draw(1/60); const t = performance.now() - a; if (t > worst) worst = t; } keys(); R.runWorstFrame = +worst.toFixed(1); R.built = D.RN.built;
return R;
