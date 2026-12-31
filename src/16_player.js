// ===================================================================== the survivor: moving, fighting, looting, staying alive
function hurtPlayer(dmg, from, kind) {
  if (GS.dead || PL.god) return;
  if (PL.veh && vehAbsorb(dmg, from, kind)) return;   // the car takes it; a bicycle only throws you off
  const ar = ARMOR[GS.eq.armor] || 0; dmg *= 1 - ar * (kind === 'fire' ? .4 : 1);
  GS.p.hp -= dmg; PL.lastHurt = 0; PL.hurtT = .3; shake(kind === 'blast' ? 6 : 3); sfx('hurt'); vib(60); UI.flash('hurt');
  if (kind === 'bite' && from && from.T) { GS.p.inf = min(100, GS.p.inf + from.T.inf * (1 - ar * .5)); if (from.x !== undefined) blood(PL.x, PL.y, atan2(PL.y - from.y, PL.x - from.x), 3); }
  if (PL.act && PL.act.type !== 'drill') PL.act = null;
  if (GS.p.hp <= 0) die(kind);
}
function die(kind) {
  if (PL.veh) vehLeave(true);   // the vehicle stays right where you died
  GS.p.hp = 0; GS.dead = true; GS.stats.deaths++; PL.act = null; sfx('die'); shake(6);
  let val = GS.cash, n = 0; for (const it of GS.inv) { val += invVal(it) * (it.n || 1); n += it.n || 1; } for (const c of CLS) if (GS.eq[c]) { val += invVal(GS.eq[c]); n++; }
  const cause = kind === 'bite' ? 'Torn apart by the dead' : kind === 'shot' ? 'Shot by the living' : kind === 'blast' ? 'Caught in a blast' : kind === 'fire' ? 'Burned' : kind === 'infection' ? 'The infection won' : kind === 'hunger' ? 'Starved' : kind === 'thirst' ? 'Died of thirst' : 'Dead';
  bus.emit('death'); saveGame(); cloudPush(true); UI.death({ cause, val, n, day: GS.day, kills: GS.stats.kills });
}
function clearWorldEnts() { ZS.length = HS.length = PJ.length = FIRES.length = DECOYS.length = ALARMS.length = DROPS.length = FX.length = TR.length = NR.length = DL.length = NUMS.length = MARKS.length = 0; POP.clear(); for (const r of W.humans) r.live = false; SIEGE.on = false; }
function respawn() {
  GS.inv = []; for (const c of CLS) GS.eq[c] = null; GS.eq.armor = 0; GS.eq.pack = 0; GS.cash = 0; GS.cur = 'melee';
  Object.assign(GS.p, { hp: 100, sta: 100, hun: 70, thi: 70, inf: 0 }); PL.x = W.shelter.spawn.x; PL.y = W.shelter.spawn.y; PL.act = null; PL.reloadT = 0; PL.flash = false; PL.sneak = false; PL.veh = null;
  if (GS.clock > 7.5) GS.day++; GS.clock = 7.5; newDay(true);
  clearWorldEnts(); CORPSES.length = 0;
  for (const k in GS.looted) delete GS.looted[k];   // a new life finds the world restocked, so no two runs go the same way
  const anyW = GS.stash.some(it => it.k === 'w'); if (!anyW) { GS.eq.melee = mkW('knife', 0); GS.eq.pistol = mkW('pistol', 0); GS.eq.melee.np = GS.eq.pistol.np = 1; GS.cur = 'pistol'; GS.inv.push(mkI('bandage', 1), mkI('water', 1), mkI('beans', 1)); toast('Ortega left you a knife and a pistol. "Last time."', 'good'); }
  GS.dead = false; gateSet(false); CAM.x = PL.x; CAM.y = PL.y; FLOWDIRTY = true; saveGame(); cloudPush(true); bus.emit('loadout');
}
// ---- time
function newDay(quiet) {
  GS.sh.heat = max(0, GS.sh.heat * .5 - 5);
  // locked rooms that were opened seal themselves again once their loot has had time to come back
  for (let i = GS.unlocked.length - 1; i >= 0; i--) { const u = GS.unlocked[i]; if (GS.day - u[1] >= 5) { const tx = u[0] % MW, ty = floor(u[0] / MW); if (hypot(tx * T - PL.x, ty * T - PL.y) > 700) { if (W.wal[u[0]] === WK.DOOR_O || W.wal[u[0]] === WK.DOOR_B) setWall(tx, ty, WK.DOOR); GS.unlocked.splice(i, 1); } } }
  for (const k in GS.looted) if (GS.day - GS.looted[k] >= 6) delete GS.looted[k];
  GS.stats.best = max(GS.stats.best, GS.day); bus.emit('day', quiet);
}
function tickTime(dt) {
  GS.t += dt; GS.clock += dt * 24 / DAYLEN;
  if (GS.clock >= 24) { GS.clock -= 24; GS.day++; newDay(); toast('Day ' + GS.day, 'info'); }
  const d = darkAt(GS.clock); RN.dark = CFG.lighting ? d : 0; const dusk = d > 0 && d < 1 ? sin(d * PI) : 0;
  RN.amb[0] = lerp(255, 44, d) + dusk * 26; RN.amb[1] = lerp(255, 50, d) - dusk * 6; RN.amb[2] = lerp(255, 88, d) - dusk * 30;
}
const canSleep = () => GS.clock >= 19 || GS.clock < 5;
function sleep() {
  if (!canSleep()) { toast('You are not tired yet. The bed is for after dark (19:00).', 'bad'); sfx('deny'); return; }
  if (ZS.some(z => z.st === Z_CHASE) || GS.sh.underAttack > 0 || SIEGE.on) { toast('You cannot sleep with the dead at the walls.', 'bad'); sfx('deny'); return; }
  let h = GS.clock < 7 ? 7 - GS.clock : 31 - GS.clock; if (h < 1) h += 24; const through = GS.clock >= 19 || GS.clock < 5 || h > 9;
  const wake = through && GS.day >= 2 && chance(clamp(.18 + GS.sh.heat / 200, 0, .6)) && !GS.flags.noSiege;
  if (wake) { const until = GS.clock >= 19 ? (26 - GS.clock) : max(.5, 2 - GS.clock); h = min(h, until); }
  GS.clock += h; while (GS.clock >= 24) { GS.clock -= 24; GS.day++; newDay(true); }
  GS.t += h * DAYLEN / 24 * .25; const p = GS.p; p.hun = max(12, p.hun - h * 2.6); p.thi = max(12, p.thi - h * 3.2); p.hp = min(100, p.hp + h * 7); p.inf = max(0, p.inf - h * 4); p.sta = 100;
  for (const k in GS.sh.plots) { const st = GS.sh.plots[k], P2 = PLOT[k]; if (P2.every) st.t += h * DAYLEN / 24 * .5; }
  clearWorldEnts(); UI.fade(wake ? 'You wake to hammering on the walls.' : 'Day ' + GS.day + '. ' + clockStr()); if (wake) startSiege(true); else if (through) GS.sh.lastAttack = GS.day;
  saveGame(); bus.emit('sleep');
}
// ---- using things
function useItem(id, quiet) {
  const it = ITEMS[id], p = GS.p; if (!it || !countItem(id)) return false;
  if (it.type === 'food' || it.type === 'drink' || it.type === 'med') {
    if (it.type === 'food' && p.hun >= 99 && !it.hp) { if (!quiet) toast('You are not hungry.'); return false; }
    if (it.type === 'drink' && p.thi >= 99) { if (!quiet) toast('You are not thirsty.'); return false; }
    if (it.type === 'med' && p.hp >= 100 && !(it.inf && p.inf > 0) && !(it.sta && p.sta < 60)) { if (!quiet) toast('You do not need that right now.'); return false; }
    takeItem(id); if (it.hun) p.hun = min(100, p.hun + it.hun); if (it.thi) p.thi = min(100, p.thi + it.thi); if (it.hp) p.hp = min(100, p.hp + it.hp); if (it.sta) p.sta = min(100, p.sta + it.sta); if (it.inf) p.inf = max(0, p.inf + it.inf);
    sfx(it.type === 'food' ? 'eat' : it.type === 'drink' ? 'drink' : 'heal'); pickupText('Used ' + it.name, '#9ac8e0'); bus.emit('use', id); return true;
  }
  if (it.type === 'armor' || it.type === 'pack') {
    const slot = it.type, old = GS.eq[slot];
    if (it.type === 'pack' && it.tier < old && GS.inv.length - 1 + 1 > PACKSLOTS[it.tier]) { toast('Too much to carry in a smaller pack.', 'bad'); return false; }
    takeItem(id); GS.eq[slot] = it.tier; if (old) GS.inv.push(mkI(slot + old, 1)); sfx('pickup'); bus.emit('loadout'); return true;
  }
  if (it.type === 'mod') { const w = GS.eq[GS.cur]; if (!w || WEAP[w.id].cls === 'melee') { toast('Hold the gun you want to fit it to.', 'bad'); return false; } if (WEAP[w.id].nosil) { toast('A suppressor does not fit a shotgun.', 'bad'); return false; } if (w.sil) { toast('That gun already has one.', 'bad'); return false; } takeItem(id); w.sil = true; sfx('reloadEnd'); toast('Suppressor fitted to ' + WEAP[w.id].name, 'good'); bus.emit('loadout'); return true; }
  if (it.type === 'throw') { GS.eq.thr = id; bus.emit('loadout'); return true; }
  return false;
}
function equipFromInv(i) { const it = GS.inv[i]; if (!it || it.k !== 'w') return; const c = WEAP[it.id].cls, old = GS.eq[c]; GS.inv.splice(i, 1); GS.eq[c] = it; if (old) GS.inv.push(old); GS.cur = c; PL.reloadT = 0; sfx('reload'); bus.emit('loadout'); }
function unequip(c) { const it = GS.eq[c]; if (!it) return; if (GS.inv.length >= invCap()) { toast('Backpack full', 'bad'); return; } GS.inv.push(it); GS.eq[c] = null; if (GS.cur === c) GS.cur = CLS.find(k => GS.eq[k]) || 'melee'; PL.reloadT = 0; bus.emit('loadout'); }
function quickUse(kind) {
  const p = GS.p, have = id => countItem(id) > 0; let id = null;
  if (kind === 'heal') { if (p.inf >= 40 && have('antib')) id = 'antib'; else if (p.hp <= 50 && have('medkit')) id = 'medkit'; else if (p.hp < 100 && have('bandage')) id = 'bandage'; else if (p.hp < 100 && have('medkit')) id = 'medkit'; else if (p.hp < 100 && have('pills')) id = 'pills'; else if (p.inf > 0 && have('antib')) id = 'antib'; else if (p.inf > 0 && have('medkit')) id = 'medkit'; else { toast(have('bandage') || have('medkit') || have('antib') || have('pills') ? 'You do not need that right now.' : 'No medicine', 'bad'); return; } }
  else if (kind === 'eat') { const order = p.hun > 65 ? ['snack', 'veg', 'beans', 'mre'] : p.hun > 35 ? ['veg', 'beans', 'snack', 'mre'] : ['mre', 'beans', 'veg', 'snack']; id = order.find(have); if (!id) { toast('No food', 'bad'); return; } }
  else { id = ['water', 'soda'].find(have); if (!id) { toast('Nothing to drink', 'bad'); return; } }
  useItem(id);
}
function switchTo(c) { if (c === GS.cur) return; if (c !== 'melee' && !GS.eq[c]) return; GS.cur = c; PL.reloadT = 0; PL.swing = 0; PL.fireCd = max(PL.fireCd, .18); sfx('reload', undefined, undefined, .6); bus.emit('loadout'); }
function cycleWeapon(dir) { const have = CLS.filter(c => c === 'melee' || GS.eq[c]); const i = have.indexOf(GS.cur); switchTo(have[(i + dir + have.length) % have.length]); }
function startReload() { const w = curW(), d = WEAP[w.id]; if (d.cls === 'melee' || PL.reloadT > 0 || w.mag >= d.mag) return; PL.reloadTot = PL.reloadT = wReload(w); sfx('reload'); }
const THROWS = ['grenade', 'molotov', 'decoy'];
function doThrow() {
  if (PL.throwCd > 0) return; let id = GS.eq.thr; if (!countItem(id)) { id = THROWS.find(t => countItem(t)); if (!id) { toast('Nothing to throw', 'bad'); return; } GS.eq.thr = id; }
  takeItem(id); PL.throwCd = .6; throwItem(id, PL.x, PL.y - 2, IN.ang, clamp(IN.aimDist, 40, 175)); bus.emit('loadout');
}

// ---- looting and interaction
const LOOTLEFT = new Map();
const lootKey = o => o.ty * MW + o.tx;
const isLooted = o => { const d = GS.looted[lootKey(o)]; return d !== undefined && GS.day - d < (o.lock ? 4 : 2); };
const CONTN = { sofa: 'sofa', bed: 'bed', kitchen: 'kitchen', fridge: 'fridge', dresser: 'drawers', shelf: 'shelves', desk: 'desk', register: 'register', vending: 'vending machine', crate: 'crate', milcrate: 'army crate', locker: 'locker', gunrack: 'gun rack', medcab: 'medicine cabinet', safe: 'safe', toolbox: 'toolbox', duffel: 'bag', trash: 'trash', mail: 'mailbox', car: 'car', supply: 'supply drop' };
const USEN = { bed: 'Sleep', stash: 'Open stash', board: 'Job board', radio: 'Radio', bench: 'Shelter upgrades', garage: 'Garage' };
function findTarget() {
  if (PL.veh) { const d = VEH[PL.veh.id]; return { type: 'vexit', label: d.bike ? 'Get off the bicycle' : 'Get out of the ' + d.name, ok: true }; }
  if (!PL.safe) for (const v of GS.veh) if (vehDist(v, PL.x, PL.y) < 11) { const d = VEH[v.id], dead = !d.bike && v.hp <= 0, c = dead ? vehPatchCost(v) : 0; return { type: 'veh', v, label: dead ? 'Patch up the ' + d.name + ' (' + money(c) + ')' : d.bike ? 'Ride the bicycle' : 'Drive the ' + d.name, ok: !dead || wallet() >= c, need: 'Not enough money' }; }
  const px = PL.x, py = PL.y - 2, ptx = tileOf(px), pty = tileOf(py); let best = null, bd = 15, far = null, bd2 = 31;
  const cx0 = max(0, floor((px - 80) / CP)), cx1 = min(CW - 1, floor((px + 80) / CP)), cy0 = max(0, floor((py - 80) / CP)), cy1 = min(CH - 1, floor((py + 80) / CP));
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) for (const o of W.cobjs[cy * CW + cx]) {
    const d = o.d; if (o.off || o.nl || (!d.cont && !d.use)) continue; if (d.cont && isLooted(o)) continue;
    const x0 = o.tx * T, y0 = o.ty * T, x1 = x0 + d.w * T, y1 = y0 + d.h * T, dx = px < x0 ? x0 - px : px > x1 ? px - x1 : 0, dy = py < y0 ? y0 - py : py > y1 ? py - y1 : 0, dist = hypot(dx, dy) - (d.use ? 4 : 0);
    if (dist < bd) { bd = dist; best = o; }
    else if (dist < 31 && dist < bd2 && d.cont) { bd2 = dist; far = o; }
  }
  // nothing in arm's reach: lean over a counter or a crate for the thing behind it, but never through a wall
  if (!best && far) { const d = far.d, cx = clamp(px, far.tx * T + 2, (far.tx + d.w) * T - 2), cy = clamp(py, far.ty * T + 2, (far.ty + d.h) * T - 2); let ok = true; const f = rayTiles(px, py, cx, cy, 6); if (f < 1) { const hx = RAYT.x, hy = RAYT.y; ok = hx >= far.tx && hx < far.tx + d.w && hy >= far.ty && hy < far.ty + d.h; if (!ok) { const k = W.wal[hy * MW + hx]; ok = !k && !SOLIDW[k] && !!(W.ocol[hy * MW + hx]); } } if (ok) best = far; }
  let tg = null;
  if (best) {
    const d = best.d;
    if (d.cont) { const safe = d.drill; tg = { type: safe ? 'drill' : 'search', o: best, label: safe ? 'Drill the safe' : 'Search ' + (CONTN[d.cont] || d.cont), ok: !safe || countItem('drill') > 0, need: safe ? 'Needs a Safe Drill' : '' }; }
    else if (d.use === 'trader') tg = { type: 'trader', o: best, label: 'Trade with ' + TRADER[best.trader].name, ok: true };
    else if (d.use === 'plot') tg = { type: 'plot', o: best, label: PLOT[best.plot].name + (GS.sh.plots[best.plot] ? plotReady(best.plot) ? ' (collect)' : '' : ' (empty plot)'), ok: true };
    else tg = { type: d.use, o: best, label: USEN[d.use] || d.use, ok: true };
  }
  // doors: the tile you face, then the ones beside you
  const f = faceOf(PL.ang), dirs = [[[0, 1], [1, 0], [0, -1], [-1, 0]][f], [1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [ax, ay] of dirs) {
    const tx = ptx + ax, ty = pty + ay; if (!inMap(tx, ty)) continue; const i = ty * MW + tx, k = W.wal[i];
    if (k === WK.DOOR) { const dr = W.doors.get(i); if (dr && doorLocked(dr)) { const id = 'key' + dr.lock; return { type: 'unlock', tx, ty, dr, label: 'Swipe ' + TIERN[dr.lock] + ' keycard', ok: countItem(id) > 0, need: 'Needs a ' + ITEMS[id].name, tier: dr.lock }; } if (!tg) tg = { type: 'open', tx, ty, label: 'Open door', ok: true }; }
    else if (k === WK.DOOR_O && !tg && W.doors.has(i)) tg = { type: 'close', tx, ty, label: 'Close door', ok: true };
  }
  return tg;
}
function interact() {
  const t = PL.target; if (!t || PL.act) return;
  if (!t.ok) { toast(t.need, 'bad'); sfx(t.type === 'unlock' ? 'locked' : 'deny'); return; }
  if (t.type === 'search' || t.type === 'drill') {
    const o = t.o, d = o.d, dur = t.type === 'drill' ? 8 : d.cont === 'supply' ? 2.4 : min(1.6, .55 + d.w * d.h * .13);
    PL.act = { type: t.type, o, t: 0, dur, x: PL.x, y: PL.y, tick: 0, label: t.type === 'drill' ? 'Drilling' : 'Searching' };
    if (t.type === 'drill') { takeItem('drill'); saveGame(); toast('Drilling. It is loud. Stay close and hold them off.', 'bad'); bus.emit('loadout'); }
    else if (d.alarm && !o.alarmDone && hash2(o.id, GS.day * 31 + 7) % 100 < 13) { o.alarmDone = true; startAlarm(o); }
  }
  else if (t.type === 'unlock') { takeItem('key' + t.tier); GS.unlocked.push([t.ty * MW + t.tx, GS.day]); setTimeout(saveGame, 0); sfx('key', t.tx * T + 8, t.ty * T + 8); openDoor(t.tx, t.ty, true); toast(ITEMS['key' + t.tier].name + ' used', 'good'); GS.flags['k' + t.tier] = 1; bus.emit('unlock', t); bus.emit('loadout'); }
  else if (t.type === 'open') { if (openDoor(t.tx, t.ty)) PL.autoD.push(t.ty * MW + t.tx); }
  else if (t.type === 'close') { if (!closeDoor(t.tx, t.ty)) sfx('deny'); }
  else if (t.type === 'veh') vehEnter(t.v);
  else if (t.type === 'vexit') vehLeave();
  else if (t.type === 'garage') UI.show('garage');
  else if (t.type === 'bed') UI.show('sleep');
  else if (t.type === 'stash') UI.show('stash');
  else if (t.type === 'board') UI.show('board');
  else if (t.type === 'radio') UI.show('radio');
  else if (t.type === 'bench') UI.show('bench');
  else if (t.type === 'trader') UI.show('trade', t.o.trader);
  else if (t.type === 'plot') UI.show('plot', t.o.plot);
  PL.target = null; PL.targetT = 0;
}
function finishSearch(a) {
  const o = a.o; let items = LOOTLEFT.get(o.id); if (!items) { items = rollLoot(o); bus.emit('roll', { o, items }); }
  if (!items.length && !LOOTLEFT.has(o.id)) pickupText('Empty', '#8a8678');
  let i = 0; while (i < items.length) { const it = items[i], left = give(it); if (left === 0) items.splice(i, 1); else { if (it.k === 'i') it.n = left; i++; } }
  if (items.length) { LOOTLEFT.set(o.id, items); toast('Backpack full. ' + items.length + ' thing' + (items.length > 1 ? 's' : '') + ' left behind.', 'bad'); }
  else { LOOTLEFT.delete(o.id); GS.looted[lootKey(o)] = GS.day; GS.stats.looted++; if (a.type === 'drill') GS.flags.safe = 1; bus.emit('loot', { o, drill: a.type === 'drill' }); }
  saveGame();   // what a search turned up is final
}

// ---- per-frame update
let GATET = 0;
function updatePlayer(dt) {
  const p = GS.p, tap = IN.tap;
  PL.lastHurt += dt; if (PL.hurtT > 0) PL.hurtT -= dt; if (PL.fireCd > 0) PL.fireCd -= dt; if (PL.throwCd > 0) PL.throwCd -= dt; if (PL.kick > 0) PL.kick = max(0, PL.kick - dt * 30); PL.noise = max(0, PL.noise - dt * 260);
  PL.ang = IN.ang;
  // weapon keys
  for (let i = 0; i < 6; i++) if (tap['w' + (i + 1)]) switchTo(CLS[i]);
  if (tap.next) cycleWeapon(1); if (tap.prev) cycleWeapon(-1);
  if (tap.sneak) { PL.sneak = !PL.sneak; bus.emit('loadout'); } if (tap.flash) { PL.flash = !PL.flash; sfx('ui'); bus.emit('loadout'); }
  if (tap.reload) startReload(); if (tap.heal) quickUse('heal'); if (tap.eat) quickUse('eat'); if (tap.drink) quickUse('drink');
  if (tap.throw && !PL.veh) doThrow(); if (tap.cycleThrow) { const have = THROWS.filter(t => countItem(t)); if (have.length) { GS.eq.thr = have[(have.indexOf(GS.eq.thr) + 1) % have.length]; toast(ITEMS[GS.eq.thr].name + ' ready'); bus.emit('loadout'); } }
  if (tap.best) { const n = equipBest(false); toast(n ? 'Best gear equipped' : 'Already carrying your best', n ? 'good' : ''); }
  // movement
  if (PL.veh) vehDrive(dt);
  const drv = !!PL.veh, w = curW(), wd = WEAP[w.id]; let mx = drv ? 0 : IN.mx, my = drv ? 0 : IN.my; const mag = hypot(mx, my); PL.moving = mag > .05;
  const tx = tileOf(PL.x), ty = tileOf(PL.y), ti = ty * MW + tx; PL.tx = tx; PL.ty = ty;
  const wantSprint = IN.sprint && PL.moving && !PL.act;
  if (wantSprint && p.sta > 1 && !PL.winded) { PL.sprint = true; PL.sneak = false; } else PL.sprint = false;
  if (p.sta <= 1) PL.winded = true; else if (p.sta > 22) PL.winded = false;
  let sp = PL.sprint ? 106 : PL.sneak ? 36 : 66; sp *= (wd.slow || 1); if (W.wal[ti] === WK.WINDOW_B) sp *= .42; if (p.inf >= 60) sp *= .92; if (p.hun <= 0 || p.thi <= 0) sp *= .9; if (PL.reloadT > 0 || PL.swing > 0) sp *= .82; if (PL.slowT > 0) { PL.slowT -= dt; sp *= .7; }
  if (PL.moving) {
    const vx = mx * sp * dt * (IN.touch ? 1 : 1), vy = my * sp * dt; let moved = 0;
    { const l = hypot(mx, my) || 1; bump(PL.x + mx / l * 13, PL.y + my / l * 13); }   // a door ahead swings open before you reach it
    if (!boxHit(PL.x + vx, PL.y, 4, 1)) { PL.x += vx; moved += abs(vx); } else bump(PL.x + sign(vx) * 6, PL.y);
    if (!boxHit(PL.x, PL.y + vy, 4, 1)) { PL.y += vy; moved += abs(vy); } else bump(PL.x, PL.y + sign(vy) * 6);
    if (moved > .01) {
      PL.frame += dt * (PL.sprint ? 11 : PL.sneak ? 4.5 : 7.5); PL.stepD += moved;
      if (PL.stepD > (PL.sprint ? 20 : 15)) { PL.stepD = 0; const g = W.gnd[ti], st = STEP[g] || 'hard'; const base = PL.sprint ? 88 : PL.sneak ? 9 : 34; noise(PL.x, PL.y, base * (st === 'hard' || st === 'wood' ? 1.12 : st === 'grass' ? .8 : 1), { quiet: !PL.sprint }); sfx(st === 'grass' ? 'stepGrass' : st === 'gravel' ? 'stepGravel' : st === 'water' ? 'stepWater' : st === 'dirt' ? 'step' : 'stepHard', undefined, undefined, PL.sprint ? 1.3 : PL.sneak ? .35 : .8); }
    }
    // a search stops when you step away; the drill keeps running on its own, so you can move and fight near it
    if (PL.act && hypot(PL.x - PL.act.x, PL.y - PL.act.y) > (PL.act.type === 'drill' ? 110 : 7)) { if (PL.act.type === 'drill') toast('You left the drill behind. It is wasted.', 'bad'); PL.act = null; }
  }
  // stamina
  if (PL.sprint) { p.sta = max(0, p.sta - 15 * dt); PL.staDelay = .7; } else if (PL.staDelay > 0) PL.staDelay -= dt; else p.sta = min(100, p.sta + (PL.moving ? 11 : 19) * dt * (p.inf >= 60 ? .6 : 1) * (p.hun <= 0 || p.thi <= 0 ? .5 : 1));
  // timed action
  if (PL.act) {
    const a = PL.act; a.t += dt; a.tick -= dt;
    if (a.tick <= 0) { a.tick = a.type === 'drill' ? .26 : .22; if (a.type === 'drill') { sfx('drill', a.o.x + 8, a.o.y - 8); noise(PL.x, PL.y, 270); burst(a.o.x + 8, a.o.y - 12, 2, '#f6c84a', 50); } else { sfx('search'); noise(PL.x, PL.y, 22, { quiet: true }); } }
    if (a.t >= a.dur) { PL.act = null; finishSearch(a); }
  }
  // reload
  if (PL.reloadT > 0) { PL.reloadT -= dt; if (PL.reloadT <= 0) { w.mag = wd.mag; sfx('reloadEnd'); bus.emit('loadout'); } }
  // attack
  const firing = !drv && (IN.fire || tap.fire) && !(PL.act && PL.act.type !== 'drill') && !UI.block;
  if (wd.cls === 'melee') {
    if (PL.swing > 0) { PL.swing -= dt; if (!PL.swingHit && PL.swing < PL.swingTot * .55) { PL.swingHit = true; meleeHit(w, wd); } }
    else if (firing && PL.fireCd <= 0) { PL.swingTot = PL.swing = min(.34, .8 / wd.rate); PL.fireCd = 1 / wd.rate; PL.swingHit = false; PL.swingDir = PL.swingDir === 1 ? -1 : 1; sfx('swing'); PL.tired = p.sta < wd.sta; p.sta = max(0, p.sta - wd.sta); PL.staDelay = .5; }
  } else if (firing && PL.fireCd <= 0 && PL.reloadT <= 0) {
    if (w.mag <= 0) { if (tap.fire || !PL.dryT || GS.t - PL.dryT > .4) { sfx('dry'); PL.dryT = GS.t; } startReload(); PL.fireCd = .15; }
    else shoot(w, wd);
  }
  // interaction target
  PL.targetT = (PL.targetT || 0) - dt; if (PL.targetT <= 0) { PL.targetT = .12; PL.target = PL.act ? null : findTarget(); }
  if (tap.interact) interact();
  // where am I
  const bid = W.bld[ti]; PL.inB = bid; const S = W.shelter, wasSafe = PL.safe; PL.safe = bid === S.bunker.id; PL.atShelter = inShelter(PL.x, PL.y);
  if (PL.safe && !wasSafe) { if (GS.cash > 0) { GS.bank += GS.cash; toast('Banked ' + money(GS.cash), 'good'); sfx('cash'); GS.cash = 0; } bus.emit('home'); saveGame(); }
  GATET -= dt; if (GATET <= 0) { GATET = .2;
    // doors you came through shut behind you once you are clear of them
    for (let n = PL.autoD.length - 1; n >= 0; n--) { const i = PL.autoD[n], tx = i % MW, ty = floor(i / MW); if (W.wal[i] !== WK.DOOR_O) { PL.autoD.splice(n, 1); continue; } const d = hypot(PL.x - (tx * T + 8), PL.y - (ty * T + 8)); if (d > 30 && (closeDoor(tx, ty) || d > 260)) PL.autoD.splice(n, 1); }
    for (const q of S.gates) { const d = hypot(PL.x - q.x, PL.y - q.y); if (d < (drv ? 110 : 44)) gateSet(true, q); else if (d > (drv ? 130 : 60) && q.open && !ZS.some(z => abs(z.x - q.x) < 38 && abs(z.y - q.y) < 38)) gateSet(false, q); } }
  const far = hypot(PL.x - S.spawn.x, PL.y - S.spawn.y) / T; if (far > GS.stats.far) GS.stats.far = round(far);
  if (far > 345 && !GS.flags.z2) GS.flags.z2 = 1; if (far > 655 && !GS.flags.z3) GS.flags.z3 = 1;
  // body
  const dry = PL.sprint ? 1.7 : 1; p.hun = max(0, p.hun - .082 * dt); p.thi = max(0, p.thi - .105 * dt * dry);
  if (p.inf > 0) { if (p.inf < 25) p.inf = max(0, p.inf - .05 * dt); else p.inf = min(100, p.inf + .03 * dt); }   // a light infection clears on its own; past a quarter it grows
  let drain = 0, why = ''; if (p.hun <= 0) { drain += .55; why = 'hunger'; } if (p.thi <= 0) { drain += .75; why = 'thirst'; } if (p.inf >= 100) { drain += 1.1; why = 'infection'; }
  if (drain) { p.hp -= drain * dt; if (p.hp <= 0) { die(why); return; } }
  else if (p.hp < 100 && PL.lastHurt > 7) p.hp = min(100, p.hp + (PL.safe ? 2.2 : (p.hun > 45 && p.thi > 45 && p.inf < 50 ? .4 : 0)) * dt);
  if (p.hp < 28 && !GS.dead) { PL.heartT = (PL.heartT || 0) - dt; if (PL.heartT <= 0) { PL.heartT = .85; sfx('heart'); } }
}
function bump(x, y) {
  const tx = tileOf(x), ty = tileOf(y); if (!inMap(tx, ty)) return; const i = ty * MW + tx, k = W.wal[i];
  if (k === WK.DOOR) { const dr = W.doors.get(i); if (doorLocked(dr)) { if (!PL.lockT || GS.t - PL.lockT > 1.2) { PL.lockT = GS.t; sfx('locked', x, y); } } else if (openDoor(tx, ty)) PL.autoD.push(i); }
}
function aimAssist(ang, range) {
  if (!IN.touch || !CFG.aimAssist) return ang; let best = null, bd = .3;
  const test = e => { const dx = e.x - PL.x, dy = e.y - PL.y, d = hypot(dx, dy); if (d > range || d < 4) return; const a = abs(angDiff(ang, atan2(dy, dx))) + d / 3000; if (a < bd && canSee(PL.x, PL.y - 2, e.x, e.y - 2)) { bd = a; best = e; } };
  for (const z of ZS) if (!z.dead) test(z); for (const h of HS) if (!h.dead && h.st === 1) test(h);
  return best ? atan2(best.y - PL.y, best.x - PL.x) : ang;
}
function shoot(w, wd) {
  w.mag--; PL.fireCd = 1 / wd.rate; const sil = w.sil, ang0 = aimAssist(PL.ang, wd.range), ox = PL.x + cos(ang0) * 9, oy = PL.y - 3 + sin(ang0) * 9;
  const spread = wd.spread * (PL.moving ? (PL.sprint ? 2.2 : 1.35) : 1) * (PL.sneak && !PL.moving ? .7 : 1), dmg = wDmg(w), critC = wd.cls === 'sniper' ? .35 : wd.cls === 'pistol' ? .12 : .08;
  // muzzle inside a wall? then the shot goes nowhere
  const blocked = rayTiles(PL.x, PL.y - 3, ox, oy, 4) < 1;
  for (let pI = 0; pI < (wd.pellets || 1); pI++) {
    const a = ang0 + (Math.random() - .5) * 2 * spread;
    if (blocked) { HIT.x = ox; HIT.y = oy; } else fireRay(ox, oy, a, wd.range, dmg, { owner: 'p', pierce: wd.pierce || 1, kb: wd.pellets ? .7 : wd.cls === 'sniper' ? 1.6 : .5, critC, sil, cls: wd.cls });
    tracer(ox, oy - 6, HIT.x, HIT.y - 6, sil ? '#c8c8c0' : '#f6e2a0', wd.cls === 'sniper' ? 2 : 1);
  }
  sfx(sil ? 'sil' : wd.snd); noise(PL.x, PL.y, wNoise(w)); PL.kick = (wd.kick || 0) + 1.5; shake((wd.kick || 0) * .5 + (sil ? .2 : .6));
  if (!sil) dynLight(ox, oy - 6, 60, '255,220,160', 1, .05); burst(ox, oy - 6, sil ? 1 : 3, '#f6e2a0', 60, { ang: ang0, life: .3, g: 0 });
  if (CFG.quality > 0) FX.push({ x: PL.x, y: PL.y - 8, vx: -sin(ang0) * 30 + rand(-10, 10), vy: cos(ang0) * 30 - 40, t: 0, d: .5, c: '#c8a040', s: 1, g: 300, z: 0 });
  vib(wd.pellets ? 30 : 12); bus.emit('shot', { sil, cls: wd.cls });
  if (w.mag <= 0) bus.emit('loadout');
}
function meleeHit(w, wd) {
  const dmg0 = wDmg(w) * (PL.tired ? .6 : 1), range = wd.range + 5, a0 = aimAssist(PL.ang, range + 8); let hits = 0;
  const list = [];
  for (const z of ZS) { if (z.dead) continue; const dx = z.x - PL.x, dy = z.y - PL.y, d = hypot(dx, dy); if (d < range && (d < 9 || abs(angDiff(a0, atan2(dy, dx))) < wd.arc * .5 + .25)) list.push([d, z, 0]); }
  for (const h of HS) { if (h.dead) continue; const dx = h.x - PL.x, dy = h.y - PL.y, d = hypot(dx, dy); if (d < range && abs(angDiff(a0, atan2(dy, dx))) < wd.arc * .5 + .25) list.push([d, h, 1]); }
  list.sort((a, b) => a[0] - b[0]);
  for (const [d, e, human] of list) {
    if (hits >= (wd.arc > 1.4 ? 3 : 2)) break; if (!canSee(PL.x, PL.y - 2, e.x, e.y - 2)) continue;
    const ang = atan2(e.y - PL.y, e.x - PL.x); let dmg = dmg0 * (hits ? .6 : 1);
    if (human) hurtHuman(e, dmg, ang, { owner: 'p', melee: true });
    else { const unaware = e.st !== Z_CHASE; if (unaware) dmg *= 2.2; hurtZombie(e, dmg, ang, { owner: 'p', melee: true, kb: wd.kb / 40, critC: unaware ? 0 : .1, cls: 'melee', sil: true }); }
    hits++;
  }
  if (hits) { shake(wd.dmg > 70 ? 2.5 : 1.2); vib(20); noise(PL.x, PL.y, wd.noise + 14, { quiet: true }); }
  else { const fx = tileOf(PL.x + cos(PL.ang) * 13), fy = tileOf(PL.y - 2 + sin(PL.ang) * 13); if (inMap(fx, fy) && W.wal[fy * MW + fx] === WK.WINDOW) breakWindow(fx, fy); noise(PL.x, PL.y, wd.noise, { quiet: true }); }
}
