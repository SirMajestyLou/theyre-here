// renders the art sheet for review: node test/sheet.mjs out.png
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const src = ['01_core', '02_gfx', '03_sprites', '04_chars'].map(f => fs.readFileSync(new URL('../src/' + f + '.js', import.meta.url), 'utf8')).join('\n');
const which = process.argv[3] || 'all';
const html = `<!DOCTYPE html><body style="margin:0;background:#3a2e25"><canvas id=c></canvas><script>${src}
buildLooks();
const S=4, out=document.getElementById('c'); out.width=1600; out.height=1500; const g=out.getContext('2d'); g.imageSmoothingEnabled=false;
const tmp=cv(400,375), t=tmp.g; t.fillStyle='#46372b'; t.fillRect(0,0,400,375);
const which='${which}';
if(which==='ground'){ const im=t.createImageData(400,375), d=new Uint32Array(im.data.buffer); const types=Object.values(G); for(let y=0;y<375;y++)for(let x=0;x<400;x++){ const k=types[(floor(x/80)+floor(y/75)*5)%types.length]; d[y*400+x]=groundColor(k,x,y);} t.putImageData(im,0,0);
  for(let m=1;m<=9;m++){ const im2=t.createImageData(40,12), d2=new Uint32Array(im2.data.buffer); for(let j=0;j<12;j++)for(let x=0;x<40;x++) d2[j*40+x]=faceColor(m,x+m*100,j,m*3); t.putImageData(im2,(m-1)*42+4,360); } }
else if(which==='chars'){ let x=2,y=2; for(const k of (location.hash==='#h'?['player','bandit','soldier','trader','crawler','screamer','armored','soldierZ']:Object.keys(LOOKS))){ for(const s of LOOKS[k]){ t.drawImage(s,x,y); x+=82; if(x>320){x=2;y+=80;} } } x=2; y+=82; for(const k in WSPR){ t.drawImage(WSPR[k],x,y); x+=WSPR[k].width+3; if(x>360){x=2;y+=14;} } }
else { let x=2,y=2,rh=0; const lo=+('${process.argv[4] || 0}'); OBJS.slice(lo).forEach(d=>{ for(let v=0;v<Math.min(d.vars,which==='objs2'?8:2);v++){ const s=d.get(v); if(x+s.width>398){x=2;y+=rh+2;rh=0;} t.drawImage(s,x,y); x+=s.width+2; rh=Math.max(rh,s.height);} }); y+=rh+4; x=2; rh=0; for(const k in DECAL){ for(const s of DECAL[k].slice(0,2)){ if(x+s.width>398){x=2;y+=rh+2;rh=0;} t.drawImage(s,x,y); x+=s.width+2; rh=Math.max(rh,s.height);} } }
g.drawImage(tmp,0,0,1600,1500); window.done=1;
</script></body>`;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const pg = await b.newPage({ viewport: { width: 1600, height: 1500 } });
pg.on('console', m => console.log('[' + m.type() + ']', m.text().slice(0, 400)));
pg.on('pageerror', e => console.log('[pageerror]', e.message, (e.stack || '').split('\n').slice(0, 4).join(' | ')));
await pg.goto('about:blank' + (process.argv[5] || '')); await pg.setContent(html); await pg.waitForFunction(() => window.done, null, { timeout: 20000 }).catch(e => console.log('timeout'));
await pg.screenshot({ path: process.argv[2] || '/tmp/sheet.png' }); await b.close();
