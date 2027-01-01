/* ===== T バー・ロープトウ（雪の上を滑って登る索道） =====
   客は座らず、板を雪につけたまま引かれて登る。登り道（圧雪した帯と板の跡）・バー・客の足もとを、同じ線の上にそろえる */
const TOWO = { tbar: 2.4, rope: 1.5 }, TOWLAG = 4.4;
const isTow = ty => ty === 'tbar' || ty === 'rope';
/* 登り道の上の点。o は中心の線からの横のずれ（＋が登り側） */
const towAt = (l, t, o) => [l.x0 + (l.x1 - l.x0) * t + l.nx * o, l.y0 + (l.y1 - l.y0) * t + l.ny * o];
/* 引かれている客の足もと。T バーは索の留め具より少し後ろ、2 人なら左右に並ぶ。ロープトウは索のすぐ外側。乗り降りの所ではバーに付いていない */
function towFoot(l, ty, t, z) { const tr = ty === 'tbar' ? t - TOWLAG / l.len : t; if (tr < 0.004 || tr > 0.985) return null; return towAt(l, tr, ty === 'tbar' ? TOWO.tbar + (z ? 1.2 : -1.2) : TOWO.rope + 1.0); }
const towDist = (w, x, y) => { const dx = w[2] - w[0], dy = w[3] - w[1], t = clamp(((x - w[0]) * dx + (y - w[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - w[0] - dx * t, y - w[1] - dy * t); };
/* 登り道：木を切り開いた圧雪の帯と、2 組の板の跡。背景の板に一度だけ描く */
function towTracks(g, list, o) {
  for (const w of list) { const [x0, y0, x1, y1, ty] = w, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = dy / L, ny = -dx / L, seg = (a, b, k) => { g.beginPath(); g.moveTo(x0 + nx * k + dx * a, y0 + ny * k + dy * a); g.lineTo(x0 + nx * k + dx * b, y0 + ny * k + dy * b); g.stroke(); }, wd = ty === 'tbar' ? 9.5 : ty === 'rope' ? 8 : 9;
    if (ty === 'cut') { g.lineCap = 'butt'; g.lineWidth = w[5]; const fade = (col, a) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(0.8, `rgba(${col},${a})`); q.addColorStop(0.95, `rgba(${col},0)`); return q; }; g.strokeStyle = o.summer ? fade('176,212,130', 0.9) : fade('236,243,251', Math.max(0.9, o.op)); seg(0.01, 0.955, 0); g.lineWidth = w[5] * 0.34; g.strokeStyle = o.summer ? fade('206,230,160', 0.5) : fade('255,255,255', 0.6); seg(0.01, 0.955, -w[5] * 0.2); continue; }   // いす・客車の下：木を切った帯
    g.lineCap = 'round'; const m = ty === 'carpet' ? 0 : 0.6;
    g.strokeStyle = o.summer ? 'rgba(30,96,78,.16)' : 'rgba(118,164,216,.40)'; g.lineWidth = wd + 1.4; g.save(); g.translate(1.1, 0.7); seg(0, 1, m); g.restore();
    g.strokeStyle = o.summer ? 'rgba(178,214,128,.75)' : `rgba(250,253,255,${Math.max(0.35, o.op).toFixed(2)})`; g.lineWidth = wd; seg(0, 1, m); if (o.summer || ty === 'carpet') continue;
    g.lineCap = 'butt'; const c = ty === 'tbar' ? TOWO.tbar : TOWO.rope + 1.0; (ty === 'tbar' ? [-1.65, -0.75, 0.75, 1.65] : [-0.45, 0.45]).forEach(k => { g.strokeStyle = 'rgba(120,160,206,.50)'; g.lineWidth = 0.42; seg(0.01, 0.985, c + k); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 0.2; seg(0.01, 0.985, c + k + 0.33); }); }
}
/* 引かれて登る客：板は登り道の向き、体はほぼまっすぐ立って少し後ろにもたれる。hold は手でつかむ所（足もとからの位置） */
function drawTowRider(c, s, x, y, ux, uy, ty, T, hold) {
  const hs = (s.kid ? 0.78 : 1) * 0.78, k = figKit(s), fd = ux >= 0 ? 1 : -1, Y = v => -v * hs, an = Math.atan2(uy, Math.max(0.05, Math.abs(ux))), wb = reduceMotion ? 0 : Math.sin(T * 2.3 + (s.ph || 0) * 40) * 0.05, fs = 0.62 + 0.38 * Math.abs(ux);
  c.save(); c.translate(x, y); c.scale(fd, 1); c.lineCap = 'round'; c.lineJoin = 'round';
  c.save(); c.rotate(an); c.fillStyle = 'rgba(40,70,100,.22)'; c.beginPath(); c.ellipse(0.2, 0.75, 3 * fs, 0.5, 0, 0, 7); c.fill();
  if (s.bd) { c.strokeStyle = boardOf(s); c.lineWidth = 1.1; c.beginPath(); c.moveTo(-3.2 * fs, 0.35); c.lineTo(3.0 * fs, 0.35); c.quadraticCurveTo(3.5 * fs, 0.25, 3.7 * fs, -0.25); c.stroke(); c.fillStyle = '#1b2026'; c.fillRect(-1.6 * fs, -0.6, 1.1, 0.9); c.fillRect(0.7 * fs, -0.6, 1.1, 0.9); }
  else { [[0.15, 0.75], [0.72, 1]].forEach(([yy, a]) => { c.strokeStyle = skiOf(s); c.globalAlpha = a; c.lineWidth = 0.5; c.beginPath(); c.moveTo(-3.1 * fs, yy); c.lineTo(2.9 * fs, yy); c.quadraticCurveTo(3.5 * fs, yy, 3.7 * fs, yy - 0.6); c.stroke(); }); c.globalAlpha = 1; }
  c.restore();
  if (!s.bd) { c.fillStyle = '#1b2026'; c.beginPath(); c.roundRect ? c.roundRect(-0.75, -0.75, 1.65, 1.05, 0.3) : c.rect(-0.75, -0.75, 1.65, 1.05); c.fill(); }
  // 脚：ひざを軽くゆるめる。ボードは前後の足に開く
  const hip = [-0.35, Y(2.05)], f1 = s.bd ? [1.15 * fs, -0.5 + Math.sin(an) * 1.1] : [0.35, -0.55], f2 = s.bd ? [-1.0 * fs, -0.4 - Math.sin(an) * 0.9] : [-0.2, -0.5]; [[k.pd, f1, 0.55], [k.pc, f2, 0.2]].forEach(([col, f, b]) => { c.strokeStyle = col; c.lineWidth = 0.95; c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo((hip[0] + f[0]) / 2 + b, (hip[1] + f[1]) / 2); c.lineTo(f[0], f[1]); c.stroke(); });
  c.save(); c.translate(hip[0], hip[1]); c.rotate(-0.07 + wb); const th = Y(2.05); c.fillStyle = k.jc; c.beginPath(); c.moveTo(-0.98, 0.3); c.lineTo(0.98, 0.3); c.lineTo(0.92, th + 0.25); c.quadraticCurveTo(0, th - 0.3, -0.92, th + 0.25); c.closePath(); c.fill(); c.fillStyle = k.jd; c.fillRect(0.2, th + 0.1, 0.72, -th + 0.2); c.fillStyle = k.jl; c.fillRect(-0.9, th * 0.5, 0.34, -th * 0.35); c.strokeStyle = 'rgba(15,25,35,.35)'; c.lineWidth = 0.16; c.beginPath(); c.moveTo(-0.98, 0.3); c.lineTo(0.98, 0.3); c.lineTo(0.92, th + 0.25); c.quadraticCurveTo(0, th - 0.3, -0.92, th + 0.25); c.closePath(); c.stroke(); figHead(c, k, 0.18, th - 0.85, 0.88, true); c.restore();
  // 腕：索や柄をつかむ手と、ストックを持つ手
  const sh = [-0.25, hip[1] + Y(1.6)], H = hold.map(q => { const dx = q[0] * fd - sh[0], dy = q[1] - sh[1], d = Math.hypot(dx, dy) || 1, m = Math.min(1, 2.3 / d); return [sh[0] + dx * m, sh[1] + dy * m]; }); if (H.length < 2) H.unshift([0.75, Y(1.9)]);
  H.forEach((h, i) => { c.strokeStyle = i ? k.jc : k.jd; c.lineWidth = 0.6; c.beginPath(); c.moveTo(sh[0] + i * 0.35, sh[1] + 0.05); c.lineTo(h[0], h[1]); c.stroke(); c.fillStyle = '#1b2026'; c.beginPath(); c.arc(h[0], h[1], 0.34, 0, 7); c.fill(); });
  if (!s.bd && ty === 'tbar') { c.strokeStyle = 'rgba(60,70,80,.9)'; c.lineWidth = 0.28; c.beginPath(); c.moveTo(H[0][0], H[0][1]); c.lineTo(H[0][0] - 2.0, H[0][1] + 1.9); c.stroke(); }
  c.restore();
}
/* 1 基分のバーと、絵の人が乗っていない所をうめる客。who は絵の人（あれば客は別に描かれる） */
const TOWP = {};
function drawTowCarrier(c, o, k, t, up) {
  const { l, ty, i, LP, LV, T, run, fill, who } = o, q = LP(t, up ? TOWO[ty] : -TOWO[ty]), ux = (l.x1 - l.x0) / l.len, uy = (l.y1 - l.y0) / l.len, fd = ux >= 0 ? 1 : -1, nS = ty === 'tbar' ? 2 : 1, F = up ? Array.from({ length: nS }, (_, z) => towFoot(l, ty, t, z)) : [], on = z => up && F[z] && (who ? who.has(z) : run && ((k * 7 + z * 13 + i * 5) % 10) / 10 <= fill), any = F.some((_, z) => on(z));
  if (ty === 'tbar') {
    c.fillStyle = '#2a3036'; c.fillRect(q[0] - 0.4, q[1] - 0.35, 0.8, 0.7); c.fillStyle = LV.acc; c.beginPath(); c.roundRect ? c.roundRect(q[0] - 0.62, q[1] + 0.3, 1.24, 1.5, 0.45) : c.rect(q[0] - 0.62, q[1] + 0.3, 1.24, 1.5); c.fill();
    const B = any ? (() => { const g = towAt(l, t - TOWLAG / l.len, TOWO.tbar); return [g[0] - fd * 0.75, g[1] - 1.55]; })() : [q[0] - fd * 0.25, q[1] + 3.1], w = any ? [l.nx * 2.0, l.ny * 2.0] : [1.5, 0];
    c.strokeStyle = '#4b555d'; c.lineWidth = any ? 0.34 : 0.24; c.beginPath(); c.moveTo(q[0], q[1] + 1.8); c.lineTo(B[0], B[1]); c.stroke(); c.lineCap = 'round'; c.strokeStyle = '#232a30'; c.lineWidth = 0.75; c.beginPath(); c.moveTo(B[0] - w[0], B[1] - w[1]); c.lineTo(B[0] + w[0], B[1] + w[1]); c.stroke(); c.strokeStyle = LV.acc; c.lineWidth = 0.42; c.beginPath(); c.moveTo(B[0] - w[0], B[1] - w[1]); c.lineTo(B[0] + w[0], B[1] + w[1]); c.stroke();
  } else { c.fillStyle = '#2a3036'; c.fillRect(q[0] - 0.22, q[1] - 0.25, 0.44, 0.5); c.fillStyle = '#f2c230'; c.beginPath(); c.arc(q[0], q[1] + 0.1, 0.34, 0, 7); c.fill(); }
  if (who) return; for (let z = nS - 1; z >= 0; z--) if (on(z)) { const id = i * 97 + k * 7 + z, s = TOWP[id] || (TOWP[id] = { col: JACKETS[(k * 3 + z * 5 + i) % 8], ph: (k * 0.37 + z * 0.61 + i * 0.13) % 1, bd: (k * 5 + z * 3 + i) % 4 === 0 }); drawTowRider(c, s, F[z][0], F[z][1], ux, uy, ty, T, towHold(l, ty, t, F[z])); }
}
/* 手でつかむ所。T バーは前へのびる柄、ロープトウは索そのもの */
function towHold(l, ty, t, f) { const ux = (l.x1 - l.x0) / l.len; if (ty === 'tbar') { const q = liftPos(l, ty, t, TOWO.tbar), g = towAt(l, t - TOWLAG / l.len, TOWO.tbar), a = 0.36, bx = g[0], by = g[1] - 1.55; return [[bx + (q[0] - bx) * a - f[0], by + (q[1] + 1.8 - by) * a - f[1]]]; } return [0.7, 2.0].map(d => { const p = liftPos(l, ty, clamp(t + d / l.len, 0, 1), TOWO.rope); return [p[0] - f[0], p[1] - f[1]]; }); }
