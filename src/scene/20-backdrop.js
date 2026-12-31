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
  if (d.f === 'mogul') for (let t = 0.3, n = 0; t < 0.72; t += 0.016, n++) for (let k = -1.5; k <= 1.5; k++) { const q = at(t, (k + (n % 2 ? 0.5 : 0)) * lw * 0.24); g.fillStyle = 'rgba(96,136,186,.42)'; g.beginPath(); g.ellipse(q[0] + 0.3, q[1] + 0.45, 1.35, 0.8, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(q[0], q[1], 1.2, 0.62, 0, 0, 7); g.fill(); }
  if (d.f === 'park') { [0.42, 0.5, 0.58].forEach((t, k) => { const q = at(t, (k - 1) * lw * 0.24), z = 1 + k * 0.22, P = (col, L) => { g.fillStyle = col; g.beginPath(); L.forEach((v, i) => i ? g.lineTo(q[0] + v[0] * z, q[1] + v[1] * z) : g.moveTo(q[0] + v[0] * z, q[1] + v[1] * z)); g.fill(); }; P('rgba(86,126,178,.55)', [[-2.2, 1.6], [2.2, 1.6], [1.7, -1.3], [-1.7, -1.3]]); P('#ffffff', [[-1.7, -1.5], [1.7, -1.5], [1.9, 0.1], [-1.9, 0.1]]); g.strokeStyle = '#3a7fc4'; g.lineWidth = 0.3; g.beginPath(); g.moveTo(q[0] - 1.9 * z, q[1] + 0.1); g.lineTo(q[0] + 1.9 * z, q[1] + 0.1); g.stroke(); });
    [[0.66, -0.3, '#c8322e'], [0.7, 0.05, '#e8b32c'], [0.74, 0.3, '#2f77c0']].forEach(([t, o, col]) => { const a = at(t, o * lw), b = at(t + 0.03, o * lw); [[a, 0.2], [b, 0.8]].forEach(([v]) => { g.strokeStyle = '#6b757c'; g.lineWidth = 0.35; g.beginPath(); g.moveTo(v[0], v[1] + 0.6); g.lineTo(v[0], v[1] - 0.9); g.stroke(); }); g.strokeStyle = col; g.lineWidth = 0.75; g.beginPath(); g.moveTo(a[0], a[1] - 0.9); g.lineTo(b[0], b[1] - 0.9); g.stroke(); });
    { const q = at(0.35, 0), w = lw * 0.44; g.strokeStyle = '#2b3238'; g.lineWidth = 0.55; g.beginPath(); g.moveTo(q[0] - w, q[1] + 0.6); g.lineTo(q[0] - w, q[1] - 6); g.moveTo(q[0] + w, q[1] + 0.6); g.lineTo(q[0] + w, q[1] - 6); g.stroke(); g.fillStyle = '#16324c'; g.fillRect(q[0] - w - 0.3, q[1] - 6.6, w * 2 + 0.6, 2); g.fillStyle = '#f0b32c'; [0, 1, 2].forEach(i => { g.fillRect(q[0] - w + i * 0.8, q[1] - 6.6, 0.4, 2); g.fillRect(q[0] + w - 0.4 - i * 0.8, q[1] - 6.6, 0.4, 2); }); } }
  if (d.f === 'powder') for (let k = 0; k < 4; k++) { g.strokeStyle = 'rgba(120,145,170,.35)'; g.lineWidth = 0.5; g.beginPath(); for (let t = 0; t <= 1; t += 0.02) { const q = at(t, Math.sin(t * 40 + k * 2) * lw * 0.18 + (k - 1.5) * lw * 0.2); t ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.stroke(); }
  if (d.pipe) for (let t = 0.05; t < 0.97; t += 0.09) { const q = at(t, lw / 2 + 1.2); g.fillStyle = '#c8382e'; g.fillRect(q[0] - 0.5, q[1] - 1.6, 1, 1.6); }
}
function courseLayer(c, o) {
  const s = o.sc > 4.2 ? 3.5 : o.sc > 2.6 ? 2.5 : 1.5, paths = o.paths, sig = paths.map(p => p.length + ':' + p[0][0].toFixed(1) + ',' + p[p.length - 1][1].toFixed(1) + ',' + p[(p.length >> 1)][0].toFixed(1)).join(';'), key = [BDK.key, Math.round(o.op * 20), o.summer ? 1 : 0, sig, s, (o.cd || []).map(d => d.st + '' + d.pipe + d.f).join(','), o.dep == null ? '' : Math.round(o.dep / 25), (o.tow || []).map(w => w[4] + w.slice(0, 4).map(v => v.toFixed(1))).join(';')].join('|');
  if (CLK.key !== key) {
    try {
      const cv = CLK.cv || (CLK.cv = document.createElement('canvas')); cv.width = Math.round((W + 2 * PAD) * s); cv.height = Math.round(300 * s); const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(s, 0, 0, s, PAD * s, 0);
      g.lineJoin = 'round'; g.lineCap = 'round';
      const line = (p, dx, dy) => { g.beginPath(); p.forEach((q, j) => j ? g.lineTo(q[0] + dx, q[1] + dy) : g.moveTo(q[0] + dx, q[1] + dy)); };
      if (o.tow) towTracks(g, o.tow, o);
      paths.forEach((p, i) => { const lw = o.lws[i];
        line(p, 1.3, 0.8); g.strokeStyle = o.summer ? 'rgba(30,96,78,.20)' : 'rgba(118,164,216,.42)'; g.lineWidth = lw + 1.6; g.stroke();
        line(p, 0, 0); g.strokeStyle = o.summer ? `rgba(190,224,138,${Math.min(1, o.op * 1.5).toFixed(2)})` : `rgba(255,255,255,${o.op.toFixed(2)})`; g.lineWidth = lw; g.stroke();
        line(p, lw * 0.22, 0); g.strokeStyle = o.summer ? 'rgba(40,90,40,.12)' : 'rgba(150,190,232,.16)'; g.lineWidth = lw * 0.45; g.stroke();
        line(p, -lw * 0.2, -0.2); g.strokeStyle = o.summer ? 'rgba(220,240,170,.10)' : 'rgba(255,255,255,.3)'; g.lineWidth = lw * 0.35; g.stroke();
        courseMarks(g, p, lw, (o.cd || [])[i], o, rndSeed(331 + i * 17)); });
      // 縁の木：帯にかぶせて「森を切り開いた」見え方に
      const tr = rndSeed(7771), list = [];
      paths.forEach((p, i) => { const lw = o.lws[i];
        for (let j = 1; j < p.length - 1; j++) { const a = p[j - 1], b = p[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
          [-1, 1].forEach(sd => { if (tr() < 0.74) return; const t0 = clamp((p[j][1] - 50) / (GROUND - 50), 0, 1), ts = 2.2 + t0 * 3.6 + tr() * 1.2, off = lw / 2 + ts * 0.9 + tr() * 1.6, x = p[j][0] + nx * off * sd, y = p[j][1] + ny * off * sd + ts * 0.3; if (y > GROUND - 5 || (o.tow || []).some(w => towDist(w, x, y) < 5.4 + ts * 0.5)) return; list.push({ x, y, s: ts, k: tr() < 0.1 ? 1 : 0, t: 0.35 + t0 * 0.6 }); }); } });
      list.sort((a, b) => a.y - b.y); list.forEach(t => paintTree(g, t, o));
      CLK.key = key; CLK.bad = 0;
    } catch (e) { CLK.key = key; CLK.bad = 1; try { window.__clErr = String(e); } catch (_) { } return false; }
  }
  if (CLK.bad) return false;
  c.drawImage(CLK.cv, -PAD, 0, W + 2 * PAD, 300); return true;
}
function backdrop(c, o) {
  const s = o.sc > 4.2 ? 3.5 : o.sc > 2.6 ? 2.5 : 1.5, key = [o.seed | 0, o.summer ? 1 : 0, Math.round(o.autumn * 10), Math.round(o.sA * 16), PAD, s].join('|');
  if (BDK.key !== key) {
    const t0 = performance.now(); try { const cv = BDK.cv || (BDK.cv = document.createElement('canvas')); cv.width = Math.round((W + 2 * PAD) * s); cv.height = Math.round(300 * s); const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(s, 0, 0, s, PAD * s, 0); paintBackdrop(g, o); BDK.key = key; BDK.bad = 0; BDK.ms = performance.now() - t0; try { window.__bdMs = BDK.ms; } catch (_) { } } catch (e) { BDK.key = key; BDK.bad = 1; BDK.err = String(e); try { window.__bdErr = BDK.err; } catch (_) { } return; }
  }
  if (!BDK.bad || BDK.key !== key) c.drawImage(BDK.cv, -PAD, 0, W + 2 * PAD, 300);
}
