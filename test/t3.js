D.startGame(true); await wait(2300);
const R = {}, GS = D.GS;
// find a house in zone 1 with a fridge and go search it
const b = W.buildings.find(q => q && q.type === 'house' && q.zone === 1 && Math.hypot(q.x - 864, q.y - 865) > 60);
const objs = W.objs.filter(o => o.b === b.id && o.d.cont);
R.house = { n: objs.length, kinds: objs.map(o => o.d.name).join(',') };
let found = 0, got = [];
D.bus.on('got', e => got.push(e.it.id + 'x' + e.n));
for (const o of objs) {
  // stand on a free tile next to it
  let spot = null; for (let j = -1; j <= o.d.h && !spot; j++) for (let i = -1; i <= o.d.w && !spot; i++) { const tx = o.tx + i, ty = o.ty + j; if (!(W.col[ty * 1728 + tx] & 1) && W.bld[ty * 1728 + tx] === b.id) spot = [tx, ty]; }
  if (!spot) { R.noSpot = (R.noSpot || 0) + 1; continue; }
  tp(spot[0], spot[1]); D.ZS.length = 0; sim(.3); const t = PL.target; if (!t || t.o !== o) { R.miss = (R.miss || []); R.miss.push(o.d.name + ':' + (t && t.label)); continue; }
  IN.tap.interact = true; sim(.1); const hadAct = !!PL.act; sim(2.2, () => { D.ZS.length = 0; }); found += hadAct ? 1 : 0;
}
R.searched = found; R.got = got.join(' '); R.cash = GS.cash; R.inv = GS.inv.map(i => i.id + (i.n ? 'x' + i.n : '')).join(' '); R.looted = Object.keys(GS.looted).length;
await frame('t3_house');
// panels
D.UI.show('inv'); D.UI.act('sel', { src: 'inv', i: '0' }); await frame('t3_inv');
D.UI.show('stash'); await frame('t3_stash'); D.UI.act('st_all', {}); R.stash = GS.stash.length; R.invAfter = GS.inv.length;
GS.bank = 5000; D.UI.show('trade', 'gunsmith'); await frame('t3_trade'); D.UI.act('buygun', { i: '0' }); R.bought = GS.inv.map(i => i.id).join(',');
D.UI.show('bench'); await frame('t3_bench'); D.UI.act('shup', {}); D.UI.act('shup', {}); R.lvl = GS.sh.lvl;
D.UI.show('plot', 'garden'); D.UI.act('pbuild', {}); await frame('t3_plot'); R.plots = Object.keys(GS.sh.plots);
D.UI.show('board'); await frame('t3_board'); D.UI.act('qacc', { i: '0' }); R.q = GS.quests.active.map(q => q.type);
D.UI.show('map'); await frame('t3_map'); D.UI.show('settings'); await frame('t3_set'); D.UI.act('tab', { i: '1' }); await frame('t3_set2'); D.UI.show('help'); await frame('t3_help'); D.UI.show('radio'); D.UI.show('sleep'); D.UI.show('pause'); D.UI.show('trade', 'medic'); D.UI.act('tab', { i: '1' }); D.UI.show('trade', 'general'); D.UI.show('trade', 'locksmith');
D.UI.close(); R.equipBest = D.equipBest(true); R.eq = Object.fromEntries(['melee','pistol','smg','shotgun','rifle','sniper'].map(c => [c, GS.eq[c] && GS.eq[c].id + ':' + GS.eq[c].r]));
R.save = D.saveGame(); const bank = GS.bank; D.startGame(false); await wait(100); R.loaded = { bank: D.GS.bank === bank, lvl: D.GS.sh.lvl, plots: Object.keys(D.GS.sh.plots), stash: D.GS.stash.length, q: D.GS.quests.active.length };
return R;
