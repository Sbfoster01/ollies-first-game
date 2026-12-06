// =====================================================================
//  CHICKENS vs WITCHES  -  game engine
//  (creatures and levels are in data.js)
// =====================================================================
(function () {
  'use strict';
  const D = window.GAME_DATA;
  const DEF = D.DEFENDERS, ATK = D.ATTACKERS;
  const $ = (s) => document.querySelector(s);
  const rand = (a, b) => a + Math.random() * (b - a);
  const randi = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const COLS = 9, LANES = 5;           // 9 squares long, 5 lanes
  const STRIP_IN = 0.6, STRIP_COOP = 0.6; // spooky woods strip + coop strip
  const ALONG = COLS + STRIP_IN + STRIP_COOP;

  // ------------------------------------------------------------------
  //  Save game
  // ------------------------------------------------------------------
  const SAVE_KEY = 'chickens-vs-witches-v1';
  const defaults = () => ({ adv: 0, witch: 0, unlockAll: false, sound: true, best: {} });
  let memorySave = null;
  function loadSave() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { s = memorySave; }
    s = Object.assign(defaults(), s || {});
    if (!s.best || typeof s.best !== 'object') s.best = {};
    return s;
  }
  let S = loadSave();
  function save() {
    memorySave = S;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* private mode: keep in memory */ }
  }

  // ------------------------------------------------------------------
  //  Sound (tiny made-up beeps, no files needed)
  // ------------------------------------------------------------------
  const Sound = {
    ctx: null, lastShoot: 0,
    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    },
    tone(freq, dur, type, vol, slide) {
      if (!S.sound || !this.ctx) return;
      try {
        const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = type || 'square';
        o.frequency.setValueAtTime(freq, t);
        if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
        g.gain.setValueAtTime(vol || 0.06, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(this.ctx.destination);
        o.start(t); o.stop(t + dur + 0.02);
      } catch (e) { /* ignore */ }
    },
    play(n) {
      if (!S.sound || !this.ctx) return;
      const T = (f, d, ty, v, s, delay) => delay ? setTimeout(() => this.tone(f, d, ty, v, s), delay) : this.tone(f, d, ty, v, s);
      switch (n) {
        case 'plant': T(520, .12, 'triangle', .1, 260); break;
        case 'collect': T(880, .08, 'sine', .1); T(1320, .1, 'sine', .08, 0, 60); break;
        case 'shoot': {
          const now = performance.now(); if (now - this.lastShoot < 110) return; this.lastShoot = now;
          T(760, .05, 'square', .02, -350); break;
        }
        case 'hit': T(220, .05, 'square', .025, -80); break;
        case 'chomp': T(170, .22, 'sawtooth', .08, -110); break;
        case 'boom': T(130, .5, 'sawtooth', .14, -95); T(80, .5, 'square', .08, -30, 40); break;
        case 'cluck': T(900, .05, 'square', .045, -420); T(820, .06, 'square', .045, -420, 90); break;
        case 'witch': T(500, .4, 'sine', .07, 600); T(700, .3, 'sine', .05, -300, 250); break;
        case 'win': [523, 659, 784, 1047].forEach((f, i) => T(f, .2, 'triangle', .1, 0, i * 130)); break;
        case 'lose': [400, 330, 260, 200].forEach((f, i) => T(f, .25, 'sawtooth', .06, 0, i * 180)); break;
        case 'bonk': T(320, .1, 'square', .08, -160); break;
        case 'oops': T(300, .25, 'sawtooth', .06, -120); break;
        case 'jump': T(420, .14, 'triangle', .07, 420); break;
        case 'ouch': T(260, .28, 'sawtooth', .08, -150); break;
        case 'puck': T(1100, .04, 'square', .05); break;
        case 'gone': T(400, .15, 'triangle', .05, -250); break;
      }
    }
  };

  // ------------------------------------------------------------------
  //  Emoji pictures (drawn once, then reused)
  // ------------------------------------------------------------------
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla","EmojiOne Color",sans-serif';
  const spriteCache = new Map();
  function sprite(emoji, size) {
    size = Math.max(8, Math.round(size));
    const key = emoji + '|' + size;
    let c = spriteCache.get(key);
    if (c) return c;
    if (spriteCache.size > 600) spriteCache.clear();
    c = document.createElement('canvas');
    const pad = Math.ceil(size * 0.3);
    c.width = c.height = size + pad * 2;
    const x = c.getContext('2d');
    x.font = Math.round(size * 0.84) + 'px ' + EMOJI_FONT;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(emoji, c.width / 2, c.height / 2 + size * 0.05);
    spriteCache.set(key, c);
    return c;
  }
  // draw an emoji centred on x,y.  o: {alpha, rot, sx, sy}
  function drawEmoji(ctx, emoji, x, y, size, o) {
    const c = sprite(emoji, size * DPR);
    const w = c.width / DPR, h = c.height / DPR;
    if (!o) { ctx.drawImage(c, x - w / 2, y - h / 2, w, h); return; }
    ctx.save();
    ctx.translate(x, y);
    if (o.rot) ctx.rotate(o.rot);
    if (o.sx || o.sy) ctx.scale(o.sx || 1, o.sy || 1);
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    ctx.drawImage(c, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  let DPR = Math.min(2.5, window.devicePixelRatio || 1);

  // ------------------------------------------------------------------
  //  Screens, popups and menus
  // ------------------------------------------------------------------
  const renderers = {};
  let current = null; // the thing running in the game loop
  function show(id) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    if (id !== 'play' && id !== 'runner' && id !== 'whack') { current = null; Whack.stop(); }
    if (renderers[id]) renderers[id]();
  }
  document.addEventListener('pointerdown', () => Sound.init(), { capture: true });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) { Sound.play('cluck'); show(b.dataset.go); }
  });

  function modal(html, buttons) {
    const m = $('#modal');
    m.innerHTML = html + '<div class="btns"></div>';
    const bb = m.querySelector('.btns');
    buttons.forEach(([label, cls, fn]) => {
      const b = document.createElement('button');
      b.className = 'big-btn ' + (cls || 'green');
      b.textContent = label;
      b.onclick = () => { hideModal(); Sound.play('cluck'); if (fn) fn(); };
      bb.appendChild(b);
    });
    $('#overlay').classList.remove('hidden');
  }
  function hideModal() { $('#overlay').classList.add('hidden'); }
  function modalOpen() { return !$('#overlay').classList.contains('hidden'); }
  let bannerTimer = null;
  function banner(text, big, ms) {
    const b = $('#banner');
    b.textContent = text;
    b.className = 'banner' + (big ? ' big' : '');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => b.classList.add('hidden'), ms || 2600);
  }
  function hideBanner() { clearTimeout(bannerTimer); $('#banner').classList.add('hidden'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function pic(d) { return d.emoji + (d.badge ? '<small>' + d.badge + '</small>' : ''); }

  function unlockedFlock() {
    if (S.unlockAll) return Object.keys(DEF);
    const list = D.STARTING_FLOCK.slice();
    for (let i = 0; i < S.adv && i < D.LEVELS.length; i++) {
      const u = D.LEVELS[i].unlock;
      if (u && DEF[u] && !list.includes(u)) list.push(u);
    }
    return list;
  }

  // title screen floaty emojis
  (function decorateTitle() {
    const bg = document.querySelector('#title .float-bg');
    const ems = ['🐔', '🥔', '🕷️', '🦃', '🧟', '🦖', '🧙‍♀️', '🐣', '🦆', '🏒', '🦍', '🥔', '🦉', '🎃'];
    ems.forEach((e, i) => {
      const s = document.createElement('span');
      s.textContent = e;
      s.style.left = (4 + (i * 37) % 90) + '%';
      s.style.top = (5 + (i * 53) % 88) + '%';
      s.style.animationDelay = (-i * 0.7) + 's';
      bg.appendChild(s);
    });
  })();

  renderers.levels = function () {
    const grid = $('#levelGrid');
    grid.innerHTML = '';
    D.LEVELS.forEach((L, i) => {
      const open = S.unlockAll || i <= S.adv;
      const done = i < S.adv;
      const b = document.createElement('button');
      b.className = 'level-card' + (L.night ? ' night' : '') + (open ? '' : ' locked');
      const reward = L.unlock && DEF[L.unlock] ? 'Win: ' + DEF[L.unlock].emoji : (L.boss ? 'Boss! 👑' : '');
      b.innerHTML = '<span class="num">Level ' + (i + 1) + '</span>' +
        '<span class="big">' + (open ? (L.boss ? '👑' : L.night ? '🌙' : '☀️') : '🔒') + '</span>' +
        '<span class="nm">' + esc(L.name) + '</span>' +
        '<span class="num">' + (open ? reward : '') + '</span>' +
        (done ? '<span class="star">⭐</span>' : '');
      if (open) b.onclick = () => { Sound.play('cluck'); startAdventure(i); };
      grid.appendChild(b);
    });
  };

  renderers.witchlevels = function () {
    const grid = $('#witchGrid');
    grid.innerHTML = '';
    D.WITCH_LEVELS.forEach((L, i) => {
      const open = S.unlockAll || i <= S.witch;
      const done = i < S.witch;
      const b = document.createElement('button');
      b.className = 'level-card' + (open ? '' : ' locked');
      b.innerHTML = '<span class="num">Night ' + (i + 1) + '</span>' +
        '<span class="big">' + (open ? (i === D.WITCH_LEVELS.length - 1 ? '👑' : '🧙‍♀️') : '🔒') + '</span>' +
        '<span class="nm">' + esc(L.name) + '</span>' + (done ? '<span class="star">⭐</span>' : '');
      if (open) b.onclick = () => { Sound.play('witch'); startWitchLevel(i); };
      grid.appendChild(b);
    });
  };

  const MINIS = [
    { id: 'run', emoji: '🦍', name: 'Monkey Run', desc: 'Shh! The chickens and the big monkeys have a secret plan. Run, jump and slide away from the witches!' },
    { id: 'whack', emoji: '🔨', name: 'Whack-a-Witch', desc: 'Bonk the baddies popping out of the holes. Don\'t bonk the chickens!' },
    { id: 'hockey', emoji: '🏒', name: 'Zombie Hockey Night', desc: 'A whole team of zombie hockey players skates in. Can the flock stop the slap shots?' },
    { id: 'delivery', emoji: '🚚', name: 'Chicken Delivery', desc: 'Free chickens arrive on the delivery truck. No potatoes needed, but you get what you get!' },
    { id: 'dino', emoji: '🦖', name: 'Dino Stampede', desc: 'Only dinosaurs (chicken cousins!) and turkeys. Lots of potatoes, lots of zombies.' },
    { id: 'spiders', emoji: '🕸️', name: 'Spider Storm', desc: 'Hundreds of skittery spiders! Chickens LOVE eating bugs.' },
    { id: 'endless', emoji: '♾️', name: 'Endless Coop', desc: 'The witches never stop coming. How many waves can you last?' }
  ];
  renderers.minis = function () {
    const list = $('#miniList');
    list.innerHTML = '';
    MINIS.forEach((m) => {
      const b = document.createElement('button');
      b.className = 'mini-card';
      const best = S.best[m.id];
      const bestTxt = best ? (m.id === 'endless' ? 'Best: wave ' + best : m.id === 'run' || m.id === 'whack' ? 'Best: ' + best + ' points' : 'Won! ⭐') : '';
      b.innerHTML = '<span class="big">' + m.emoji + '</span><span><b>' + esc(m.name) + '</b><span class="d">' + esc(m.desc) + '</span>' +
        (bestTxt ? '<br><span class="best">' + bestTxt + '</span>' : '') + '</span>';
      b.onclick = () => { Sound.play('cluck'); startMini(m.id); };
      list.appendChild(b);
    });
  };

  let bookTab = 'flock';
  renderers.book = function () {
    document.querySelectorAll('#book .tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === bookTab));
    const list = $('#bookList');
    list.innerHTML = '';
    if (bookTab === 'flock') {
      const have = unlockedFlock();
      Object.keys(DEF).forEach((id) => {
        const d = DEF[id];
        const known = have.includes(id);
        const lvl = D.LEVELS.findIndex((L) => L.unlock === id);
        const div = document.createElement('div');
        div.className = 'book-item' + (known ? '' : ' locked');
        div.innerHTML = '<div class="pic">' + pic(d) + '</div><div><h3>' + (known ? esc(d.name) : '???') + '</h3>' +
          '<p>' + (known ? esc(d.desc) : 'Win Level ' + (lvl + 1) + ' to meet this chicken friend!') + '</p>' +
          (known ? '<div class="stats">Costs ' + d.cost + ' 🥔' + (d.kind === 'wall' ? ' · Super tough' : '') + '</div>' : '') + '</div>';
        list.appendChild(div);
      });
      const fact = document.createElement('p');
      fact.className = 'sub';
      fact.textContent = '🦖 Did you know? Chickens are cousins of the dinosaurs! That\'s why dinos are in the flock.';
      list.appendChild(fact);
    } else {
      Object.keys(ATK).forEach((id) => {
        const d = ATK[id];
        const div = document.createElement('div');
        div.className = 'book-item';
        const tough = d.hp + (d.shield || 0);
        div.innerHTML = '<div class="pic">' + pic(d) + '</div><div><h3>' + esc(d.name) + '</h3><p>' + esc(d.desc) + '</p>' +
          '<div class="stats">Toughness ' + tough + ' · Speed ' + (d.speed >= 0.4 ? 'FAST' : d.speed >= 0.2 ? 'medium' : 'slow') + '</div></div>';
        list.appendChild(div);
      });
    }
  };
  document.querySelectorAll('#book .tab').forEach((t) => t.addEventListener('click', () => { bookTab = t.dataset.tab; renderers.book(); }));

  renderers.settings = function () {
    $('#setSound').textContent = S.sound ? '🔊 Sound: On' : '🔇 Sound: Off';
    $('#setUnlock').textContent = S.unlockAll ? '🔒 Go back to normal unlocking' : '🔓 Unlock everything';
  };
  $('#setSound').onclick = () => { S.sound = !S.sound; save(); renderers.settings(); Sound.play('cluck'); };
  $('#setUnlock').onclick = () => { S.unlockAll = !S.unlockAll; save(); renderers.settings(); Sound.play('collect'); };
  $('#setReset').onclick = () => {
    modal('<div class="big">🗑️</div><h2>Start over?</h2><p>This erases all your levels and best scores.</p>', [
      ['Yes, start over', 'orange', () => { const snd = S.sound; S = defaults(); S.sound = snd; save(); renderers.settings(); }],
      ['No, keep it!', 'green', null]
    ]);
  };

  // ------------------------------------------------------------------
  //  THE BATTLE (lane defense, also used for Be the Witch + mini games)
  // ------------------------------------------------------------------
  const canvas = $('#board');
  const ctx = canvas.getContext('2d');
  const wrap = $('#boardWrap');
  let B = null; // current battle
  const L = { W: 0, H: 0, cell: 40, ox: 0, oy: 0, land: false, bg: null };

  function layoutBoard() {
    DPR = Math.min(2.5, window.devicePixelRatio || 1);
    const W = wrap.clientWidth, H = wrap.clientHeight;
    if (!W || !H) return;
    L.W = W; L.H = H;
    L.land = W > H;
    L.cell = L.land ? Math.min(W / ALONG, H / LANES) : Math.min(W / LANES, H / ALONG);
    const bw = L.land ? L.cell * ALONG : L.cell * LANES;
    const bh = L.land ? L.cell * LANES : L.cell * ALONG;
    L.ox = (W - bw) / 2; L.oy = (H - bh) / 2;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    if (B) buildBackground();
  }
  // game position (lane, y) -> screen pixels.  y=0 is where monsters come in, y=COLS is the coop.
  function toPx(lane, y) {
    if (L.land) return [L.ox + (STRIP_COOP + COLS - y) * L.cell, L.oy + (lane + 0.5) * L.cell];
    return [L.ox + (lane + 0.5) * L.cell, L.oy + (STRIP_IN + y) * L.cell];
  }
  function fromPx(px, py) {
    if (L.land) return { lane: Math.floor((py - L.oy) / L.cell), y: STRIP_COOP + COLS - (px - L.ox) / L.cell };
    return { lane: Math.floor((px - L.ox) / L.cell), y: (py - L.oy) / L.cell - STRIP_IN };
  }
  function rectFor(lane, y0, y1) {
    if (L.land) return [L.ox + (STRIP_COOP + COLS - y1) * L.cell, L.oy + lane * L.cell, (y1 - y0) * L.cell, L.cell];
    return [L.ox + lane * L.cell, L.oy + (STRIP_IN + y0) * L.cell, L.cell, (y1 - y0) * L.cell];
  }

  function buildBackground() {
    const c = document.createElement('canvas');
    c.width = canvas.width; c.height = canvas.height;
    const g = c.getContext('2d');
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    const night = B.cfg.night;
    g.fillStyle = night ? '#162a22' : '#2b5a22';
    g.fillRect(0, 0, L.W, L.H);
    for (let lane = 0; lane < LANES; lane++) {
      const active = B.lanes.has(lane);
      for (let col = 0; col < COLS; col++) {
        const [x, y, w, h] = rectFor(lane, col, col + 1);
        const odd = (lane + col) % 2;
        if (active) g.fillStyle = night ? (odd ? '#2e5146' : '#284a40') : (odd ? '#7ccb4f' : '#6dbc43');
        else g.fillStyle = night ? (odd ? '#3b3226' : '#352c21') : (odd ? '#b08a57' : '#a47f4e');
        g.fillRect(x, y, w + 0.5, h + 0.5);
      }
    }
    // spooky woods strip (where monsters come from)
    let [x, y, w, h] = rectFor(0, -STRIP_IN, 0);
    if (L.land) h = L.cell * LANES; else w = L.cell * LANES;
    const grd = L.land ? g.createLinearGradient(x + w, 0, x, 0) : g.createLinearGradient(0, y, 0, y + h);
    grd.addColorStop(0, night ? '#0d0a1f' : '#3a2457'); grd.addColorStop(1, night ? '#24173d' : '#5d3b7d');
    g.fillStyle = grd; g.fillRect(x, y, w, h);
    for (let lane = 0; lane < LANES; lane++) {
      const [tx, ty] = toPx(lane, -STRIP_IN / 2);
      drawEmojiTo(g, lane % 2 ? '🌲' : (night ? '🌙' : '🌳'), tx, ty, L.cell * 0.5, 0.55);
    }
    // the coop strip
    [x, y, w, h] = rectFor(0, COLS, COLS + STRIP_COOP);
    if (L.land) h = L.cell * LANES; else w = L.cell * LANES;
    g.fillStyle = '#b5472f'; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,255,255,.18)';
    for (let i = 0; i < 12; i++) {
      if (L.land) g.fillRect(x, y + i * h / 12, w, 2); else g.fillRect(x + i * w / 12, y, 2, h);
    }
    // grid lines
    g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 1;
    for (let lane = 0; lane <= LANES; lane++) {
      const [ax, ay] = toPx(lane - 0.5, 0), [bx, by] = toPx(lane - 0.5, COLS);
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
    }
    L.bg = c;
  }
  function drawEmojiTo(g, emoji, x, y, size, alpha) {
    const c = sprite(emoji, size * DPR);
    g.save(); g.globalAlpha = alpha == null ? 1 : alpha;
    g.drawImage(c, x - c.width / DPR / 2, y - c.height / DPR / 2, c.width / DPR, c.height / DPR);
    g.restore();
  }
  new ResizeObserver(() => { layoutBoard(); }).observe(wrap);
  window.addEventListener('resize', () => { layoutBoard(); Runner.resize(); });

  // ----- waves -----
  function weighted(types, pool) {
    let total = 0; types.forEach((t) => total += pool[t] || 1);
    let r = Math.random() * total;
    for (const t of types) { r -= pool[t] || 1; if (r <= 0) return t; }
    return types[0];
  }
  function makeWave(pool, budget, big) {
    const types = Object.keys(pool).filter((t) => ATK[t]);
    const list = [];
    let left = budget, guard = 0;
    while (left > 0 && guard++ < 300) {
      const ok = types.filter((t) => ATK[t].points <= left);
      const t = ok.length ? weighted(ok, pool) : types.reduce((a, b) => (ATK[a].points <= ATK[b].points ? a : b));
      list.push(t);
      left -= Math.max(1, ATK[t].points);
    }
    return { list, big: !!big };
  }
  function buildWaves(cfg) {
    const waves = [];
    for (let i = 0; i < cfg.waves; i++) {
      const last = i === cfg.waves - 1;
      let budget = Math.round(cfg.base + cfg.grow * i);
      if (last) budget = Math.round(budget * 2);
      const w = makeWave(cfg.pool, budget, last);
      if (last && cfg.boss) w.list.push(cfg.boss);
      waves.push(w);
    }
    return waves;
  }
  const ENDLESS_INTRO = [['witch', 0], ['spider', 1], ['broomwitch', 3], ['pumpkinwitch', 5], ['zombie', 6], ['hockey', 8], ['giantspider', 10], ['bigzombie', 13]];
  function endlessWave(i) {
    const pool = {};
    ENDLESS_INTRO.forEach(([t, w]) => { if (i >= w) pool[t] = 2; });
    const big = (i + 1) % 5 === 0;
    let budget = Math.round(2 + i * 1.5);
    if (big) budget *= 2;
    const w = makeWave(pool, budget, big);
    if ((i + 1) % 15 === 0) w.list.push('grandwitch');
    return w;
  }

  // ----- starting a battle -----
  function startAdventure(i) {
    const Lv = D.LEVELS[i];
    startBattle({
      mode: 'defend', title: 'Level ' + (i + 1) + ': ' + Lv.name, night: !!Lv.night, lanes: Lv.lanes,
      cards: unlockedFlock(), startPotatoes: Lv.startPotatoes || 50, sky: !Lv.night,
      waves: buildWaves(Lv), firstWave: Lv.firstWave || 18, tip: Lv.tip, introEmoji: Lv.boss ? '👑' : Lv.night ? '🌙' : '☀️',
      retry: () => startAdventure(i),
      onWin: () => {
        let newFriend = null;
        if (i >= S.adv) { S.adv = i + 1; save(); if (Lv.unlock && !S.unlockAll) newFriend = DEF[Lv.unlock]; }
        else if (Lv.unlock) newFriend = null;
        const last = i === D.LEVELS.length - 1;
        let html = '<div class="big">' + (last ? '🏆' : '🎉') + '</div><h2>' + (last ? 'You beat the Grand Witch!' : 'Coop saved!') + '</h2>';
        if (last) html += '<p>The magic potatoes are safe! The whole flock is doing a happy chicken dance. 🐔💃</p><p>Now try <b>Be the Witch</b> and see if you can sneak in yourself! 😉</p>';
        if (newFriend) html += '<p>You got a new chicken friend!</p><div class="big">' + newFriend.emoji + '</div><p><b>' + esc(newFriend.name) + '</b><br>' + esc(newFriend.desc) + '</p>';
        const btns = [];
        if (!last) btns.push(['Next level ➡️', 'green', () => startAdventure(i + 1)]);
        else btns.push(['🧙‍♀️ Be the Witch', 'purple', () => show('witchlevels')]);
        btns.push(['Back to levels', 'orange', () => show('levels')]);
        modal(html, btns);
      }
    });
  }
  function startWitchLevel(i) {
    const Lv = D.WITCH_LEVELS[i];
    startBattle({
      mode: 'witch', title: 'Night ' + (i + 1) + ': ' + Lv.name, night: true, lanes: [0, 1, 2, 3, 4],
      cards: Lv.cards, magic: Lv.magic, time: Lv.time, layout: Lv.layout, tip: Lv.tip, introEmoji: '🧙‍♀️',
      retry: () => startWitchLevel(i),
      onWin: () => {
        if (i >= S.witch) { S.witch = i + 1; save(); }
        const last = i === D.WITCH_LEVELS.length - 1;
        modal('<div class="big">' + (last ? '👑' : '🧙‍♀️🥔') + '</div><h2>' + (last ? 'Witch Queen!' : 'You got in!') + '</h2><p>' +
          (last ? 'You snuck into the biggest coop of all. Mwa-ha-ha... the potatoes are YOURS!' : 'Your monster snuck into the coop and grabbed the magic potatoes!') + '</p>',
          last ? [['Back to menu', 'purple', () => show('witchlevels')]] :
            [['Next night ➡️', 'purple', () => startWitchLevel(i + 1)], ['Back', 'orange', () => show('witchlevels')]]);
      }
    });
  }
  function startMini(id) {
    const all = Object.keys(DEF);
    const winMini = (name) => () => {
      S.best[id] = 1; save();
      modal('<div class="big">🎉</div><h2>You did it!</h2><p>' + name + ' complete. The coop is safe!</p>', [
        ['Play again', 'green', () => startMini(id)], ['Mini games', 'orange', () => show('minis')]]);
    };
    if (id === 'run') return Runner.start();
    if (id === 'whack') return Whack.start();
    const base = { mode: 'defend', lanes: [0, 1, 2, 3, 4], retry: () => startMini(id), backTo: 'minis' };
    if (id === 'hockey') {
      const cfg = { pool: { hockey: 5, zombie: 2, witch: 1 }, waves: 6, base: 3, grow: 1.1 };
      startBattle(Object.assign(base, { title: '🏒 Zombie Hockey Night', night: true, cards: all, startPotatoes: 350, sky: false,
        waves: buildWaves(cfg), firstWave: 15, introEmoji: '🏒', tip: 'A whole zombie hockey team is skating in! Watch out for the slap shots. 🏒', onWin: winMini('Zombie Hockey Night') }));
    } else if (id === 'delivery') {
      const cfg = { pool: { witch: 3, spider: 2, broomwitch: 2, pumpkinwitch: 2, zombie: 2, hockey: 1 }, waves: 6, base: 3, grow: 1.5 };
      startBattle(Object.assign(base, { title: '🚚 Chicken Delivery', conveyor: true, cards: all.filter((c) => c !== 'hen'), startPotatoes: 0, sky: false,
        waves: buildWaves(cfg), firstWave: 14, introEmoji: '🚚', tip: 'No potatoes this time! Free chickens arrive on the delivery truck. Tap one, then tap a square.', onWin: winMini('Chicken Delivery') }));
    } else if (id === 'dino') {
      const cfg = { pool: { zombie: 3, bigzombie: 1, hockey: 2, witch: 1 }, waves: 6, base: 5, grow: 2 };
      startBattle(Object.assign(base, { title: '🦖 Dino Stampede', cards: ['hen', 'turkey', 'raptor', 'longneck', 'popchick'], startPotatoes: 600, sky: true, skyRate: 4,
        waves: buildWaves(cfg), firstWave: 16, introEmoji: '🦖', tip: 'Only dino cousins today! Chomp-a-sauruses gobble, Stomp-a-sauruses stomp. Lots of potatoes fall from the sky!', onWin: winMini('Dino Stampede') }));
    } else if (id === 'spiders') {
      const cfg = { pool: { spider: 6, giantspider: 1 }, waves: 6, base: 4, grow: 1.8 };
      startBattle(Object.assign(base, { title: '🕸️ Spider Storm', cards: all, startPotatoes: 300, sky: true,
        waves: buildWaves(cfg), firstWave: 22, spawnGap: 0.7, introEmoji: '🕷️', tip: 'SO many spiders! They are fast, so set up quickly.', onWin: winMini('Spider Storm') }));
    } else if (id === 'endless') {
      startBattle(Object.assign(base, { title: '♾️ Endless Coop', cards: all, startPotatoes: 150, sky: true, endless: true, firstWave: 18, introEmoji: '♾️',
        tip: 'The witches never stop! Every 5th wave is a big one. How far can you get?' }));
    }
  }

  function startBattle(cfg) {
    show('play');
    hideBanner();
    const witch = cfg.mode === 'witch';
    B = {
      cfg, witch,
      lanes: new Set(cfg.lanes),
      grid: Array.from({ length: LANES }, () => Array(COLS).fill(null)),
      enemies: [], shots: [], pickups: [], fx: [],
      rollers: [], cur: witch ? cfg.magic : cfg.startPotatoes,
      time: 0, sel: null, speed: 1, paused: true, over: false,
      waves: cfg.waves || [], waveIdx: -1, waveStart: 0, nextWaveT: cfg.firstWave || 18, queue: [],
      cool: {}, skyT: 6, conv: [], convT: 1, timeLeft: cfg.time || 0, magicT: 0, shake: 0, endT: -1
    };
    for (let lane = 0; lane < LANES; lane++) B.rollers[lane] = (!witch && B.lanes.has(lane)) ? { state: 'idle', y: COLS + STRIP_COOP / 2 } : null;
    if (witch && cfg.layout) {
      cfg.layout.forEach((row, lane) => {
        for (let col = 0; col < COLS && col < row.length; col++) {
          const id = D.DEFENDER_CODES[row[col]];
          if (id) addDefender(id, lane, col, true);
        }
      });
    }
    $('#hudTitle').textContent = cfg.title;
    $('#curIcon').textContent = witch ? '🔮' : '🥔';
    $('#btnSpeed').textContent = '▶️';
    layoutBoard();
    buildBackground();
    buildCards();
    updateHud();
    current = Battle;
    const tip = '<div class="big">' + (cfg.introEmoji || '🐔') + '</div><h2>' + esc(cfg.title) + '</h2><p>' + esc(cfg.tip || '') + '</p>' +
      (!witch && L.land === false ? '<p class="small">Tip: turn your phone sideways for the left-to-right view!</p>' : '');
    modal(tip, [[witch ? "Let's get sneaky! 🧙‍♀️" : "Let's go! 🐔", witch ? 'purple' : 'green', () => {
      B.paused = false;
      banner(witch ? 'Sneak in before sunrise!' : 'Ready... set... CLUCK!', false, 1800);
      Sound.play(witch ? 'witch' : 'cluck');
    }]]);
  }

  // ----- cards -----
  function buildCards() {
    const el = $('#cards');
    el.innerHTML = '';
    const add = (key, d, cls, cost, onTap) => {
      const b = document.createElement('button');
      b.className = 'card ' + (cls || '');
      b.dataset.key = key;
      b.innerHTML = '<span class="e">' + pic(d) + '</span><span class="c">' + cost + '</span><span class="cool"></span>';
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); onTap(); });
      el.appendChild(b);
      return b;
    };
    if (B.witch) {
      B.cfg.cards.forEach((id) => add(id, ATK[id], 'witchcard', ATK[id].magic + '🔮', () => select({ type: 'atk', id })));
    } else if (B.cfg.conveyor) {
      B.conv.forEach((id, i) => add('c' + i, DEF[id], '', 'FREE', () => select({ type: 'def', id, conv: i })));
      if (!B.conv.length) {
        const p = document.createElement('div');
        p.style.cssText = 'color:#fff;font-weight:800;padding:8px;align-self:center';
        p.textContent = '🚚 Chickens on the way...';
        el.appendChild(p);
      }
      add('shoo', { emoji: '👋' }, 'tool', 'Shoo', () => select({ type: 'shoo' }));
    } else {
      B.cfg.cards.forEach((id) => add(id, DEF[id], '', DEF[id].cost, () => select({ type: 'def', id })));
      add('shoo', { emoji: '👋' }, 'tool', 'Shoo', () => select({ type: 'shoo' }));
    }
    refreshCards();
  }
  function selKey(sel) { if (!sel) return null; if (sel.type === 'shoo') return 'shoo'; if (sel.conv != null) return 'c' + sel.conv; return sel.id; }
  function select(sel) {
    if (!B || B.over) return;
    if (selKey(B.sel) === selKey(sel)) { B.sel = null; refreshCards(); return; }
    if (sel.type === 'def' && sel.conv == null) {
      const d = DEF[sel.id];
      if (B.cur < d.cost) { flashCur(); setHint('Not enough potatoes for ' + d.name + ' yet!'); return; }
      if ((B.cool[sel.id] || 0) > 0) { setHint(d.name + ' is getting ready...'); return; }
    }
    if (sel.type === 'atk') {
      const a = ATK[sel.id];
      if (B.cur < a.magic) { flashCur(); setHint('Not enough magic for ' + a.name + ' yet!'); return; }
    }
    B.sel = sel;
    Sound.play('cluck');
    refreshCards();
  }
  function flashCur() { const p = $('#curPill'); p.classList.remove('flash'); void p.offsetWidth; p.classList.add('flash'); Sound.play('oops'); }
  let hintText = '', hintTimer = 0;
  function setHint(t, secs) { hintText = t; hintTimer = secs || 2.2; $('#hint').textContent = t; }
  function defaultHint() {
    if (!B) return '';
    if (B.sel) {
      if (B.sel.type === 'shoo') return '👋 Tap a chicken to send it home.';
      const d = B.sel.type === 'atk' ? ATK[B.sel.id] : DEF[B.sel.id];
      return d.emoji + ' ' + d.name + ': ' + (B.sel.type === 'atk' ? 'tap a lane to send it in!' : 'tap a square to put it down!');
    }
    return B.witch ? 'Tap a monster card, then tap a lane.' : 'Tap a chicken card, then tap a square.';
  }
  function refreshCards() {
    if (!B) return;
    const key = selKey(B.sel);
    document.querySelectorAll('#cards .card').forEach((b) => {
      const k = b.dataset.key;
      b.classList.toggle('sel', k === key);
      let poor = false, cool = 0;
      if (B.witch && ATK[k]) { poor = B.cur < ATK[k].magic; cool = (B.cool[k] || 0) / 1; }
      else if (!B.cfg.conveyor && DEF[k]) { poor = B.cur < DEF[k].cost; cool = (B.cool[k] || 0) / DEF[k].cooldown; }
      b.classList.toggle('poor', poor);
      b.querySelector('.cool').style.height = (clamp(cool, 0, 1) * 100) + '%';
    });
    if (hintTimer <= 0) $('#hint').textContent = defaultHint();
  }

  // ----- HUD -----
  function updateHud() {
    $('#curVal').textContent = Math.floor(B.cur);
    let frac = 0, head = '🧙‍♀️';
    if (B.witch) { frac = 1 - B.timeLeft / B.cfg.time; head = '🌅'; }
    else if (B.cfg.endless) { frac = ((B.waveIdx + 1) % 5) / 5; head = '🧙‍♀️'; $('#hudTitle').textContent = '♾️ Endless Coop · Wave ' + Math.max(1, B.waveIdx + 1); }
    else if (B.waves.length) frac = (B.waveIdx + 1) / B.waves.length;
    $('#progFill').style.width = (clamp(frac, 0, 1) * 100) + '%';
    $('#progHead').style.left = (clamp(frac, 0, 1) * 100) + '%';
    $('#progHead').textContent = head;
  }

  // ----- creatures -----
  function addDefender(id, lane, col, preset) {
    const d = DEF[id];
    const o = { id, d, lane, col, hp: d.hp, maxHp: d.hp, t: d.kind === 'producer' ? (d.first || 5) : rand(0.2, 0.8), armed: preset || d.kind !== 'mine',
      arm: d.arm || 0, chew: 0, delay: d.delay || 0, kick: 0, recoil: 0, born: B.time, eat: 0 };
    B.grid[lane][col] = o;
    return o;
  }
  function spawnEnemy(type, lane, y) {
    const a = ATK[type];
    if (!a) return null;
    const e = { type, a, lane, y: y == null ? -0.3 : y, hp: a.hp, maxHp: a.hp, shield: a.shield || 0, slowT: 0, puckT: 1.5, summonT: a.summon ? a.summon.rate : 0,
      eating: false, dead: false, hitT: 0, wob: Math.random() * 6, fade: 0 };
    B.enemies.push(e);
    return e;
  }
  function damage(e, amt) {
    if (e.dead) return;
    e.hitT = 0.1;
    if (e.shield > 0) {
      const s = Math.min(e.shield, amt);
      e.shield -= s; amt -= s;
      if (e.shield <= 0) fx('emoji', e.lane, e.y, { emoji: e.a.badge || '🎃', dur: 0.8, vy: 0.8, spin: 6 });
    }
    e.hp -= amt;
    if (e.hp <= 0) kill(e);
  }
  function kill(e, how) {
    if (e.dead) return;
    e.dead = true;
    fx(how === 'eaten' ? 'emoji' : 'emoji', e.lane, e.y, { emoji: how === 'eaten' ? '😋' : (e.type.indexOf('spider') >= 0 ? '💥' : '✨'), dur: 0.7, vy: -0.6 });
    if (e.a.boss) { fx('text', e.lane, e.y, { text: 'BOSS DOWN!', dur: 2, color: '#ffef5a' }); B.shake = 0.6; }
  }
  function fx(kind, lane, y, o) { B.fx.push(Object.assign({ kind, lane, y, t: 0, dur: 1 }, o || {})); }
  function slowMul(e) { return e.slowT > 0 ? 0.5 : 1; }
  function enemiesInLane(lane) { return B.enemies.filter((e) => !e.dead && e.lane === lane); }

  // ----- input on the board -----
  canvas.addEventListener('pointerdown', (ev) => {
    if (!B || B.paused || B.over) return;
    ev.preventDefault();
    const r = canvas.getBoundingClientRect();
    const px = ev.clientX - r.left, py = ev.clientY - r.top;
    // grab potatoes first
    let best = null, bd = L.cell * 0.65;
    for (const p of B.pickups) {
      const [x, y] = toPx(p.lane, p.y);
      const dd = Math.hypot(px - x, py - y);
      if (dd < bd) { bd = dd; best = p; }
    }
    if (best) { collect(best); return; }
    const g = fromPx(px, py);
    if (g.lane < 0 || g.lane >= LANES) return;
    const sel = B.sel;
    if (!sel) {
      if (B.grid[g.lane] && B.grid[g.lane][Math.floor(g.y)]) { const d = B.grid[g.lane][Math.floor(g.y)].d; setHint(d.emoji + ' ' + d.name + ': ' + d.desc, 3.5); }
      return;
    }
    if (sel.type === 'atk') {
      if (!B.lanes.has(g.lane)) return;
      const a = ATK[sel.id];
      if (B.cur < a.magic) { flashCur(); B.sel = null; refreshCards(); return; }
      B.cur -= a.magic;
      spawnEnemy(sel.id, g.lane, -0.3);
      Sound.play('witch');
      if (B.cur < a.magic) B.sel = null;
      refreshCards(); updateHud();
      return;
    }
    const col = Math.floor(g.y);
    if (col < 0 || col >= COLS || !B.lanes.has(g.lane)) return;
    const here = B.grid[g.lane][col];
    if (sel.type === 'shoo') {
      if (here) { B.grid[g.lane][col] = null; fx('emoji', g.lane, col + 0.5, { emoji: '💨', dur: 0.6 }); Sound.play('gone'); B.sel = null; refreshCards(); }
      return;
    }
    if (here) { setHint('That square already has a chicken!'); return; }
    const d = DEF[sel.id];
    if (sel.conv != null) {
      addDefender(sel.id, g.lane, col);
      B.conv.splice(sel.conv, 1);
      B.sel = null;
      buildCards();
    } else {
      if (B.cur < d.cost || (B.cool[sel.id] || 0) > 0) { B.sel = null; refreshCards(); return; }
      B.cur -= d.cost;
      B.cool[sel.id] = d.cooldown;
      addDefender(sel.id, g.lane, col);
      B.sel = null;
      refreshCards();
    }
    fx('emoji', g.lane, col + 0.5, { emoji: '✨', dur: 0.5 });
    Sound.play('plant');
    updateHud();
  });
  function collect(p) {
    B.pickups.splice(B.pickups.indexOf(p), 1);
    B.cur += p.val;
    fx('text', p.lane, p.y, { text: '+' + p.val, color: '#fff3a0', dur: 0.9 });
    Sound.play('collect');
    updateHud(); refreshCards();
  }

  $('#btnPause').onclick = () => {
    if (!B || B.over) return;
    B.paused = true;
    modal('<div class="big">⏸️</div><h2>Paused</h2>', [
      ['▶️ Keep playing', 'green', () => { B.paused = false; }],
      ['🔄 Start over', 'orange', () => B.cfg.retry()],
      ['🏠 Quit', 'purple', () => show(B.witch ? 'witchlevels' : (B.cfg.backTo || 'levels'))]
    ]);
  };
  $('#btnSpeed').onclick = () => {
    if (!B) return;
    B.speed = B.speed === 1 ? 2 : 1;
    $('#btnSpeed').textContent = B.speed === 1 ? '▶️' : '⏩';
    setHint(B.speed === 1 ? 'Normal speed' : 'Super speed!');
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && B && !B.over && !B.paused && current === Battle && !modalOpen()) $('#btnPause').onclick();
  });

  // ----- game logic -----
  const SHOT_COLORS = { corn: '#ffd83a', seed: '#8a5a2b', water: '#5ec8ff', feather: '#ffffff', rainbow: null };
  function fireShot(d, lane, kind) {
    const s = { kind: kind || d.shot || 'corn', lane, y: d.col + 0.3, dmg: d.damage, slow: d.slow || 0, pierce: !!d.pierce, hit: d.pierce ? new Set() : null, speed: 7 };
    B.shots.push(s);
  }
  function hasTargetAbove(lane, col) {
    if (lane < 0 || lane >= LANES) return false;
    return B.enemies.some((e) => !e.dead && e.lane === lane && e.y < col + 0.8 && e.y > -0.7);
  }
  function enemyNear(lane, y0, y1, noBoss) {
    let best = null;
    for (const e of B.enemies) {
      if (e.dead || e.lane !== lane || e.y < y0 || e.y > y1) continue;
      if (noBoss && e.a.boss) continue;
      if (!best || e.y > best.y) best = e;
    }
    return best;
  }

  function updateDefender(o, dt) {
    const d = o.d;
    o.recoil = Math.max(0, o.recoil - dt * 4);
    switch (d.kind) {
      case 'producer':
        if (B.witch || B.cfg.conveyor) break;
        o.t -= dt;
        if (o.t <= 0) {
          o.t = d.rate * rand(0.9, 1.1);
          B.pickups.push({ lane: o.lane + rand(-0.22, 0.22), y: o.col + 0.5 + rand(0.1, 0.3), val: d.amount || 25, age: 0, life: 6, pop: 1 });
          o.recoil = 1;
          Sound.play('cluck');
        }
        break;
      case 'shooter': {
        o.t -= dt;
        if (o.t > 0) break;
        const lanes = d.spread ? [o.lane - 1, o.lane, o.lane + 1].filter((l) => B.lanes.has(l)) : [o.lane];
        if (!lanes.some((l) => hasTargetAbove(l, o.col))) { o.t = 0.15; break; }
        o.t = d.rate;
        o.recoil = 1;
        lanes.forEach((l) => fireShot(d, l));
        if (d.shots === 2) setTimeout(() => { if (B && B.grid[o.lane][o.col] === o) fireShot(d, o.lane); }, 180 / B.speed);
        Sound.play('shoot');
        break;
      }
      case 'lobber': {
        o.t -= dt;
        if (o.t > 0) break;
        const tgt = enemyNear(o.lane, -0.7, o.col + 0.8);
        if (!tgt) { o.t = 0.2; break; }
        o.t = d.rate;
        o.recoil = 1;
        const dur = 0.85;
        const end = clamp(tgt.y + tgt.a.speed * slowMul(tgt) * dur * (tgt.eating ? 0 : 1), -0.5, COLS);
        B.shots.push({ kind: 'lob', lane: o.lane, y: o.col + 0.4, y0: o.col + 0.4, y1: end, t: 0, dur, dmg: d.damage, splash: d.splash || 0.6 });
        Sound.play('shoot');
        break;
      }
      case 'mine':
        if (!o.armed) { o.arm -= dt; if (o.arm <= 0) { o.armed = true; fx('emoji', o.lane, o.col + 0.5, { emoji: '❗', dur: 0.8, vy: -0.6 }); } break; }
        if (B.enemies.some((e) => !e.dead && e.lane === o.lane && e.y + 0.35 >= o.col && e.y - 0.35 <= o.col + 1)) {
          B.enemies.forEach((e) => { if (!e.dead && e.lane === o.lane && e.y > o.col - 0.8 && e.y < o.col + 1.6) damage(e, d.damage); });
          B.grid[o.lane][o.col] = null;
          fx('boom', o.lane, o.col + 0.5, { dur: 0.6, size: 1.6, emoji: '💥' });
          fx('text', o.lane, o.col + 0.5, { text: 'POP!', color: '#ffef5a', dur: 1 });
          B.shake = 0.3;
          Sound.play('boom');
        }
        break;
      case 'chomper':
        if (o.chew > 0) { o.chew -= dt; break; }
        {
          const e = enemyNear(o.lane, o.col - 1.4, o.col + 0.9);
          if (e) {
            o.recoil = 1;
            if (e.a.boss) { damage(e, 400); o.chew = 5; }
            else { kill(e, 'eaten'); o.chew = d.chew; }
            fx('text', o.lane, o.col + 0.2, { text: 'CHOMP!', color: '#fff', dur: 0.9 });
            Sound.play('chomp');
          }
        }
        break;
      case 'kicker':
        o.t -= dt;
        if (o.t > 0) break;
        {
          const e = enemyNear(o.lane, o.col - 1.3, o.col + 0.9);
          if (!e) { o.t = 0.15; break; }
          o.t = d.rate;
          o.recoil = 1;
          damage(e, d.damage);
          e.y = Math.max(-0.5, e.y - d.push * (e.a.boss ? 0.15 : 1));
          fx('emoji', e.lane, e.y, { emoji: '💫', dur: 0.6, vy: -0.5 });
          Sound.play('bonk');
        }
        break;
      case 'stomper':
        o.delay -= dt;
        if (o.delay <= 0) {
          for (let l = o.lane - 1; l <= o.lane + 1; l++) {
            B.enemies.forEach((e) => { if (!e.dead && e.lane === l && e.y > o.col - 1.0 && e.y < o.col + 2.0) damage(e, d.damage); });
            if (B.lanes.has(l)) fx('boom', l, o.col + 0.5, { dur: 0.6, size: 1.3, emoji: '💥' });
          }
          fx('text', o.lane, o.col + 0.5, { text: 'STOMP!', color: '#ffef5a', dur: 1.1 });
          B.grid[o.lane][o.col] = null;
          B.shake = 0.6;
          Sound.play('boom');
        }
        break;
    }
  }

  function updateEnemy(e, dt) {
    if (e.dead) { e.fade += dt; return; }
    const a = e.a;
    e.hitT = Math.max(0, e.hitT - dt);
    if (e.slowT > 0) e.slowT -= dt;
    const m = slowMul(e);
    e.wob += dt * (e.eating ? 9 : 5) * m;
    // boss calls spiders
    if (a.summon) {
      e.summonT -= dt;
      if (e.summonT <= 0) {
        e.summonT = a.summon.rate;
        const ls = [e.lane - 1, e.lane, e.lane + 1].filter((l) => B.lanes.has(l));
        spawnEnemy(a.summon.type, pick(ls), Math.max(-0.3, e.y - 0.2));
        fx('text', e.lane, e.y - 0.6, { text: 'Come, my spiders!', color: '#e7c6ff', dur: 1.4 });
      }
    }
    const col = Math.floor(e.y + 0.35);
    const target = col >= 0 && col < COLS ? B.grid[e.lane][col] : null;
    // hockey slap shot
    if (a.puck && !e.eating) {
      e.puckT -= dt * m;
      if (e.puckT <= 0) {
        let found = false;
        for (let c = Math.max(0, Math.ceil(e.y)); c < COLS && c <= e.y + a.puck.range; c++) if (B.grid[e.lane][c]) { found = true; break; }
        if (found) {
          e.puckT = a.puck.rate;
          B.shots.push({ kind: 'puck', lane: e.lane, y: e.y + 0.3, dmg: a.puck.damage });
          fx('text', e.lane, e.y, { text: 'SLAP!', color: '#cfe8ff', dur: 0.7 });
          Sound.play('puck');
        } else e.puckT = 0.3;
      }
    }
    if (target && target.d.kind !== 'stomper') {
      e.eating = true;
      target.hp -= a.bite * m * dt;
      target.eat = 0.15;
      if (target.hp <= 0) {
        B.grid[e.lane][col] = null;
        fx('emoji', e.lane, col + 0.5, { emoji: '🪶', dur: 0.8, vy: -0.4, spin: 3 });
        Sound.play('gone');
      }
    } else {
      e.eating = false;
      e.y += a.speed * m * dt;
    }
    // reached the coop
    if (e.y >= COLS - 0.05) {
      if (B.witch) { endBattle(true); return; }
      const r = B.rollers[e.lane];
      if (r && r.state === 'idle') { r.state = 'go'; Sound.play('boom'); setHint('🌾 The hay roller saved that lane!'); }
      else if (e.y >= COLS + 0.3) endBattle(false);
    }
  }

  function updateShots(dt) {
    for (let i = B.shots.length - 1; i >= 0; i--) {
      const s = B.shots[i];
      let remove = false;
      if (s.kind === 'puck') {
        s.y += 4.5 * dt;
        const col = Math.floor(s.y);
        const d = col >= 0 && col < COLS ? B.grid[s.lane][col] : null;
        if (d && s.y > col + 0.15 && d.d.kind !== 'stomper') {
          d.hp -= s.dmg; d.eat = 0.2;
          fx('emoji', s.lane, s.y, { emoji: '💥', dur: 0.35 });
          if (d.hp <= 0) { B.grid[s.lane][col] = null; fx('emoji', s.lane, col + 0.5, { emoji: '🪶', dur: 0.8, vy: -0.4, spin: 3 }); Sound.play('gone'); }
          remove = true;
        }
        if (s.y > COLS + 0.5) remove = true;
      } else if (s.kind === 'lob') {
        s.t += dt;
        const k = clamp(s.t / s.dur, 0, 1);
        s.y = s.y0 + (s.y1 - s.y0) * k;
        if (k >= 1) {
          B.enemies.forEach((e) => { if (!e.dead && e.lane === s.lane && Math.abs(e.y - s.y1) < s.splash) damage(e, s.dmg); });
          fx('emoji', s.lane, s.y1, { emoji: '💥', dur: 0.4, size: 0.9 });
          Sound.play('hit');
          remove = true;
        }
      } else {
        s.y -= s.speed * dt;
        for (const e of B.enemies) {
          if (e.dead || e.lane !== s.lane || Math.abs(e.y - s.y) > 0.38) continue;
          if (s.pierce) { if (s.hit.has(e)) continue; s.hit.add(e); }
          damage(e, s.dmg);
          if (s.slow) e.slowT = s.slow;
          if (!s.pierce) { remove = true; Sound.play('hit'); break; }
        }
        if (s.y < -1) remove = true;
      }
      if (remove) B.shots.splice(i, 1);
    }
  }

  function updateWaves(dt) {
    if (B.witch) return;
    // spawn queue
    for (let i = B.queue.length - 1; i >= 0; i--) {
      const q = B.queue[i];
      q.t -= dt;
      if (q.t <= 0) { spawnEnemy(q.type, q.lane); B.queue.splice(i, 1); }
    }
    const alive = B.enemies.some((e) => !e.dead);
    const total = B.cfg.endless ? Infinity : B.waves.length;
    if (B.waveIdx < total - 1) {
      B.nextWaveT -= dt;
      const cleared = B.waveIdx >= 0 && !B.queue.length && !alive && B.time - B.waveStart > 6;
      if (cleared && B.nextWaveT > 3) B.nextWaveT = 3;
      if (B.nextWaveT <= 0) startWave(B.waveIdx + 1);
    } else if (!B.queue.length && !alive && B.endT < 0) {
      B.endT = 1.2;
    }
    if (B.endT > 0) { B.endT -= dt; if (B.endT <= 0) endBattle(true); }
  }
  function startWave(i) {
    B.waveIdx = i;
    B.waveStart = B.time;
    const w = B.cfg.endless ? endlessWave(i) : B.waves[i];
    if (!w) return;
    const lanes = [...B.lanes];
    let t = 0;
    const gap = B.cfg.spawnGap || (w.big ? 0.8 : 1.6);
    w.list.forEach((type) => { B.queue.push({ type, lane: pick(lanes), t }); t += rand(gap * 0.6, gap * 1.4); });
    B.nextWaveT = Math.max(24, t + 14);
    if (w.big) { banner(w.list.includes('grandwitch') ? '👑 THE GRAND WITCH IS COMING! 👑' : '⚠️ A HUGE wave of baddies is coming!', true, 3000); Sound.play('witch'); }
    else if (i === 0) banner('Here they come! 🧙‍♀️', false, 1800);
    updateHud();
  }

  function updateBattle(dt) {
    B.time += dt;
    for (const k in B.cool) if (B.cool[k] > 0) B.cool[k] -= dt;
    if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) $('#hint').textContent = defaultHint(); }
    // sky potatoes
    if (!B.witch && B.cfg.sky) {
      B.skyT -= dt;
      if (B.skyT <= 0) {
        B.skyT = (B.cfg.skyRate || 9) * rand(0.8, 1.2);
        const lanes = [...B.lanes];
        B.pickups.push({ lane: pick(lanes) + rand(-0.2, 0.2), y: randi(1, COLS - 1) + rand(0.3, 0.7), val: 25, age: 0, life: 7, pop: 1 });
      }
    }
    // delivery truck
    if (B.cfg.conveyor) {
      B.convT -= dt;
      if (B.convT <= 0) {
        B.convT = 3.4;
        if (B.conv.length < 8) {
          const pool = B.cfg.cards;
          const weights = pool.map((id) => (DEF[id].cost <= 100 ? 3 : DEF[id].cost <= 200 ? 2 : 1));
          let r = Math.random() * weights.reduce((a, b) => a + b, 0), chosen = pool[0];
          for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) { chosen = pool[i]; break; } }
          B.conv.push(chosen);
          if (!B.sel || B.sel.conv == null) buildCards();
        }
      }
    }
    // witch magic + sunrise timer
    if (B.witch) {
      B.magicT += dt;
      if (B.magicT >= 3) { B.magicT -= 3; B.cur += 25; }
      B.timeLeft -= dt;
      if (B.timeLeft <= 0) { endBattle(false); return; }
    }
    for (let lane = 0; lane < LANES; lane++) for (let col = 0; col < COLS; col++) {
      const o = B.grid[lane][col];
      if (o) { o.eat = Math.max(0, o.eat - dt); updateDefender(o, dt); }
    }
    for (const e of B.enemies.slice()) { updateEnemy(e, dt); if (B.over) return; }
    B.enemies = B.enemies.filter((e) => !e.dead || e.fade < 0.6);
    updateShots(dt);
    // rollers
    B.rollers.forEach((r, lane) => {
      if (!r || r.state !== 'go') return;
      r.y -= 5 * dt;
      B.enemies.forEach((e) => { if (!e.dead && e.lane === lane && Math.abs(e.y - r.y) < 0.6) { if (e.a.boss) { damage(e, 2500); e.y = Math.max(-0.5, e.y - 1); } else kill(e); } });
      if (r.y < -1) r.state = 'gone';
    });
    // pickups
    for (let i = B.pickups.length - 1; i >= 0; i--) {
      const p = B.pickups[i];
      p.age += dt; p.pop = Math.max(0, p.pop - dt * 3);
      if (p.age > p.life) collect(p);
    }
    for (let i = B.fx.length - 1; i >= 0; i--) { B.fx[i].t += dt; if (B.fx[i].t > B.fx[i].dur) B.fx.splice(i, 1); }
    B.shake = Math.max(0, B.shake - dt);
    updateWaves(dt);
  }

  function endBattle(won) {
    if (B.over) return;
    B.over = true;
    B.sel = null;
    hideBanner();
    if (won) {
      Sound.play('win');
      setTimeout(() => { if (B && B.over) B.cfg.onWin(); }, 700);
    } else {
      Sound.play('lose');
      let html;
      if (B.cfg.endless) {
        const wave = Math.max(1, B.waveIdx + 1);
        const best = Math.max(S.best.endless || 0, wave);
        S.best.endless = best; save();
        html = '<div class="big">🧙‍♀️🥔</div><h2>You lasted ' + wave + ' wave' + (wave === 1 ? '' : 's') + '!</h2><p>Best ever: wave ' + best + '</p>';
      } else if (B.witch) {
        html = '<div class="big">🌅</div><h2>The sun came up!</h2><p>The witches have to go home to bed. Try a different sneaky plan!</p>';
      } else {
        html = '<div class="big">🧙‍♀️🥔</div><h2>Oh no!</h2><p>The baddies got into the coop and grabbed the magic potatoes! Try again, you can do it!</p>';
      }
      const back = B.witch ? 'witchlevels' : (B.cfg.backTo || 'levels');
      setTimeout(() => modal(html, [['🔄 Try again', 'green', () => B.cfg.retry()], ['🏠 Menu', 'orange', () => show(back)]]), 700);
    }
  }

  // ----- drawing -----
  function drawBattle() {
    if (!B || !L.bg) return;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, L.W, L.H);
    ctx.save();
    if (B.shake > 0) ctx.translate(rand(-1, 1) * B.shake * 10, rand(-1, 1) * B.shake * 10);
    ctx.drawImage(L.bg, 0, 0, L.W, L.H);
    const cell = L.cell, T = B.time;

    // where can I put this?
    if (B.sel && !B.over) {
      ctx.fillStyle = B.sel.type === 'shoo' ? 'rgba(255,120,120,.25)' : 'rgba(255,255,160,.22)';
      for (let lane = 0; lane < LANES; lane++) {
        if (!B.lanes.has(lane)) continue;
        if (B.sel.type === 'atk') {
          const [x, y, w, h] = rectFor(lane, -STRIP_IN, 1);
          ctx.fillStyle = 'rgba(210,150,255,' + (0.25 + 0.12 * Math.sin(T * 6)) + ')';
          ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
          continue;
        }
        for (let col = 0; col < COLS; col++) {
          const has = !!B.grid[lane][col];
          if ((B.sel.type === 'shoo') !== has) continue;
          const [x, y, w, h] = rectFor(lane, col, col + 1);
          ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
        }
      }
    }
    // hay rollers
    B.rollers.forEach((r, lane) => {
      if (!r || r.state === 'gone') return;
      const [x, y] = toPx(lane, r.y);
      drawEmoji(ctx, '🌾', x, y, cell * 0.55, { rot: r.state === 'go' ? T * 12 : 0 });
    });
    // chickens
    const flip = L.land ? -1 : 1;
    for (let lane = 0; lane < LANES; lane++) for (let col = 0; col < COLS; col++) {
      const o = B.grid[lane][col];
      if (!o) continue;
      const [x, y] = toPx(lane, col + 0.5);
      const d = o.d;
      const born = clamp((T - o.born) * 5, 0, 1);
      let s = cell * 0.8 * (0.5 + 0.5 * born);
      let bob = Math.sin(T * 3 + lane + col) * cell * 0.02;
      let squash = 1 + o.recoil * 0.12;
      let emoji = d.emoji, rot = 0;
      if (d.kind === 'mine' && !o.armed) { emoji = d.armEmoji || '🥚'; s *= 0.7; rot = Math.sin(T * 8) * 0.15 * (1 - o.arm / (d.arm || 1)); }
      if (d.kind === 'stomper') { s = cell * 1.25; bob = -Math.max(0, o.delay) * cell * 1.5; }
      if (o.eat > 0) rot = Math.sin(T * 40) * 0.08;
      drawEmoji(ctx, emoji, x, y + bob, s, { sx: flip * (2 - squash), sy: squash, rot });
      if (d.badge && !(d.kind === 'mine' && !o.armed)) drawEmoji(ctx, d.badge, x + cell * 0.24, y + cell * 0.22, s * 0.42);
      if (d.kind === 'chomper' && o.chew > 0) drawEmoji(ctx, '💤', x + cell * 0.25, y - cell * 0.28, cell * 0.3, { alpha: 0.6 + 0.4 * Math.sin(T * 3) });
      if (o.hp < o.maxHp && d.kind !== 'stomper') hpBar(x, y - cell * 0.42, cell * 0.6, o.hp / o.maxHp, '#7be36b');
    }
    // baddies (furthest along drawn on top)
    const es = B.enemies.slice().sort((a, b) => a.y - b.y);
    for (const e of es) {
      const [x, y] = toPx(e.lane, e.y);
      const a = e.a;
      const sc = a.scale || 1;
      const s = cell * 0.82 * sc;
      const alpha = e.dead ? 1 - e.fade / 0.6 : 1;
      const rot = e.dead ? e.fade * 3 : (e.eating ? Math.sin(e.wob) * 0.18 : Math.sin(e.wob) * 0.09);
      const hop = e.dead ? 0 : Math.abs(Math.sin(e.wob)) * cell * 0.05;
      const sx = (e.hitT > 0 ? 1.08 : 1), sy = (e.hitT > 0 ? 0.94 : 1);
      // shadow
      ctx.fillStyle = 'rgba(0,0,0,.18)';
      ctx.beginPath(); ctx.ellipse(x, y + s * 0.38, s * 0.3, s * 0.1, 0, 0, Math.PI * 2); ctx.fill();
      if (e.slowT > 0 && !e.dead) { ctx.fillStyle = 'rgba(90,190,255,.35)'; ctx.beginPath(); ctx.arc(x, y, s * 0.45, 0, Math.PI * 2); ctx.fill(); }
      if (a.badge === '🧹') drawEmoji(ctx, '🧹', x, y + s * 0.28, s * 0.7, { alpha, rot: L.land ? 0 : Math.PI / 2 });
      drawEmoji(ctx, a.emoji, x, y - hop, s, { alpha, rot, sx, sy });
      if (a.badge === '🎃' && e.shield > 0) drawEmoji(ctx, '🎃', x, y - s * 0.4 - hop, s * 0.55, { alpha, rot });
      if (a.badge === '👑') drawEmoji(ctx, '👑', x, y - s * 0.48 - hop, s * 0.4, { alpha });
      if (a.badge === '🏒') drawEmoji(ctx, '🏒', x + s * 0.3, y + s * 0.15, s * 0.5, { alpha, rot: Math.sin(e.wob * 2) * 0.3 });
      if (e.slowT > 0 && !e.dead) drawEmoji(ctx, '💧', x - s * 0.32, y - s * 0.3, s * 0.3);
      if (!e.dead && (e.hp < e.maxHp || a.boss)) hpBar(x, y - s * 0.55, s * 0.7, e.hp / e.maxHp, a.boss ? '#c77dff' : '#ff6b5a');
    }
    // potatoes
    for (const p of B.pickups) {
      const [x, y] = toPx(p.lane, p.y);
      const blink = p.life - p.age < 1.5 ? 0.55 + 0.45 * Math.sin(T * 20) : 1;
      const pop = 1 + p.pop * 0.6;
      ctx.fillStyle = 'rgba(255,240,150,' + (0.3 + 0.15 * Math.sin(T * 5)) + ')';
      ctx.beginPath(); ctx.arc(x, y, cell * 0.3 * pop, 0, Math.PI * 2); ctx.fill();
      drawEmoji(ctx, '🥔', x, y - p.pop * cell * 0.3, cell * 0.5 * pop, { alpha: blink, rot: Math.sin(T * 2 + p.lane) * 0.2 });
    }
    // shots
    for (const s of B.shots) {
      const [x, y] = toPx(s.lane, s.y);
      if (s.kind === 'lob') {
        const k = clamp(s.t / s.dur, 0, 1);
        const lift = Math.sin(k * Math.PI);
        drawEmoji(ctx, '🥔', x, y - lift * cell * 0.5, cell * (0.38 + lift * 0.3), { rot: k * 8 });
      } else if (s.kind === 'puck') {
        ctx.fillStyle = '#111';
        ctx.beginPath(); ctx.ellipse(x, y, cell * 0.12, cell * 0.08, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        const r = cell * (s.kind === 'water' ? 0.11 : s.kind === 'rainbow' ? 0.13 : 0.09);
        ctx.fillStyle = s.kind === 'rainbow' ? 'hsl(' + ((T * 600 + s.y * 80) % 360) + ',90%,60%)' : SHOT_COLORS[s.kind] || '#ffd83a';
        ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (s.kind === 'feather' || s.kind === 'rainbow') ctx.ellipse(x, y, L.land ? r * 1.8 : r * 0.8, L.land ? r * 0.8 : r * 1.8, 0, 0, Math.PI * 2);
        else ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
    }
    // effects
    for (const f of B.fx) {
      const k = f.t / f.dur;
      const [x, y0] = toPx(f.lane, f.y);
      const y = y0 + (f.vy || -0.5) * k * cell;
      if (f.kind === 'text') {
        ctx.save();
        ctx.globalAlpha = 1 - k;
        ctx.font = '900 ' + Math.round(cell * 0.3) + 'px ui-rounded, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(60,20,0,.8)';
        ctx.strokeText(f.text, x, y);
        ctx.fillStyle = f.color || '#fff';
        ctx.fillText(f.text, x, y);
        ctx.restore();
      } else if (f.kind === 'boom') {
        drawEmoji(ctx, f.emoji || '💥', x, y0, cell * (f.size || 1) * (0.6 + k), { alpha: 1 - k });
      } else {
        drawEmoji(ctx, f.emoji, x, y, cell * 0.5 * (f.size || 1), { alpha: 1 - k, rot: (f.spin || 0) * k });
      }
    }
    ctx.restore();
  }
  function hpBar(x, y, w, frac, color) {
    frac = clamp(frac, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,.5)';
    ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 6);
    ctx.fillStyle = color;
    ctx.fillRect(x - w / 2, y, w * frac, 4);
  }

  let hudTick = 0;
  const Battle = {
    update(dt) {
      if (!B || B.paused || B.over || modalOpen()) return;
      const steps = B.speed;
      for (let i = 0; i < steps && !B.over; i++) updateBattle(dt);
      hudTick += dt;
      if (hudTick > 0.1) { hudTick = 0; updateHud(); refreshCards(); }
    },
    draw() { drawBattle(); }
  };

  // ------------------------------------------------------------------
  //  WHACK-A-WITCH
  // ------------------------------------------------------------------
  const Whack = {
    timer: null, holes: [], score: 0, left: 30, running: false,
    start() {
      show('whack');
      current = null;
      const g = $('#whackGrid');
      g.innerHTML = '';
      this.holes = [];
      for (let i = 0; i < 9; i++) {
        const b = document.createElement('button');
        b.className = 'hole';
        b.innerHTML = '<span class="who"></span>';
        const h = { el: b, who: b.firstChild, up: false, kind: null, t: 0 };
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.tap(h); });
        g.appendChild(b);
        this.holes.push(h);
      }
      this.score = 0; this.left = 30;
      this.updateHud();
      modal('<div class="big">🔨</div><h2>Whack-a-Witch</h2><p>Bonk witches 🧙‍♀️, spiders 🕷️ and zombies 🧟 when they pop up.</p><p>But DON\'T bonk the chickens! 🐔</p><p>Golden potatoes 🥔 are worth extra!</p>',
        [['Start! 🔨', 'orange', () => this.go()]]);
    },
    go() {
      this.running = true;
      let spawnT = 0.5;
      let last = performance.now();
      clearInterval(this.timer);
      this.timer = setInterval(() => {
        const now = performance.now();
        const dt = Math.min(0.2, (now - last) / 1000); last = now;
        if (modalOpen()) return;
        this.left -= dt;
        const prog = 1 - this.left / 30;
        spawnT -= dt;
        if (spawnT <= 0) {
          spawnT = 0.75 - prog * 0.35;
          const free = this.holes.filter((h) => !h.up);
          if (free.length) {
            const h = pick(free);
            const r = Math.random();
            h.kind = r < 0.62 ? 'bad' : r < 0.92 ? 'chick' : 'gold';
            h.who.textContent = h.kind === 'bad' ? pick(['🧙‍♀️', '🕷️', '🧟', '🧙‍♀️', '🕷️']) : h.kind === 'chick' ? pick(['🐔', '🐓', '🐣', '🦃', '🦆']) : '🥔';
            h.up = true; h.t = 1.25 - prog * 0.5;
            h.el.classList.add('up'); h.el.classList.remove('bonked');
          }
        }
        this.holes.forEach((h) => { if (h.up) { h.t -= dt; if (h.t <= 0) this.down(h); } });
        this.updateHud();
        if (this.left <= 0) this.end();
      }, 50);
    },
    down(h) { h.up = false; h.el.classList.remove('up'); },
    tap(h) {
      if (!this.running || !h.up || h.el.classList.contains('bonked')) return;
      h.el.classList.add('bonked');
      if (h.kind === 'bad') { this.score += 10; Sound.play('bonk'); }
      else if (h.kind === 'gold') { this.score += 25; Sound.play('collect'); }
      else { this.score = Math.max(0, this.score - 15); Sound.play('oops'); h.who.textContent = '😵'; }
      h.t = Math.min(h.t, 0.25);
      this.updateHud();
    },
    updateHud() { $('#whackScore').textContent = this.score; $('#whackTime').textContent = '⏱️ ' + Math.max(0, Math.ceil(this.left)) + 's'; },
    end() {
      this.stop();
      const best = Math.max(S.best.whack || 0, this.score);
      S.best.whack = best; save();
      Sound.play('win');
      modal('<div class="big">🔨⭐</div><h2>' + this.score + ' points!</h2><p>Best ever: ' + best + '</p>', [
        ['Play again', 'orange', () => this.start()], ['Mini games', 'green', () => show('minis')]]);
    },
    stop() { this.running = false; clearInterval(this.timer); this.timer = null; }
  };
  $('#whackBack').onclick = () => { Whack.stop(); show('minis'); };

  // ------------------------------------------------------------------
  //  MONKEY RUN  (endless runner: a chicken riding a big monkey)
  // ------------------------------------------------------------------
  const rc = $('#runCanvas');
  const rctx = rc.getContext('2d');
  const rwrap = $('#runWrap');
  const Runner = {
    R: null, W: 0, H: 0, u: 50, ground: 0,
    resize() {
      const W = rwrap.clientWidth, H = rwrap.clientHeight;
      if (!W || !H) return;
      this.W = W; this.H = H;
      rc.width = Math.round(W * DPR); rc.height = Math.round(H * DPR);
      this.u = clamp(Math.min(H / 6.5, W / 5.2), 30, 90);
      this.ground = H > W * 1.2 ? H * 0.66 : H * 0.8;
    },
    start() {
      show('runner');
      this.resize();
      this.R = {
        t: 0, speed: 6.5, dist: 0, potatoes: 0, bananas: 0, hearts: 3, inv: 0, over: false, started: false,
        py: 0, vy: 0, jumps: 0, slide: 0, obs: [], items: [], gap: 3, fx: [], shake: 0, bgX: 0
      };
      current = Runner;
      this.hud();
      modal('<div class="big">🐔🦍</div><h2>Monkey Run</h2><p>Shh... it\'s a secret plan! The chickens and the big monkeys are working together to grab the witches\' magic potatoes.</p><p>Now the witch is chasing you! 🧙‍♀️</p><p><b>Tap</b> to jump (tap again in the air for a double jump). <b>Swipe down</b> or press Slide to duck under bats and brooms.</p>',
        [['Run! 🦍', 'orange', () => { this.R.started = true; Sound.play('jump'); }]]);
    },
    hud() {
      const R = this.R;
      $('#runHearts').textContent = '❤️'.repeat(R.hearts) + '🤍'.repeat(Math.max(0, 3 - R.hearts));
      $('#runScore').textContent = R.potatoes;
    },
    score() { const R = this.R; return Math.floor(R.dist) + R.potatoes * 5 + R.bananas * 10; },
    jump() {
      const R = this.R;
      if (!R || !R.started || R.over || modalOpen()) return;
      if (R.jumps >= 2) return;
      R.slide = 0;
      R.vy = R.jumps === 0 ? 14.5 : 12.5;
      R.jumps++;
      Sound.play('jump');
    },
    slideNow() {
      const R = this.R;
      if (!R || !R.started || R.over || modalOpen()) return;
      if (R.py > 0.05) { R.vy = Math.min(R.vy, -22); }
      R.slide = 0.75;
    },
    spawn() {
      const R = this.R, u = this.u, W = this.W;
      const x = W + u;
      const r = Math.random();
      const fast = R.t > 25;
      if (r < 0.28 && R.t > 6) {
        R.obs.push({ x, kind: 'air', emoji: Math.random() < 0.5 ? '🦇' : '🧙‍♀️', w: 0.9, h: 0.8, bottom: 1.05 });
      } else if (r < 0.4 && fast) {
        R.obs.push({ x, kind: 'stack', emoji: '🎃', w: 0.85, h: 1.6, bottom: 0 });
      } else {
        R.obs.push({ x, kind: 'ground', emoji: pick(['🎃', '🪵', '🕸️', '🪨', '🍄']), w: 0.85, h: 0.85, bottom: 0 });
      }
      // treats after the obstacle
      const n = randi(2, 4), high = Math.random() < 0.4;
      for (let i = 0; i < n; i++) {
        R.items.push({ x: x + (1.6 + i * 0.75) * u, h: high ? 2.3 : 0.5, emoji: Math.random() < 0.2 ? '🍌' : '🥔' });
      }
      R.gap = R.speed * rand(0.95, 1.65) + 2.2; // in u
    },
    update(dt) {
      const R = this.R;
      if (!R || R.over || !R.started || modalOpen()) return;
      const u = this.u;
      R.t += dt;
      R.speed = Math.min(15, 6.5 + R.t * 0.1);
      const move = R.speed * u * dt;
      R.dist += R.speed * dt;
      R.bgX += move;
      // physics
      R.vy -= 40 * dt;
      R.py += R.vy * dt;
      if (R.py <= 0) { R.py = 0; R.vy = 0; R.jumps = 0; }
      if (R.slide > 0) R.slide -= dt;
      R.inv = Math.max(0, R.inv - dt);
      R.shake = Math.max(0, R.shake - dt);
      // move world
      R.obs.forEach((o) => o.x -= move);
      R.items.forEach((o) => o.x -= move);
      R.obs = R.obs.filter((o) => o.x > -2 * u);
      R.items = R.items.filter((o) => o.x > -2 * u && !o.taken);
      const lastX = R.obs.length ? R.obs[R.obs.length - 1].x : -999;
      if (R.t > 1.5 && this.W + u - lastX > R.gap * u) this.spawn();
      // collisions (in u units, measured up from the ground)
      const px = this.W * 0.3;
      const pw = 0.7;
      const ph = R.slide > 0 ? 0.9 : 1.85;
      const pb = R.py, pt = R.py + ph;
      for (const o of R.obs) {
        if (o.hit) continue;
        const dx = Math.abs(o.x - px) / u;
        if (dx > (pw + o.w) / 2 * 0.8) continue;
        const ob = o.bottom, ot = o.bottom + o.h;
        if (pb < ot * 0.92 && pt > ob + 0.08) {
          o.hit = true;
          if (R.inv <= 0) this.ouch();
        }
      }
      for (const it of R.items) {
        const dx = Math.abs(it.x - px) / u;
        if (dx < 0.6 && Math.abs((pb + ph / 2) - it.h) < ph / 2 + 0.3) {
          it.taken = true;
          if (it.emoji === '🍌') R.bananas++; else R.potatoes++;
          R.fx.push({ x: it.x, y: this.ground - it.h * u, t: 0, text: it.emoji === '🍌' ? '+10' : '+5' });
          Sound.play('collect');
          this.hud();
        }
      }
      R.fx.forEach((f) => f.t += dt);
      R.fx = R.fx.filter((f) => f.t < 0.8);
    },
    ouch() {
      const R = this.R;
      R.hearts--;
      R.inv = 1.6;
      R.shake = 0.35;
      Sound.play('ouch');
      this.hud();
      if (R.hearts <= 0) {
        R.over = true;
        const sc = this.score();
        const best = Math.max(S.best.run || 0, sc);
        S.best.run = best; save();
        Sound.play('lose');
        setTimeout(() => modal('<div class="big">🧙‍♀️🐔🦍</div><h2>Caught!</h2><p>The witch caught up... but the chickens and the monkeys are already planning their next escape. 🤫</p><p><b>' + sc + ' points</b> (' + Math.floor(R.dist) + ' m, ' + R.potatoes + ' 🥔, ' + R.bananas + ' 🍌)</p><p>Best ever: ' + best + '</p>',
          [['Run again 🦍', 'orange', () => this.start()], ['Mini games', 'green', () => show('minis')]]), 600);
      }
    },
    draw() {
      const R = this.R;
      if (!R) return;
      const W = this.W, H = this.H, u = this.u, G = this.ground, T = R.t;
      const c = rctx;
      c.setTransform(DPR, 0, 0, DPR, 0, 0);
      c.save();
      if (R.shake > 0) c.translate(rand(-1, 1) * R.shake * 12, rand(-1, 1) * R.shake * 12);
      // sky gets darker the further you go
      const dusk = clamp(R.dist / 900, 0, 1);
      const sky = c.createLinearGradient(0, 0, 0, G);
      sky.addColorStop(0, dusk > 0.5 ? '#2c2050' : '#7ed0ff');
      sky.addColorStop(1, dusk > 0.5 ? '#a66a8f' : '#d8f2ff');
      c.fillStyle = sky; c.fillRect(-20, -20, W + 40, G + 20);
      drawEmojiCtx(c, dusk > 0.5 ? '🌙' : '☀️', W * 0.85, H * 0.13, u * 0.9);
      // far trees
      const far = u * 2.2, offF = (R.bgX * 0.25) % far;
      for (let x = -offF; x < W + far; x += far) drawEmojiCtx(c, '🌳', x, G - u * 0.55, u * 1.3, 0.75);
      const mid = u * 3.3, offM = (R.bgX * 0.55) % mid;
      for (let x = -offM; x < W + mid; x += mid) drawEmojiCtx(c, '🌴', x + mid * 0.4, G - u * 0.75, u * 1.6);
      // ground
      c.fillStyle = '#5fae3d'; c.fillRect(-20, G, W + 40, u * 0.22);
      c.fillStyle = '#8a5a2b'; c.fillRect(-20, G + u * 0.22, W + 40, H - G + 20);
      c.fillStyle = 'rgba(0,0,0,.12)';
      const stripe = u * 0.9, offS = R.bgX % stripe;
      for (let x = -offS; x < W + stripe; x += stripe) c.fillRect(x, G + u * 0.4, u * 0.35, u * 0.12);
      // treats
      for (const it of R.items) drawEmojiCtx(c, it.emoji, it.x, G - it.h * u, u * 0.55, 1, Math.sin(T * 4 + it.x * 0.01) * 0.2);
      // obstacles
      for (const o of R.obs) {
        const bob = o.kind === 'air' ? Math.sin(T * 6 + o.x * 0.02) * u * 0.08 : 0;
        if (o.kind === 'stack') {
          drawEmojiCtx(c, '🎃', o.x, G - u * 0.42, u * 0.9);
          drawEmojiCtx(c, '🎃', o.x, G - u * 1.2, u * 0.85);
        } else if (o.kind === 'air') {
          if (o.emoji === '🧙‍♀️') drawEmojiCtx(c, '🧹', o.x, G - (o.bottom + 0.15) * u + bob, u * 0.9);
          drawEmojiCtx(c, o.emoji, o.x, G - (o.bottom + o.h / 2) * u + bob, u * 0.85);
        } else {
          drawEmojiCtx(c, o.emoji, o.x, G - u * 0.42, u * 0.9);
        }
      }
      // the chasing witch
      const caught = R.over ? 1 : 0;
      const wx = W * (0.04 + (3 - R.hearts) * 0.06) + caught * W * 0.15;
      const wy = G - u * 1.3 + Math.sin(T * 3) * u * 0.15;
      drawEmojiCtx(c, '🧹', wx, wy + u * 0.4, u * 1.0);
      drawEmojiCtx(c, '🧙‍♀️', wx, wy, u * 1.1, 1, 0, -1);
      // the heroes
      const px = W * 0.3;
      const blink = R.inv > 0 && Math.floor(R.inv * 10) % 2 === 0 ? 0.35 : 1;
      const run = R.py === 0 ? Math.abs(Math.sin(T * 14)) * u * 0.08 : 0;
      const sliding = R.slide > 0;
      const feet = G - R.py * u;
      const monkeyS = u * 1.35;
      const sy = sliding ? 0.6 : 1;
      drawEmojiCtx(c, '🦍', px, feet - monkeyS * 0.45 * sy - run, monkeyS, blink, sliding ? -0.25 : (R.py > 0 ? -0.15 : 0), -1, sy);
      const headY = feet - monkeyS * 0.85 * sy - run;
      drawEmojiCtx(c, '🐔', px + u * 0.05, headY - u * 0.3, u * 0.72, blink, R.py > 0 ? Math.sin(T * 25) * 0.3 : 0, -1);
      // floaty score text
      c.textAlign = 'center';
      c.font = '900 ' + Math.round(u * 0.32) + 'px ui-rounded, system-ui, sans-serif';
      for (const f of R.fx) {
        c.globalAlpha = 1 - f.t / 0.8;
        c.fillStyle = '#fff3a0'; c.strokeStyle = 'rgba(60,20,0,.8)'; c.lineWidth = 4;
        c.strokeText(f.text, f.x, f.y - f.t * u);
        c.fillText(f.text, f.x, f.y - f.t * u);
      }
      c.globalAlpha = 1;
      c.restore();
      // distance
      c.textAlign = 'left';
      c.font = '900 ' + Math.round(clamp(u * 0.36, 16, 26)) + 'px ui-rounded, system-ui, sans-serif';
      c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.5)'; c.fillStyle = '#fff';
      const txt = Math.floor(R.dist) + ' m';
      c.strokeText(txt, 12, 30); c.fillText(txt, 12, 30);
    }
  };
  function drawEmojiCtx(c, emoji, x, y, size, alpha, rot, sx, sy) {
    const sp = sprite(emoji, size * DPR);
    const w = sp.width / DPR, h = sp.height / DPR;
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    if (sx || sy) c.scale(sx || 1, sy || 1);
    if (alpha != null) c.globalAlpha = alpha;
    c.drawImage(sp, -w / 2, -h / 2, w, h);
    c.restore();
  }
  // runner controls
  let touchStart = null;
  rc.addEventListener('pointerdown', (e) => { e.preventDefault(); touchStart = { x: e.clientX, y: e.clientY, t: performance.now(), done: false }; });
  rc.addEventListener('pointermove', (e) => {
    if (!touchStart || touchStart.done) return;
    if (e.clientY - touchStart.y > 30) { touchStart.done = true; Runner.slideNow(); }
  });
  rc.addEventListener('pointerup', (e) => {
    if (!touchStart) return;
    if (!touchStart.done) {
      if (e.clientY - touchStart.y > 30) Runner.slideNow(); else Runner.jump();
    }
    touchStart = null;
  });
  $('#runJump').addEventListener('pointerdown', (e) => { e.preventDefault(); Runner.jump(); });
  $('#runSlide').addEventListener('pointerdown', (e) => { e.preventDefault(); Runner.slideNow(); });
  $('#runBack').onclick = () => { if (Runner.R) Runner.R.over = true; show('minis'); };
  document.addEventListener('keydown', (e) => {
    if (current !== Runner) return;
    if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); Runner.jump(); }
    if (e.code === 'ArrowDown') { e.preventDefault(); Runner.slideNow(); }
  });

  // ------------------------------------------------------------------
  //  Main loop
  // ------------------------------------------------------------------
  let lastT = 0;
  function frame(t) {
    const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0;
    lastT = t;
    if (current) {
      try { current.update(dt); current.draw(); } catch (err) { console.error(err); }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // for testing in the browser console
  // test helper: run the battle for a number of seconds, very fast
  function sim(secs, each) {
    for (let t = 0; t < secs && B && !B.over; t += 0.05) { updateBattle(0.05); if (each) each(B); }
    return B && { over: B.over, wave: B.waveIdx, enemies: B.enemies.filter((e) => !e.dead).length, cur: B.cur, time: B.time };
  }
  function testPlace(id, lane, col) {
    const d = DEF[id];
    if (!B || B.grid[lane][col] || B.cur < d.cost || (B.cool[id] || 0) > 0 || !B.lanes.has(lane)) return false;
    B.cur -= d.cost; B.cool[id] = d.cooldown; addDefender(id, lane, col); return true;
  }
  window.CVW = { sim, testPlace, spawnEnemy: (t, l) => spawnEnemy(t, l), show, startAdventure, startWitchLevel, startMini, get B() { return B; }, get S() { return S; }, Runner };
})();
