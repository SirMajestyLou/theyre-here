// ===================================================================== the dead, the armed living, and where they come from
const Z_IDLE = 0, Z_WANDER = 1, Z_INVEST = 2, Z_CHASE = 3;
const WINHP = new Map();
function spawnZombie(type, x, y, o) {
  const Tt = ZT[type], set = LOOKS[(o && o.look) || Tt.look], night = isNight();
  const z = { type, T: Tt, x, y, hp: Tt.hp, face: irand(0, 3), frame: rand(4), st: Z_IDLE, tx: x, ty: y, tT: rand(1, 6), cd: rand(.4), sheet: set[irand(0, set.length - 1)], flash: 0, kx: 0, ky: 0, seeT: rand(.3), lost: 0, groanT: rand(2, 14), stuck: 0, hk: o && o.hk !== undefined ? o.hk : -1, dead: false, sp: Tt.sp * rand(.88, 1.12) * (night ? 1.1 : 1), scr: 0, direct: false, react: 0, lx: x, ly: y, lunge: 0, wa: 0, heardR: 0, skip: irand(0, 3), burn: 0 };
  ZS.push(z); return z;
}
function zHear(z, x, y, r) {
  if (z.st === Z_CHASE && z.lost < 2) return;
  if (z.st === Z_INVEST && z.heardR > r * 1.4 && z.tT > 3) return;
  if (z.st < Z_INVEST && hypot(z.x - PL.x, z.y - PL.y) < 240 && chance(.5)) { mark(z, '?', '#e6c060'); if (chance(.3)) sfx('zgroan', z.x, z.y); }
  z.st = Z_INVEST; z.tx = x + rand(-9, 9); z.ty = y + rand(-9, 9); z.tT = 9 + r / 50; z.heardR = r; z.stuck = 0;
}
function zAlert(z) {
  if (z.st === Z_CHASE) return; z.st = Z_CHASE; z.lost = 0; z.react = .3 + rand(.25); mark(z, '!', '#e0503c');
  sfx(z.type === 'runner' ? 'zrun' : z.type === 'brute' ? 'zbrute' : z.type === 'crawler' ? 'zcrawl' : 'zalert', z.x, z.y);
  if (z.T.scream && z.scr <= 0) { z.scr = 12; z.react = .9; z.screamT = .35; }
  else noise(z.x, z.y, 70, { quiet: true, npc: true });
}
function hurtZombie(z, dmg, ang, o) {
  if (z.dead) return;
  let crit = false; const mine = o.owner === 'p' || o.owner === 't';
  if (z.T.armor && !o.melee && !o.boom && !o.fire) { dmg *= z.T.armor; if (mine) sfx('clang', z.x, z.y, .6); }
  if (o.owner === 'p' && !o.boom && !o.fire && chance(o.critC || .08)) { dmg *= 2; crit = true; }
  z.hp -= dmg; z.flash = .09; const kb = (o.kb === undefined ? .5 : o.kb) * z.T.kb * 34; z.kx += cos(ang) * kb; z.ky += sin(ang) * kb;
  if (!o.fire) blood(z.x, z.y, ang, crit ? 6 : 3); if (mine && hypot(z.x - PL.x, z.y - PL.y) < 300) dmgNum(z.x, z.y - (z.T.low ? 10 : 24), dmg, crit);
  if (o.melee) sfx(dmg > 60 ? 'hitHard' : 'hit', z.x, z.y); else if (!o.fire) sfx('splat', z.x, z.y, .5);
  if (z.hp <= 0) { killZombie(z, o, ang); return; }
  if (z.st !== Z_CHASE && o.owner === 'p') { if (hypot(z.x - PL.x, z.y - PL.y) < 260) zAlert(z); else zHear(z, PL.x, PL.y, 400); }
}
function killZombie(z, o, ang) {
  z.dead = true; addCorpse(z.sheet, z.x, z.y, cos(ang || 0) < 0); sfx('zdie', z.x, z.y); if (CFG.blood) stain('blood', z.x - 14, z.y - 12, irand(0, 5));
  const pop = POP.get(z.hk); if (pop) pop.alive--;
  const mine = o && (o.owner === 'p' || o.owner === 't'); if (!mine) return;
  GS.stats.kills++; const zone = zoneAt(tileOf(z.x), tileOf(z.y));
  const atHome = inShelter(z.x, z.y, 12);
  if (atHome) { const b = 3 + GS.sh.lvl * 2 + z.T.xp * 2; GS.bank += b; GS.stats.cash += b; dmgNum(z.x, z.y - 30, b, false, '#8ad07a'); }
  const items = [], r = Math.random();
  if (z.type === 'brute') { items.push({ k: 'c', n: irand(30, 90) * zone }); if (chance(.5)) items.push(lootI(weighted(POOL.val))); }
  else if (z.type === 'armored' && r < .3) items.push(chance(.5) ? lootI(weighted(POOL.mil)) : { k: 'c', n: irand(15, 50) * zone });
  else if (r < .075) items.push({ k: 'c', n: irand(3, 16) * zone }); else if (r < .11) items.push(lootI(weighted([['bandage', 4], ['snack', 3], ['water', 3], ['ring', 2], ['key1', 1], ['phone', 2]])));
  if (items.length) dropBag(z.x, z.y, items);
  bus.emit('kill', { z, type: z.type, melee: !!o.melee, sil: !!o.sil, cls: o.cls, boom: !!o.boom, fire: !!o.fire, turret: o.owner === 't', home: atHome, zone, night: isNight() });
}
function zBash(z, tx, ty, dt) {
  // returns true while the way is still shut
  const i = ty * MW + tx, k = W.wal[i]; if (!(W.col[i] & 1)) return false;
  z.face = abs(tx * T + 8 - z.x) > abs(ty * T + 8 - z.y) ? (tx * T + 8 > z.x ? 1 : 3) : (ty * T + 8 > z.y ? 0 : 2);
  if (z.cd > 0) return true; z.cd = z.T.cd * .8; z.lunge = .18; const pow = z.T.dmg * (z.T.bash || 1);
  if (k === WK.DOOR) { const dr = W.doors.get(i); if (!dr || doorLocked(dr)) return true; dr.hp -= pow; sfx('bash', tx * T + 8, ty * T + 8); noise(tx * T + 8, ty * T + 8, 120, { npc: true, quiet: true }); burst(tx * T + 8, ty * T + 4, 2, '#6b4a30', 40); if (dr.hp <= 0) breakDoor(tx, ty); }
  else if (k === WK.WINDOW) { const hp = (WINHP.get(i) || 26) - pow; sfx('bash', tx * T + 8, ty * T + 8, .7); if (hp <= 0) { WINHP.delete(i); breakWindow(tx, ty); } else WINHP.set(i, hp); }
  else if (SHW.has(i)) { sfx('bash', tx * T + 8, ty * T + 8); burst(tx * T + 8, ty * T + 2, 2, '#7a6d5a', 40); hitShelterWall(i, pow); GS.sh.underAttack = 6; }
  else return false;
  return true;
}
function updateZombies(dt) {
  const px = PL.x, py = PL.y, night = isNight(), dead = GS.dead, n = ZS.length;
  let chasing = 0;
  const seeMul = (night ? .62 : 1) * (PL.sneak ? .55 : 1) * (PL.flash && RN.dark > .4 ? 1.45 : 1) * (PL.sprint ? 1.15 : 1) * (PL.safe ? .5 : 1);
  for (let q = 0; q < n; q++) {
    const z = ZS[q]; if (z.dead) continue;
    const dx = px - z.x, dy = py - z.y, d = hypot(dx, dy);
    let step = dt; if (z.st < Z_INVEST && d > 380) { if ((FRAME + z.skip) & 3) continue; step = dt * 4; }
    if (z.flash > 0) z.flash -= step; if (z.cd > 0) z.cd -= step; if (z.scr > 0) z.scr -= step; if (z.lunge > 0) z.lunge -= step;
    if (z.screamT > 0) { z.screamT -= step; if (z.screamT <= 0) { sfx('scream', z.x, z.y); noise(z.x, z.y, 470, { npc: true }); if (d < 260) { toast('A screamer has seen you', 'bad'); shake(2); } bus.emit('scream'); } }
    // knockback
    if (z.kx || z.ky) { const nx = z.x + z.kx * step * 6, ny = z.y + z.ky * step * 6; if (!boxHit(nx, z.y, 3, 1)) z.x = nx; if (!boxHit(z.x, ny, 3, 1)) z.y = ny; const f = max(0, 1 - step * 9); z.kx *= f; z.ky *= f; if (abs(z.kx) + abs(z.ky) < .5) z.kx = z.ky = 0; }
    // senses
    z.seeT -= step;
    if (z.seeT <= 0 && !dead) {
      z.seeT = .22 + (q & 7) * .02; const R = z.T.see * seeMul; let sees = false;
      if (d < max(R, 22)) { const facing = z.st === Z_CHASE || d < 44 || abs(angDiff(z.wa, atan2(dy, dx))) < 1.75; if (facing && canSee(z.x, z.y - 2, px, py - 2)) sees = true; }
      if (sees) { if (z.st !== Z_CHASE) zAlert(z); z.lost = 0; z.lx = px; z.ly = py; z.direct = d < 130 && canWalk(z.x, z.y, px, py) && canWalk(z.x - 3, z.y, px - 3, py) && canWalk(z.x + 3, z.y, px + 3, py); }
      else if (z.st === Z_CHASE) { z.lost += z.seeT; z.direct = false; if (z.lost > 5.5 || d > 620) { z.st = Z_INVEST; z.tx = z.lx; z.ty = z.ly; z.tT = 9; z.heardR = 0; } }
    }
    if (dead && z.st === Z_CHASE) { z.st = Z_WANDER; z.tT = 2; }
    let mvx = 0, mvy = 0, sp = z.sp;
    const ztx = tileOf(z.x), zty = tileOf(z.y);
    if (W.wal[zty * MW + ztx] === WK.WINDOW_B) sp *= .4;
    if (z.burn > 0) z.burn -= step;
    if (z.st === Z_CHASE) {
      chasing++;
      if (z.react > 0) { z.react -= step; z.wa = atan2(dy, dx); }
      else if ((PL.veh && !VEH[PL.veh.id].bike ? vehDist(PL.veh, z.x, z.y) < 8 : d < 12.5) && z.lost < 1) {
        z.wa = atan2(dy, dx);
        if (z.cd <= 0) { z.cd = z.T.cd; z.lunge = .2; hurtPlayer(z.T.dmg, z, 'bite'); sfx('zbite', z.x, z.y); }
      } else if (z.direct) { mvx = dx / d; mvy = dy / d; }
      else if (flowNext(ztx, zty)) {
        const nx = NEXT.x, ny = NEXT.y;
        if (W.col[ny * MW + nx] & 1) { if (!zBash(z, nx, ny, step)) { /* opened */ } }
        else { const cx = nx * T + 8 - z.x, cy = ny * T + 8 - z.y, l = hypot(cx, cy) || 1; mvx = cx / l; mvy = cy / l; }
      } else if (d > 1) { mvx = dx / d; mvy = dy / d; if (z.stuck > 2.5) { z.st = Z_INVEST; z.tx = z.lx; z.ty = z.ly; z.tT = 6; } }
    } else if (z.st === Z_INVEST) {
      z.tT -= step; const ex = z.tx - z.x, ey = z.ty - z.y, ed = hypot(ex, ey);
      if (ed < 9 || z.tT <= 0) { z.st = Z_WANDER; z.tT = rand(1, 3); z.wa = rand(TAU); }
      else {
        sp *= .8; const nearP = abs(tileOf(z.tx) - FLTX) + abs(tileOf(z.ty) - FLTY) < 7;
        if (nearP && !canWalk(z.x, z.y, z.tx, z.ty) && flowNext(ztx, zty)) { const nx = NEXT.x, ny = NEXT.y; if (W.col[ny * MW + nx] & 1) zBash(z, nx, ny, step); else { const cx = nx * T + 8 - z.x, cy = ny * T + 8 - z.y, l = hypot(cx, cy) || 1; mvx = cx / l; mvy = cy / l; } }
        else {
          mvx = ex / ed; mvy = ey / ed;
          if (z.stuck > .5) { const fx = tileOf(z.x + mvx * 12), fy = tileOf(z.y + mvy * 12); if (inMap(fx, fy) && (fx !== ztx || fy !== zty)) { const k = W.wal[fy * MW + fx]; if (k === WK.DOOR || k === WK.WINDOW || SHW.has(fy * MW + fx)) { if (zBash(z, fx, fy, step)) { mvx = mvy = 0; z.stuck = .6; } } } }
          if (z.stuck > 4) { z.st = Z_WANDER; z.tT = 2; z.wa = rand(TAU); z.stuck = 0; }
        }
      }
    } else if (z.st === Z_WANDER) { z.tT -= step; sp *= .42; mvx = cos(z.wa); mvy = sin(z.wa); if (z.tT <= 0 || z.stuck > .4) { z.st = Z_IDLE; z.tT = rand(2, 8); z.stuck = 0; } }
    else { z.tT -= step; if (z.tT <= 0) { z.st = Z_WANDER; z.tT = rand(1.2, 3.2); z.wa = rand(TAU); } }
    if (mvx || mvy) {
      const vx = mvx * sp * step, vy = mvy * sp * step; let moved = false;
      if (!boxHit(z.x + vx, z.y, 3, 1)) { z.x += vx; moved = abs(vx) > .001; } else if (abs(mvy) < .3 && !z.direct) { const s = (zty * T + 8 > z.y ? 1 : -1) * sp * step * .7; if (!boxHit(z.x, z.y + s, 3, 1)) z.y += s; }
      if (!boxHit(z.x, z.y + vy, 3, 1)) { z.y += vy; moved = moved || abs(vy) > .001; } else if (abs(mvx) < .3 && !z.direct) { const s = (ztx * T + 8 > z.x ? 1 : -1) * sp * step * .7; if (!boxHit(z.x + s, z.y, 3, 1)) z.x += s; }
      if (moved) { z.stuck = max(0, z.stuck - step * .5); z.frame += step * (3 + sp * .09); } else z.stuck += step;
      z.wa = atan2(mvy, mvx); z.face = faceOf(z.wa);
    } else if (z.st === Z_CHASE) z.face = faceOf(z.wa);
    z.groanT -= step; if (z.groanT <= 0) { z.groanT = rand(5, 16); if (d < 250) sfx(z.type === 'crawler' ? 'zcrawl' : 'zgroan', z.x, z.y, z.st === Z_CHASE ? 1 : .6); }
  }
  // keep bodies apart
  for (let i = 0; i < n; i++) { const a = ZS[i]; if (a.dead) continue; for (let j = i + 1; j < n; j++) { const b = ZS[j]; const dx = b.x - a.x; if (dx > 8 || dx < -8) continue; const dy = b.y - a.y; if (dy > 8 || dy < -8 || b.dead) continue; const d2 = dx * dx + dy * dy; if (d2 < 64 && d2 > .001) { const d = sqrt(d2), p = (8 - d) * .25, ux = dx / d * p, uy = dy / d * p; if (!boxHit(a.x - ux, a.y - uy, 3, 1)) { a.x -= ux; a.y -= uy; } if (!boxHit(b.x + ux, b.y + uy, 3, 1)) { b.x += ux; b.y += uy; } } else if (d2 <= .001) { b.x += .5; } } }
  for (let i = ZS.length - 1; i >= 0; i--) if (ZS[i].dead) { ZS[i] = ZS[ZS.length - 1]; ZS.pop(); }
  PL.seenBy = chasing;
}
let FRAME = 0;
const viewR = () => hypot(RN.vw || 0, RN.vh || 0) / 2 + 24;   // nothing may appear closer than the corner of the screen

// ---- population: chunks near the player are filled, far ones forgotten (and slowly refill)
const POP = new Map(), CST = new Map(), BCH = new Map();
const zcap = () => CFG.quality === 0 ? 110 : 170;
function indexBuildings() { BCH.clear(); for (const b of W.buildings) { if (!b) continue; const k = floor(b.y / CT) * CW + floor(b.x / CT); if (!BCH.has(k)) BCH.set(k, []); BCH.get(k).push(b); } SHW.clear(); for (const i of W.shelter.wall) SHW.add(i); for (const i of W.shelter.gate) SHW.add(i); }
function zType(zone, night) { let t = weighted(ZMIX[zone]); if (night && t === 'walker' && chance(.22)) t = 'runner'; return t; }
function populate(key) {
  const cx = key % CW, cy = floor(key / CW), zone = zoneAt(cx * CT + 8, cy * CT + 8), night = isNight(), rec = { spawned: 0, alive: 0 }; POP.set(key, rec);
  const old = CST.get(key), f = old ? clamp(old.frac + (GS.t - old.t) / 700, 0, 1) : 1; CST.delete(key);
  const S = W.shelter, sd = hypot(cx * CT + 8 - (S.x0 + S.x1) / 2, cy * CT + 8 - (S.y0 + S.y1) / 2);
  let nOut = [0, 1.5, 2.8, 4.2][zone] * (night ? 1.6 : 1) * rand(.5, 1.5) * (sd < 40 ? .3 : sd < 80 ? .7 : 1); nOut = floor(nOut) + (chance(nOut % 1) ? 1 : 0);
  const want = []; rec.spawned = 0;
  for (let k = 0; k < nOut; k++) for (let tries = 0; tries < 8; tries++) {
    const tx = cx * CT + irand(0, CT - 1), ty = cy * CT + irand(0, CT - 1), i = ty * MW + tx, x = tx * T + 8, y = ty * T + 8;
    if (W.col[i] || W.bld[i] || inShelter(x, y, 3) || baseAt(x, y, 1) || hypot(x - PL.x, y - PL.y) < max(250, viewR())) continue;
    want.push([zType(zone, night), x, y, null]); break;
  }
  for (const b of (BCH.get(key) || [])) {
    if (b.safe || b.type === 'bunker' || !b.rooms.length || baseAt(b.x * T, b.y * T)) continue;
    const bx = (b.x + b.w / 2) * T, by = (b.y + b.h / 2) * T; if (PL.inB === b.id || (abs(bx - PL.x) < b.w * 8 + 90 && abs(by - PL.y) < b.h * 8 + 90)) { continue; }
    let nb = b.zCount * [0, .3, .5, .72][b.zone] * rand(.5, 1.3) * (night ? 1.15 : 1); nb = floor(nb) + (chance(nb % 1) ? 1 : 0);
    const look = b.type === 'hospital' || b.type === 'lab' ? 'nurse' : (b.type === 'factory' || b.type === 'warehouse' || b.type === 'hardware' || b.type === 'garage') ? 'worker' : (b.type === 'barracks' || b.type === 'armory' || b.type === 'command' || b.type === 'hangar') ? 'soldierZ' : null;
    for (let k = 0; k < nb; k++) for (let tries = 0; tries < 8; tries++) {
      const rm = b.rooms[irand(0, b.rooms.length - 1)], tx = rm.x + irand(0, rm.w - 1), ty = rm.y + irand(0, rm.h - 1), i = ty * MW + tx; if (W.col[i]) continue; if (rm.lock && chance(.6)) continue;
      const t = zType(b.zone, night); want.push([t, tx * T + 8, ty * T + 8, look && (t === 'walker' || t === 'armored') && chance(.6) ? look : null]); break;
    }
  }
  rec.spawned = want.length; const keep = round(want.length * f);
  for (let k = 0; k < keep && ZS.length < zcap(); k++) { const w = want[k]; spawnZombie(w[0], w[1], w[2], { hk: key, look: w[3] }); rec.alive++; }
  if (!rec.spawned) { rec.spawned = 1; rec.alive = f >= 1 ? 1 : 0; rec.empty = true; }
}
let POPT = 0, ROAMT = 12;
function updatePop(dt) {
  POPT -= dt; ROAMT -= dt;
  if (POPT <= 0) {
    POPT = .4; const pcx = floor(PL.x / CP), pcy = floor(PL.y / CP);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const cx = pcx + i, cy = pcy + j; if (cx < 0 || cy < 0 || cx >= CW || cy >= CH) continue; const k = cy * CW + cx; if (!POP.has(k) && ZS.length < zcap()) populate(k); }
    for (const [k, rec] of POP) { const cx = k % CW, cy = floor(k / CW); if (abs(cx - pcx) > 3 || abs(cy - pcy) > 3) { CST.set(k, { frac: rec.empty ? (rec.alive ? 1 : 0) : rec.alive / rec.spawned, t: GS.t }); POP.delete(k); } }
    for (const z of ZS) { if (z.st === Z_CHASE || z.siege) continue; const cx = floor(z.x / CP), cy = floor(z.y / CP); if (abs(cx - pcx) > 3 || abs(cy - pcy) > 3) z.dead = true; }
    for (let i = ZS.length - 1; i >= 0; i--) if (ZS[i].dead) { ZS[i] = ZS[ZS.length - 1]; ZS.pop(); }
    if (CST.size > 4000) { let n = 0; for (const k of CST.keys()) { CST.delete(k); if (++n > 1000) break; } }
  }
  if (ROAMT <= 0) {
    const night = isNight(), zone = zoneAt(tileOf(PL.x), tileOf(PL.y)); ROAMT = (night ? rand(9, 20) : rand(20, 42)) / (.7 + zone * .3);
    const S = W.shelter, nearHome = hypot(PL.x / T - (S.x0 + S.x1) / 2, PL.y / T - (S.y0 + S.y1) / 2) < 55;
    if (ZS.length < zcap() - 10 && !(nearHome && (!night || chance(.6))) && !GS.dead) {
      const cnt = irand(1, 1 + zone + (night ? 1 : 0));
      for (let k = 0; k < cnt; k++) for (let tries = 0; tries < 10; tries++) { const a = rand(TAU), d = max(270, viewR()) + rand(0, 70), x = PL.x + cos(a) * d, y = PL.y + sin(a) * d, tx = tileOf(x), ty = tileOf(y); if (!inMap(tx, ty) || W.col[ty * MW + tx] || W.bld[ty * MW + tx] || inShelter(x, y, 3) || baseAt(x, y, 1)) continue; const z = spawnZombie(zType(zone, night), x, y, {}); z.st = Z_INVEST; z.tx = PL.x + rand(-70, 70); z.ty = PL.y + rand(-70, 70); z.tT = 26; break; }
    }
  }
}

// ---- humans: they hold their ground and never leave it
function spawnHumans(rec, bi) {
  const fl = GS.flags.hb || (GS.flags.hb = {}); let st = fl[bi]; if (!st || GS.day - st.day >= 2) st = fl[bi] = { day: GS.day, killed: 0 };
  const n = max(0, rec.n - st.killed), def = HUMAN[rec.kind][rec.tier], hr0 = 400; rec.live = true; rec.alarm = 0; rec.hot = 0; rec.warnT = 0;
  for (let k = 0; k < n; k++) for (let tries = 0; tries < 30; tries++) {
    const tx = irand(rec.x0 + 1, rec.x1 - 1), ty = irand(rec.y0 + 1, rec.y1 - 1), i = ty * MW + tx, x = tx * T + 8, y = ty * T + 8; if (W.col[i] || hypot(x - PL.x, y - PL.y) < min(hr0, max(170, viewR()))) continue;
    const set = LOOKS[rec.kind], gun = def.alt && chance(.4) ? def.alt : def.gun;
    HS.push({ rec, bi, x, y, hp: def.hp, maxHp: def.hp, def, sheet: set[irand(0, set.length - 1)], gun, face: irand(0, 3), frame: 0, ang: rand(TAU), st: 0, cd: rand(1), burst: 0, react: 0, px: x, py: y, wait: rand(2, 8), flash: 0, dead: false, seeT: rand(.3), sees: false, lx: x, ly: y, moving: false, shotT: 0 }); break;
  }
}
function hurtHuman(h, dmg, ang, o) {
  if (h.dead) return; h.hp -= dmg; h.flash = .09; blood(h.x, h.y, ang, 3); sfx('splat', h.x, h.y, .5); dmgNum(h.x, h.y - 24, dmg, false);
  h.rec.alarm = 14; h.rec.hot = 20; h.st = 1; h.lx = PL.x; h.ly = PL.y;
  if (h.hp <= 0) {
    h.dead = true; addCorpse(h.sheet, h.x, h.y, cos(ang) < 0); sfx('hurt', h.x, h.y, .7); if (CFG.blood) stain('blood', h.x - 14, h.y - 12, irand(0, 5));
    const st = GS.flags.hb && GS.flags.hb[h.bi]; if (st) st.killed++;
    const tier = h.rec.tier, items = [mkW(h.gun, rollRarity(tier * .7)), { k: 'c', n: irand(h.def.cash[0], h.def.cash[1]) }]; if (chance(.35)) items.push(mkI(weighted(POOL.med))); if (tier >= 2 && chance(.3)) items.push(mkI(weighted([['key2', 3], ['grenade', 3], ['key1', 2], ['drill', 2], ['key3', tier === 3 ? 2 : .3]])));
    dropBag(h.x, h.y, items); bus.emit('hkill', { h, base: h.rec });
  }
}
let BASET = 0;
function updateHumans(dt) {
  BASET -= dt;
  if (BASET <= 0) {
    BASET = .5;
    W.humans.forEach((rec, bi) => {
      const cx = clamp(PL.x, rec.x0 * T, rec.x1 * T), cy = clamp(PL.y, rec.y0 * T, rec.y1 * T), d = hypot(PL.x - cx, PL.y - cy);
      const hr = max(430, viewR() + 70); if (d < hr && !rec.live) spawnHumans(rec, bi); else if (d > hr + 210 && rec.live) { rec.live = false; for (const h of HS) if (h.rec === rec) h.dead = true; }
      if (rec.live) { if (rec.alarm > 0) rec.alarm -= .5; if (rec.hot > 0) rec.hot -= .5; rec.warnT -= .5; if (d < 130 && d > 0 && rec.warnT <= 0 && HS.some(h => h.rec === rec && !h.dead)) { rec.warnT = 90; toast(rec.name + ': armed ' + (rec.kind === 'soldier' ? 'soldiers' : 'scavengers') + '. They shoot trespassers.', 'bad'); sfx('radio'); } }
    });
  }
  for (const h of HS) {
    if (h.dead) continue; const rec = h.rec, dx = PL.x - h.x, dy = PL.y - h.y, d = hypot(dx, dy);
    if (h.flash > 0) h.flash -= dt; if (h.cd > 0) h.cd -= dt; if (h.shotT > 0) h.shotT -= dt;
    h.seeT -= dt;
    if (h.seeT <= 0) {
      h.seeT = .25; const inside = baseAt(PL.x, PL.y, 2) === rec, close = baseAt(PL.x, PL.y, 7) === rec;
      h.sees = !GS.dead && d < (rec.hot > 0 ? 560 : 300) && (inside || (close && d < 170) || rec.alarm > 0) && canSee(h.x, h.y - 2, PL.x, PL.y - 2) && !(PL.sneak && d > 150 && rec.alarm <= 0 && RN.dark > .5);
      if (h.sees) { if (h.st === 0) { h.react = .55 + rand(.3); mark(h, '!', '#e0503c'); } h.st = 1; h.lx = PL.x; h.ly = PL.y; rec.alarm = max(rec.alarm, 8); }
      else if (rec.alarm > 0 && h.st === 0) { h.st = 1; h.lx = PL.x; h.ly = PL.y; }
      else if (rec.alarm <= 0 && h.st === 1 && !h.sees) { h.st = 0; h.wait = rand(1, 4); }
      // the dead wander in: shoot them
      h.zt = null; if (!h.sees) { let bd = 130; for (const z of ZS) { if (z.dead) continue; const zd = hypot(z.x - h.x, z.y - h.y); if (zd < bd && canSee(h.x, h.y - 2, z.x, z.y - 2)) { bd = zd; h.zt = z; } } }
    }
    let mvx = 0, mvy = 0, sp = 34; const w = WEAP[h.gun];
    const tgt = h.sees ? PL : (h.zt && !h.zt.dead ? h.zt : null);
    if (tgt) {
      const ta = atan2(tgt.y - h.y, tgt.x - h.x), td = hypot(tgt.x - h.x, tgt.y - h.y); h.ang += angDiff(h.ang, ta) * min(1, dt * 9);
      if (h.react > 0) h.react -= dt;
      else if (h.cd <= 0 && td < (tgt === PL && rec.hot > 0 ? 560 : w.range * .85)) {   // once shot at, they answer at any distance
        if (h.burst <= 0) h.burst = w.auto ? irand(3, 5) : w.pellets ? 1 : irand(1, 2);
        h.burst--; h.cd = h.burst > 0 ? 1 / w.rate : rand(.9, 1.7) * (w.pellets ? 1.4 : 1); h.shotT = .06;
        const mx = h.x + cos(h.ang) * 10, my = h.y - 3 + sin(h.ang) * 10;
        for (let p = 0; p < (w.pellets || 1); p++) { const a = h.ang + (Math.random() - .5) * 2 * (h.def.acc + w.spread * .6 + (tgt === PL && PL.moving ? .05 : 0) + (td > w.range ? .03 : 0)); fireRay(mx, my, a, max(w.range, td + 30), w.dmg * (tgt === PL ? .42 : 1), { owner: 'h', from: h }); tracer(mx, my - 6, HIT.x, HIT.y - 6, '#f6d890'); }
        sfx(w.snd, h.x, h.y); noise(h.x, h.y, w.noise, { npc: true, quiet: true }); dynLight(mx, my - 6, 46, '255,214,150', .9, .06);
      }
      if (tgt === PL) { if (td > 180) { mvx = cos(ta); mvy = sin(ta); sp = 46; } else if (td < 80) { mvx = -cos(ta); mvy = -sin(ta); sp = 40; } else { const s = (h.bi + floor(GS.t / 3)) & 1 ? 1 : -1; mvx = -sin(ta) * s; mvy = cos(ta) * s; sp = 22; } }
    } else if (h.st === 1) { const ex = h.lx - h.x, ey = h.ly - h.y, ed = hypot(ex, ey); if (ed > 20) { mvx = ex / ed; mvy = ey / ed; sp = 50; h.ang = atan2(ey, ex); } }
    else { h.wait -= dt; const ex = h.px - h.x, ey = h.py - h.y, ed = hypot(ex, ey); if (ed > 6 && h.wait <= 0) { mvx = ex / ed; mvy = ey / ed; sp = 20; h.ang = atan2(ey, ex); h.walkT = (h.walkT || 0) + dt; if (h.walkT > 9) { h.px = h.x; h.py = h.y; } } else if (h.wait <= -1 || ed <= 6) { if (h.wait <= 0) { h.wait = rand(3, 9); h.walkT = 0; const tx = clamp(tileOf(h.x) + irand(-7, 7), rec.x0 + 1, rec.x1 - 1), ty = clamp(tileOf(h.y) + irand(-7, 7), rec.y0 + 1, rec.y1 - 1); if (!W.col[ty * MW + tx] && canWalk(h.x, h.y, tx * T + 8, ty * T + 8)) { h.px = tx * T + 8; h.py = ty * T + 8; } } } }
    h.moving = false;
    if (mvx || mvy) {
      const nx = h.x + mvx * sp * dt, ny = h.y + mvy * sp * dt;
      if (nx > rec.x0 * T + 6 && nx < (rec.x1 + 1) * T - 6 && !boxHit(nx, h.y, 3, 1)) { h.x = nx; h.moving = true; } else if (W.wal[tileOf(h.y) * MW + tileOf(nx + sign(mvx) * 4)] === WK.DOOR) openDoor(tileOf(nx + sign(mvx) * 4), tileOf(h.y), true);
      if (ny > rec.y0 * T + 6 && ny < (rec.y1 + 1) * T - 6 && !boxHit(h.x, ny, 3, 1)) { h.y = ny; h.moving = true; } else if (W.wal[tileOf(ny + sign(mvy) * 4) * MW + tileOf(h.x)] === WK.DOOR) openDoor(tileOf(h.x), tileOf(ny + sign(mvy) * 4), true);
      if (h.moving) h.frame += dt * 7;
    }
    h.face = faceOf(h.ang);
  }
  for (let i = HS.length - 1; i >= 0; i--) if (HS[i].dead) HS.splice(i, 1);
}
