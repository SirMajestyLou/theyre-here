// real requestAnimationFrame loop: measure frame intervals while sprinting through the city
D.startGame(true); await wait(2500); PL.god = true; PL.x = 640 * 16; PL.y = 384 * 16 + 8; await wait(1500);
const ts = []; let on = true; const rec = t => { ts.push(t); if (on) requestAnimationFrame(rec); }; requestAnimationFrame(rec);
IN.keys = { d: 1, shift: 1 }; const iv = setInterval(() => { D.GS.p.sta = 100; }, 100); await wait(9000); on = false; clearInterval(iv); IN.keys = {};
const d = []; for (let i = 1; i < ts.length; i++) d.push(ts[i] - ts[i - 1]); d.sort((a, b) => a - b);
return { frames: d.length, avg: +(d.reduce((a, b) => a + b, 0) / d.length).toFixed(2), p50: +d[d.length >> 1].toFixed(1), p95: +d[Math.floor(d.length * .95)].toFixed(1), p99: +d[Math.floor(d.length * .99)].toFixed(1), max: +d[d.length - 1].toFixed(1), over25: d.filter(v => v > 25).length, x: PL.x / 16, fps: D.PERF.fps };
