D.startGame(true); await wait(2400);
for (let i = 0; i < 60; i++) D.update(1/60);
D.draw(.016); D.UI.hud(1); await shot('g1');
// walk out the bunker door and to the gate
D.IN.keys.s = true; for (let i = 0; i < 60*14; i++) { D.update(1/60); } D.IN.keys.s = false;
D.draw(.016); D.draw(.016); D.UI.hud(1); await shot('g2');
return { pl: [D.PL.x/16, D.PL.y/16], safe: D.PL.safe, z: D.ZS.length, tgt: D.PL.target && D.PL.target.label };
