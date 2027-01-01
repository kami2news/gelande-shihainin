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
    g.save(); g.beginPath(); p.forEach((q, j) => j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
    // 圧雪していない斜面：風でできた小さな起伏（明るい縁と薄い陰）だけにして、しみに見える塗りはしない
    for (let k = 0; k < 90; k++) { const q = at(0.02 + rr() * 0.96, (rr() - 0.5) * lw * 0.74), w = 1.1 + rr() * 1.7; g.lineWidth = 0.34; g.lineCap = 'round'; g.strokeStyle = o.summer ? 'rgba(74,120,58,.30)' : 'rgba(120,160,206,.34)'; g.beginPath(); g.moveTo(q[0] - w, q[1] + 0.3); g.quadraticCurveTo(q[0], q[1] - 0.55, q[0] + w, q[1] + 0.25); g.stroke(); g.strokeStyle = o.summer ? 'rgba(226,240,176,.35)' : 'rgba(255,255,255,.75)'; g.lineWidth = 0.26; g.beginPath(); g.moveTo(q[0] - w * 0.8, q[1] - 0.15); g.quadraticCurveTo(q[0], q[1] - 0.95, q[0] + w * 0.8, q[1] - 0.2); g.stroke(); }
    // 雪が薄いと出てくるもの：切り株・石・枯れ草。どれも形が分かる大きさで、帯の中に収める
    const nS = Math.round(30 * show), nG = Math.round(54 * show); for (let k = 0; k < nG; k++) { const q = at(0.03 + rr() * 0.94, (rr() - 0.5) * lw * 0.78), h = 0.9 + rr() * 0.9; g.strokeStyle = o.summer ? (rr() < 0.5 ? '#5f8a43' : '#86a85a') : (rr() < 0.5 ? '#a08c5c' : '#7f7a55'); g.lineWidth = 0.22; g.beginPath(); for (let b = -1; b <= 1; b++) { g.moveTo(q[0] + b * 0.22, q[1]); g.lineTo(q[0] + b * 0.62, q[1] - h * (b ? 0.8 : 1)); } g.stroke(); }
    for (let k = 0; k < nS; k++) { const q = at(0.04 + rr() * 0.92, (rr() - 0.5) * lw * 0.72), stump = rr() < 0.45, r = 0.6 + rr() * 0.55; g.fillStyle = o.summer ? 'rgba(40,80,40,.25)' : 'rgba(110,150,196,.35)'; g.beginPath(); g.ellipse(q[0] + 0.4, q[1] + 0.12, r * 1.5, r * 0.4, 0, 0, 7); g.fill();
      if (stump) { g.fillStyle = '#6d523c'; g.fillRect(q[0] - r * 0.7, q[1] - r * 1.2, r * 1.4, r * 1.25); g.fillStyle = o.summer ? '#c9a878' : '#f4f8fc'; g.beginPath(); g.ellipse(q[0], q[1] - r * 1.2, r * 0.72, r * 0.3, 0, 0, 7); g.fill(); }
      else { g.fillStyle = '#8c949b'; g.beginPath(); g.moveTo(q[0] - r, q[1] + 0.1); g.lineTo(q[0] - r * 0.75, q[1] - r * 0.75); g.lineTo(q[0] + r * 0.1, q[1] - r * 1.05); g.lineTo(q[0] + r * 0.9, q[1] - r * 0.45); g.lineTo(q[0] + r, q[1] + 0.1); g.closePath(); g.fill(); g.fillStyle = o.summer ? '#aab1b6' : '#f4f8fc'; g.beginPath(); g.moveTo(q[0] - r * 0.78, q[1] - r * 0.68); g.lineTo(q[0] + r * 0.1, q[1] - r * 1.1); g.lineTo(q[0] + r * 0.85, q[1] - r * 0.5); g.quadraticCurveTo(q[0], q[1] - r * 0.55, q[0] - r * 0.78, q[1] - r * 0.68); g.fill(); } }
    g.restore();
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
          [-1, 1].forEach(sd => { if (tr() < 0.74) return; const t0 = clamp((p[j][1] - 50) / (GROUND - 50), 0, 1), ts = 2.2 + t0 * 3.6 + tr() * 1.2, off = lw / 2 + ts * 0.9 + tr() * 1.6, x = p[j][0] + nx * off * sd, y = p[j][1] + ny * off * sd + ts * 0.3; if (y > GROUND - 5 || (o.tow || []).some(w => towDist(w, x, y) < (w[5] ? w[5] / 2 + 1 : 5.4) + ts * 0.5)) return; list.push({ x, y, s: ts, k: tr() < 0.1 ? 1 : 0, t: 0.35 + t0 * 0.6 }); }); } });
      // 索道の下の切り開きにも、両脇に木を残す
      (o.tow || []).filter(w => w[4] === 'cut').forEach(w => { const dx = w[2] - w[0], dy = w[3] - w[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; for (let d = 9; d < L * 0.93; d += 4.6) [-1, 1].forEach(sd => { if (tr() < 0.4) return; const t = d / L, y0 = w[1] + dy * t, t0 = clamp((y0 - 50) / (GROUND - 50), 0, 1), ts = 2.2 + t0 * 3.4 + tr(), off = w[5] / 2 + ts * 0.8 + tr() * 1.4, x = w[0] + dx * t + nx * off * sd, y = y0 + ny * off * sd + ts * 0.3; if (y > GROUND - 6 || paths.some((p, i) => p.some(q => Math.hypot(q[0] - x, q[1] - y) < o.lws[i] / 2 + ts * 0.7 + 1.2)) || o.tow.some(v => v !== w && towDist(v, x, y) < (v[5] ? v[5] / 2 : 4.6) + 1 + ts * 0.5)) return; list.push({ x, y, s: ts, k: 0, t: 0.35 + t0 * 0.6 }); }); });
      list.sort((a, b) => a.y - b.y); list.forEach(t => paintTree(g, t, o));
      // 山のすその雪だまり：斜面とふもとの境の直線を消す
      if (!o.summer) { const k = clamp(0.1 + o.sA * 1.5, 0, 1), cl = MIXC([206, 216, 202], [244, 249, 254], k).map(v => Math.round(v)).join(','); for (let q = 0; q < 2; q++) { const fg = g.createLinearGradient(0, GROUND - 9 + q * 4, 0, GROUND); fg.addColorStop(0, `rgba(${cl},0)`); fg.addColorStop(1, `rgba(${cl},${q ? 1 : 0.7})`); g.fillStyle = fg; g.beginPath(); g.moveTo(-PAD, GROUND + 1); for (let x = -PAD; x <= W + PAD; x += 6) g.lineTo(x, GROUND - 5.5 + q * 2.4 - Math.sin(x * 0.031 + q * 2) * 1.8 - Math.sin(x * 0.083 + q) * 1.1); g.lineTo(W + PAD, GROUND + 1); g.fill(); } }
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
