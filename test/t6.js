const R = {};
await shot('t6_title');
// containers nobody can reach
let bad = 0, tot = 0; const kinds = {};
for (const o of W.objs) { if (!o.d.cont && !o.d.use) continue; tot++; let ok = false; for (let j = -1; j <= o.d.h && !ok; j++) for (let i = -1; i <= o.d.w && !ok; i++) { if ((i < 0 || i >= o.d.w) === (j < 0 || j >= o.d.h)) continue; const tx = o.tx + i, ty = o.ty + j; if (tx >= 0 && ty >= 0 && !(W.col[ty * 1728 + tx] & 1)) ok = true; } if (!ok) { bad++; kinds[o.d.name] = (kinds[o.d.name] || 0) + 1; } }
R.containers = { tot, bad, kinds };
// every sound
D.AU.init(); await wait(200); R.audio = D.AU.ok && D.AU.ctx.state; let n = 0; for (const k of ['pistol','smg','rifle','heavy','shotgun','sniper','sil','dry','reload','reloadEnd','swing','hit','hitHard','clang','splat','zgroan','zalert','zrun','zbrute','zcrawl','zbite','zdie','scream','step','stepHard','stepGrass','stepGravel','stepWater','door','doorShut','locked','bash','doorBreak','glass','pickup','cash','search','ui','uiBack','deny','hurt','eat','drink','heal','alarm','beep','explode','fire','drill','key','levelup','quest','radio','turret','thump','bell','die','heart','throw','build']) { D.AU.last = {}; D.AU.play(k); n++; await wait(30); }
R.sfx = n; await wait(1500); D.AU.tension = .8; await wait(1500); R.live = D.AU.live;
// touch: real touch events on the canvas
D.startGame(true); await wait(2400); const c = document.getElementById('c');
const mk = (id, x, y) => new Touch({ identifier: id, target: c, clientX: x, clientY: y });
const ev = (type, touches, changed) => c.dispatchEvent(new TouchEvent(type, { touches, changedTouches: changed, cancelable: true, bubbles: true }));
const y0 = PL.y; let a = mk(1, 100, innerHeight - 100); ev('touchstart', [a], [a]); let a2 = mk(1, 100, innerHeight - 40); ev('touchmove', [a2], [a2]); sim(1.5); R.touchMove = { dy: PL.y - y0, touch: IN.touch, sticks: [...document.querySelectorAll('.stick')].map(s => s.style.display) };
await shot('t6_touch');
let b = mk(2, innerWidth - 150, innerHeight - 150); ev('touchstart', [a2, b], [b]); let b2 = mk(2, innerWidth - 150, innerHeight - 200); ev('touchmove', [a2, b2], [b2]); sim(.2); R.aim = IN.ang; ev('touchend', [a2], [b2]); ev('touchend', [], [a2]);
const mag0 = D.GS.eq.pistol.mag; let t = mk(3, innerWidth - 200, 200); ev('touchstart', [t], [t]); ev('touchend', [], [t]); sim(.3); R.tapFire = mag0 - D.GS.eq.pistol.mag;
const fb = document.getElementById('tFire'); const f = new Touch({ identifier: 5, target: fb, clientX: innerWidth - 50, clientY: innerHeight - 60 }); fb.dispatchEvent(new TouchEvent('touchstart', { touches: [f], changedTouches: [f], cancelable: true, bubbles: true })); sim(1); fb.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [f], cancelable: true, bubbles: true })); R.holdFire = mag0 - D.GS.eq.pistol.mag; sim(.3); R.fireOff = IN.fire;
return R;
