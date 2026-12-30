// item names on every cell, details on hover (mouse) or press and hold (touch)
const R = {}; D.startGame(true); await wait(2500); const GS = D.GS;
D.give(D.mkW('ar', 3, true)); D.give(D.mkI('medkit', 2)); D.give(D.mkI('key2', 1)); D.give(D.mkI('goldbar', 1)); D.give(D.mkW('sledge', 1)); GS.eq.armor = 2;
D.UI.show('inv'); await wait(150);
const cells = [...document.querySelectorAll('#panel .cell:not(.empty)')]; R.cells = cells.length; R.named = cells.every(c => c.querySelector('.nm') && c.querySelector('.nm').textContent.length > 2);
R.clipped = cells.filter(c => { const n = c.querySelector('.nm'); return n.scrollWidth > n.clientWidth + 1; }).length; R.fontPx = getComputedStyle(cells[0].querySelector('.nm')).fontSize;
const tip = document.getElementById('tip'), c0 = cells.find(c => /Assault/.test(c.textContent)), r = c0.getBoundingClientRect();
if (window.TOUCHMODE) {
  const mk = (x, y) => new Touch({ identifier: 9, target: c0, clientX: x, clientY: y });
  const t = mk(r.left + r.width / 2, r.top + r.height / 2); c0.dispatchEvent(new TouchEvent('touchstart', { touches: [t], changedTouches: [t], bubbles: true, cancelable: true })); await wait(150); R.notYet = tip.classList.contains('hide'); await wait(350); R.holdShows = !tip.classList.contains('hide'); R.tipText = tip.textContent.slice(0, 90);
  const tr = tip.getBoundingClientRect(); R.tipOnScreen = tr.left >= 0 && tr.top >= 0 && tr.right <= innerWidth && tr.bottom <= innerHeight;
  const sel0 = D.UI.sel; c0.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t], bubbles: true })); c0.click(); await wait(80); R.holdDidNotSelect = D.UI.sel === sel0; R.hiddenAfter = tip.classList.contains('hide'); await wait(450);
  await tapXY(r.left + r.width / 2, r.top + r.height / 2); await wait(200); R.tapSelects = !!D.UI.sel; R.tapNoTip = tip.classList.contains('hide');
  D.UI.close(); const q = document.getElementById('q_heal'), qr = q.getBoundingClientRect(), n0 = GS.inv.length; const t2 = new Touch({ identifier: 4, target: q, clientX: qr.left + 10, clientY: qr.top + 10 }); q.dispatchEvent(new TouchEvent('touchstart', { touches: [t2], changedTouches: [t2], bubbles: true })); await wait(500); R.hudHold = !tip.classList.contains('hide') && tip.textContent.slice(0, 30); q.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t2], bubbles: true }));
} else {
  await mouse('move', r.left + r.width / 2, r.top + r.height / 2); await wait(150); R.hoverShows = !tip.classList.contains('hide'); R.tipText = tip.textContent.slice(0, 120); const tr = tip.getBoundingClientRect(); R.tipOnScreen = tr.left >= 0 && tr.top >= 0 && tr.right <= innerWidth && tr.bottom <= innerHeight;
  await shot('tip_pc'); await mouse('move', 5, 5); await wait(120); R.hidesOnLeave = tip.classList.contains('hide');
  D.UI.close(); const s = document.querySelector('#slots button[data-c="pistol"]').getBoundingClientRect(); await mouse('move', s.left + 5, s.top + 5); await wait(150); R.slotTip = !tip.classList.contains('hide') && tip.textContent.slice(0, 20);
  const q = document.getElementById('q_heal').getBoundingClientRect(); await mouse('move', q.left + 9, q.top + 9); await wait(150); R.quickTip = !tip.classList.contains('hide') && tip.textContent.slice(0, 20);
}
D.UI.show('stash'); await wait(200); await shot('tip_stash' + (window.TOUCHMODE ? '_t' : ''));
return R;
