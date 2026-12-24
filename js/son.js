'use strict';
// Tout le son est synthétisé, aucun fichier audio.
const SON = { vol: .8 };
{
  let A, out, bruit, drone, dg, df;
  const src = (len, off = 0) => { const s = A.createBufferSource(); s.buffer = bruit; s.loop = true; s.start(A.currentTime + off, Math.random() * 2); s.stop(A.currentTime + off + len); return s; };
  const env = (v, a, d, off = 0) => { const g = A.createGain(), t = A.currentTime + off; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(out); return g; };
  const filt = (type, f, q = 1) => { const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  SON.demarrer = () => {
    if (A) { A.resume(); return; }
    try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    out = A.createGain(); out.gain.value = SON.vol; const cp = A.createDynamicsCompressor(); out.connect(cp); cp.connect(A.destination);
    bruit = A.createBuffer(1, A.sampleRate * 3, A.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    dg = A.createGain(); dg.gain.value = 0; df = filt('lowpass', 180); df.connect(dg); dg.connect(out);
    drone = [41, 41.6, 61.5].map((f, i) => { const o = A.createOscillator(), g = A.createGain(); o.type = i < 2 ? 'sawtooth' : 'sine'; o.frequency.value = f; g.gain.value = .3; o.connect(g); g.connect(df); o.start(); return o; });
    const s = A.createBufferSource(), g = A.createGain(); s.buffer = bruit; s.loop = true; g.gain.value = .25; s.connect(g); g.connect(df); s.start();
  };
  SON.volume = v => { SON.vol = v; if (out) out.gain.value = v; };
  SON.ambiance = (v, f) => { if (A) { dg.gain.setTargetAtTime(v, A.currentTime, 1.5); df.frequency.setTargetAtTime(f, A.currentTime, 1.5); } };
  SON.pause = b => { if (A) b ? A.suspend() : A.resume(); };
  const pan = p => { const q = A.createStereoPanner(); q.pan.value = Math.max(-1, Math.min(1, p)); q.connect(out); return q; };
  const J = {
    sonnerie({ v = 1, p = 0 } = {}) { const q = pan(p); for (const o of [0, .5]) for (const f of [1050, 1320]) { const s = A.createOscillator(), m = A.createOscillator(), mg = A.createGain(), g = A.createGain(), t = A.currentTime + o; s.frequency.value = f; m.frequency.value = 22; mg.gain.value = .5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.11 * v, t + .02); g.gain.setValueAtTime(.11 * v, t + .36); g.gain.linearRampToValueAtTime(0, t + .42); const am = A.createGain(); am.gain.value = .5; m.connect(mg); mg.connect(am.gain); s.connect(am); am.connect(g); g.connect(q); s.start(t); m.start(t); s.stop(t + .5); m.stop(t + .5); } },
    voix() { for (let i = 0; i < 9; i++) { const t = i * .13 + Math.random() * .04, s = A.createOscillator(), b = filt('bandpass', 500 + Math.random() * 1500, 5), h = filt('highpass', 400), g = env(.22, .02, .1, t); s.type = 'sawtooth'; s.frequency.setValueAtTime(170 + Math.random() * 60, A.currentTime + t); s.frequency.linearRampToValueAtTime(150 + Math.random() * 70, A.currentTime + t + .13); s.connect(b); b.connect(h); h.connect(g); s.start(A.currentTime + t); s.stop(A.currentTime + t + .16); } const c = filt('highpass', 2600), g = env(.05, .05, 1.2); src(1.3).connect(c); c.connect(g); },
    frapper() { for (const o of [0, .22, .44]) { const b = filt('lowpass', 420, 3), g = env(.8, .002, .1, o); src(.15, o).connect(b); b.connect(g); } },
    plafond() { for (let i = 0; i < 6; i++) { const b = filt('lowpass', 130, 2), g = env(.9, .004, .2, i * .55), q = i * .55; src(.3, q).connect(b); b.connect(g); } },
    carillon(n = 1) { for (let i = 0; i < n; i++) for (const [f, v] of [[196, .3], [392, .12], [523, .07]]) { const o = A.createOscillator(), g = env(v, .005, 2.2, i * 1.1); o.frequency.value = f; o.connect(g); o.start(A.currentTime + i * 1.1); o.stop(A.currentTime + i * 1.1 + 2.4); } },
    boite() { [659, 784, 880, 784, 659, 587, 523].forEach((f, i) => { const o = A.createOscillator(), g = env(.1, .004, .7, i * .32); o.type = 'triangle'; o.frequency.value = f; o.connect(g); o.start(A.currentTime + i * .32); o.stop(A.currentTime + i * .32 + .8); }); },
    objet() { [523, 659, 784].forEach((f, i) => { const o = A.createOscillator(), g = env(.07, .01, .8, i * .12); o.frequency.value = f; o.connect(g); o.start(A.currentTime + i * .12); o.stop(A.currentTime + i * .12 + 1); }); },
    pas(k) { const f = { bois: 300, herbe: 1600, cendre: 190, pierre: 520 }[k] || 300; const b = filt(k === 'herbe' ? 'bandpass' : 'lowpass', f * (.85 + Math.random() * .3), 1.2), g = env(k === 'herbe' ? .16 : .42, .005, .13); src(.2).connect(b); b.connect(g); },
    bip() { const o = A.createOscillator(), g = env(.12, .003, .1); o.type = 'square'; o.frequency.value = 2100; o.connect(g); o.start(); o.stop(A.currentTime + .12); const p = A.createOscillator(), h = env(.12, .003, .16, .13); p.type = 'square'; p.frequency.value = 2800; p.connect(h); p.start(A.currentTime + .13); p.stop(A.currentTime + .32); },
    porte() { const b = filt('bandpass', 420, 14), g = env(.9, .15, .9); src(1.2).connect(b); b.connect(g); b.frequency.linearRampToValueAtTime(760, A.currentTime + .5); b.frequency.linearRampToValueAtTime(360, A.currentTime + 1); },
    verrou() { for (const o of [0, .11]) { const b = filt('bandpass', 1100, 4), g = env(.7, .002, .06, o); src(.1, o).connect(b); b.connect(g); } },
    vibreur() { for (const o of [0, .28]) { const n = A.createOscillator(), g = env(.16, .01, .16, o); n.type = 'square'; n.frequency.value = 145; const l = filt('lowpass', 420); n.connect(l); l.connect(g); n.start(A.currentTime + o); n.stop(A.currentTime + o + .2); } },
    cri() { for (const [f, d] of [[820, .06], [1190, -.1], [1560, .04], [2210, .08]]) { const o = A.createOscillator(), g = env(.2, .008, .75); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .7, A.currentTime); o.frequency.linearRampToValueAtTime(f * (1.25 + d), A.currentTime + .09); o.frequency.linearRampToValueAtTime(f * .55, A.currentTime + .8); const m = A.createOscillator(), mg = A.createGain(); m.frequency.value = 37 + d * 90; mg.gain.value = f * .16; m.connect(mg); mg.connect(o.frequency); o.connect(g); o.start(); m.start(); o.stop(A.currentTime + .9); m.stop(A.currentTime + .9); } const b = filt('bandpass', 2400, .8), g = env(.9, .005, .6); src(.8).connect(b); b.connect(g); J.coup(); },
    claque(p = 0) { const b = filt('lowpass', 900), g = A.createGain(), t = A.currentTime; g.gain.setValueAtTime(1.3, t); g.gain.exponentialRampToValueAtTime(.001, t + .5); src(.6).connect(b); b.connect(g); g.connect(pan(p)); const o = A.createOscillator(), h = env(.9, .002, .35); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(40, t + .3); o.connect(h); o.start(); o.stop(t + .5); },
    verre() { for (let i = 0; i < 16; i++) { const t = Math.pow(Math.random(), 2) * .7, o = A.createOscillator(), g = env(.12, .001, .12 + Math.random() * .3, t); o.type = 'triangle'; o.frequency.value = 2200 + Math.random() * 5200; o.connect(g); o.start(A.currentTime + t); o.stop(A.currentTime + t + .5); } const b = filt('highpass', 3200), g = env(.6, .001, .25); src(.4).connect(b); b.connect(g); },
    murmure(p = 0) { const q = pan(p); for (let i = 0; i < 7; i++) { const t = i * .17 + Math.random() * .06, b = filt('bandpass', 1300 + Math.random() * 2600, 3), g = A.createGain(), T = A.currentTime + t; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(.5, T + .03); g.gain.exponentialRampToValueAtTime(.001, T + .16); src(.2, t).connect(b); b.connect(g); g.connect(q); } },
    tiroir() { const b = filt('bandpass', 340, 2), g = env(.7, .06, .32); src(.5).connect(b); b.connect(g); b.frequency.linearRampToValueAtTime(620, A.currentTime + .3); J.clic(); },
    rire({ v = 1, p = 0 } = {}) { const q = pan(p); for (let i = 0; i < 5; i++) { const T = A.currentTime + i * .15, o = A.createOscillator(), g = A.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(760 - i * 40, T); o.frequency.linearRampToValueAtTime(560 - i * 35, T + .1); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(.3 * v, T + .02); g.gain.exponentialRampToValueAtTime(.001, T + .13); o.connect(g); g.connect(q); o.start(T); o.stop(T + .15); } },
    compter() { for (let i = 0; i < 3; i++) setTimeout(() => J.murmure(-.4 + i * .4), i * 700); },
    tic({ v = 1 } = {}) { const b = filt('bandpass', 2900, 6), g = env(.16 * v, .001, .03); src(.05).connect(b); b.connect(g); },
    neige() { const g = env(.5, .02, 2.2), b = filt('highpass', 900); src(2.4).connect(b); b.connect(g); },
    course() { for (let i = 0; i < 12; i++) { const t = .1 + i * .11, b = filt('lowpass', 240, 2), g = env(.25 + i * .06, .003, .1, t); src(.14, t).connect(b); b.connect(g); } },
    clic() { const b = filt('highpass', 2500), g = env(.25, .001, .03); src(.05).connect(b); b.connect(g); },
    coup() { const o = A.createOscillator(), g = env(1, .004, 1.6); o.frequency.setValueAtTime(95, A.currentTime); o.frequency.exponentialRampToValueAtTime(28, A.currentTime + .7); o.connect(g); o.start(); o.stop(A.currentTime + 1.8); const b = filt('lowpass', 220), h = env(.7, .004, .7); src(.8).connect(b); b.connect(h); },
    grondement() { const b = filt('lowpass', 95, 6), g = env(1.6, 1.1, 2.6); src(4).connect(b); b.connect(g); b.frequency.linearRampToValueAtTime(150, A.currentTime + 1.3); b.frequency.linearRampToValueAtTime(48, A.currentTime + 3.6); const o = A.createOscillator(), h = env(.35, .9, 2.4); o.type = 'sawtooth'; o.frequency.setValueAtTime(38, A.currentTime); o.frequency.linearRampToValueAtTime(29, A.currentTime + 3); const l = filt('lowpass', 160); o.connect(l); l.connect(h); o.start(); o.stop(A.currentTime + 3.6); },
    souffle() { const b = filt('bandpass', 700, 2), g = env(.4, .5, .8); src(1.5).connect(b); b.connect(g); b.frequency.linearRampToValueAtTime(260, A.currentTime + 1.3); },
    corde() { for (const f of [233, 247, 370, 392]) { const o = A.createOscillator(), g = env(.09, .01, 1.7); o.type = 'sawtooth'; o.frequency.value = f; o.frequency.linearRampToValueAtTime(f * 1.05, A.currentTime + 1.6); o.connect(g); o.start(); o.stop(A.currentTime + 1.8); } },
    coeur() { for (const o of [0, .2]) { const n = A.createOscillator(), g = env(.7, .01, .14, o); n.frequency.value = 52; n.connect(g); n.start(A.currentTime + o); n.stop(A.currentTime + o + .2); } },
  };
  SON.jouer = (n, k) => { if (A && A.state === 'running') J[n](k); };
}
