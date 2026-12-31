// ===================================================================== HUD, menus, touch buttons
const $ = (s, r) => (r || document).querySelector(s);
const UI = { tips: [], playing: false, panel: null, arg: null, sel: null, tab: 0, block: false, hudT: 0, last: {}, confirm: null, from: null };
const KH = k => '<span class="kh">' + k + '</span>';
UI.build = function () {
  $ui.innerHTML = `
<div id="vig"></div>
<div id="hud" class="hide">
 <div class="tl">
  <div class="bar" id="bHp"><i></i><b>HEALTH</b></div><div class="bar sm" id="bSta"><i></i></div>
  <div class="mini"><div class="m" id="mHun"><span>FOOD</span><div class="bar" id="bHun"><i></i></div></div><div class="m" id="mThi"><span>WATER</span><div class="bar" id="bThi"><i></i></div></div><div class="m hide" id="mInf"><span>INFECTED</span><div class="bar" id="bInf"><i></i></div></div></div>
  <div id="noise"><span>NOISE</span><div class="bar"><i></i></div><span id="seen"></span></div>
  <div id="qtrack"></div>
 </div>
 <div class="tr pe"><canvas id="mm" width="96" height="96" data-act="map"></canvas><div id="clock" class="px"></div><div id="zone"></div><div id="home" class="hide" data-act="map"><i></i><span>HOME</span><b></b></div><div id="cash"></div>
  <div class="tbtns"><button class="sb" data-act="inv">BAG</button><button class="sb" data-act="map">MAP</button><button class="sb" data-act="esc">II</button></div></div>
 <div id="wpn" class="pe"><div id="wcard" data-act="next" data-tipk="w"><img alt=""><div><div id="wname"></div><div id="wammo"></div><div id="wrel"></div></div></div><div id="slots">${CLS.map((c, i) => `<button data-act="slot" data-c="${c}" data-tipk="slot:${c}">${i + 1}<i></i></button>`).join('')}</div></div>
 <div id="quick" class="pe">${[['heal', 'Q'], ['eat', 'Z'], ['drink', 'X'], ['throw', 'G']].map(([a, k]) => `<button class="qb" id="q_${a}" data-act="q_${a}" data-tipk="q:${a}"><u>${k}</u><img alt=""><b></b></button>`).join('')}<button class="qb tx" id="q_flash" data-act="q_flash"><u>F</u>LIGHT</button><button class="qb tx kh" id="q_sneak" data-act="q_sneak"><u>C</u>SNEAK</button></div>
 <button id="prompt" class="pe hide" data-act="interact"></button>
 <div id="act" class="hide"><span></span><div class="bar"><i></i></div></div>
 <button class="tb pe" id="tFire">FIRE</button><button class="tb pe" id="tRel" data-act="reload">RELOAD</button><button class="tb pe" id="tThr" data-act="throw">THROW</button><button class="tb pe" id="tSwp" data-act="next">SWAP</button><button class="tb pe" id="tRun">RUN</button><button class="tb pe" id="tSnk" data-act="q_sneak">SNEAK</button>
 <div id="toasts"></div><div id="picks"></div><div id="banner"><h2></h2><p></p></div><div id="fps"></div>
</div>
<div id="title" class="pe hide"></div><div id="panel" class="pe hide"></div><div id="tip" class="detail hide"></div><div id="fade"></div>`;
  UI.$ = {}; for (const id of ['hud', 'bHp', 'bSta', 'bHun', 'bThi', 'bInf', 'mHun', 'mThi', 'mInf', 'noise', 'seen', 'qtrack', 'mm', 'clock', 'zone', 'cash', 'wcard', 'wname', 'wammo', 'wrel', 'slots', 'prompt', 'act', 'toasts', 'picks', 'banner', 'fps', 'home', 'title', 'panel', 'fade', 'vig', 'tFire', 'tRun', 'tSnk', 'q_flash', 'q_sneak', 'quick']) UI.$[id] = document.getElementById(id);
  $ui.addEventListener('click', e => { if (UI.tipHeld) { UI.tipHeld = false; e.preventDefault(); return; } const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; AU.init(); UI.act(el.dataset.act, el.dataset, el); });
  // item details: hover with a mouse, press and hold with a finger (a hold shows the details instead of using the item)
  const tipEl = document.getElementById('tip'); let holdT = 0, hx = 0, hy = 0;
  UI.tipItem = el => { const ds = el.dataset; if (ds.tip !== undefined && ds.tip !== '') return UI.tips[+ds.tip]; const k = ds.tipk; if (!k || !GS) return null; if (k === 'w') return GS.eq[GS.cur] || FIST; if (k.startsWith('slot:')) { const c = k.slice(5); return GS.eq[c] || (c === 'melee' ? FIST : null); } if (k.startsWith('q:')) return el._it ? mkI(el._it, max(1, countItem(el._it))) : null; return null; };
  UI.tipShow = (el, x, y) => { const it = UI.tipItem(el); if (!it) { UI.tipHide(); return false; } tipEl.innerHTML = itemInfo(it); tipEl.classList.remove('hide'); const w = tipEl.offsetWidth, h = tipEl.offsetHeight, r = el.getBoundingClientRect(); let tx = clamp(x - w / 2, 6, innerWidth - w - 6), ty = r.top - h - 8; if (ty < 6) ty = min(innerHeight - h - 6, r.bottom + 8); tipEl.style.left = tx + 'px'; tipEl.style.top = ty + 'px'; return true; };
  UI.tipHide = () => { tipEl.classList.add('hide'); };
  $ui.addEventListener('mouseover', e => { if (IN.touch) return; const el = e.target.closest('[data-tip],[data-tipk]'); if (el) { const r = el.getBoundingClientRect(); UI.tipShow(el, r.left + r.width / 2, r.top); } else UI.tipHide(); });
  $ui.addEventListener('mouseleave', () => UI.tipHide());
  $ui.addEventListener('touchstart', e => { const el = e.target.closest('[data-tip],[data-tipk]'); clearTimeout(holdT); UI.tipHeld = false; if (!el) { UI.tipHide(); return; } const t = e.changedTouches[0]; hx = t.clientX; hy = t.clientY; holdT = setTimeout(() => { const r = el.getBoundingClientRect(); if (document.body.contains(el) && UI.tipShow(el, r.left + r.width / 2, r.top)) { UI.tipHeld = true; vib(15); } }, 380); }, { passive: true });
  $ui.addEventListener('touchmove', e => { const t = e.changedTouches[0]; if (hypot(t.clientX - hx, t.clientY - hy) > 12) { clearTimeout(holdT); if (UI.tipHeld) { UI.tipHide(); } } }, { passive: true });
  const tend = () => { clearTimeout(holdT); if (UI.tipHeld) { UI.tipHide(); setTimeout(() => { UI.tipHeld = false; }, 350); } }; $ui.addEventListener('touchend', tend); $ui.addEventListener('touchcancel', tend);
  // iOS sends no click for a tap made while another finger is down, so HUD buttons answer the touch directly
  let hudEl = null, hudX = 0, hudY = 0;
  UI.$.hud.addEventListener('touchstart', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; const t = e.changedTouches[0]; if (el.classList.contains('tb')) { e.preventDefault(); AU.init(); el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 140); UI.act(el.dataset.act, el.dataset, el); hudEl = null; } else { hudEl = el; hudX = t.clientX; hudY = t.clientY; } }, { passive: false });
  UI.$.hud.addEventListener('touchend', e => { const el = hudEl; hudEl = null; if (!el) return; const t = e.changedTouches[0]; e.preventDefault(); if (UI.tipHeld || hypot(t.clientX - hudX, t.clientY - hudY) > 24 || !document.body.contains(el) || el.disabled) return; AU.init(); UI.act(el.dataset.act, el.dataset, el); }, { passive: false });
  $ui.addEventListener('input', e => { const el = e.target; if (el.dataset && el.dataset.cfg) UI.setCfg(el.dataset.cfg, el.type === 'range' ? +el.value : el.value, true); });
  $ui.addEventListener('change', e => { const el = e.target; if (el.dataset && el.dataset.cfg) UI.setCfg(el.dataset.cfg, el.type === 'range' ? +el.value : isNaN(+el.value) ? el.value : +el.value); });
  // the fire button is also the aim stick: drag it to aim without shooting, tap it to shoot
  const tf = UI.$.tFire; let fid = -1, fx = 0, fy = 0, ft = 0, fmov = 0;
  tf.addEventListener('touchstart', e => { e.preventDefault(); AU.init(); if (fid !== -1) return; const t = e.changedTouches[0]; fid = t.identifier; fx = t.clientX; fy = t.clientY; ft = performance.now(); fmov = 0; IN.fireBtn = true; tf.classList.add('on'); }, { passive: false });
  tf.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === fid) { const dx = t.clientX - fx, dy = t.clientY - fy, d = hypot(dx, dy); fmov = max(fmov, d); if (d > 14) { IN.ang = atan2(dy, dx); IN.aimDist = 50 + min(1, d / stickR()) * 100; IN.lastAim = performance.now(); } } }, { passive: false });
  const fend = e => { for (const t of e.changedTouches) if (t.identifier === fid) { fid = -1; IN.fireBtn = false; tf.classList.remove('on'); if (e.type === 'touchend' && fmov <= 14 && performance.now() - ft < 400) fireTap(); } };
  tf.addEventListener('touchend', fend); tf.addEventListener('touchcancel', fend);
  tf.addEventListener('mousedown', () => { if (!IN.touch) IN.fireBtn = true; }); addEventListener('mouseup', () => { if (!IN.touch) IN.fireBtn = false; });
  UI.$.tRun.addEventListener('touchstart', e => { e.preventDefault(); IN.sprintBtn = !IN.sprintBtn; UI.$.tRun.classList.toggle('on', IN.sprintBtn); }, { passive: false });
  if (IS_TOUCH) document.body.classList.add('touch');
  UI.applyCfg();
};
UI.applyCfg = function () {
  const st = document.documentElement.style; st.setProperty('--cs', CFG.ctlSize); st.setProperty('--ca', CFG.ctlAlpha); document.body.classList.toggle('lefty', !!CFG.lefty);
  AU.vol.master = CFG.master; AU.vol.sfx = CFG.sfx; AU.vol.music = CFG.music; AU.applyVol(); UI.$.mm.classList.toggle('hide', !CFG.minimap); UI.$.fps.classList.toggle('hide', !CFG.fps);
  if (typeof fit === 'function' && RN.V) fit(); stickDraw();
};
UI.setCfg = function (k, v, live) { if (typeof CFG_DEF[k] === 'number') v = +v; CFG[k] = v; UI.applyCfg(); if (!live) { saveCfg(); if (UI.panel === 'settings') UI.render(); } };
// ---- small notices
UI.toast = function (s, kind) { const box = UI.$.toasts; if (UI.last.toast === s && performance.now() - UI.last.toastT < 1500) return; UI.last.toast = s; UI.last.toastT = performance.now(); const d = document.createElement('div'); d.className = 'toast ' + (kind || ''); d.textContent = s; box.appendChild(d); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => d.classList.add('out'), 2600 + s.length * 28); setTimeout(() => d.remove(), 3100 + s.length * 28); };
UI.pickup = function (s, col) { const box = UI.$.picks, d = document.createElement('div'); d.textContent = s; d.style.color = col || '#e6dfd0'; box.appendChild(d); while (box.children.length > 6) box.firstChild.remove(); setTimeout(() => d.classList.add('out'), 1700); setTimeout(() => d.remove(), 2300); };
UI.banner = function (a, b) { const el = UI.$.banner; el.firstChild.textContent = a; el.lastChild.textContent = b || ''; el.classList.add('on'); clearTimeout(UI.banT); UI.banT = setTimeout(() => el.classList.remove('on'), 3800); };
UI.flash = function () { UI.hurtA = 1; };
UI.fade = function (text) { const f = UI.$.fade; f.textContent = text || ''; f.style.transition = 'none'; f.style.opacity = 1; void f.offsetWidth; f.style.transition = 'opacity 1.4s'; setTimeout(() => { f.style.opacity = 0; }, 700); };
UI.questTick = function (q) { UI.pickup(q.title + '  ' + floor(q.prog) + '/' + q.goal, '#ecdca0'); };
// ---- the HUD
const barW = (el, v) => { const w = clamp(v, 0, 100).toFixed(0) + '%'; if (el._w !== w) { el._w = w; el.firstElementChild.style.width = w; } };
const setT = (el, s) => { if (el._t !== s) { el._t = s; el.innerHTML = s; } };
const ZONEN = [null, 'Ashford', 'Harlow Belt', 'The Dead Ring'];
UI.hud = function (dt) {
  const E = UI.$, p = GS.p;
  // every frame: prompt, action bar, hurt flash
  if (UI.hurtA > 0 || p.hp < 30) { UI.hurtA = max(0, (UI.hurtA || 0) - dt * 2.2); const a = max(UI.hurtA * .8, p.hp < 30 && !GS.dead ? (.25 + .2 * sin(GS.t * 5)) * (1 - p.hp / 30) + .12 : 0); E.vig.style.opacity = a.toFixed(2); } else if (E.vig.style.opacity !== '0') E.vig.style.opacity = '0';
  const a = PL.act; if (a) { E.act.classList.remove('hide'); E.act.firstElementChild.textContent = a.label; E.act.lastElementChild.firstElementChild.style.width = (a.t / a.dur * 100).toFixed(0) + '%'; } else if (!E.act.classList.contains('hide')) E.act.classList.add('hide');
  if (PL.reloadT > 0) E.wrel.style.width = ((1 - PL.reloadT / PL.reloadTot) * 100).toFixed(0) + '%'; else if (E.wrel.style.width !== '0px') E.wrel.style.width = '0px';
  UI.hudT -= dt; if (UI.hudT > 0) return; UI.hudT = .12;
  barW(E.bHp, p.hp); barW(E.bSta, p.sta); barW(E.bHun, p.hun); barW(E.bThi, p.thi); barW(E.bInf, p.inf);
  E.mHun.classList.toggle('warn', p.hun < 20); E.mThi.classList.toggle('warn', p.thi < 20); E.mInf.classList.toggle('hide', p.inf < 1); E.mInf.classList.toggle('warn', p.inf >= 60);
  barW(E.noise.children[1], min(100, PL.noise / 4.2)); setT(E.seen, PL.seenBy ? '! ' + PL.seenBy : PL.sneak ? 'SNEAK' : '');
  setT(E.clock, 'DAY ' + GS.day + ' · ' + clockStr()); const zn = PL.safe ? 'Bunker (safe)' : PL.atShelter ? 'Shelter' : ZONEN[zoneAt(PL.tx, PL.ty)]; setT(E.zone, SIEGE.on ? '<span class="bad">UNDER ATTACK · ' + (SIEGE.left + (SIEGE.alive || 0)) + ' left</span>' : zn);
  { const hm = W.pois.shelter, dx = hm.x * T - PL.x, dy = hm.y * T - PL.y, away = !PL.atShelter; if (UI.last.homeOn !== away) { UI.last.homeOn = away; E.home.classList.toggle('hide', !away); } if (away) { const a = round(atan2(dy, dx) * 180 / PI / 3) * 3, m = round(hypot(dx, dy) / T); if (UI.last.homeA !== a) { UI.last.homeA = a; E.home.firstChild.style.transform = 'rotate(' + a + 'deg)'; } setT(E.home.lastChild, m + ' m'); } }
  setT(E.cash, moneyH(GS.cash) + '<small>carried · bank ' + money(GS.bank) + '</small>');
  const t = PL.target, pr = E.prompt; if (t && !PL.act) { pr.classList.remove('hide'); pr.classList.toggle('no', !t.ok); setT(pr, KH('E') + esc(t.label) + (t.ok ? '' : '<small>' + esc(t.need) + '</small>')); } else pr.classList.add('hide');
  UI.hudLoadout(); UI.minimap();
  const Q = GS.quests.active; let qs = ''; for (const q of Q) { const done = questDone(q); qs += '<div' + (done ? ' class="ok"' : '') + '><b>' + esc(q.title) + '</b> ' + (done ? 'hand in at the board' : q.type === 'fetch' ? countItem(q.data.item) + '/' + q.goal : q.type === 'sample' ? countItem('sample') + '/' + q.goal : q.goal > 1 ? floor(q.prog) + '/' + q.goal : '') + '</div>'; } setT(E.qtrack, qs);
  if (CFG.fps) setT(E.fps, PERF.fps.toFixed(0) + ' fps · ' + ZS.length + ' z');
};
UI.hudLoadout = function () {
  const E = UI.$, w = curW(), d = WEAP[w.id], key = w.id + w.r + w.sil + w.mag + GS.cur + (PL.veh ? PL.veh.id + ceil(PL.veh.hp) : '') + (PL.reloadT > 0) + CLS.map(c => GS.eq[c] ? GS.eq[c].r : '-').join('') + GS.eq.thr + PL.flash + PL.sneak + GS.inv.length + countItem(GS.eq.thr) + countItem('bandage') + countItem('medkit') + countItem('antib') + countItem('pills') + countItem('beans') + countItem('snack') + countItem('mre') + countItem('veg') + countItem('water') + countItem('soda');
  if (UI.last.lo === key) return; UI.last.lo = key;
  E.wcard.firstElementChild.src = iconURL(w); setT(E.wname, '<span style="color:' + RAR[w.r].c + '">' + esc(d.name) + (w.sil ? ' (S)' : '') + '</span>');
  setT(E.wammo, d.cls === 'melee' ? '<small>' + CLSN.melee.toUpperCase() + '</small>' : PL.reloadT > 0 ? '<small>RELOADING</small>' : w.mag + ' <small>/ ' + d.mag + '</small>');
  E.hud.classList.toggle('drv', !!PL.veh);
  if (PL.veh) { const v = PL.veh, vd = VEH[v.id]; E.wcard.firstElementChild.src = vehIcon(v.id); setT(E.wname, esc(vd.name)); setT(E.wammo, vd.bike ? '<small>QUIET RIDE</small>' : round(v.hp / vd.hp * 100) + '<small>% BODY</small>'); }
  [...E.slots.children].forEach((b, i) => { const c = CLS[i], it = GS.eq[c]; b.className = (it || c === 'melee' ? 'has ' : '') + (GS.cur === c ? 'on' : ''); b.lastElementChild.style.background = it ? RAR[it.r].c : 'transparent'; });
  const q = (id, itemId, n) => { const el = document.getElementById('q_' + id); el._it = n ? itemId : null; el.children[1].src = iconURL(mkI(itemId)); el.lastElementChild.textContent = n || ''; el.classList.toggle('none', !n); };
  const meds = countItem('bandage') + countItem('medkit') + countItem('antib') + countItem('pills'), food = countItem('beans') + countItem('snack') + countItem('mre') + countItem('veg'), dr = countItem('water') + countItem('soda');
  q('heal', countItem('bandage') ? 'bandage' : countItem('medkit') ? 'medkit' : countItem('antib') ? 'antib' : 'bandage', meds); q('eat', 'beans', food); q('drink', 'water', dr); q('throw', GS.eq.thr, countItem(GS.eq.thr));
  E.q_flash.classList.toggle('on', PL.flash); E.q_sneak.classList.toggle('on', PL.sneak); E.tSnk.classList.toggle('on', PL.sneak);
};
bus.on('loadout', () => { UI.last.lo = null; });
// ---- map
let MAPC = null;
const MAPS = 2;   // tiles per map pixel
const MAPCOL = { home: [127, 224, 122], live: [196, 160, 112], food: [226, 150, 62], med: [84, 196, 178], guns: [214, 84, 74], bank: [232, 200, 78], work: [150, 152, 172], civic: [176, 146, 200] };
const MAPKIND = { bunker: 'home', house: 'live', shack: 'live', cabin: 'live', apartment: 'live', den: 'live', grocery: 'food', diner: 'food', station: 'food', pharmacy: 'med', hospital: 'med', lab: 'med', gunshop: 'guns', police: 'guns', armory: 'guns', barracks: 'guns', command: 'guns', hangar: 'guns', bank: 'bank' };
const MAPLEG = [['live', 'Homes'], ['food', 'Food'], ['med', 'Medical'], ['guns', 'Guns'], ['bank', 'Banks'], ['work', 'Workshops'], ['civic', 'Offices, shops']];
function buildMapImage() {
  const w = MW / MAPS, h = MH / MAPS; MAPC = cv(w, h); const im = MAPC.g.createImageData(w, h), d = new Uint32Array(im.data.buffer);
  // flat, well separated colours: pale streets, dark ground, bright buildings coloured by what is inside
  const gc = []; for (let t = 0; t < 32; t++) gc[t] = [58, 52, 44];
  gc[G.GRASS] = [58, 70, 44]; gc[G.DIRT] = [70, 58, 44]; gc[G.FOREST] = [30, 48, 32]; gc[G.WATER] = [52, 104, 150]; gc[G.FIELD] = [112, 98, 52]; gc[G.CROP] = [98, 110, 50]; gc[G.GRAVEL] = [92, 86, 78]; gc[G.CONC] = [96, 94, 92]; gc[G.PARK] = [104, 102, 100]; gc[G.PAD] = [92, 86, 78];
  for (const t of [G.ROAD, G.ROADH, G.ROADV, G.CROSSH, G.CROSSV]) gc[t] = [150, 146, 138]; gc[G.WALK] = [112, 108, 102];
  const work = { hardware: 1, garage: 1, warehouse: 1, factory: 1, barn: 1 };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let bid = 0, wall = 0; const k0 = y * MAPS * MW + x * MAPS;
    for (let j = 0; j < MAPS; j++) for (let i = 0; i < MAPS; i++) { const k = k0 + j * MW + i; if (W.bld[k]) bid = W.bld[k]; else if (SOLIDW[W.wal[k]] || W.wal[k] >= WK.FENCE) wall++; }
    let c; if (bid) { const b = W.buildings[bid], t = b ? b.type : ''; c = MAPCOL[MAPKIND[t] || (work[t] ? 'work' : 'civic')]; } else if (wall) c = [24, 20, 24]; else c = gc[W.gnd[k0]];
    d[y * w + x] = u32(c);
  }
  MAPC.g.putImageData(im, 0, 0);
}
// the map screen: drag to move, pinch, wheel or the buttons to zoom
UI.mapV = { x: 0, y: 0, z: 1, set: false };
UI.mapDraw = function () {
  const c = document.getElementById('mapc'); if (!c || !MAPC) return; const dpr = min(2, devicePixelRatio || 1), cw = c.clientWidth, ch = c.clientHeight; if (!cw || !ch) return;
  if (c.width !== round(cw * dpr) || c.height !== round(ch * dpr)) { c.width = round(cw * dpr); c.height = round(ch * dpr); }
  const V = UI.mapV, zmin = min(cw, ch) / MW, zmax = 5; if (!V.set) { V.set = true; V.x = PL.x / T; V.y = PL.y / T; V.z = max(zmin, min(cw, ch) / 260); }
  V.z = clamp(V.z, zmin, zmax); const hw = cw / V.z / 2, hh = ch / V.z / 2; V.x = hw * 2 >= MW ? MW / 2 : clamp(V.x, hw, MW - hw); V.y = hh * 2 >= MH ? MH / 2 : clamp(V.y, hh, MH - hh);
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#0b090c'; g.fillRect(0, 0, cw, ch);
  const X = tx => (tx - V.x) * V.z + cw / 2, Y = ty => (ty - V.y) * V.z + ch / 2;
  g.drawImage(MAPC, 0, 0, MAPC.width, MAPC.height, X(0), Y(0), MW * V.z, MH * V.z);
  // danger rings
  const hm = W.pois.shelter; g.setLineDash([6, 6]); g.lineWidth = 1.5;
  for (const [rad, col] of [[330, '#f6c84a99'], [640, '#e0503ccc']]) { g.strokeStyle = col; g.beginPath(); g.arc(X(864), Y(864), rad * V.z, 0, TAU); g.stroke(); } g.setLineDash([]);
  const used = [], text = (s, x, y, col, size, force) => { g.font = '600 ' + size + 'px Bar, sans-serif'; const w = g.measureText(s).width, r = [x - w / 2 - 3, y - size / 2 - 3, x + w / 2 + 3, y + size / 2 + 3]; if (r[2] < 0 || r[0] > cw || r[3] < 0 || r[1] > ch) return false; if (!force && used.some(u => r[0] < u[2] && r[2] > u[0] && r[1] < u[3] && r[3] > u[1])) return false; used.push(r); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = '#0b090cee'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); return true; };
  const pin = (x, y, col, r) => { g.fillStyle = '#0b090c'; g.beginPath(); g.arc(x, y, r + 2, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  // you: an arrow showing which way you face
  const px = X(PL.x / T), py = Y(PL.y / T); g.save(); g.translate(px, py); g.rotate(PL.ang); g.fillStyle = '#0b090c'; g.beginPath(); g.moveTo(13, 0); g.lineTo(-9, -9); g.lineTo(-4, 0); g.lineTo(-9, 9); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(10, 0); g.lineTo(-6, -6); g.lineTo(-2, 0); g.lineTo(-6, 6); g.closePath(); g.fill(); g.restore();
  used.push([px - 12, py - 12, px + 12, py + 12]); text('YOU', px, py + 20, '#ffffff', 12, true);
  pin(X(hm.x), Y(hm.y), '#7fe07a', 6); text('HOME', X(hm.x), Y(hm.y) - 15, '#7fe07a', 13, true);
  for (const v of GS.veh) if (!inShelter(v.x, v.y) && PL.veh !== v) { const x = X(v.x / T), y = Y(v.y / T); pin(x, y, '#7fc8e0', 4); text(VEH[v.id].short, x, y - 12, '#7fc8e0', 11, true); }
  for (const q of GS.quests.active) if (q.mark && !questDone(q)) { pin(X(q.mark.x), Y(q.mark.y), '#f6c84a', 5); text(q.title, X(q.mark.x), Y(q.mark.y) + 15, '#f6c84a', 12, false); }
  for (const k in W.pois) if (POIN[k] && k !== 'shelter') { const p = W.pois[k], x = X(p.x), y = Y(p.y); if (text(POIN[k].replace(/^the /, ''), x, y - 12, '#f0e8d0', 12, false)) pin(x, y, '#f0e8d0', 3); }
  for (const [s, ty, col] of [['ASHFORD · safer', 864 - 300, '#f6c84a'], ['HARLOW BELT · dangerous', 864 - 610, '#e89a6a'], ['THE DEAD RING · deadly', 864 - 760, '#e0705c']]) text(s, X(864), Y(ty), col, 12, false);
  const el = document.getElementById('mapinfo'); if (el) { const dd = round(hypot(PL.x / T - hm.x, PL.y / T - hm.y)); el.textContent = PL.atShelter ? 'You are home.' : 'Home is ' + dd + ' m away.'; }
};
UI.mapBind = function () {
  const c = document.getElementById('mapc'); if (!c) return; const V = UI.mapV, pts = new Map(); let pd = 0;
  const zoom = (f, mx, my) => { const cw = c.clientWidth, ch = c.clientHeight, zmin = min(cw, ch) / MW, z0 = V.z, z1 = clamp(z0 * f, zmin, 5); if (mx === undefined) { mx = cw / 2; my = ch / 2; } const wx = V.x + (mx - cw / 2) / z0, wy = V.y + (my - ch / 2) / z0; V.z = z1; V.x = wx - (mx - cw / 2) / z1; V.y = wy - (my - ch / 2) / z1; UI.mapDraw(); };
  UI.mapZoom = zoom;
  c.addEventListener('pointerdown', e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (er) { } pts.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; });
  c.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; e.preventDefault();
    if (pts.size === 1) { V.x -= (e.clientX - p[0]) / V.z; V.y -= (e.clientY - p[1]) / V.z; p[0] = e.clientX; p[1] = e.clientY; UI.mapDraw(); }
    else { p[0] = e.clientX; p[1] = e.clientY; const a = [...pts.values()], d = hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), r = c.getBoundingClientRect(); if (pd > 0 && d > 0) zoom(d / pd, (a[0][0] + a[1][0]) / 2 - r.left, (a[0][1] + a[1][1]) / 2 - r.top); pd = d; } });
  const up = e => { pts.delete(e.pointerId); pd = 0; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('wheel', e => { e.preventDefault(); const r = c.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.25 : .8, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
};
UI.minimap = function () {
  if (!CFG.minimap || !MAPC) return; const c = UI.$.mm, g = c.getContext('2d'), s = 96, sc = 2, px = PL.x / T / 4, py = PL.y / T / 4, half = s / sc / 2, hm = W.pois.shelter;
  g.imageSmoothingEnabled = false; g.fillStyle = '#0b090c'; g.fillRect(0, 0, s, s); g.drawImage(MAPC, (px - half) * 4 / MAPS, (py - half) * 4 / MAPS, half * 8 / MAPS, half * 8 / MAPS, 0, 0, s, s);
  const dot = (tx, ty, col, big) => { let x = (tx / 4 - px) * sc + s / 2, y = (ty / 4 - py) * sc + s / 2; const out = x < 3 || y < 3 || x > s - 4 || y > s - 4; x = clamp(x, 3, s - 4); y = clamp(y, 3, s - 4); g.fillStyle = '#000'; g.fillRect(x - 2 - big, y - 2 - big, 5 + big * 2, 5 + big * 2); g.fillStyle = col; g.fillRect(x - 1 - big, y - 1 - big, 3 + big * 2, 3 + big * 2); if (out) { g.fillStyle = '#000'; g.fillRect(x, y, 1, 1); } };
  dot(hm.x, hm.y, '#7fe07a', 1); for (const v of GS.veh) if (PL.veh !== v && !inShelter(v.x, v.y)) dot(v.x / T, v.y / T, '#7fc8e0', 0); for (const q of GS.quests.active) if (q.mark && !questDone(q)) dot(q.mark.x, q.mark.y, '#f6c84a', 0);
  for (const z of ZS) if (z.st === Z_CHASE) { const x = (z.x / T / 4 - px) * sc + s / 2, y = (z.y / T / 4 - py) * sc + s / 2; g.fillStyle = '#e0503c'; g.fillRect(x, y, 2, 2); }
  g.fillStyle = '#000'; g.fillRect(s / 2 - 3, s / 2 - 3, 6, 6); g.fillStyle = '#fff'; g.fillRect(s / 2 - 2, s / 2 - 2, 4, 4); g.fillStyle = '#f6c84a'; g.fillRect(s / 2 - 1 + round(cos(PL.ang) * 4), s / 2 - 1 + round(sin(PL.ang) * 4), 2, 2);
};
// ---- actions from clicks and taps
UI.act = function (a, d, el) {
  const P = UI.panel;
  switch (a) {
    case 'inv': if (UI.playing) UI.panel === 'inv' ? UI.close() : UI.show('inv'); return; case 'map': if (UI.playing) UI.panel === 'map' ? UI.close() : UI.show('map'); return;
    case 'esc': UI.esc(); return; case 'close': sfx('uiBack'); UI.back(); return;
    case 'mapz': if (UI.mapZoom) UI.mapZoom(+d.f); return; case 'mapgo': { const V = UI.mapV, hm = W.pois.shelter; if (d.w === 'all') { V.z = 0; V.x = MW / 2; V.y = MH / 2; } else { V.x = d.w === 'me' ? PL.x / T : hm.x; V.y = d.w === 'me' ? PL.y / T : hm.y; V.z = max(V.z, 1.6); } UI.mapDraw(); return; }
    case 'next': IN.tap.next = true; return; case 'slot': switchTo(d.c); return; case 'reload': IN.tap.reload = true; return; case 'throw': IN.tap.throw = true; return; case 'interact': IN.tap.interact = true; return;
    case 'q_heal': IN.tap.heal = true; return; case 'q_eat': IN.tap.eat = true; return; case 'q_drink': IN.tap.drink = true; return; case 'q_throw': if (IN.touch) IN.tap.cycleThrow = true; else IN.tap.throw = true; return; case 'q_flash': IN.tap.flash = true; return; case 'q_sneak': IN.tap.sneak = true; return;
  }
  sfx('ui');
  if (a === 'tab') { UI.tab = +d.i; UI.sel = null; }
  else if (a === 'sel') UI.sel = { src: d.src, i: d.src === 'eq' ? d.i : +d.i };
  else if (a === 'best') { const n = equipBest(P === 'stash'); toast(n ? 'Best gear equipped' : 'Already carrying your best', n ? 'good' : ''); UI.sel = null; }
  else if (a === 'use') { const it = GS.inv[+d.i]; if (it) { if (it.k === 'w') equipFromInv(+d.i); else if (!useItem(it.id)) sfx('deny'); } if (!GS.inv[+d.i] || GS.inv[+d.i] !== it) UI.sel = null; }
  else if (a === 'drop') { const i = +d.i, it = GS.inv[i]; if (it) { if (it.k === 'i' && ITEMS[it.id].type === 'quest') toast('Abandon the job at the board to get rid of that.', 'bad'); else { if (it.k === 'w' || d.all || it.n <= 1) { GS.inv.splice(i, 1); UI.sel = null; } else it.n--; bus.emit('loadout'); } } }
  else if (a === 'uneq') { if (d.i === 'armor' || d.i === 'pack') { const t = GS.eq[d.i]; if (t) { if (d.i === 'pack' && GS.inv.length + 1 > PACKSLOTS[0]) toast('Empty your backpack first.', 'bad'); else if (GS.inv.length >= invCap()) toast('Backpack full', 'bad'); else { GS.eq[d.i] = 0; GS.inv.push(mkI(d.i + t, 1)); bus.emit('loadout'); } } } else unequip(d.i); UI.sel = null; }
  else if (a === 'st_in') { const i = +d.i, it = GS.inv[i]; if (it && it.k === 'i' && ITEMS[it.id].type === 'quest') toast('That stays with you until the job is done.', 'bad'); else if (it) { const cap = stashCap(GS.sh.lvl); if (it.k === 'w') { if (GS.stash.length < cap) { GS.stash.push(it); GS.inv.splice(i, 1); } else toast('Stash full', 'bad'); } else { const left = addTo(GS.stash, { k: 'i', id: it.id, n: it.n }, cap); if (left) { it.n = left; toast('Stash full', 'bad'); } else GS.inv.splice(i, 1); } bus.emit('loadout'); } }
  else if (a === 'st_out') { const i = +d.i, it = GS.stash[i]; if (it) { if (it.k === 'w') { if (GS.inv.length < invCap()) { GS.inv.push(it); GS.stash.splice(i, 1); } else toast('Backpack full', 'bad'); } else { const left = addTo(GS.inv, { k: 'i', id: it.id, n: it.n }, invCap()); if (left) { it.n = left; toast('Backpack full', 'bad'); } else GS.stash.splice(i, 1); } bus.emit('loadout'); } }
  else if (a === 'st_eq') { const c = d.i, it = GS.eq[c]; if (it && GS.stash.length < stashCap(GS.sh.lvl)) { GS.stash.push(it); GS.eq[c] = null; if (GS.cur === c) GS.cur = CLS.find(k => GS.eq[k]) || 'melee'; bus.emit('loadout'); } }
  else if (a === 'st_all' || a === 'st_loot') { const cap = stashCap(GS.sh.lvl); for (let i = GS.inv.length - 1; i >= 0; i--) { const it = GS.inv[i]; if (a === 'st_loot' && !(it.k === 'w' || ['value', 'key', 'tool', 'mod', 'armor', 'pack'].includes(ITEMS[it.id].type))) continue; if (it.k === 'i' && ITEMS[it.id].type === 'quest') continue; if (it.k === 'w') { if (GS.stash.length < cap) { GS.stash.push(it); GS.inv.splice(i, 1); } } else { const left = addTo(GS.stash, { k: 'i', id: it.id, n: it.n }, cap); if (left) it.n = left; else GS.inv.splice(i, 1); } } bus.emit('loadout'); }
  else if (a === 'buy') buyItem(UI.arg, +d.i); else if (a === 'buygun') buyGun(UI.arg, +d.i); else if (a === 'sell') sellInv(+d.i, !!d.all); else if (a === 'sellval') sellValuables(); else if (a === 'treat') treat();
  else if (a === 'shup') shelterUpgrade(); else if (a === 'repair') repairWalls(); else if (a === 'turret') buildTurret(+d.i); else if (a === 'vbuy') vehBuy(d.i); else if (a === 'vfix') vehRepair(d.i);
  else if (a === 'pbuild') buildPlot(UI.arg); else if (a === 'pup') upgradePlot(UI.arg); else if (a === 'pcol') { if (!collectPlot(UI.arg)) toast('Nothing ready yet'); }
  else if (a === 'qacc') acceptQuest(+d.i); else if (a === 'qturn') turnIn(+d.i); else if (a === 'qdrop') dropQuest(+d.i);
  else if (a === 'sleep') { UI.close(); sleep(); return; }
  else if (a === 'show') { UI.show(d.p, d.arg, d.keep ? UI.from : P); return; }
  else if (a === 'resume') { UI.close(); return; }
  else if (a === 'new') { if (hasSave() && UI.confirm !== 'new') { UI.confirm = 'new'; UI.title(); return; } UI.confirm = null; startGame(true); UI.show('path'); return; }
  else if (a === 'continue') { startGame(false); return; }
  else if (a === 'quit') { saveGame(); UI.close(); UI.playing = false; UI.title(); return; }
  else if (a === 'respawn') { UI.close(); respawn(); UI.fade('Day ' + GS.day + '. You wake up in the bunker with nothing.'); return; }
  else if (a === 'tog') { UI.setCfg(d.k, CFG[d.k] ? 0 : 1); return; }
  else if (a === 'cfgreset') { Object.assign(CFG, CFG_DEF); saveCfg(); UI.applyCfg(); }
  else if (a === 'wipe') { if (UI.confirm !== 'wipe') UI.confirm = 'wipe'; else { UI.confirm = null; wipeSave(); toast('Save erased', 'bad'); if (UI.playing) { UI.close(); UI.playing = false; } UI.title(); return; } }
  if (UI.panel) UI.render();
};
UI.esc = function () { if (!UI.playing) { if (UI.panel) UI.back(); return; } if (GS.dead) return; if (UI.panel) UI.back(); else UI.show('pause'); };
UI.back = function () { if (UI.from && UI.from !== UI.panel) { const f = UI.from; UI.from = null; UI.show(f === 'title' ? null : f); if (f === 'title') { UI.panel = null; UI.$.panel.classList.add('hide'); UI.title(); } } else UI.close(); };
UI.show = function (name, arg, from) { if (!name) return; UI.panel = name; UI.arg = arg; UI.sel = null; UI.tab = 0; UI.confirm = null; UI.from = from || null; UI.$.panel.classList.remove('hide'); IN.keys = {}; IN.mouseFire = false; IN.fireBtn = false; if (name === 'map') UI.mapV.set = false; if (name === 'board') refreshOffers(false); if (name === 'trade') restock(); UI.render(); stickDraw(); };
UI.close = function () { UI.tipHide(); UI.panel = null; UI.from = null; UI.$.panel.classList.add('hide'); UI.$.panel.innerHTML = ''; IN.tap = {}; stickDraw(); };
// ---- panel pieces
const tipOf = it => { UI.tips.push(it); return UI.tips.length - 1; };
const cell = (it, act, i, extra) => `<button class="cell ${extra || ''}" data-act="${act}" data-i="${i}" data-tip="${tipOf(it)}"><span class="ic"><img src="${iconURL(it)}" alt="">${it.k === 'i' && it.n > 1 ? '<b>' + it.n + '</b>' : ''}${it.k === 'w' && it.sil ? '<u>S</u>' : ''}</span><span class="nm" ${it.k === 'w' ? 'style="color:' + RAR[it.r].c + '"' : ''}>${esc(invName(it))}</span>${it.k === 'w' ? '<i style="background:' + RAR[it.r].c + '"></i>' : ''}</button>`;
const emptyCell = lab => `<div class="cell empty"><span class="ic"></span><span class="nm">${lab || ''}</span></div>`;
const loud = n => n < 60 ? 'silent' : n < 150 ? 'quiet' : n < 330 ? 'loud' : 'very loud';
function itemInfo(it) {
  if (it.k === 'w') { const d = WEAP[it.id]; return `<div class="n" style="color:${RAR[it.r].c}">${esc(d.name)}${it.sil ? ' (suppressed)' : ''}</div><small>${RAR[it.r].n} ${CLSN[d.cls].toLowerCase()} · worth ${money(invVal(it))}</small><small>Damage ${round(wDmg(it))}${d.pellets ? ' × ' + d.pellets : ''} · ${d.rate} per second${d.mag ? ' · ' + d.mag + ' rounds · ' + wReload(it).toFixed(1) + 's reload' : ''}</small><small>Noise: ${loud(wNoise(it))}</small>`; }
  const d = ITEMS[it.id], fx = []; if (d.hp) fx.push('Health +' + d.hp); if (d.hun) fx.push('Food +' + d.hun); if (d.thi) fx.push('Water +' + d.thi); if (d.sta) fx.push('Stamina +' + d.sta); if (d.inf) fx.push('Infection ' + d.inf);
  return `<div class="n">${esc(d.name)}${it.n > 1 ? ' × ' + it.n : ''}</div><small>${esc(d.desc)}</small>${fx.length ? '<small>' + fx.join(' · ') + '</small>' : ''}${d.val ? '<small>Worth ' + money(d.val) + (it.n > 1 ? ' each' : '') + ' · sells for ' + money(floor(d.val * SELL_MULT)) + '</small>' : ''}`;
}
const head = (t, extra) => `<header><h2>${t}</h2>${extra || ''}<button class="x" data-act="close">X</button></header>`;
const loadoutCells = act => CLS.map(c => GS.eq[c] ? cell(GS.eq[c], act, c, UI.sel && UI.sel.src === 'eq' && UI.sel.i === c ? 'sel' : '') : emptyCell(CLSN[c].slice(0, 3).toUpperCase())).join('') + (GS.eq.armor ? cell(mkI('armor' + GS.eq.armor), act, 'armor', UI.sel && UI.sel.i === 'armor' ? 'sel' : '') : emptyCell('ARM'));
const invCells = act => GS.inv.map((it, i) => cell(it, act, i, UI.sel && UI.sel.src === 'inv' && UI.sel.i === i ? 'sel' : '')).join('') + Array(max(2, 12 - GS.inv.length)).fill(emptyCell()).join('');
const PANELS = {
  inv() {
    const s = UI.sel; let det = '<small class="dim">' + (IN.touch ? 'Tap something to use it. Press and hold to read what it is.' : 'Click something to use it. Hover over it to read what it is.') + '</small>';
    if (s && s.src === 'inv' && GS.inv[s.i]) { const it = GS.inv[s.i], ty = it.k === 'i' ? ITEMS[it.id].type : 'w', verb = ty === 'w' || ty === 'armor' || ty === 'pack' ? 'Equip' : ty === 'food' ? 'Eat' : ty === 'drink' ? 'Drink' : ty === 'med' ? 'Use' : ty === 'mod' ? 'Fit to held gun' : ty === 'throw' ? 'Ready to throw' : ''; det = itemInfo(it) + '<div class="btns">' + (verb ? `<button class="btn pri sm" data-act="use" data-i="${s.i}">${verb}</button>` : '') + `<button class="btn sm" data-act="drop" data-i="${s.i}">Drop${it.k === 'i' && it.n > 1 ? ' one' : ''}</button>` + (it.k === 'i' && it.n > 1 ? `<button class="btn sm" data-act="drop" data-all="1" data-i="${s.i}">Drop all</button>` : '') + '</div>'; }
    else if (s && s.src === 'eq') { const it = s.i === 'armor' ? mkI('armor' + GS.eq.armor) : s.i === 'pack' ? mkI('pack' + GS.eq.pack) : GS.eq[s.i]; if (it && (it.k === 'w' || ITEMS[it.id])) det = itemInfo(it) + `<div class="btns"><button class="btn sm" data-act="uneq" data-i="${s.i}">Put in backpack</button></div>`; }
    return `<div class="win">${head('BACKPACK', moneyH(GS.cash))}<div class="body"><div class="cols"><div><h3>Carrying now</h3><div class="grid">${loadoutCells('sel" data-src="eq')}</div><div class="btns"><button class="btn gold" data-act="best">Equip best <span class="kh">B</span></button></div><div class="detail">${det}</div></div><div><h3>Backpack · no limit</h3><div class="grid">${invCells('sel" data-src="inv')}</div><p class="dim" style="margin-top:8px;font-size:.85em">Die out there and everything on this screen is gone. The stash in the bunker is safe.</p></div></div></div></div>`;
  },
  stash() {
    return `<div class="win">${head('STASH', moneyH(GS.bank))}<div class="body"><div class="cols"><div><h3>Carrying now (tap to store)</h3><div class="grid">${CLS.map(c => GS.eq[c] ? cell(GS.eq[c], 'st_eq', c) : emptyCell(CLSN[c].slice(0, 3).toUpperCase())).join('')}</div><h3 style="margin-top:10px">Backpack · no limit (tap to store)</h3><div class="grid">${invCells('st_in')}</div><div class="btns"><button class="btn" data-act="st_loot">Store loot</button><button class="btn" data-act="st_all">Store everything</button><button class="btn gold" data-act="best">Equip best</button></div></div><div><h3>Stash ${GS.stash.length} / ${stashCap(GS.sh.lvl)} (tap to take)</h3><div class="grid">${GS.stash.map((it, i) => cell(it, 'st_out', i)).join('') || '<small class="dim">Empty.</small>'}</div><p class="dim" style="margin-top:8px;font-size:.85em">Nothing in the stash is ever lost. Equip best looks through the stash too.</p></div></div></div></div>`;
  },
  trade() {
    const k = UI.arg, t = TRADER[k], st = GS.sh.stock[k]; let b = '';
    if (UI.tab === 0) {
      if (k === 'medic') b += `<div class="row"><div class="g"><div class="n">Treatment</div><small>Cures the infection and restores full health.</small></div>${moneyH(treatCost())}<button class="btn sm pri" data-act="treat" ${GS.p.inf <= 0 && GS.p.hp >= 100 ? 'disabled' : ''}>Treat me</button></div>`;
      st.guns.forEach((w, i) => { b += `<div class="row" data-tip="${tipOf(w)}"><img src="${iconURL(w)}" alt=""><div class="g">${itemInfo(w)}</div>${moneyH(buyPrice(w))}<button class="btn sm pri" data-act="buygun" data-i="${i}" ${wallet() < buyPrice(w) ? 'disabled' : ''}>Buy</button></div>`; });
      st.items.forEach((e, i) => { const it = mkI(e[0]), d = ITEMS[e[0]]; b += `<div class="row" data-tip="${tipOf(it)}"><img src="${iconURL(it)}" alt=""><div class="g"><div class="n">${esc(d.name)}</div><small>${esc(d.desc)} · ${e[1]} left</small></div>${moneyH(buyPrice(it))}<button class="btn sm pri" data-act="buy" data-i="${i}" ${e[1] <= 0 || wallet() < buyPrice(it) ? 'disabled' : ''}>Buy</button></div>`; });
    } else {
      GS.inv.forEach((it, i) => { const p = sellPrice(it); if (!p) return; b += `<div class="row" data-tip="${tipOf(it)}"><img src="${iconURL(it)}" alt=""><div class="g"><div class="n" ${it.k === 'w' ? 'style="color:' + RAR[it.r].c + '"' : ''}>${esc(invName(it))}${it.k === 'i' && it.n > 1 ? ' × ' + it.n : ''}</div></div>${moneyH(p)}<button class="btn sm" data-act="sell" data-i="${i}">Sell</button>${it.k === 'i' && it.n > 1 ? `<button class="btn sm" data-act="sell" data-all="1" data-i="${i}">All</button>` : ''}</div>`; });
      if (!GS.inv.length) b += '<p class="dim">Your backpack is empty.</p>';
    }
    return `<div class="win nar">${head(esc(t.name.toUpperCase()) + ' · ' + esc(t.title), moneyH(wallet()))}<div class="body"><div class="tabs"><button data-act="tab" data-i="0" class="${UI.tab === 0 ? 'on' : ''}">BUY</button><button data-act="tab" data-i="1" class="${UI.tab === 1 ? 'on' : ''}">SELL</button></div>${b}<p class="dim" style="font-size:.85em;margin-top:8px">10 cash make 1 silver, 10 silver make 1 gold. Traders take any of it. Stock changes every morning.</p></div></div>`;
  },
  bench() {
    const sh = GS.sh, l = sh.lvl, cost = SHELTER_COST[l - 1], wt = wallTier(l), rc = repairCost(), S = W.shelter;
    let tur = ''; for (let i = 0; i < 4; i++) tur += `<div class="row"><div class="g"><div class="n">Gun turret ${i + 1}</div><small>${sh.turrets[i] ? 'Built. Shoots anything dead that comes close.' : l < TURRET_NEED[i] ? 'Needs shelter level ' + TURRET_NEED[i] : 'Ready to build.'}</small></div>${sh.turrets[i] ? '<span class="good">Built</span>' : moneyH(TURRET_COST[i]) + `<button class="btn sm pri" data-act="turret" data-i="${i}" ${l < TURRET_NEED[i] || wallet() < TURRET_COST[i] ? 'disabled' : ''}>Build</button>`}</div>`;
    const heat = sh.heat < 15 ? 'Quiet. Nobody knows you are here.' : sh.heat < 45 ? 'They have heard something.' : 'They know where you live.';
    return `<div class="win">${head('SHELTER · LEVEL ' + l + ' / 12', moneyH(wallet()))}<div class="body"><div class="cols"><div><h3>Upgrade</h3>${l < 12 ? `<div class="row"><div class="g"><div class="n">Level ${l + 1}</div><small>${esc(SHELTER_PERK[l + 1])}</small></div>${moneyH(cost)}<button class="btn pri" data-act="shup" ${wallet() < cost ? 'disabled' : ''}>Upgrade</button></div>` : '<p class="good">Fully upgraded.</p>'}<p class="dim" style="font-size:.88em">Now: ${esc(SHELTER_PERK[l])}</p><h3 style="margin-top:10px">Walls</h3><div class="row"><div class="g"><div class="n">${['Plank fence', 'Corrugated steel', 'Concrete', 'Reinforced concrete'][wt]}</div><small>${sh.broken.length ? sh.broken.length + ' section' + (sh.broken.length > 1 ? 's' : '') + ' broken' : 'Standing'}</small></div>${rc ? moneyH(rc) + `<button class="btn sm pri" data-act="repair" ${wallet() < rc ? 'disabled' : ''}>Repair</button>` : ''}</div><div class="stat"><span>Outside</span><b>${heat}</b></div><div class="stat"><span>Stash room</span><b>${stashCap(l)} slots</b></div></div><div><h3>Defenses</h3>${tur}<p class="dim" style="font-size:.85em">Every kill at the shelter pays a bounty. Loud noise near home makes a night attack more likely.</p></div></div></div></div>`;
  },
  plot() {
    const k = UI.arg, P2 = PLOT[k], st = GS.sh.plots[k], l = GS.sh.lvl; let b;
    if (!st) b = `<p>${esc(P2.desc)}</p><div class="row"><div class="g"><div class="n">Build ${esc(P2.name)}</div><small>${l < P2.need ? 'Needs shelter level ' + P2.need : 'An empty plot, ready for it.'}</small></div>${moneyH(P2.cost)}<button class="btn pri" data-act="pbuild" ${l < P2.need || wallet() < P2.cost ? 'disabled' : ''}>Build</button></div>`;
    else { const up = plotUp(k, st.lvl); b = `<p>${esc(P2.desc)}</p>` + (P2.every ? `<div class="stat"><span>Ready to collect</span><b>${st.store} / ${plotCap(k)}</b></div><div class="stat"><span>One more every</span><b>${round(plotEvery(k))} seconds of play</b></div><div class="prog"><i style="width:${st.store >= plotCap(k) ? 100 : (st.t / plotEvery(k) * 100).toFixed(0)}%"></i></div><div class="btns"><button class="btn gold" data-act="pcol" ${st.store ? '' : 'disabled'}>Collect</button></div>` : '<div class="stat"><span>Status</span><b class="good">Running</b></div>') + (st.lvl < PLOT_MAX ? `<div class="row"><div class="g"><div class="n">Upgrade to level ${st.lvl + 1}</div><small>${P2.every ? 'Faster and holds more.' : 'Keeps the lights burning.'}</small></div>${moneyH(up)}<button class="btn sm pri" data-act="pup" ${wallet() < up ? 'disabled' : ''}>Upgrade</button></div>` : '<p class="good">Fully upgraded.</p>') + '<p class="dim" style="font-size:.85em">Plots only work while you are playing.</p>'; }
    return `<div class="win nar">${head(esc(P2.name.toUpperCase()) + (st ? ' · LEVEL ' + st.lvl : ''), moneyH(wallet()))}<div class="body">${b}</div></div>`;
  },
  board() {
    const Q = GS.quests; let a = '', o = '';
    Q.active.forEach((q, i) => { const done = questDone(q), pr = q.type === 'fetch' ? countItem(q.data.item) : q.type === 'sample' ? countItem('sample') : q.type === 'heist' ? countItem('lockbox') : q.prog; a += `<div class="qcard"><div class="n">${esc(q.title)}</div><small>${esc(q.desc)}</small><div class="prog"><i style="width:${clamp(pr / q.goal * 100, 0, 100).toFixed(0)}%"></i></div><div class="pay">${moneyH(q.pay)}${q.bonus ? ' + ' + esc(ITEMS[q.bonus].name) : ''}</div><div class="btns"><button class="btn sm gold" data-act="qturn" data-i="${i}" ${done ? '' : 'disabled'}>Hand in</button><button class="btn sm" data-act="qdrop" data-i="${i}">Abandon</button></div></div>`; });
    Q.offers.forEach((q, i) => { o += `<div class="qcard"><div class="n">${esc(q.title)} <small>· ${'!'.repeat(q.tier)} · ${esc(q.by)}</small></div><small>${esc(q.desc)}</small><div class="pay">${moneyH(q.pay)}${q.bonus ? ' + ' + esc(ITEMS[q.bonus].name) : ''}</div><div class="btns"><button class="btn sm pri" data-act="qacc" data-i="${i}">Take the job</button></div></div>`; });
    return `<div class="win">${head('JOB BOARD', moneyH(GS.bank))}<div class="body"><div class="cols"><div><h3>Your jobs ${Q.active.length} / 3</h3>${a || '<p class="dim">Nothing taken yet.</p>'}</div><div><h3>Pinned today</h3>${o || '<p class="dim">The board is bare. New jobs go up every morning.</p>'}</div></div></div></div>`;
  },
  radio() {
    const s = GS.stats, tips = ['Noise is everything. A gunshot carries across the whole street; a knife does not.', 'Sneaking halves how far the dead can see you, and a blade in the back of an unaware one does double damage.', 'An alarm clock thrown the other way buys you an empty room.', 'Close doors behind you. They can break them, but it takes time and it is loud.', 'Cash you carry is not safe until you walk into the bunker.', 'Green, purple and gold doors hide the best loot. Wren sells the keycards.', 'Screamers call everything nearby. Kill them first, or do not be seen.', 'Across the river the city pays better and bites harder. Past the wall it is worse.', 'A suppressor makes a gun quiet enough to use indoors.', 'The men at Hollow Camp and Fort Kessler never leave their fences. Neither does their loot.'];
    return `<div class="win nar">${head('RADIO')}<div class="body"><p>"${tips[(GS.day + floor(GS.clock / 6)) % tips.length]}"</p><div class="stat"><span>Days survived</span><b>${GS.day}</b></div><div class="stat"><span>Dead put down</span><b>${s.kills}</b></div><div class="stat"><span>Times you died</span><b>${s.deaths}</b></div><div class="stat"><span>Containers searched</span><b>${s.looted}</b></div><div class="stat"><span>Jobs done</span><b>${s.quests}</b></div><div class="stat"><span>Farthest from home</span><b>${s.far} paces</b></div><div class="stat"><span>Money made</span><b>${money(s.cash)}</b></div><div class="btns"><button class="btn" data-act="show" data-p="help">How to play</button></div></div></div>`;
  },
  sleep() { const night = canSleep(); return `<div class="win nar">${head('BED')}<div class="body"><p>${night ? 'Sleep until morning? You wake rested and healed, but hungry and thirsty. The game is saved.' : 'You are not tired yet. Come back after dark, from 19:00 on. It is ' + clockStr() + ' now.'}</p><p class="dim">The dead do not always let you sleep through the night.</p><div class="btns"><button class="btn pri" data-act="sleep" ${night ? '' : 'disabled'}>Sleep</button><button class="btn" data-act="close">Not yet</button></div></div></div>`; },
  map() {
    const leg = MAPLEG.map(([k, n]) => `<span><i style="background:rgb(${MAPCOL[k].join(',')})"></i>${n}</span>`).join('');
    return `<div class="win mapwin">${head('MAP')}<div class="body"><div id="mapwrap"><canvas id="mapc"></canvas><div class="mapbtns"><button class="sb" data-act="mapz" data-f="1.5">+</button><button class="sb" data-act="mapz" data-f="0.667">−</button><button class="sb" data-act="mapgo" data-w="me">YOU</button><button class="sb" data-act="mapgo" data-w="home">HOME</button><button class="sb" data-act="mapgo" data-w="all">ALL</button></div></div><div class="mapleg">${leg}</div><p class="dim" style="font-size:.85em;margin:6px 0 0"><b id="mapinfo"></b> Drag to move, pinch or use + and − to zoom. The rings mark where it gets more dangerous.</p></div></div>`;
  },
  pause() { return `<div class="win nar">${head('PAUSED')}<div class="body"><div class="btns" style="flex-direction:column"><button class="btn pri" data-act="resume">Back to it</button><button class="btn" data-act="show" data-p="path">Your path</button><button class="btn" data-act="show" data-p="settings">Settings</button><button class="btn" data-act="show" data-p="help">How to play</button><button class="btn" data-act="quit">Save and quit to title</button></div><p class="dim" style="font-size:.85em">The game saves when you enter the bunker, when you sleep, and every minute.</p></div></div>`; },
  help() {
    const t = IN.touch;
    return `<div class="win nar">${head('HOW TO PLAY')}<div class="body"><p><b>Leave the shelter, loot, come back alive.</b> Whatever you carry is lost if you die. Whatever reaches the bunker is safe.</p><p><b>They hunt by sound.</b> Running, gunfire, breaking glass and car alarms all pull the dead toward you. Watch the NOISE bar. Sneak, use blades, fit suppressors, throw an alarm clock the other way.</p>` +
      (t ? `<p><b>Left thumb</b> moves. <b>Right thumb</b> aims without shooting: drag anywhere on the right side, or drag the <b>FIRE</b> button itself. Nothing shoots until you <b>tap</b>. A tap fires one shot, or a short burst with an automatic gun.</p><p><b>RELOAD</b> reloads, <b>SWAP</b> changes weapon, <b>RUN</b> and <b>SNEAK</b> toggle. The prompt above your thumbs searches, opens and trades. <b>BAG</b>, <b>MAP</b> and pause sit under the minimap.</p>` : `<p>${['<kbd>WASD</kbd> move', '<kbd>Mouse</kbd> aim', '<kbd>Click</kbd> attack', '<kbd>Shift</kbd> run', '<kbd>C</kbd> sneak', '<kbd>E</kbd> search, open, talk', '<kbd>R</kbd> reload', '<kbd>1</kbd>-<kbd>6</kbd> or wheel: weapons', '<kbd>G</kbd> or right click: throw', '<kbd>T</kbd> next throwable', '<kbd>F</kbd> flashlight', '<kbd>Q</kbd> heal', '<kbd>Z</kbd> eat', '<kbd>X</kbd> drink', '<kbd>B</kbd> equip best', '<kbd>Tab</kbd> backpack', '<kbd>M</kbd> map', '<kbd>Esc</kbd> pause'].join(' · ')}</p>`) +
      `<p><b>Keys and drills.</b> Green, purple and gold doors need a keycard of that colour. Safes need a drill, and drilling is loud.</p><p><b>The shelter.</b> Spend money at the workbench to raise its level: plots that make food, water and money while you play, turrets, stronger walls, better trader stock. Some nights the dead come to you.</p><p><b>Vehicles.</b> Buy them at the shelter GARAGE. ${t ? 'Push the left stick the way you want to go and pull it back to reverse. Tap the prompt to get in and out.' : '<kbd>WASD</kbd> steers and drives, <kbd>E</kbd> gets in and out.'} No fuel, no shooting from the seat. Cars run the dead over but take damage doing it. A bicycle is silent, and one hit knocks you off.</p><p><b>Money.</b> 10 cash = 1 silver, 10 silver = 1 gold. You find all three.</p></div></div>`;
  },
  settings() {
    const rng = (k, lab, a, b, st, sub) => `<div class="set"><label>${lab}${sub ? '<small>' + sub + '</small>' : ''}</label><input type="range" min="${a}" max="${b}" step="${st}" value="${CFG[k]}" data-cfg="${k}"></div>`;
    const tog = (k, lab, sub) => `<div class="set"><label>${lab}${sub ? '<small>' + sub + '</small>' : ''}</label><button class="tog ${CFG[k] ? 'on' : ''}" data-act="tog" data-k="${k}" aria-label="${lab}"></button></div>`;
    const sel = (k, lab, opts, sub) => `<div class="set"><label>${lab}${sub ? '<small>' + sub + '</small>' : ''}</label><select data-cfg="${k}">${opts.map(([v, n]) => `<option value="${v}" ${CFG[k] == v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`;
    const basic = rng('master', 'Master volume', 0, 1, .05) + rng('music', 'Music', 0, 1, .05) + rng('sfx', 'Sound effects', 0, 1, .05) + sel('quality', 'Graphics quality', [[0, 'Low (fastest)'], [1, 'Medium'], [2, 'High']], 'Low draws fewer effects, fewer bodies and fewer zombies at once.') + rng('zoom', 'Camera zoom', .7, 1.5, .05, 'Lower shows more of the world.') + rng('shake', 'Screen shake', 0, 1.5, .1) + tog('blood', 'Blood') + tog('hints', 'Hints for new players') + tog('fps', 'Show frame rate');
    const adv = sel('fpsCap', 'Frame rate limit', [[0, 'No limit'], [60, '60'], [30, '30 (saves battery)']]) + rng('resScale', 'Sharpness', .5, 1, .05, 'Lower runs faster on slow phones.') + tog('lighting', 'Night lighting', 'Off keeps nights bright and is much faster.') + tog('particles', 'Sparks, shells and splatter') + tog('minimap', 'Minimap') + tog('noiseRings', 'Show noise rings') + tog('dmgNums', 'Show damage numbers') +
      '<h3 style="margin-top:12px">Phone controls</h3>' + rng('ctlSize', 'Button size', .7, 1.4, .05) + rng('ctlAlpha', 'Button opacity', .25, 1, .05) + tog('lefty', 'Swap sides', 'Move on the right, aim on the left.') + tog('fixedSticks', 'Sticks stay in place', 'Off: a stick appears wherever your thumb lands.') + tog('edgeFire', 'Push the aim stick to its edge to fire') + tog('aimAssist', 'Aim assist') + tog('vibrate', 'Vibration') +
      `<div class="btns" style="margin-top:12px"><button class="btn" data-act="cfgreset">Reset settings</button><button class="btn ${UI.confirm === 'wipe' ? 'pri' : ''}" data-act="wipe">${UI.confirm === 'wipe' ? 'Tap again to erase your save' : 'Erase saved game'}</button></div>`;
    return `<div class="win nar">${head('SETTINGS')}<div class="body"><div class="tabs"><button data-act="tab" data-i="0" class="${UI.tab === 0 ? 'on' : ''}">BASIC</button><button data-act="tab" data-i="1" class="${UI.tab === 1 ? 'on' : ''}">ADVANCED</button></div>${UI.tab === 0 ? basic : adv}</div></div>`;
  },
  death() { const d = UI.arg; return `<div class="win nar"><header><h2 style="color:#e0705c">YOU DIED</h2></header><div class="body"><p><b>${esc(d.cause)}.</b> Day ${d.day}.</p><div class="stat"><span>Lost with your body</span><b>${d.n} thing${d.n === 1 ? '' : 's'}, worth ${money(d.val)}</b></div><div class="stat"><span>Dead put down so far</span><b>${d.kills}</b></div><p class="dim" style="margin-top:8px">Your stash, your banked money and the shelter are untouched.</p><div class="btns"><button class="btn pri" data-act="respawn">Wake up in the bunker</button></div></div></div>`; }
};
UI.render = function () {
  if (!UI.panel) return; const P = UI.$.panel, sc = $('.body', P), top = sc ? sc.scrollTop : 0; UI.tips = []; UI.tipHide(); P.innerHTML = PANELS[UI.panel]();
  const nb = $('.body', P); if (nb) nb.scrollTop = top;
  if (UI.panel === 'map') { UI.mapBind(); UI.mapDraw(); }
};
UI.death = function (d) { setTimeout(() => { UI.show('death', d); }, 1400); };
UI.title = function () {
  cloudAdopt();
  UI.playing = false; UI.$.hud.classList.add('hide'); const t = UI.$.title; t.classList.remove('hide'); const has = hasSave();
  t.innerHTML = `<h1>THEY'RE<br>HERE</h1><div class="sub">Loot quietly. Get home.</div>${has ? '<button class="btn pri" data-act="continue">Continue</button>' : ''}<button class="btn ${has ? '' : 'pri'}" data-act="new">${UI.confirm === 'new' ? 'Erase the old game and start over?' : 'New game'}</button><button class="btn" data-act="show" data-p="settings" data-arg="">Settings</button><button class="btn" data-act="show" data-p="path">What do I do? Your path</button><button class="btn" data-act="show" data-p="help">How to play</button><div class="foot">An original game. Everything you see and hear is made in code.</div>`;
  stickDraw();
};
// ---- first-run hints
const HINTS = [
  [3, () => IN.touch ? 'Left thumb moves. Right thumb aims. Tap the right side, or press FIRE, to attack.' : 'WASD to move, mouse to aim, click to attack. E opens and searches.'],
  [12, () => 'This bunker is safe. The stash keeps your things; the bed is for the night.'],
  [26, () => 'Outside, noise draws the dead. ' + (IN.touch ? 'SNEAK' : 'C to sneak') + ' and use your knife when you can.'],
  [48, () => 'Search houses for food, water and things to sell. The traders by the bunker buy it all.'],
  [80, () => 'Whatever you carry is lost if you die. Walk into the bunker to bank your money.']
];
UI.hints = function () { if (!CFG.hints || !GS || GS.flags.hint >= HINTS.length) return; const i = GS.flags.hint || 0, h = HINTS[i]; if (GS.t >= h[0]) { GS.flags.hint = i + 1; UI.toast(h[1](), 'info'); } };
