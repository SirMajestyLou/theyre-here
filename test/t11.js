// vehicles: buy, park, drive out the east gate, run the dead over, bike knock-off, breakdown, save and load
D.startGame(true); await wait(1500); const GS = () => (0, eval)('GS'), VEH = (0, eval)('VEH'), R = {};
const g = GS(); g.bank = 99999; const S = W.shelter;
for (const id of Object.keys(VEH)) (0, eval)('vehBuy')(id);
R.owned = g.veh.map(v => v.id + '@' + Math.round(v.x / 16) + ',' + Math.round(v.y / 16)); R.bankLeft = g.bank;
R.blocked = g.veh.filter(v => (0, eval)('vehHit')(VEH[v.id], v.x, v.y, v.a)).map(v => v.id);
D.UI.show('garage'); await frame('v_garage'); D.UI.close(); D.UI.show('path'); await frame('v_path'); D.UI.close();
tp(Math.round(S.bays[0].x / 16), Math.round(S.bays[0].y / 16) + 1); sim(.3); await frame('v_bays');
const drive = (id) => { const v = g.veh.find(v => v.id === id); PL.x = v.x + 14; PL.y = v.y; sim(.3); R[id + '_prompt'] = PL.target && PL.target.label; IN.tap.interact = true; sim(.05); return v; };
// sedan: out of the bay, down to the lane, east through the gate
let v = drive('sedan'); R.inCar = PL.veh === v;
const goto = (tx, ty, sec) => sim(sec, () => { const ex = tx * 16 - v.x, ey = ty * 16 - v.y; if (Math.hypot(ex, ey) < 28) return false; const a = Math.round(Math.atan2(ey, ex) / (Math.PI / 4)), k = {}; if (a === 0 || a === 1 || a === -1) k.d = true; if (a === 4 || a === -4 || a === 3 || a === -3) k.a = true; if (a > 0 && a < 4) k.s = true; if (a < 0 && a > -4) k.w = true; keys(k); });
let t0 = goto(880, 862, 5) + goto(883, 865, 4) + goto(S.x1 + 6, 865, 6) + goto(S.x1 + 14, 870, 5); keys({}); sim(1);
R.sedanOut = { frames: t0, at: [Math.round(v.x / 16), Math.round(v.y / 16)], hp: Math.round(v.hp), shelterX1: S.x1 }; await frame('v_drive');
// run zombies over on the road
const vh = (0, eval)('vehHit'); let road = null; for (let tx = 930; tx < 1100 && !road; tx++) { let ok = true; for (let k = -2; k < 40 && ok; k++) ok = !vh(VEH.apc, tx * 16 + k * 12, 889 * 16 + 8, 0) && !vh(VEH.apc, tx * 16 + k * 12, 889 * 16 + 8, 1.57); if (ok) road = [tx, 889]; }
R.road = road; v.x = road[0] * 16; v.y = road[1] * 16 + 8; v.a = 0; v.s = 0; PL.x = v.x; PL.y = v.y; sim(.1);
const k0 = g.stats.kills; for (let i = 0; i < 4; i++) D.spawnZombie ? D.spawnZombie('walker', v.x + 120 + i * 30, v.y + (i % 2) * 6) : (0, eval)('spawnZ')('walker', v.x + 120 + i * 30, v.y + (i % 2) * 6);
keys({ d: true }); sim(3); keys({}); R.ram = { kills: g.stats.kills - k0, hp: Math.round(v.hp), speed: Math.round(v.s) };
// reverse
keys({}); sim(2); const x1 = v.x; keys({ a: true }); sim(1.5); keys({}); R.reversed = v.x < x1 - 20 && Math.abs((0, eval)('angDiff')(v.a, 0)) < .5;
// get out, the car stays
sim(1.5); IN.tap.interact = true; sim(.05); R.out = !PL.veh; R.outDist = Math.round(Math.hypot(PL.x - v.x, PL.y - v.y));
// breakdown and patch
IN.tap.interact = true; sim(.05); v.hp = 1; (0, eval)('hurtPlayer')(30, null, 'bite'); R.broke = v.hp === 0 && !PL.veh; R.hpAfter = g.p.hp; sim(.3); R.patchPrompt = PL.target && PL.target.label; IN.tap.interact = true; sim(.05); R.patched = v.hp;
// the dead beat on a parked-up car with you inside: the car takes it, you do not
D.ZS.length = 0; v.hp = 120; v.s = 0; PL.x = v.x + 14; PL.y = v.y; sim(.3); IN.tap.interact = true; sim(.05); const hp1 = g.p.hp, inf1 = g.p.inf; for (let i = 0; i < 3; i++) { const z = D.spawnZombie('walker', v.x + 40 + i * 12, v.y + 30); (0, eval)('zAlert')(z); }
sim(6); R.siege = { inCar: PL.veh === v, carHp: Math.round(v.hp), meHurt: hp1 - g.p.hp, inf: g.p.inf - inf1 }; await frame('v_siege'); D.ZS.length = 0; IN.tap.interact = true; sim(.05); v.hp = 36;
// bike: no ram, knocked off by a hit
D.ZS.length = 0; const b = g.veh.find(q => q.id === "bike"); b.x = v.x - 30; b.y = v.y; b.a = 0; PL.x = b.x + 8; PL.y = b.y; sim(.3); IN.tap.interact = true; sim(.05); R.onBike = PL.veh === b;
keys({ d: true }); sim(2); keys({}); R.bikeSpeed = Math.round(b.s); R.bikeAt = [b.x - v.x, b.y - v.y, vh(VEH.bike, b.x, b.y, b.a)]; const hp0 = g.p.hp; (0, eval)('hurtPlayer')(9, null, 'bite'); R.bikeOff = !PL.veh && g.p.hp < hp0; await frame('v_bike');
// death leaves the car where it is
if (PL.veh) (0, eval)('vehLeave')(); D.ZS.length = 0; g.p.hp = 100; v.hp = 100; PL.x = v.x + 14; PL.y = v.y; sim(.3); IN.tap.interact = true; sim(.05); R.back = PL.veh === v; keys({ a: true }); sim(2); keys({}); R.droveBeforeDeath = Math.round(v.s);
const dx = v.x, dy = v.y; (0, eval)('die')('bite'); R.dead = g.dead && !PL.veh; (0, eval)('respawn')(); g.dead = false; R.carStays = v.x === dx && v.y === dy && Math.hypot(PL.x - v.x, PL.y - v.y) > 500;
// save and load keep them
(0, eval)('saveGame')(); D.startGame(false); await wait(800); const g2 = GS(); R.loaded = g2.veh.map(q => q.id + ':' + Math.round(q.hp) + '@' + Math.round(q.x / 16) + ',' + Math.round(q.y / 16));
D.UI.show('map'); await frame('v_map'); D.UI.close();
return R;
