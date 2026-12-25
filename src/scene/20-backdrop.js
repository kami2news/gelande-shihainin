/* ================= 背景（遠景・主峰・森）：細かく描いて一度だけ作り、使い回す ================= */
const BDK = { key: '', cv: null };
const RGB = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const MIXC = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
const RGBS = (a, al) => 'rgba(' + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + ',' + (al == null ? 1 : al) + ')';
function jagRidge(arr, seed, amp, step) {
  const r = rndSeed(seed), out = [];
  for (let i = 1; i < arr.length; i++) { const a = arr[i - 1], b = arr[i], n = Math.max(1, Math.round((b[0] - a[0]) / step)); for (let k = 0; k < n; k++) { const t = k / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * amp * (0.35 + Math.sin(t * Math.PI))]); } }
  out.push(arr[arr.length - 1].slice()); return out;
}
function natRidge(arr, seed) {
  const r = rndSeed(((seed * 7 + 13) % 2147483646) + 1), out = [], ph = seed % 31;
  for (let i = 1; i < arr.length; i++) { const a = arr[i - 1], b = arr[i], n = Math.max(1, Math.round((b[0] - a[0]) / 2.5)); for (let k = 0; k < n; k++) { const t = k / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, d = Math.min(1, Math.abs(y - 40) / 30);
    out.push([x, y + d * (1.8 * Math.sin(x * 0.07 + ph) + 1.1 * Math.sin(x * 0.19 + ph * 2) + 0.7 * Math.sin(x * 0.53) + (r() - 0.5) * 1.3) - d * 0.8]); } }
  out.push(arr[arr.length - 1].slice()); return out;
}
// 雲：柔らかい積雲（上が明るく、底は平らで少し影）
function drawCloud(c, x, y, s, kind) {
  const top = kind === 'rain' ? [150, 160, 172] : kind === 'blizzard' ? [196, 204, 212] : [255, 255, 255], bot = kind === 'rain' ? [92, 104, 118] : kind === 'blizzard' ? [150, 160, 172] : [206, 220, 234];
  const P = [[0, 0, 13], [14, -7, 16], [30, -4, 14], [42, 2, 10], [-11, 4, 9], [22, 3, 13], [8, 2, 12]];
  c.save(); c.beginPath(); c.rect(x - 40 * s, y - 40 * s, 120 * s, 50 * s); c.clip();
  P.forEach(([dx, dy, r]) => { const cx = x + dx * s, cy = y + dy * s, rr = r * s, g = c.createRadialGradient(cx - rr * 0.3, cy - rr * 0.5, rr * 0.1, cx, cy, rr); g.addColorStop(0, RGBS(top, 0.95)); g.addColorStop(0.7, RGBS(MIXC(top, bot, 0.45), 0.92)); g.addColorStop(1, RGBS(bot, 0.0)); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, rr, 0, 7); c.fill(); });
  c.restore();
}
// ゲレンデのコース帯（森を切り開いた帯＋縁の木）をキャッシュ
const CLK = { key: '', cv: null };
// v66 コースの段階と特色を 2D の帯に描く：切り開いただけ（根株・藪・まだらな雪）、こぶ、パーク、造雪配管
function courseMarks(g, p, lw, d, o, rr) {
  if (!d) return; const n = p.length, at = (t, off) => { const f = t * (n - 1), j = Math.min(n - 2, Math.floor(f)), u = f - j, a = p[j], b = p[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [a[0] + dx * u - dy / L * off, a[1] + dy * u + dx / L * off]; };
  if (d.st < 1) { const show = o.summer ? 1 : clamp((95 - (o.dep || 0)) / 75, 0, 1);
    for (let k = 0; k < 130; k++) { const q = at(rr(), (rr() - 0.5) * lw * 0.95); g.fillStyle = o.summer ? 'rgba(70,100,50,.28)' : `rgba(${110 + rr() * 30 | 0},${128 + rr() * 30 | 0},${145 + rr() * 25 | 0},${(0.16 + rr() * 0.18).toFixed(2)})`; g.beginPath(); g.ellipse(q[0], q[1], 1.2 + rr() * 2.4, 0.8 + rr() * 1.2, rr() * 3, 0, 7); g.fill(); }
    for (let k = 0; k < 22 * show; k++) { const q = at(0.03 + rr() * 0.94, (rr() - 0.5) * lw * 0.8); g.fillStyle = 'rgba(70,92,74,.55)'; g.beginPath(); g.ellipse(q[0], q[1] - 0.6, 1.6 + rr(), 1 + rr() * 0.6, 0, 0, 7); g.fill(); }
    if (show > 0.05) for (let k = 0; k < 40 * show; k++) { const q = at(0.03 + rr() * 0.94, (rr() - 0.5) * lw * 0.85); g.fillStyle = rr() < 0.5 ? 'rgba(80,62,48,.85)' : 'rgba(62,84,58,.8)'; g.fillRect(q[0] - 0.5, q[1] - 0.8, 1, 1.1); }
    return; }
  if (o.summer) return;
  if (d.f === 'mogul') for (let t = 0.3; t < 0.72; t += 0.018) for (let k = -1; k <= 1; k++) { const q = at(t, k * lw * 0.28 + ((t * 100 | 0) % 2 ? lw * 0.14 : 0)); g.fillStyle = 'rgba(110,140,170,.32)'; g.beginPath(); g.ellipse(q[0] + 0.4, q[1] + 0.3, 1.1, 0.7, 0, 0, 7); g.fill(); }
  if (d.f === 'park') { [0.42, 0.5, 0.58].forEach((t, k) => { const q = at(t, (k - 1) * lw * 0.25); g.fillStyle = 'rgba(90,120,150,.55)'; g.beginPath(); g.moveTo(q[0] - 1.8, q[1] + 1); g.lineTo(q[0] + 1.8, q[1] + 1); g.lineTo(q[0], q[1] - 1.4); g.fill(); });
    const a = at(0.64, 0), b = at(0.68, 0); g.strokeStyle = '#7d8790'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  if (d.f === 'powder') for (let k = 0; k < 4; k++) { g.strokeStyle = 'rgba(120,145,170,.35)'; g.lineWidth = 0.5; g.beginPath(); for (let t = 0; t <= 1; t += 0.02) { const q = at(t, Math.sin(t * 40 + k * 2) * lw * 0.18 + (k - 1.5) * lw * 0.2); t ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.stroke(); }
  if (d.pipe) for (let t = 0.05; t < 0.97; t += 0.09) { const q = at(t, lw / 2 + 1.2); g.fillStyle = '#c8382e'; g.fillRect(q[0] - 0.5, q[1] - 1.6, 1, 1.6); }
}
function courseLayer(c, o) {
  const s = o.sc > 4.2 ? 3.5 : o.sc > 2.6 ? 2.5 : 1.5, paths = o.paths, sig = paths.map(p => p.length + ':' + p[0][0].toFixed(1) + ',' + p[p.length - 1][1].toFixed(1) + ',' + p[(p.length >> 1)][0].toFixed(1)).join(';'), key = [BDK.key, Math.round(o.op * 20), o.summer ? 1 : 0, sig, s, (o.cd || []).map(d => d.st + '' + d.pipe + d.f).join(','), o.dep == null ? '' : Math.round(o.dep / 25)].join('|');
  if (CLK.key !== key) {
    try {
      const cv = CLK.cv || (CLK.cv = document.createElement('canvas')); cv.width = Math.round((W + 2 * PAD) * s); cv.height = Math.round(300 * s); const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(s, 0, 0, s, PAD * s, 0);
      g.lineJoin = 'round'; g.lineCap = 'round';
      const line = (p, dx, dy) => { g.beginPath(); p.forEach((q, j) => j ? g.lineTo(q[0] + dx, q[1] + dy) : g.moveTo(q[0] + dx, q[1] + dy)); };
      paths.forEach((p, i) => { const lw = o.lws[i];
        line(p, 0.8, 0.6); g.strokeStyle = o.summer ? 'rgba(20,50,20,.22)' : 'rgba(30,60,80,.24)'; g.lineWidth = lw + 5; g.stroke(); line(p, 0.4, 0.3); g.strokeStyle = o.summer ? 'rgba(20,50,20,.14)' : 'rgba(40,70,95,.18)'; g.lineWidth = lw + 2; g.stroke();
        line(p, 0, 0); g.strokeStyle = o.summer ? `rgba(150,196,112,${(o.op * 0.9).toFixed(2)})` : `rgba(246,250,253,${o.op.toFixed(2)})`; g.lineWidth = lw; g.stroke();
        line(p, lw * 0.22, 0); g.strokeStyle = o.summer ? 'rgba(40,90,40,.12)' : 'rgba(110,145,180,.16)'; g.lineWidth = lw * 0.45; g.stroke();
        line(p, -lw * 0.2, -0.2); g.strokeStyle = o.summer ? 'rgba(220,240,170,.10)' : 'rgba(255,255,255,.3)'; g.lineWidth = lw * 0.35; g.stroke();
        courseMarks(g, p, lw, (o.cd || [])[i], o, rndSeed(331 + i * 17)); });
      // 縁の木：帯にかぶせて「森を切り開いた」見え方に
      const tr = rndSeed(7771), list = [];
      paths.forEach((p, i) => { const lw = o.lws[i];
        for (let j = 1; j < p.length - 1; j++) { const a = p[j - 1], b = p[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
          [-1, 1].forEach(sd => { if (tr() < 0.35) return; const t0 = clamp((p[j][1] - 50) / (GROUND - 50), 0, 1), ts = 2.2 + t0 * 3.6 + tr() * 1.2, off = lw / 2 + ts * 0.75 + tr() * 1.6, x = p[j][0] + nx * off * sd, y = p[j][1] + ny * off * sd + ts * 0.3; if (y > GROUND - 5) return; list.push({ x, y, s: ts, k: tr() < 0.1 ? 1 : 0, t: 0.35 + t0 * 0.6 }); }); } });
      list.sort((a, b) => a.y - b.y); list.forEach(t => paintTree(g, t, o));
      CLK.key = key; CLK.bad = 0;
    } catch (e) { CLK.key = key; CLK.bad = 1; try { window.__clErr = String(e); } catch (_) { } return false; }
  }
  if (CLK.bad) return false;
  c.drawImage(CLK.cv, -PAD, 0, W + 2 * PAD, 300); return true;
}
// 仕上げ：周辺減光と細かな粒子
let GRAIN = null;
function finishGrade(c, el, night) {
  try {
    if (!GRAIN) { const n = document.createElement('canvas'); n.width = n.height = 96; const g = n.getContext('2d'), d = g.createImageData(96, 96); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); GRAIN = c.createPattern(n, 'repeat'); }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const w = el.width, h = el.height, vg = c.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.35, w / 2, h * 0.5, Math.max(w, h) * 0.75); vg.addColorStop(0, 'rgba(10,20,40,0)'); vg.addColorStop(1, night ? 'rgba(4,8,20,.38)' : 'rgba(20,34,56,.20)'); c.fillStyle = vg; c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.045; c.globalCompositeOperation = 'overlay'; c.fillStyle = GRAIN; c.fillRect(0, 0, w, h);
    c.restore();
  } catch (_) { }
}
function paintTree(g, t, o) {
  const x = t.x, y = t.y, s = t.s, far = 1 - t.t, snowA = o.summer ? 0 : 0.22 + 0.7 * o.sA;
  g.fillStyle = 'rgba(30,50,70,.13)'; g.beginPath(); g.ellipse(x + s * 0.5, y + 0.4, s * 1.1, s * 0.28, 0, 0, 7); g.fill();
  if (t.k && !o.summer) {
    // 落葉樹（冬は裸木）
    g.strokeStyle = RGBS(MIXC([74, 62, 58], [150, 160, 170], far * 0.5), 0.95); g.lineWidth = Math.max(0.5, s * 0.1); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s * 1.7);
    for (let b = 0; b < 6; b++) { const by = y - s * (0.7 + b * 0.22), dx = (b % 2 ? 1 : -1) * s * (0.55 - b * 0.05); g.moveTo(x, by); g.lineTo(x + dx, by - s * 0.5); }
    g.stroke(); return;
  }
  if (t.k && o.summer) {
    const cl = o.autumn > 0.6 ? [217, 130, 43] : o.autumn > 0 ? [168, 164, 58] : [79, 154, 70], c1 = MIXC(cl, [170, 195, 170], far * 0.4);
    g.fillStyle = RGBS(MIXC(c1, [10, 30, 20], 0.35)); g.beginPath(); g.arc(x + s * 0.2, y - s * 1.0, s * 0.85, 0, 7); g.fill();
    g.fillStyle = RGBS(c1); g.beginPath(); g.arc(x - s * 0.1, y - s * 1.15, s * 0.78, 0, 7); g.arc(x + s * 0.35, y - s * 1.05, s * 0.6, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(x - s * 0.35, y - s * 1.4, s * 0.38, 0, 7); g.fill(); return;
  }
  const dk = o.summer ? [26, 82, 46] : [20, 56, 48], hz = o.summer ? [148, 182, 152] : [158, 184, 190], col = MIXC(dk, hz, far * 0.55), sh = MIXC(col, [6, 22, 26], 0.38), hi = MIXC(col, [200, 230, 215], 0.18);
  g.fillStyle = '#4a382c'; g.fillRect(x - s * 0.07, y - s * 0.5, s * 0.14, s * 0.55);
  const n = 5;
  for (let L = 0; L < n; L++) {
    const yy = y - s * (0.32 + L * 0.58), ww = s * (0.98 - L * 0.17), top = yy - s * 0.92;
    g.fillStyle = RGBS(col); g.beginPath(); g.moveTo(x, top); g.lineTo(x - ww, yy); g.lineTo(x - ww * 0.45, yy - s * 0.14); g.lineTo(x, yy + s * 0.06); g.lineTo(x, top); g.fill();
    g.fillStyle = RGBS(sh); g.beginPath(); g.moveTo(x, top); g.lineTo(x + ww, yy); g.lineTo(x + ww * 0.45, yy - s * 0.14); g.lineTo(x, yy + s * 0.06); g.lineTo(x, top); g.fill();
    if (snowA > 0.05) { g.fillStyle = 'rgba(255,255,255,' + (snowA * (L === 0 ? 0.95 : 0.8)).toFixed(2) + ')'; g.beginPath(); g.moveTo(x, top); g.lineTo(x - ww * 0.82, yy - s * 0.08); g.lineTo(x - ww * 0.3, yy - s * 0.34); g.lineTo(x + ww * 0.34, yy - s * 0.28); g.lineTo(x + ww * 0.7, yy - s * 0.08); g.lineTo(x, top); g.fill(); }
    else { g.fillStyle = RGBS(hi, 0.5); g.beginPath(); g.moveTo(x, top); g.lineTo(x - ww * 0.8, yy - s * 0.08); g.lineTo(x - ww * 0.25, yy - s * 0.3); g.fill(); }
  }
}
function paintBackdrop(g, o) {
  const sA = o.sA, summer = o.summer, R = natRidge(extP(RIDGE), o.seed | 0), rr = rndSeed(((o.seed | 0) * 3 + 101) % 2147483646 + 1), top0 = 0;
  // 遠い山：細かな稜線、日向と日陰、雪をかぶった頂
  [[FAR1, 'rgba(150,176,198,', 0.55, 1], [FAR2, 'rgba(112,144,172,', 0.78, 2]].forEach(([arr, rgba, al, k]) => {
    const pts = jagRidge(extP(arr), 40 + k * 17 + ((o.seed | 0) % 97), 9, 7);
    const gr = g.createLinearGradient(0, 70, 0, 260); gr.addColorStop(0, rgba + al + ')'); gr.addColorStop(1, rgba + (al * 0.45) + ')');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-PAD, 300); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(W + PAD, 300); g.closePath(); g.fill();
    for (let i = 2; i < pts.length - 2; i++) {
      const p = pts[i]; if (!(p[1] < pts[i - 1][1] && p[1] < pts[i + 1][1] && p[1] < pts[i - 2][1] && p[1] <= pts[i + 2][1])) continue;
      g.fillStyle = 'rgba(255,255,255,' + (summer ? 0.10 : 0.22) + ')'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] - 34 - rr() * 14, p[1] + 52); g.lineTo(p[0] - 4, p[1] + 70); g.fill();
      g.fillStyle = 'rgba(40,70,104,.14)'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + 38 + rr() * 14, p[1] + 56); g.lineTo(p[0] + 2, p[1] + 74); g.fill();
      if (!summer) { g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] - 9, p[1] + 13); g.lineTo(p[0] - 3, p[1] + 10); g.lineTo(p[0] + 1, p[1] + 17); g.lineTo(p[0] + 4, p[1] + 10); g.lineTo(p[0] + 10, p[1] + 14); g.fill(); }
    }
    const mist = g.createLinearGradient(0, 170, 0, 235); mist.addColorStop(0, 'rgba(232,242,250,0)'); mist.addColorStop(1, 'rgba(232,242,250,' + (0.35 * k) + ')'); g.fillStyle = mist; g.fillRect(-PAD, 170, W + 2 * PAD, 70);
  });
  // 主峰
  g.save(); g.beginPath(); g.moveTo(-PAD, 300); R.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(W + PAD, 300); g.closePath(); g.clip();
  const mg = g.createLinearGradient(0, 36, 0, GROUND); if (summer) { mg.addColorStop(0, '#86a58a'); mg.addColorStop(0.5, '#4c8050'); mg.addColorStop(1, '#2f6b3f'); } else { mg.addColorStop(0, '#8aaaa8'); mg.addColorStop(0.5, '#4d7a6e'); mg.addColorStop(1, '#2b5a4c'); } g.fillStyle = mg; g.fillRect(-PAD, 0, W + 2 * PAD, 300);
  if (!summer) { g.fillStyle = 'rgba(240,247,252,' + (0.18 + 0.52 * sA).toFixed(2) + ')'; g.fillRect(-PAD, 0, W + 2 * PAD, 300); }
  // 谷と尾根（左から光）
  g.lineCap = 'round';
  for (let i = 0; i < 80; i++) {
    const x0 = -PAD + rr() * (W + 2 * PAD), y0 = ridgeY(clamp(x0, 0, W)) + 2, len = 60 + rr() * 120, dr = (rr() - 0.5) * 80 + (x0 < 400 ? -18 : 18), x1 = x0 + dr, y1 = Math.min(GROUND + 4, y0 + len), w = 5 + rr() * 15, dark = (i % 2 === 0) || x0 > 420, ab = (x0 > 420 ? 0.13 : 0.08) * (0.6 + rr() * 0.8);
    for (let p = 0; p < 3; p++) { g.strokeStyle = dark ? 'rgba(10,32,46,' + (ab * 0.55).toFixed(3) + ')' : 'rgba(255,250,236,' + (ab * 0.8).toFixed(3) + ')'; g.lineWidth = w * (1 - p * 0.32); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + (rr() - 0.5) * 24, (y0 + y1) / 2, x1, y1); g.stroke(); }
  }
  const lg = g.createLinearGradient(-PAD, 0, W + PAD, 0); lg.addColorStop(0, 'rgba(255,248,220,.14)'); lg.addColorStop(0.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(10,30,50,.26)'); g.fillStyle = lg; g.fillRect(-PAD, 0, W + 2 * PAD, 300);
  // 岩場
  const rk = (x, y, s) => { const lit = RGB(summer ? '#9a9c93' : '#aab4bc'), dk = RGB('#48535d'); g.fillStyle = RGBS(dk, 0.92); g.beginPath(); g.moveTo(x - s, y + s * 0.5); g.lineTo(x - s * 0.2, y - s * 0.7); g.lineTo(x + s * 0.55, y - s * 0.25); g.lineTo(x + s, y + s * 0.5); g.fill(); g.fillStyle = RGBS(lit, 0.92); g.beginPath(); g.moveTo(x - s, y + s * 0.5); g.lineTo(x - s * 0.2, y - s * 0.7); g.lineTo(x + s * 0.05, y + s * 0.1); g.lineTo(x - s * 0.3, y + s * 0.5); g.fill(); if (!summer) { g.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * sA).toFixed(2) + ')'; g.beginPath(); g.moveTo(x - s * 0.5, y - s * 0.3); g.lineTo(x - s * 0.2, y - s * 0.7); g.lineTo(x + s * 0.4, y - s * 0.28); g.lineTo(x, y - s * 0.2); g.fill(); } };
  for (let x = -PAD; x < W + PAD; x += 14) { if (rr() < 0.55) { const y = ridgeY(clamp(x, 0, W)) + 3 + rr() * 22; rk(x + rr() * 10, y, 3 + rr() * 5); } }
  extO(ROCKS).forEach(r => rk(r.x, r.y, r.s * 0.9));
  // 万年雪と吹きだまり
  { const sl = x => ridgeY(clamp(x, 0, W)) + 14 + 76 * sA + 16 * Math.sin(x * 0.045) + 11 * Math.sin(x * 0.13 + 1.3), sa = summer ? 0 : 0.5 + 0.42 * sA;
    if (sa > 0) { const sg = g.createLinearGradient(0, 30, 0, 150); sg.addColorStop(0, 'rgba(255,255,255,' + sa.toFixed(2) + ')'); sg.addColorStop(1, 'rgba(244,250,255,' + (sa * 0.55).toFixed(2) + ')'); g.fillStyle = sg; g.beginPath(); g.moveTo(-PAD, 0); for (let x = -PAD; x <= W + PAD; x += 4) g.lineTo(x, sl(x)); g.lineTo(W + PAD, 0); g.fill(); g.fillStyle = 'rgba(70,100,130,.10)'; g.beginPath(); g.moveTo(-PAD, 0); for (let x = -PAD; x <= W + PAD; x += 4) g.lineTo(x, sl(x) + 5); for (let x = W + PAD; x >= -PAD; x -= 4) g.lineTo(x, sl(x) - 1); g.fill(); } }
  g.strokeStyle = summer ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.6)'; g.lineWidth = 1.2; g.beginPath(); R.forEach((p, i) => i ? g.lineTo(p[0], p[1] + 0.8) : g.moveTo(p[0], p[1] + 0.8)); g.stroke();
  // 森（遠くは霞み、手前は濃く大きく）
  { const tr = rndSeed(((o.seed | 0) * 5 + 77) % 2147483646 + 1), list = [], N = 620;
    for (let i = 0; i < N; i++) { const x = -PAD + tr() * (W + 2 * PAD), top = ridgeY(clamp(x, 0, W)) + 38 + tr() * 12; if (top > GROUND - 8) { tr(); tr(); continue; } const y = top + Math.pow(tr(), 0.85) * (GROUND - 1 - top), t = clamp((y - top) / Math.max(10, GROUND - top), 0, 1); list.push({ x, y, s: 2.5 + t * 4.2 + tr() * 1.6, k: tr() < 0.12 ? 1 : 0, t }); }
    extO(TREES).forEach(tt => list.push({ x: tt.x, y: tt.y, s: tt.s * 0.85, k: tt.k, t: 0.62 }));
    list.sort((a, b) => a.y - b.y); list.forEach(t => paintTree(g, t, o)); }
  // 山肌のもや
  { const hz = g.createLinearGradient(0, 30, 0, GROUND); hz.addColorStop(0, summer ? 'rgba(235,245,225,.26)' : 'rgba(228,240,250,.30)'); hz.addColorStop(0.5, 'rgba(228,240,250,0)'); hz.addColorStop(1, summer ? 'rgba(240,250,230,.16)' : 'rgba(235,244,252,.20)'); g.fillStyle = hz; g.fillRect(-PAD, 0, W + 2 * PAD, GROUND); }
  g.restore();
}
function backdrop(c, o) {
  const s = o.sc > 4.2 ? 3.5 : o.sc > 2.6 ? 2.5 : 1.5, key = [o.seed | 0, o.summer ? 1 : 0, Math.round(o.autumn * 10), Math.round(o.sA * 16), PAD, s].join('|');
  if (BDK.key !== key) {
    const t0 = performance.now(); try { const cv = BDK.cv || (BDK.cv = document.createElement('canvas')); cv.width = Math.round((W + 2 * PAD) * s); cv.height = Math.round(300 * s); const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(s, 0, 0, s, PAD * s, 0); paintBackdrop(g, o); BDK.key = key; BDK.bad = 0; BDK.ms = performance.now() - t0; try { window.__bdMs = BDK.ms; } catch (_) { } } catch (e) { BDK.key = key; BDK.bad = 1; BDK.err = String(e); try { window.__bdErr = BDK.err; } catch (_) { } return; }
  }
  if (!BDK.bad || BDK.key !== key) c.drawImage(BDK.cv, -PAD, 0, W + 2 * PAD, 300);
}
