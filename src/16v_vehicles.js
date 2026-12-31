// ===================================================================== vehicles: one bicycle and four cars. No fuel, no trunk: they are for speed and safety.
// Each one is built for a different job. A vehicle stays wherever you leave it, or wherever you die.
const VEH = {
  bike:   { name: 'Bicycle', short: 'BIKE', price: 500, max: 150, acc: 300, turn: 6, r: 5, l: 18, hp: 0, armor: 0, noise: 12, off: .85, bike: 1, col: 'c8553a',
            job: 'Quiet scouting', desc: 'Faster than running and almost silent. It cannot run anything over, and one hit knocks you off.' },
  sedan:  { name: 'Rustbucket', short: 'RUSTBUCKET', price: 2400, max: 215, acc: 150, turn: 3, r: 9, l: 34, hp: 120, armor: 0, noise: 300, off: .55, ram: 110, cost: 5, slow: .3, col: '8a4a3a',
            job: 'A cheap first car', desc: 'Loud, thin and slow off the road, but it outruns anything dead and will take a few hits for you.' },
  ev:     { name: 'Whisper', short: 'WHISPER', price: 6500, max: 255, acc: 280, turn: 3.6, r: 9, l: 30, hp: 90, armor: 0, noise: 65, off: .5, ram: 80, cost: 8, slow: .42, col: 'c9d2d6',
            job: 'Fast, quiet looting trips', desc: 'Electric. The fastest thing on the road and so quiet the dead barely notice. Fragile. Do not ram with it.' },
  pickup: { name: 'Bull Bar', short: 'BULL BAR', price: 9000, max: 195, acc: 175, turn: 2.8, r: 9, l: 36, hp: 240, armor: .3, noise: 340, off: .95, ram: 300, cost: 1.5, slow: .1, col: '3f587a',
            job: 'Ramming hordes, driving off road', desc: 'A steel bar on the nose and tall tyres. Ploughs through crowds and crosses fields at nearly full speed.' },
  apc:    { name: 'Bastion', short: 'BASTION', price: 26000, max: 150, acc: 95, turn: 2.1, r: 9, l: 38, hp: 520, armor: .65, noise: 430, off: .8, ram: 600, cost: .5, slow: .04, col: '55573a',
            job: 'The Dead Ring and armed camps', desc: 'Armour plate all round. Slow and heard from far away, but bullets and brutes barely scratch it.' }
};
const VEHK = Object.keys(VEH);
const vehOwned = id => GS.veh.find(v => v.id === id);
const vehHL = d => d.l / 2 - d.r;                                   // half the length of the body's centre line
const vehFixCost = v => ceil((1 - v.hp / VEH[v.id].hp) * VEH[v.id].price * .25 / 5) * 5;   // a full rebuild costs a quarter of the price
const vehPatchCost = v => ceil(VEH[v.id].price * .08 / 5) * 5;      // a roadside patch gets a dead car moving again
// distance from a point to the body (0 or less means touching)
function vehDist(v, x, y) { const d = VEH[v.id], hl = vehHL(d), ca = cos(v.a), sa = sin(v.a), t = clamp((x - v.x) * ca + (y - v.y) * sa, -hl, hl); return hypot(x - v.x - ca * t, y - v.y - sa * t) - d.r; }
// would the body hit something solid here? Vehicles never fit through a doorway or under a roof.
function vehHit(d, x, y, a) {
  const hl = vehHL(d), ca = cos(a), sa = sin(a);
  for (let k = -1; k <= 1; k++) {
    const px = x + ca * hl * k, py = y + sa * hl * k; if (boxHit(px, py, d.r, 1)) return true;
    const tx = px >> 4, ty = py >> 4; if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return true; const i = ty * MW + tx; if (W.bld[i] || W.wal[i] === WK.DOOR_O) return true;
  }
  return false;
}
function vehBuy(id) {
  const d = VEH[id]; if (!d || vehOwned(id)) return false;
  if (!spend(d.price)) { toast('Not enough money', 'bad'); sfx('deny'); return false; }
  const S = W.shelter; let bay = S.bays.find(b => !GS.veh.some(v => hypot(v.x - b.x, v.y - b.y) < 26)) || S.bays[GS.veh.length % S.bays.length];
  GS.veh.push({ id, x: bay.x, y: bay.y, a: PI / 2, hp: d.hp, s: 0 });
  sfx('build'); toast(d.name + ' bought. It is parked outside the garage.', 'good'); bus.emit('vehicle', id); saveGame(); return true;
}
function vehRepair(id) {
  const v = vehOwned(id); if (!v || VEH[id].bike || v.hp >= VEH[id].hp) return false;
  if (!inShelter(v.x, v.y)) { toast('Bring it back to the shelter first', 'bad'); sfx('deny'); return false; }
  if (!spend(vehFixCost(v))) { toast('Not enough money', 'bad'); sfx('deny'); return false; }
  v.hp = VEH[id].hp; sfx('build'); toast(VEH[id].name + ' repaired', 'good'); saveGame(); return true;
}
function vehEnter(v) {
  const d = VEH[v.id]; if (PL.veh || GS.dead) return;
  if (!d.bike && v.hp <= 0) {   // broken down: pay for a patch on the spot
    if (!spend(vehPatchCost(v))) { toast('Not enough money', 'bad'); sfx('deny'); return; }
    v.hp = round(d.hp * .3); sfx('build'); toast(d.name + ' patched up. It will hold for now.', 'good'); saveGame(); return;
  }
  PL.veh = v; v.s = 0; v.nt = 0; PL.target = null; PL.targetT = 0; PL.x = v.x; PL.y = v.y; PL.act = null; PL.sneak = false; PL.sprint = false; PL.moving = false;
  sfx(d.bike ? 'bikeTick' : 'carDoor'); bus.emit('loadout');
  if (!GS.flags.drove) { GS.flags.drove = 1; toast(IN.touch ? 'Push the stick the way you want to go. Pull it back to reverse.' : 'WASD steers and drives. Hold the opposite way to reverse. E to get out.'); }
}
function vehLeave(quiet) {
  const v = PL.veh; if (!v) return; const d = VEH[v.id]; PL.veh = null; v.s = 0; v.rev = false; PL.target = null; PL.targetT = 0;
  // step out beside it, on whichever side has room
  const side = d.r + 8, ca = cos(v.a), sa = sin(v.a), hl = vehHL(d) + d.r + 6;
  const up = ca >= 0 ? -1 : 1;   // the side further up the screen first, so you do not stand in front of what you just left
  for (const [ox, oy] of [[-sa * side * up, ca * side * up], [sa * side * up, -ca * side * up], [-ca * hl, -sa * hl], [ca * hl, sa * hl]]) {
    const x = v.x + ox, y = v.y + oy; if (!boxHit(x, y, 4, 1) && !W.bld[tileOf(y) * MW + tileOf(x)] && rayTiles(v.x, v.y, x, y, 1) >= 1) { PL.x = x; PL.y = y; break; }
  }
  if (!quiet) sfx(d.bike ? 'bikeTick' : 'carDoor'); bus.emit('loadout');
}
function vehBreak(v) {
  const d = VEH[v.id]; v.hp = 0; v.s = 0; sfx('crash', v.x, v.y); shake(5); burst(v.x, v.y - 6, 14, '#3a3a3e', 60, { up: 30, life: 2 });
  toast(d.name + ' has broken down. Patch it up on the spot, or go on foot.', 'bad'); if (PL.veh === v) vehLeave(true); saveGame();
}
// damage aimed at the player while they ride. Returns true when the vehicle took all of it.
function vehAbsorb(dmg, from, kind) {
  const v = PL.veh, d = VEH[v.id];
  if (d.bike) { vehLeave(true); PL.slowT = 1.1; sfx('crash', v.x, v.y, .5); toast('Knocked off the bike!', 'bad'); return false; }
  v.hp -= dmg * (kind === 'blast' ? 1.5 : kind === 'fire' ? .5 : 1) * (1 - d.armor); sfx('clang', v.x, v.y); shake(1.5); PL.lastHurt = min(PL.lastHurt, 3);
  if (v.hp <= 0) vehBreak(v);
  return true;
}
const VHARD = new Uint8Array(32); for (const k of [G.ROAD, G.ROADH, G.ROADV, G.CROSSH, G.CROSSV, G.WALK, G.CONC, G.GRAVEL, G.PARK, G.PAD, G.METAL, G.PLANK]) VHARD[k] = 1;
function vehDrive(dt) {
  const v = PL.veh, d = VEH[v.id], car = !d.bike; let mx = IN.mx, my = IN.my; const mag = min(1, hypot(mx, my));
  const ti = tileOf(v.y) * MW + tileOf(v.x), hard = VHARD[W.gnd[ti]];
  let top = d.max * (hard ? 1 : d.off); if (car && v.hp < d.hp * .3) top *= .75;
  if (mag > .05 && !UI.block) {
    const want = atan2(my, mx), diff = angDiff(v.a, want);
    // pulling the stick behind you backs the vehicle up; anything else steers toward the stick
    if (v.rev ? abs(diff) > 1.7 : (abs(diff) > 2.3 && v.s < 25)) v.rev = true; else v.rev = false;
    const aim = v.rev ? angDiff(v.a, want + PI) : diff, grip = d.bike ? 1 : clamp(abs(v.s) / 55, .3, 1), na = v.a + clamp(aim, -d.turn * grip * dt, d.turn * grip * dt);
    if (!vehHit(d, v.x, v.y, na)) v.a = na;
    if (v.rev) v.s = max(-top * .42, v.s - d.acc * (v.s > 0 ? 3 : 1) * dt * mag);
    else { const goal = top * mag * (1 - .45 * min(1, abs(diff) / 1.6)); if (v.s < goal) v.s = min(goal, v.s + d.acc * (v.s < 0 ? 3 : 1) * dt); else v.s = max(goal, v.s - d.acc * 1.5 * dt); }
  } else { const dec = (d.bike ? 150 : 210) * dt; v.s = abs(v.s) <= dec ? 0 : v.s - sign(v.s) * dec; v.rev = false; }
  // move, one axis at a time so it slides along walls instead of sticking
  const ca = cos(v.a), sa = sin(v.a), dx = ca * v.s * dt, dy = sa * v.s * dt; let hitK = 0;
  if (dx) { if (!vehHit(d, v.x + dx, v.y, v.a)) v.x += dx; else hitK += abs(ca); }
  if (dy) { if (!vehHit(d, v.x, v.y + dy, v.a)) v.y += dy; else hitK += abs(sa); }
  if (hitK) {
    const imp = abs(v.s) * min(1, hitK);
    if (imp > 85) { if (car) { v.hp -= (imp - 85) * .11 * (1 - d.armor); noise(v.x, v.y, 260); } sfx('crash', v.x, v.y, clamp(imp / 200, .3, 1)); shake(car ? 4 : 2); burst(v.x + ca * d.l / 2, v.y + sa * d.l / 2 - 6, 5, '#b9b4a2', 70); v.s *= -.22; }
    else v.s *= 1 - min(1, hitK) * .85;
    if (car && v.hp <= 0) { vehBreak(v); return; }
  }
  // the dead: a car at speed runs them down and pays for it in dents and momentum; standing still they pile on
  if (car) {
    const hl = vehHL(d), sp = abs(v.s), reach = d.r + 5;
    for (let i = 0; i < ZS.length; i++) {
      const z = ZS[i]; if (z.dead) continue; const ox = z.x - v.x, oy = z.y - v.y; if (ox > 48 || ox < -48 || oy > 48 || oy < -48) continue;
      const t = clamp(ox * ca + oy * sa, -hl, hl), qx = ox - ca * t, qy = oy - sa * t, q = hypot(qx, qy); if (q >= reach) continue;
      const ux = q > .01 ? qx / q : -sa, uy = q > .01 ? qy / q : ca;
      if (sp > 55 && (z.ramT || 0) <= GS.t) {
        z.ramT = GS.t + .45; const big = z.T.kb < .3 ? 4 : z.T.armor ? 2 : 1;
        v.hp -= d.cost * big; v.s *= 1 - min(.9, d.slow * big); shake(1.2 + big * .4);
        hurtZombie(z, d.ram * (.35 + .65 * sp / d.max), atan2(uy + sa * sign(v.s), ux + ca * sign(v.s)), { owner: 'p', melee: 1, kb: 1.6, critC: 1e-9 });
        if (v.hp <= 0) { vehBreak(v); return; }
      }
      if (!z.dead) { const nx = v.x + ca * t + ux * reach, ny = v.y + sa * t + uy * reach; if (!boxHit(nx, ny, 3, 1)) { z.x = nx; z.y = ny; } }
    }
    if (v.hp < d.hp * .3 && chance(dt * 9)) burst(v.x + ca * d.l * .35, v.y + sa * d.l * .35 - 8, 1, '#4a4a50', 18, { up: 26, life: 2.2 });
  }
  // sound carries: engines call the dead, the bicycle does not
  v.nt = (v.nt || 0) - dt;
  if (v.nt <= 0) { const k = abs(v.s) / d.max; v.nt = k > .04 ? .35 : 1.1; let r = d.noise * (k > .04 ? .35 + .65 * k : car ? .22 : 0); if (inShelter(v.x, v.y, 14)) r = min(r, 115); noise(v.x, v.y, r, { quiet: r < 90 }); if (d.bike && k > .1) sfx('bikeTick', v.x, v.y, .5); }
  if (!hard && abs(v.s) > 60 && chance(dt * 14)) burst(v.x - ca * d.l * .4, v.y - sa * d.l * .4, 1, '#6b5a44', 26, { life: .8 });
  PL.x = v.x; PL.y = v.y; PL.ang = v.a; PL.moving = false; PL.sprint = false;
}
// after loading: drop anything unknown and put a vehicle that ended up somewhere impossible back at the garage
function vehFixSave() {
  const S = W.shelter, seen = {}; GS.veh = (Array.isArray(GS.veh) ? GS.veh : []).filter(v => v && VEH[v.id] && !seen[v.id] && (seen[v.id] = 1));
  GS.veh.forEach((v, n) => { const d = VEH[v.id]; v.s = 0; v.rev = false; v.nt = 0; if (!isFinite(v.a)) v.a = PI / 2; v.hp = d.bike ? 0 : clamp(+v.hp || 0, 0, d.hp); if (isFinite(v.x) && isFinite(v.y) && vehHit(d, v.x, v.y, v.a)) { let ok = false; for (let k = 1; k <= 12 && !ok; k++) for (const [ox, oy] of [[k, 0], [-k, 0], [0, k], [0, -k], [k, k], [-k, -k], [k, -k], [-k, k]]) if (!vehHit(d, v.x + ox * 2, v.y + oy * 2, v.a)) { v.x += ox * 2; v.y += oy * 2; ok = true; break; } if (!ok) v.x = NaN; }
    if (!isFinite(v.x) || !isFinite(v.y)) { const b = S.bays[n % S.bays.length]; v.x = b.x; v.y = b.y; v.a = PI / 2; } });
  PL.veh = null;
}
// ---- looks: each vehicle is drawn once from above, then turned to 32 headings
function vehTop(id, rider) {
  const d = VEH[id], c = hex(d.col), dark = hex('17161a'), glass = hex('5f7d8c'), glint = hex('b9d3dc'), lamp = hex('e8dfae'), tail = hex('9a2a20');
  if (id === 'bike') {
    const t = cv(14, 28), g = t.g, tyre = hex('26262b'), rim = hex('9aa0a8');
    for (const y of [0, 19]) { R(g, 5, y, 4, 9, tyre); R(g, 6, y + 1, 2, 7, rim); R(g, 6, y + 3, 2, 3, tyre); }
    R(g, 6, 7, 2, 14, c); R(g, 6, 7, 1, 14, shade(c, 1.35)); R(g, 1, 6, 12, 2, hex('c3c9cf')); R(g, 0, 6, 2, 3, hex('2a2422')); R(g, 12, 6, 2, 3, hex('2a2422')); R(g, 5, 15, 4, 4, hex('2a2422')); R(g, 5, 15, 4, 1, hex('4a403a'));
    if (rider) { R(g, 3, 10, 8, 7, hex('4a5a44')); R(g, 1, 8, 2, 5, hex('4a5a44')); R(g, 11, 8, 2, 5, hex('4a5a44')); R(g, 5, 9, 4, 4, hex('c9a383')); R(g, 5, 11, 4, 2, hex('3a2c22')); }
    return t;
  }
  const w = id === 'apc' ? 22 : id === 'ev' ? 18 : 20, l = d.l, t = cv(w + 2, l + (id === 'pickup' ? 3 : 0)), g = t.g, y0 = id === 'pickup' ? 3 : 0;
  // wheels
  for (const y of [y0 + 5, y0 + l - 11]) { R(g, 0, y, 3, 7, dark); R(g, w - 1, y, 3, 7, dark); }
  R(g, 2, y0 + 1, w - 2, l - 2, c); R(g, 3, y0, w - 4, l, c); R(g, 2, y0 + 1, 1, l - 2, shade(c, 1.3)); R(g, w - 1, y0 + 1, 1, l - 2, shade(c, .62));
  if (id === 'sedan') {
    R(g, 4, 2, w - 6, 7, shade(c, 1.15)); R(g, 4, 10, w - 6, 4, glass); R(g, 6, 11, 4, 1, glint); R(g, 4, 14, w - 6, 9, shade(c, .92)); R(g, 5, 23, w - 8, 3, glass); R(g, 4, 27, w - 6, 5, shade(c, .85));
    blob(g, 8, 5, 4, 3, K.rust, 3); blob(g, 15, 28, 4, 3, K.rust, 5); blob(g, 6, 18, 3, 3, K.rust, 9); R(g, w - 6, 14, 4, 9, hex('6f6a5a'));   // one door from another car
    R(g, 3, 0, 4, 2, lamp); R(g, w - 5, 0, 4, 2, hex('4a4636')); R(g, 3, l - 2, 4, 2, tail); R(g, w - 5, l - 2, 4, 2, tail);
  } else if (id === 'ev') {
    R(g, 4, 1, w - 6, 5, shade(c, 1.1)); R(g, 4, 6, w - 6, 16, glass); R(g, 5, 7, w - 8, 14, hex('46606e')); R(g, 6, 8, 3, 1, glint); R(g, 6, 10, 2, 1, glint); R(g, 4, 22, w - 6, 6, shade(c, .9)); R(g, 2, 14, w - 2, 1, hex('3fb6a8')); R(g, 8, 24, 4, 2, hex('3fb6a8'));
    R(g, 3, 0, 5, 1, hex('dff4ff')); R(g, w - 6, 0, 5, 1, hex('dff4ff')); R(g, 3, l - 1, w - 4, 1, tail);
  } else if (id === 'pickup') {
    R(g, 1, 0, w, 2, hex('8a9099')); R(g, 3, 2, 2, 1, hex('8a9099')); R(g, w - 3, 2, 2, 1, hex('8a9099')); R(g, 1, 0, w, 1, hex('c3c9cf'));   // the bar
    R(g, 4, y0 + 2, w - 6, 7, shade(c, 1.15)); R(g, 4, y0 + 10, w - 6, 4, glass); R(g, 6, y0 + 11, 4, 1, glint); R(g, 4, y0 + 14, w - 6, 6, shade(c, .95));
    R(g, 4, y0 + 21, w - 6, l - 24, hex('24262a')); for (let y = y0 + 23; y < y0 + l - 4; y += 3) R(g, 5, y, w - 8, 1, hex('34373c')); R(g, 4, y0 + 21, w - 6, 1, shade(c, 1.3));
    R(g, 3, y0, 4, 2, lamp); R(g, w - 5, y0, 4, 2, lamp); R(g, 3, y0 + l - 2, 4, 2, tail); R(g, w - 5, y0 + l - 2, 4, 2, tail);
  } else {
    R(g, 1, 4, 3, l - 8, shade(c, .7)); R(g, w - 2, 4, 3, l - 8, shade(c, .55));   // side skirts
    R(g, 4, 2, w - 6, 8, shade(c, 1.12)); R(g, 5, 10, w - 8, 2, hex('1d2428')); R(g, 6, 10, 3, 1, glass); R(g, w - 7, 10, 3, 1, glass);
    R(g, 4, 13, w - 6, l - 17, shade(c, .9)); for (let y = 16; y < l - 5; y += 6) R(g, 4, y, w - 6, 1, shade(c, .68)); R(g, 8, 19, 8, 8, shade(c, .75)); R(g, 9, 20, 6, 6, shade(c, 1.1)); R(g, 11, 22, 2, 2, dark);
    for (const [x, y] of [[4, 3], [w - 3, 3], [4, l - 4], [w - 3, l - 4], [4, 14], [w - 3, 14]]) R(g, x, y, 1, 1, shade(c, 1.5));
    R(g, 4, 0, 3, 2, lamp); R(g, w - 5, 0, 3, 2, lamp); R(g, 4, l - 1, 3, 1, tail); R(g, w - 5, l - 1, 3, 1, tail);
  }
  return t;
}
const VSPR = {};
function vehSprite(id, dir, rider, dead) {
  const key = id + (rider ? 'r' : '') + (dead ? 'x' : ''); let set = VSPR[key];
  if (!set) { set = VSPR[key] = { top: vehTop(id, rider), a: new Array(32) }; if (dead) { const t = set.top, k = tinted(t, 'rgb(20,18,22)', .55); set.top = k; } }
  let s = set.a[dir];
  if (!s) {
    const t = set.top, n = (ceil(hypot(t.width, t.height)) + 6) & ~1, body = cv(n, n), q = body.g; q.translate(n / 2, n / 2); q.rotate(dir / 32 * TAU + PI / 2); q.drawImage(t, -t.width / 2, -t.height / 2); q.setTransform(1, 0, 0, 1, 0, 0);
    s = set.a[dir] = cv(n, n + 3); const sh = tinted(body, 'rgb(23,22,26)'); s.g.drawImage(sh, 0, 3); s.g.drawImage(sh, 0, 2); s.g.drawImage(body, 0, 0);
  }
  return s;
}
const vehIcons = {};
function vehIcon(id) { if (!vehIcons[id]) { const t = vehTop(id, 0), c = cv(t.height + 4, t.width + 6), q = c.g; q.translate(c.width / 2, c.height / 2); q.rotate(PI / 2); q.drawImage(t, -t.width / 2, -t.height / 2); vehIcons[id] = c.toDataURL(); } return vehIcons[id]; }
const D_VEH = { draw(g, ix, iy, i) {
  const v = GS.veh[i], d = VEH[v.id], dir = round(((v.a % TAU) + TAU) % TAU / TAU * 32) & 31, s = vehSprite(v.id, dir, d.bike && PL.veh === v, !d.bike && v.hp <= 0);
  g.drawImage(s, round(v.x - ix - s.width / 2), round(v.y - iy - s.height / 2 - 3));
  if (!d.bike && PL.veh !== v && v.hp <= 0 && (FRAME & 15) === 0) burst(v.x, v.y - 8, 1, '#3a3a3e', 12, { up: 22, life: 2 });
} };
// ---- engine sound: each car has its own voice, and it follows the speed
SFX.carDoor = { v: .5, f: (A, g) => { A.noise({ f: 420, f2: 160, d: .09, v: 1 }, g); A.tone({ f: 130, f2: 70, d: .08, v: .6 }, g); A.noise({ f: 2400, d: .03, v: .3, type: 'highpass', at: .01 }, g); } };
SFX.crash = { v: .8, gap: .15, f: (A, g) => { A.noise({ f: 900, f2: 120, d: .32, v: 1 }, g); A.tone({ f: 110, f2: 38, d: .26, type: 'triangle', v: .9 }, g); A.noise({ f: 3600, d: .12, v: .5, type: 'highpass' }, g); A.tone({ f: 1250, f2: 900, d: .18, type: 'square', v: .1, lp: 2600, at: .03 }, g); } };
SFX.bikeTick = { v: .22, gap: .05, f: (A, g) => { A.noise({ f: 4200, d: .02, v: .7, type: 'bandpass', q: 4 }, g); A.noise({ f: 3600, d: .02, v: .5, type: 'bandpass', q: 4, at: .09 }, g); A.noise({ f: 700, d: .05, v: .25, at: .02 }, g); } };
const ENGV = {   // [wave, base pitch, how far the pitch climbs, level], then filter, chug rate and depth, loudness
  sedan:  { o: [['sawtooth', 46, 1.5, .6], ['square', 69.5, 1.5, .22]], lp: 520, q: 3, lfo: 12, depth: .45, vol: .16 },
  ev:     { o: [['sine', 190, 2.6, .5], ['triangle', 381, 2.6, .12]], lp: 2400, q: 1, lfo: 0, depth: 0, vol: .05 },
  pickup: { o: [['sawtooth', 33, 1.1, .7], ['square', 66, 1.1, .3], ['sawtooth', 99.5, 1.1, .12]], lp: 330, q: 5, lfo: 7, depth: .7, vol: .2 },
  apc:    { o: [['sawtooth', 24, .8, .8], ['sawtooth', 36.3, .8, .5], ['sine', 520, 1.4, .05]], lp: 240, q: 6, lfo: 4.5, depth: .5, vol: .24, rumble: 1 }
};
const ENG = { id: null, n: null };
function engStop() { const n = ENG.n; ENG.id = ENG.n = null; if (!n) return; try { const t = AU.ctx.currentTime; n.out.gain.cancelScheduledValues(t); n.out.gain.setTargetAtTime(0, t, .04); for (const s of n.src) s.stop(t + .3); setTimeout(() => { try { n.out.disconnect(); } catch (e) { } }, 500); } catch (e) { } }
function engStart(id) {
  const E = ENGV[id]; ENG.id = id; if (!E) return; const c = AU.ctx, out = c.createGain(); out.gain.value = 0; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = E.lp; f.Q.value = E.q;
  const am = c.createGain(); am.gain.value = 1 - E.depth / 2; f.connect(am); am.connect(out); out.connect(AU.sfx); const n = { out, f, src: [], osc: [] };
  for (const [type, base, climb, lvl] of E.o) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = base; g.gain.value = lvl; o.connect(g); g.connect(type === 'sine' && base > 300 ? am : f); o.start(); n.src.push(o); n.osc.push([o, base, climb]); }
  if (E.lfo) { const l = c.createOscillator(), lg = c.createGain(); l.type = 'square'; l.frequency.value = E.lfo; lg.gain.value = E.depth / 2; l.connect(lg); lg.connect(am.gain); l.start(); n.src.push(l); n.lfo = l; }
  if (E.rumble) { const s = c.createBufferSource(); s.buffer = AU.nb; s.loop = true; const bf = c.createBiquadFilter(); bf.type = 'lowpass'; bf.frequency.value = 140; const bg = c.createGain(); bg.gain.value = .9; s.connect(bf); bf.connect(bg); bg.connect(out); s.start(); n.src.push(s); }
  ENG.n = n;
}
// called every frame, playing or not, so an engine can never be left running behind a menu
function vehSound() {
  if (!AU.ok) return; const v = GS && UI.playing && !GS.dead ? PL.veh : null, want = v && ENGV[v.id] && AU.ctx.state === 'running' ? v.id : null;
  if (ENG.id !== want) { engStop(); if (want) engStart(want); }
  const n = ENG.n; if (!n) return; const E = ENGV[ENG.id], d = VEH[ENG.id], k = clamp(abs(v.s) / d.max, 0, 1), t = AU.ctx.currentTime;
  for (const [o, base, climb] of n.osc) o.frequency.setTargetAtTime(base * (1 + climb * k), t, .08);
  if (n.lfo) n.lfo.frequency.setTargetAtTime(E.lfo * (1 + 1.6 * k), t, .08);
  n.f.frequency.setTargetAtTime(E.lp * (1 + 1.2 * k), t, .1); n.out.gain.setTargetAtTime(UI.panel ? 0 : E.vol * (.45 + .55 * k), t, .06);
}
