// ===================================================================== world data, buildings and furnishing
const NT = MW * MH;
const WK = { NONE: 0, WALL: 1, WINDOW: 2, WINDOW_B: 3, DOOR: 4, DOOR_O: 5, DOOR_B: 6, FENCE: 7, FENCE_W: 8, GATE: 9, GATE_O: 10 };
const WKCOL = [0, 7, 5, 0, 7, 0, 0, 1, 1, 7, 0];   // 1 walk, 2 sight, 4 bullets
const SOLIDW = [0, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0];  // part of a full-height wall run
const W = {
  gnd: new Uint8Array(NT), wal: new Uint8Array(NT), mat: new Uint8Array(NT), bld: new Uint16Array(NT), col: new Uint8Array(NT), ocol: new Uint8Array(NT), res: new Uint8Array(NT), nonat: new Uint8Array(NT),
  objs: [], cobjs: [], cdecals: [], buildings: [null], doors: new Map(), lights: [], pois: {}, spawns: [], humans: [], ready: false
};
for (let i = 0; i < CW * CH; i++) { W.cobjs.push([]); W.cdecals.push([]); }
const RIVER_W = 10;
const riverX = ty => 1252 + round(8 * sin(ty / 61) + 5 * sin(ty / 23 + 1.3));   // the river runs north to south through the east side
const zoneAt = (tx, ty) => { const d = hypot(tx - 864, ty - 864); return d < 330 ? 1 : d < 640 ? 2 : 3; };
const gAt = (tx, ty) => W.gnd[ty * MW + tx], wAt = (tx, ty) => (tx < 0 || ty < 0 || tx >= MW || ty >= MH) ? 1 : W.wal[ty * MW + tx];
const colAt = (tx, ty) => (tx < 0 || ty < 0 || tx >= MW || ty >= MH) ? 7 : W.col[ty * MW + tx];
const recol = i => { W.col[i] = WKCOL[W.wal[i]] | W.ocol[i]; };

const setG = (x, y, t) => { if (inMap(x, y)) W.gnd[y * MW + x] = t; };
function rectG(x, y, w, h, t) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setG(x + i, y + j, t); }
function setW(x, y, kind, mat) { if (!inMap(x, y)) return; const i = y * MW + x; W.wal[i] = kind; if (mat) W.mat[i] = mat; }
function freeRect(x, y, w, h, allowRes) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j; if (!inMap(X, Y)) return false; const k = Y * MW + X; if (W.wal[k] || W.ocol[k] || (!allowRes && W.res[k]) || W.gnd[k] === G.WATER) return false; } return true; }
let OBJ_SEQ = 0;
function addObj(name, tx, ty, v, extra) {
  const d = OBJ[name]; if (!d) throw new Error('no object ' + name);
  const o = { d, tx, ty, v: (v === undefined ? 0 : v) % d.vars, x: tx * T + d.ox, y: (ty + d.h) * T, id: OBJ_SEQ++, off: false };
  if (extra) Object.assign(o, extra);
  W.objs.push(o); W.cobjs[floor(ty / CT) * CW + floor(tx / CT)].push(o);
  if (d.col || d.flat || d.use) for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) { const k = (ty + j) * MW + tx + i; if (d.col) W.ocol[k] |= d.col; W.res[k] = 1; }
  if (d.light) W.lights.push({ x: tx * T + d.light[0], y: ty * T + d.light[1], r: d.light[2], c: d.light[3], a: d.light[4], fire: !!d.fire, o });
  return o;
}
function tryObj(name, tx, ty, v, extra) { const d = OBJ[name]; if (!freeRect(tx, ty, d.w, d.h)) return null; return addObj(name, tx, ty, v, extra); }
function addDecal(name, px, py, v) { const tx = floor(px / T), ty = floor(py / T); if (!inMap(tx, ty)) return; W.cdecals[floor(ty / CT) * CW + floor(tx / CT)].push({ n: name, x: px | 0, y: py | 0, v: v | 0 }); }

// ---------------------------------------------------------------- room furnishing
// item: [object, chance or count, placement]. placement: n (north wall), w (any wall), c (centre), a (aisles), g (loose grid)
const ROOM = {
  living: { f: [G.WOOD, G.CARPR, G.CARPG], it: [['sofa', 1, 'n'], ['tv', .7, 'w'], ['armchair', .7, 'w'], ['bookshelf', .6, 'n'], ['tableS', .5, 'c'], ['plant', .5, 'w'], ['dresser', .3, 'w']], rug: .6 },
  kitchen: { f: [G.TILE, G.LINO], it: [['counter', 2, 'n'], ['fridge', 1, 'n'], ['stove', 1, 'n'], ['table', .7, 'c'], ['chair', 2, 'c'], ['trash', .5, 'w']] },
  bedroom: { f: [G.WOOD, G.CARPB, G.CARPG], it: [['bed', 1, 'n'], ['dresser', .8, 'w'], ['wardrobe', .7, 'n'], ['tableS', .5, 'w'], ['bookshelf', .3, 'n'], ['boxes', .3, 'w']], rug: .3 },
  bath: { f: [G.TILE], it: [['toilet', 1, 'n'], ['sink', 1, 'n'], ['bath', .8, 'w'], ['washer', .4, 'n']] },
  study: { f: [G.WOOD, G.CARPG], it: [['desk', 1, 'n'], ['bookshelf', 2, 'n'], ['armchair', .6, 'w'], ['filecab', .6, 'w'], ['plant', .4, 'w']], rug: .4 },
  storage: { f: [G.CONC], it: [['crate', 3, 'w'], ['boxes', 3, 'w'], ['shelf', 1, 'n'], ['barrel', 1, 'w'], ['toolbox', .5, 'w']] },
  garage: { f: [G.CONC], it: [['workbench', 1, 'n'], ['crate', 2, 'w'], ['barrel', 2, 'w'], ['tires', 1, 'w'], ['toolbox', 1, 'w'], ['shelf', 1, 'n'], ['fuel', .5, 'w']], stain: 1 },
  shop: { f: [G.LINO, G.TILE], it: [['register', 1, 'n'], ['shelf', 9, 'a'], ['vending', .6, 'n'], ['cart', 2, 'g'], ['boxes', 2, 'w']] },
  pharmacy: { f: [G.HOSP], it: [['register', 1, 'n'], ['medcab', 3, 'n'], ['shelf', 5, 'a'], ['sink', .5, 'n'], ['boxes', 1, 'w']] },
  hardware: { f: [G.CONC], it: [['register', 1, 'n'], ['shelf', 5, 'a'], ['workbench', 1, 'n'], ['toolbox', 3, 'w'], ['crate', 3, 'w'], ['barrel', 2, 'w'], ['fuel', 1, 'w']] },
  gunshop: { f: [G.CONC, G.CARPG], it: [['register', 1, 'n'], ['gunrack', 2, 'n'], ['locker', 1, 'n'], ['milcrate', 2, 'w'], ['shelf', 2, 'a'], ['mannequin', 1, 'w']] },
  clothes: { f: [G.CARPB, G.WOOD], it: [['register', 1, 'n'], ['mannequin', 4, 'g'], ['wardrobe', 3, 'n'], ['dresser', 3, 'w'], ['boxes', 2, 'w']] },
  diner: { f: [G.LINO], it: [['counter', 3, 'n'], ['fridge', 1, 'n'], ['stove', 1, 'n'], ['register', 1, 'w'], ['table', 4, 'g'], ['stool', 4, 'g'], ['chair', 5, 'g'], ['vending', .5, 'w']] },
  office: { f: [G.CARPB, G.CARPG], it: [['desk', 4, 'g'], ['filecab', 2, 'n'], ['chair', 2, 'g'], ['plant', 1, 'w'], ['bookshelf', 1, 'n'], ['vending', .3, 'n'], ['boxes', 1, 'w']] },
  lobby: { f: [G.TILE, G.CARPR], it: [['desk', 1, 'n'], ['sofa', 1, 'w'], ['plant', 2, 'w'], ['vending', .5, 'n'], ['bench', 1, 'w']] },
  vault: { f: [G.METAL], it: [['safe', 4, 'n'], ['safe', 2, 'w'], ['locker', 1, 'n'], ['duffel', 1, 'c']], lock: 3 },
  armory: { f: [G.METAL, G.CONC], it: [['gunrack', 3, 'n'], ['milcrate', 3, 'w'], ['locker', 2, 'n'], ['safe', 1, 'w']], lock: 2 },
  stock: { f: [G.CONC], it: [['crate', 3, 'w'], ['shelf', 2, 'n'], ['boxes', 3, 'w'], ['safe', .7, 'n'], ['medcab', .5, 'n']], lock: 1 },
  cells: { f: [G.CONC], it: [['bed', 2, 'n'], ['toilet', 1, 'n'], ['locker', 1, 'w']] },
  ward: { f: [G.HOSP], it: [['hospbed', 4, 'n'], ['medcab', 1, 'n'], ['sink', 1, 'w'], ['chair', 2, 'w'], ['trash', 1, 'w']], gore: 1 },
  surgery: { f: [G.HOSP], it: [['hospbed', 1, 'c'], ['medcab', 2, 'n'], ['sink', 1, 'n'], ['locker', 1, 'n'], ['safe', .5, 'w']], gore: 1, lock: 2 },
  medstore: { f: [G.HOSP], it: [['medcab', 5, 'n'], ['shelf', 2, 'a'], ['fridge', 1, 'n'], ['safe', 1, 'w'], ['boxes', 2, 'w']], lock: 2 },
  ware: { f: [G.CONC], it: [['bigcrate', 8, 'g'], ['crate', 8, 'g'], ['shelf', 5, 'a'], ['barrel', 5, 'w'], ['boxes', 4, 'g'], ['fuel', 2, 'w'], ['toolbox', 1, 'w']], pallets: 1, stain: 1 },
  factory: { f: [G.CONC, G.METAL], it: [['machine', 5, 'g'], ['workbench', 2, 'n'], ['barrel', 4, 'w'], ['crate', 4, 'g'], ['locker', 2, 'n'], ['fuel', 2, 'w'], ['toolbox', 2, 'w']], stain: 1 },
  barn: { f: [G.DIRT], it: [['hay', 4, 'g'], ['crate', 3, 'w'], ['barrel', 3, 'w'], ['workbench', 1, 'n'], ['toolbox', 1, 'w']] },
  cabin: { f: [G.DWOOD], it: [['bed', 1, 'n'], ['table', 1, 'c'], ['chair', 2, 'c'], ['stove', 1, 'n'], ['crate', 2, 'w'], ['dresser', 1, 'w'], ['gunrack', .35, 'n']], rug: .5 },
  shack: { f: [G.WOOD, G.DIRT], it: [['bed', .7, 'n'], ['armchair', .6, 'w'], ['sofa', .4, 'n'], ['crate', 2, 'w'], ['barrel', 1, 'w'], ['dresser', .6, 'n'], ['boxes', 1, 'w']] },
  class: { f: [G.LINO], it: [['desk', 1, 'n'], ['sdesk', 9, 'g'], ['bookshelf', 1, 'n'], ['locker', 1, 'w']] },
  nave: { f: [G.DWOOD], it: [['pew', 10, 'a'], ['bookshelf', 1, 'n'], ['tableS', 1, 'n']], rug: 1 },
  barracks: { f: [G.CONC], it: [['bed', 6, 'n'], ['locker', 3, 'n'], ['milcrate', 2, 'w'], ['table', 1, 'c'], ['chair', 2, 'c']] },
  command: { f: [G.CONC, G.METAL], it: [['desk', 3, 'n'], ['server', 3, 'n'], ['filecab', 2, 'w'], ['table', 1, 'c'], ['safe', 1, 'w'], ['locker', 1, 'n']] },
  lab: { f: [G.HOSP, G.METAL], it: [['desk', 3, 'n'], ['server', 2, 'n'], ['medcab', 2, 'n'], ['fridge', 1, 'n'], ['sink', 1, 'w'], ['filecab', 1, 'w'], ['hospbed', 1, 'c']], gore: 1 },
  servers: { f: [G.METAL], it: [['server', 8, 'a'], ['desk', 1, 'n'], ['safe', 1, 'w']], lock: 3 },
  hangar: { f: [G.CONC], it: [['milcrate', 5, 'g'], ['bigcrate', 4, 'g'], ['barrel', 4, 'w'], ['fuel', 3, 'w'], ['workbench', 2, 'n'], ['locker', 2, 'n']], stain: 1 },
  apt: { f: [G.WOOD, G.CARPR, G.CARPB], it: [['bed', 1, 'n'], ['sofa', .7, 'n'], ['counter', 1, 'n'], ['fridge', .8, 'n'], ['tv', .5, 'w'], ['dresser', .7, 'w'], ['tableS', .5, 'c'], ['toilet', .4, 'w']], rug: .3 },
  hall: { f: [G.TILE, G.WOOD], it: [['plant', 1, 'w'], ['bench', .5, 'w'], ['trash', .5, 'w']] },
  den: { f: [G.CONC, G.WOOD], it: [['sofa', 1, 'n'], ['table', 1, 'c'], ['milcrate', 2, 'w'], ['crate', 3, 'w'], ['bed', 2, 'n'], ['locker', 1, 'n'], ['gunrack', 1, 'n'], ['safe', .6, 'w']] }
};
// building kinds: size limits, walls, roofs, and how rooms are handed out
const BT = {
  house: { mat: [MAT.SIDING, MAT.SIDING, MAT.BRICK], roof: ['shingleR', 'shingleG', 'shingleB'], maxR: 7, rooms: ['living', 'kitchen', 'bedroom', 'bath', 'bedroom', 'study', 'storage'], z: 3 },
  shack: { mat: [MAT.CORR, MAT.RUSTY], imat: MAT.CORR, roof: ['corr', 'corrR'], maxR: 9, rooms: ['shack', 'storage', 'shack'], z: 2 },
  cabin: { mat: [MAT.LOG], imat: MAT.LOG, roof: ['shingleR', 'corrR'], maxR: 12, rooms: ['cabin', 'storage'], z: 1 },
  barn: { mat: [MAT.BARN], imat: MAT.BARN, roof: ['corrR', 'corr'], maxR: 30, rooms: ['barn'], z: 2 },
  garage: { mat: [MAT.BRICK, MAT.CORR], imat: MAT.CONC, roof: ['flat', 'corr'], maxR: 12, rooms: ['garage', 'storage', 'office'], z: 3 },
  grocery: { mat: [MAT.BRICK, MAT.CONC], roof: ['flat'], maxR: 22, minR: 5, rooms: ['shop', 'stock', 'storage', 'office'], lockRoom: 'stock', z: 6 },
  pharmacy: { mat: [MAT.CONC, MAT.BRICK], roof: ['flat'], maxR: 14, minR: 5, rooms: ['pharmacy', 'stock', 'office'], lockRoom: 'stock', z: 4 },
  hardware: { mat: [MAT.BRICK, MAT.CORR], roof: ['flat', 'corr'], maxR: 16, minR: 5, rooms: ['hardware', 'stock', 'storage'], lockRoom: 'stock', z: 4 },
  gunshop: { mat: [MAT.BRICK], roof: ['flat'], maxR: 12, minR: 5, rooms: ['gunshop', 'armory', 'office'], lockRoom: 'armory', z: 5 },
  clothes: { mat: [MAT.BRICK, MAT.SIDING], roof: ['flat'], maxR: 14, rooms: ['clothes', 'storage'], z: 3 },
  diner: { mat: [MAT.BRICK, MAT.SIDING], roof: ['flat', 'shingleR'], maxR: 16, rooms: ['diner', 'kitchen', 'storage'], z: 5 },
  office: { mat: [MAT.CONC, MAT.BRICK], roof: ['flat'], maxR: 9, rooms: ['lobby', 'office', 'office', 'office', 'storage', 'office', 'bath', 'office'], z: 6 },
  apartment: { mat: [MAT.BRICK, MAT.CONC], roof: ['flat'], maxR: 6, rooms: ['hall', 'apt', 'apt', 'apt', 'bath', 'apt', 'kitchen', 'apt'], z: 8 },
  bank: { mat: [MAT.CONC], imat: MAT.PLASTER, roof: ['flat'], maxR: 12, minR: 5, rooms: ['lobby', 'vault', 'office', 'office'], lockRoom: 'vault', z: 5 },
  police: { mat: [MAT.BRICK, MAT.CONC], roof: ['flat'], maxR: 9, minR: 5, rooms: ['lobby', 'armory', 'cells', 'office', 'office', 'storage', 'cells'], lockRoom: 'armory', z: 7 },
  warehouse: { mat: [MAT.CORR, MAT.RUSTY, MAT.BRICK], imat: MAT.CORR, roof: ['corr', 'corrR'], maxR: 26, minR: 6, rooms: ['ware', 'office', 'stock', 'storage'], lockRoom: 'stock', z: 7 },
  factory: { mat: [MAT.BRICK, MAT.CORR], imat: MAT.CONC, roof: ['corr', 'flat'], maxR: 22, minR: 6, rooms: ['factory', 'ware', 'office', 'storage'], z: 8 },
  school: { mat: [MAT.BRICK], roof: ['flat'], maxR: 10, rooms: ['hall', 'class', 'class', 'class', 'office', 'bath', 'class', 'storage'], z: 9 },
  church: { mat: [MAT.BRICK, MAT.SIDING], roof: ['shingleG', 'shingleR'], maxR: 30, rooms: ['nave', 'study'], z: 5 },
  hospital: { mat: [MAT.CONC], roof: ['flat'], maxR: 10, minR: 5, rooms: ['lobby', 'ward', 'ward', 'medstore', 'surgery', 'ward', 'office', 'ward', 'bath', 'storage', 'ward', 'lab'], lockRoom: 'medstore', lock2: 'surgery', z: 16 },
  barracks: { mat: [MAT.CONC], imat: MAT.CONC, roof: ['corr', 'flat'], maxR: 14, rooms: ['barracks', 'barracks', 'storage', 'bath'], z: 6 },
  armory: { mat: [MAT.CONC], imat: MAT.CONC, roof: ['flat'], maxR: 12, minR: 5, rooms: ['hangar', 'armory', 'armory'], lockRoom: 'armory', lock2: 'armory', z: 5 },
  command: { mat: [MAT.CONC], imat: MAT.CONC, roof: ['flat'], maxR: 10, minR: 5, rooms: ['command', 'servers', 'office', 'armory', 'barracks'], lockRoom: 'servers', lock2: 'armory', z: 6 },
  lab: { mat: [MAT.STEEL], imat: MAT.STEEL, roof: ['flat'], maxR: 10, minR: 5, rooms: ['lobby', 'lab', 'lab', 'servers', 'medstore', 'lab', 'office', 'vault', 'storage', 'lab'], lockRoom: 'servers', lock2: 'vault', lock3: 'medstore', z: 14 },
  hangar: { mat: [MAT.CORR], imat: MAT.CORR, roof: ['corr'], maxR: 30, rooms: ['hangar', 'office'], z: 5 },
  den: { mat: [MAT.CORR, MAT.BRICK], imat: MAT.CORR, roof: ['corrR'], maxR: 12, rooms: ['den', 'storage', 'den'], z: 0 },
  station: { mat: [MAT.BRICK, MAT.SIDING], roof: ['flat'], maxR: 14, rooms: ['shop', 'storage'], z: 3 },
  bunker: { mat: [MAT.CONC], imat: MAT.CONC, roof: ['bunker'], maxR: 30, rooms: [], z: 0 }
};
const LOCKTIER = { stock: 1, armory: 2, medstore: 2, surgery: 2, vault: 3, servers: 3 };

// carve one building. side: which wall carries the front door (0 north, 1 east, 2 south, 3 west)
function mkBuilding(x, y, w, h, type, side, r, o = {}) {
  const bt = BT[type], id = W.buildings.length, zone = zoneAt(x, y);
  const b = { id, x, y, w, h, type, zone, rooms: [], roof: r.pick(bt.roof), mat: o.mat || r.pick(bt.mat), imat: bt.imat || MAT.PLASTER, alpha: 1, seed: r.int(1, 99999), doors: [], zCount: bt.z };
  W.buildings.push(b);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (y + j) * MW + x + i; W.bld[k] = id; W.gnd[k] = G.CONC; W.wal[k] = 0; W.res[k] = 0; }
  for (let i = 0; i < w; i++) { setW(x + i, y, WK.WALL, b.mat); setW(x + i, y + h - 1, WK.WALL, b.mat); }
  for (let j = 0; j < h; j++) { setW(x, y + j, WK.WALL, b.mat); setW(x + w - 1, y + j, WK.WALL, b.mat); }
  const minR = bt.minR || 4, maxR = bt.maxR, doorSet = new Set(), idoors = [];
  const split = (rc, depth) => {
    const canV = rc.w >= minR * 2 + 1, canH = rc.h >= minR * 2 + 1;
    const big = rc.w > maxR || rc.h > maxR || (depth < 1 && bt.rooms.length > 1 && (canV || canH) && r.chance(.75));
    if (!big || (!canV && !canH)) { b.rooms.push(rc); return; }
    const vert = canV && (!canH || rc.w > rc.h * 1.15 || (rc.w >= rc.h * .85 && r.chance(.5)));
    for (let tries = 0; tries < 8; tries++) {
      if (vert) {
        const sx = r.int(rc.x + minR, rc.x + rc.w - minR - 1);
        if (doorSet.has((rc.y - 1) * MW + sx) || doorSet.has((rc.y + rc.h) * MW + sx)) continue;
        for (let j = 0; j < rc.h; j++) setW(sx, rc.y + j, WK.WALL, b.imat);
        const dy = r.int(rc.y + 1, rc.y + rc.h - 2); doorSet.add(dy * MW + sx); idoors.push([sx, dy]);
        split({ x: rc.x, y: rc.y, w: sx - rc.x, h: rc.h }, depth + 1); split({ x: sx + 1, y: rc.y, w: rc.x + rc.w - sx - 1, h: rc.h }, depth + 1); return;
      } else {
        const sy = r.int(rc.y + minR, rc.y + rc.h - minR - 1);
        if (doorSet.has(sy * MW + rc.x - 1) || doorSet.has(sy * MW + rc.x + rc.w)) continue;
        for (let i = 0; i < rc.w; i++) setW(rc.x + i, sy, WK.WALL, b.imat);
        const dx = r.int(rc.x + 1, rc.x + rc.w - 2); doorSet.add(sy * MW + dx); idoors.push([dx, sy]);
        split({ x: rc.x, y: rc.y, w: rc.w, h: sy - rc.y }, depth + 1); split({ x: rc.x, y: sy + 1, w: rc.w, h: rc.y + rc.h - sy - 1 }, depth + 1); return;
      }
    }
    b.rooms.push(rc);
  };
  if (o.rooms) for (const rc of o.rooms) b.rooms.push(rc); else split({ x: x + 1, y: y + 1, w: w - 2, h: h - 2 }, 0);
  const roomAt = (tx, ty) => b.rooms.find(q => tx >= q.x && tx < q.x + q.w && ty >= q.y && ty < q.y + q.h);
  // front and back doors
  const extDoor = (sd, kind, lock) => {
    const cands = [];
    if (sd === 0 || sd === 2) { const wy = sd === 0 ? y : y + h - 1, iy = sd === 0 ? y + 1 : y + h - 2; for (let i = 2; i < w - 2; i++) if (!W.wal[iy * MW + x + i] && W.wal[wy * MW + x + i] === WK.WALL && !doorSet.has(iy * MW + x + i)) cands.push([x + i, wy, x + i, iy, x + i, sd === 0 ? y - 1 : y + h]); }
    else { const wx = sd === 3 ? x : x + w - 1, ix = sd === 3 ? x + 1 : x + w - 2; for (let j = 2; j < h - 2; j++) if (!W.wal[(y + j) * MW + ix] && W.wal[(y + j) * MW + wx] === WK.WALL && !doorSet.has((y + j) * MW + ix)) cands.push([wx, y + j, ix, y + j, sd === 3 ? x - 1 : x + w, y + j]); }
    if (!cands.length) return null;
    cands.sort((p, q) => abs(p[0] + p[1] - (x + w / 2 + y + h / 2)) - abs(q[0] + q[1] - (x + w / 2 + y + h / 2)));
    const c = cands[o.centerDoor ? 0 : r.int(0, min(2, cands.length - 1))];
    setW(c[0], c[1], kind, b.mat); doorSet.add(c[1] * MW + c[0]);
    const dr = { x: c[0], y: c[1], ext: true, side: sd, lock: lock || 0, hp: 100, b: id, ox: c[4], oy: c[5] }; W.doors.set(c[1] * MW + c[0], dr); b.doors.push(dr);
    W.res[c[3] * MW + c[2]] = 1; if (inMap(c[4], c[5])) W.res[c[5] * MW + c[4]] = 1;
    return dr;
  };
  if (!o.noDoor) {
    const kind = () => r.weighted([[WK.DOOR, 6], [WK.DOOR_O, 2.5], [WK.DOOR_B, 1.5]]);
    b.front = extDoor(side, o.doorKind || kind(), o.lock) || extDoor((side + 2) & 3, kind()) || extDoor((side + 1) & 3, kind()) || extDoor((side + 3) & 3, kind());
    if (w * h > 110 && r.chance(.6) && !o.oneDoor) extDoor((side + 2) & 3, kind());
    if (w * h > 400 && !o.oneDoor) extDoor((side + 1) & 3, kind());
  }
  // room kinds: the room behind the front door takes the first kind in the list
  const entry = b.front ? roomAt(b.front.x + [0, -1, 0, 1][b.front.side], b.front.y + [1, 0, -1, 0][b.front.side]) : b.rooms[0];
  for (const rc of b.rooms) { rc.deg = 0; rc.door = null; }
  const ilinks = [];
  for (const [dx, dy] of idoors) { const vertical = W.wal[(dy - 1) * MW + dx] && W.wal[(dy + 1) * MW + dx] && SOLIDW[W.wal[(dy - 1) * MW + dx]] && SOLIDW[W.wal[(dy + 1) * MW + dx]]; const a = vertical ? roomAt(dx - 1, dy) : roomAt(dx, dy - 1), c = vertical ? roomAt(dx + 1, dy) : roomAt(dx, dy + 1); if (a) { a.deg++; a.door = [dx, dy]; } if (c) { c.deg++; c.door = [dx, dy]; } ilinks.push([dx, dy, a, c, vertical]); }
  const list = bt.rooms.slice(); let others = b.rooms.filter(q => q !== entry);
  if (entry) entry.type = o.entry || list.shift();
  const lockKinds = [bt.lockRoom, bt.lock2, bt.lock3].filter(Boolean);
  for (const lk of lockKinds) { const leaf = others.filter(q => q.deg === 1 && !q.type).sort((p, q) => p.w * p.h - q.w * q.h)[0]; if (leaf) { leaf.type = lk; leaf.lock = LOCKTIER[lk] || 1; const i = list.indexOf(lk); if (i >= 0) list.splice(i, 1); } }
  others = others.filter(q => !q.type); others.sort((p, q) => q.w * q.h - p.w * p.h);
  let li = 0; const pool = list.filter(t => !lockKinds.includes(t));
  for (const rc of others) { rc.type = pool.length ? pool[li++ % pool.length] : (entry ? entry.type : 'storage'); }
  const small = b.rooms.filter(q => q.type !== 'bath' && q !== entry && !q.lock && q.w * q.h <= 20); if (bt.rooms.includes('bath') && !b.rooms.some(q => q.type === 'bath') && small.length) small[0].type = 'bath';
  // interior doors
  for (const [dx, dy, a, c] of ilinks) {
    const lk = (a && a.lock && a.deg === 1) ? a.lock : (c && c.lock && c.deg === 1) ? c.lock : 0;
    const kind = lk ? WK.DOOR : r.weighted([[WK.DOOR, 4], [WK.DOOR_O, 5], [WK.DOOR_B, 1.2]]);
    setW(dx, dy, kind, b.imat); const dr = { x: dx, y: dy, ext: false, lock: lk, hp: lk ? 400 : 60, b: id }; W.doors.set(dy * MW + dx, dr); b.doors.push(dr);
    for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!W.wal[(dy + ay) * MW + dx + ax]) W.res[(dy + ay) * MW + dx + ax] = 1;
    if (lk) b.lock = max(b.lock || 0, lk);
  }
  // a back door that happens to open into a locked room takes the same lock, or the keycard would be pointless
  for (const dr of b.doors) { if (!dr.ext || dr === b.front || dr.lock) continue; const rm = roomAt(dr.x + [0, -1, 0, 1][dr.side], dr.y + [1, 0, -1, 0][dr.side]), lk = o.lock || (rm && rm.lock); if (lk) { dr.lock = lk; dr.hp = 400; setW(dr.x, dr.y, WK.DOOR, b.mat); } }
  // windows (never into a locked room)
  const win = (wx, wy, ix, iy) => { const k = wy * MW + wx; if (W.wal[k] !== WK.WALL || W.wal[iy * MW + ix]) return; const rm = roomAt(ix, iy); if (!rm || rm.lock) return; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const kk = W.wal[(wy + ay) * MW + wx + ax]; if (kk >= WK.WINDOW && kk <= WK.DOOR_B) return; } setW(wx, wy, r.chance(.22 + zone * .06) ? WK.WINDOW_B : WK.WINDOW, b.mat); };
  if (!o.noWin && b.mat !== MAT.STEEL) {
    const stepW = type === 'warehouse' || type === 'barn' || type === 'hangar' ? 6 : 3;
    for (let i = 2 + r.int(0, 1); i < w - 2; i += stepW + r.int(0, 1)) { win(x + i, y, x + i, y + 1); win(x + i, y + h - 1, x + i, y + h - 2); }
    for (let j = 2 + r.int(0, 1); j < h - 2; j += stepW + r.int(0, 1)) { win(x, y + j, x + 1, y + j); win(x + w - 1, y + j, x + w - 2, y + j); }
  }
  if (!o.empty) for (const rc of b.rooms) furnish(b, rc, r);
  return b;
}
// keeps every reserved tile (door fronts) and every placed container reachable
function roomOpen(rc, extra) {
  const w = rc.w, h = rc.h, seen = new Uint8Array(w * h), q = []; let start = -1, need = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (rc.y + j) * MW + rc.x + i; if (W.ocol[k] & 1) seen[j * w + i] = 2; else if (W.res[k] && !(W.ocol[k])) { need++; if (start < 0) start = j * w + i; } }
  if (start < 0) return true;
  seen[start] = 1; q.push(start); let got = 0;
  while (q.length) { const c = q.pop(), cx = c % w, cy = (c / w) | 0; if (W.res[(rc.y + cy) * MW + rc.x + cx]) got++; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + ax, ny = cy + ay; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const n = ny * w + nx; if (!seen[n]) { seen[n] = 1; q.push(n); } } }
  if (got < need) return false;
  if (extra) { let ok = false; for (let j = -1; j <= extra.h && !ok; j++) for (let i = -1; i <= extra.w && !ok; i++) { if ((i < 0 || i >= extra.w) === (j < 0 || j >= extra.h)) continue; const nx = extra.x - rc.x + i, ny = extra.y - rc.y + j; if (nx >= 0 && ny >= 0 && nx < w && ny < h && seen[ny * w + nx] === 1) ok = true; } if (!ok) return false; }
  return true;
}
function placeIn(b, rc, name, mode, r) {
  const d = OBJ[name]; if (d.w > rc.w || d.h > rc.h) return null;
  const spots = [];
  if (mode === 'n' || mode === 'w') for (let i = 0; i <= rc.w - d.w; i++) spots.push([rc.x + i, rc.y, 3]);
  if (mode === 'w') { for (let j = 0; j <= rc.h - d.h - 1; j++) { spots.push([rc.x, rc.y + j, 1]); spots.push([rc.x + rc.w - d.w, rc.y + j, 1]); } }
  if (mode === 'c') for (let k = 0; k < 6; k++) spots.push([rc.x + r.int(1, max(1, rc.w - d.w - 1)), rc.y + r.int(1, max(1, rc.h - d.h - 2)), 1]);
  if (mode === 'g') for (let k = 0; k < 10; k++) spots.push([rc.x + r.int(0, rc.w - d.w), rc.y + r.int(1, max(1, rc.h - d.h - 1)), 1]);
  for (let t = spots.length - 1; t > 0; t--) { const j = r.int(0, t); const s = spots[t]; spots[t] = spots[j]; spots[j] = s; }
  if (mode === 'w') { for (const sp of spots) sp[3] = sp[2] + (r() - .5) * 2.4; spots.sort((p, q) => q[3] - p[3]); }   // keys first: a random comparator makes sort call it an unpredictable number of times
  for (let t = 0; t < min(spots.length, 14); t++) {
    const [sx, sy] = spots[t]; if (sx < rc.x || sy < rc.y || sx + d.w > rc.x + rc.w || sy + d.h > rc.y + rc.h) continue;
    if (!freeRect(sx, sy, d.w, d.h)) continue;
    if (sy + d.h === rc.y + rc.h && d.up < 12 && d.h < 2) continue;                 // low things vanish behind the south wall
    const ob = addObj(name, sx, sy, r.int(0, d.vars - 1), { b: b.id, rt: rc.type, lock: rc.lock || 0 });
    if (!d.col || roomOpen(rc, d.cont ? { x: sx, y: sy, w: d.w, h: d.h } : null)) return ob;
    removeObj(ob);
  }
  return null;
}
function removeObj(o) {
  const d = o.d; for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) { const k = (o.ty + j) * MW + o.tx + i; W.ocol[k] = 0; W.res[k] = 0; }
  let a = W.cobjs[floor(o.ty / CT) * CW + floor(o.tx / CT)]; a.splice(a.indexOf(o), 1); W.objs.splice(W.objs.indexOf(o), 1);
  if (d.light) { const i = W.lights.findIndex(l => l.o === o); if (i >= 0) W.lights.splice(i, 1); }
}
function furnish(b, rc, r) {
  const def = ROOM[rc.type]; if (!def) return;
  const fl = r.pick(def.f); rectG(rc.x, rc.y, rc.w, rc.h, fl); rc.floor = fl;
  // doorways take the floor of the room they open into
  for (const it of def.it) {
    const [name, n, mode] = it;
    if (mode === 'a') {
      const d = OBJ[name]; let placed = 0;
      for (let yy = rc.y + 2; yy + d.h < rc.y + rc.h - 1 && placed < n; yy += d.h + 2) {
        let run = 0;
        for (let xx = rc.x + 1; xx + d.w <= rc.x + rc.w - 1 && placed < n;) {
          if (run === 3) { run = 0; xx += 2; continue; }
          if (freeRect(xx, yy, d.w, d.h)) { const ob = addObj(name, xx, yy, r.int(0, d.vars - 1), { b: b.id, rt: rc.type, lock: rc.lock || 0 }); if (roomOpen(rc, d.cont ? { x: xx, y: yy, w: d.w, h: d.h } : null)) placed++; else removeObj(ob); }
          run++; xx += d.w;
        }
      }
      continue;
    }
    const cnt = n >= 1 ? max(1, round(n * clamp(rc.w * rc.h / 42, .5, 2.4) * (n > 1 ? r.range(.6, 1.1) : 1))) : (r.chance(n) ? 1 : 0);
    for (let k = 0; k < cnt; k++) placeIn(b, rc, name, mode, r);
  }
  const cx = (rc.x + rc.w / 2) * T, cy = (rc.y + rc.h / 2) * T;
  if (def.rug && rc.w >= 6 && rc.h >= 5 && r.chance(def.rug)) addDecal('rug', cx - 30, cy - 14, r.int(0, 3));
  if (def.pallets) for (let k = 0; k < rc.w * rc.h / 60; k++) addDecal('pallet', (rc.x + r.range(1, rc.w - 3)) * T, (rc.y + r.range(1, rc.h - 3)) * T, r.int(0, 1));
  if (def.stain) for (let k = 0; k < rc.w * rc.h / 50; k++) addDecal('oil', (rc.x + r.range(0, rc.w - 2)) * T, (rc.y + r.range(0, rc.h - 2)) * T, r.int(0, 2));
  const gore = (def.gore ? .9 : .28) + b.zone * .08;
  for (let k = 0; k < rc.w * rc.h / 34; k++) if (r.chance(gore)) addDecal(r.chance(.6) ? 'blood' : 'bloodS', (rc.x + r.range(0, rc.w - 1.6)) * T, (rc.y + r.range(.2, rc.h - 1.4)) * T, r.int(0, 5));
  if (r.chance(.25 + b.zone * .08)) addDecal(r.chance(.5) ? 'debris' : 'paper', (rc.x + r.range(0, rc.w - 1.5)) * T, (rc.y + r.range(.3, rc.h - 1.2)) * T, r.int(0, 3));
  if (r.chance(.1 + b.zone * .04)) addDecal('bones', (rc.x + r.range(0, rc.w - 1.5)) * T, (rc.y + r.range(.5, rc.h - 1.2)) * T, r.int(0, 2));
}
