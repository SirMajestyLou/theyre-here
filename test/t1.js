D.startGame(true); await wait(2300);
const S = W.shelter;
// out of the bunker
tp(S.door.ox, S.door.oy - 2); keys({ s: 1 }); sim(3); keys();
const out1 = { safe: PL.safe, y: PL.y / T, doorKind: W.wal[S.door.y * 1728 + S.door.x] };
await frame('t1_out');
// to the gate and through
tp(863.5, 881); keys({ s: 1 }); sim(4); keys();
const out2 = { y: PL.y / T, gate: S.gateOpen, at: PL.atShelter };
await frame('t1_gate');
// fire the pistol, reload
IN.mouseFire = true; sim(4); IN.mouseFire = false; const w = D.GS.eq.pistol; const mag1 = w.mag, rel = PL.reloadT; sim(2);
return { out1, out2, mag1, rel, mag2: w.mag, noise: PL.noise, zs: D.ZS.length, chasing: PL.seenBy, hp: D.GS.p.hp };
