// random play: every input, every panel, long enough to cross days and die a few times
D.startGame(true); await wait(2300); D.AU.init();
const R = { deaths: 0, panels: 0 }, rnd = Math.random, GS = () => D.GS;
for (const k in window) {} 
const acts = ['interact', 'reload', 'flash', 'heal', 'eat', 'drink', 'throw', 'cycleThrow', 'sneak', 'best', 'next', 'prev', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'fire'];
const panels = ['inv', 'stash', 'board', 'bench', 'radio', 'sleep', 'map', 'pause', 'settings', 'help'];
let dir = {}, t = 0;
for (let step = 0; step < 60 * 60 * 14; step++) {
  if (step % 45 === 0) { dir = {}; for (const k of ['w', 'a', 's', 'd']) if (rnd() < .35) dir[k] = 1; if (rnd() < .3) dir.shift = 1; IN.keys = dir; IN.mouseSeen = false; IN.ang = rnd() * 6.28; IN.aimDist = 40 + rnd() * 140; IN.mouseFire = rnd() < .3; }
  if (rnd() < .03) IN.tap[acts[Math.floor(rnd() * acts.length)]] = true;
  if (step % 2000 === 500) { D.give(D.mkI(['grenade', 'molotov', 'decoy', 'key1', 'drill', 'medkit', 'sil', 'armor2', 'pack1', 'antib'][Math.floor(rnd() * 10)], 2)); D.give(D.mkW(Object.keys(D.WEAP)[1 + Math.floor(rnd() * 19)], Math.floor(rnd() * 5))); }
  if (step % 3000 === 1500) { const p = Object.values(W.pois)[Math.floor(rnd() * Object.keys(W.pois).length)]; let tx = p.x, ty = p.y; for (let k = 0; k < 200 && (W.col[ty * 1152 + tx] & 1); k++) { tx = p.x + Math.floor(rnd() * 20 - 10); ty = p.y + Math.floor(rnd() * 20 - 10); } tp(tx, ty); }
  if (step % 5000 === 2500) { D.GS.clock = 22.3; D.GS.sh.heat = 100; }
  if (step % 4000 === 100) { D.GS.bank += 3000; }
  if (step % 700 === 350) {
    const p = panels[Math.floor(rnd() * panels.length)]; D.UI.show(p, p === 'trade' ? 'general' : undefined); R.panels++;
    const btns = [...document.querySelectorAll('#panel [data-act]')].filter(b => !b.disabled && !['quit', 'wipe', 'new', 'cfgreset'].includes(b.dataset.act)); for (let k = 0; k < 4 && btns.length; k++) { const b = btns[Math.floor(rnd() * btns.length)]; if (document.body.contains(b)) b.click(); }
    for (const tr of ['general', 'medic', 'gunsmith', 'locksmith']) if (rnd() < .2) { D.UI.show('trade', tr); const bb = [...document.querySelectorAll('#panel [data-act]')].filter(b => !b.disabled); for (let k = 0; k < 3 && bb.length; k++) { const b = bb[Math.floor(rnd() * bb.length)]; if (document.body.contains(b) && b.dataset.act !== 'close') b.click(); } }
    if (rnd() < .3) { D.UI.show('plot', ['garden', 'water', 'scrap', 'generator', 'workshop'][Math.floor(rnd() * 5)]); const bb = [...document.querySelectorAll('#panel .btn')].filter(b => !b.disabled); bb.forEach(b => document.body.contains(b) && b.click()); }
    if (D.UI.panel) D.UI.close(); if (!D.UI.playing) { R.quit = step; break; }
  }
  D.update(1 / 60); if (step % 7 === 0) { D.draw(.016); D.UI.hud(.1); }
  if (D.GS.dead) { R.deaths++; for (let k = 0; k < 30; k++) D.update(1 / 60); await wait(1500); D.UI.act('respawn', {}); }
  for (const v of [PL.x, PL.y, D.GS.p.hp, D.GS.p.sta, D.GS.cash, D.GS.bank, D.GS.clock]) if (!isFinite(v)) { R.nan = step; step = 1e9; }
  if (step % 20000 === 0) { D.saveGame(); if (!D.loadGame()) { R.loadFail = step; break; } }
}
const g = D.GS; R.day = g.day; R.kills = g.stats.kills; R.lvl = g.sh.lvl; R.zs = D.ZS.length; R.inv = g.inv.length; R.stash = g.stash.length; R.bank = g.bank; R.quests = g.stats.quests; R.looted = g.stats.looted; R.plots = Object.keys(g.sh.plots); R.live = D.AU.live; R.fx = D.FX.length;
return R;
