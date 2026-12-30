D.startGame(true); await wait(2300);
const R = {};
tp(960, 889);  // on the highway, open ground
D.ZS.length = 0;
const z = D.spawnZombie('walker', PL.x + 90, PL.y, {}); const z2 = D.spawnZombie('runner', PL.x + 120, PL.y + 20, {});
IN.mouseSeen = false; IN.ang = 0; sim(.5);
R.alert = [z.st, z2.st];
sim(2.5); R.afterWalk = { hp: D.GS.p.hp, zd: Math.hypot(z.x - PL.x, z.y - PL.y), z2d: Math.hypot(z2.x - PL.x, z2.y - PL.y), inf: D.GS.p.inf };
await frame('t2_fight');
// shoot them
IN.ang = Math.atan2(z2.y - PL.y, z2.x - PL.x); IN.mouseFire = true; sim(.6, () => { const t = D.ZS.find(q => !q.dead); if (t) IN.ang = Math.atan2(t.y - PL.y, t.x - PL.x); }); 
sim(4, () => { const t = D.ZS.find(q => !q.dead); if (t) IN.ang = Math.atan2(t.y - PL.y, t.x - PL.x); else return false; }); IN.mouseFire = false;
R.afterShoot = { zs: D.ZS.length, kills: D.GS.stats.kills, hp: D.GS.p.hp, corpses: D.CORPSES.length };
// melee: a brute
D.GS.cur = 'melee'; const b = D.spawnZombie('walker', PL.x + 30, PL.y, {}); b.st = 0; b.wa = 0; b.seeT = 99;
IN.ang = 0; IN.mouseFire = true; sim(2); IN.mouseFire = false; R.melee = { dead: b.dead, hp: b.hp, sta: D.GS.p.sta };
// grenade
D.give(D.mkI('grenade', 2)); D.GS.eq.thr = 'grenade'; for (let i = 0; i < 6; i++) D.spawnZombie('walker', PL.x + 100 + i * 4, PL.y + (i % 3) * 5, {}).seeT = 99;
IN.ang = 0; IN.aimDist = 100; IN.tap.throw = true; sim(.2); await frame('t2_throw'); sim(2.2);
R.grenade = { zs: D.ZS.length, kills: D.GS.stats.kills, hp: D.GS.p.hp }; await frame('t2_boom');
// die
D.ZS.length = 0; for (let i = 0; i < 8; i++) D.spawnZombie('walker', PL.x + 14, PL.y + i - 4, {});
sim(20, () => !D.GS.dead); R.dead = D.GS.dead; await wait(1600); await frame('t2_dead'); R.panel = D.UI.panel;
D.UI.act('respawn', {}); sim(1); R.resp = { dead: D.GS.dead, hp: D.GS.p.hp, safe: PL.safe, eq: D.GS.eq.pistol && D.GS.eq.pistol.id, inv: D.GS.inv.length, day: D.GS.day };
return R;
