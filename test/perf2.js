D.startGame(true); await wait(2300); PL.god = true; tp(1330, 889); sim(2); for (let i=0;i<60;i++){D.update(1/60);D.draw(1/60);}
const R = { slow: [] }; keys({ d: 1, shift: 1 });
for (let i = 0; i < 900; i++) { D.GS.p.sta = 100; const b0 = D.RN.built, rc0 = D.RN.rc.size, wc0 = D.RN.wc.size, z0 = D.ZS.length; const a = performance.now(); D.update(1/60); const m = performance.now(); D.draw(1/60); const e = performance.now(); if (e - a > 12) R.slow.push([i, +(m - a).toFixed(1), +(e - m).toFixed(1), D.RN.built - b0, D.RN.rc.size - rc0, D.RN.wc.size - wc0, D.ZS.length - z0, D.PERF.d.map(v => +v.toFixed(1)).join("|")]); }
keys(); return R;
