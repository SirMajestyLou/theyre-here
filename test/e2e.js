// real keyboard and mouse, real clicks on real buttons: the game exactly as a player drives it (run with Q='?dev')
const R = {}, GSf = () => D.GS, ok = (name, v) => { R[name] = v; };
ok('titleShown', !document.getElementById('title').classList.contains('hide'));
ok('newGame', await clickSel('#title [data-act="new"]')); await wait(2600); ok('playing', D.UI.playing); ok('pathShown', D.UI.panel === 'path'); ok('pathGotIt', await clickSel('#panel [data-act="resume"]')); await wait(150); ok('pathClosed', !D.UI.panel);
let GS = GSf();
// movement
const x0 = PL.x, y0 = PL.y; await keyDown('d'); await wait(500); await keyUp('d'); ok('moveD', PL.x - x0 > 15); await keyDown('a'); await wait(500); await keyUp('a'); ok('moveA', Math.abs(PL.x - x0) < 12);
await keyDown('w'); await wait(300); await keyUp('w'); ok('moveW', y0 - PL.y > 8); await keyDown('s'); await wait(300); await keyUp('s');
// sprint drains stamina
const st0 = GS.p.sta; await keyDown('Shift'); await keyDown('d'); await wait(700); await keyUp('d'); await keyUp('Shift'); ok('sprintDrain', GS.p.sta < st0 - 5); await keyDown('a'); await wait(900); await keyUp('a');
// aim with the mouse
await mouse('move', 640 + 200, 360); await wait(120); const a1 = IN.ang; await mouse('move', 640, 360 - 200); await wait(120); ok('aim', Math.abs(a1) < .3 && Math.abs(IN.ang + Math.PI / 2) < .3);
// fire, reload
const m0 = GS.eq.pistol.mag; await mouse('down'); await wait(120); await mouse('up'); await wait(100); ok('fire', GS.eq.pistol.mag === m0 - 1); await press('r'); await wait(1700); ok('reload', GS.eq.pistol.mag === 12);
// weapon switching
await press('1'); await wait(80); ok('key1', GS.cur === 'melee'); await press('2'); await wait(80); ok('key2', GS.cur === 'pistol'); await mouse('wheel', 0, 100); await wait(120); ok('wheel', GS.cur === 'melee'); await press('2'); await wait(300);
// toggles
await press('c'); await wait(80); ok('sneak', PL.sneak === true); await press('c'); await wait(80); await press('f'); await wait(80); ok('flash', PL.flash === true); await press('f'); await wait(60);
// consumables
GS.p.hp = 50; GS.p.hun = 30; GS.p.thi = 30; await press('q'); await wait(80); ok('heal', GS.p.hp > 50); await press('z'); await wait(80); ok('eat', GS.p.hun > 30); await press('x'); await wait(80); ok('drink', GS.p.thi > 30);
// throw (G and right click), cycle
D.give(D.mkI('decoy', 2)); D.give(D.mkI('molotov', 1)); await press('g'); await wait(200); ok('throwG', D.GS.inv.filter(i => i.id === 'decoy').reduce((a, i) => a + i.n, 0) === 1); await press('t'); await wait(80); ok('cycleThrow', GS.eq.thr === 'molotov' || GS.eq.thr === 'decoy');
await wait(700); const before = GS.inv.reduce((a, i) => a + (i.n || 1), 0); await mouse('click', 700, 300, 'right'); await wait(200); ok('throwRightClick', GS.inv.reduce((a, i) => a + (i.n || 1), 0) === before - 1);
// menus by key
await press('Tab'); await wait(150); ok('tabOpens', D.UI.panel === 'inv'); ok('bestBtn', await clickSel('#panel [data-act="best"]')); await press('Tab'); await wait(150); ok('tabCloses', D.UI.panel === null);
await press('i'); await wait(150); ok('iOpens', D.UI.panel === 'inv'); await press('Escape'); await wait(150); ok('escCloses', D.UI.panel === null);
await press('m'); await wait(150); ok('mapOpens', D.UI.panel === 'map'); await press('m'); await wait(150); ok('mapCloses', D.UI.panel === null);
await press('Escape'); await wait(150); ok('pause', D.UI.panel === 'pause'); const t0 = GS.t; await wait(400); ok('pausedFrozen', GS.t === t0);
ok('settingsBtn', await clickSel('#panel [data-act="show"][data-p="settings"]')); await wait(100); ok('settings', D.UI.panel === 'settings'); await press('Escape'); await wait(120); ok('backToPause', D.UI.panel === 'pause'); await press('Escape'); await wait(120); ok('resumed', D.UI.panel === null);
await press('p'); await wait(120); ok('pKeyPause', D.UI.panel === 'pause'); ok('resumeBtn', await clickSel('#panel [data-act="resume"]')); await wait(100);
// HUD buttons by mouse
ok('bagBtn', await clickSel('#hud [data-act="inv"]')); await wait(120); ok('bagOpen', D.UI.panel === 'inv'); ok('xBtn', await clickSel('#panel .x')); await wait(100); ok('xClosed', D.UI.panel === null);
// interact: bed, stash, board, bench, traders, plot
const use = async (pred, label) => { const o = W.objs.find(pred); if (!o) return 'missing'; let spot = null; for (const [i, j] of [[0, o.d.h], [0, -1], [-1, 0], [o.d.w, 0], [1, o.d.h], [o.d.w - 1, -1]]) { const k = (o.ty + j) * 1728 + o.tx + i; if (!(W.col[k] & 1)) { spot = [o.tx + i, o.ty + j]; break; } } if (!spot) return 'nospot'; tp(spot[0], spot[1]); await wait(260); await press('e'); await wait(200); const p = D.UI.panel; return p; };
ok('bed', await use(o => o.d.use === 'bed')); await press('e'); await wait(150); ok('eCloses', D.UI.panel === null);
ok('stash', await use(o => o.d.use === 'stash')); if (D.UI.panel) { ok('storeAll', await clickSel('#panel [data-act="st_all"]')); await wait(80); ok('stored', GS.inv.length === 0 && GS.stash.length > 1); await clickSel('#panel [data-act="st_out"]'); await wait(80); ok('tookOut', GS.inv.length === 1); await press('Escape'); await wait(120); }
ok('board', await use(o => o.d.use === 'board')); if (D.UI.panel) { ok('accept', await clickSel('#panel [data-act="qacc"]')); await wait(80); ok('accepted', GS.quests.active.length === 1); ok('abandon', await clickSel('#panel [data-act="qdrop"]')); await wait(80); ok('abandoned', GS.quests.active.length === 0); ok('offersLeft', GS.quests.offers.length === 3); await press('Escape'); await wait(120); }
GS.bank = 5000; ok('bench', await use(o => o.d.use === 'bench')); if (D.UI.panel) { ok('upgrade', await clickSel('#panel [data-act="shup"]')); await wait(100); ok('lvl2', GS.sh.lvl === 2); await press('Escape'); await wait(120); }
ok('trader', await use(o => o.d.use === 'trader' && o.trader === 'general')); if (D.UI.panel) { const bk = GS.bank; ok('buy', await clickSel('#panel [data-act="buy"]')); await wait(80); ok('bought', GS.bank < bk); await clickSel('#panel [data-act="tab"][data-i="1"]'); await wait(80); const b2 = GS.bank; ok('sell', await clickSel('#panel [data-act="sell"]')); await wait(80); ok('sold', GS.bank > b2); await press('Escape'); await wait(120); }
ok('plot', await use(o => o.d.use === 'plot' && o.plot === 'garden')); if (D.UI.panel) { ok('build', await clickSel('#panel [data-act="pbuild"]')); await wait(100); ok('built', !!GS.sh.plots.garden); await press('Escape'); await wait(120); }
ok('radio', await use(o => o.d.use === 'radio')); if (D.UI.panel) { await press('Escape'); await wait(120); }
// save and quit, continue
await press('Escape'); await wait(150); ok('quitBtn', await clickSel('#panel [data-act="quit"]')); await wait(200); ok('atTitle', !D.UI.playing && !document.getElementById('title').classList.contains('hide')); ok('continueBtn', await clickSel('#title [data-act="continue"]')); await wait(2400); GS = GSf(); ok('continued', D.UI.playing && GS.sh.lvl === 2 && !!GS.sh.plots.garden);
// death and the respawn button
tp(960, 889); await wait(200); D.hurtPlayer(999, null, 'bite'); await wait(1900); ok('deathPanel', D.UI.panel === 'death'); await press('Escape'); await wait(100); ok('escIgnoredWhenDead', D.UI.panel === 'death'); ok('respawnBtn', await clickSel('#panel [data-act="respawn"]')); await wait(400); ok('alive', !GSf().dead && PL.safe);
R.failed = Object.keys(R).filter(k => R[k] === false || R[k] === 0 || R[k] === 'missing' || R[k] === 'nospot' || R[k] === null);
return R;
