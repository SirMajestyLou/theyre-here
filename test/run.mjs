// usage: [VW= VH= TOUCH=1 SHOT=/tmp/x.png DPR=1] node test/run.mjs '<js using D>' | file.js
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
import path from 'path';
const E = process.env, root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const touch = !!E.TOUCH;
const ctx = await b.newContext({ viewport: { width: +(E.VW || (touch ? 844 : 1280)), height: +(E.VH || (touch ? 390 : 720)) }, deviceScaleFactor: +(E.DPR || 1), hasTouch: touch, isMobile: touch });
const pg = await ctx.newPage(); let errs = 0;
pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' || m.type() === 'log') { if (m.type() !== 'log') errs++; console.log('[' + m.type() + ']', m.text().slice(0, 1200)); } });
pg.on('pageerror', e => { errs++; console.log('[pageerror]', e.message, (e.stack || '').split('\n').slice(0, 6).join(' | ')); });
await pg.exposeFunction('shot', async name => { await pg.screenshot({ path: `/tmp/${name}.png` }); return 1; });
await pg.goto('file://' + root + '/index.html' + (E.Q == null ? '?test' : E.Q));
await pg.waitForFunction(() => window.__TH, null, { timeout: 60000 });
const arg = process.argv[2] || 'return 1', src0 = arg.endsWith('.js') ? fs.readFileSync(arg, 'utf8') : arg, src = (E.LIB === '0' ? '' : fs.readFileSync(path.join(root, 'test/lib.js'), 'utf8')) + src0;
const r = await pg.evaluate(async (code) => { const D = window.__TH; window.wait = ms => new Promise(r => setTimeout(r, ms)); return await (new Function('D', 'return (async()=>{' + code + '})()'))(D); }, src);
if (E.SHOT) await pg.screenshot({ path: E.SHOT });
console.log(JSON.stringify(r, null, 1)); console.log('errors:', errs);
await b.close();
