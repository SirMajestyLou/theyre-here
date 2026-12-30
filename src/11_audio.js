// ===================================================================== sound: every effect and the music are synthesised here
const AU = {
  ctx: null, master: null, sfx: null, mus: null, nb: null, last: {}, live: 0, lx: 0, ly: 0, tension: 0, night: 0, safe: 0, vol: { master: .8, sfx: .9, music: .55 }, loops: {}, ok: false,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      const c = this.ctx = new AC(); this.master = c.createGain(); const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .2;
      this.master.connect(comp); comp.connect(c.destination); this.sfx = c.createGain(); this.mus = c.createGain(); this.sfx.connect(this.master); this.mus.connect(this.master);
      const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.nb = b;
      // a small feedback delay gives the music and far sounds some air
      const dl = c.createDelay(1.2), fb = c.createGain(), lp = c.createBiquadFilter(); dl.delayTime.value = .46; fb.gain.value = .42; lp.type = 'lowpass'; lp.frequency.value = 1400; dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(this.mus); this.echo = dl;
      this.ok = true; this.applyVol(); this.startMusic();
    } catch (e) { this.ok = false; }
  },
  applyVol() { if (!this.ok) return; const t = this.ctx.currentTime; this.master.gain.setTargetAtTime(this.vol.master, t, .05); this.sfx.gain.setTargetAtTime(this.vol.sfx, t, .05); this.mus.gain.setTargetAtTime(this.vol.music * .8, t, .05); },
  // out(): a gain (and panner) placed in the world relative to the listener
  out(vol, x, y, dest) {
    const c = this.ctx; let v = vol, pan = 0;
    if (x !== undefined) { const dx = x - this.lx, dy = y - this.ly, d = hypot(dx, dy); v *= 1 / (1 + (d / 150) * (d / 150)); pan = clamp(dx / 260, -1, 1); if (v < .004) return null; }
    const g = c.createGain(); g.gain.value = v;
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(dest || this.sfx); } else g.connect(dest || this.sfx);
    return g;
  },
  noise(o, dst) {
    const c = this.ctx, t = c.currentTime + (o.at || 0), s = c.createBufferSource(); s.buffer = this.nb; s.loop = true; s.playbackRate.value = o.rate || 1;
    const f = c.createBiquadFilter(); f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(o.f || 1200, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(max(30, o.f2), t + o.d); f.Q.value = o.q || .7;
    const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.v || 1, t + (o.a || .003)); g.gain.exponentialRampToValueAtTime(.0001, t + o.d);
    s.connect(f); f.connect(g); g.connect(dst); s.start(t, Math.random() * 1.5); s.stop(t + o.d + .05); this.track(s);
  },
  tone(o, dst) {
    const c = this.ctx, t = c.currentTime + (o.at || 0), s = c.createOscillator(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(o.f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(max(20, o.f2), t + o.d);
    const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.v || 1, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + o.d);
    let node = s; if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = o.q || 1; s.connect(f); node = f; }
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib; lg.gain.value = o.vibD || o.f * .04; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + o.d + .05); }
    node.connect(g); g.connect(dst); s.start(t); s.stop(t + o.d + .05); this.track(s);
  },
  track(s) { this.live++; s.onended = () => { this.live--; }; },
  play(name, x, y, vol) {
    if (!this.ok || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime, def = SFX[name]; if (!def) return;
    const gap = def.gap || .03; if (now - (this.last[name] || -9) < gap) return; if (this.live > 70 && !def.pri) return; this.last[name] = now;
    const g = this.out((vol === undefined ? 1 : vol) * (def.v || 1), x, y); if (!g) return;
    def.f(this, g, x !== undefined ? hypot(x - this.lx, y - this.ly) : 0);
  },
  // looping beds (drill, alarm) are restarted in short slices so nothing can get stuck on
  startMusic() {
    const c = this.ctx, wind = c.createBufferSource(); wind.buffer = this.nb; wind.loop = true; const wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = .6; const wg = c.createGain(); wg.gain.value = .05;
    const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = .07; lg.gain.value = 240; l.connect(lg); lg.connect(wf.frequency); l.start(); wind.connect(wf); wf.connect(wg); wg.connect(this.mus); wind.start(); this.windG = wg;
    // two slow detuned drones
    const dr = c.createGain(); dr.gain.value = .0001; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; lp.Q.value = 2; dr.connect(lp); lp.connect(this.mus); this.droneG = dr; this.droneF = lp; this.drones = [];
    for (const [f, d] of [[55, 0], [55, 7], [82.4, -5], [110, 4]]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; const og = c.createGain(); og.gain.value = f > 100 ? .12 : .3; o.connect(og); og.connect(dr); o.start(); this.drones.push(o); }
    // tension: a low pulse and a thin dissonant line that only rise when you are being hunted
    const tg = c.createGain(); tg.gain.value = .0001; tg.connect(this.mus); this.tenG = tg; const hi = c.createOscillator(); hi.type = 'triangle'; hi.frequency.value = 466.2; const hg = c.createGain(); hg.gain.value = .05; const hi2 = c.createOscillator(); hi2.type = 'sine'; hi2.frequency.value = 493.9; hi.connect(hg); hi2.connect(hg); hg.connect(tg); hi.start(); hi2.start();
    this.step = 0; this.nextT = c.currentTime + .5; this.noteT = c.currentTime + 2;
    this.timer = setInterval(() => this.musicTick(), 200);
  },
  musicTick() {
    if (!this.ok || this.ctx.state !== 'running') return; const c = this.ctx, t = c.currentTime, ten = this.tension;
    this.droneG.gain.setTargetAtTime(.2 + this.night * .08 - this.safe * .06, t, 1.5); this.droneF.frequency.setTargetAtTime(240 + ten * 520 + (1 - this.night) * 80, t, 1.2); this.tenG.gain.setTargetAtTime(ten > .15 ? ten * .5 : .0001, t, .8); this.windG.gain.setTargetAtTime(.035 + this.night * .03, t, 2);
    const root = this.night > .5 ? 51.9 : 55; for (let i = 0; i < 2; i++) this.drones[i].frequency.setTargetAtTime(root, t, 3);
    while (this.nextT < t + .4) {       // heartbeat-like pulse, faster with tension
      if (ten > .12) { const g = c.createGain(); g.gain.value = .5 * min(1, ten * 1.4); g.connect(this.mus); this.tone({ f: 58, f2: 34, d: .22, type: 'sine', v: 1, at: this.nextT - t }, g); if (this.step & 1) this.noise({ f: 2600, type: 'highpass', d: .04, v: .12 * ten, at: this.nextT - t + .14 }, g); }
      this.step++; this.nextT += lerp(.62, .3, clamp(ten, 0, 1));
    }
    if (t > this.noteT) {                // sparse, lonely notes
      const sc = [0, 3, 5, 7, 10, 12, 15], n = sc[floor(Math.random() * sc.length)], f = 220 * Math.pow(2, n / 12) * (chance(.3) ? .5 : 1) * (this.night > .5 ? .944 : 1);
      const g = c.createGain(); g.gain.value = .16 * (1 - ten * .6); g.connect(this.mus); g.connect(this.echo);
      this.tone({ f, d: 3.2, type: 'triangle', v: .5, a: .06, lp: 1500 }, g); this.tone({ f: f * 2.005, d: 1.6, type: 'sine', v: .12, a: .02 }, g);
      if (chance(.35)) this.tone({ f: f * 1.498, d: 2.6, type: 'triangle', v: .3, a: .2, lp: 1200, at: .5 }, g);
      this.noteT = t + rand(2.6, 7.5) * (1 + this.safe * .3);
    }
  }
};
const gunSnd = (lo, hi, d, body) => (A, g, dist) => { A.noise({ f: hi, f2: 500, d: d * .55, v: 1.1, type: 'lowpass' }, g); A.noise({ f: lo, f2: 90, d, v: .9, q: 1.2 }, g); A.tone({ f: body, f2: 40, d: d * .8, type: 'triangle', v: .8 }, g); if (dist < 220) A.noise({ f: 900, d: d * 2.2, v: .12, type: 'bandpass', at: .06 }, g); };
const SFX = {
  pistol: { v: .6, f: gunSnd(900, 5200, .16, 190) }, smg: { v: .5, gap: .02, f: gunSnd(1100, 5600, .12, 210) }, rifle: { v: .7, gap: .02, f: gunSnd(700, 4600, .22, 150) }, heavy: { v: .8, f: gunSnd(520, 3800, .3, 120) },
  shotgun: { v: .9, f: (A, g, d) => { gunSnd(420, 3200, .38, 95)(A, g, d); A.noise({ f: 2400, d: .09, v: .5, type: 'highpass' }, g); } }, sniper: { v: .95, f: (A, g, d) => { gunSnd(380, 4200, .5, 80)(A, g, d); A.noise({ f: 1400, f2: 300, d: .8, v: .16, type: 'bandpass', at: .1 }, g); } },
  sil: { v: .5, gap: .02, f: (A, g) => { A.noise({ f: 2400, f2: 700, d: .07, v: .6, type: 'bandpass', q: 1.4 }, g); A.tone({ f: 140, f2: 70, d: .06, v: .3 }, g); } },
  dry: { v: .4, f: (A, g) => { A.noise({ f: 3800, d: .025, v: .7, type: 'highpass' }, g); A.tone({ f: 1200, d: .02, type: 'square', v: .12 }, g); } },
  reload: { v: .45, f: (A, g) => { A.noise({ f: 2600, d: .04, v: .6, type: 'bandpass', q: 3 }, g); A.tone({ f: 420, f2: 300, d: .05, type: 'square', v: .12, at: .02 }, g); } },
  reloadEnd: { v: .5, f: (A, g) => { A.noise({ f: 1800, d: .05, v: .7, type: 'bandpass', q: 2 }, g); A.noise({ f: 3400, d: .035, v: .7, type: 'bandpass', q: 3, at: .09 }, g); A.tone({ f: 260, f2: 180, d: .06, type: 'square', v: .14, at: .09 }, g); } },
  swing: { v: .35, f: (A, g) => { A.noise({ f: 700, f2: 2600, d: .13, v: .6, type: 'bandpass', q: 1.4, a: .03 }, g); } },
  hit: { v: .6, gap: .04, f: (A, g) => { A.noise({ f: 700, f2: 180, d: .1, v: .9 }, g); A.tone({ f: 120, f2: 60, d: .09, v: .7 }, g); A.noise({ f: 1800, d: .05, v: .25, type: 'bandpass', q: 1, at: .01 }, g); } },
  hitHard: { v: .75, gap: .04, f: (A, g) => { A.noise({ f: 520, f2: 120, d: .16, v: 1 }, g); A.tone({ f: 90, f2: 42, d: .16, v: .9 }, g); A.noise({ f: 2600, d: .04, v: .3, type: 'highpass' }, g); } },
  clang: { v: .5, gap: .05, f: (A, g) => { A.tone({ f: 1400, f2: 1100, d: .16, type: 'square', v: .14, lp: 3000 }, g); A.tone({ f: 2217, d: .1, type: 'sine', v: .12 }, g); A.noise({ f: 3000, d: .04, v: .4, type: 'highpass' }, g); } },
  splat: { v: .5, gap: .05, f: (A, g) => { A.noise({ f: 900, f2: 200, d: .18, v: .8, q: 2 }, g); A.noise({ f: 300, d: .1, v: .5, at: .03 }, g); } },
  zgroan: { v: .5, gap: .25, f: (A, g) => { const f = rand(62, 96), d = rand(.7, 1.3); A.tone({ f, f2: f * rand(.7, .95), d, type: 'sawtooth', v: .5, a: .12, lp: rand(380, 620), q: 5, vib: rand(5, 9), vibD: f * .06 }, g); A.noise({ f: 500, d: d * .8, v: .1, type: 'bandpass', q: 2, a: .1 }, g); } },
  zalert: { v: .65, gap: .15, f: (A, g) => { const f = rand(110, 150); A.tone({ f, f2: f * 1.5, d: .5, type: 'sawtooth', v: .55, a: .03, lp: 900, q: 6, vib: 13, vibD: f * .1 }, g); A.noise({ f: 1100, d: .4, v: .18, type: 'bandpass', q: 2 }, g); } },
  zrun: { v: .65, gap: .2, f: (A, g) => { const f = rand(210, 260); A.tone({ f, f2: f * .6, d: .45, type: 'sawtooth', v: .5, lp: 1500, q: 4, vib: 22, vibD: f * .12 }, g); A.noise({ f: 1800, d: .35, v: .22, type: 'bandpass', q: 1.5 }, g); } },
  zbrute: { v: .85, gap: .3, f: (A, g) => { A.tone({ f: 48, f2: 36, d: 1.1, type: 'sawtooth', v: .8, a: .1, lp: 300, q: 6, vib: 6, vibD: 4 }, g); A.noise({ f: 240, d: .9, v: .3, a: .1 }, g); } },
  zcrawl: { v: .45, gap: .3, f: (A, g) => { A.noise({ f: 1500, f2: 700, d: .5, v: .4, type: 'bandpass', q: 6, a: .1 }, g); A.tone({ f: 170, f2: 120, d: .4, type: 'sawtooth', v: .2, lp: 700, vib: 30, vibD: 20 }, g); } },
  zbite: { v: .6, gap: .1, f: (A, g) => { A.noise({ f: 1400, f2: 500, d: .12, v: .7, type: 'bandpass', q: 2 }, g); A.tone({ f: 180, f2: 90, d: .12, type: 'sawtooth', v: .4, lp: 900 }, g); } },
  zdie: { v: .5, gap: .06, f: (A, g) => { const f = rand(90, 130); A.tone({ f, f2: f * .45, d: .5, type: 'sawtooth', v: .5, lp: 600, q: 3 }, g); A.noise({ f: 600, f2: 150, d: .3, v: .4, at: .1 }, g); } },
  scream: { v: 1, pri: 1, gap: .5, f: (A, g) => { for (const m of [1, 1.51, 2.03]) A.tone({ f: 620 * m, f2: 940 * m, d: 1.5, type: 'sawtooth', v: .3 / m, a: .08, lp: 4200, q: 3, vib: 17, vibD: 60 }, g); A.noise({ f: 2800, d: 1.4, v: .35, type: 'bandpass', q: 1.2, a: .1 }, g); } },
  step: { v: .16, gap: .09, f: (A, g) => { A.noise({ f: rand(300, 480), d: .06, v: .9, q: 1 }, g); } },
  stepHard: { v: .13, gap: .09, f: (A, g) => { A.noise({ f: rand(900, 1300), d: .035, v: .8, type: 'bandpass', q: 1.2 }, g); A.tone({ f: 110, d: .03, v: .3 }, g); } },
  stepGrass: { v: .13, gap: .09, f: (A, g) => { A.noise({ f: rand(1700, 2600), d: .09, v: .6, type: 'bandpass', q: .8, a: .015 }, g); } },
  stepGravel: { v: .16, gap: .09, f: (A, g) => { A.noise({ f: rand(2400, 3400), d: .07, v: .7, type: 'highpass' }, g); A.noise({ f: 700, d: .05, v: .4 }, g); } },
  stepWater: { v: .2, gap: .12, f: (A, g) => { A.noise({ f: 900, f2: 2400, d: .16, v: .7, type: 'bandpass', q: 2, a: .02 }, g); } },
  door: { v: .45, f: (A, g) => { A.tone({ f: 240, f2: 330, d: .2, type: 'sawtooth', v: .1, lp: 800, vib: 28, vibD: 30 }, g); A.noise({ f: 500, d: .07, v: .7, at: .16 }, g); } },
  doorShut: { v: .5, f: (A, g) => { A.noise({ f: 420, f2: 150, d: .12, v: 1 }, g); A.tone({ f: 100, f2: 60, d: .1, v: .6 }, g); } },
  locked: { v: .45, f: (A, g) => { A.noise({ f: 2200, d: .03, v: .6, type: 'bandpass', q: 3 }, g); A.noise({ f: 2200, d: .03, v: .6, type: 'bandpass', q: 3, at: .09 }, g); } },
  bash: { v: .8, gap: .08, f: (A, g) => { A.noise({ f: 380, f2: 110, d: .2, v: 1 }, g); A.tone({ f: 82, f2: 44, d: .2, v: 1 }, g); A.noise({ f: 1500, d: .05, v: .2, type: 'bandpass' }, g); } },
  doorBreak: { v: .9, f: (A, g) => { A.noise({ f: 900, f2: 160, d: .4, v: 1 }, g); A.tone({ f: 100, f2: 40, d: .3, v: .9 }, g); for (let i = 0; i < 5; i++) A.noise({ f: rand(1200, 2800), d: .05, v: .4, type: 'bandpass', q: 3, at: .03 + i * .04 }, g); } },
  glass: { v: .75, f: (A, g) => { A.noise({ f: 5200, d: .3, v: .8, type: 'highpass' }, g); for (let i = 0; i < 7; i++) A.tone({ f: rand(2200, 6200), d: rand(.05, .22), type: 'sine', v: .12, at: i * .025 + rand(.02) }, g); } },
  pickup: { v: .35, gap: .05, f: (A, g) => { A.tone({ f: 620, f2: 880, d: .07, type: 'triangle', v: .4 }, g); A.noise({ f: 2400, d: .05, v: .2, type: 'bandpass' }, g); } },
  cash: { v: .4, gap: .05, f: (A, g) => { A.tone({ f: 1320, d: .07, type: 'square', v: .12, lp: 4000 }, g); A.tone({ f: 1760, d: .16, type: 'square', v: .12, lp: 4000, at: .06 }, g); } },
  search: { v: .3, gap: .12, f: (A, g) => { A.noise({ f: rand(1200, 2600), d: .09, v: .5, type: 'bandpass', q: 1.5, a: .02 }, g); } },
  ui: { v: .25, f: (A, g) => { A.tone({ f: 520, d: .045, type: 'square', v: .2, lp: 2400 }, g); } }, uiBack: { v: .25, f: (A, g) => { A.tone({ f: 340, f2: 260, d: .06, type: 'square', v: .2, lp: 2000 }, g); } },
  deny: { v: .3, gap: .15, f: (A, g) => { A.tone({ f: 150, d: .09, type: 'square', v: .3, lp: 900 }, g); A.tone({ f: 120, d: .12, type: 'square', v: .3, lp: 900, at: .1 }, g); } },
  hurt: { v: .7, gap: .15, f: (A, g) => { A.tone({ f: 210, f2: 120, d: .22, type: 'sawtooth', v: .45, lp: 1100, q: 2 }, g); A.noise({ f: 500, f2: 150, d: .14, v: .8 }, g); } },
  eat: { v: .4, f: (A, g) => { for (let i = 0; i < 3; i++) A.noise({ f: 1200, f2: 500, d: .08, v: .6, type: 'bandpass', q: 2, at: i * .16 }, g); } },
  drink: { v: .4, f: (A, g) => { for (let i = 0; i < 3; i++) A.tone({ f: 300 + i * 60, f2: 520 + i * 60, d: .1, type: 'sine', v: .4, at: i * .17 }, g); } },
  heal: { v: .4, f: (A, g) => { A.noise({ f: 3000, f2: 900, d: .3, v: .4, type: 'bandpass', q: 1, a: .05 }, g); A.tone({ f: 440, f2: 660, d: .3, type: 'sine', v: .25, at: .15 }, g); } },
  alarm: { v: .7, pri: 1, gap: .2, f: (A, g) => { A.tone({ f: 980, d: .16, type: 'square', v: .3, lp: 3600 }, g); A.tone({ f: 740, d: .16, type: 'square', v: .3, lp: 3600, at: .18 }, g); } },
  beep: { v: .55, gap: .1, f: (A, g) => { for (let i = 0; i < 3; i++) A.tone({ f: 2100, d: .05, type: 'square', v: .25, lp: 5000, at: i * .09 }, g); } },
  explode: { v: 1.2, pri: 1, f: (A, g) => { A.noise({ f: 2400, f2: 60, d: 1.3, v: 1.2 }, g); A.tone({ f: 90, f2: 24, d: .9, v: 1.2 }, g); A.noise({ f: 5000, d: .12, v: .8, type: 'highpass' }, g); A.noise({ f: 300, d: 2.2, v: .25, at: .2 }, g); } },
  fire: { v: .5, gap: .3, f: (A, g) => { A.noise({ f: 900, f2: 300, d: .6, v: .6, type: 'bandpass', q: .6, a: .05 }, g); A.noise({ f: 3800, d: .04, v: .3, type: 'highpass', at: rand(.3) }, g); } },
  drill: { v: .6, gap: .1, f: (A, g) => { A.tone({ f: 190, f2: 205, d: .24, type: 'sawtooth', v: .3, lp: 2400, vib: 60, vibD: 24 }, g); A.noise({ f: 4200, d: .24, v: .3, type: 'bandpass', q: 3 }, g); } },
  key: { v: .5, f: (A, g) => { A.tone({ f: 1320, d: .08, type: 'sine', v: .3 }, g); A.tone({ f: 1980, d: .2, type: 'sine', v: .3, at: .1 }, g); A.noise({ f: 600, d: .1, v: .5, at: .3 }, g); } },
  levelup: { v: .5, f: (A, g) => { [392, 494, 587, 784].forEach((f, i) => A.tone({ f, d: .32, type: 'triangle', v: .3, at: i * .11 }, g)); } },
  quest: { v: .45, f: (A, g) => { [523, 659, 784].forEach((f, i) => A.tone({ f, d: .26, type: 'triangle', v: .3, at: i * .1 }, g)); } },
  radio: { v: .45, f: (A, g) => { A.noise({ f: 2200, d: .3, v: .4, type: 'bandpass', q: 4 }, g); A.tone({ f: 880, d: .08, type: 'square', v: .12, lp: 2600, at: .3 }, g); A.tone({ f: 660, d: .1, type: 'square', v: .12, lp: 2600, at: .42 }, g); } },
  turret: { v: .5, gap: .04, f: gunSnd(1300, 4800, .1, 240) }, thump: { v: .5, f: (A, g) => { A.tone({ f: 80, f2: 40, d: .14, v: .9 }, g); A.noise({ f: 300, d: .08, v: .5 }, g); } },
  bell: { v: .9, pri: 1, f: (A, g) => { for (const [m, v] of [[1, .5], [2.01, .3], [2.76, .22], [5.4, .1]]) A.tone({ f: 196 * m, d: 3.2 / sqrt(m), type: 'sine', v }, g); A.noise({ f: 2000, d: .03, v: .5, type: 'bandpass' }, g); } },
  die: { v: .8, pri: 1, f: (A, g) => { A.tone({ f: 196, f2: 49, d: 2.4, type: 'sawtooth', v: .4, lp: 700, q: 2 }, g); A.tone({ f: 207, f2: 52, d: 2.4, type: 'sawtooth', v: .3, lp: 700 }, g); A.noise({ f: 400, f2: 60, d: 2, v: .5 }, g); } },
  heart: { v: .5, gap: .3, f: (A, g) => { A.tone({ f: 60, f2: 40, d: .12, v: 1 }, g); A.tone({ f: 56, f2: 38, d: .14, v: .8, at: .17 }, g); } },
  throw: { v: .3, f: (A, g) => { A.noise({ f: 500, f2: 1800, d: .2, v: .5, type: 'bandpass', q: 1.2, a: .05 }, g); } },
  build: { v: .5, f: (A, g) => { for (let i = 0; i < 3; i++) { A.noise({ f: 1800, d: .04, v: .7, type: 'bandpass', q: 2, at: i * .13 }, g); A.tone({ f: 160, f2: 90, d: .06, v: .6, at: i * .13 }, g); } } }
};
const sfx = (n, x, y, v) => AU.play(n, x, y, v);
