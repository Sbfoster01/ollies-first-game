// =====================================================================
//  CHICKENS vs WITCHES  -  music made right in the browser
//  (no sound files: every note is played by a tiny synthesizer)
//
//  farm   - a bouncy barnyard version of "Old MacDonald" (an old folk song)
//  spooky - creepy Halloween music for the witches
//  chase  - fast music for Monkey Run
// =====================================================================
window.MUSIC = (function () {
  let ac = null, out = null, noise = null;
  let on = true, want = null, playing = null, timer = null;
  let step = 0, nextT = 0;
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // ---- turn a list of [note, length] into a per-step event list ----
  function seq(list) { const ev = []; let s = 0; for (const [n, d] of list) { if (n) ev.push([s, n, d]); s += d; } return { ev, len: s }; }
  function rep(arr, times) { let out = []; for (let i = 0; i < times; i++) out = out.concat(arr); return out; }

  // ---------------- FARM (Old MacDonald, in G) ----------------
  const G4 = 67, A4 = 69, B4 = 71, D4 = 62, E4 = 64;
  const omdA = [[G4, 2], [G4, 2], [G4, 2], [D4, 2], [E4, 2], [E4, 2], [D4, 4], [B4, 2], [B4, 2], [A4, 2], [A4, 2]];
  const farmMel = seq([].concat(
    omdA, [[G4, 6], [D4, 2]],
    omdA, [[G4, 6], [D4, 1], [D4, 1]],
    [[G4, 2], [G4, 2], [G4, 4], [D4, 1], [D4, 1], [G4, 2], [G4, 2], [G4, 2]],
    [[G4, 1], [G4, 1], [G4, 2], [G4, 1], [G4, 1], [G4, 2], [G4, 1], [G4, 1], [G4, 1], [G4, 1], [G4, 2], [G4, 2]],
    omdA, [[G4, 8]]
  ));
  const farmChords = ['G', 'C', 'D', 'G', 'G', 'C', 'D', 'G', 'G', 'D', 'G', 'G', 'G', 'C', 'D', 'G'];
  const CH = { G: [43, 59, 62, 67], C: [48, 60, 64, 67], D: [50, 57, 62, 66], Dm: [50, 62, 65, 69], Bb: [46, 58, 62, 65], Gm: [43, 58, 62, 67], A: [45, 57, 61, 64], Am: [45, 60, 64, 69], F: [41, 57, 60, 65], E: [40, 56, 59, 64] };
  function farmBar(bar, t, dt, s) {
    const c = CH[farmChords[bar % farmChords.length]];
    if (s === 0 || s === 4) note('bass', c[0] - (s === 4 ? 0 : 0) + (s === 4 ? 7 : 0), t, dt * 1.6, 0.5);
    if (s === 2 || s === 6) { note('stab', c[1], t, dt * 0.8, 0.12); note('stab', c[2], t, dt * 0.8, 0.12); note('stab', c[3], t, dt * 0.8, 0.12); }
    if (s % 2 === 1) hat(t, 0.035);
    if (s === 0 || s === 4) drum(t, 0.35, 90);
  }

  // ---------------- SPOOKY (D minor) ----------------
  const spookyChords = ['Dm', 'Bb', 'Gm', 'A'];
  const spookyArp = { Dm: [50, 53, 57, 62, 57, 53, 50, 53], Bb: [46, 50, 53, 58, 53, 50, 46, 50], Gm: [43, 46, 50, 55, 50, 46, 43, 46], A: [45, 49, 52, 57, 52, 49, 45, 49] };
  const spookyMel = seq([
    [69, 4], [74, 4], [77, 6], [76, 2], [74, 4], [70, 4], [73, 8],
    [69, 2], [74, 2], [77, 4], [82, 4], [81, 4], [79, 2], [77, 2], [76, 2], [74, 2], [76, 4], [73, 4],
    [0, 4], [74, 2], [73, 2], [74, 8], [70, 6], [69, 2], [69, 8],
    [62, 4], [65, 4], [69, 6], [68, 2], [67, 4], [65, 4], [64, 4], [61, 4]
  ]);
  function spookyBar(bar, t, dt, s) {
    const name = spookyChords[bar % 4];
    note('pluck', spookyArp[name][s], t, dt * 0.9, 0.22);
    if (s === 0) drum(t, 0.5, 60);
    if (s === 5) drum(t, 0.3, 60);
    if (s === 0 && bar % 4 === 0) note('organ', CH[name][1] - 12, t, dt * 8, 0.07);
    if (bar % 16 === 15 && s === 4) cackle(t);
  }

  // ---------------- CHASE (A minor, fast) ----------------
  const chaseChords = ['Am', 'F', 'G', 'E'];
  const chaseRiff = {
    Am: [69, 72, 76, 81, 79, 76, 72, 76], F: [69, 72, 77, 81, 79, 77, 72, 77],
    G: [67, 71, 74, 79, 77, 74, 71, 74], E: [68, 71, 76, 80, 76, 74, 71, 68]
  };
  const chaseMel = seq([
    [0, 32],
    [81, 2], [79, 2], [76, 4], [77, 2], [76, 2], [72, 4], [74, 2], [76, 2], [79, 4], [80, 6], [76, 2],
    [81, 2], [84, 2], [83, 2], [81, 2], [79, 2], [77, 2], [76, 4], [74, 2], [72, 2], [71, 4], [76, 8]
  ]);
  function chaseBar(bar, t, dt, s) {
    const name = chaseChords[bar % 4];
    const root = CH[name][0];
    note('bass', s % 2 ? root + 12 : root, t, dt * 0.8, 0.45);
    if (bar >= 0) note('blip', chaseRiff[name][s] - (bar % 8 < 4 ? 12 : 0), t, dt * 0.7, 0.06);
    hat(t, s % 2 ? 0.05 : 0.025);
    if (s === 0 || s === 4) drum(t, 0.45, 70);
    if (s === 2 || s === 6) snare(t);
  }

  const TRACKS = {
    farm: { dt: 60 / 150 / 2, bars: 16, mel: farmMel, inst: 'lead', bar: farmBar, vol: 0.16 },
    spooky: { dt: 60 / 92 / 2, bars: 16, mel: spookyMel, inst: 'theremin', bar: spookyBar, vol: 0.2 },
    chase: { dt: 60 / 168 / 2, bars: 12, mel: chaseMel, inst: 'lead', bar: chaseBar, vol: 0.15 }
  };

  // ---------------- the little synthesizer ----------------
  function env(gn, t, a, d, v) {
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(v, t + a);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function note(kind, midi, t, dur, vol) {
    const o = ac.createOscillator(), gn = ac.createGain();
    const f = mtof(midi);
    o.frequency.setValueAtTime(f, t);
    let stopAt = t + dur + 0.05;
    if (kind === 'lead') {
      o.type = 'square';
      const lfo = ac.createOscillator(), lg = ac.createGain();
      lfo.frequency.value = 5.5; lg.gain.value = f * 0.008; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(stopAt);
      env(gn, t, 0.01, dur * 0.95, vol);
    } else if (kind === 'theremin') {
      o.type = 'sine';
      o.frequency.setValueAtTime(f * 0.97, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.12);
      const lfo = ac.createOscillator(), lg = ac.createGain();
      lfo.frequency.value = 6; lg.gain.value = f * 0.022; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(stopAt);
      gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + 0.15); gn.gain.setValueAtTime(vol, t + dur * 0.7); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    } else if (kind === 'bass') {
      o.type = 'triangle'; env(gn, t, 0.005, dur, vol);
    } else if (kind === 'stab') {
      o.type = 'square'; env(gn, t, 0.005, dur, vol * 0.5);
    } else if (kind === 'pluck') {
      o.type = 'triangle'; env(gn, t, 0.004, dur * 0.8, vol);
    } else if (kind === 'organ') {
      o.type = 'sawtooth';
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
      o.connect(lp); lp.connect(gn); gn.connect(out);
      gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + 0.4); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t); o.stop(stopAt); return;
    } else if (kind === 'blip') {
      o.type = 'square'; env(gn, t, 0.003, dur * 0.6, vol);
    }
    o.connect(gn); gn.connect(out);
    o.start(t); o.stop(stopAt);
  }
  function noiseBuf() {
    if (noise) return noise;
    noise = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noise;
  }
  function hat(t, vol) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), gn = ac.createGain();
    s.buffer = noiseBuf(); f.type = 'highpass'; f.frequency.value = 7000;
    s.connect(f); f.connect(gn); gn.connect(out); env(gn, t, 0.002, 0.04, vol);
    s.start(t); s.stop(t + 0.08);
  }
  function snare(t) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), gn = ac.createGain();
    s.buffer = noiseBuf(); f.type = 'bandpass'; f.frequency.value = 1800;
    s.connect(f); f.connect(gn); gn.connect(out); env(gn, t, 0.002, 0.12, 0.14);
    s.start(t); s.stop(t + 0.2);
  }
  function drum(t, vol, base) {
    const o = ac.createOscillator(), gn = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(base * 2.2, t); o.frequency.exponentialRampToValueAtTime(base * 0.6, t + 0.15);
    o.connect(gn); gn.connect(out); env(gn, t, 0.003, 0.22, vol);
    o.start(t); o.stop(t + 0.3);
  }
  function cackle(t) {
    for (let i = 0; i < 5; i++) {
      const o = ac.createOscillator(), gn = ac.createGain();
      o.type = 'sawtooth';
      const tt = t + i * 0.13;
      o.frequency.setValueAtTime(900 - i * 40, tt); o.frequency.exponentialRampToValueAtTime(600 - i * 40, tt + 0.1);
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
      o.connect(lp); lp.connect(gn); gn.connect(out); env(gn, tt, 0.005, 0.09, 0.08);
      o.start(tt); o.stop(tt + 0.12);
    }
  }

  // ---------------- scheduler ----------------
  function tick() {
    if (!ac || !playing) return;
    const tr = TRACKS[playing];
    const total = tr.bars * 8;
    while (nextT < ac.currentTime + 0.15) {
      const s = step % total;
      const bar = Math.floor(s / 8);
      try {
        tr.bar(bar, nextT, tr.dt, s % 8);
        const mlen = tr.mel.len;
        for (const [at, n, d] of tr.mel.ev) if (at === s % mlen) note(tr.inst, n, nextT, d * tr.dt * 0.92, tr.inst === 'theremin' ? 0.16 : 0.09);
      } catch (e) { /* keep going */ }
      step++;
      nextT += tr.dt;
    }
  }
  function startPlaying(name) {
    if (!ac) return;
    stopPlaying();
    playing = name;
    out = ac.createGain();
    out.gain.setValueAtTime(0.0001, ac.currentTime);
    out.gain.exponentialRampToValueAtTime(TRACKS[name].vol, ac.currentTime + 0.6);
    out.connect(ac.destination);
    step = 0; nextT = ac.currentTime + 0.1;
    timer = setInterval(tick, 40);
    tick();
  }
  function stopPlaying() {
    clearInterval(timer); timer = null;
    if (out && ac) { const o = out; try { o.gain.cancelScheduledValues(ac.currentTime); o.gain.setValueAtTime(o.gain.value, ac.currentTime); o.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.3); } catch (e) { } setTimeout(() => { try { o.disconnect(); } catch (e) { } }, 500); }
    out = null; playing = null;
  }
  function sync() {
    const target = on && ac && want ? want : null;
    if (target === playing) return;
    if (target) startPlaying(target); else stopPlaying();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopPlaying(); else sync();
  });
  return {
    attach(ctx) { if (ac === ctx) return; ac = ctx; sync(); },
    play(name) { want = name; sync(); },
    stop() { want = null; sync(); },
    setOn(v) { on = !!v; sync(); },
    get on() { return on; },
    get track() { return playing; }
  };
})();
