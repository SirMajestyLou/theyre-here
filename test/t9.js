const out = {}; D.startGame(true); const GS = D.GS; GS.bank = 500000; GS.flags = GS.flags || {};
for (let i = 0; i < 8; i++) D.shelterUpgrade(); out.lvl = GS.sh.lvl;
// plots
const TH = D; const call = n => (0, eval)('typeof ' + n) !== 'undefined' ? (0, eval)(n) : null;
for (const k of ['garden', 'water', 'scrap', 'generator', 'workshop']) out['b_' + k] = call('buildPlot')(k);
call('buildTurret')(0); call('buildTurret')(1); out.tur = GS.sh.turrets.slice();
sim(200); out.store = Object.fromEntries(Object.entries(GS.sh.plots).map(([k, s]) => [k, s.store]));
const b0 = GS.bank; out.col = {}; for (const k in GS.sh.plots) out.col[k] = call('collectPlot')(k); out.bankGain = GS.bank - b0; out.inv = GS.inv.map(s => s && (s.id + 'x' + (s.n || 1))).filter(Boolean).join(' ');
// turret: put zombies outside the gate
tp(864, 877); for (let i = 0; i < 6; i++) D.spawnZombie('walker', (859 + i * 2) * 16, 889 * 16); const k0 = GS.stats.kills; sim(14); out.turretKills = GS.stats.kills - k0; out.zLeft = D.ZS.length;
// quests via real kills: cull + fire + defend
D.ZS.length = 0; GS.quests.active = [D.makeQuest('cull', 1), D.makeQuest('fire', 1), D.makeQuest('alarm', 1)];
tp(960, 889); for (let i = 0; i < 14; i++) D.spawnZombie('walker', 960 * 16 + 60 + (i % 5) * 9, 889 * 16 + (i / 5 | 0) * 9);
D.throwItem('molotov', PL.x, PL.y, 0, 70); sim(6); out.afterMolotov = GS.quests.active.map(q => q.type + ':' + q.prog + '/' + q.goal); out.zAfterFire = D.ZS.length;
D.throwItem('grenade', PL.x, PL.y, 0, 70); sim(4); out.afterNade = GS.quests.active.map(q => q.type + ':' + q.prog + '/' + q.goal);
// decoy pulls zombies
D.ZS.length = 0; const z = D.spawnZombie('walker', PL.x + 200, PL.y); D.throwItem('decoy', PL.x, PL.y, Math.PI / 2, 120); const zx0 = z.x, zy0 = z.y; sim(5, () => { PL.sneak = true; }); out.decoyMoved = [Math.round(z.x - zx0), Math.round(z.y - zy0), z.st];
// car alarm by shooting a car
D.ZS.length = 0; const car = W.objs.find(o => /^car/.test(o.d.name) && Math.abs(o.tx - 200) < 60 && Math.abs(o.ty - 400) < 60); out.car = car && [car.d.name, car.tx, car.ty];
let al = 0; D.bus.on('alarm', () => al++); for (let i = 0; i < 40 && !al; i++) { call('startAlarm')(car); } sim(1); out.alarm = al; out.alarmQ = GS.quests.active.filter(q => q.type === 'alarm').map(q => q.prog + '/' + q.goal);
// turn in whatever is done
GS.quests.active.forEach(q => { q.prog = q.goal; }); const bk = GS.bank; call('turnIn')(0); out.paid = GS.bank - bk; out.left = GS.quests.active.length;
// sleep
tp(864, 854); D.ZS.length = 0; GS.flags.noSiege = 1; const d0 = GS.day, c0 = GS.clock; D.sleep(); out.sleep = [d0, c0.toFixed(1), GS.day, GS.clock.toFixed(1)];
return out;
