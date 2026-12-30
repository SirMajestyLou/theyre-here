D.startGame(true); await wait(2300);
const R = {}, GS = D.GS, S = W.shelter;
// locked door + safe
const b = W.buildings.find(q => q && q.doors.some(d => d.lock === 1) && q.zone === 1);
const dr = b.doors.find(d => d.lock === 1);
// stand on a free neighbour of the locked door that is not inside the locked room
let side = null; for (const [ax, ay] of [[1,0],[-1,0],[0,1],[0,-1]]) { const tx = dr.x + ax, ty = dr.y + ay; if (!(W.col[ty * 1728 + tx] & 1)) { const rm = b.rooms.find(q => tx >= q.x && tx < q.x + q.w && ty >= q.y && ty < q.y + q.h); if (!rm || !rm.lock) side = [tx, ty, ax, ay]; } }
tp(side[0], side[1]); IN.mouseSeen = false; IN.ang = Math.atan2(-side[3], -side[2]); D.ZS.length = 0; sim(.3);
R.lockPrompt = PL.target && [PL.target.label, PL.target.ok];
IN.tap.interact = true; sim(.2); D.give(D.mkI('key1', 1)); sim(.3); R.lockPrompt2 = PL.target && [PL.target.label, PL.target.ok]; IN.tap.interact = true; sim(.3);
R.doorNow = W.wal[dr.y * 1728 + dr.x]; R.unlocked = GS.unlocked.length; await frame('t4_door');
// safe drilling anywhere
const safe = W.objs.find(o => o.d.name === 'safe'); let sp = null; for (let j = -1; j <= 1 && !sp; j++) for (let i = -1; i <= 1 && !sp; i++) if (!(W.col[(safe.ty + j) * 1728 + safe.tx + i] & 1)) sp = [safe.tx + i, safe.ty + j];
tp(sp[0], sp[1]); D.ZS.length = 0; sim(.3); R.safePrompt = PL.target && [PL.target.label, PL.target.ok, PL.target.need]; D.give(D.mkI('drill', 1)); sim(.3); IN.tap.interact = true; const cash0 = GS.cash; sim(9, () => { D.ZS.length = 0; }); R.safe = { cash: GS.cash - cash0, inv: GS.inv.map(i => i.id + ':' + (i.r ?? i.n)).join(' ') };
// humans
const base = W.humans[0]; tp(base.x0 - 6, (base.y0 + base.y1) >> 1); D.ZS.length = 0; sim(2); R.humans = D.HS.length; tp(base.x0 + 4, (base.y0 + base.y1) >> 1); PL.god = true; sim(6, () => { D.ZS.length = 0; }); R.hstate = D.HS.map(h => h.st).join(''); await frame('t4_base'); PL.god = false;
// night + siege at the shelter
tp(864, 871); D.HS.length = 0; D.ZS.length = 0; GS.clock = 23.6; GS.day = 4; GS.sh.lastAttack = 4; sim(1); PL.flash = true; D.startSiege(true); sim(14); R.siege = { on: D.SIEGE.on, left: D.SIEGE.left, zs: D.ZS.filter(z => z.siege).length, dark: D.RN.dark };
await frame('t4_siege'); PL.god = true; sim(40); R.siege2 = { zs: D.ZS.filter(z => z.siege).length, broken: GS.sh.broken.length, near: D.ZS.filter(z => Math.hypot(z.x - PL.x, z.y - PL.y) < 60).length }; await frame('t4_siege2');
return R;
