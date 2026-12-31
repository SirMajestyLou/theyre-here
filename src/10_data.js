// ===================================================================== game data: items, weapons, loot, zombies, shelter
const RAR = [
  { n: 'Common', c: '#a09c8e', m: 1, v: 1 }, { n: 'Uncommon', c: '#62b866', m: 1.15, v: 1.7 }, { n: 'Rare', c: '#5a98e0', m: 1.32, v: 2.8 },
  { n: 'Epic', c: '#aa6ae0', m: 1.52, v: 4.6 }, { n: 'Legendary', c: '#ecb832', m: 1.78, v: 8 }
];
const CLS = ['melee', 'pistol', 'smg', 'shotgun', 'rifle', 'sniper'];
const CLSN = { melee: 'Melee', pistol: 'Pistol', smg: 'SMG', shotgun: 'Shotgun', rifle: 'Rifle', sniper: 'Sniper' };
// t: loot tier (1 town, 2 city, 3 quarantine). rate: attacks per second. noise: radius in pixels.
const WEAP = {
  fists:   { name: 'Fists', cls: 'melee', dmg: 12, rate: 2.4, range: 17, arc: 1.1, sta: 3, kb: 40, noise: 14, val: 0, t: 0 },
  knife:   { name: 'Kitchen Knife', cls: 'melee', dmg: 27, rate: 2.3, range: 20, arc: 1.0, sta: 4, kb: 30, noise: 16, val: 30, t: 1, w: 6 },
  pipe:    { name: 'Lead Pipe', cls: 'melee', dmg: 36, rate: 1.7, range: 24, arc: 1.4, sta: 7, kb: 90, noise: 26, val: 45, t: 1, w: 6 },
  bat:     { name: 'Baseball Bat', cls: 'melee', dmg: 44, rate: 1.5, range: 26, arc: 1.6, sta: 8, kb: 120, noise: 26, val: 70, t: 1, w: 5 },
  machete: { name: 'Machete', cls: 'melee', dmg: 58, rate: 1.7, range: 26, arc: 1.5, sta: 7, kb: 60, noise: 20, val: 140, t: 2, w: 4 },
  axe:     { name: 'Fire Axe', cls: 'melee', dmg: 84, rate: 1.05, range: 27, arc: 1.5, sta: 11, kb: 110, noise: 28, val: 190, t: 2, w: 4 },
  sledge:  { name: 'Sledgehammer', cls: 'melee', dmg: 135, rate: .72, range: 28, arc: 1.8, sta: 16, kb: 220, noise: 40, val: 260, t: 2, w: 3 },
  katana:  { name: 'Katana', cls: 'melee', dmg: 78, rate: 2.1, range: 31, arc: 1.7, sta: 6, kb: 50, noise: 16, val: 520, t: 3, w: 2 },
  pistol:  { name: '9mm Pistol', cls: 'pistol', dmg: 26, rate: 4.6, mag: 12, reload: 1.3, spread: .05, range: 220, noise: 300, val: 120, t: 1, w: 8, snd: 'pistol' },
  revolver:{ name: '.44 Revolver', cls: 'pistol', dmg: 64, rate: 1.9, mag: 6, reload: 2.2, spread: .03, range: 240, noise: 370, val: 260, t: 2, w: 4, snd: 'heavy', kick: 2 },
  mpistol: { name: 'Machine Pistol', cls: 'pistol', dmg: 17, rate: 11, auto: 1, mag: 20, reload: 1.5, spread: .11, range: 180, noise: 300, val: 340, t: 2, w: 3, snd: 'pistol' },
  smg:     { name: 'Submachine Gun', cls: 'smg', dmg: 19, rate: 12, auto: 1, mag: 30, reload: 1.8, spread: .085, range: 200, noise: 320, val: 420, t: 2, w: 6, snd: 'smg' },
  sawed:   { name: 'Sawed-off', cls: 'shotgun', dmg: 14, pellets: 7, rate: 1.4, mag: 2, reload: 1.9, spread: .36, range: 110, noise: 410, val: 180, t: 1, w: 4, snd: 'shotgun', kick: 3, nosil: 1 },
  pump:    { name: 'Pump Shotgun', cls: 'shotgun', dmg: 15, pellets: 7, rate: 1.15, mag: 6, reload: 2.6, spread: .2, range: 150, noise: 430, val: 380, t: 2, w: 5, snd: 'shotgun', kick: 3, nosil: 1 },
  autoshot:{ name: 'Combat Shotgun', cls: 'shotgun', dmg: 13, pellets: 6, rate: 3, auto: 1, mag: 8, reload: 2.7, spread: .22, range: 140, noise: 430, val: 900, t: 3, w: 2, snd: 'shotgun', kick: 3, nosil: 1 },
  carbine: { name: 'Ranch Carbine', cls: 'rifle', dmg: 36, rate: 5, mag: 15, reload: 1.7, spread: .03, range: 280, noise: 380, val: 330, t: 1, w: 3, snd: 'rifle', kick: 1 },
  ar:      { name: 'Assault Rifle', cls: 'rifle', dmg: 30, rate: 9, auto: 1, mag: 30, reload: 2.0, spread: .05, range: 290, noise: 400, val: 780, t: 2, w: 4, snd: 'rifle', kick: 1 },
  lmg:     { name: 'Light Machine Gun', cls: 'rifle', dmg: 33, rate: 10.5, auto: 1, mag: 80, reload: 4.2, spread: .085, range: 290, noise: 440, val: 1500, t: 3, w: 2, snd: 'heavy', kick: 2, slow: .82 },
  hunting: { name: 'Hunting Rifle', cls: 'sniper', dmg: 125, rate: 1.0, mag: 5, reload: 2.6, spread: .008, range: 420, pierce: 2, noise: 440, val: 450, t: 1, w: 3, snd: 'sniper', kick: 4 },
  sniper:  { name: 'Marksman Rifle', cls: 'sniper', dmg: 250, rate: .78, mag: 5, reload: 3.0, spread: .004, range: 520, pierce: 4, noise: 480, val: 1700, t: 3, w: 2, snd: 'sniper', kick: 5 }
};
for (const k in WEAP) WEAP[k].id = k;
const ITEMS = {
  beans:   { name: 'Canned Beans', type: 'food', hun: 38, val: 14, desc: 'Cold, but filling.' },
  snack:   { name: 'Snack Bar', type: 'food', hun: 18, sta: 20, val: 8, desc: 'A little food and a little energy.' },
  mre:     { name: 'Army Ration', type: 'food', hun: 70, thi: 10, val: 40, desc: 'A full meal in a bag.' },
  veg:     { name: 'Fresh Vegetables', type: 'food', hun: 30, thi: 8, hp: 6, val: 16, desc: 'Grown in the shelter garden.' },
  water:   { name: 'Water Bottle', type: 'drink', thi: 42, val: 12, desc: 'Clean water.' },
  soda:    { name: 'Soda Can', type: 'drink', thi: 24, sta: 25, val: 9, desc: 'Warm and flat, still sugar.' },
  bandage: { name: 'Bandage', type: 'med', hp: 28, val: 22, desc: 'Stops the bleeding. Restores some health.' },
  medkit:  { name: 'First Aid Kit', type: 'med', hp: 75, inf: -15, val: 90, desc: 'Restores a lot of health and cleans the wound.' },
  antib:   { name: 'Antibiotics', type: 'med', inf: -70, val: 110, desc: 'Fights the infection.' },
  pills:   { name: 'Painkillers', type: 'med', hp: 14, sta: 60, val: 30, desc: 'A little health, a lot of stamina.' },
  key1:    { name: 'Green Keycard', type: 'key', tier: 1, val: 80, desc: 'Opens one green door. Used up when swiped.' },
  key2:    { name: 'Purple Keycard', type: 'key', tier: 2, val: 260, desc: 'Opens one purple door. Used up when swiped.' },
  key3:    { name: 'Gold Keycard', type: 'key', tier: 3, val: 800, desc: 'Opens one gold door. Used up when swiped.' },
  drill:   { name: 'Safe Drill', type: 'tool', val: 150, desc: 'Cracks one safe. Slow and very loud.' },
  grenade: { name: 'Frag Grenade', type: 'throw', val: 120, desc: 'Big blast. Everything nearby hears it.' },
  molotov: { name: 'Molotov', type: 'throw', val: 70, desc: 'A pool of fire that burns whatever walks in.' },
  decoy:   { name: 'Alarm Clock', type: 'throw', val: 35, desc: 'Rings where it lands. Pulls the dead away from you.' },
  sil:     { name: 'Suppressor', type: 'mod', val: 320, desc: 'Fit it to the gun in your hands. Far quieter shots.' },
  ring:    { name: 'Diamond Ring', type: 'value', val: 60, desc: 'Sell it to a trader.' },
  watch:   { name: 'Wristwatch', type: 'value', val: 95, desc: 'Sell it to a trader.' },
  phone:   { name: 'Dead Phone', type: 'value', val: 40, desc: 'Sell it to a trader.' },
  silver:  { name: 'Antique Cutlery', type: 'value', val: 28, desc: 'Sell it to a trader.' },
  chip:    { name: 'Circuit Boards', type: 'value', val: 130, desc: 'Sell it to a trader.' },
  necklace:{ name: 'Pearl Necklace', type: 'value', val: 210, desc: 'Sell it to a trader.' },
  goldbar: { name: 'Platinum Bar', type: 'value', val: 900, desc: 'Heavy. Worth a fortune at the shelter.' },
  docs:    { name: 'Research Files', type: 'value', val: 420, desc: 'Somebody will pay for these.' },
  dogtag:  { name: 'Dog Tags', type: 'value', val: 55, desc: 'Sell it to a trader.' },
  armor1:  { name: 'Padded Jacket', type: 'armor', tier: 1, val: 120, desc: 'Blocks 12% of damage.' },
  armor2:  { name: 'Leather Vest', type: 'armor', tier: 2, val: 300, desc: 'Blocks 22% of damage.' },
  armor3:  { name: 'Police Vest', type: 'armor', tier: 3, val: 700, desc: 'Blocks 32% of damage.' },
  armor4:  { name: 'Tactical Armor', type: 'armor', tier: 4, val: 1500, desc: 'Blocks 42% of damage.' },
  armor5:  { name: 'Riot Armor', type: 'armor', tier: 5, val: 3200, desc: 'Blocks 52% of damage.' },
  pack1:   { name: 'School Bag', type: 'value', tier: 1, val: 90, desc: 'No longer needed.' },
  pack2:   { name: 'Hiking Pack', type: 'value', tier: 2, val: 320, desc: 'No longer needed.' },
  pack3:   { name: 'Army Rucksack', type: 'value', tier: 3, val: 900, desc: 'No longer needed.' },
  parcel:  { name: 'Sealed Parcel', type: 'quest', val: 0, desc: 'Somebody is waiting for this.' },
  lockbox: { name: 'Stolen Lockbox', type: 'quest', val: 0, desc: 'Bring it back to the board.' },
  sample:  { name: 'Tissue Sample', type: 'quest', val: 0, desc: 'Bring it back to the board.' }
};
for (const k in ITEMS) { ITEMS[k].id = k; ITEMS[k].stack = ITEMS[k].type === 'armor' || ITEMS[k].type === 'pack' ? 1 : 9; }
const ARMOR = [0, .12, .22, .32, .42, .52], PACKSLOTS = [12, 18, 24, 30];
const TIERN = [null, 'green', 'purple', 'gold'], TIERCSS = [null, '#58b85c', '#a060d8', '#e6b42e'];
const invName = it => it.k === 'w' ? WEAP[it.id].name : ITEMS[it.id].name;
const invVal = it => it.k === 'w' ? round(WEAP[it.id].val * RAR[it.r].v * (it.sil ? 1.25 : 1)) : ITEMS[it.id].val;

// ---- loot. A pool entry is [what, weight]; what is an item id, or a function returning a stack
const mkW = (id, r, sil) => ({ k: 'w', id, r: r || 0, sil: !!sil, mag: WEAP[id].mag || 0 });
const mkI = (id, n) => ({ k: 'i', id, n: n || 1 });
function rollRarity(luck) { const x = Math.random() * 100, l = luck; return x < 1.2 + l * 1.6 ? 4 : x < 5 + l * 5 ? 3 : x < 16 + l * 10 ? 2 : x < 42 + l * 12 ? 1 : 0; }
function rollWeapon(tier, luck, melee) {
  const list = []; for (const k in WEAP) { const w = WEAP[k]; if (!w.t || w.t > tier) continue; if (melee === true && w.cls !== 'melee') continue; if (melee === false && w.cls === 'melee') continue; list.push([k, w.w * (w.t === tier ? 1.6 : 1)]); }
  const id = weighted(list), w = WEAP[id]; return mkW(id, rollRarity(luck), !w.nosil && w.cls !== 'melee' && chance(.04 + luck * .02));
}
// Everything you find is either something you use or money. The old sell-only finds (rings, watches, circuit boards...)
// still sit in the loot tables as price tags: when one is rolled, the player gets that much gold, silver or cash instead.
const lootI = (id, n = 1) => ITEMS[id].type === 'value' ? { k: 'c', n: max(5, round(ITEMS[id].val * SELL_MULT / 5) * 5) * n } : mkI(id, n);
const POOL = {
  food: [['beans', 5], ['snack', 5], ['mre', 1]], drink: [['water', 5], ['soda', 4]],
  med: [['bandage', 7], ['pills', 3], ['medkit', 1.6], ['antib', 1.6]], medHi: [['medkit', 4], ['antib', 4], ['bandage', 3], ['pills', 2]],
  junk: [['silver', 5], ['phone', 4], ['ring', 2], ['watch', 1.5]], val: [['ring', 4], ['watch', 4], ['necklace', 2.5], ['chip', 3], ['goldbar', .5]],
  valHi: [['necklace', 4], ['chip', 4], ['goldbar', 2.2], ['docs', 2.5], ['watch', 2]],
  tools: [['decoy', 5], ['drill', 2], ['key1', 2.2], ['molotov', 2]], keys: [['key1', 6], ['key2', 2.4], ['key3', .7], ['drill', 3]],
  throw: [['grenade', 3], ['molotov', 4], ['decoy', 4]], mil: [['grenade', 4], ['mre', 4], ['medkit', 2], ['dogtag', 3], ['key2', 1], ['sil', .8]],
  gear: [['armor1', 5], ['armor2', 2.5], ['armor3', 1]], gearHi: [['armor3', 4], ['armor4', 2.2], ['armor5', .8], ['sil', 2]]
};
// container: empty chance, rolls [min,max], then weighted sources. Sources: pool name, 'cash', 'melee', 'gun', 'weapon'
const CONT = {
  sofa: { e: .5, n: [1, 1], s: [['junk', 5], ['cash', 3], ['food', 1]], t: .5 }, bed: { e: .55, n: [1, 1], s: [['junk', 4], ['cash', 2], ['med', 1], ['melee', .7]], t: .6 },
  kitchen: { e: .35, n: [1, 2], s: [['food', 6], ['drink', 3], ['junk', 2], ['melee', .8]], t: .6 }, fridge: { e: .25, n: [1, 3], s: [['food', 5], ['drink', 6]], t: .7 },
  dresser: { e: .4, n: [1, 2], s: [['junk', 5], ['cash', 3], ['gear', 1.2], ['med', 1], ['gun', .35]], t: .7 }, shelf: { e: .3, n: [1, 2], s: [['food', 5], ['drink', 4], ['tools', 1], ['med', 1]], t: .6 },
  desk: { e: .4, n: [1, 2], s: [['junk', 4], ['cash', 3], ['keys', 1.2], ['med', .8], ['gun', .3]], t: .7 }, register: { e: .2, n: [1, 2], s: [['cash', 9], ['keys', 1]], t: .9, cash: 2.2 },
  vending: { e: .2, n: [2, 3], s: [['drink', 6], ['food', 4]], t: .9 }, crate: { e: .35, n: [1, 2], s: [['food', 3], ['drink', 2], ['tools', 2.5], ['melee', 1.4], ['med', 1], ['junk', 1]], t: .8 },
  milcrate: { e: .12, n: [2, 3], s: [['mil', 6], ['gun', 2.4], ['gearHi', 1.2], ['throw', 2]], t: 1.1, luck: 1 }, locker: { e: .3, n: [1, 2], s: [['gear', 3], ['med', 2], ['gun', 1.4], ['melee', 1.5], ['cash', 2], ['throw', 1]], t: .9, luck: .4 },
  gunrack: { e: .15, n: [1, 2], s: [['gun', 8], ['melee', 1], ['throw', 1]], t: 1.1, luck: 1 }, medcab: { e: .22, n: [1, 3], s: [['med', 9], ['medHi', 2]], t: .8 },
  safe: { e: 0, n: [3, 4], s: [['cash', 6], ['val', 5], ['gun', 2], ['keys', 1.5], ['gearHi', 1]], t: 0, cash: 9, luck: 1.6 }, toolbox: { e: .2, n: [1, 2], s: [['tools', 7], ['melee', 3], ['keys', .6]], t: .8 },
  duffel: { e: .15, n: [2, 3], s: [['cash', 4], ['val', 3], ['gun', 1.6], ['gear', 2], ['med', 2], ['throw', 1.5]], t: .7, luck: .6, cash: 2 }, trash: { e: .6, n: [1, 1], s: [['junk', 4], ['food', 2], ['melee', .6]], t: .6 },
  mail: { e: .5, n: [1, 1], s: [['junk', 3], ['cash', 2], ['keys', .6]], t: .4 }, car: { e: .35, n: [1, 2], s: [['junk', 3], ['tools', 2.2], ['drink', 2], ['med', 1.5], ['cash', 2], ['melee', 1.2], ['gun', .5]], t: 1.0 },
  supply: { e: 0, n: [4, 5], s: [['gun', 4], ['gearHi', 3], ['mil', 3], ['medHi', 2], ['valHi', 2], ['keys', 1.4]], t: 1.6, luck: 2, cash: 3 }
};
// what a shelf holds depends on the room it stands in
const ROOMLOOT = { pharmacy: [['med', 8], ['medHi', 2], ['drink', 1]], medstore: [['medHi', 8], ['med', 3]], hardware: [['tools', 7], ['melee', 4]], gunshop: [['gun', 3], ['throw', 3], ['gear', 3], ['melee', 2]], ware: [['tools', 3], ['food', 3], ['drink', 2], ['gear', 1], ['val', 1]], stock: [['food', 3], ['drink', 3], ['tools', 2], ['val', 2], ['cash', 2]] };
function rollLoot(o) {
  const c = CONT[o.d.cont]; if (!c) return [];
  const zone = zoneAt(o.tx, o.ty), lock = o.lock || 0, out = [];
  if (!lock && Math.random() < c.e) return out;
  const luck = (zone - 1) * .8 + (c.luck || 0) + lock * 1.1, tier = clamp(zone + (lock >= 2 ? 1 : 0), 1, 3);
  let n = irand(c.n[0], c.n[1]) + (lock ? 1 : 0); let src = c.s; if ((o.d.cont === 'shelf' || o.d.cont === 'crate') && ROOMLOOT[o.rt]) src = ROOMLOOT[o.rt];
  while (n-- > 0) {
    let s = weighted(src); if (lock && s === 'junk') s = 'val'; if (lock >= 2 && s === 'val') s = 'valHi'; if (lock && s === 'gear') s = 'gearHi';
    if (s === 'cash') { let v = round((8 + Math.random() * 26) * (c.cash || 1) * (.9 + zone * .7) * (1 + lock * .8)); const q = Math.random(); if (v >= 60 && q < .45) v = max(100, round(v / 100) * 100); else if (v >= 10 && q < .8) v = round(v / 10) * 10; out.push({ k: 'c', n: v }); }   // gold coins, silver coins or loose cash
    else if (s === 'gun') out.push(rollWeapon(tier, luck, false)); else if (s === 'melee') out.push(rollWeapon(tier, luck, true));
    else { let id = weighted(POOL[s]); if (zone === 1 && !lock && (id === 'key3' || id === 'goldbar')) id = 'ring'; out.push(lootI(id, (ITEMS[id].type === 'food' || ITEMS[id].type === 'drink') && chance(.3) ? 2 : 1)); }
  }
  return out;
}

// ---- zombies. sp: speed px/s, see: sight px, hear: hearing multiplier
const ZT = {
  walker:   { hp: 60, sp: 27, dmg: 9, cd: 1.1, see: 130, hear: 1, inf: 3, look: 'walker', xp: 1, kb: 1 },
  runner:   { hp: 42, sp: 82, dmg: 7, cd: .75, see: 170, hear: 1.2, inf: 2.5, look: 'runner', xp: 2, kb: 1.2 },
  crawler:  { hp: 36, sp: 19, dmg: 8, cd: 1.0, see: 90, hear: .8, inf: 8, look: 'crawler', xp: 1, kb: .6, low: 1 },
  brute:    { hp: 340, sp: 31, dmg: 27, cd: 1.5, see: 140, hear: .9, inf: 4, look: 'brute', xp: 6, kb: .15, bash: 4 },
  screamer: { hp: 48, sp: 44, dmg: 6, cd: 1.2, see: 190, hear: 1.5, inf: 3, look: 'screamer', xp: 3, kb: 1, scream: 1 },
  armored:  { hp: 150, sp: 30, dmg: 13, cd: 1.2, see: 130, hear: 1, inf: 3, look: 'armored', xp: 4, kb: .5, armor: .45 }
};
// mix by zone (day). Night shifts weight toward runners.
const ZMIX = [null,
  [['walker', 80], ['crawler', 10], ['runner', 7], ['screamer', 3]],
  [['walker', 58], ['runner', 16], ['crawler', 9], ['screamer', 6], ['armored', 7], ['brute', 4]],
  [['walker', 40], ['runner', 22], ['armored', 14], ['brute', 9], ['screamer', 8], ['crawler', 7]]];
const HUMAN = {
  bandit: [null, { hp: 80, gun: 'pistol', melee: 'bat', acc: .13, cash: [20, 70] }, { hp: 115, gun: 'smg', alt: 'pump', acc: .1, cash: [50, 160] }],
  soldier: [null, null, null, { hp: 170, gun: 'ar', alt: 'carbine', acc: .07, cash: [80, 240] }]
};

// ---- shelter. cost[i] is the price to reach level i+2
const SHELTER_COST = [300, 700, 1400, 2600, 4500, 7500, 11500, 17000, 24000, 34000, 48000];
const SHELTER_PERK = [null, 'A bed, a stash and four walls.', 'Garden plot. Stash grows.', 'Water collector. First gun turret.', 'Corrugated steel walls. Scrap yard. Traders stock better gear.', 'Generator: floodlights and faster turrets. Second turret.',
  'Workshop plot.', 'Third turret. Traders stock rare gear.', 'Concrete walls.', 'Fourth turret.', 'Traders stock epic gear.', 'Walls reinforced again. Turrets hit harder.', 'The best shelter left standing. Legendary stock.'];
const PLOT = {
  garden:    { name: 'Garden', need: 2, cost: 250, every: 45, cap: 8, desc: 'Grows food while you play.', out: l => mkI('veg', 1 + (l >= 3 ? 1 : 0)) },
  water:     { name: 'Water Collector', need: 3, cost: 350, every: 45, cap: 8, desc: 'Fills bottles while you play.', out: l => mkI('water', 1 + (l >= 3 ? 1 : 0)) },
  scrap:     { name: 'Scrap Yard', need: 4, cost: 600, every: 40, cap: 10, desc: 'Sorts scrap into cash while you play.', out: l => ({ k: 'c', n: 10 + l * 6 }) },
  generator: { name: 'Generator', need: 5, cost: 900, every: 0, cap: 0, desc: 'Powers floodlights and speeds up the turrets.' },
  workshop:  { name: 'Workshop', need: 6, cost: 1300, every: 110, cap: 6, desc: 'Builds gear while you play.', out: l => mkI(weighted([['bandage', 5], ['decoy', 4], ['molotov', 3], ['grenade', 1 + l], ['key1', 1 + l * .6], ['drill', l * .7], ['medkit', l * .8], ['key2', max(0, l - 2) * .6], ['sil', max(0, l - 3) * .3]])) }
};
const PLOT_MAX = 5, plotUp = (k, l) => round(PLOT[k].cost * (.9 + l * 1.15));
const TURRET_NEED = [3, 5, 7, 9], TURRET_COST = [600, 1400, 3000, 6000];
const wallTier = l => l >= 11 ? 3 : l >= 8 ? 2 : l >= 4 ? 1 : 0, WALL_HP = [140, 420, 1000, 1700];
const stashCap = l => 30 + l * 10;
const TRADER = {
  general: { name: 'Mags', title: 'General Store', stock: l => [['beans', 4], ['water', 4], ['snack', 3], ['soda', 3], ['decoy', 3], l >= 4 && ['mre', 2], ['molotov', 2]] },
  medic: { name: 'Doc Imani', title: 'Medic', stock: l => [['bandage', 5], ['pills', 3], ['medkit', l >= 4 ? 3 : 1], ['antib', l >= 4 ? 3 : 1]] },
  gunsmith: { name: 'Ortega', title: 'Gunsmith', guns: 1, stock: l => [['armor1', 1], l >= 3 && ['armor2', 1], l >= 5 && ['armor3', 1], l >= 8 && ['armor4', 1], l >= 11 && ['armor5', 1], l >= 3 && ['sil', 1 + (l >= 7 ? 1 : 0)], l >= 2 && ['grenade', 2 + (l >= 6 ? 2 : 0)]] },
  locksmith: { name: 'Wren', title: 'Locksmith', stock: l => [['key1', 3], ['drill', 2], l >= 3 && ['key2', 2], l >= 7 && ['key3', 1]] }
};
const BUY_MULT = 2.4, SELL_MULT = .5;

// ---- item icons (16x16, drawn in code)
const ICON = {}, ICONURL = {};
{
  const C = s => hex(s), mk = (id, f) => { const c = cv(16, 16); f(c.g); finish(c, { grit: .04, seed: 5 }); ICON[id] = c; };
  const can = (g, a, b) => { R(g, 4, 3, 8, 11, a); R(g, 4, 3, 8, 1, C('b8b8b0')); R(g, 4, 13, 8, 1, C('77776f')); R(g, 4, 6, 8, 5, b); R(g, 5, 7, 2, 3, C('e6dfd0')); };
  const card = (g, c) => { R(g, 2, 4, 12, 9, c); R(g, 2, 4, 12, 2, shade(c, 1.35)); R(g, 3, 8, 4, 3, C('d8d2c0')); R(g, 9, 8, 4, 1, shade(c, .55)); R(g, 9, 10, 3, 1, shade(c, .55)); };
  const vest = (g, c) => { R(g, 3, 3, 10, 11, c); R(g, 6, 2, 4, 3, C('141116')); R(g, 3, 3, 2, 2, shade(c, 1.3)); R(g, 11, 3, 2, 2, shade(c, 1.3)); R(g, 4, 8, 3, 3, shade(c, .7)); R(g, 9, 8, 3, 3, shade(c, .7)); R(g, 3, 13, 10, 1, shade(c, .6)); };
  const pack = (g, c) => { R(g, 4, 3, 8, 11, c); R(g, 5, 2, 6, 2, shade(c, .7)); R(g, 5, 8, 6, 4, shade(c, .75)); R(g, 5, 8, 6, 1, shade(c, 1.3)); R(g, 3, 5, 1, 7, shade(c, .6)); R(g, 12, 5, 1, 7, shade(c, .6)); };
  mk('beans', g => can(g, C('8a8a84'), C('9a4a2a'))); mk('snack', g => { R(g, 2, 6, 12, 5, C('b07a2a')); R(g, 2, 6, 2, 5, C('d8d2c0')); R(g, 12, 6, 2, 5, C('d8d2c0')); R(g, 5, 7, 6, 1, C('e8c85a')); });
  mk('mre', g => { R(g, 3, 3, 10, 11, C('6a6a48')); R(g, 3, 3, 10, 2, C('7f7f58')); R(g, 5, 7, 6, 1, C('2a2a22')); R(g, 5, 9, 4, 1, C('2a2a22')); });
  mk('veg', g => { R(g, 6, 5, 4, 9, C('c8662a')); R(g, 7, 12, 2, 3, C('a84e20')); R(g, 5, 2, 2, 4, C('5a8a3a')); R(g, 8, 1, 2, 5, C('6a9a44')); R(g, 10, 3, 2, 3, C('5a8a3a')); });
  mk('water', g => { R(g, 6, 1, 4, 2, C('3a6a9a')); R(g, 5, 3, 6, 11, C('8ab8d0')); R(g, 5, 7, 6, 4, C('3f78b0')); R(g, 6, 4, 1, 9, C('c8e4f0')); });
  mk('soda', g => can(g, C('a8a8a0'), C('b0302a'))); mk('bandage', g => { R(g, 3, 5, 10, 7, C('d8d2c0')); R(g, 3, 5, 10, 1, C('f0eada')); R(g, 5, 7, 6, 3, C('b8b0a0')); R(g, 7, 6, 2, 5, C('b0302a')); R(g, 6, 8, 4, 1, C('b0302a')); });
  mk('medkit', g => { R(g, 2, 4, 12, 9, C('b0302a')); R(g, 2, 4, 12, 1, C('d04a40')); R(g, 6, 2, 4, 2, C('5a1a18')); R(g, 7, 6, 2, 5, C('f0eada')); R(g, 5, 8, 6, 1, C('f0eada')); });
  mk('antib', g => { R(g, 5, 2, 6, 3, C('d8d2c0')); R(g, 4, 5, 8, 9, C('c87a2a')); R(g, 5, 8, 6, 3, C('f0eada')); R(g, 6, 9, 4, 1, C('3a6a9a')); });
  mk('pills', g => { R(g, 3, 7, 5, 3, C('d04a40')); R(g, 8, 7, 5, 3, C('f0eada')); R(g, 3, 7, 10, 1, C('ffffff')); R(g, 5, 11, 3, 2, C('3a6a9a')); });
  mk('key1', g => card(g, C('3f9a48'))); mk('key2', g => card(g, C('8a4ac0'))); mk('key3', g => card(g, C('d0a020')));
  mk('drill', g => { R(g, 2, 5, 8, 5, C('c8a020')); R(g, 10, 6, 3, 3, C('6a747c')); R(g, 13, 7, 2, 1, C('b8c0c8')); R(g, 4, 10, 3, 4, C('2a2d32')); R(g, 2, 5, 8, 1, C('e8c85a')); });
  mk('grenade', g => { R(g, 5, 5, 7, 8, C('4b5a37')); R(g, 4, 7, 9, 4, C('4b5a37')); R(g, 6, 3, 4, 2, C('6a747c')); R(g, 10, 2, 3, 2, C('b8c0c8')); R(g, 6, 6, 1, 6, C('34402a')); R(g, 9, 6, 1, 6, C('34402a')); });
  mk('molotov', g => { R(g, 6, 5, 5, 9, C('5a7a4a')); R(g, 7, 2, 3, 3, C('5a7a4a')); R(g, 7, 0, 3, 2, C('e8862c')); R(g, 8, 0, 1, 1, C('f6c84a')); R(g, 6, 9, 5, 3, C('c8a060')); });
  mk('decoy', g => { R(g, 4, 5, 8, 8, C('b0302a')); R(g, 5, 6, 6, 6, C('f0eada')); R(g, 8, 7, 1, 3, C('141116')); R(g, 8, 9, 2, 1, C('141116')); R(g, 3, 3, 3, 2, C('c8a020')); R(g, 10, 3, 3, 2, C('c8a020')); R(g, 5, 13, 1, 1, C('5a1a18')); R(g, 10, 13, 1, 1, C('5a1a18')); });
  mk('sil', g => { R(g, 1, 6, 13, 4, C('2a2d32')); R(g, 1, 6, 13, 1, C('555c64')); R(g, 14, 7, 1, 2, C('6a747c')); for (let i = 0; i < 4; i++) R(g, 3 + i * 3, 7, 1, 2, C('141116')); });
  mk('ring', g => { R(g, 5, 6, 6, 7, C('d0a020')); R(g, 6, 7, 4, 5, C('141116')); R(g, 7, 3, 2, 3, C('8ad0e0')); });
  mk('watch', g => { R(g, 6, 1, 4, 14, C('4a3322')); R(g, 4, 5, 8, 6, C('b8c0c8')); R(g, 5, 6, 6, 4, C('1c2a30')); R(g, 7, 7, 1, 2, C('e6dfd0')); });
  mk('phone', g => { R(g, 4, 2, 8, 12, C('222225')); R(g, 5, 3, 6, 9, C('34424a')); R(g, 5, 3, 3, 4, C('4a5a64')); R(g, 7, 12, 2, 1, C('555c64')); });
  mk('silver', g => { R(g, 4, 2, 1, 12, C('b8c0c8')); R(g, 3, 2, 3, 4, C('b8c0c8')); R(g, 8, 2, 2, 5, C('d0d8e0')); R(g, 8, 7, 1, 7, C('b8c0c8')); R(g, 12, 2, 1, 12, C('b8c0c8')); R(g, 11, 2, 1, 5, C('8a929a')); });
  mk('chip', g => { R(g, 2, 3, 12, 10, C('2f6a44')); R(g, 4, 5, 4, 4, C('222225')); R(g, 10, 5, 2, 2, C('d0a020')); R(g, 9, 9, 4, 1, C('d0a020')); R(g, 3, 11, 5, 1, C('8ad0a0')); });
  mk('necklace', g => { for (let i = 0; i < 7; i++) { const a = i / 6 * PI; R(g, 7.5 - cos(a) * 5, 3 + sin(a) * 8, 2, 2, C('e6dfd0')); } R(g, 7, 12, 2, 2, C('8ad0e0')); });
  mk('goldbar', g => { R(g, 2, 6, 12, 6, C('c89a1c')); R(g, 3, 5, 10, 2, C('f0cc50')); R(g, 2, 11, 12, 1, C('8a6a10')); R(g, 5, 8, 6, 1, C('8a6a10')); });
  mk('docs', g => { R(g, 3, 2, 10, 12, C('b09a55')); R(g, 4, 3, 8, 10, C('e6dfd0')); for (let i = 0; i < 4; i++) R(g, 5, 5 + i * 2, 6 - (i & 1) * 2, 1, C('555c64')); R(g, 9, 3, 2, 2, C('b0302a')); });
  mk('dogtag', g => { R(g, 5, 5, 6, 9, C('b8c0c8')); R(g, 7, 6, 2, 1, C('141116')); R(g, 6, 9, 4, 1, C('6a747c')); R(g, 6, 11, 3, 1, C('6a747c')); R(g, 7, 1, 1, 4, C('8a929a')); R(g, 9, 2, 1, 3, C('8a929a')); });
  [['armor1', '6b5a3c'], ['armor2', '5a3a20'], ['armor3', '2b384c'], ['armor4', '3a4030'], ['armor5', '2a2d32']].forEach(([k, c]) => mk(k, g => vest(g, C(c))));
  [['pack1', '87372c'], ['pack2', '4b5a37'], ['pack3', '6a6a48']].forEach(([k, c]) => mk(k, g => pack(g, C(c))));
  mk('parcel', g => { R(g, 2, 4, 12, 10, C('9a7a4a')); R(g, 2, 4, 12, 2, C('b8946a')); R(g, 7, 4, 2, 10, C('d8d2c0')); R(g, 2, 8, 12, 1, C('d8d2c0')); });
  mk('lockbox', g => { R(g, 2, 5, 12, 9, C('434b53')); R(g, 2, 5, 12, 2, C('6a747c')); R(g, 7, 8, 2, 3, C('d0a020')); R(g, 5, 3, 6, 2, C('2a2d32')); });
  mk('sample', g => { R(g, 6, 1, 4, 2, C('d8d2c0')); R(g, 6, 3, 4, 11, C('8ab8d0')); R(g, 6, 8, 4, 6, C('8a2a2a')); R(g, 7, 4, 1, 8, C('c8e4f0')); });
  mk('cash', g => { R(g, 2, 5, 12, 7, C('4a7a44')); R(g, 2, 5, 12, 1, C('6a9a5a')); R(g, 6, 6, 4, 5, C('8ab87a')); R(g, 7, 7, 2, 3, C('2f5a30')); R(g, 3, 12, 12, 1, C('2f5a30')); });
}
function iconURL(it) {
  const key = it.k === 'w' ? 'w_' + it.id : it.k === 'c' ? 'cash' : it.id; if (ICONURL[key]) return ICONURL[key];
  let c;
  if (it.k === 'w') { const s = WSPR[it.id], sc = it.id === 'fists' ? 4 : 1, w = max(s.width * sc, s.height * sc, 16); c = cv(w, w); c.g.drawImage(s, 0, 0, s.width, s.height, ((w - s.width * sc) >> 1), ((w - s.height * sc) >> 1), s.width * sc, s.height * sc); }
  else c = ICON[key] || ICON.parcel;
  return ICONURL[key] = c.toDataURL();
}
