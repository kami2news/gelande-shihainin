/* ===== Ver2 α11：2D の描き方 =====
   光は左上、陰は青（夏は深い緑）、輪郭線・粒子・四隅の暗さは使わない。大きな面と、まとまった林で見せる。
   コースは山肌より明るくして、いちばん先に目に入るようにする */
function drawCloud(c, x, y, s, kind) {
  const u = s * 1.1, C = kind === 'rain' ? ['#b9c8d6', '#9db0c2'] : kind === 'blizzard' ? ['#e4ecf3', '#c9d7e4'] : ['#ffffff', '#e3eef8'], g = c.createLinearGradient(0, y - 18 * u, 0, y + 8 * u); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]);
  c.save(); c.globalAlpha = kind === 'snow' ? 0.7 : 0.94; c.fillStyle = g; c.beginPath(); c.moveTo(x - 26 * u, y + 7 * u); c.bezierCurveTo(x - 38 * u, y + 7 * u, x - 38 * u, y - 5 * u, x - 25 * u, y - 5 * u); c.bezierCurveTo(x - 22 * u, y - 16 * u, x - 6 * u, y - 20 * u, x + u, y - 10 * u); c.bezierCurveTo(x + 8 * u, y - 17 * u, x + 21 * u, y - 12 * u, x + 21 * u, y - 3 * u); c.bezierCurveTo(x + 34 * u, y - 5 * u, x + 36 * u, y + 7 * u, x + 25 * u, y + 7 * u); c.closePath(); c.fill(); c.restore();
}
function paintTree(g, t, o) {
  if (t.k && !o.summer) return; const x = t.x, y = t.y, s = t.s * 1.12, far = 1 - t.t, sn = o.summer ? 0 : 0.35 + 0.65 * o.sA;
  const hz = o.summer ? [168, 208, 176] : [176, 204, 230], lit = MIXC(o.summer ? [62, 142, 96] : [46, 116, 112], hz, far * 0.55), shd = MIXC(o.summer ? [30, 100, 82] : [24, 78, 92], hz, far * 0.5), wl = RGBS(MIXC([255, 255, 255], hz, far * 0.12), sn), ws = RGBS(MIXC([196, 218, 240], hz, far * 0.3), sn);
  g.fillStyle = (o.summer ? 'rgba(26,92,78,' : 'rgba(84,134,196,') + (0.26 - far * 0.1).toFixed(2) + ')'; g.beginPath(); g.ellipse(x + s * 0.95, y + s * 0.02, s * 1.25, s * 0.24, 0.06, 0, 7); g.fill();
  if (t.k) {   // 広葉樹（夏と秋だけ）
    const a = o.autumn || 0, L = MIXC(MIXC([136, 192, 92], [238, 170, 70], a), hz, far * 0.45), D = MIXC(MIXC([84, 152, 82], [212, 112, 56], a), hz, far * 0.45); g.fillStyle = RGBS(MIXC([104, 82, 70], hz, far * 0.5)); g.fillRect(x - s * 0.08, y - s * 0.7, s * 0.16, s * 0.75);
    g.fillStyle = RGBS(D); g.beginPath(); g.ellipse(x + s * 0.12, y - s * 1.3, s * 0.92, s * 0.98, 0, 0, 7); g.fill(); g.fillStyle = RGBS(L); g.beginPath(); g.ellipse(x - s * 0.14, y - s * 1.42, s * 0.74, s * 0.8, 0, 0, 7); g.fill(); return;
  }
  g.fillStyle = RGBS(MIXC([92, 74, 70], hz, far * 0.5)); g.fillRect(x - s * 0.09, y - s * 0.4, s * 0.18, s * 0.46);
  const T = [[0.16, 1.0, 1.28], [0.86, 0.78, 1.16], [1.52, 0.54, 1.28]];
  for (const [b, w, h] of T) { const by = y - s * b, ww = s * w, tp = by - s * h;
    const tier = side => { g.beginPath(); g.moveTo(x, tp); if (side <= 0) { g.quadraticCurveTo(x - ww * 0.42, by - s * h * 0.42, x - ww, by - s * 0.04); g.quadraticCurveTo(x - ww * 0.55, by + s * 0.17, x, by + s * 0.13); } else g.lineTo(x, by + s * 0.13); if (side >= 0) { g.quadraticCurveTo(x + ww * 0.55, by + s * 0.17, x + ww, by - s * 0.04); g.quadraticCurveTo(x + ww * 0.42, by - s * h * 0.42, x, tp); } else g.lineTo(x, tp); g.closePath(); };
    tier(0); g.fillStyle = RGBS(lit); g.fill(); g.beginPath(); g.moveTo(x, tp); g.quadraticCurveTo(x + ww * 0.3, by - s * h * 0.4, x - ww * 0.02, by + s * 0.13); g.quadraticCurveTo(x + ww * 0.55, by + s * 0.17, x + ww, by - s * 0.04); g.quadraticCurveTo(x + ww * 0.42, by - s * h * 0.42, x, tp); g.fillStyle = RGBS(shd); g.fill();
    if (!sn) continue;   // 枝に積もった雪
    const k = 0.62, sy = by - s * h * (1 - k) * 0.9, sw = ww * k * 0.92; g.beginPath(); g.moveTo(x, tp - s * 0.05); g.quadraticCurveTo(x - sw * 0.5, tp + s * h * 0.34, x - sw, sy); g.quadraticCurveTo(x - sw * 0.62, sy + s * 0.16, x - sw * 0.36, sy - s * 0.02); g.quadraticCurveTo(x - sw * 0.1, sy + s * 0.24, x + sw * 0.16, sy); g.lineTo(x, tp); g.fillStyle = wl; g.fill();
    g.beginPath(); g.moveTo(x, tp - s * 0.05); g.quadraticCurveTo(x + sw * 0.5, tp + s * h * 0.34, x + sw, sy); g.quadraticCurveTo(x + sw * 0.66, sy + s * 0.13, x + sw * 0.42, sy - s * 0.03); g.quadraticCurveTo(x + sw * 0.28, sy + s * 0.12, x + sw * 0.14, sy + s * 0.02); g.lineTo(x, tp); g.fillStyle = ws; g.fill(); }
}
function paintBackdrop(g, o) {
  const sm = o.summer, au = o.autumn || 0, sA = o.sA, un = 1 / (g.getTransform().a || 2.5), R = [], rr = rndSeed(((o.seed | 0) * 3 + 101) % 2147483646 + 1), L = -PAD, W2 = W + 2 * PAD; const rg = x => ridgeY(clamp(x, 0, W)); for (let x = L; x <= W + PAD; x += 2) { let q = 0; for (let k = -4; k <= 4; k++) q += rg(x + k * 3.2); R.push([x, q / 9 - 0.6 + Math.sin(x * 0.085 + 1) * 0.9 + Math.sin(x * 0.21 + 2.4) * 0.45 + Math.sin(x * 0.034) * 1.3]); }
  // 遠い山：2 枚の青い層。頂の左側だけ日が当たる
  [[FAR1, [168, 200, 230], 6], [FAR2, [136, 178, 218], 0]].forEach(([A, col, up]) => { const P0 = extP(A).map(p => [p[0], p[1] + 14 - up]), P = []; P0.forEach((p, i) => { P.push(p); const n = P0[i + 1]; if (n) { const u = 0.36 + rr() * 0.3, y = p[1] + (n[1] - p[1]) * u; P.push([p[0] + (n[0] - p[0]) * (u - 0.1), y + 4 + rr() * 5]); P.push([p[0] + (n[0] - p[0]) * (u + 0.04), y - 2 - rr() * 5]); } }); const pts = [[L, P[0][1] + 20]].concat(P, [[W + PAD, P[P.length - 1][1] + 14]]);
    g.beginPath(); g.moveTo(L, 300); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(W + PAD, 300); g.closePath(); const q = g.createLinearGradient(0, 90, 0, 250); q.addColorStop(0, RGBS(col)); q.addColorStop(1, RGBS(MIXC(col, [226, 239, 250], 0.8))); g.fillStyle = q; g.fill();
    for (let i = 1; i < pts.length - 1; i++) { const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]]; if (b[1] < a[1] && b[1] < c[1]) { const m = 0.52, l = [b[0] + (a[0] - b[0]) * m, b[1] + (a[1] - b[1]) * m], r = [b[0] + (c[0] - b[0]) * 0.34, b[1] + (c[1] - b[1]) * 0.34]; if (sm) continue; g.fillStyle = 'rgba(255,255,255,.82)'; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(l[0], l[1]); g.lineTo(l[0] + (b[0] - l[0]) * 0.42, l[1] - 3); g.lineTo(b[0] - 5, l[1] + 3); g.lineTo(b[0] + 1, b[1] + 8); g.closePath(); g.fill(); g.fillStyle = 'rgba(214,232,248,.7)'; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(r[0], r[1]); g.lineTo(b[0] + 3, r[1] - 1); g.lineTo(b[0] + 1, b[1] + 8); g.closePath(); g.fill(); } } });
  // 主峰：白い面と、尾根の右に落ちる青い陰
  g.save(); g.beginPath(); g.moveTo(L, 300); R.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(W + PAD, 300); g.closePath(); g.clip();
  const G3 = sm ? [MIXC([170, 212, 140], [226, 190, 104], au * 0.8), MIXC([126, 188, 120], [196, 168, 96], au * 0.7), MIXC([96, 166, 112], [140, 158, 96], au * 0.6)] : [[246, 251, 255], [228, 239, 250], [202, 222, 243]].map((q, i) => MIXC([[178, 190, 176], [150, 172, 152], [128, 160, 138]][i], q, clamp(0.12 + 1.25 * sA, 0, 1)));
  const mg = g.createLinearGradient(0, 40, 0, GROUND); mg.addColorStop(0, RGBS(G3[0])); mg.addColorStop(0.45, RGBS(G3[1])); mg.addColorStop(1, RGBS(G3[2])); g.fillStyle = mg; g.fillRect(L, 0, W2, 300);
  const SP = []; for (let x = L + 20; x < W + PAD; x += 34 + rr() * 44) SP.push([x, 20 + rr() * 50, (x - 400) * 0.16 + (rr() - 0.5) * 34, rr() * 6, 0.16 + rr() * 0.16, 70 + rr() * 110]);
  SP.forEach(([x0, w, dr, ph, al, len]) => { const y0 = ridgeY(clamp(x0, 0, W)); for (let y = Math.floor((y0 - 4) / un) * un; y < Math.min(GROUND + 2, y0 + len + 60); y += un) { const t = (y - y0) / len, f = clamp(1.35 - t, 0, 1), x = x0 + dr * t + Math.sin(t * 5 + ph) * 5 + Math.sin(t * 11 + ph * 2) * 2, ww = w * (0.35 + t * 0.9); if (f <= 0) break; const q = g.createLinearGradient(x, 0, x + ww, 0); q.addColorStop(0, `rgba(${sm ? '40,124,96' : '126,170,220'},${(al * f * 1.25).toFixed(3)})`); q.addColorStop(0.35, `rgba(${sm ? '50,134,102' : '140,182,226'},${(al * f * 0.7).toFixed(3)})`); q.addColorStop(1, sm ? 'rgba(50,134,102,0)' : 'rgba(150,190,230,0)'); g.fillStyle = q; g.fillRect(x, y, ww, un); } });
  // 雪の少ない時期は、くぼみに雪を残す
  if (!sm && sA < 0.7) { g.fillStyle = `rgba(255,255,255,${(0.75 * clamp(sA * 2.4, 0.15, 1)).toFixed(2)})`; for (let i = 0; i < 70; i++) { const x = L + rr() * W2, y = rg(x) + 10 + rr() * rr() * (GROUND - 30 - rg(x)); g.beginPath(); g.ellipse(x, y, 9 + rr() * 26, 2 + rr() * 4.5, (x - 400) * 0.0009 + (rr() - 0.5) * 0.4, 0, 7); g.fill(); } }
  g.strokeStyle = sm ? 'rgba(236,250,206,.55)' : `rgba(255,255,255,${(0.35 + 0.6 * clamp(sA * 2, 0, 1)).toFixed(2)})`; g.lineWidth = sm ? 3 : 5; g.lineJoin = 'round'; g.beginPath(); R.forEach((p, i) => i ? g.lineTo(p[0], p[1] + 2) : g.moveTo(p[0], p[1] + 2)); g.stroke();
  { const q = g.createLinearGradient(L, 0, W + PAD, 0); q.addColorStop(0, 'rgba(255,252,240,.25)'); q.addColorStop(0.5, 'rgba(255,255,255,0)'); q.addColorStop(1, sm ? 'rgba(30,110,96,.16)' : 'rgba(110,158,214,.20)'); g.fillStyle = q; g.fillRect(L, 0, W2, 300); }
  // 森：まとまった林と、雪の開けた所を分ける
  const den = (x, y) => Math.sin(x * 0.021 + 1.1) * 0.5 + Math.sin(x * 0.047 + y * 0.031 + 2.2) * 0.42 + Math.sin(y * 0.052 - x * 0.013) * 0.34, tr = rndSeed(((o.seed | 0) * 5 + 77) % 2147483646 + 1), list = [];
  for (let i = 0; i < 5200 && list.length < 640; i++) { const x = L + tr() * W2, top = ridgeY(clamp(x, 0, W)) + 34, y = top + Math.pow(tr(), 0.8) * (GROUND - 3 - top), t = clamp((y - top) / Math.max(10, GROUND - top), 0, 1); if (top > GROUND - 8) continue; if (den(x, y) < 0.10 - t * 0.55) continue; const s = 2.3 + t * 3.3 + tr() * 0.9; let hit = false; for (let k = list.length - 1; k >= 0; k--) { const q = list[k], dx = (q.x - x), dy = (q.y - y) * 2.1; if (dx * dx + dy * dy < (s * 1.02) * (s * 1.02)) { hit = true; break; } } if (!hit) list.push({ x, y, s, k: sm && tr() < 0.3 ? 1 : 0, t }); }
  list.sort((a, b) => a.y - b.y); list.forEach(t => paintTree(g, t, o));
  { const q = g.createLinearGradient(0, GROUND - 60, 0, GROUND); q.addColorStop(0, 'rgba(222,236,250,0)'); q.addColorStop(1, sm ? 'rgba(222,242,204,.25)' : 'rgba(222,236,250,.35)'); g.fillStyle = q; g.fillRect(L, GROUND - 60, W2, 60); }
  g.restore();
}
// 建物：正面と陰の 2 色、屋根は冬は厚い雪、夏は色の屋根。窓は少なく大きく
const HOUSEC = { '#a06c45': ['#c08552', '#7a5a4a'], '#c0553f': ['#cf5747', '#7d3a38'], '#3b7ea8': ['#2f6ea6', '#24466b'], '#7a8f5a': ['#e0a93f', '#8a6a34'], '#d7c9ad': ['#efe3cd', '#5c6f86'], '#8d969e': ['#8ba3bb', '#4a617a'] };
function paintHouse(c, x, fy, w2, h2, body, win, floors, o) {
  const P = HOUSEC[body] || [body, '#4a617a'], l = x - w2 / 2, r = x + w2 / 2, top = fy - h2, pk = Math.max(6, w2 * 0.24), bc = RGB(P[0]), dk = MIXC(bc, [40, 78, 132], 0.34), sx = l + w2 * 0.74, sm = o.summer, sn = sm ? 1.7 : 1.5 + 2.3 * o.sA, fl = floors || 1, lit = o.lit;
  c.fillStyle = sm ? 'rgba(30,96,80,.22)' : 'rgba(96,146,206,.28)'; c.beginPath(); c.moveTo(l + 2, fy); c.lineTo(r, fy); c.lineTo(r + 7 + h2 * 0.3, fy + 2.6); c.lineTo(l + 9, fy + 2.6); c.fill();
  c.fillStyle = RGBS(bc); c.fillRect(l, top - 0.5, sx - l, h2 + 0.5); c.fillStyle = RGBS(dk); c.fillRect(sx, top - 0.5, r - sx, h2 + 0.5); c.fillStyle = RGBS(bc); c.beginPath(); c.moveTo(l, top); c.lineTo(l + (sx - l) / 2, top - pk); c.lineTo(sx, top); c.fill();
  if (win) { const n = Math.max(1, Math.round((sx - l) / 11)), gw = (sx - l) / n, fh = (h2 - 7) / fl, m = Math.max(1, Math.round((r - sx) / 9)), wh = Math.min(4.6, fh - 2.6);
    for (let f = 0; f < fl; f++) { const wy = top + 2.6 + f * fh; for (let i = 0; i < n; i++) { const wx = l + gw * i + gw / 2 - 2.3; c.fillStyle = lit ? '#ffd97a' : '#fff3d2'; c.fillRect(wx, wy, 4.6, wh); c.fillStyle = lit ? 'rgba(255,170,70,.35)' : 'rgba(110,160,214,.45)'; c.fillRect(wx, wy + wh * 0.55, 4.6, wh * 0.45); } for (let i = 0; i < m; i++) { c.fillStyle = lit ? '#f3b95c' : 'rgba(214,232,248,.75)'; c.fillRect(sx + (r - sx) / m * (i + 0.5) - 1.4, wy, 2.8, wh); } }
    if (w2 > 22) { c.fillStyle = RGBS(MIXC(bc, [30, 40, 70], 0.6)); c.fillRect(l + (sx - l) / 2 - 2.2, fy - 6, 4.4, 6); } }
  const ax = l + (sx - l) / 2, ay = top - pk, rc = RGB(P[1]), q = c.createLinearGradient(0, ay, 0, top); if (sm) { q.addColorStop(0, RGBS(MIXC(rc, [255, 255, 255], 0.16))); q.addColorStop(1, P[1]); } else { q.addColorStop(0, '#f1f7fd'); q.addColorStop(1, '#cfe2f5'); }
  c.lineJoin = 'round'; c.beginPath(); c.moveTo(ax, ay - sn); c.lineTo(r - (sx - l) * 0.22, ay - sn); c.quadraticCurveTo(r + 1, ay - sn, r + 3, top - sn * 0.3); c.quadraticCurveTo(r + 3.6, top + 1.4, r + 1.6, top + 1.2); c.lineTo(sx + 2.4, top + 1.2); c.closePath(); c.fillStyle = q; c.fill();
  c.strokeStyle = sm ? RGBS(MIXC(rc, [20, 34, 60], 0.25)) : '#ffffff'; c.lineWidth = sn; c.lineCap = 'round'; c.beginPath(); c.moveTo(l - 2.2, top + 0.3); c.lineTo(ax, ay - sn * 0.35); c.lineTo(sx + 2.2, top + 0.3); c.stroke();
  if (!sm) { c.fillStyle = '#f6fbff'; c.beginPath(); c.ellipse(x - 1, fy + 0.3, w2 * 0.6, 1.7, 0, 0, 7); c.fill(); }
}
// 夜：夜の色を別の板に塗り、照明の届くコースと建物のまわりだけ抜いてから掛ける
let VEIL = null;
function nightVeil(c, el, o) {
  const n = VEIL || (VEIL = document.createElement('canvas')), k = 0.5, w = Math.max(1, Math.round(el.width * k)), h = Math.max(1, Math.round(el.height * k)); if (n.width !== w || n.height !== h) { n.width = w; n.height = h; }
  const q = n.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); q.fillStyle = `rgba(48,80,148,${(0.95 * o.nightT).toFixed(2)})`; q.fillRect(0, 0, w, h);
  q.setTransform(o.sc * k, 0, 0, o.sc * k, o.ox * k, o.oy * k); q.globalCompositeOperation = 'destination-out';
  if (S.lv.lights > 0) { q.save(); q.beginPath(); q.rect(-PAD, -50, W + 2 * PAD, GROUND + 52); q.clip(); q.lineJoin = q.lineCap = 'round'; for (let i = 0; i < Math.min(o.nC, S.lv.lights + 1); i++) { const p = o.paths[i]; [[18, 0.07], [11, 0.10], [5, 0.16], [0, 0.34]].forEach(([w3, a]) => { q.strokeStyle = 'rgba(0,0,0,' + a + ')'; q.lineWidth = o.lws[i] + w3; q.beginPath(); p.forEach((v, j) => j ? q.lineTo(v[0], v[1]) : q.moveTo(v[0], v[1])); q.stroke(); }); } q.restore(); }
  [['lodge', 60], ['restaurant', 40], ['rental', 36], ['shop', 32], ['onsen', 34]].forEach(([id, r]) => { if (!(lvOf(S, id) > 0)) return; const x = FXPOS[id], g = q.createRadialGradient(x, 280, 2, x, 280, r); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(x - r, 280 - r, r * 2, r * 2); });
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.drawImage(n, 0, 0, el.width, el.height); c.restore();
}
