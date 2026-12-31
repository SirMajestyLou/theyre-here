// ===================================================================== main loop and drawing
const PERF = { fps: 60, last: 0, acc: 0, saveT: 0, flowT: 0, ms: 0, lastFrame: 0 };
function fit() {
  const dpr = min(window.devicePixelRatio || 1, 3) * CFG.resScale * (CFG.quality === 0 ? .8 : 1); $c.width = max(160, floor(innerWidth * dpr)); $c.height = max(160, floor(innerHeight * dpr));
  setView($c.width, $c.height, CFG.zoom); stickDraw();
}
function startGame(isNew) {
  if (isNew) { wipeSave(); newGame(); } else if (!loadGame()) newGame();
  clearWorldEnts(); CORPSES.length = 0; CST.clear(); LOOTLEFT.clear(); SWALL.clear(); WINHP.clear();
  resetWorld(); vehFixSave();
  for (const u of GS.unlocked) if (W.wal[u[0]] === WK.DOOR) setWall(u[0] % MW, floor(u[0] / MW), WK.DOOR_O);
  applyShelter(); restock(); refreshOffers(false); purgeQuestItems();
  const wasDead = GS.dead; if (wasDead) respawn();   // the game was closed on the death screen
  PL.x = GS.p.x; PL.y = GS.p.y; if (boxHit(PL.x, PL.y, 4, 1)) { PL.x = W.shelter.spawn.x; PL.y = W.shelter.spawn.y; }
  Object.assign(PL, { act: null, reloadT: 0, swing: 0, fireCd: .3, flash: false, sneak: false, noise: 0, lastHurt: 99, safe: W.bld[tileOf(PL.y) * MW + tileOf(PL.x)] === W.shelter.bunker.id, target: null });
  CAM.x = PL.x; CAM.y = PL.y - 8; FLOWDIRTY = true; UI.playing = true; UI.close(); UI.$.title.classList.add('hide'); UI.$.hud.classList.remove('hide'); UI.last = {}; IN.tap = {}; IN.sprintBtn = false; UI.$.tRun.classList.remove('on');
  UI.fade(isNew ? 'Day 1. The bunker door is the only thing between you and them.' : wasDead ? 'Day ' + GS.day + '. You wake up in the bunker with nothing.' : 'Day ' + GS.day + '. ' + clockStr()); AU.init(); stickDraw(); bus.emit('loadout');
  // quitting does not shake off a chase: whatever was after you is still close
  if (GS.chase > 0 && !PL.safe) { const zone = zoneAt(tileOf(PL.x), tileOf(PL.y)); for (let k = 0; k < GS.chase; k++) for (let tries = 0; tries < 14; tries++) { const a = rand(TAU), d = rand(150, 250), x = PL.x + cos(a) * d, y = PL.y + sin(a) * d, tx = tileOf(x), ty = tileOf(y); if (!inMap(tx, ty) || W.col[ty * MW + tx] || inShelter(x, y, 2)) continue; const z = spawnZombie(zType(zone, isNight()), x, y, {}); z.st = Z_CHASE; z.lost = 0; z.react = 1.5; z.lx = PL.x; z.ly = PL.y; break; } }
  GS.chase = 0;
}
function update(dt) {
  FRAME++; pollInput(dt);
  if (!GS.dead) { updatePlayer(dt); tickTime(dt); } else { PL.moving = false; PL.sprint = false; }
  PERF.flowT -= dt; const ptx = tileOf(PL.x), pty = tileOf(PL.y); if ((FLOWDIRTY || ptx !== FLTX || pty !== FLTY) && PERF.flowT <= 0) { buildFlow(); PERF.flowT = .12; }
  updateZombies(dt); updateHumans(dt); updatePop(dt); updateThrown(dt); updateFx(dt);
  if (!GS.dead) { updateShelter(dt); updateQuests(dt); PERF.saveT += dt; if (PERF.saveT > 60) { PERF.saveT = 0; saveGame(); } UI.hints(); }
  AU.lx = PL.x; AU.ly = PL.y; AU.tension = lerp(AU.tension, clamp(PL.seenBy / 6 + (SIEGE.on ? .4 : 0) + (GS.p.hp < 30 ? .3 : 0), 0, 1), dt * 1.5); AU.night = RN.dark; AU.safe = PL.safe ? 1 : 0;
  IN.tap = {};
}
// ---- drawing. Each kind of thing has one shared drawer; pushItem carries the index.
const shadow = (g, x, y, w) => { g.fillStyle = 'rgba(8,6,10,.3)'; g.fillRect((x - w / 2) | 0, (y - 2) | 0, w, 3); };
const D_PLAYER = { draw(g, ix, iy) {
  const f = faceOf(PL.ang), x = PL.x - ix, y = PL.y - iy, fr = PL.moving ? floor(PL.frame) & 3 : 0, bob = fr & 1, w = curW(), wd = WEAP[w.id]; let ang = PL.ang, k = PL.kick;
  if (GS.dead) { g.drawImage(LOOKS.player[GS.eq.armor].dead, x - 15, y - 14); return; }
  if (wd.cls === 'melee' && PL.swing > 0) { const pr = 1 - PL.swing / PL.swingTot; ang += (pr - .5) * wd.arc * 1.5 * (PL.swingDir || 1); k = -sin(pr * PI) * 4; }
  const wx = x + cos(ang) * (3 - k), wy = y - 9 + bob + sin(ang) * (2 - k * .6);
  shadow(g, x, y, 10); const hide = (PL.act && PL.act.type !== 'drill') || (w.id === 'fists' && PL.swing <= 0);
  if (f === 2 && !hide) drawWeapon(g, w.id, wx, wy - 1, ang, w);
  if (PL.hurtT > 0 && (FRAME & 2)) g.globalAlpha = .6; drawChar(g, LOOKS.player[GS.eq.armor], x, y, f, fr, PL.hurtT > .2 ? { flash: 1 } : null); g.globalAlpha = 1;
  if (f !== 2 && !hide) drawWeapon(g, w.id, wx, wy, ang, w);
  if (wd.cls === 'melee' && PL.swing > 0 && CFG.particles) { const pr = 1 - PL.swing / PL.swingTot; g.fillStyle = 'rgba(240,232,214,' + (.5 * sin(pr * PI)).toFixed(2) + ')'; for (let q = 0; q < 4; q++) { const a = ang - q * .18 * (PL.swingDir || 1); g.fillRect((x + cos(a) * (wd.range - 2)) | 0, (y - 9 + sin(a) * (wd.range - 2)) | 0, 2, 2); } }
} };
const D_Z = { draw(g, ix, iy, i) {
  const z = ZS[i]; if (!z) return; let x = z.x - ix, y = z.y - iy; if (z.lunge > 0) { const l = sin(z.lunge / .2 * PI) * 3; x += cos(z.wa) * l; y += sin(z.wa) * l; }
  shadow(g, x, y, z.type === 'brute' ? 13 : 10); drawChar(g, z.sheet, x, y, z.face, floor(z.frame) & 3, z.flash > 0 ? { flash: 1 } : null);
} };
const D_H = { draw(g, ix, iy, i) {
  const h = HS[i]; if (!h) return; const x = h.x - ix, y = h.y - iy, f = h.face, fr = h.moving ? floor(h.frame) & 3 : 0, wx = x + cos(h.ang) * 3, wy = y - 9 + sin(h.ang) * 2; shadow(g, x, y, 10);
  if (f === 2) drawWeapon(g, h.gun, wx, wy - 1, h.ang); drawChar(g, h.sheet, x, y, f, fr, h.flash > 0 ? { flash: 1 } : null); if (f !== 2) drawWeapon(g, h.gun, wx, wy, h.ang);
} };
const D_T = { draw(g, ix, iy, i) { const t = W.shelter.traders[i], x = t.x - ix, y = t.y - iy; shadow(g, x, y, 10); drawChar(g, LOOKS.trader[i], x, y, 0, 0); } };
const D_C = { draw(g, ix, iy, i) { const c = CORPSES[i]; if (!c) return; const x = (c.x - ix - 15) | 0, y = (c.y - iy - 14) | 0; if (c.t > 80) g.globalAlpha = (90 - c.t) / 10; if (c.flip) { g.save(); g.translate(x + 30, y); g.scale(-1, 1); g.drawImage(c.sheet.dead, 0, 0); g.restore(); } else g.drawImage(c.sheet.dead, x, y); g.globalAlpha = 1; } };
const D_DROP = { draw(g, ix, iy, i) { const d = DROPS[i]; if (!d) return; const x = (d.x - ix) | 0, y = (d.y - iy) | 0, b = (floor(GS.t * 3 + i) & 1); g.fillStyle = '#141116'; g.fillRect(x - 5, y - 8 - b, 10, 8); g.fillStyle = '#8a6a3c'; g.fillRect(x - 4, y - 7 - b, 8, 6); g.fillStyle = '#b08a52'; g.fillRect(x - 4, y - 7 - b, 8, 2); g.fillStyle = '#f6c84a'; g.fillRect(x - 1, y - 5 - b, 2, 2); if ((floor(GS.t * 2) + i) & 1) { g.fillStyle = '#fff8d8'; g.fillRect(x + 4, y - 11 - b, 1, 3); g.fillRect(x + 3, y - 10 - b, 3, 1); } } };
const D_PJ = { draw(g, ix, iy, i) { const p = PJ[i]; if (!p) return; const x = (p.x - ix) | 0, y = (p.y - iy) | 0; g.fillStyle = 'rgba(8,6,10,.35)'; g.fillRect(x - 2, y - 1, 4, 2); g.fillStyle = '#141116'; g.fillRect(x - 2, y - 4 - p.h, 5, 5); g.fillStyle = p.id === 'grenade' ? '#5a6a40' : p.id === 'molotov' ? '#e8862c' : '#b0302a'; g.fillRect(x - 1, y - 3 - p.h, 3, 3); if (p.landed && (floor(GS.t * 10) & 1)) { g.fillStyle = '#ff5040'; g.fillRect(x, y - 5, 1, 1); } } };
const D_FIRE = { draw(g, ix, iy, i) { const f = FIRES[i]; if (!f) return; for (let k = 0; k < 7; k++) { const a = k * 2.4 + i, r = f.r * (.25 + (k % 3) * .25); drawFire(g, f.x - ix + cos(a) * r, f.y - iy + sin(a) * r * .6 - 4, k * 13 + i); } } };
const D_DECOY = { draw(g, ix, iy, i) { const d = DECOYS[i]; if (!d) return; const x = (d.x - ix) | 0, y = (d.y - iy) | 0; g.fillStyle = '#141116'; g.fillRect(x - 3, y - 6, 7, 7); g.fillStyle = '#b0302a'; g.fillRect(x - 2, y - 5, 5, 5); g.fillStyle = d.tick > .45 ? '#fff' : '#e6dfd0'; g.fillRect(x - 1, y - 4, 3, 3); } };
const D_TUR = { draw(g, ix, iy, i) { const t = W.shelter.turrets[i]; if (!t.o) return; const x = t.tx * T + 8 - ix, y = t.ty * T - 4 - iy; g.strokeStyle = '#141116'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(t.ang) * 9, y + sin(t.ang) * 7); g.stroke(); g.strokeStyle = '#8a929a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(t.ang) * 8, y + sin(t.ang) * 6); g.stroke(); } };
function hiddenByRoof(x, y) { const b = W.bld[tileOf(y) * MW + tileOf(x)]; return b && b !== RN.inB && W.buildings[b].alpha > .55; }
const DRAWOPT = {
  entities(ix, iy, vw, vh) {
    const x0 = ix - 20, x1 = ix + vw + 20, y0 = iy - 10, y1 = iy + vh + 34;
    for (let i = 0; i < CORPSES.length; i++) { const c = CORPSES[i]; if (c.x > x0 && c.x < x1 && c.y > y0 && c.y < y1 && !hiddenByRoof(c.x, c.y)) pushItem(c.y - 11, 4, D_C, i, 0); }
    for (let i = 0; i < DROPS.length; i++) { const c = DROPS[i]; if (c.x > x0 && c.x < x1 && c.y > y0 && c.y < y1 && !hiddenByRoof(c.x, c.y)) pushItem(c.y - 1, 4, D_DROP, i, 0); }
    for (let i = 0; i < ZS.length; i++) { const z = ZS[i]; if (z.x > x0 && z.x < x1 && z.y > y0 && z.y < y1 && !hiddenByRoof(z.x, z.y)) pushItem(z.y, 4, D_Z, i, 0); }
    for (let i = 0; i < HS.length; i++) { const z = HS[i]; if (z.x > x0 && z.x < x1 && z.y > y0 && z.y < y1 && !hiddenByRoof(z.x, z.y)) pushItem(z.y, 4, D_H, i, 0); }
    for (let i = 0; i < PJ.length; i++) pushItem(PJ[i].y + 1, 4, D_PJ, i, 0); for (let i = 0; i < FIRES.length; i++) pushItem(FIRES[i].y + 2, 4, D_FIRE, i, 0); for (let i = 0; i < DECOYS.length; i++) pushItem(DECOYS[i].y, 4, D_DECOY, i, 0);
    const S = W.shelter; if (S.x1 * T > x0 && S.x0 * T < x1 && S.y1 * T > y0 - 40 && S.y0 * T < y1) { for (let i = 0; i < 4; i++) pushItem(S.traders[i].y, 4, D_T, i, 0); for (let i = 0; i < S.turrets.length; i++) if (S.turrets[i].o) pushItem((S.turrets[i].ty + 1) * T + .2, 4, D_TUR, i, 0); }
    for (let i = 0; i < GS.veh.length; i++) { const c = GS.veh[i]; if (c.x > x0 - 30 && c.x < x1 + 30 && c.y > y0 - 30 && c.y < y1 + 30) pushItem(c.y + 5, 4, D_VEH, i, 0); }
    if (!PL.veh) pushItem(PL.y, 4, D_PLAYER, 0, 0);
  },
  lights(lg, ix, iy, k) {
    lg.globalAlpha = .5 * k; lg.drawImage(lightSprite(64, '255,232,200'), PL.x - ix - 64, PL.y - iy - 72);
    if ((PL.flash || (PL.veh && !VEH[PL.veh.id].bike)) && !GS.dead) { lg.save(); lg.translate(PL.x - ix, PL.y - iy - 9); lg.rotate(PL.ang); lg.globalAlpha = .95 * k; lg.drawImage(coneSprite(), 0, -75); lg.restore(); }
    for (const l of DL) { lg.globalAlpha = l.a * (1 - l.t / l.d); const r = l.r | 0; lg.drawImage(lightSprite(r, l.c), l.x - ix - r, l.y - iy - r); }
    for (const f of FIRES) { lg.globalAlpha = .9 * k * (.85 + .15 * sin(RN.tick * .4)); lg.drawImage(lightSprite(90, '255,150,70'), f.x - ix - 90, f.y - iy - 96); }
  },
  top(g, ix, iy) {
    for (const p of FX) { g.fillStyle = p.c; const s = p.s; g.fillRect((p.x - ix) | 0, (p.y - iy) | 0, s, s); }
    for (const t of TR) { g.globalAlpha = 1 - t.t / t.d; g.strokeStyle = t.c; g.lineWidth = t.w; g.beginPath(); g.moveTo(t.x0 - ix, t.y0 - iy); g.lineTo(t.x1 - ix, t.y1 - iy); g.stroke(); } g.globalAlpha = 1;
    for (const n of NR) { const k = n.t / n.d, r = n.r * (.25 + .75 * k); g.globalAlpha = (1 - k) * .3; g.strokeStyle = '#e6dfd0'; g.lineWidth = 1; g.beginPath(); g.ellipse(n.x - ix, n.y - iy - 4, r, r * .8, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1;
    for (const m of MARKS) { const e = m.e; if (hiddenByRoof(e.x, e.y)) continue; drawTiny(g, m.ch, e.x - ix, e.y - iy - 34 - min(4, m.t * 20), m.c); }
    for (const n of NUMS) drawTiny(g, n.s, n.x - ix, n.y - iy - n.t * 16, n.c);
    // name plates over the things you use at the shelter
    if (PL.atShelter && !GS.dead) for (const l of W.shelter.labels) if (l.in === PL.safe) drawTiny(g, l.t, l.x - ix, l.y - iy, l.c);
    // what E would act on
    const t = PL.target; if (t && !PL.act && !GS.dead && t.type !== 'vexit') { let x, y; if (t.v) { x = t.v.x - ix; y = t.v.y - iy - 22; } else if (t.o) { x = t.o.x + t.o.d.sw / 2 - ix; y = t.o.y - t.o.d.h * T - t.o.d.up - iy - 7; } else { x = t.tx * T + 8 - ix; y = t.ty * T - WUP - iy - 7; } const b = floor(GS.t * 4) & 1, c = t.ok ? (t.tier ? TIERCSS[t.tier] : '#f6c84a') : '#c86a58'; g.fillStyle = '#141116'; g.fillRect(x - 4, y - 1 + b, 8, 4); g.fillRect(x - 2, y + 3 + b, 4, 2); g.fillStyle = c; g.fillRect(x - 3, y + b, 6, 2); g.fillRect(x - 1, y + 2 + b, 2, 2); }
    if (PL.act) { const a = PL.act, x = PL.x - ix, y = PL.y - iy - 32; g.fillStyle = '#141116'; g.fillRect(x - 9, y, 18, 4); g.fillStyle = '#c2a03a'; g.fillRect(x - 8, y + 1, round(16 * a.t / a.dur), 2); }
    if (PL.reloadT > 0) { const x = PL.x - ix, y = PL.y - iy - 32; g.fillStyle = '#141116'; g.fillRect(x - 9, y, 18, 4); g.fillStyle = '#e6dfd0'; g.fillRect(x - 8, y + 1, round(16 * (1 - PL.reloadT / PL.reloadTot)), 2); }
    // aim: a short dotted line on phones, a small cross under the mouse
    if (!GS.dead && UI.playing && !UI.panel) {
      if (IN.touch) { if (WEAP[curW().id].cls !== 'melee') { g.fillStyle = 'rgba(230,223,208,.5)'; for (let d = 16; d < 64; d += 6) g.fillRect((PL.x - ix + cos(PL.ang) * d) | 0, (PL.y - 9 - iy + sin(PL.ang) * d) | 0, 1, 1); } }
      else if (IN.mouseSeen) { const sx = $c.width / innerWidth, x = floor(IN.mouseX * sx / RN.ps + (RN.camX - ix)), y = floor(IN.mouseY * sx / RN.ps + (RN.camY - iy)); g.fillStyle = '#141116'; g.fillRect(x - 5, y - 1, 11, 3); g.fillRect(x - 1, y - 5, 3, 11); g.fillStyle = PL.reloadT > 0 ? '#c2a03a' : '#f0e8d0'; g.fillRect(x - 4, y, 3, 1); g.fillRect(x + 2, y, 3, 1); g.fillRect(x, y - 4, 1, 3); g.fillRect(x, y + 2, 1, 3); }
    }
  }
};
function draw(dt) {
  dt = dt || .016;
  if (UI.playing) {
    const lead = IN.touch ? 14 : min(46, IN.aimDist * .16), tx = PL.x + cos(PL.ang) * lead, ty = PL.y - 8 + sin(PL.ang) * lead, k = min(1, dt * 7); CAM.x += (tx - CAM.x) * k; CAM.y += (ty - CAM.y) * k;
    if (abs(CAM.x - PL.x) > 400 || abs(CAM.y - PL.y) > 400) { CAM.x = PL.x; CAM.y = PL.y - 8; }
    if (CAM.shake > .05) { CAM.sx = (Math.random() - .5) * CAM.shake * 2; CAM.sy = (Math.random() - .5) * CAM.shake * 2; CAM.shake *= max(0, 1 - dt * 9); } else CAM.sx = CAM.sy = CAM.shake = 0;
  } else { const t = performance.now() / 1000; CAM.x = W.shelter.spawn.x + sin(t * .05) * 220; CAM.y = W.shelter.spawn.y + 200 + cos(t * .04) * 90; CAM.sx = CAM.sy = 0; RN.dark = CFG.lighting ? .75 : 0; RN.amb[0] = 70; RN.amb[1] = 74; RN.amb[2] = 108; RN.inB = 0; }
  const bid = UI.playing ? PL.inB : 0; RN.inB = bid;
  if (RN.seenB) for (const id of RN.seenB) { const b = W.buildings[id]; b.alpha = clamp(b.alpha + (id === bid ? -1 : 1) * dt * 7, 0, 1); }
  const t0 = performance.now(); renderWorld(CAM.x + CAM.sx - RN.vw / 2, CAM.y + CAM.sy - RN.vh / 2, UI.playing ? DRAWOPT : null);
  const t1 = performance.now(); present(ctx, $c.width, $c.height); const t2 = performance.now(); prefetch(); PERF.d = [t1 - t0, t2 - t1, performance.now() - t2];
}
function loop(t) {
  requestAnimationFrame(loop);
  if (CFG.fpsCap && t - PERF.lastFrame < 1000 / CFG.fpsCap - 1.5) return;
  let dt = (t - PERF.last) / 1000; PERF.last = t; PERF.lastFrame = t; if (!(dt > 0)) dt = .016; PERF.fps = lerp(PERF.fps, 1 / max(dt, .001), .06);
  if (dt > .25) dt = .016;
  // menu keys are picked out first: update() clears every tap when it is done with them
  const menu = IN.tap.esc ? 'esc' : IN.tap.inv ? 'inv' : IN.tap.map ? 'map' : null; if (menu) IN.tap.esc = IN.tap.inv = IN.tap.map = false;
  if (UI.playing && !UI.panel && !document.hidden && menu !== 'esc') { const n = min(8, ceil(dt / .034)); for (let i = 0; i < n && UI.playing && !UI.panel; i++) update(dt / n); }   // slow frames are cut into small steps so nothing skips through a wall
  else pollInput(dt);
  if (menu) { IN.tap = {}; if (menu === 'esc') UI.esc(); else if (UI.playing && !GS.dead) { if (UI.panel === menu) UI.close(); else if (!UI.panel) UI.show(menu); } }
  draw(dt); vehSound(); if (UI.playing) UI.hud(dt);
}
// keys that open menus must work while the game is paused, so they are read here too
addEventListener('keydown', e => { if (!UI.panel && UI.playing) return; const k = e.key.toLowerCase(); if (k === 'escape') { IN.tap = {}; UI.esc(); e.preventDefault(); } else if (UI.playing && UI.panel && ((k === 'tab' || k === 'i') && UI.panel === 'inv' || k === 'm' && UI.panel === 'map' || (k === 'e' && ['stash', 'trade', 'bench', 'plot', 'board', 'radio', 'sleep'].includes(UI.panel)))) { IN.tap = {}; UI.close(); e.preventDefault(); } });
addEventListener('resize', fit); addEventListener('resize', () => { if (UI.panel === 'map') UI.mapDraw(); }); addEventListener('orientationchange', () => setTimeout(fit, 250));
document.addEventListener('visibilitychange', () => { if (document.hidden && UI.playing && GS && !GS.dead) { saveGame(); cloudPush(true); if (!UI.panel) UI.show('pause'); } });
addEventListener('pagehide', () => { if (UI.playing && GS && !GS.dead) saveGame(); });
// ---- boot
loadCfg(); UI.build();
const BOOT0 = performance.now(); buildLooks(); genWorld(); markUnreachable(); resetWorld(); indexBuildings(); buildMapImage(); newGame(); const genMs = performance.now() - BOOT0;
fit(); UI.title(); hotInit(); cloudInit();
if (/[?&](test|dev)/.test(location.search)) window.__TH = { W, RN, PL, ZS, HS, UI, IN, CFG, AU, CAM, PERF, SIEGE, POP, DROPS, FX, CORPSES, OBJ, LOOKS, G, WK, WEAP, ITEMS, genMs, get GS() { return GS; }, update, draw, fit, startGame, saveGame, loadGame, spawnZombie, noise, give, mkW, mkI, equipBest, explode, startSiege, rollLoot, bus, fireRay, hurtPlayer, respawn, sleep, makeQuest, QMAKE, interact, findTarget, buildFlow, flowAt, applyShelter, shelterUpgrade, restock, PANELS, throwItem, setWall, openDoor };
if (!/[?&]test/.test(location.search)) requestAnimationFrame(loop);
