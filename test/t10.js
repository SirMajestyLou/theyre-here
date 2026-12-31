D.startGame(true); await wait(1200); const out = {};
// one finger holds the move stick, a second taps SNEAK and THROW
const mk = (el, id, x, y) => new Touch({ identifier: id, target: el, clientX: x, clientY: y });
const fire = (el, type, t) => el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, changedTouches: [t], touches: type === 'touchend' ? [] : [t], targetTouches: [t] }));
const c = document.getElementById('c'); const t1 = mk(c, 1, 120, 300); fire(c, 'touchstart', t1); fire(c, 'touchmove', mk(c, 1, 120, 350));
sim(.3); out.moving = PL.moving;
const sn = document.getElementById('tSnk'), r = sn.getBoundingClientRect(); const t2 = mk(sn, 2, r.left + 10, r.top + 10); fire(sn, 'touchstart', t2); fire(sn, 'touchend', t2); sim(.2); out.sneakWhileMoving = PL.sneak && PL.moving;
const th = document.getElementById('tThr'), n0 = D.GS.stash.length, d0 = JSON.stringify(D.GS.inv); D.give(D.mkI('decoy', 2)); const c0 = D.GS.inv.find(i => i.id === 'decoy').n; const t3 = mk(th, 3, 5, 5); fire(th, 'touchstart', t3); fire(th, 'touchend', t3); sim(.3); const it = D.GS.inv.find(i => i.id === 'decoy'); out.threwWhileMoving = [c0, it ? it.n : 0, PL.moving];
fire(c, 'touchend', t1); sim(.2);
// doors: walk at a house door, it opens; walk through, it closes behind
const b = W.buildings.find(q => q && q.type === 'house' && q.front && q.front.ext && !q.front.lock && W.wal[q.front.y * 1728 + q.front.x] === 4 && Math.hypot(q.x - 864, q.y - 864) > 80); const f = b.front; out.door = [f.x, f.y, f.ox, f.oy, W.wal[f.y * 1728 + f.x]];
PL.god = true; D.ZS.length = 0; tp(f.ox, f.oy); PL.x = f.ox * 16 + 8 + (f.ox - f.x) * 14; PL.y = f.oy * 16 + 8 + (f.oy - f.y) * 14; D.IN.touch = false;
const dirk = f.oy > f.y ? { w: 1 } : f.oy < f.y ? { s: 1 } : f.ox > f.x ? { a: 1 } : { d: 1 };
keys(dirk); let opened = -1, closed = -1; for (let i = 0; i < 240; i++) { D.ZS.length = 0; D.update(1 / 60); const k = W.wal[f.y * 1728 + f.x]; if (opened < 0 && k === 5) opened = i; if (opened >= 0 && closed < 0 && k === 4) closed = i; } keys();
out.auto = { opened, closed, inside: W.bld[Math.floor(PL.y / 16) * 1728 + Math.floor(PL.x / 16)] === b.id };
return out;
