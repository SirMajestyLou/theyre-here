// ===================================================================== the garage and the "Your path" page
const vbar = (name, k, col) => `<div class="vb"><span>${name}</span><i><b style="width:${round(clamp(k, .04, 1) * 100)}%;background:${col || 'var(--acc)'}"></b></i></div>`;
PANELS.garage = function () {
  let rows = '';
  for (const id of VEHK) {
    const d = VEH[id], v = vehOwned(id), home = v && inShelter(v.x, v.y), fix = v && !d.bike && v.hp < d.hp ? vehFixCost(v) : 0;
    let side;
    if (!v) side = `<div class="vside">${moneyH(d.price)}<button class="btn sm pri" data-act="vbuy" data-i="${id}" ${wallet() < d.price ? 'disabled' : ''}>Buy</button></div>`;
    else {
      const dist = round(hypot(v.x - PL.x, v.y - PL.y) / T), st = !d.bike && v.hp <= 0 ? '<span class="bad">Broken down</span>' : home ? '<span class="good">Parked here</span>' : `<span class="warn">Out there, ${dist} m away</span>`;
      side = `<div class="vside">${st}${d.bike ? '' : `<small>Condition ${round(v.hp / d.hp * 100)}%</small>`}${fix ? home ? `<button class="btn sm pri" data-act="vfix" data-i="${id}" ${wallet() < fix ? 'disabled' : ''}>Repair ${moneyH(fix)}</button>` : '<small>Bring it home to repair it</small>' : ''}</div>`;
    }
    rows += `<div class="row veh${v ? ' own' : ''}"><img src="${vehIcon(id)}" alt=""><div class="g"><div class="n">${esc(d.name)} <span class="job">${esc(d.job)}</span></div><small>${esc(d.desc)}</small><div class="vbs">${vbar('Speed', d.max / 255)}${vbar('Toughness', d.bike ? 0 : d.hp / 520, '#7fe07a')}${vbar('Armor', d.armor / .65, '#7fc8e0')}${vbar('Quiet', 1 - d.noise / 430, '#c9a0e0')}</div></div>${side}</div>`;
  }
  return `<div class="win">${head('GARAGE', moneyH(wallet()))}<div class="body"><p class="dim" style="font-size:.9em">Vehicles need no fuel and carry no cargo. They are for speed and safety. A vehicle stays where you leave it, and if you die it stays where you died until you walk back for it. You can see every one you own on the map.</p>${rows}<p class="dim" style="font-size:.85em">You cannot shoot while driving. Cars cannot enter buildings. Zombies that reach a car damage the car, not you. When a car breaks down you can patch it up on the spot, or repair it fully here.</p></div></div>`;
};
// ---- Your path: what the game is, and where you are in it
function pathStages() {
  const on = !!GS && UI.playing, s = on ? GS.stats : {}, f = on ? GS.flags : {}, lvl = on ? GS.sh.lvl : 0, own = id => on && !!vehOwned(id), plots = on ? Object.keys(GS.sh.plots).length : 0, tur = on ? GS.sh.turrets.filter(Boolean).length : 0;
  const top = on && [...GS.inv, ...GS.stash, ...CLS.map(c => GS.eq[c])].some(it => it && it.k === 'w' && it.r >= RAR.length - 1), cnt = (n, of) => min(n || 0, of) + ' / ' + of;
  return [
    { t: 'Learn the loop', sub: 'Ashford, the streets around the shelter', img: iconURL(mkI('bandage')), items: [['Search 10 containers', s.looted >= 10, cnt(s.looted, 10)], ['Collect your first $300', s.cash >= 300, cnt(s.cash, 300)], ['Finish a job from the JOBS board', s.quests >= 1]] },
    { t: 'Get moving', sub: 'Stop walking everywhere', img: vehIcon('bike'), items: [['Raise the shelter to level 2', lvl >= 2], ['Buy the Bicycle at the GARAGE', own('bike')], ['Open a green keycard door', !!f.k1]] },
    { t: 'First car', sub: 'About three or four good runs', img: vehIcon('sedan'), items: [['Buy the Rustbucket', own('sedan') || own('ev') || own('pickup') || own('apc')], ['Shelter level 3 and a gun turret', lvl >= 3 && tur >= 1], ['Build 2 plots (food, water, money)', plots >= 2, cnt(plots, 2)]] },
    { t: 'Harlow Belt', sub: 'The second ring. Better loot, more dead', img: iconURL(mkI('key2')), items: [['Travel out to the Harlow Belt', !!f.z2], ['Open a purple keycard door', !!f.k2], ['Drill a safe', !!f.safe], ['Shelter level 6', lvl >= 6, cnt(lvl, 6)]] },
    { t: 'Pick your ride', sub: 'A car for each kind of trip', img: vehIcon('pickup'), items: [['Buy the Whisper (fast and quiet)', own('ev')], ['Buy the Bull Bar (rams hordes, goes off road)', own('pickup')], ['Build all 5 plots', plots >= 5, cnt(plots, 5)]] },
    { t: 'The Dead Ring', sub: 'The outer ring. Fort Kessler and Meridian Labs', img: iconURL(mkI('key3')), items: [['Reach the Dead Ring', !!f.z3], ['Open a gold keycard door', !!f.k3], ['Shelter level 9', lvl >= 9, cnt(lvl, 9)], ['All 4 turrets built', tur >= 4, cnt(tur, 4)]] },
    { t: 'Top of the food chain', sub: 'Then it never ends: jobs, sieges, better guns', img: vehIcon('apc'), items: [['Buy the Bastion', own('apc')], ['Own a ' + RAR[RAR.length - 1].name + ' weapon', top], ['Shelter level 12', lvl >= 12, cnt(lvl, 12)]] }
  ];
}
PANELS.path = function () {
  const st = pathStages(), on = !!GS && UI.playing; let cur = st.findIndex(x => x.items.some(i => !i[1])); if (cur < 0) cur = st.length;
  const loop = [['GO OUT', 'Leave through any of the four gates. The streets right outside are the safest.'], ['LOOT', 'Search everything. Noise brings the dead, so stay quiet when you can.'], ['GET HOME', 'Step into the bunker and your money is banked. Put spare gear in the STASH.'], ['SPEND', 'Better guns, a stronger shelter, plots that earn for you, and vehicles.']];
  let h = `<div class="ploop">${loop.map((l, i) => `<div><b>${i + 1}. ${l[0]}</b><small>${l[1]}</small></div>`).join('')}</div><p class="prule"><b>If you die out there you lose everything you are carrying.</b> What is banked or stashed is safe. A vehicle stays where you died.</p><h3>Your road, step by step</h3>`;
  st.forEach((x, n) => {
    const done = x.items.every(i => i[1]);
    h += `<div class="pst${on && done ? ' done' : ''}${on && n === cur ? ' cur' : ''}"><div class="pn">${n + 1}</div><div class="pc"><img src="${x.img}" alt=""><div class="g"><div class="n">${esc(x.t)}${on && n === cur ? ' <span class="here">YOU ARE HERE</span>' : ''}</div><small>${esc(x.sub)}</small>${x.items.map(i => `<div class="pi${on && i[1] ? ' ok' : ''}"><i></i><span>${esc(i[0])}</span>${on && !i[1] && i[2] ? '<em>' + i[2] + '</em>' : ''}</div>`).join('')}</div></div></div>`;
  });
  return `<div class="win nar pathwin">${head('YOUR PATH')}<div class="body"><h3>What you do</h3>${h}<div class="btns"><button class="btn pri" data-act="${UI.playing ? 'resume' : 'close'}">${UI.playing ? 'Got it' : 'Back'}</button></div></div></div>`;
};
