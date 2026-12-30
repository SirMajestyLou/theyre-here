// ===================================================================== the shelter: plots, traders, defenses, sieges
const SIEGE = { on: false, left: 0, t: 0, total: 0, side: 0, kills: 0, tick: 0 };
const wallet = () => GS.cash + GS.bank;
function spend(n) { if (wallet() < n) return false; const c = min(GS.cash, n); GS.cash -= c; GS.bank -= n - c; return true; }
const plotCap = k => PLOT[k].cap + (GS.sh.plots[k].lvl - 1) * 3;
const plotEvery = k => PLOT[k].every / (1 + (GS.sh.plots[k].lvl - 1) * .4);
const plotReady = k => { const st = GS.sh.plots[k]; return !!st && st.store > 0; };
function buildPlot(k) { const P2 = PLOT[k]; if (GS.sh.plots[k] || GS.sh.lvl < P2.need) return false; if (!spend(P2.cost)) { toast('Not enough money', 'bad'); sfx('deny'); return false; } GS.sh.plots[k] = { lvl: 1, t: 0, store: 0 }; applyShelter(); sfx('build'); toast(P2.name + ' built', 'good'); bus.emit('built', k); saveGame(); return true; }
function upgradePlot(k) { const st = GS.sh.plots[k]; if (!st || st.lvl >= PLOT_MAX) return false; if (!spend(plotUp(k, st.lvl))) { toast('Not enough money', 'bad'); sfx('deny'); return false; } st.lvl++; sfx('build'); toast(PLOT[k].name + ' is now level ' + st.lvl, 'good'); saveGame(); return true; }
function collectPlot(k) {
  const st = GS.sh.plots[k], P2 = PLOT[k]; if (!st || !st.store || !P2.out) return 0; let got = 0, coins = 0;
  while (st.store > 0) { const out = P2.out(st.lvl); if (out.k === 'c') { coins += out.n; } else { let left = addTo(GS.inv, out, invCap()); if (left) left = addTo(GS.stash, { k: 'i', id: out.id, n: left }, stashCap(GS.sh.lvl)); if (left) { toast('Backpack and stash are full', 'bad'); break; } } st.store--; got++; }
  if (coins) { GS.bank += coins; GS.stats.cash += coins; pickupText('+ ' + money(coins), '#ecb832'); sfx('cash'); } else if (got) sfx('pickup');
  if (got) bus.emit('collect', { k, n: got }); bus.emit('loadout'); return got;
}
function shelterUpgrade() {
  const l = GS.sh.lvl; if (l >= 12) return false; if (!spend(SHELTER_COST[l - 1])) { toast('Not enough money', 'bad'); sfx('deny'); return false; }
  GS.sh.lvl++; GS.sh.broken = []; applyShelter(); sfx('levelup'); toast('Shelter level ' + GS.sh.lvl, 'good'); GS.sh.stockDay = 0; restock(); bus.emit('shelterUp', GS.sh.lvl); saveGame(); return true;
}
const repairCost = () => GS.sh.broken.length * (15 + wallTier(GS.sh.lvl) * 20);
function repairWalls() { const c = repairCost(); if (!c) return false; if (!spend(c)) { toast('Not enough money', 'bad'); sfx('deny'); return false; } GS.sh.broken = []; applyShelter(); sfx('build'); toast('Walls repaired', 'good'); saveGame(); return true; }
function buildTurret(n) { if (GS.sh.turrets[n] || GS.sh.lvl < TURRET_NEED[n]) return false; if (!spend(TURRET_COST[n])) { toast('Not enough money', 'bad'); sfx('deny'); return false; } GS.sh.turrets[n] = 1; applyShelter(); sfx('build'); toast('Turret built', 'good'); saveGame(); return true; }
// ---- traders
const stockRar = l => l >= 12 ? 4 : l >= 10 ? 3 : l >= 7 ? 2 : l >= 4 ? 1 : 0;
function restock() {
  if (GS.sh.stockDay === GS.day) return; GS.sh.stockDay = GS.day; const l = GS.sh.lvl, st = GS.sh.stock = {};
  for (const k in TRADER) { const t = TRADER[k]; st[k] = { items: t.stock(l).filter(Boolean).map(e => [e[0], e[1]]), guns: [] }; if (t.guns) { const tier = l >= 8 ? 3 : l >= 4 ? 2 : 1, top = stockRar(l); for (let i = 0; i < 6; i++) { const w = rollWeapon(tier, 0, i >= 4); w.r = min(top, max(w.r, i === 0 ? top : irand(0, top))); w.sil = false; st[k].guns.push(w); } } }
}
const buyPrice = it => ceil(invVal(it) * (it.k === 'w' ? 2 : BUY_MULT));
const sellPrice = it => it.np || (it.k === 'i' && ITEMS[it.id].type === 'quest') ? 0 : floor(invVal(it) * SELL_MULT);
function buyItem(kind, i) { const st = GS.sh.stock[kind], e = st.items[i]; if (!e || e[1] <= 0) return; const it = mkI(e[0], 1), p = buyPrice(it); if (!canFit(GS.inv, it, invCap())) { toast('Backpack full', 'bad'); sfx('deny'); return; } if (!spend(p)) { toast('Not enough money', 'bad'); sfx('deny'); return; } e[1]--; addTo(GS.inv, it, invCap()); sfx('cash'); bus.emit('loadout'); bus.emit('buy', it); }
function buyGun(kind, i) { const st = GS.sh.stock[kind], w = st.guns[i]; if (!w) return; if (GS.inv.length >= invCap()) { toast('Backpack full', 'bad'); sfx('deny'); return; } if (!spend(buyPrice(w))) { toast('Not enough money', 'bad'); sfx('deny'); return; } st.guns.splice(i, 1); GS.inv.push(w); sfx('cash'); bus.emit('loadout'); bus.emit('buy', w); }
function sellInv(i, all) { const it = GS.inv[i]; if (!it) return; const p = sellPrice(it); if (!p) { toast('Nobody wants that.', 'bad'); return; } const n = it.k === 'i' && all ? it.n : 1; GS.bank += p * n; GS.stats.cash += p * n; if (it.k === 'w' || it.n <= n) GS.inv.splice(i, 1); else it.n -= n; sfx('cash'); bus.emit('loadout'); bus.emit('sold', p * n); }
function sellValuables() { let tot = 0; for (let i = GS.inv.length - 1; i >= 0; i--) { const it = GS.inv[i]; if (it.k === 'i' && ITEMS[it.id].type === 'value') { tot += sellPrice(it) * it.n; GS.inv.splice(i, 1); } } if (tot) { GS.bank += tot; GS.stats.cash += tot; sfx('cash'); toast('Sold for ' + money(tot), 'good'); bus.emit('loadout'); bus.emit('sold', tot); } else toast('No valuables to sell'); return tot; }
const treatCost = () => round(60 + GS.p.inf * 2.5 + (100 - GS.p.hp) * 1.2);
function treat() { if (GS.p.inf <= 0 && GS.p.hp >= 100) { toast('You are in good shape.'); return; } if (!spend(treatCost())) { toast('Not enough money', 'bad'); sfx('deny'); return; } GS.p.inf = 0; GS.p.hp = 100; sfx('heal'); toast('Doc Imani patched you up', 'good'); }
// ---- sieges
function startSiege(real) {
  const S = W.shelter, size = clamp(round(6 + GS.sh.lvl * 2.6 + min(GS.day, 20) * .4 + GS.sh.heat * .12), 6, 46);   // attacks grow with the shelter, not with the calendar
  GS.sh.lastAttack = GS.day; GS.sh.heat *= .4;
  const near = hypot(PL.x - (S.x0 + S.x1) / 2 * T, PL.y - (S.y0 + S.y1) / 2 * T) < 900;
  if (!near && !real) {
    const def = GS.sh.turrets.reduce((a, b) => a + b, 0) * 5 + wallTier(GS.sh.lvl) * 4 + (GS.sh.plots.generator ? 3 : 0), br = clamp(round((size - def) / 6), 0, 6), ok = S.wall.filter(i => !GS.sh.broken.includes(i));
    for (let k = 0; k < br && ok.length; k++) { const i = ok.splice(irand(0, ok.length - 1), 1)[0]; GS.sh.broken.push(i); }
    if (br) applyShelter(); sfx('radio'); toast(br ? 'Radio: the shelter was hit. ' + br + ' wall section' + (br > 1 ? 's are' : ' is') + ' down.' : 'Radio: the dead came to the shelter. The walls held.', br ? 'bad' : 'info'); return;
  }
  Object.assign(SIEGE, { on: true, left: size, total: size, t: 5, side: irand(0, 3), kills: 0, tick: 0 }); sfx('radio'); UI.banner("THEY'RE HERE", 'Defend the shelter'); bus.emit('siege');
}
function siegeSpawn() {
  const S = W.shelter, n = min(SIEGE.left, irand(2, 4)), side = chance(.7) ? SIEGE.side : irand(0, 3);
  for (let k = 0; k < n; k++) for (let tries = 0; tries < 12; tries++) {
    const off = irand(12, 19), along = Math.random(); let tx, ty;
    if (side === 0) { tx = S.x0 + (S.x1 - S.x0) * along; ty = S.y0 - off; } else if (side === 2) { tx = S.x0 + (S.x1 - S.x0) * along; ty = S.y1 + off; } else if (side === 3) { tx = S.x0 - off; ty = S.y0 + (S.y1 - S.y0) * along; } else { tx = S.x1 + off; ty = S.y0 + (S.y1 - S.y0) * along; }
    tx = round(tx); ty = round(ty); if (!inMap(tx, ty) || W.col[ty * MW + tx] || hypot(tx * T - PL.x, ty * T - PL.y) < max(200, viewR()) || ZS.length >= zcap()) continue;
    const z = spawnZombie(zType(GS.sh.lvl >= 9 ? 3 : GS.sh.lvl >= 5 ? 2 : 1, true), tx * T + 8, ty * T + 8, {}); z.siege = true; z.st = Z_INVEST; z.tx = PL.atShelter ? PL.x : (S.x0 + S.x1) / 2 * T; z.ty = PL.atShelter ? PL.y : (S.y0 + S.y1) / 2 * T; z.tT = 90; SIEGE.left--; break;
  }
}
function updateShelter(dt) {
  const sh = GS.sh, S = W.shelter;
  for (const k in sh.plots) { const st = sh.plots[k]; if (!PLOT[k].every) continue; const per = plotEvery(k), cap = plotCap(k); if (st.store >= cap) { st.t = 0; continue; } st.t += dt; while (st.t >= per && st.store < cap) { st.t -= per; st.store++; } }
  if (sh.underAttack > 0) sh.underAttack -= dt;
  if (sh.stockDay !== GS.day) restock();
  // night falls: maybe they come
  if (!SIEGE.on && GS.day >= 2 && sh.lastAttack < GS.day && GS.clock >= 22.4 && GS.clock < 23.5 && !GS.dead) { if (chance(clamp(.2 + sh.heat / 140 + (GS.day > 8 ? .1 : 0), 0, .75))) startSiege(false); else sh.lastAttack = GS.day; }
  if (SIEGE.on) {
    SIEGE.t -= dt; SIEGE.tick -= dt;
    if (SIEGE.t <= 0 && SIEGE.left > 0) { SIEGE.t = rand(2.2, 4); siegeSpawn(); }
    if (SIEGE.tick <= 0) { SIEGE.tick = 1; let alive = 0; for (const z of ZS) if (z.siege && !z.dead) { alive++; if (z.st < Z_INVEST || (z.st === Z_INVEST && z.tT < 60)) { z.st = Z_INVEST; z.tx = PL.atShelter ? PL.x : (S.x0 + S.x1) / 2 * T; z.ty = PL.atShelter ? PL.y : (S.y0 + S.y1) / 2 * T; z.tT = 90; z.stuck = 0; } }
      SIEGE.alive = alive; const dawn = GS.clock >= 5.5 && GS.clock < 12;
      const won = SIEGE.left <= 0 && alive === 0, fled = hypot(PL.x - S.spawn.x, PL.y - S.spawn.y) > 1500;
      if (won || dawn || fled) { SIEGE.on = false; for (const z of ZS) z.siege = false; if (fled && !won) toast('You left the shelter to the dead. Nobody pays for that.', 'bad'); if (!GS.dead && won) { const pay = SIEGE.total * (8 + sh.lvl * 4); GS.bank += pay; GS.stats.cash += pay; UI.banner('THE SHELTER HELD', 'The traders chip in ' + money(pay)); sfx('quest'); bus.emit('siegeWon'); saveGame(); } } }
  }
  // turrets
  if (PL.atShelter || SIEGE.on || sh.underAttack > 0) for (const t of S.turrets) {
    if (!t.o) continue; t.cd -= dt; if (t.cd > 0) continue; const x = t.tx * T + 8, y = t.ty * T + 4; let best = null, bd = 170;
    for (const z of ZS) { if (z.dead) continue; const d = hypot(z.x - x, z.y - y); if (d < bd) { bd = d; best = z; } }
    if (!best) { t.cd = .25; continue; }
    t.cd = 1 / (2.4 * (sh.plots.generator ? 1.5 : 1)); const a = atan2(best.y - 3 - y, best.x - x) + rand(-.04, .04); t.ang = a;
    fireRay(x, y, a, bd + 12, 15 * (sh.lvl >= 11 ? 1.7 : 1), { owner: 't', kb: .3 }); tracer(x, y - 12, HIT.x, HIT.y - 6, '#f6d890'); sfx('turret', x, y); dynLight(x, y - 12, 40, '255,214,150', .8, .05);
  }
}
