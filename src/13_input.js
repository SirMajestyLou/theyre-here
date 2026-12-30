// ===================================================================== input: keyboard and mouse, or two thumb sticks
const $c = document.getElementById('c'), ctx = $c.getContext('2d', { alpha: false }), $ui = document.getElementById('ui');
const IN = {
  mx: 0, my: 0, ang: 0, aimDist: 90, fire: false, sprint: false, tap: {}, keys: {}, touch: IS_TOUCH, mouseX: 0, mouseY: 0, lastAim: -9,
  L: { id: -1, ox: 0, oy: 0, x: 0, y: 0, on: false }, Rs: { id: -1, ox: 0, oy: 0, x: 0, y: 0, on: false, t0: 0, moved: 0, mag: 0 }, fireBtn: false, edge: false, burstT: 0
};
const KEYMAP = { e: 'interact', r: 'reload', f: 'flash', q: 'heal', z: 'eat', x: 'drink', g: 'throw', t: 'cycleThrow', c: 'sneak', control: 'sneak', tab: 'inv', i: 'inv', m: 'map', escape: 'esc', p: 'esc', b: 'best', ' ': 'interact', enter: 'interact' };
function onKey(e, down) {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key.toLowerCase();
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
  if (k === 'tab' || k === ' ' || k.startsWith('arrow')) e.preventDefault();
  if (down && !e.repeat) { AU.init(); const a = KEYMAP[k]; if (a) IN.tap[a] = true; if (k >= '1' && k <= '6') IN.tap['w' + k] = true; if (k === '7') IN.tap.throw = true; IN.touch = false; document.body.classList.remove('touch'); }
  IN.keys[k] = down;
}
addEventListener('keydown', e => onKey(e, true)); addEventListener('keyup', e => onKey(e, false));
addEventListener('blur', () => { IN.keys = {}; IN.fire = false; IN.mouseFire = false; });
$c.addEventListener('mousemove', e => { IN.mouseX = e.clientX; IN.mouseY = e.clientY; IN.mouseSeen = true; });
$c.addEventListener('mousedown', e => { AU.init(); IN.mouseX = e.clientX; IN.mouseY = e.clientY; IN.mouseSeen = true; if (e.button === 0) { IN.mouseFire = true; IN.tap.fire = true; } else if (e.button === 2) IN.tap.throw = true; e.preventDefault(); });
addEventListener('mouseup', e => { if (e.button === 0) IN.mouseFire = false; });
$c.addEventListener('contextmenu', e => e.preventDefault());
$c.addEventListener('wheel', e => { IN.tap[e.deltaY > 0 ? 'next' : 'prev'] = true; e.preventDefault(); }, { passive: false });
// a tap shoots once; an automatic gun lets off a short burst so it is still worth carrying on a phone
function fireTap() { IN.tap.fire = true; const w = GS && GS.eq[GS.cur], d = w && WEAP[w.id]; if (d && d.auto) IN.burstT = performance.now() + min(420, 3200 / d.rate); }
// ---- touch sticks: the left half of the screen moves, the right half aims. A quick tap on the aim side fires once.
const stickR = () => 46 * CFG.ctlSize;
function stickBase(side) { const w = innerWidth, h = innerHeight, r = stickR(), port = h > w, left = (side === 'L') !== !!CFG.lefty; return { x: left ? r + 34 + (port ? 0 : 20) : w - r - 34 - (port ? 0 : 20), y: h - r - (port ? 96 : 40) }; }
function touchStart(e) {
  AU.init(); IN.touch = true; document.body.classList.add('touch'); e.preventDefault();
  for (const t of e.changedTouches) {
    const leftSide = (t.clientX < innerWidth / 2) !== !!CFG.lefty, s = leftSide ? IN.L : IN.Rs; if (s.id !== -1) continue;
    s.id = t.identifier; s.on = true; const b = CFG.fixedSticks ? stickBase(leftSide ? 'L' : 'R') : { x: t.clientX, y: t.clientY }; s.ox = b.x; s.oy = b.y; s.x = t.clientX; s.y = t.clientY; s.t0 = performance.now(); s.moved = 0; s.sx = t.clientX; s.sy = t.clientY;
  }
  stickDraw();
}
function touchMove(e) {
  e.preventDefault();
  for (const t of e.changedTouches) for (const s of [IN.L, IN.Rs]) if (s.id === t.identifier) {
    s.x = t.clientX; s.y = t.clientY; s.moved = max(s.moved, hypot(t.clientX - s.sx, t.clientY - s.sy));
    const r = stickR(), dx = s.x - s.ox, dy = s.y - s.oy, d = hypot(dx, dy); if (d > r * 1.35 && !CFG.fixedSticks) { s.ox = s.x - dx / d * r * 1.35; s.oy = s.y - dy / d * r * 1.35; }   // the base trails a far thumb
  }
  stickDraw();
}
function touchEnd(e) {
  for (const t of e.changedTouches) for (const s of [IN.L, IN.Rs]) if (s.id === t.identifier) {
    if (s === IN.Rs && e.type === 'touchend' && s.moved < 12 && performance.now() - s.t0 < 300) fireTap();
    s.id = -1; s.on = false;
  }
  stickDraw();
}
$c.addEventListener('touchstart', touchStart, { passive: false }); $c.addEventListener('touchmove', touchMove, { passive: false }); $c.addEventListener('touchend', touchEnd); $c.addEventListener('touchcancel', touchEnd);
let $sticks = null;
function stickDraw() {
  if (!$sticks) { $sticks = [0, 1].map(() => { const b = document.createElement('div'); b.className = 'stick'; const k = document.createElement('div'); k.className = 'knob'; b.appendChild(k); document.body.appendChild(b); return b; }); }
  [IN.L, IN.Rs].forEach((s, i) => {
    const el = $sticks[i], r = stickR(), show = IN.touch && UI.playing && (s.on || CFG.fixedSticks); el.style.display = show ? 'block' : 'none'; if (!show) return;
    const b = s.on ? { x: s.ox, y: s.oy } : stickBase(i ? 'R' : 'L'); el.style.width = el.style.height = r * 2 + 'px'; el.style.left = b.x - r + 'px'; el.style.top = b.y - r + 'px'; el.style.opacity = CFG.ctlAlpha * (s.on ? 1 : .55);
    let dx = s.on ? s.x - s.ox : 0, dy = s.on ? s.y - s.oy : 0; const d = hypot(dx, dy); if (d > r) { dx *= r / d; dy *= r / d; }
    el.firstChild.style.transform = `translate(${dx}px,${dy}px)`;
  });
}
function vib(ms) { if (CFG.vibrate && IN.touch && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) { } } }
// read all devices into one state. Called once per frame.
function pollInput(dt) {
  const k = IN.keys; let mx = 0, my = 0;
  if (IN.touch) {
    const r = stickR(), L = IN.L, A = IN.Rs;
    if (L.on) { const dx = L.x - L.ox, dy = L.y - L.oy, d = hypot(dx, dy); if (d > r * .16) { const m = min(1, d / r); mx = dx / d * m; my = dy / d * m; } }
    IN.edge = false;
    if (A.on) { const dx = A.x - A.ox, dy = A.y - A.oy, d = hypot(dx, dy); A.mag = min(1, d / r); if (d > r * .22) { IN.ang = atan2(dy, dx); IN.aimDist = 50 + A.mag * 100; IN.lastAim = performance.now(); if (CFG.edgeFire && A.mag > .9) IN.edge = true; } }
    else if ((mx || my) && performance.now() - IN.lastAim > 1300 && !IN.fireBtn) IN.ang = atan2(my, mx);
    IN.fire = IN.edge || performance.now() < IN.burstT; IN.sprint = IN.sprintBtn && hypot(mx, my) > .5;
  } else {
    mx = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0); my = (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0);
    const l = hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
    IN.sprint = !!k.shift; IN.fire = !!IN.mouseFire;
    if (IN.mouseSeen) { const sx = $c.width / innerWidth, wx = RN.camX + IN.mouseX * sx / RN.ps, wy = RN.camY + IN.mouseY * sx / RN.ps, dx = wx - PL.x, dy = wy - (PL.y - 9); IN.ang = atan2(dy, dx); IN.aimDist = hypot(dx, dy); }
  }
  IN.mx = mx; IN.my = my;
}
