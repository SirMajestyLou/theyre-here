// ===================================================================== jobs from the board: random, odd, and never the same twice
const POIN = { shelter: 'the Shelter', trailers: 'Pinewood Trailers', camp: 'Hollow Camp', depot: 'the Freight Depot', works: 'the Water Works', base: 'Fort Kessler', lab: 'Meridian Labs', fema: 'the Quarantine Camp', gas: 'the Gas Station', church: 'St. Brendan Church', hospital: 'Harlow General', crash: 'the Crash Site', yard: 'the Rail Yard', gang: 'Ironside Yard' };
const poiList = zmax => Object.keys(W.pois).filter(k => k !== 'shelter' && POIN[k] && zoneAt(W.pois[k].x, W.pois[k].y) <= zmax);
const ZNAME = { walker: 'walkers', runner: 'runners', crawler: 'crawlers', brute: 'brutes', screamer: 'screamers', armored: 'armored dead' };
const GIVER = ['Mags', 'Doc Imani', 'Ortega', 'Wren', 'A voice on the radio', 'A note pinned to the board', 'Old Tobias', 'The night watch'];
// each maker returns { type, title, desc, goal, data, mark } for a danger tier 1..3
const QMAKE = {
  cull: t => { const n = irand(8, 12) * t; return { title: 'Thin the herd', desc: 'Put down ' + n + ' of the dead. Anywhere, any way.', goal: n, pay: 90 * t + n * 6 }; },
  hunt: t => { const k = pick(t === 1 ? ['runner', 'crawler'] : t === 2 ? ['runner', 'screamer', 'armored'] : ['brute', 'armored', 'screamer']), n = k === 'brute' ? irand(2, 3) : irand(3, 5) + t; return { title: 'Bounty: ' + ZNAME[k], desc: 'Kill ' + n + ' ' + ZNAME[k] + '. They are worth more dead than you think.', goal: n, data: { z: k }, pay: 160 * t + n * 30 }; },
  quiet: t => { const n = irand(6, 9) + t * 2; return { title: 'Not a sound', desc: 'Kill ' + n + ' of the dead with a blade, a club or a suppressed gun. One loud shot and the count starts over.', goal: n, pay: 200 * t + n * 14 }; },
  night: t => { const n = irand(6, 10) * t; return { title: 'Night shift', desc: 'Kill ' + n + ' of the dead after dark, away from the shelter.', goal: n, pay: 220 * t + n * 12 }; },
  fire: t => { const n = irand(4, 6) + t; return { title: 'Burn it down', desc: 'Kill ' + n + ' of the dead with fire or explosives. Fuel drums count.', goal: n, pay: 260 * t + n * 20 }; },
  fetch: t => { const [id, n] = pick(t === 1 ? [['beans', 4], ['water', 4], ['bandage', 3], ['snack', 5]] : t === 2 ? [['antib', 2], ['medkit', 2], ['mre', 3], ['pills', 3]] : [['grenade', 2], ['medkit', 3], ['antib', 3], ['mre', 4]]); return { title: 'Shopping list', desc: 'Bring ' + n + ' × ' + ITEMS[id].name + ' to the board.', goal: n, data: { item: id }, pay: round(invVal(mkI(id)) * n * 1.5 + 50 * t) }; },
  raid: t => { const [c, nm] = pick([['medcab', 'medicine cabinets'], ['register', 'cash registers'], ['fridge', 'fridges'], ['car', 'cars'], ['locker', 'lockers'], ['gunrack', 'gun racks'], ['mail', 'mailboxes']]), n = c === 'gunrack' ? 2 + t : irand(4, 6) + t; return { title: 'Pick them clean', desc: 'Search ' + n + ' ' + nm + ' out there.', goal: n, data: { cont: c }, pay: 110 * t + n * 22 }; },
  scout: t => { const k = pick(poiList(t)), p = W.pois[k]; return { title: 'Eyes on ' + POIN[k].replace(/^the /, ''), desc: 'Get to ' + POIN[k] + ', look around, and come back alive to report.', goal: 1, data: { poi: k }, mark: { x: p.x, y: p.y }, pay: round(120 * t + hypot(p.x - 95, p.y - 356) * 1.3) }; },
  bell: t => { const k = pick(poiList(t)), p = W.pois[k]; return { title: 'Ring the dinner bell', desc: 'Make a loud noise at ' + POIN[k] + ', then hold your ground there for 40 seconds. We need them looking the other way.', goal: 40, data: { poi: k, rung: 0 }, mark: { x: p.x, y: p.y }, pay: round(260 * t + hypot(p.x - 95, p.y - 356) * 1.2) }; },
  alarm: t => { const n = 1 + t; return { title: 'Car alarm choir', desc: 'Set off ' + n + ' car alarm' + (n > 1 ? 's' : '') + '. Search cars or shoot them until one starts screaming.', goal: n, pay: 180 * t + n * 70 }; },
  safe: t => { const n = t; return { title: 'Safecracker', desc: 'Drill open ' + n + ' safe' + (n > 1 ? 's' : '') + '. Wren sells the drills; most safes sit behind keycard doors.', goal: n, pay: 340 * t + n * 160 }; },
  doors: t => { const n = t; return { title: 'Skeleton key', desc: 'Open ' + n + ' locked door' + (n > 1 ? 's' : '') + ' with a keycard.', goal: n, pay: 240 * t + n * 150 }; },
  parcel: t => { const k = pick(poiList(t)), p = W.pois[k]; return { title: 'Dead drop', desc: 'Carry the sealed parcel to ' + POIN[k] + ' and leave it there. Die with it and the job is gone.', goal: 1, data: { poi: k }, mark: { x: p.x, y: p.y }, give: 'parcel', pay: round(200 * t + hypot(p.x - 95, p.y - 356) * 1.6) }; },
  heist: t => { const base = W.humans.filter(h => h.tier <= max(1, t))[0] ? pick(W.humans.filter(h => h.tier <= max(1, t))) : W.humans[0], n = 2 + base.tier; return { title: 'Their lockbox', desc: 'The crew at ' + base.name + ' keeps a lockbox. Put down ' + n + ' of them, take it, and bring it home.', goal: 1, data: { base: base.name, need: n, down: 0 }, mark: { x: (base.x0 + base.x1) >> 1, y: (base.y0 + base.y1) >> 1 }, pay: 500 * base.tier + 300 }; },
  sample: t => { const k = pick(t === 1 ? ['runner', 'screamer'] : t === 2 ? ['screamer', 'armored', 'brute'] : ['brute', 'armored']), n = k === 'brute' ? 1 : 2; return { title: 'Tissue samples', desc: 'Doc wants ' + n + ' sample' + (n > 1 ? 's' : '') + ' cut from ' + ZNAME[k] + '. Kill one and pick up what it drops.', goal: n, data: { z: k, item: 'sample' }, pay: 240 * t + n * 120 }; },
  haul: t => { const n = [0, 400, 1100, 2600][t]; return { title: 'One big haul', desc: 'Walk into the bunker carrying at least ' + money(n) + ' in a single trip.', goal: 1, data: { cash: n }, pay: round(n * .6) }; },
  far: t => { const n = [0, 180, 420, 760][t]; return { title: 'How far is far', desc: 'Get ' + n + ' paces from the shelter and make it back.', goal: 1, data: { dist: n }, pay: 100 * t + round(n * .9) }; },
  defend: t => { const n = 5 + t * 4; return { title: 'Hold the line', desc: 'Kill ' + n + ' of the dead inside or right outside the shelter walls. Bring them home if you have to.', goal: n, pay: 180 * t + n * 16 }; }
};
function makeQuest(type, tier) {
  const q = QMAKE[type](tier); q.type = type; q.tier = tier; q.prog = 0; q.id = GS.quests.seq++; q.by = pick(GIVER); q.pay = round(q.pay / 10) * 10;
  if (chance(.35)) q.bonus = pick(tier === 1 ? ['bandage', 'decoy', 'key1', 'molotov'] : tier === 2 ? ['medkit', 'key2', 'grenade', 'drill'] : ['key3', 'sil', 'medkit', 'grenade']);
  return q;
}
const questTier = () => clamp(1 + floor((GS.sh.lvl - 1) / 4) + (GS.day > 10 ? 1 : 0), 1, 3);
function refreshOffers(force) {
  const Q = GS.quests; if (!force && Q.day === GS.day) return;   // one set of jobs a day: emptying the board does not refill it
  Q.day = GS.day; Q.offers = [];
  const top = questTier(), types = Object.keys(QMAKE), used = new Set(Q.active.map(q => q.type));
  for (let i = 0; i < 4; i++) { let ty; for (let k = 0; k < 20; k++) { ty = pick(types); if (!used.has(ty)) break; } used.add(ty); const t = i === 0 ? top : irand(1, top); if (ty === 'heist' && GS.sh.lvl < 3) ty = 'cull'; Q.offers.push(makeQuest(ty, t)); }
}
function acceptQuest(i) {
  const Q = GS.quests, q = Q.offers[i]; if (!q) return; if (Q.active.length >= 3) { toast('Three jobs at a time. Finish one first.', 'bad'); sfx('deny'); return; }
  if (q.give) { if (!canFit(GS.inv, mkI(q.give), invCap())) { toast('Backpack full', 'bad'); sfx('deny'); return; } addTo(GS.inv, mkI(q.give), invCap()); }
  Q.offers.splice(i, 1); Q.active.push(q); sfx('ui'); toast('Job taken: ' + q.title, 'info'); bus.emit('loadout');
}
const questDone = q => q.type === 'fetch' ? countItem(q.data.item) >= q.goal : q.type === 'heist' ? countItem('lockbox') > 0 : q.type === 'sample' ? countItem('sample') >= q.goal : q.prog >= q.goal;
function turnIn(i) {
  const Q = GS.quests, q = Q.active[i]; if (!q || !questDone(q)) return;
  if (q.type === 'fetch') takeItem(q.data.item, q.goal); if (q.type === 'heist') takeItem('lockbox', 9); if (q.type === 'sample') takeItem('sample', q.goal);
  Q.active.splice(i, 1); purgeQuestItems(); Q.done++; GS.stats.quests++; GS.bank += q.pay; GS.stats.cash += q.pay; sfx('quest'); toast('Job done: ' + money(q.pay), 'good');
  if (q.bonus) { const left = addTo(GS.inv, mkI(q.bonus), invCap()); if (left) addTo(GS.stash, mkI(q.bonus), 999); toast('Bonus: ' + ITEMS[q.bonus].name, 'good'); }
  bus.emit('loadout'); saveGame();
}
function dropQuest(i) { const q = GS.quests.active[i]; if (!q) return; GS.quests.active.splice(i, 1); purgeQuestItems(); sfx('uiBack'); bus.emit('loadout'); }
// job items nobody is waiting for any more (an abandoned parcel, a spare sample) just disappear
function purgeQuestItems() {
  const A = GS.quests.active, keep = { parcel: A.filter(q => q.give === 'parcel').length, lockbox: A.some(q => q.type === 'heist') ? 9 : 0, sample: A.filter(q => q.type === 'sample').reduce((a, q) => a + q.goal, 0) };
  for (const list of [GS.inv, GS.stash]) for (let i = list.length - 1; i >= 0; i--) { const it = list[i]; if (it.k !== 'i' || ITEMS[it.id].type !== 'quest') continue; const k = keep[it.id] || 0; if (it.n > k) { it.n = k; } keep[it.id] = k - it.n; if (it.n <= 0) list.splice(i, 1); }
}
function qAdd(q, n) { if (q.prog >= q.goal) return; q.prog = min(q.goal, q.prog + n); if (q.prog >= q.goal) { toast('Job ready to hand in: ' + q.title, 'good'); sfx('quest'); } else if (q.goal <= 12 || q.prog % 5 === 0) UI.questTick(q); }
const nearPoi = (k, r) => { const p = W.pois[k]; return p && hypot(PL.x / T - p.x, PL.y / T - p.y) < r; };
bus.on('kill', e => {
  for (const q of GS.quests.active) {
    if (q.type === 'cull') qAdd(q, 1); else if (q.type === 'hunt' && e.type === q.data.z) qAdd(q, 1);
    else if (q.type === 'quiet' && (e.melee || e.sil) && !e.boom && !e.turret) qAdd(q, 1); else if (q.type === 'night' && e.night && !e.home) qAdd(q, 1);
    else if (q.type === 'fire' && (e.boom || e.fire)) qAdd(q, 1); else if (q.type === 'defend' && e.home) qAdd(q, 1);
    else if (q.type === 'sample' && e.type === q.data.z && countItem('sample') + DROPS.reduce((a, d) => a + d.items.filter(it => it.id === 'sample').length, 0) < q.goal) dropBag(e.z.x, e.z.y, [mkI('sample', 1)]);
  }
});
bus.on('shot', e => { if (!e.sil) for (const q of GS.quests.active) if (q.type === 'quiet' && q.prog > 0 && q.prog < q.goal) { q.prog = 0; toast('Too loud. "Not a sound" starts over.', 'bad'); } });
bus.on('noise', e => { if (e.r >= 280) for (const q of GS.quests.active) if (q.type === 'bell' && !q.data.rung && nearPoi(q.data.poi, 14) && hypot(e.x - PL.x, e.y - PL.y) < 200) { q.data.rung = 1; toast('They heard that. Hold here.', 'bad'); } });
bus.on('loot', e => { for (const q of GS.quests.active) { if (q.type === 'raid' && e.o.d.cont === q.data.cont) qAdd(q, 1); if (q.type === 'safe' && e.drill) qAdd(q, 1); } });
bus.on('alarm', () => { for (const q of GS.quests.active) if (q.type === 'alarm') qAdd(q, 1); });
bus.on('unlock', () => { for (const q of GS.quests.active) if (q.type === 'doors') qAdd(q, 1); });
bus.on('hkill', e => { for (const q of GS.quests.active) if (q.type === 'heist' && e.base.name === q.data.base && !q.data.dropped) { q.data.down++; if (q.data.down >= q.data.need) { q.data.dropped = 1; dropBag(e.h.x, e.h.y + 4, [mkI('lockbox', 1)]); toast('One of them dropped the lockbox.', 'good'); } } });
bus.on('death', () => { const Q = GS.quests; for (let i = Q.active.length - 1; i >= 0; i--) { const q = Q.active[i]; if (q.give || q.type === 'heist' || q.type === 'bell') Q.active.splice(i, 1); else if (q.type === 'far' || q.type === 'scout' || q.type === 'quiet') q.prog = 0; if (q.data) { q.data.dropped = 0; q.data.down = 0; q.data.rung = 0; } } purgeQuestItems(); });
bus.on('day', () => refreshOffers(false));
let HAULCASH = 0;
bus.on('home', () => { for (const q of GS.quests.active) if (q.type === 'haul' && HAULCASH >= q.data.cash) qAdd(q, 1); });
let QT = 0;
function updateQuests(dt) {
  HAULCASH = GS.cash > 0 ? GS.cash : (PL.safe ? HAULCASH : 0);
  QT -= dt; if (QT > 0) return; QT = .5;
  for (const q of GS.quests.active) {
    if (q.type === 'scout' && q.prog < 1 && nearPoi(q.data.poi, 9)) qAdd(q, 1);
    else if (q.type === 'far' && q.prog < 1 && hypot(PL.x - W.shelter.spawn.x, PL.y - W.shelter.spawn.y) / T >= q.data.dist) qAdd(q, 1);
    else if (q.type === 'bell' && q.data.rung && q.prog < q.goal) { if (nearPoi(q.data.poi, 16)) qAdd(q, .5); else if (q.prog > 0) { q.prog = 0; q.data.rung = 0; toast('You left. The bell job starts over.', 'bad'); } }
    else if (q.type === 'parcel' && q.prog < 1 && nearPoi(q.data.poi, 5) && countItem('parcel')) { takeItem('parcel'); qAdd(q, 1); bus.emit('loadout'); }
  }
}
