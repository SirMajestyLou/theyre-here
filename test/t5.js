D.startGame(true); await wait(2300);
IN.touch = true; document.body.classList.add('touch'); D.fit();
tp(1000, 889); D.ZS.length = 0; for (let i = 0; i < 4; i++) D.spawnZombie('walker', PL.x + 60 + i * 12, PL.y - 20 + i * 9, {});
IN.ang = 0; sim(1.2);
// fake thumbs for the picture
IN.L.on = true; IN.L.ox = 90; IN.L.oy = innerHeight - 110; IN.L.x = 110; IN.L.y = innerHeight - 120; IN.Rs.on = true; IN.Rs.ox = innerWidth - 190; IN.Rs.oy = innerHeight - 190; IN.Rs.x = innerWidth - 170; IN.Rs.y = innerHeight - 196;
D.GS.quests.active.push(D.makeQuest('cull', 1)); sim(.2); PL.target = { type: 'search', label: 'Search car', ok: true, tx: 262, ty: 383 };
for (let i = 0; i < 14; i++) D.draw(.016); D.UI.hudT = 0; D.UI.hud(.01); PL.target = { type: 'search', label: 'Search car', ok: true, tx: 262, ty: 383 }; D.UI.hudT = 0; D.UI.hud(.01);
await shot('t5_' + (innerWidth > innerHeight ? 'land' : 'port'));
D.UI.show('inv'); await shot('t5_inv_' + (innerWidth > innerHeight ? 'land' : 'port'));
D.UI.show('settings'); D.UI.act('tab', { i: '1' }); await shot('t5_set_' + (innerWidth > innerHeight ? 'land' : 'port'));
return { vw: D.RN.vw, vh: D.RN.vh, ps: D.RN.ps };
