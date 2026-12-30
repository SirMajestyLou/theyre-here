// helpers shared by test scripts (prepended by run.mjs when LIB=1)
const W = D.W, T = 16, PL = D.PL, IN = D.IN;
const sim = (sec, fn) => { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) { if (fn && fn(i) === false) return i; D.update(1 / 60); } return n; };
const frame = async (name) => { for (let i = 0; i < 14; i++) D.draw(.016); D.UI.hud(1); if (name) await shot(name); };
const tp = (tx, ty) => { PL.x = tx * T + 8; PL.y = ty * T + 8; D.CAM.x = PL.x; D.CAM.y = PL.y; };
const keys = o => { IN.keys = o || {}; };
