// exploit regression tests
const out = {}; const E = n => (0, eval)(n); D.startGame(true); let GS = D.GS;
// 1 death cannot be undone by reloading
D.give(D.mkW('ar', 3)); GS.cash = 500; GS.bank = 100; tp(960, 889); D.saveGame(); D.hurtPlayer(9999, null, 'bite'); out.deadSaved = JSON.parse(localStorage.getItem('theyrehere.save.v1')).dead;
D.startGame(false); GS = D.GS; out.afterReload = { dead: GS.dead, inv: GS.inv.map(i => i.id).join(','), cash: GS.cash, bank: GS.bank, hp: GS.p.hp, safe: PL.safe, pistolNoSell: E('sellPrice')(GS.eq.pistol) };
// 2 sleep only at night
GS.clock = 12; const d0 = GS.day; D.sleep(); out.sleepNoon = [GS.day - d0, GS.clock]; GS.clock = 21; GS.flags.noSiege = 1; D.sleep(); out.sleepNight = [GS.day - d0, GS.clock];
// 3 siege flee pays nothing
GS.day = 5; GS.clock = 23; tp(864, 869); D.startSiege(true); sim(1); const b0 = GS.bank; PL.x += 1700; sim(2.5); out.siegeFlee = { on: D.SIEGE.on, paid: GS.bank - b0 };
// 4 world resets between games: opened lock door closes again
D.startGame(true); GS = D.GS; let ld = null; for (const [i, d] of W.doors) if (d.lock === 1) { ld = [i, d]; break; }
GS.unlocked.push([ld[0], GS.day]); D.setWall(ld[1].x, ld[1].y, D.WK.DOOR_O); const drum = W.objs.find(o => o.d.boom); E('explodeObj')(drum); out.before = [W.wal[ld[0]], drum.off];
D.startGame(true); out.afterNew = [W.wal[ld[0]], drum.off, !!(W.ocol[drum.ty * 1728 + drum.tx] & 1)];
// 5 quest items do not linger
GS = D.GS; GS.inv.push(D.mkI('parcel', 1)); GS.stash.push(D.mkI('lockbox', 1)); E('purgeQuestItems')(); out.purged = [GS.inv.some(i => i.id === 'parcel'), GS.stash.some(i => i.id === 'lockbox')];
const q = D.makeQuest('parcel', 1); GS.quests.offers = [q]; E('acceptQuest')(0); out.parcelKept = GS.inv.some(i => i.id === 'parcel'); E('dropQuest')(0); out.parcelGone = !GS.inv.some(i => i.id === 'parcel');
// 6 chasers survive quit
tp(960, 889); PL.god = true; sim(.2); D.ZS.length = 0; for (let i = 0; i < 5; i++) { const z = D.spawnZombie('walker', PL.x + 60 + i * 10, PL.y + 40, {}); z.st = 3; } D.saveGame(); out.chaseSaved = GS.chase; D.startGame(false); out.chasersBack = D.ZS.filter(z => z.st === 3).length;
// 7 fetch quest is not free money
let worst = -1e9; for (let i = 0; i < 300; i++) for (const t of [1, 2, 3]) { const f = D.QMAKE.fetch(t); const cost = E('buyPrice')(D.mkI(f.data.item)) * f.goal; worst = Math.max(worst, f.pay - cost); } out.fetchBestProfit = worst;
// 8 hook hidden in normal play
out.sell = [E('sellPrice')(D.mkW('pistol', 0)), E('buyPrice')(D.mkW('pistol', 0))];
return out;
