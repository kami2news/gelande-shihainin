/* ===== Ver2 常連の名札：その日に来ている常連（3 人まで）を、滑る人の中から見つけられるように ===== */
function regShort(id) { const n = regOf(id).n.replace(/^.*[ ・]/, ''); return id === 'hana' ? 'ハナ' : id === 'emma' ? 'エマ' : id === 'ono' || id === 'couple' || id === 'kita' ? n : n.split(' ')[0]; }
function regAssign(active, hv) {   // きょう来ている常連を、滑っている人の誰かに割り当てる（2D と 3D で共用）
  const T = S.regToday; if (!active || hv == null || hv < 9 || hv > 20 || !T || !S.last || T.day !== S.last.day || S.phase !== 'season') { skiers.forEach(z => { if (z.reg) z.reg = null; }); return []; } const L = T.L.slice(0, 3), ids = L.map(q => q.id), out = []; skiers.forEach(z => { if (z.reg && !ids.includes(z.reg)) z.reg = null; });
  L.forEach(q => { let z = skiers.find(k => k.reg === q.id); if (!z) { z = skiers.find(k => !k.reg && !k.leave && k.st !== 'rest' && k.x != null); if (!z) return; const x = regOf(q.id); z.reg = q.id; z.col = x.col; z._c3 = 0; z.kid = x.hair === 'kid'; } if (z.st === 'rest' || z.x == null) return; out.push([z, q]); }); return out;
}
function regTags(c, active, hv) {
  regAssign(active, hv).forEach(([z, q]) => { const nm = regShort(q.id); c.save(); c.font = '700 6px ' + (getComputedStyle(document.body).fontFamily || 'sans-serif'); const w = c.measureText(nm).width + 5, X = z.x, Y = z.y - 11;
    c.fillStyle = q.beat ? 'rgba(192,68,15,.94)' : 'rgba(12,26,34,.86)'; c.beginPath(); c.moveTo(X - w / 2, Y - 5); c.lineTo(X + w / 2, Y - 5); c.lineTo(X + w / 2, Y + 3.2); c.lineTo(X + 1.6, Y + 3.2); c.lineTo(X, Y + 5.2); c.lineTo(X - 1.6, Y + 3.2); c.lineTo(X - w / 2, Y + 3.2); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, X, Y - 0.7); c.restore(); });
}
/* ===== 細部の演出（冬・夏） ===== */
const DR = (function () {
  const r = rndSeed(23), o = { stars: [], glint: [], blades: [], flw: [], bfly: [], leaves: [], seeds: [], rip: [] };
  for (let i = 0; i < 70; i++) o.stars.push([r() * 1460 - 330, 4 + r() * 28, 0.4 + r() * 1.1, r() * 6]);
  for (let i = 0; i < 46; i++) o.glint.push([r(), r(), r() * 6, 0.8 + r() * 1.4]);
  for (let i = 0; i < 150; i++) o.blades.push([r() * 1460 - 330, 274 + r() * 24, 3 + r() * 4, r() * 6]);
  for (let i = 0; i < 34; i++) o.flw.push([8 + r() * 784, GROUND - 3 - r() * 20, r() * 6, Math.floor(r() * 4)]);
  for (let i = 0; i < 7; i++) o.bfly.push([r() * 800, 150 + r() * 80, r() * 6, 0.4 + r() * 0.5, Math.floor(r() * 3)]);
  for (let i = 0; i < 26; i++) o.leaves.push([r() * 800, r() * 230, r() * 6, 8 + r() * 14, Math.floor(r() * 3)]);
  for (let i = 0; i < 22; i++) o.seeds.push([r() * 800, 130 + r() * 130, r() * 6, 6 + r() * 8]);
  for (let i = 0; i < 20; i++) o.rip.push([20 + r() * 760, 270 + r() * 26, r()]);
  return o;
})();
function drawDetail(c, dt, T, X) {
  const { summer, autumn, active, w, nC, sA, dark, nightT } = X, still = reduceMotion ? 0 : 1, wet = w === 'rain', calm = w === 'clear' || w === 'fine';
  if (!summer) {
    // 雪煙：稜線から流れる
    if (sA > 0.3 && w !== 'blizzard') for (let k = 0; k < 14; k++) { const ph = (T * 0.06 * still + k / 14) % 1, x = 330 + ph * 330, y = ridgeY(x) - 2 - Math.sin(ph * 3.1) * 7, a = Math.sin(ph * 3.14) * 0.32; c.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`; c.beginPath(); c.ellipse(x, y, 9 + k % 4 * 3, 1.6 + k % 3 * 0.5, -0.08, 0, 7); c.fill(); }
    // 雪面のきらめき
    if (calm && sA > 0.4 && !dark && nightT < 0.2) DR.glint.forEach((g, i) => { const p = pathOf(i % nC), q = posOn(p, 0.04 + g[0] * 0.9), a = Math.pow(Math.max(0, Math.sin(T * 1.8 * still + g[2])), 10); if (a < 0.05) return; const sz = g[3] * 1.6; c.fillStyle = `rgba(255,255,255,${(a * 0.95).toFixed(2)})`; c.fillRect(q[0] + (g[1] - 0.5) * 12 - sz, q[1] - 0.3, sz * 2, 0.7); c.fillRect(q[0] + (g[1] - 0.5) * 12 - 0.35, q[1] - sz, 0.7, sz * 2); });
    // 雪しぶき
    for (let i = SPRAY.length - 1; i >= 0; i--) { const p = SPRAY[i]; p.l -= dt; if (p.l <= 0 || reduceMotion) { SPRAY.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 55 * dt; c.fillStyle = `rgba(255,255,255,${Math.min(1, p.l * 1.8).toFixed(2)})`; c.beginPath(); c.arc(p.x, p.y, 0.5 + p.l * 0.9, 0, 7); c.fill(); }
    // 雪だるま
    if (S.depth > 30) { const sx = 452, sy = GROUND + 28; c.fillStyle = 'rgba(70,90,110,.2)'; c.fillRect(sx - 4, sy, 9, 1); c.fillStyle = '#fff'; c.beginPath(); c.arc(sx, sy - 2.4, 2.8, 0, 7); c.arc(sx, sy - 6.2, 2.1, 0, 7); c.fill(); c.fillStyle = '#e63946'; c.fillRect(sx - 2, sy - 4.6, 4, 0.9); c.fillStyle = '#222'; c.fillRect(sx - 0.9, sy - 6.9, 0.5, 0.5); c.fillRect(sx + 0.5, sy - 6.9, 0.5, 0.5); c.fillStyle = '#ff7a33'; c.fillRect(sx, sy - 6.2, 1.8, 0.5); c.fillStyle = '#26323d'; c.fillRect(sx - 1.6, sy - 8.8, 3.2, 1.1); c.fillRect(sx - 1, sy - 9.8, 2, 1.1); }
    // 夜空：星と月
    const ns = dark ? 1 : nightT; if (ns > 0.05) { const m = ns * (w === 'blizzard' || w === 'snow' || w === 'cloudy' ? 0.2 : 1); DR.stars.forEach(t => { const a = m * (0.45 + 0.55 * Math.sin(T * 2 * still + t[3])); if (a < 0.05) return; c.fillStyle = `rgba(255,255,240,${a.toFixed(2)})`; c.fillRect(t[0], t[1], t[2], t[2]); }); c.fillStyle = `rgba(255,246,214,${(0.9 * m).toFixed(2)})`; c.beginPath(); c.arc(92, 34, 8, 0, 7); c.fill(); c.fillStyle = `rgba(22,34,64,${(0.85 * m).toFixed(2)})`; c.beginPath(); c.arc(96, 32, 7, 0, 7); c.fill(); }
    // 吐く息
    if (active && S.lv.school > 0) for (let k = 0; k < 3; k++) { const ph = (T * 0.7 * still + k / 3) % 1, q = posOn(pathOf(0), 0.74); c.fillStyle = `rgba(255,255,255,${((1 - ph) * 0.5).toFixed(2)})`; c.beginPath(); c.arc(q[0] + 2 + ph * 4, q[1] - 5 - ph * 3, 0.8 + ph * 1.4, 0, 7); c.fill(); }
    return;
  }
  // ---- 夏 ----
  const wind = wet ? 2.6 : w === 'cloudy' ? 1.3 : 1;
  // 雲の影
  if (!wet && w !== 'cloudy') for (let k = 0; k < 3; k++) { const x = ((T * 9 * still + k * 300) % 1100) - 150; c.fillStyle = 'rgba(20,50,30,.10)'; c.beginPath(); c.ellipse(x, 150 + k * 30, 90, 13, -0.15, 0, 7); c.fill(); }
  // 日差しの帯
  if (calm && !dark) { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { const a = 0.045 + 0.02 * Math.sin(T * 0.5 * still + k * 1.7); c.fillStyle = `rgba(255,240,190,${a.toFixed(3)})`; c.beginPath(); c.moveTo(760, -10); c.lineTo(760 - 80 - k * 90, 232); c.lineTo(760 - 40 - k * 90 - 26, 232); c.closePath(); c.fill(); } c.restore(); }
  // 揺れる草花
  DR.flw.forEach(f => { const sw = Math.sin(T * 1.7 * still * wind + f[2]) * 1.2 * wind, hx = f[0] + sw, hy = f[1] - 4; c.strokeStyle = autumn > 0.6 ? '#9a8a3a' : '#3f8a3c'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(f[0], f[1]); c.quadraticCurveTo(f[0] + sw * 0.3, f[1] - 2, hx, hy); c.stroke(); const col = autumn > 0.6 ? ['#e0a030', '#c8552b', '#e8c860', '#b04a2a'][f[3]] : ['#ffffff', '#ffd23f', '#ff7aa8', '#c44dff'][f[3]]; c.fillStyle = col; for (let p = 0; p < 5; p++) { const an = p * 1.2566 + f[2]; c.beginPath(); c.arc(hx + Math.cos(an) * 1.1, hy + Math.sin(an) * 1.1, 0.7, 0, 7); c.fill(); } c.fillStyle = '#e8a020'; c.fillRect(hx - 0.4, hy - 0.4, 0.8, 0.8); });
  // 手前の草
  DR.blades.forEach(b => { const sw = Math.sin(T * 1.5 * still * wind + b[3] + b[0] * 0.03) * 1.6 * wind; c.strokeStyle = autumn > 0.6 ? 'rgba(160,140,60,.9)' : autumn > 0 ? 'rgba(120,150,60,.9)' : 'rgba(46,112,50,.9)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(b[0], b[1]); c.quadraticCurveTo(b[0] + sw * 0.4, b[1] - b[2] * 0.6, b[0] + sw, b[1] - b[2]); c.stroke(); });
  if (!reduceMotion) {
    // 蝶・赤とんぼ
    if (!wet && w !== 'cloudy') DR.bfly.forEach(b => { const x = (b[0] + T * 7 * b[3] + Math.sin(T * 0.7 + b[2]) * 20) % 820 - 10, y = b[1] + Math.sin(T * 1.9 + b[2]) * 9, fl = Math.abs(Math.sin(T * 13 + b[2])); if (autumn > 0.4) { c.strokeStyle = '#d23a2b'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x - 2.6, y); c.lineTo(x + 2.6, y); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 1.6, y - 1.2 * fl - 0.3); c.moveTo(x, y); c.lineTo(x + 1.6, y - 1.2 * fl - 0.3); c.stroke(); } else { c.fillStyle = ['#ffd23f', '#ffffff', '#ff9ac0'][b[4]]; c.beginPath(); c.ellipse(x - 1.2, y, 1.3 * fl + 0.2, 1.6, -0.4, 0, 7); c.ellipse(x + 1.2, y, 1.3 * fl + 0.2, 1.6, 0.4, 0, 7); c.fill(); c.fillStyle = '#333'; c.fillRect(x - 0.2, y - 1.2, 0.4, 2.4); } });
    // 鳥
    if (calm) for (let k = 0; k < 4; k++) { const x = ((T * (14 + k * 3) + k * 220) % 960) - 80, y = 36 + k * 15 + Math.sin(T * 0.8 + k) * 5, fl = Math.sin(T * 7 + k * 2) * 2.2; c.strokeStyle = 'rgba(40,50,60,.75)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x - 4, y + fl * 0.5); c.quadraticCurveTo(x - 2, y - fl, x, y); c.quadraticCurveTo(x + 2, y - fl, x + 4, y + fl * 0.5); c.stroke(); }
    // 綿毛・花粉
    if (autumn === 0 && !wet) DR.seeds.forEach(p => { const x = (p[0] + T * (8 + p[3]) * 0.8) % 820 - 10, y = p[1] - ((T * 4 + p[3] * 9) % 120) + Math.sin(T + p[2]) * 5, yy = y < 20 ? y + 120 : y; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x, yy, 0.9, 0.9); });
    // 落ち葉
    if (autumn > 0.4) DR.leaves.forEach(l => { const ph = ((T / l[3]) + l[2]) % 1, x = (l[0] + ph * 140 + Math.sin(T * 1.3 + l[2]) * 14) % 820, y = 50 + ph * 230; c.save(); c.translate(x, y); c.rotate(T * 1.5 + l[2]); c.fillStyle = ['#d9822b', '#c8452b', '#e8b640'][l[4]]; c.beginPath(); c.ellipse(0, 0, 1.9, 0.9, 0, 0, 7); c.fill(); c.restore(); });
    // 雨の波紋
    if (wet) DR.rip.forEach((p, i) => { const ph = (T * 1.4 + p[2] * 3 + i * 0.37) % 1; c.strokeStyle = `rgba(220,235,250,${((1 - ph) * 0.7).toFixed(2)})`; c.lineWidth = 0.5; c.beginPath(); c.ellipse(p[0], p[1], 1 + ph * 4.5, 0.4 + ph * 1.5, 0, 0, 7); c.stroke(); });
  }
  // 夜
  if (nightT > 0 || dark) { /* 夏はナイターなし */ }
}

