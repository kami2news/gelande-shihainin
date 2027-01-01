/* ===== 2D の置き場所と、ふもとのまわり =====
   山頂は索道の駅・係員の小屋・コースの標識が集まるので、重ならない所を選んで置く */
const _tops = { key: '' };
function topSpots(nC, CPs, CLW) {
  const nL = Math.min(S.lifts.length, LSLOT.length), L = []; for (let i = 0; i < nL; i++) { const l = liftSlot(i), ty = S.lifts[i].type; L.push([l.x0, l.y0, l.x1, l.y1, ty === 'ropeway' ? 8 : ty === 'quad' || ty === 'six' ? 7.4 : ty === 'gondola' || ty === 'gondola10' ? 6 : isTow(ty) ? 3 : 4.6, lofs(ty)]); }
  const key = L.map(v => v.map(q => q.toFixed(1)).join()).join(';') + '|' + CPs.map(p => p[0][0].toFixed(1) + ',' + p[0][1].toFixed(1) + ',' + p.length).join(';') + CLW.join(); if (_tops.key === key) return _tops; _tops.key = key;
  const put = [], box = (x, y, r) => L.reduce((m, v) => Math.min(m, Math.hypot((x - v[2]) * 0.9, (y - v[3]) * 1.3) - v[4] - r, towDist(v, x, y) - v[5] - r), 99), free = (x, y, r) => Math.min(box(x, y, r), put.reduce((m, q) => Math.min(m, Math.hypot(x - q[0], (y - q[1]) * 1.2) - q[2] - r), 99), x < 8 || x > W - 8 ? -50 : 99);
  _tops.hut = L.map(v => { const sg = v[2] >= v[0] ? 1 : -1, C = []; [6, 9.5, 14, 19].forEach((d, k) => [sg, -sg].forEach((s, j) => { const x = v[2] + s * (v[4] + d), y = Math.max(v[3] + 1.2, ridgeY(x) + 2.6); C.push([x, y, Math.min(4, free(x, y, 3.4)) - k * 0.5 - j * 0.3 - Math.abs(y - v[3]) * 0.12]); })); C.sort((a, b) => b[2] - a[2]); const q = C[0]; put.push([q[0], q[1] - 2.5, 3.4]); return q; });
  _tops.sign = CPs.map((p, i) => { const C = []; for (let j = 2; j < Math.min(p.length - 2, 12); j += 1) [-1, 1].forEach(s => { const a = p[j - 1], b = p[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, o = CLW[i] / 2 + 2.6, x = p[j][0] - dy / n * o * s, y = p[j][1] + dx / n * o * s; if (y < ridgeY(x) + 3) return; const oth = CPs.reduce((m, q, k) => k === i ? m : q.reduce((u, z) => Math.min(u, Math.hypot(z[0] - x, z[1] - y) - CLW[k] / 2 - 2), m), 99); C.push([x, y, Math.min(4, free(x, y - 3.5, 3.6), oth) - j * 0.22]); }); C.sort((a, b) => b[2] - a[2]); const q = C[0] || [p[0][0], p[0][1]]; put.push([q[0], q[1] - 3.5, 3.6]); return q; });
  return _tops;
}
/* コースの標識：柱に板。色は難しさ、数字はコースの番号 */
function drawCourseSign(c, x, y, col, n, snowy) {
  c.fillStyle = 'rgba(40,62,86,.18)'; c.beginPath(); c.ellipse(x + 1, y + 0.2, 2.4, 0.5, 0, 0, 7); c.fill();
  c.fillStyle = '#6a5240'; c.fillRect(x - 0.35, y - 4, 0.7, 4.2); c.fillStyle = '#ffffff'; rr2(c, x - 3.1, y - 7.4, 6.2, 3.9, 0.5); c.fillStyle = col; rr2(c, x - 2.75, y - 7.05, 5.5, 3.2, 0.35);
  c.fillStyle = '#fff'; c.font = '700 2.7px ' + (typeof FONTN === 'string' ? FONTN : 'sans-serif'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), x, y - 5.35); c.textAlign = 'start'; c.textBaseline = 'alphabetic';
  if (snowy) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 3.3, y - 7.2); c.quadraticCurveTo(x - 3, y - 8.3, x - 1, y - 8.2); c.quadraticCurveTo(x + 1.4, y - 8.5, x + 3, y - 8); c.quadraticCurveTo(x + 3.5, y - 7.8, x + 3.3, y - 7.2); c.closePath(); c.fill(); }
}
/* コースの裾：ふもとの雪原へ扇形に広がって消える */
function courseFoot(c, CPs, CLW, op, summer) {
  CPs.forEach((p, i) => { const e = p[p.length - 1], a = p[p.length - 4] || p[0]; if (e[1] < GROUND - 6) return; const sl = clamp((e[0] - a[0]) / Math.max(1, e[1] - a[1]), -1.6, 1.6), w = CLW[i] / 2 * Math.hypot(1, sl), h = 15, x = e[0], g = c.createLinearGradient(0, GROUND - 1, 0, GROUND + h), col = summer ? '190,224,138' : '255,255,255', k = summer ? Math.min(1, op * 1.3) : op;
    g.addColorStop(0, `rgba(${col},${k.toFixed(2)})`); g.addColorStop(0.45, `rgba(${col},${(k * 0.62).toFixed(2)})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(x - w, GROUND - 1); c.bezierCurveTo(x - w + sl * 4, GROUND + 5, x - w * 1.9 + sl * 6, GROUND + 9, x - w * 2.9 + sl * 9, GROUND + h); c.lineTo(x + w * 2.9 + sl * 9, GROUND + h); c.bezierCurveTo(x + w * 1.9 + sl * 6, GROUND + 9, x + w + sl * 4, GROUND + 5, x + w, GROUND - 1); c.closePath(); c.fill(); });
}
/* 駐車場：除雪した路面、区画の線、通路の矢印、まわりに寄せた雪の山 */
function drawLot2(c, o) {
  const x0 = 22, y0 = GROUND + 13, R0 = 258, R1 = 207, yb = y0 + 3 + o.rows * 11, y2 = y0 + 25, L = o.rows > 2 ? [[x0, y0], [R0, y0], [R0, y2], [R1, y2], [R1, yb], [x0, yb]] : [[x0, y0], [R0, y0], [R0, yb], [x0, yb]];
  const shape = d => { c.beginPath(); L.forEach((q, i) => { const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length], u = [Math.sign(a[0] - q[0]), Math.sign(a[1] - q[1])], v = [Math.sign(b[0] - q[0]), Math.sign(b[1] - q[1])], r = 4; i ? c.lineTo(q[0] + u[0] * r, q[1] + u[1] * r + d) : c.moveTo(q[0] + u[0] * r, q[1] + u[1] * r + d); c.quadraticCurveTo(q[0], q[1] + d, q[0] + v[0] * r, q[1] + v[1] * r + d); }); c.closePath(); };
  if (!o.summer) { c.strokeStyle = 'rgba(146,180,216,.55)'; c.lineWidth = 4.2; shape(0.9); c.stroke(); c.strokeStyle = '#fbfdff'; c.lineWidth = 3.6; shape(-0.2); c.stroke(); }
  const g = c.createLinearGradient(0, y0, 0, yb); g.addColorStop(0, o.summer ? '#a9b2b8' : '#a7b7c7'); g.addColorStop(1, o.summer ? '#9ea8af' : '#9bacbd'); c.fillStyle = g; shape(0); c.fill();
  c.save(); shape(0); c.clip();
  if (!o.summer) { c.fillStyle = 'rgba(238,245,252,.34)'; for (let k = 0; k < 26; k++) { const x = x0 + (k * 97.3) % (R0 - x0), y = y0 + 1 + (k * 31.7) % (yb - y0); c.beginPath(); c.ellipse(x, y, 5 + (k * 13) % 15, 0.5 + (k % 3) * 0.35, 0, 0, 7); c.fill(); } }
  c.strokeStyle = 'rgba(255,255,255,.72)'; c.lineWidth = 0.34; c.beginPath(); for (let r = 0; r < o.rows; r++) { const n = r < 2 ? 14 : 11, y = y0 + 4.2 + r * 11; for (let k = 0; k <= n; k++) { const x = 25.6 + k * 16.2; c.moveTo(x, y); c.lineTo(x - 0.9, y + 6.6); } } c.stroke();
  c.restore();
}
/* ナイターの照明柱：基礎・継ぎのある鋼管・点検の足場・3 灯の投光器 */
function drawFloodPole(c, x, y, h, lit, snowy) {
  c.fillStyle = 'rgba(40,62,86,.18)'; c.beginPath(); c.ellipse(x + 2, y + 0.2, 3.4, 0.6, 0, 0, 7); c.fill(); c.fillStyle = '#9aa2a8'; rr2(c, x - 1.1, y - 0.9, 2.2, 1.2, 0.25);
  const g = c.createLinearGradient(x - 0.6, 0, x + 0.6, 0); g.addColorStop(0, '#6b7782'); g.addColorStop(0.4, '#a7b2bb'); g.addColorStop(1, '#4a5560'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 0.62, y - 0.8); c.lineTo(x - 0.34, y - h); c.lineTo(x + 0.34, y - h); c.lineTo(x + 0.62, y - 0.8); c.closePath(); c.fill();
  c.fillStyle = '#4a5560'; c.fillRect(x - 0.58, y - h * 0.45, 1.16, 0.3); c.fillRect(x - 3.5, y - h + 1.1, 7, 0.45); c.fillRect(x - 1.5, y - h + 3.4, 3, 0.3); c.strokeStyle = '#5b6873'; c.lineWidth = 0.18; c.beginPath(); [-1.4, 1.4].forEach(o => { c.moveTo(x + o, y - h + 3.4); c.lineTo(x + o, y - h + 2); }); c.moveTo(x - 1.4, y - h + 2.1); c.lineTo(x + 1.4, y - h + 2.1); c.stroke();
  [-2.6, 0, 2.6].forEach(o => { c.save(); c.translate(x + o, y - h + 0.5); c.rotate(o * 0.05); c.fillStyle = '#39454f'; rr2(c, -1.1, -1.5, 2.2, 1.9, 0.3); c.fillStyle = lit ? '#fff2b0' : '#c3ced6'; rr2(c, -0.85, -0.95, 1.7, 1.15, 0.2); if (snowy) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -1.5, 1.15, 0.45, 0, Math.PI, 7); c.fill(); } c.restore(); });
}
