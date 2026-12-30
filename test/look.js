// args via window.LOOK = [[name, tx, ty, ang?], ...]
const out = [];
const spots = window.LOOK || [['yard', 864, 867], ['bunker', 864, 853], ['town', 1000, 889], ['city', 1330, 889], ['q', 1600, 889]];
for (const [name, tx, ty, ang] of spots) {
  D.P.x = tx * 16 + 8; D.P.y = ty * 16 + 8; D.P.ang = ang || 0;
  for (let i = 0; i < 12; i++) D.draw();
  await shot('look_' + name); out.push(name);
}
return out;
