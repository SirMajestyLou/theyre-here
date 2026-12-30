const out = {}; D.startGame(true); const GS = () => D.GS;
// ---- drill a safe
const safe = W.objs.find(o => o.d.drill && !o.nl); out.safe = [safe.d.name, safe.tx, safe.ty];
// stand on a free tile next to it
let spot = null; for (const [i, j] of [[0, safe.d.h], [0, -1 - 0], [-1, 0], [safe.d.w, 0], [0, 1]]) { const x = safe.tx + i, y = safe.ty + j, k = y * 1152 + x; if (!W.col[k]) { spot = [x, y]; break; } }
out.spot = spot; tp(spot[0], spot[1]); sim(.3); let t = D.findTarget(); out.t1 = t && [t.type, t.ok, t.need];
D.give(D.mkI('drill', 1)); sim(.3); t = D.findTarget(); out.t2 = t && [t.type, t.ok]; PL.target = t; D.interact(); out.act = PL.act && PL.act.type; const inv0 = JSON.stringify(GS().inv).length;
D.ZS.length = 0; const n = sim(9, () => { D.ZS.length = 0; }); out.actAfter = PL.act; out.inv = GS().inv.map(s => s && (s.id + 'x' + (s.n || 1))).filter(Boolean).join(' '); out.cash = GS().cash; out.drills = GS().inv.filter(s => s && s.id === 'drill').length;
// ---- quests: make every type, check text and that progress can complete
out.q = {}; for (const k in D.QMAKE) { try { const q = D.makeQuest(k, 1); out.q[k] = q ? (q.title + ' | ' + q.need + ' | ' + q.pay) : 'null'; } catch (e) { out.q[k] = 'ERR ' + e.message; } }
return out;
