// =====================================================================
//  CHICKENS vs WITCHES  -  hand-drawn cartoon art (no image files!)
//
//  Every creature is drawn with simple shapes in a 100 x 100 box,
//  facing right, with its feet on the ground at y = 40.
//  ART.draw(ctx, 'hen', x, y, size, { flip, hit, f: { frame, atk } })
//  To add art for a new creature, add a function to R below with the
//  same key as the creature in data.js.  Creatures without art fall
//  back to their emoji.
// =====================================================================
window.ART = (function () {
  const TAU = Math.PI * 2;
  const OL = '#2a1a10';
  let g = null;          // the canvas we are drawing on right now
  const pathCache = new Map();

  // ---------- little drawing helpers ----------
  function ink(w) { g.lineWidth = w || 3; g.strokeStyle = OL; g.lineJoin = 'round'; g.lineCap = 'round'; }
  function P(d) { let p = pathCache.get(d); if (!p) { p = new Path2D(d); pathCache.set(d, p); } return p; }
  function path(d, fill, noStroke) { const p = P(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (!noStroke) g.stroke(p); }
  function ell(x, y, rx, ry, fill, rot, noStroke) {
    g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (!noStroke) g.stroke();
  }
  function shine(x, y, rx, ry, rot, a) { g.save(); g.globalAlpha = a || 0.38; ell(x, y, rx, ry, '#fff', rot, true); g.restore(); }
  function shade(x, y, rx, ry, rot, a) { g.save(); g.globalAlpha = a || 0.16; ell(x, y, rx, ry, '#000', rot, true); g.restore(); }
  function line(pts, w, color) {
    g.beginPath(); g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.lineWidth = w + 3; g.strokeStyle = OL; g.stroke();
    g.lineWidth = w; g.strokeStyle = color; g.stroke();
    ink();
  }
  function curve(d, w, color) {
    const p = P(d);
    g.lineWidth = w + 3; g.strokeStyle = OL; g.stroke(p);
    g.lineWidth = w; g.strokeStyle = color; g.stroke(p);
    ink();
  }
  function eye(x, y, r, o) {
    o = o || {};
    if (o.closed) { g.lineWidth = 2.4; g.beginPath(); g.arc(x, y + r * 0.2, r * 0.8, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); ink(); return; }
    ink(2.2);
    ell(x, y, r, r * (o.tall || 1.05), '#fff');
    if (o.iris) ell(x + r * 0.2, y, r * 0.72, r * 0.72, o.iris, 0, true);
    ell(x + r * 0.28 * (o.look == null ? 1 : o.look), y + r * 0.05, r * (o.iris ? 0.4 : 0.55), r * (o.iris ? 0.4 : 0.6), o.pupil || '#1b1208', 0, true);
    ell(x + r * 0.05, y - r * 0.35, r * 0.24, r * 0.22, '#fff', 0, true);
    if (o.brow) { g.lineWidth = 2.8; g.beginPath(); g.moveTo(x - r * 1.0, y - r * (o.brow > 0 ? 1.6 : 1.2)); g.lineTo(x + r * 1.1, y - r * (o.brow > 0 ? 1.1 : 1.6)); g.stroke(); }
    ink();
  }
  function blush(x, y, r) { g.save(); g.globalAlpha = 0.45; ell(x, y, r || 4.5, (r || 4.5) * 0.6, '#ff7a8a', 0, true); g.restore(); }
  function birdLeg(x1, y1, x2, y2, color) {
    line([x1, y1, x2, y2], 3.2, color || '#f39a1e');
    line([x2 - 5, y2 + 0.5, x2 + 6, y2 + 0.5], 2.6, color || '#f39a1e');
  }
  function star(x, y, r, fill) {
    g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath(); g.fillStyle = fill || '#ffd84a'; g.fill(); g.lineWidth = 1.6; g.stroke(); ink();
  }
  function potato(x, y, s, face) {
    s = s || 1;
    g.save(); g.translate(x, y); g.scale(s, s);
    path('M-15,-2 C-16,-10 -6,-13 2,-12 C12,-11 17,-6 16,1 C15,9 6,12 -3,11 C-12,10 -15,5 -15,-2 Z', '#c98b4b');
    shine(-4, -6, 7, 3, -0.2, 0.3);
    ell(-8, 3, 1.6, 1.3, '#8a5a2c', 0, true); ell(7, 5, 1.8, 1.4, '#8a5a2c', 0, true); ell(9, -5, 1.3, 1.1, '#8a5a2c', 0, true);
    if (face) { ell(-3, -1, 1.8, 2.2, OL, 0, true); ell(4, -1, 1.8, 2.2, OL, 0, true); g.lineWidth = 1.6; g.beginPath(); g.arc(0.5, 2, 3, 0.3, Math.PI - 0.3); g.stroke(); ink(); }
    g.restore();
  }
  function egg(x, y, s, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s || 1, s || 1);
    path('M0,-14 C9,-14 12,0 11,6 C10,12 5,14 0,14 C-5,14 -10,12 -11,6 C-12,0 -9,-14 0,-14 Z', '#fffaf0');
    shine(-4, -6, 3.5, 5, 0.2, 0.7);
    g.restore();
  }

  // ---------- the flock ----------
  const R = {};
  function henBody(c) {
    // c: colours {body, wing, head}
    path('M-26,6 C-44,-4 -46,-22 -36,-30 C-34,-18 -28,-12 -18,-10 Z', c.tail || c.body);
    ell(-2, 12, 29, 24, c.body);
    shine(-10, 1, 12, 6, -0.3);
    shade(2, 26, 22, 8, 0, 0.08);
    path('M-19,8 C-12,-3 6,-1 8,12 C4,24 -12,24 -19,8 Z', c.wing);
  }
  function henHead(c, hx, hy, o) {
    o = o || {};
    path('M' + (hx - 11) + ',' + (hy - 11) + ' C' + (hx - 11) + ',' + (hy - 22) + ' ' + (hx - 5) + ',' + (hy - 24) + ' ' + (hx - 3) + ',' + (hy - 15) +
      ' C' + (hx - 2) + ',' + (hy - 26) + ' ' + (hx + 5) + ',' + (hy - 26) + ' ' + (hx + 5) + ',' + (hy - 14) +
      ' C' + (hx + 9) + ',' + (hy - 22) + ' ' + (hx + 15) + ',' + (hy - 18) + ' ' + (hx + 11) + ',' + (hy - 9) + ' Z', '#e8362c');
    ell(hx, hy, 15, 15, c.head || c.body);
    shine(hx - 5, hy - 6, 6, 4, -0.4);
    path('M' + (hx + 13) + ',' + (hy - 4) + ' L' + (hx + 25) + ',' + hy + ' L' + (hx + 13) + ',' + (hy + 5) + ' Z', '#ffb21e');
    ell(hx + 14, hy + 10, 4, 6, '#e8362c');
    eye(hx + 5, hy - 3, 4.6, { brow: o.brow });
    blush(hx + 1, hy + 6);
  }
  R.hen = function (f) {
    birdLeg(-6, 28, -8, 40); birdLeg(6, 28, 7, 40);
    henBody({ body: '#fffaf0', wing: '#efe2c8' });
    henHead({ body: '#fffaf0' }, 17, -12);
    // dirt and her potato
    g.save(); g.globalAlpha = 0.9; ell(-30, 38, 12, 4, '#8a5a2c', 0, true); g.restore();
    potato(-30, 31, 0.62, true);
  };
  R.rooster = function (f) {
    path('M-18,0 C-38,-10 -46,-36 -34,-50 C-34,-30 -26,-18 -12,-10 Z', '#1d6e4f');
    path('M-22,6 C-48,0 -58,-22 -52,-36 C-44,-16 -34,-6 -18,-2 Z', '#2b3f86');
    path('M-20,12 C-44,14 -56,2 -56,-8 C-46,4 -34,6 -18,6 Z', '#e0702a');
    birdLeg(-8, 28, -10, 40, '#f5b521'); birdLeg(4, 28, 5, 40, '#f5b521');
    ell(-2, 12, 27, 23, '#c8622a');
    ell(8, 14, 13, 16, '#f0a040', 0, true);
    shine(-10, 2, 11, 5, -0.3);
    henHead({ body: '#d9782e' }, 16, -14, { brow: 1 });
    // the egg cannon
    g.save();
    g.translate(f.atk ? -5 : 0, 0);
    path('M-12,0 L30,-6 C38,-7 40,-2 40,4 C40,10 38,14 30,14 L-12,12 Z', '#7d8a9b');
    shine(8, -1, 18, 2.5, -0.12, 0.45);
    path('M10,-3 L15,-4 L15,13 L10,13 Z', '#4b5563');
    ell(39, 4, 5, 10.5, '#4b5563');
    ell(40, 4, 2.6, 7, '#15100c', 0, true);
    // wooden wheel
    ell(-2, 28, 11, 11, '#9a6532');
    g.lineWidth = 2; g.beginPath(); g.moveTo(-13, 28); g.lineTo(9, 28); g.moveTo(-2, 17); g.lineTo(-2, 39); g.stroke(); ink();
    ell(-2, 28, 3, 3, '#5a3a1c');
    // egg ready in the back
    egg(-12, 0, 0.55, -0.4);
    g.restore();
    if (f.atk) {
      g.save(); g.globalAlpha = 0.85;
      ell(50, 2, 8, 7, '#fff', 0, true); ell(56, -4, 6, 5, '#fff', 0, true); ell(57, 8, 5, 4, '#fff', 0, true);
      g.restore();
    }
  };
  R.egg = function (f) {
    g.save(); g.translate(0, 20); g.rotate(Math.sin((f.frame || 0) * 2) * 0.1);
    path('M0,-22 C13,-22 18,-2 17,8 C16,17 9,21 0,21 C-9,21 -16,17 -17,8 C-18,-2 -13,-22 0,-22 Z', '#fff3d6');
    shine(-6, -10, 4, 7, 0.2, 0.7);
    ell(6, -6, 2, 1.6, '#c9a27a', 0, true); ell(-7, 6, 2.4, 1.8, '#c9a27a', 0, true); ell(8, 10, 1.6, 1.3, '#c9a27a', 0, true); ell(-2, -14, 1.4, 1.2, '#c9a27a', 0, true);
    if (f.crack) { g.lineWidth = 2; g.beginPath(); g.moveTo(-14, -2); g.lineTo(-8, -6); g.lineTo(-3, 0); g.lineTo(3, -6); g.lineTo(8, -1); g.lineTo(14, -4); g.stroke(); ink(); }
    g.restore();
  };
  R.popchick = function (f) {
    ell(0, 8, 17, 17, '#ffd93b');
    shine(-6, 0, 6, 4, -0.4);
    path('M-2,-8 C-6,-16 0,-20 1,-12 C3,-20 9,-17 5,-9', null);
    path('M-18,0 C-28,-8 -26,-16 -20,-14 C-18,-8 -14,-4 -12,-2 Z', '#ffc21b');
    path('M18,0 C28,-8 26,-16 20,-14 C18,-8 14,-4 12,-2 Z', '#ffc21b');
    eye(-5, 4, 4, { brow: 1 }); eye(7, 4, 4, { brow: -1 });
    path('M-1,10 L6,12 L-1,15 Z', '#ff9c1a');
    path('M-21,18 L-15,10 L-9,18 L-3,10 L3,18 L9,10 L15,18 L21,14 C22,34 12,42 0,42 C-12,42 -22,34 -21,18 Z', '#fff3d6');
    ell(-10, 30, 2, 1.6, '#c9a27a', 0, true); ell(9, 34, 2, 1.6, '#c9a27a', 0, true);
  };
  R.turkey = function (f) {
    const hurt = f.hurt || 0;
    const n = 7;
    for (let i = 0; i < n; i++) {
      if (hurt === 1 && i % 3 === 1) continue;
      if (hurt === 2 && i % 2 === 1) continue;
      const a = Math.PI * (1.08 + 0.84 * i / (n - 1));
      const cx = -8 + Math.cos(a) * 26, cy = 6 + Math.sin(a) * 26;
      ell(cx, cy, 10, 26, i % 2 ? '#7a4422' : '#8f5a2a', a + Math.PI / 2);
      ell(-8 + Math.cos(a) * 40, 6 + Math.sin(a) * 40, 7, 6, '#f3e2b8', a + Math.PI / 2, true);
      ell(-8 + Math.cos(a) * 30, 6 + Math.sin(a) * 30, 5, 10, '#e08a30', a + Math.PI / 2, true);
    }
    birdLeg(-8, 30, -10, 40, '#d99a8a'); birdLeg(6, 30, 7, 40, '#d99a8a');
    ell(-2, 14, 26, 25, '#7b4a24');
    shine(-10, 4, 10, 6, -0.3, 0.25);
    g.lineWidth = 2;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(4 + i * 3, 10 + i * 8, 9, 0.2, Math.PI - 0.2); g.stroke(); }
    ink();
    ell(-8, 14, 13, 15, '#5e3618', -0.3);
    path('M8,-2 C10,-12 12,-20 16,-22 L24,-18 C20,-12 18,-4 18,2 Z', '#b9c8dc');
    ell(18, -20, 9, 10, '#b9c8dc');
    path('M24,-20 C30,-16 30,-8 26,-4 C25,-10 23,-14 21,-16 Z', '#e0302a');
    ell(22, -6, 4, 6, '#e0302a');
    path('M25,-23 L31,-21 L25,-18 Z', '#ffb21e');
    eye(19, -23, 3.6);
    if (hurt) { g.save(); g.globalAlpha = 0.6; ell(0, 22, 4, 3, '#5a2a10', 0, true); g.restore(); }
  };
  R.spud = function (f) {
    birdLeg(-6, 30, -7, 40); birdLeg(6, 30, 7, 40);
    if (f.atk) {
      path('M-18,10 C-26,0 -22,-10 -16,-12 C-14,-4 -12,2 -10,6 Z', '#ffc21b');
    } else {
      path('M-14,8 C-22,-8 -16,-24 -6,-30 C-4,-18 -6,-4 -4,6 Z', '#ffc21b');
      path('M12,8 C20,-8 14,-24 4,-30 C2,-18 4,-4 2,6 Z', '#ffc21b');
      potato(-1, -36, 0.95, false);
    }
    ell(0, 14, 24, 25, '#ffd23b');
    ell(5, 20, 14, 15, '#ffe680', 0, true);
    shine(-8, 2, 9, 5, -0.4);
    path('M-22,0 C-10,-6 10,-8 22,-4 L22,1 C10,-3 -10,-1 -22,5 Z', '#e8362c');
    eye(13, 8, 4.6, { brow: 1 });
    path('M21,12 L32,15 L21,19 Z', '#ff9c1a');
    blush(10, 18);
    if (f.atk) path('M14,16 C26,10 34,0 36,-8 C30,-6 24,0 12,8 Z', '#ffc21b');
  };
  R.duck = function (f) {
    birdLeg(-6, 30, -7, 40); birdLeg(6, 30, 7, 40);
    path('M-26,6 C-36,2 -38,-8 -31,-12 C-29,-4 -23,0 -18,0 Z', '#2a2a2a');
    ell(-2, 15, 29, 20, '#f2efe8');
    shine(-10, 6, 12, 5, -0.2);
    path('M-22,10 C-14,0 6,2 10,14 C6,26 -16,26 -22,10 Z', '#9aa3ad');
    path('M-10,14 L2,14 L2,19 L-10,19 Z', '#3c6fd1');
    ell(13, -2, 8, 4, '#fff');
    ell(17, -14, 13, 13, '#1d8a48');
    shine(12, -20, 5, 3, -0.4, 0.4);
    path('M27,-16 C35,-18 44,-16 44,-11 C44,-6 35,-6 27,-8 Z', '#ffb21e');
    eye(20, -17, 4.2);
    if (f.atk) { g.save(); ell(52, -12, 4, 3, '#7fd3ff'); ell(58, -16, 3, 2.4, '#7fd3ff'); ell(58, -7, 2.6, 2, '#7fd3ff'); g.restore(); }
  };
  R.raptor = function (f) {
    path('M-14,6 C-30,4 -44,12 -52,26 C-40,22 -28,22 -12,22 Z', '#4aa23a');
    line([-10, 26, -12, 40], 5, '#4aa23a'); line([4, 26, 6, 40], 5, '#58b947');
    line([-17, 40, -6, 40], 3, '#e8e0c0'); line([1, 40, 12, 40], 3, '#e8e0c0');
    ell(-2, 12, 22, 20, '#58b947');
    ell(4, 17, 12, 13, '#c8e88a', 0, true);
    g.lineWidth = 2.2; g.strokeStyle = '#2f7a26';
    g.beginPath(); g.moveTo(-18, 2); g.lineTo(-14, 8); g.moveTo(-12, -4); g.lineTo(-8, 3); g.moveTo(-4, -7); g.lineTo(-1, 1); g.stroke(); ink();
    line([12, 10, 20, 14, 20, 18], 3, '#58b947');
    // feathery crest (chicken cousin!)
    path('M0,-24 C-10,-30 -12,-40 -6,-44 C-4,-36 2,-32 6,-30 Z', '#ff8a1f');
    path('M4,-30 C0,-40 4,-48 10,-48 C8,-40 10,-34 12,-32 Z', '#ffb21e');
    if (f.atk) {
      ell(26, -14, 18, 10, '#a3122a');
      g.save(); g.translate(6, -12); g.rotate(0.38);
      path('M-2,0 C14,0 32,0 42,2 C40,10 26,12 10,10 C2,8 -2,4 -2,0 Z', '#58b947');
      for (let i = 0; i < 4; i++) path('M' + (12 + i * 8) + ',1 L' + (15 + i * 8) + ',-5 L' + (18 + i * 8) + ',1 Z', '#fff');
      g.restore();
      g.save(); g.translate(6, -12); g.rotate(-0.42);
      path('M-6,0 C-6,-22 12,-28 28,-22 C40,-18 46,-10 44,-2 C30,0 12,0 -6,0 Z', '#58b947');
      for (let i = 0; i < 4; i++) path('M' + (12 + i * 8) + ',-1 L' + (15 + i * 8) + ',5 L' + (18 + i * 8) + ',-1 Z', '#fff');
      eye(20, -14, 4.8, { brow: 1 });
      g.restore();
    } else {
      path('M0,-12 C0,-34 18,-40 34,-34 C46,-30 50,-22 48,-14 C46,-6 30,-4 14,-4 C6,-4 0,-6 0,-12 Z', '#58b947');
      shine(18, -32, 10, 3, -0.1, 0.35);
      if (f.chew) {
        ell(28, -12, 12, 10, '#58b947');
        eye(22, -26, 4, { closed: true });
        g.lineWidth = 2.4; g.beginPath(); g.moveTo(26, -10); g.quadraticCurveTo(36, -6, 46, -12); g.stroke(); ink();
      } else {
        g.lineWidth = 2.4; g.beginPath(); g.moveTo(18, -14); g.quadraticCurveTo(32, -10, 47, -16); g.stroke(); ink();
        for (let i = 0; i < 3; i++) path('M' + (24 + i * 7) + ',-13 L' + (27 + i * 7) + ',-8 L' + (30 + i * 7) + ',-14 Z', '#fff');
        eye(22, -26, 4.8, { brow: 1 });
      }
      ell(44, -26, 1.4, 1.2, OL, 0, true);
    }
  };
  R.flamingo = function (f) {
    line([-2, 12, -2, 26, -1, 40], 2.6, '#ff6fa9');
    line([-7, 40, 5, 40], 2.4, '#ff6fa9');
    if (f.atk) { line([2, 12, 22, 20, 38, 14], 2.6, '#ff6fa9'); ell(40, 14, 4, 3, '#ff6fa9'); }
    else line([2, 12, 12, 22, 0, 26], 2.6, '#ff6fa9');
    path('M-24,-2 L-36,-8 L-32,4 Z', '#ff4f9a');
    ell(-4, 2, 22, 13, '#ff86bd', -0.1);
    shine(-10, -4, 9, 4, -0.2);
    path('M-20,0 C-14,-8 4,-8 6,2 C0,8 -14,8 -20,0 Z', '#ff5fa6');
    curve('M10,-6 C24,-16 6,-26 10,-36 C12,-42 18,-44 22,-42', 6, '#ff86bd');
    ell(22, -42, 7.5, 6.5, '#ff86bd');
    path('M27,-45 C35,-45 37,-38 35,-31 C33,-35 30,-38 27,-39 Z', '#f6efe2');
    path('M34,-36 C36,-34 36,-32 35,-31 C33,-33 32,-34 32,-35 Z', '#222');
    eye(22, -44, 3);
  };
  R.parrot = function (f) {
    line([-16, 36, 16, 36], 4, '#8a5a2c');
    path('M-8,20 L-30,42 L-22,44 L-2,26 Z', '#e8322c');
    path('M-4,22 L-20,46 L-12,46 L2,26 Z', '#2f6fe0');
    birdLeg(-4, 30, -4, 35, '#8b8b8b'); birdLeg(6, 30, 6, 35, '#8b8b8b');
    ell(0, 8, 18, 24, '#e8322c');
    shine(-6, -4, 7, 5, -0.3);
    path('M-16,0 C-10,-8 4,-4 6,8 C4,22 -10,26 -18,16 Z', '#2f6fe0');
    path('M-14,4 C-8,0 2,2 4,8 C-2,10 -10,10 -14,4 Z', '#ffd23b');
    ell(8, -18, 14, 13, '#e8322c');
    ell(13, -18, 7, 6.5, '#fff');
    path('M20,-22 C30,-24 34,-14 28,-6 C26,-10 23,-13 20,-13 Z', '#f3e6c8');
    path('M21,-13 C24,-12 26,-9 26,-7 C23,-8 21,-10 20,-12 Z', '#3a3a3a');
    eye(13, -19, 3.8);
    if (f.atk) { g.save(); g.globalAlpha = 0.9; ell(38, -12, 3, 2, '#c98b4b'); g.restore(); }
  };
  R.longneck = function (f) {
    path('M-24,10 C-40,10 -54,16 -64,24 C-48,28 -36,26 -22,22 Z', '#5a6dcc');
    for (const [x, c] of [[-22, '#4f60b8'], [10, '#4f60b8'], [-14, '#6c7fe0'], [18, '#6c7fe0']]) {
      path('M' + (x - 6) + ',20 L' + (x + 6) + ',20 L' + (x + 7) + ',40 L' + (x - 7) + ',40 Z', c);
      ell(x, 40, 8, 2.4, '#e8e0c0');
    }
    ell(-4, 12, 32, 20, '#6c7fe0');
    shine(-12, 0, 14, 5, -0.15);
    ell(-16, 8, 5, 3.4, '#93a3f0', 0, true); ell(-2, 4, 4, 3, '#93a3f0', 0, true); ell(-8, 18, 4, 3, '#93a3f0', 0, true);
    path('M12,0 C22,-14 24,-34 28,-46 L40,-46 C38,-30 34,-10 26,10 Z', '#6c7fe0');
    ell(38, -48, 12, 9, '#6c7fe0');
    shine(34, -53, 5, 2.5, -0.2);
    eye(40, -51, 3.6);
    g.lineWidth = 2; g.beginPath(); g.arc(42, -46, 5, 0.3, 1.4); g.stroke(); ink();
    blush(36, -44, 3.5);
  };
  R.owl = function (f) {
    line([-8, 34, -8, 40], 3, '#f39a1e'); line([8, 34, 8, 40], 3, '#f39a1e');
    path('M-14,-14 L-20,-34 L-4,-20 Z', '#6b4a2c');
    path('M14,-14 L22,-34 L6,-20 Z', '#6b4a2c');
    ell(0, 8, 25, 29, '#8a6440');
    ell(2, 16, 15, 18, '#f2dfbd', 0, true);
    g.lineWidth = 1.8; g.strokeStyle = '#b08a5a';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = -4 + j * 10 + (i % 2) * 5, y = 8 + i * 8; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x, y + 3); g.lineTo(x + 3, y); g.stroke(); }
    ink();
    ell(-20, 12, 8, 18, '#6b4a2c', 0.1);
    ell(22, 12, 8, 18, '#6b4a2c', -0.1);
    ell(-5, -8, 11, 11, '#f6e6c4');
    ell(11, -8, 11, 11, '#f6e6c4');
    eye(-5, -8, 7.2, { iris: '#ffbf1f', look: f.atk ? 1.5 : 1 });
    eye(11, -8, 7.2, { iris: '#ffbf1f', look: f.atk ? 1.5 : 1 });
    path('M1,-2 L4,7 L7,-2 Z', '#ff9c1a');
  };
  R.peacock = function (f) {
    const n = 9, spread = f.atk ? 1.0 : 0.82;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1.5 - spread / 2 + spread * i / (n - 1)) - 0.25;
      const cx = -10 + Math.cos(a) * 28, cy = 10 + Math.sin(a) * 28;
      ell(cx, cy, 9, 30, i % 2 ? '#1f9a6e' : '#27b07f', a + Math.PI / 2);
      const ex = -10 + Math.cos(a) * 46, ey = 10 + Math.sin(a) * 46;
      ell(ex, ey, 6.5, 7.5, '#e9c03c', a + Math.PI / 2);
      ell(ex, ey, 3.8, 4.4, '#1f4fbf', a + Math.PI / 2, true);
      ell(ex, ey, 1.6, 1.8, '#10204a', 0, true);
    }
    birdLeg(-2, 30, -3, 40, '#8b8b8b'); birdLeg(8, 30, 9, 40, '#8b8b8b');
    ell(4, 16, 14, 18, '#1f5fd1');
    shine(0, 8, 5, 6, -0.3);
    path('M4,2 C6,-10 8,-16 12,-20 L20,-18 C16,-12 14,-4 14,4 Z', '#1f5fd1');
    ell(15, -21, 8, 8, '#1f5fd1');
    for (let i = 0; i < 3; i++) { line([13 + i * 2, -28, 10 + i * 4, -38], 1.4, '#1f5fd1'); ell(10 + i * 4, -39, 2.2, 2.2, '#27b07f'); }
    path('M22,-23 L28,-21 L22,-19 Z', '#e0c49a');
    ell(17, -23, 4, 1.6, '#fff', 0, true);
    eye(17, -22, 2.8);
  };

  // ---------- the witch gang ----------
  function witchLegs(f, boot) {
    const o = (f.frame || 0) ? 5 : -5;
    for (const [x, d] of [[-6 - o, 1], [6 + o, 0]]) {
      line([x, 26, x, 36], 3.2, '#3a2d4a');
      path('M' + (x - 4) + ',34 L' + (x - 4) + ',40 L' + (x + 12) + ',41 C' + (x + 14) + ',37 ' + (x + 8) + ',36 ' + (x + 4) + ',34 Z', boot || '#2a2235');
    }
  }
  function witchDress(color, stars) {
    path('M-11,-8 L11,-8 L23,32 L17,28 L11,35 L5,28 L-1,35 L-7,28 L-13,35 L-21,30 Z', color);
    shine(-6, 4, 4, 14, 0.15, 0.22);
    path('M-12,2 L13,2 L14,6 L-13,6 Z', '#2a1838');
    if (stars) { star(-6, 16, 4, '#ffd84a'); star(10, 22, 3.5, '#ffd84a'); star(2, 10, 2.8, '#ffd84a'); }
  }
  function witchArm(f, color, skin, hold) {
    if (f.atk) {
      path('M4,-6 C12,-12 18,-18 22,-22 L28,-16 C22,-12 14,-4 8,2 Z', color);
      ell(27, -21, 5, 5, skin);
    } else {
      path('M4,-6 C12,-4 20,0 24,2 L22,10 C16,8 10,6 2,4 Z', color);
      ell(26, 6, 5, 5, skin);
    }
  }
  function witchHead(skin, hair, o) {
    o = o || {};
    path('M-10,-26 C-20,-10 -22,6 -14,12 C-10,2 -6,-6 -1,-12 Z', hair);
    ell(4, -19, 12, 12.5, skin);
    shine(-1, -25, 5, 3, -0.4, 0.35);
    path('M12,-22 C20,-22 27,-18 29,-13 C22,-13 16,-14 12,-16 Z', skin);
    ell(24, -16, 1.6, 1.6, '#5e8a2e', 0, true);
    eye(7, -23, 3.6, { brow: o.mean ? 1 : 0 });
    g.lineWidth = 2.4; g.beginPath(); g.moveTo(4, -11); g.quadraticCurveTo(10, -6, 17, -11); g.stroke(); ink();
    path('M9,-8.6 L11,-5.6 L13,-8.4 Z', '#fff');
    blush(1, -14, 3.5);
  }
  function witchHat(o) {
    o = o || {};
    const c = o.color || '#2a2235';
    path('M-12,-31 C-9,-44 -6,-56 -16,-68 C2,-64 10,-50 14,-31 Z', c);
    ell(2, -30, 21, 5, c);
    path('M-10,-36 L13,-36 L14,-31 L-11,-31 Z', o.band || '#a65ad6');
    if (o.crown) {
      path('M-10,-40 L-6,-48 L-2,-41 L2,-50 L6,-41 L10,-48 L13,-38 L-10,-36 Z', '#ffd23b');
      ell(2, -44, 1.8, 1.8, '#e8322c', 0, true);
    } else path('M-1,-37 L5,-37 L5,-30 L-1,-30 Z', '#ffd23b');
  }
  R.witch = function (f) {
    path('M-8,-8 C-20,6 -26,24 -24,34 L-12,30 Z', '#3b1f55');
    witchLegs(f);
    witchDress('#7a35b0');
    witchArm(f, '#7a35b0', '#8fd14f');
    witchHead('#8fd14f', '#ff7a1a', { mean: f.atk });
    witchHat();
  };
  R.broomwitch = function (f) {
    g.save(); g.translate(0, -6);
    if (true) { g.save(); g.globalAlpha = 0.5; for (let i = 0; i < 3; i++) line([-70 - i * 4, 4 + i * 8, -60 - i * 4, 4 + i * 8], 1.5, '#fff'); g.restore(); }
    path('M-36,14 L-58,6 L-62,30 L-36,24 Z', '#e3b04b');
    g.lineWidth = 1.6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-38, 16 + i * 2.5); g.lineTo(-58, 10 + i * 6); g.stroke(); } ink();
    path('M-38,12 L-34,12 L-34,26 L-38,26 Z', '#a6402a');
    line([-34, 19, 38, 14], 4, '#9a6532');
    line([10, 18, 16, 28], 3.2, '#3a2d4a');
    path('M12,26 L12,32 L28,33 C30,29 24,28 20,26 Z', '#2a2235');
    path('M-11,-8 L11,-8 L18,20 L-16,20 Z', '#7a35b0');
    path('M-12,2 L13,2 L14,6 L-13,6 Z', '#2a1838');
    path('M4,-6 C12,0 20,8 24,12 L18,18 C12,12 8,8 2,4 Z', '#7a35b0');
    ell(24, 15, 5, 5, '#8fd14f');
    witchHead('#8fd14f', '#ff7a1a', { mean: true });
    g.save(); g.translate(2, -30); g.rotate(-0.25); g.translate(-2, 30); witchHat({ band: '#4fc3f7' }); g.restore();
    g.restore();
  };
  R.pumpkinwitch = function (f) {
    path('M-8,-8 C-20,6 -26,24 -24,34 L-12,30 Z', '#4a2a12');
    witchLegs(f);
    witchDress('#e0702a');
    witchArm(f, '#e0702a', '#8fd14f');
    witchHead('#8fd14f', '#3a2a20', { mean: true });
    if (f.nohat) {
      g.lineWidth = 2.4; g.strokeStyle = '#3a2a20';
      for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-6 + i * 4, -30); g.lineTo(-9 + i * 5, -38 - (i % 2) * 4); g.stroke(); }
      ink();
      return;
    }
    // jack-o-lantern helmet
    g.save(); g.translate(4, -34);
    path('M-1,-18 C0,-24 4,-26 6,-24 C4,-22 3,-19 3,-16 Z', '#3f8f2a');
    ell(0, 0, 21, 16, '#ff8a1f');
    ell(-9, 0, 9, 15, null); ell(9, 0, 9, 15, null);
    shine(-10, -7, 6, 3, -0.3, 0.35);
    path('M2,-6 L8,-12 L12,-4 Z', '#4a1d00');
    path('M-10,-6 L-4,-12 L0,-4 Z', '#4a1d00');
    path('M-10,4 L-6,8 L-2,4 L2,8 L6,4 L10,8 L13,3 C10,12 -8,13 -12,4 Z', '#4a1d00');
    g.save(); g.globalAlpha = 0.65; ell(6, -7, 2, 2, '#ffd84a', 0, true); ell(-5, -7, 2, 2, '#ffd84a', 0, true); g.restore();
    g.restore();
  };
  R.grandwitch = function (f) {
    path('M-8,-10 C-26,2 -34,24 -30,38 L-6,32 Z', '#8e1f4a');
    witchLegs(f, '#1a1424');
    witchDress('#4b1d7a', true);
    // wand
    if (f.atk) { line([24, -20, 30, -40], 2.4, '#5a3a1c'); star(31, -44, 7, '#ffef5a'); }
    else { line([26, 6, 40, -8], 2.4, '#5a3a1c'); star(42, -11, 7, '#ffef5a'); }
    witchArm(f, '#4b1d7a', '#9adf5a');
    witchHead('#9adf5a', '#d8d8ea', { mean: true });
    witchHat({ color: '#1e1230', band: '#c77dff', crown: true });
  };
  function spiderBody(o) {
    const fr = o.frame ? 1 : -1;
    const roots = [-12, -5, 2, 9];
    for (let pass = 0; pass < 2; pass++) {
      roots.forEach((rx, i) => {
        const side = pass === 0 ? 1 : -1;
        const sx = (i - 1.5) * 13 + (i % 2 ? fr : -fr) * 4 * side;
        const kx = rx + (i - 1.5) * 9, ky = -8 - (i === 1 || i === 2 ? 4 : 0);
        const kx2 = rx + (i - 1.5) * 15, ky2 = (i === 1 || i === 2) ? -6 : 0;
        line([rx, 12, kx2, ky2, rx + (i - 1.5) * 22 + (i % 2 ? fr : -fr) * 3 * side, 40], pass === 0 ? 2.6 : 3.2, pass === 0 ? '#2d2448' : o.leg);
      });
    }
    {
      {
        ell(-14, 6, 21, 18, o.body);
        if (o.hairy) {
          g.lineWidth = 2.2;
          for (let i = 0; i < 16; i++) { const a = Math.PI * (0.6 + 1.5 * i / 15); g.beginPath(); g.moveTo(-14 + Math.cos(a) * 19, 6 + Math.sin(a) * 16); g.lineTo(-14 + Math.cos(a) * 25, 6 + Math.sin(a) * 21); g.stroke(); }
          ink();
          path('M-20,0 L-8,0 L-14,6 Z', '#ff6a1a'); path('M-20,12 L-8,12 L-14,6 Z', '#ff6a1a');
        } else {
          ell(-18, 2, 5, 3.4, o.mark, -0.4, true); ell(-8, 10, 4, 3, o.mark, -0.4, true);
        }
        shine(-20, -4, 8, 4, -0.4, 0.3);
      }
    }
    ell(10, 12, 13, 12, o.body);
    eye(10, 8, 5, { pupil: '#d01818', brow: 1 });
    eye(19, 10, 4.4, { pupil: '#d01818', brow: -1 });
    ell(4, 3, 1.6, 1.6, '#ff4a4a', 0, true); ell(15, 2, 1.6, 1.6, '#ff4a4a', 0, true);
    path('M14,20 L16,27 L18,20 Z', '#fff'); path('M19,19 L21,25 L23,18 Z', '#fff');
  }
  R.spider = function (f) { spiderBody({ frame: f.frame, body: '#3b2d5c', leg: '#3b2d5c', mark: '#7a5fc0' }); };
  R.giantspider = function (f) { spiderBody({ frame: f.frame, body: '#2b2234', leg: '#2b2234', hairy: true }); };
  function zombieLegs(f, pants, shoe, skate) {
    const o = (f.frame || 0) ? 5 : -5;
    for (const x of [-6 - o, 6 + o]) {
      path('M' + (x - 5) + ',18 L' + (x + 5) + ',18 L' + (x + 5) + ',35 L' + (x - 5) + ',35 Z', pants);
      if (skate) {
        path('M' + (x - 5) + ',30 L' + (x + 5) + ',30 L' + (x + 11) + ',37 L' + (x - 5) + ',37 Z', '#1a1a1a');
        line([x - 7, 40, x + 12, 40], 1.8, '#d8e2ea');
        line([x - 2, 37, x - 2, 40, x + 7, 37, x + 7, 40], 1, '#d8e2ea');
      } else path('M' + (x - 6) + ',34 L' + (x + 10) + ',34 C' + (x + 12) + ',38 ' + (x + 10) + ',41 ' + (x + 6) + ',41 L' + (x - 6) + ',41 Z', shoe);
    }
  }
  function zombieHead(o) {
    o = o || {};
    ell(4, -18, 13, 14, o.skin || '#8fc46b');
    shine(-2, -25, 5, 3, -0.4, 0.3);
    if (!o.bald && !o.helmet) path('M-9,-22 L-6,-32 L-2,-26 L2,-34 L6,-27 L11,-33 L13,-24 C8,-28 -2,-28 -9,-22 Z', '#3b2a20');
    eye(10, -20, 4.8, { pupil: '#3a3a10' });
    eye(1, -21, 3.2, { pupil: '#3a3a10' });
    path('M5,-9 C10,-5 16,-6 18,-10 C14,-12 9,-12 5,-9 Z', '#3a1010');
    path('M9,-10.6 L11,-7 L13,-10.6 Z', '#fff');
    if (!o.helmet) { g.lineWidth = 1.6; g.beginPath(); g.moveTo(-6, -14); g.lineTo(-6, -6); for (let i = 0; i < 3; i++) { g.moveTo(-8, -13 + i * 3); g.lineTo(-4, -13 + i * 3); } g.stroke(); ink(); }
  }
  R.zombie = function (f) {
    zombieLegs(f, '#6b4f2f', '#2a1f18');
    path('M-4,-6 C6,-6 18,-6 28,-8 L28,-1 C18,0 8,0 -4,0 Z', '#7fb26a');
    ell(30, -4, 5, 4.4, '#7fb26a');
    path('M-13,-8 L13,-8 L15,22 L9,18 L3,23 L-3,18 L-9,22 L-15,20 Z', '#4f84b8');
    shine(-6, 2, 4, 10, 0.1, 0.2);
    ell(-3, 7, 4, 3, '#7fb26a');
    path('M-2,0 C8,0 20,0 30,2 L30,9 C20,9 8,8 -2,8 Z', '#8fc46b');
    path('M-2,-1 L8,-1 L8,8 L-2,8 Z', '#4f84b8');
    ell(32, 5, 5.4, 4.8, '#8fc46b');
    zombieHead();
  };
  R.hockey = function (f) {
    zombieLegs(f, '#202020', '#111', true);
    path('M-12,14 L12,14 L13,22 L-13,22 Z', '#202020');
    // stick
    if (f.atk) { line([16, -2, -14, -40], 3, '#c7894a'); path('M-18,-44 L-10,-38 L-20,-32 Z', '#2a2a2a'); }
    else { line([22, 4, 34, 38], 3, '#c7894a'); path('M30,36 L48,36 C50,40 46,42 42,42 L30,41 Z', '#2a2a2a'); }
    path('M-14,-8 L14,-8 L16,16 L-16,16 Z', '#d63031');
    path('M-16,10 L16,10 L16,15 L-16,15 Z', '#fff');
    g.fillStyle = '#fff'; g.font = '900 13px sans-serif'; g.textAlign = 'center'; g.fillText('13', 0, 6);
    if (f.atk) { path('M4,-6 C10,-8 14,-6 16,-4 L14,2 C10,0 6,0 2,0 Z', '#d63031'); ell(16, -2, 5, 5, '#2a2a2a'); }
    else { path('M2,-6 C10,-4 18,0 22,2 L20,8 C14,8 8,6 0,4 Z', '#d63031'); path('M14,-2 L18,-2 L18,8 L14,8 Z', '#fff'); ell(23, 5, 5, 5, '#2a2a2a'); }
    zombieHead({ helmet: true });
    path('M-10,-24 C-10,-36 18,-38 18,-24 L16,-22 L-8,-22 Z', '#2f5fbf');
    shine(0, -32, 7, 2.5, -0.1, 0.4);
    g.lineWidth = 1.5; g.strokeStyle = '#cfd8e0';
    g.beginPath(); g.moveTo(16, -24); g.lineTo(18, -8); g.moveTo(12, -23); g.lineTo(13, -7); g.moveTo(12, -18); g.lineTo(19, -18); g.moveTo(12, -12); g.lineTo(19, -12); g.stroke(); ink();
  };
  R.bigzombie = function (f) {
    g.save(); g.scale(1.12, 1);
    zombieLegs(f, '#3f5f9a', '#2a1f18');
    path('M-4,-8 C8,-10 22,-10 32,-12 L32,-2 C20,-1 8,0 -4,0 Z', '#8fc46b');
    ell(34, -7, 7, 6, '#8fc46b');
    path('M-18,-10 L18,-10 L20,22 L-20,22 Z', '#d9c9a3');
    path('M-14,0 L14,0 L16,22 L-16,22 Z', '#3f5f9a');
    path('M-14,-10 L-8,-10 L-8,2 L-14,2 Z', '#3f5f9a'); path('M8,-10 L14,-10 L14,2 L8,2 Z', '#3f5f9a');
    ell(-11, 2, 2, 2, '#ffd23b'); ell(11, 2, 2, 2, '#ffd23b');
    path('M-2,0 C10,-1 24,-1 34,1 L34,10 C22,10 10,10 -2,9 Z', '#9ad070');
    ell(37, 6, 7, 6, '#9ad070');
    g.restore();
    g.save(); g.translate(2, -4);
    zombieHead({ bald: true, skin: '#84b862' });
    path('M-8,-30 L14,-24 L13,-20 L-9,-26 Z', '#f1e6cc');
    g.restore();
  };

  // ---------- friends for the runner ----------
  R.gorilla = function (f) {
    const fr = f.frame ? 1 : 0;
    const legA = fr ? [-14, 22, -24, 38] : [-14, 22, -4, 40];
    const legB = fr ? [2, 22, 12, 40] : [2, 22, -8, 38];
    line([-14, 18].concat(legA.slice(2)), 9, '#3a3a48');
    line([-14, 0, fr ? -26 : -2, 30], 8, '#3a3a48');
    ell(-6, 6, 26, 22, '#4a4a5a');
    ell(4, 10, 13, 13, '#6b6b7a', 0, true);
    shine(-14, -4, 10, 5, -0.3, 0.25);
    line([2, 18].concat(legB.slice(2)), 9, '#4a4a5a');
    ell(legB[2] + 4, legB[3], 7, 3.4, '#2e2e38');
    ell(18, -16, 15, 14, '#4a4a5a');
    ell(23, -12, 11, 9.5, '#b3a296');
    path('M10,-22 C16,-27 28,-27 34,-21 L33,-18 C26,-22 16,-22 11,-19 Z', '#3a3a48');
    eye(21, -18, 3.3); eye(29, -18, 3);
    ell(27, -11, 1.4, 1.1, OL, 0, true); ell(31, -11, 1.4, 1.1, OL, 0, true);
    g.lineWidth = 2.2; g.beginPath(); g.moveTo(20, -6); g.quadraticCurveTo(26, -2, 32, -7); g.stroke(); ink();
    line([10, -2, fr ? 30 : 16, fr ? 22 : 32], 8, '#4a4a5a');
    ell(fr ? 31 : 17, fr ? 25 : 34, 6, 5, '#2e2e38');
  };
  R.bat = function (f) {
    const up = f.frame ? -1 : 1;
    path('M-4,0 C-14,' + (-12 * up) + ' -28,' + (-10 * up) + ' -36,' + (-2 * up) + ' C-30,0 -26,4 -22,2 C-18,6 -12,6 -6,4 Z', '#3a2456');
    path('M4,0 C14,' + (-12 * up) + ' 28,' + (-10 * up) + ' 36,' + (-2 * up) + ' C30,0 26,4 22,2 C18,6 12,6 6,4 Z', '#3a2456');
    ell(0, 2, 9, 9, '#4a2f6a');
    path('M-6,-5 L-8,-14 L-2,-7 Z', '#4a2f6a'); path('M6,-5 L8,-14 L2,-7 Z', '#4a2f6a');
    eye(-3, 0, 2.6, { pupil: '#c01818' }); eye(4, 0, 2.6, { pupil: '#c01818' });
    path('M-2,6 L-1,9 L0,6 Z', '#fff'); path('M2,6 L3,9 L4,6 Z', '#fff');
  };

  // ---------- things ----------
  R.potato = function () { potato(0, 0, 2.2, true); };
  R.egg_shot = function () {
    g.save(); g.globalAlpha = 0.35; ell(0, 0, 17, 19, '#fff6c0', 0, true); g.restore();
    egg(0, 0, 1.05);
    ell(4, 4, 1.6, 1.3, '#d9b98a', 0, true); ell(-5, 7, 1.3, 1.1, '#d9b98a', 0, true); ell(6, -4, 1.1, 1, '#d9b98a', 0, true);
  };
  R.jack = function () {
    path('M-2,-20 C-1,-28 5,-30 8,-27 C5,-25 4,-22 4,-18 Z', '#3f8f2a');
    ell(0, 0, 25, 20, '#ff8a1f');
    ell(-11, 0, 11, 19, null); ell(11, 0, 11, 19, null);
    shine(-12, -9, 7, 3.5, -0.3, 0.35);
    path('M3,-7 L10,-14 L14,-4 Z', '#4a1d00'); path('M-12,-7 L-5,-14 L-1,-4 Z', '#4a1d00');
    path('M-13,5 L-8,10 L-3,5 L2,10 L7,5 L12,10 L15,3 C12,15 -10,16 -14,5 Z', '#4a1d00');
    g.save(); g.globalAlpha = 0.7; ell(8, -8, 2.4, 2.4, '#ffd84a', 0, true); ell(-6, -8, 2.4, 2.4, '#ffd84a', 0, true); g.restore();
  };
  R.hay = function (f) {
    g.save(); g.rotate(f.spin || 0);
    ell(0, 0, 22, 22, '#e8c35a');
    g.lineWidth = 1.6; g.strokeStyle = '#b8902a';
    for (let r = 6; r < 20; r += 5) { g.beginPath(); g.arc(0, 0, r, 0.3, TAU - 0.6); g.stroke(); }
    ink();
    shine(-8, -9, 7, 4, -0.5, 0.4);
    g.restore();
  };
  R.log = function () {
    path('M-24,-12 L22,-12 L22,12 L-24,12 Z', '#8a5a2c');
    ell(22, 0, 8, 12, '#c9955a');
    g.lineWidth = 1.5; g.beginPath(); g.arc(22, 0, 4, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(-18, -4); g.lineTo(10, -4); g.moveTo(-14, 4); g.lineTo(6, 4); g.stroke(); ink();
  };
  R.rock = function () {
    path('M-24,14 C-26,0 -16,-16 -2,-16 C14,-16 26,-4 24,14 Z', '#8d8d99');
    shine(-8, -8, 8, 4, -0.3, 0.4);
    ell(8, 4, 3, 2, '#6d6d79', 0, true);
  };
  R.mushroom = function () {
    path('M-6,0 L6,0 L8,16 L-8,16 Z', '#f6efe2');
    path('M-24,2 C-24,-18 24,-18 24,2 Z', '#e8322c');
    ell(-10, -8, 4, 3, '#fff', 0, true); ell(6, -10, 5, 3.5, '#fff', 0, true); ell(16, -2, 3, 2.4, '#fff', 0, true);
  };
  R.web = function () {
    g.lineWidth = 1.6; g.strokeStyle = '#e8e8f4';
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); g.stroke(); }
    for (let r = 6; r <= 24; r += 6) { g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i * TAU / 8; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }
    ink();
    g.save(); g.translate(4, 6); g.scale(0.35, 0.35); spiderBody({ frame: 0, body: '#3b2d5c', leg: '#3b2d5c', mark: '#7a5fc0' }); g.restore();
  };
  R.banana = function () {
    path('M-16,-8 C-14,10 4,16 18,6 C20,4 20,2 18,2 C6,8 -6,4 -10,-10 Z', '#ffd93b');
    line([-15, -9, -16, -13], 2, '#6b4a2c');
    shine(-4, 4, 6, 2, 0.5, 0.4);
  };
  R.coop = function () {
    path('M-30,-6 L0,-30 L30,-6 Z', '#8e2a1c');
    path('M-26,-8 L26,-8 L26,30 L-26,30 Z', '#c8402c');
    g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-26, -2 + i * 8); g.lineTo(26, -2 + i * 8); g.stroke(); } ink();
    path('M-10,6 L10,6 L10,30 L-10,30 Z', '#fff7e0');
    g.lineWidth = 2.4; g.beginPath(); g.moveTo(-10, 6); g.lineTo(10, 30); g.moveTo(10, 6); g.lineTo(-10, 30); g.stroke(); ink();
    ell(0, -12, 5, 5, '#fff7e0');
  };

  R.pine = function (f) {
    line([0, 30, 0, 40], 5, '#6b4a2c');
    path('M0,-40 L22,0 L10,0 L28,30 L-28,30 L-10,0 L-22,0 Z', f.dark ? '#16382c' : '#2f7a3e');
    g.save(); g.globalAlpha = 0.25; path('M0,-40 L-22,0 L-10,0 L-28,30 L0,30 Z', '#000', true); g.restore();
  };
  R.deadtree = function () {
    path('M-5,40 L-4,0 C-10,-10 -24,-16 -30,-28 L-26,-30 C-18,-20 -10,-16 -3,-10 L-2,-36 L2,-36 L3,-14 C10,-22 18,-28 26,-30 L28,-26 C18,-22 10,-14 5,-4 L6,40 Z', '#3a2a40');
  };
  R.tomb = function (f) {
    path('M-14,36 L-14,4 C-14,-14 14,-14 14,4 L14,36 Z', '#8d8a9e');
    shine(-6, 0, 3, 10, 0, 0.3);
    g.lineWidth = 2.2; g.beginPath(); g.moveTo(-7, 6); g.lineTo(7, 6); g.moveTo(-7, 13); g.lineTo(5, 13); g.moveTo(0, -4); g.lineTo(0, 0); g.stroke(); ink();
    path('M-20,40 C-10,32 10,32 20,40 Z', '#2f3d26');
  };
  R.sunflower = function () {
    line([0, 0, 0, 40], 3, '#3f8a2a');
    ell(-7, 24, 7, 3.5, '#4fa83a', -0.5);
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10; ell(Math.cos(a) * 10, -4 + Math.sin(a) * 10, 6, 3.2, '#ffcf2e', a); }
    ell(0, -4, 7.5, 7.5, '#7a4a1e');
  };
  R.fence = function () {
    path('M-40,-6 L40,-6 L40,2 L-40,2 Z', '#d9b58a');
    path('M-40,12 L40,12 L40,20 L-40,20 Z', '#d9b58a');
    for (const x of [-30, 0, 30]) path('M' + (x - 5) + ',-16 L' + x + ',-22 L' + (x + 5) + ',-16 L' + (x + 5) + ',30 L' + (x - 5) + ',30 Z', '#f2d7ae');
  };

  // ---------- drawing, with a cache so it stays fast ----------
  const BOX_L = 72, BOX_T = 82, BOX_W = 144, BOX_H = 132;
  const FLAT = { fence: 1, web: 1 };
  const cache = new Map();
  function fkey(f) { return f ? ((f.frame | 0) + '' + (f.atk ? 1 : 0) + (f.hurt | 0) + (f.chew ? 1 : 0) + (f.nohat ? 1 : 0) + (f.crack ? 1 : 0) + (f.spin ? Math.round(f.spin * 4) : '')) : ''; }
  function render(key, px, f, hit) {
    const c = document.createElement('canvas');
    const s = px / 100;
    c.width = Math.ceil(BOX_W * s); c.height = Math.ceil(BOX_H * s);
    const x = c.getContext('2d');
    g = x;
    x.setTransform(s, 0, 0, s, BOX_L * s, BOX_T * s);
    ink();
    try { R[key](f || {}); } catch (e) { console.error(e); }
    if (!FLAT[key]) {
      // soft light from above and shade underneath, so everything looks round
      x.globalCompositeOperation = 'source-atop';
      const lg = x.createLinearGradient(0, -48, 0, 44);
      lg.addColorStop(0, 'rgba(255,255,240,.30)'); lg.addColorStop(0.32, 'rgba(255,255,240,.06)');
      lg.addColorStop(0.62, 'rgba(0,0,30,0)'); lg.addColorStop(1, 'rgba(20,10,40,.34)');
      x.fillStyle = lg; x.fillRect(-BOX_L, -BOX_T, BOX_W, BOX_H);
      const rg = x.createRadialGradient(-14, -22, 2, -14, -22, 46);
      rg.addColorStop(0, 'rgba(255,255,255,.16)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = rg; x.fillRect(-BOX_L, -BOX_T, BOX_W, BOX_H);
      x.globalCompositeOperation = 'source-over';
    }
    if (hit) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(0, 0, c.width, c.height); }
    g = null;
    return c;
  }
  function get(key, px, f, hit) {
    px = Math.max(12, Math.ceil(px / 6) * 6);
    const k = key + '|' + px + '|' + fkey(f) + (hit ? 'h' : '');
    let c = cache.get(k);
    if (!c) { if (cache.size > 500) cache.clear(); c = render(key, px, f, hit); cache.set(k, c); }
    return c;
  }
  // x,y = where the creature's middle goes; size = how big (about its height)
  function draw(ctx, key, x, y, size, o) {
    o = o || {};
    if (!R[key]) return false;
    const dpr = o.dpr || 1;
    const c = get(key, size * dpr, o.f, o.hit);
    const s = size / 100;
    ctx.save();
    ctx.translate(x, y);
    if (o.rot) ctx.rotate(o.rot);
    const fx = (o.flip ? -1 : 1) * (o.sx || 1), fy = o.sy || 1;
    if (fx !== 1 || fy !== 1) ctx.scale(fx, fy);
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    ctx.drawImage(c, -BOX_L * s, -BOX_T * s, BOX_W * s, BOX_H * s);
    ctx.restore();
    return true;
  }
  // draw straight onto a canvas without the cache (for backgrounds)
  function direct(ctx, key, x, y, size, o) {
    o = o || {};
    if (!R[key]) return;
    ctx.save(); ctx.translate(x, y);
    const s = size / 100;
    ctx.scale(s * (o.flip ? -1 : 1), s);
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    g = ctx; ink();
    try { R[key](o.f || {}); } catch (e) { console.error(e); }
    g = null;
    ctx.restore();
  }
  // a square picture for buttons and the book, trimmed to fit
  const iconCache = new Map();
  function icon(key, px, f) {
    const k = key + '|' + px + '|' + fkey(f);
    if (iconCache.has(k)) return iconCache.get(k);
    if (!R[key]) return null;
    const big = render(key, px * 2.2, f);
    const x = big.getContext('2d');
    const d = x.getImageData(0, 0, big.width, big.height).data;
    let x0 = big.width, y0 = big.height, x1 = 0, y1 = 0;
    for (let yy = 0; yy < big.height; yy += 2) for (let xx = 0; xx < big.width; xx += 2) {
      if (d[(yy * big.width + xx) * 4 + 3] > 20) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
    }
    const out = document.createElement('canvas');
    out.width = out.height = px;
    if (x1 > x0) {
      const w = x1 - x0 + 2, h = y1 - y0 + 2, sc = (px * 0.92) / Math.max(w, h);
      out.getContext('2d').drawImage(big, x0, y0, w, h, (px - w * sc) / 2, (px - h * sc) / 2 + (h < w ? (px - h * sc) / 4 : 0), w * sc, h * sc);
    }
    const url = out.toDataURL();
    iconCache.set(k, url);
    return url;
  }
  return { draw, direct, icon, has: (k) => !!R[k], R, helpers: { potato, egg, star } };
})();
