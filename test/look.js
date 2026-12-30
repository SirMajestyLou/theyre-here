// args via window.LOOK = [[name, tx, ty, ang?], ...]
const out = [];
const spots = window.LOOK || [['yard', 95, 358], ['bunker', 95, 344], ['town', 240, 383], ['city', 600, 383], ['q', 900, 383]];
for (const [name, tx, ty, ang] of spots) {
  D.P.x = tx * 16 + 8; D.P.y = ty * 16 + 8; D.P.ang = ang || 0;
  for (let i = 0; i < 12; i++) D.draw();
  await shot('look_' + name); out.push(name);
}
return out;
