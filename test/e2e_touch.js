// real taps on a phone-sized touch screen (run with TOUCH=1 Q='?dev', landscape and portrait)
const R = { size: [innerWidth, innerHeight] }, ok = (n, v) => { R[n] = v; };
const tapEl = async sel => { const el = document.querySelector(sel); if (!el) return 0; if (el.closest('#panel')) { el.scrollIntoView({ block: 'center' }); await wait(60); } const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return 0; const x = r.left + r.width / 2, y = r.top + r.height / 2; const top = document.elementFromPoint(x, y); if (!top || !(top === el || el.contains(top) || top.contains(el))) return 'covered:' + (top && (top.id || top.className)); await tapXY(x, y); await wait(160); return 1; };
ok('new', await tapEl('#title [data-act="new"]')); await wait(2600); ok('playing', D.UI.playing); const GS = D.GS; ok('pathShown', D.UI.panel === 'path'); ok('pathFits', (() => { const r = document.querySelector('#panel .win').getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; })()); await shot('tp_path_' + innerWidth); ok('pathGotIt', await tapEl('#panel [data-act="resume"]')); ok('pathClosed', !D.UI.panel);
// every visible control is on screen, big enough, and overlaps no other
const ctl = [...document.querySelectorAll('#hud button, #hud #wcard, #hud #mm')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).display !== 'none' && !e.classList.contains('hide') && !e.closest('.hide'); });
const off = [], small = [], over = []; const rs = ctl.map(e => [e.id || e.dataset.act || e.className, e.getBoundingClientRect()]);
for (const [n, r] of rs) { if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) off.push(n); if (Math.min(r.width, r.height) < 26) small.push(n + ':' + Math.round(r.width) + 'x' + Math.round(r.height)); }
for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) { const a = rs[i][1], b = rs[j][1]; const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ox > 3 && oy > 3) over.push(rs[i][0] + '/' + rs[j][0]); }
R.controls = rs.length; R.offscreen = off; R.small = small; R.overlap = over;
// share of the screen the controls cover
R.coverPct = Math.round(rs.reduce((a, [, r]) => a + r.width * r.height, 0) / (innerWidth * innerHeight) * 100);
ok('bag', await tapEl('#hud [data-act="inv"]')); ok('bagOpen', D.UI.panel === 'inv'); ok('x', await tapEl('#panel .x')); ok('closed', D.UI.panel === null);
ok('map', await tapEl('#hud .tbtns [data-act="map"]')); ok('mapOpen', D.UI.panel === 'map'); await tapEl('#panel .x');
ok('pauseTap', await tapEl('#hud [data-act="esc"]')); ok('paused', D.UI.panel === 'pause'); ok('resume', await tapEl('#panel [data-act="resume"]')); ok('resumed', D.UI.panel === null);
const m0 = GS.eq.pistol.mag; ok('fireTap', await tapEl('#tFire')); await wait(200); ok('fired', GS.eq.pistol.mag < m0); ok('rld', await tapEl('#tRel')); await wait(1700); ok('reloaded', GS.eq.pistol.mag === 12);
ok('swap', await tapEl('#tSwp')); ok('swapped', GS.cur === 'melee'); await tapEl('#tSwp'); await wait(300);
ok('run', await tapEl('#tRun')); ok('runOn', IN.sprintBtn === true); await tapEl('#tRun'); ok('runOff', IN.sprintBtn === false);
ok('snk', await tapEl('#tSnk')); ok('sneakOn', PL.sneak === true); await tapEl('#tSnk');
D.give(D.mkI('decoy', 1)); await wait(100); const n0 = GS.inv.reduce((a, i) => a + (i.n || 1), 0); ok('thr', await tapEl('#tThr')); await wait(200); ok('thrown', GS.inv.reduce((a, i) => a + (i.n || 1), 0) === n0 - 1);
GS.p.hp = 40; ok('healTap', await tapEl('#q_heal')); ok('healed', GS.p.hp > 40);
GS.p.hun = 30; ok('eatTap', await tapEl('#q_eat')); ok('ate', GS.p.hun > 30);
ok('light', await tapEl('#q_flash')); ok('lightOn', PL.flash === true); await tapEl('#q_flash');
// the prompt button
const bed = W.objs.find(o => o.d.use === 'stash'); let spot = null; for (const [i, j] of [[0, bed.d.h], [0, -1], [-1, 0], [bed.d.w, 0]]) if (!(W.col[(bed.ty + j) * 1728 + bed.tx + i] & 1)) { spot = [bed.tx + i, bed.ty + j]; break; } tp(spot[0], spot[1]); await wait(350);
ok('prompt', await tapEl('#prompt')); ok('stashOpen', D.UI.panel === 'stash'); ok('storeTap', await tapEl('#panel [data-act="st_all"]')); ok('stored', GS.stash.length > 1);
// panel fits the screen and scrolls
const win = document.querySelector('#panel .win').getBoundingClientRect(); ok('panelFits', win.left >= -1 && win.right <= innerWidth + 1 && win.top >= -1 && win.bottom <= innerHeight + 1); await tapEl('#panel .x');
// settings from pause
await tapEl('#hud [data-act="esc"]'); ok('settingsTap', await tapEl('#panel [data-act="show"][data-p="settings"]')); ok('settingsOpen', D.UI.panel === 'settings'); ok('advTab', await tapEl('#panel [data-act="tab"][data-i="1"]')); const l0 = D.CFG.lefty; const tg = document.querySelector('#panel [data-k="lefty"]'); tg.scrollIntoView({ block: 'center' }); await wait(100); ok('leftyTap', await tapEl('#panel [data-k="lefty"]')); ok('leftyChanged', D.CFG.lefty !== l0); D.UI.setCfg('lefty', 0); D.UI.close();
// sticks with real touches are covered in t6; here: tap on aim side fires once
const m1 = GS.eq.pistol.mag; await tapXY(innerWidth * .7, innerHeight * .42); await wait(250); ok('tapAimSideFires', m1 - GS.eq.pistol.mag === 1);
// driving on a phone: buy at the garage, tap the prompt to get in, steer with the left stick, tap to get out
{ const S = D.W.shelter, go = S.garage; GS.bank = 5000; D.ZS.length = 0; PL.x = go.x + 24; PL.y = go.y + 10; await wait(350); ok('garagePrompt', /Garage/.test(document.getElementById('prompt').textContent)); ok('garageTap', await tapEl('#prompt')); ok('garageOpen', D.UI.panel === 'garage');
  ok('garageFits', (() => { const r = document.querySelector('#panel .win').getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; })());
  ok('buyTap', await tapEl('#panel [data-act="vbuy"][data-i="sedan"]')); const v = GS.veh.find(q => q.id === 'sedan'); ok('bought', !!v); await shot('tp_garage_' + innerWidth); await tapEl('#panel [data-act="close"]');
  PL.x = v.x - 16; PL.y = v.y; await wait(350); ok('drivePrompt', /Drive/.test(document.getElementById('prompt').textContent)); ok('driveTap', await tapEl('#prompt')); ok('inCar', PL.veh === v);
  await wait(200); ok('fireHidden', getComputedStyle(document.getElementById('tFire')).display === 'none'); ok('getOutShown', /Get out/.test(document.getElementById('prompt').textContent));
  const c = document.getElementById('game') || document.querySelector('canvas'), mk = (x, y) => new Touch({ identifier: 9, target: c, clientX: x, clientY: y }), ev = (type, t, on) => c.dispatchEvent(new TouchEvent(type, { touches: on ? [t] : [], changedTouches: [t], cancelable: true, bubbles: true }));
  const y0 = v.y; let a = mk(90, innerHeight - 110); ev('touchstart', a, 1); a = mk(90, innerHeight - 50); ev('touchmove', a, 1); await wait(900); ev('touchend', a, 0); ok('stickDrives', v.y - y0 > 25); await shot('tp_drive_' + innerWidth); await wait(900);
  ok('outTap', await tapEl('#prompt')); ok('gotOut', !PL.veh); await wait(200); ok('fireBack', getComputedStyle(document.getElementById('tFire')).display !== 'none'); }
R.failed = Object.keys(R).filter(k => R[k] === false || R[k] === 0 || (typeof R[k] === 'string' && R[k].startsWith('covered')));
return R;
