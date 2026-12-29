/* ===== 搬器（型式とメーカーで見分けがつくように描き分ける） ===== */
const BUB = [];
const LIVERY = { '安善索道': ['#4f5a56', '#2f8a5a', '#eef1ec'], '泰平索道': ['#5d544a', '#b5652a', '#ece6dc'], 'ダブルマイヤー': ['#3a4047', '#c8102e', '#eef0f2'], 'レイトナ・アルペ': ['#59636c', '#e0b400', '#f3f2ec'], 'ガラベッタ・ケーブルカー': ['#47515b', '#d7261e', '#f5f5f3'], 'ニッポンケーボー': ['#2d5b88', '#2d6fb0', '#e9eff5'], '日立造雪': ['#25354a', '#f07c1f', '#eef1f4'], '長白索道': ['#6a6d3c', '#d4ad38', '#efeee2'], 'ポムマ・リフト': ['#3d4b57', '#1f8fd6', '#eef2f5'], '北辰索道': ['#4b4f55', '#4a9a5a', '#eceee8'] };
function livery(ls) { const M = lmk(ls), m = M.mk, v = LIVERY[m] || ['#4a5866', '#2b82c6', '#eef1f4']; return { V: M.v || {}, n4: M.seats === '4名乗り', fun: ls.type === 'funitel', frame: v[0], acc: v[1], body: v[2], accD: RGBS(MIXC(RGB(v[1]), [0, 0, 0], 0.32)), accL: RGBS(MIXC(RGB(v[1]), [255, 255, 255], 0.25)) }; }
// いす：固定循環（細い枠・板張り）と、デタッチャブル（大きな握索機・クッション・足のせ）
function drawChair(c, x, y, hx, SEAT, det, L, snow, k) {
  const w = SEAT * 1.9 + 0.8, L0 = hx - w / 2, R0 = hx + w / 2; c.lineCap = 'round';
  if (det) { c.fillStyle = '#2a3036'; c.fillRect(x - 1.3, y - 0.7, 2.6, 1.3); c.fillStyle = '#8e979f'; c.beginPath(); c.arc(x - 0.7, y - 0.05, 0.38, 0, 7); c.arc(x + 0.7, y - 0.05, 0.38, 0, 7); c.fill(); c.fillStyle = L.acc; c.fillRect(x - 1.3, y + 0.45, 2.6, 0.3); }
  else { c.fillStyle = '#2a3036'; c.fillRect(x - 0.6, y - 0.45, 1.2, 0.9); }
  c.strokeStyle = L.frame; c.lineWidth = det ? 0.55 : 0.38; c.beginPath(); c.moveTo(x, y + 0.4); { const hg = (L.V || {}).hang, ey = y + (det ? 0.9 : 1.2); if (hg === 'k') { c.lineTo(x + (hx - x) * 0.35 - 0.5, y + 0.75); c.lineTo(hx, ey); } else if (hg === 'arc') c.quadraticCurveTo((x + hx) / 2 - 0.9, y + 0.7, hx, ey); else c.bezierCurveTo(x, y + 0.9, hx, y + 0.5, hx, ey); } c.stroke();
  if (det) {
    c.fillStyle = L.accD; c.beginPath(); c.roundRect ? c.roundRect(L0, y + 0.85, w, 2.25, 0.5) : c.rect(L0, y + 0.85, w, 2.25); c.fill();
    c.fillStyle = L.acc; for (let z = 0; z < SEAT; z++) { const sx = L0 + 0.4 + z * 1.9; c.beginPath(); c.roundRect ? c.roundRect(sx + 0.1, y + 1.0, 1.7, 1.95, 0.4) : c.rect(sx + 0.1, y + 1.0, 1.7, 1.95); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.22)'; for (let z = 0; z < SEAT; z++) c.fillRect(L0 + 0.65 + z * 1.9, y + 1.15, 0.45, 1.5);
    c.fillStyle = L.accD; c.fillRect(L0 - 0.1, y + 3.05, w + 0.2, 0.7); c.fillStyle = L.frame; c.fillRect(L0 - 0.25, y + 3.7, w + 0.5, 0.3);
    c.strokeStyle = L.frame; c.lineWidth = 0.34; c.beginPath(); c.moveTo(L0 - 0.2, y + 0.9); c.lineTo(L0 - 0.2, y + 3.95); c.moveTo(R0 + 0.2, y + 0.9); c.lineTo(R0 + 0.2, y + 3.95);
    c.moveTo(L0 - 0.2, y + 1.1); c.lineTo(L0 + 0.5, y + 2.4); c.lineTo(R0 - 0.5, y + 2.4); c.lineTo(R0 + 0.2, y + 1.1); c.moveTo(L0 + 0.8, y + 2.4); c.lineTo(L0 + 1.0, y + 5.7); c.moveTo(R0 - 0.8, y + 2.4); c.lineTo(R0 - 1.0, y + 5.7); c.moveTo(L0 + 0.6, y + 5.7); c.lineTo(R0 - 0.6, y + 5.7); c.stroke();
  } else {
    c.strokeStyle = L.frame; c.lineWidth = 0.42; c.beginPath(); c.moveTo(L0, y + 1.2); c.lineTo(R0, y + 1.2); c.moveTo(L0, y + 2.2); c.lineTo(R0, y + 2.2); c.moveTo(L0, y + 1.0); c.lineTo(L0, y + 3.5); c.lineTo(L0 + 0.5, y + 3.5); c.moveTo(R0, y + 1.0); c.lineTo(R0, y + 3.5); c.lineTo(R0 - 0.5, y + 3.5); c.stroke();
    c.fillStyle = L.acc; c.fillRect(L0, y + 3.05, w, 0.65); c.fillStyle = L.accL; c.fillRect(L0, y + 1.25, w, 0.9); c.fillStyle = 'rgba(0,0,0,.25)'; for (let z = 1; z < SEAT; z++) c.fillRect(L0 + z * 1.9 + 0.35, y + 3.1, 0.12, 0.55);
    c.strokeStyle = L.frame; c.lineWidth = 0.22; c.beginPath(); c.moveTo(L0 + 0.3, y + 1.2); c.quadraticCurveTo(hx, y - 0.6, R0 - 0.3, y + 1.2); c.stroke();
  }
  if (snow) { c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(L0 + 0.2, y + 2.95, w - 0.4, 0.32); }
}
// 6 人乗りのフード：上りは下ろして客を覆い、下りは跳ね上げる
function drawBubble(c, hx, y, w, down, L) {
  const L0 = hx - w / 2 - 0.4, R0 = hx + w / 2 + 0.4;
  if (down) {
    c.fillStyle = 'rgba(255,150,60,.30)'; c.beginPath(); c.moveTo(L0, y + 3.7); c.lineTo(L0, y + 1.0); c.quadraticCurveTo(L0, y - 0.9, hx, y - 0.9); c.quadraticCurveTo(R0, y - 0.9, R0, y + 1.0); c.lineTo(R0, y + 3.7); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.28; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 0.35; c.beginPath(); c.moveTo(L0 + 0.8, y + 2.8); c.quadraticCurveTo(L0 + 0.8, y - 0.1, hx - 0.5, y - 0.3); c.stroke();
    c.fillStyle = L.frame; c.fillRect(L0, y + 3.55, R0 - L0, 0.3);
  } else {
    c.fillStyle = 'rgba(255,150,60,.24)'; c.beginPath(); c.ellipse(hx, y - 0.6, w / 2 + 0.4, 1.3, 0, Math.PI, 0); c.lineTo(R0, y - 0.3); c.lineTo(L0, y - 0.3); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 0.25; c.beginPath(); c.ellipse(hx, y - 0.6, w / 2 + 0.4, 1.3, 0, Math.PI, 0); c.stroke();
  }
}
// ゴンドラ：8 人用は角の丸い箱、10 人用はひとまわり大きく全面ガラス・屋根に機器・外にスキー立て
function drawCabin(c, x, y, sway, L, big, pax, seed, nite, snow, k) {
  const cw = big ? 8.4 : 6.2, ch = big ? 6.8 : 5.4, cx = x + sway, top = y + 2.6, bot = top + ch, L0 = cx - cw / 2, R0 = cx + cw / 2;
  c.fillStyle = '#2a3036'; c.fillRect(x - 1.4, y - 0.8, 2.8, 1.4); c.fillStyle = '#8e979f'; c.beginPath(); c.arc(x - 0.8, y - 0.1, 0.4, 0, 7); c.arc(x + 0.8, y - 0.1, 0.4, 0, 7); c.fill();
  c.strokeStyle = L.frame; c.lineWidth = 0.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 0.5); c.lineTo(x + 0.2, y + 1.3); c.lineTo(cx + 0.9, top - 0.3); c.lineTo(cx - 0.2, top - 0.2); c.stroke();
  const body = () => { c.beginPath(); c.moveTo(L0 + 0.7, top); c.lineTo(R0 - 0.7, top); c.quadraticCurveTo(R0, top, R0, top + 1); c.lineTo(R0 - 0.2, bot - 0.9); c.quadraticCurveTo(R0 - 0.3, bot, R0 - 1.2, bot); c.lineTo(L0 + 1.2, bot); c.quadraticCurveTo(L0 + 0.3, bot, L0 + 0.2, bot - 0.9); c.lineTo(L0, top + 1); c.quadraticCurveTo(L0, top, L0 + 0.7, top); c.closePath(); };
  c.fillStyle = big ? L.body : L.acc; body(); c.fill();
  // 窓（大型は全面ガラス）
  const wt = top + (big ? 0.7 : 0.9), wb = big ? bot - 1.3 : top + ch * 0.55;
  const gg = c.createLinearGradient(0, wt, 0, wb); gg.addColorStop(0, nite ? '#ffe7a0' : '#7fa6c0'); gg.addColorStop(1, nite ? '#e0a850' : '#2c4256'); c.fillStyle = gg; c.fillRect(L0 + 0.55, wt, cw - 1.1, wb - wt);
  if (pax > 0) { c.fillStyle = nite ? 'rgba(60,40,20,.55)' : 'rgba(10,20,30,.55)'; const n = Math.round((big ? 5 : 3) * pax); for (let z = 0; z < n; z++) { const hx2 = L0 + 1.2 + (z + 0.5) * (cw - 2.4) / Math.max(1, n); c.beginPath(); c.arc(hx2, wb - 1.25, 0.5, 0, 7); c.fill(); c.fillRect(hx2 - 0.6, wb - 0.8, 1.2, 0.8); } }
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 0.35; c.beginPath(); c.moveTo(L0 + 1, wb - 0.3); c.lineTo(L0 + 2.6, wt + 0.2); c.stroke();
  c.fillStyle = big ? L.frame : RGBS(MIXC(RGB(L.acc), [0, 0, 0], 0.4)); const nm = big ? 3 : 2; for (let z = 1; z <= nm; z++) c.fillRect(L0 + 0.55 + z * (cw - 1.1) / (nm + 1) - 0.12, wt, 0.24, wb - wt);
  c.fillStyle = big ? L.acc : L.accD; c.fillRect(L0 + 0.15, bot - (big ? 1.2 : 1.6), cw - 0.3, big ? 0.9 : 1.2);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(cx - 0.08, big ? wb : wb, 0.16, bot - wb - 0.3);
  c.fillStyle = L.frame; c.beginPath(); c.roundRect ? c.roundRect(L0 + 0.8, top - 0.7, cw - 1.6, 0.9, 0.4) : c.rect(L0 + 0.8, top - 0.7, cw - 1.6, 0.9); c.fill();
  if (big) { c.fillStyle = '#c9d0d6'; c.fillRect(cx - 1.6, top - 1.5, 3.2, 0.8); ['#e63946', '#2b82c6', '#ffd23f', '#2a9d63'].forEach((cl, z) => { c.strokeStyle = cl; c.lineWidth = 0.32; c.beginPath(); c.moveTo(R0 + 0.15 + z * 0.35, top + 1.2); c.lineTo(R0 + 0.15 + z * 0.35, bot - 0.6); c.stroke(); }); }
  c.strokeStyle = 'rgba(15,25,35,.35)'; c.lineWidth = 0.18; body(); c.stroke();
  c.fillStyle = '#fff'; c.font = 'bold 1.1px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(k + 1), cx, bot - (big ? 0.75 : 1.0));
  if (snow) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.roundRect ? c.roundRect(L0 + 0.8, top - 1.1, cw - 1.6, 0.5, 0.25) : c.rect(L0 + 0.8, top - 1.1, cw - 1.6, 0.5); c.fill(); }
}
// ロープウェイ：支索の上を走る走行台車＋長い吊り金具＋大きな客室（展望窓・手すり・前照灯）
function drawTram(c, x, y, sway, L, pax, seed, nite, snow, k) {
  const cw = 17, ch = 10.5, cx = x + sway * 0.3, top = y + 5.2, bot = top + ch, L0 = cx - cw / 2, R0 = cx + cw / 2;
  c.fillStyle = '#30373e'; c.fillRect(x - 4.4, y - 0.9, 8.8, 1.4); c.fillStyle = '#8e979f'; [-3.4, -1.6, 1.6, 3.4].forEach(o => { c.beginPath(); c.arc(x + o, y - 0.95, 0.55, 0, 7); c.fill(); });
  c.strokeStyle = L.frame; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x - 2.6, y + 0.5); c.lineTo(cx - 3.8, top - 0.8); c.moveTo(x + 2.6, y + 0.5); c.lineTo(cx + 3.8, top - 0.8); c.moveTo(cx - 4.4, top - 0.8); c.lineTo(cx + 4.4, top - 0.8); c.stroke();
  c.strokeStyle = '#8a949c'; c.lineWidth = 0.25; c.beginPath(); c.moveTo(L0 + 0.8, top - 0.9); c.lineTo(R0 - 0.8, top - 0.9); for (let z = 0; z <= 8; z++) { const xx = L0 + 0.8 + z * (cw - 1.6) / 8; c.moveTo(xx, top - 0.9); c.lineTo(xx, top); } c.stroke();
  const body = () => { c.beginPath(); c.moveTo(L0 + 1, top); c.lineTo(R0 - 1, top); c.quadraticCurveTo(R0, top, R0, top + 1.2); c.lineTo(R0 - 0.6, bot - 1.4); c.quadraticCurveTo(R0 - 0.9, bot, R0 - 2.2, bot); c.lineTo(L0 + 2.2, bot); c.quadraticCurveTo(L0 + 0.9, bot, L0 + 0.6, bot - 1.4); c.lineTo(L0, top + 1.2); c.quadraticCurveTo(L0, top, L0 + 1, top); c.closePath(); };
  c.fillStyle = L.body; body(); c.fill();
  c.fillStyle = L.acc; c.fillRect(L0 + 0.1, top + 0.8, cw - 0.2, 1.1); c.fillStyle = L.accD; c.fillRect(L0 + 0.4, bot - 2.3, cw - 0.8, 1.2);
  const wt = top + 2.3, wb = top + 6.9, gg = c.createLinearGradient(0, wt, 0, wb); gg.addColorStop(0, nite ? '#ffe7a0' : '#8db2ca'); gg.addColorStop(1, nite ? '#e0a850' : '#2a3f52'); c.fillStyle = gg; c.fillRect(L0 + 0.9, wt, cw - 1.8, wb - wt);
  if (pax > 0) { c.fillStyle = nite ? 'rgba(60,40,20,.55)' : 'rgba(10,20,30,.55)'; const n = Math.round(12 * pax); for (let z = 0; z < n; z++) { const hx2 = L0 + 1.6 + ((z * 7 + seed) % 12 + 0.5) * (cw - 3.2) / 12; c.beginPath(); c.arc(hx2, wb - 1.4, 0.55, 0, 7); c.fill(); c.fillRect(hx2 - 0.65, wb - 0.9, 1.3, 0.9); } }
  c.fillStyle = L.frame; for (let z = 1; z < 6; z++) c.fillRect(L0 + 0.9 + z * (cw - 1.8) / 6 - 0.13, wt, 0.26, wb - wt);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(L0 + 1.6, wb - 0.4); c.lineTo(L0 + 4, wt + 0.3); c.stroke();
  c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(cx - 1.4, wb + 0.3, 2.8, bot - wb - 0.9); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(cx - 0.07, wb + 0.3, 0.14, bot - wb - 0.9);
  c.fillStyle = nite ? '#fff6c8' : '#e6eef3'; c.beginPath(); c.arc(L0 + 1.3, bot - 1.7, 0.42, 0, 7); c.arc(R0 - 1.3, bot - 1.7, 0.42, 0, 7); c.fill();
  c.strokeStyle = 'rgba(15,25,35,.35)'; c.lineWidth = 0.2; body(); c.stroke();
  c.fillStyle = '#fff'; c.font = 'bold 1.6px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(k + 1), R0 - 2.6, top + 1.35);
  if (snow) { c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.roundRect ? c.roundRect(L0 + 0.8, top - 0.5, cw - 1.6, 0.6, 0.3) : c.rect(L0 + 0.8, top - 0.5, cw - 1.6, 0.6); c.fill(); }
}
// Tバー（ばね箱から引き出す）とロープトウ（つかみ）
function drawTowCarrier(c, x, y, ty, L, dirI, snow) {
  if (ty === 'tbar') {
    const ext = dirI === 0 ? 4.4 : 1.6;
    c.fillStyle = '#2a3036'; c.fillRect(x - 0.45, y - 0.3, 0.9, 0.8); c.fillStyle = L.acc; c.beginPath(); c.roundRect ? c.roundRect(x - 0.7, y + 0.4, 1.4, 1.7, 0.5) : c.rect(x - 0.7, y + 0.4, 1.4, 1.7); c.fill();
    c.strokeStyle = '#5a646c'; c.lineWidth = 0.22; c.beginPath(); c.moveTo(x, y + 2.1); c.lineTo(x, y + ext); c.stroke();
    c.strokeStyle = '#2a3036'; c.lineWidth = 0.55; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 1.8, y + ext + 0.2); c.quadraticCurveTo(x, y + ext - 0.5, x + 1.8, y + ext + 0.2); c.moveTo(x, y + ext - 0.3); c.lineTo(x, y + ext + 0.2); c.stroke();
    c.strokeStyle = L.acc; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x - 1.6, y + ext + 0.15); c.lineTo(x - 0.7, y + ext - 0.15); c.moveTo(x + 0.7, y + ext - 0.15); c.lineTo(x + 1.6, y + ext + 0.15); c.stroke();
  } else {
    c.fillStyle = '#2a3036'; c.fillRect(x - 0.25, y - 0.2, 0.5, 0.5); c.strokeStyle = '#5a646c'; c.lineWidth = 0.18; c.beginPath(); c.moveTo(x, y + 0.3); c.lineTo(x, y + 1.6); c.stroke(); c.fillStyle = '#f2c230'; c.beginPath(); c.roundRect ? c.roundRect(x - 0.55, y + 1.5, 1.1, 0.55, 0.25) : c.rect(x - 0.55, y + 1.5, 1.1, 0.55); c.fill();
  }
}
function glow(c, x, y, r, a, sy) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,230,150,' + a + ')'); g.addColorStop(0.45, 'rgba(255,220,130,' + (a * 0.45) + ')'); g.addColorStop(1, 'rgba(255,210,120,0)'); c.save(); c.translate(x, y); c.scale(1, sy || 1); c.translate(-x, -y); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); }
function drawScene(dt, T) {
  if (!S) return; syncTerrain();
  // v78 動きの速さ（×5 を基準に ×1 は半分、×20 は 1.75 倍、×60 は 3 倍）。滑り・歩き・列・リフト・飾りの動きはみな同じ倍率で
  animK = ({ 300: 1, 60: 2, 30: 2.6, 15: 3.5, 10: 4.5, 5: 6 })[speed] || 2; const live = S && (S.phase === 'season' || S.phase === 'green') && (!playing || modalOpen()) ? 0 : 1, dtA = dt * animK * live; TA += dtA;   // v82 止めている間は動きも止める
  // 人とリフトの動き：3D は実寸に近いので、滑走が 1 本 30 秒前後・リフトが 1 分前後になる速さに落とす（2D も 1 本 5 秒ほどに落とす）。速さを上げると少し速く
  const dtM = g3on ? dt * 0.21 * (animK / 2) * live : dtA * 0.4;
  const c = zoomOn ? cx2 : cx, el = zoomOn ? cv2 : cv;
  // スマホのゲーム画面：上の指標と下の操作ボタンに山やベースが隠れないよう、その分だけ余白をとる
  const kd = el.width / Math.max(1, el.clientWidth), hudT = !zoomOn ? Math.min(HUD.t * kd, el.height * 0.4) : 0, hudB = !zoomOn ? Math.min(HUD.b * kd, el.height * 0.2) : 0;
  // 拡大表示：倍率は目標値へなめらかに近づけ、指やカーソルの下の場所が動かないように寄る。離したあとは少し滑る
  if (zoomOn && !drawMode) { if (zoomKT !== zoomK) zoomAt(el, Math.abs(zoomKT - zoomK) < 0.003 ? zoomKT : zoomK + (zoomKT - zoomK) * (1 - Math.exp(-dt * 16)), zAnc);
    if (!zHeld && (zVel[0] || zVel[1])) { zoomPan += zVel[0] * dt * 1000; zoomPanY += zVel[1] * dt * 1000; const f = Math.exp(-dt * 4.5); zVel[0] *= f; zVel[1] *= f; if (Math.hypot(zVel[0], zVel[1]) < 0.02) zVel = [0, 0]; } }
  else if (!zoomOn && !vHeld && vVel) { viewPan += vVel * dt * 1000; vVel *= Math.exp(-dt * 4.5); if (Math.abs(vVel) < 0.02) vVel = 0; }
  const sc = Math.max(el.width / W, (el.height - hudT - hudB) / H) * (zoomOn && !drawMode ? zoomK : 1);
  { const n = visC(); PAD = clamp((n - 5) * 22, 0, 330); }
  let ox = (el.width - W * sc) / 2; { const lo = el.width - (W + PAD) * sc, hi = PAD * sc; let pn = (zoomOn ? zoomPan : viewPan); const o2 = clamp(ox + pn, Math.min(lo, hi), Math.max(lo, hi)); pn = o2 - ox; if (zoomOn) zoomPan = pn; else viewPan = pn; ox = o2; }
  let oy = el.height - H * sc - hudB; if (zoomOn && !drawMode) { zoomPanY = clamp(zoomPanY, 0, Math.max(0, H * sc - el.height)); oy += zoomPanY; } else zoomPanY = 0;
  el._tf = { sc, ox, oy };
  c.setTransform(sc, 0, 0, sc, ox, oy);
  const hv = slowHour(), dark = false /* 情景の明るさは時刻だけで決める。画面が暗い表示でも、昼は昼のまま */, wi = hv != null && !cutMode && S.phase !== 'pre' ? wxInfo(hv) : { a: curWeather(), b: curWeather(), bl: 0 }, w = wi.a, summer = S.phase === 'green' || S.phase === 'gend';
  const hAct = visProf(hv, S.lv.lights > 0 && !summer);
  const dayOpen = (S.phase === 'season' || S.phase === 'green') && S.last && S.last.open && !S.last.ty, active = dayOpen && hAct > 0.02;
  const depth = S.depth, sA = summer ? 0 : clamp(depth / 90, 0, 1);
  const ratio = S.last && S.last.ratio ? S.last.ratio : 0, busy = active && !summer ? clamp(S.last.V / Math.max(1, S.last.lc || 1), 0, 1) : 0;
  const dayPh = hv != null ? hourPh(hv) : (T / 80) % 1, nightT = (hv != null || (S.lv.lights > 0 && !summer && !reduceMotion)) ? clamp((dayPh - 0.62) / 0.12, 0, 1) * clamp((1 - dayPh) / 0.06, 0, 1) : 0;
  const lit = dark || nightT > 0.25;
  const tod = reduceMotion && hv == null ? 0.3 : dayPh, sunK = clamp(tod / 0.62, 0, 1), sunX = 70 + sunK * 640, sunY = 78 - Math.sin(sunK * Math.PI) * 52;
  const gm = summer ? greenDate(S, Math.min(S.day, GREEN_LEN - 1)).getMonth() : 0, autumn = summer && gm >= 8 ? (gm === 8 ? 0.45 : 1) : 0;
  SCN.summer = summer; SCN.autumn = autumn; SCN.sA = sA; SCN.hv = hv; SCN.dayPh = dayPh; SCN.nightT = nightT; SCN.w = w; SCN.wi = wi; SCN.dayOpen = dayOpen; SCN.active = active; SCN.busy = busy; SCN.depth = depth;

  // 空
  const skA = SKY[w] || SKY.fine, skB = SKY[wi.b] || skA, sk = wi.bl > 0 ? [lerpHex(skA[0], skB[0], wi.bl), lerpHex(skA[1], skB[1], wi.bl)] : skA, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, sk[0]); g.addColorStop(1, sk[1]); c.fillStyle = g; c.fillRect(-PAD, -400, W + 2 * PAD, H + 600);
  if (w === 'clear' || w === 'fine') {
    const sg = c.createRadialGradient(sunX, sunY, 4, sunX, sunY, 70); sg.addColorStop(0, 'rgba(255,244,190,.95)'); sg.addColorStop(1, 'rgba(255,244,190,0)');
    c.fillStyle = sg; c.beginPath(); c.arc(sunX, sunY, 70, 0, 7); c.fill(); c.fillStyle = sunK < 0.12 || sunK > 0.88 ? '#ffd9a0' : '#fff6c8'; c.beginPath(); c.arc(sunX, sunY, 16, 0, 7); c.fill();
  }
  const cn = Math.round((CLOUD_N[w] == null ? 2 : CLOUD_N[w]) * (1 - wi.bl) + (CLOUD_N[wi.b] == null ? 2 : CLOUD_N[wi.b]) * wi.bl), wc = wi.bl > 0.5 ? wi.b : w, ccol = wc === 'rain' ? 'rgba(104,116,128,.88)' : wc === 'blizzard' ? 'rgba(150,160,170,.88)' : 'rgba(255,255,255,.86)';
  for (let i = 0; i < cn; i++) {
    const k = CLOUDS[i]; if (!reduceMotion) k.x = (k.x + k.sp * dt + 120) % 1040 - 120;
    drawCloud(c, k.x, k.y, k.s, wc);
  }
  backdrop(c, { seed: terrSeen | 0, summer, autumn, sA, sc: el._tf.sc });

  // 山頂テラス
  if (S.green && S.green.terrace || S.lifts.some(l => l.type === 'gondola10' || l.type === 'funitel' || l.type === 'ropeway')) {
    const tx = RIDGE[5][0] - 1, ty = ridgeY(tx) + 3; c.fillStyle = '#5a4636'; c.fillRect(tx - 7, ty - 5, 14, 6); c.fillStyle = '#d9d2c4'; c.fillRect(tx - 9, ty - 7, 18, 2.4); if (S.green && S.green.terrace) { c.fillStyle = '#e0540c'; c.fillRect(tx - 5, ty - 11, 1.6, 4); c.fillRect(tx + 2, ty - 11, 1.6, 4); }
  }

  // コース
  const nC = visC(), op = summer ? 0.55 : depth >= 20 ? 0.5 + 0.5 * clamp(depth / 60, 0, 1) : 0.22;
  // 圧雪の予定：閉場後〜翌朝に、コースを 1 本ずつ圧雪。日中は滑走で荒れていく
  const gN = S.lv.groomer > 0 && !summer ? Math.min(3, Math.ceil(S.lv.groomer / 2)) : 0, closeH = S.lv.lights > 0 && !summer ? 21.5 : 17.5, hhh = hv == null ? 12 : hv < 6 ? hv + 24 : hv;
  // Ver2 圧雪車は「今夜の段取り」で決めた時刻に出る（宵・夜更け・明け方）
  const GSH = SHIFT[(S.np && SHIFT[S.np.g]) ? S.np.g : 'fuke'], gA = Math.max(closeH, GSH.a), gB = Math.max(gA + 2, GSH.b), hN = hv == null ? 12 : hv < 8.2 ? hv + 24 : hv;
  const nightOn = gN > 0 && hv != null && !cutMode && hN >= gA && hN < gB, gP = Math.max(1, Math.ceil(nC / Math.max(1, gN))), gq = nightOn ? (hN - gA) / (gB - gA) : 0, jp = Math.min(gP - 1, Math.floor(gq * gP)), gTT = (gq * gP) % 1;
  const dayWear = hv == null ? 0.3 : cutMode ? clamp((hv - 8) / 9, 0, 1) : hN >= gB ? 0 : hN >= 24 ? 1 : hhh < 8 ? 0 : hhh < closeH ? clamp((hhh - 8) / (closeH - 8), 0, 1) : 1;
  const wearC = ci => gN === 0 ? 1 : nightOn ? (Math.floor(ci / gN) < jp ? 0 : Math.floor(ci / gN) === jp ? 1 - gTT : 1) : dayWear;
  c.lineJoin = 'round'; c.lineCap = 'round';
  const CPs = [], CLW = []; for (let i = 0; i < nC; i++) { CPs.push(pathOf(i)); CLW.push(cdevOf(S, i).f === 'fam' ? 13 : gradeOf(i) === 'k' ? 8 : 10); }
  const CDV = CPs.map((_, i) => cdevOf(S, i)), clOK = courseLayer(c, { paths: CPs, lws: CLW, op, summer, autumn, sA, sc: el._tf.sc, cd: CDV, dep: CDV.some(d => d.st < 1) ? depth : null });
  for (let i = 0; i < nC; i++) {
    const p = CPs[i], lw = CLW[i];
    c.beginPath(); p.forEach((q, j) => j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]));
    if (!clOK) { c.strokeStyle = 'rgba(40,70,90,.30)'; c.lineWidth = lw + 3; c.stroke(); c.strokeStyle = summer ? `rgba(160,205,120,${op.toFixed(2)})` : `rgba(255,255,255,${op.toFixed(2)})`; c.lineWidth = lw; c.stroke(); }
    if (S.lv.groomer > 0 && !summer && depth >= 20 && CDV[i].st >= 1 && CDV[i].f !== 'powder') { c.strokeStyle = `rgba(190,210,228,${(0.15 + 0.5 * (1 - wearC(i))).toFixed(2)})`; c.lineWidth = 0.7; [-2.6, 0, 2.6].forEach(o => { c.beginPath(); p.forEach((q, j) => j ? c.lineTo(q[0] + o, q[1]) : c.moveTo(q[0] + o, q[1])); c.stroke(); }); }
  }
  for (let i = 0; i < nC; i++) {
    const q = pathOf(i)[0], gc = gradeOf(i) === 'g' ? '#2a9d63' : gradeOf(i) === 'r' ? '#d33a3a' : '#14202a';
    c.fillStyle = '#6b7885'; c.fillRect(q[0] - 0.5, q[1] - 6, 1, 6); c.fillStyle = '#fff'; c.beginPath(); c.arc(q[0], q[1] - 6, 3.6, 0, 7); c.fill(); c.fillStyle = gc; c.beginPath(); c.arc(q[0], q[1] - 6, 2.4, 0, 7); c.fill();
  }

  // 工事中のコース・描画プレビュー
  const cwk = workOf(S, 'course', 'course');
  if (cwk && lvOf(S, 'course') < 5) { const p = pathOf(lvOf(S, 'course')); c.setLineDash([5, 4]); c.strokeStyle = '#ff8a1f'; c.lineWidth = 3; c.beginPath(); p.forEach((q, j) => j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); c.setLineDash([]); const m = p[Math.floor(p.length * 0.45)]; c.fillStyle = '#ff8a1f'; c.fillRect(m[0] - 7, m[1] - 8, 14, 7); c.fillStyle = '#fff'; c.fillRect(m[0] - 5, m[1] - 6.5, 3, 4); c.fillRect(m[0] + 1, m[1] - 6.5, 3, 4); }
  if (drawMode && drawKind !== 'course') {
    if (drawPts.length === 2) { const ev = drawEval, g = ev && ev.ok ? ev.geo : null, a = g ? [g.x0, g.y0] : drawPts[0], b = g ? [g.x1, g.y1] : drawPts[1], col = ev ? (ev.ok ? '#2b82c6' : '#e63946') : '#2b82c6'; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 5; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.strokeStyle = col; c.lineWidth = 1.6; c.setLineDash([4, 3]); c.stroke(); c.setLineDash([]); [a, b].forEach((q, k) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(q[0], q[1], 4.2, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(q[0], q[1], 2.8, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 3.6px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k ? '降' : '乗', q[0], q[1] + 0.2); }); }
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.setLineDash([4, 4]); c.lineWidth = 1; c.beginPath(); c.moveTo(-PAD, GROUND - 14); c.lineTo(W + PAD, GROUND - 14); c.stroke(); c.setLineDash([]);
  }
  if (drawMode && drawKind === 'course') {
    if (drawPts.length > 1) { const gc = drawEval ? (drawEval.ok ? (drawEval.g === 'g' ? '#2a9d63' : drawEval.g === 'r' ? '#d33a3a' : '#14202a') : '#e63946') : '#2b82c6'; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 9; c.beginPath(); (drawEval && drawEval.pts ? drawEval.pts : drawPts).forEach((q, j) => j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); c.strokeStyle = gc; c.lineWidth = 4; c.stroke(); const a0 = (drawEval && drawEval.pts ? drawEval.pts : drawPts)[0]; c.fillStyle = gc; c.beginPath(); c.arc(a0[0], a0[1], 4, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.setLineDash([4, 4]); c.lineWidth = 1; c.beginPath(); c.moveTo(-PAD, GROUND - 22); c.lineTo(W + PAD, GROUND - 22); c.stroke(); c.setLineDash([]);
  }
  // 荒れ具合（圧雪が足りないとコブ・シュプールが増える）／圧雪直後の縞
  if (!summer && depth >= 20) {
    const Qv = S.last && S.last.Q != null ? S.last.Q : 60, base = clamp((70 - Qv) / 70 * 0.5 + busy * 0.15 - S.lv.groomer * 0.03, 0, 1);
    for (let i = 0; i < Math.min(nC, 12); i++) {
      const rough = clamp(base + 0.55 * wearC(i), 0, 1); if (rough < 0.12) continue;
      const p = pathOf(i), n = Math.round(rough * 26);
      for (let k = 0; k < n; k++) { const f = ((k * 0.6180339 + i * 0.37) % 1) * 0.92 + 0.04, q = posOn(p, f), o = (((k * 7 + i * 3) % 9) - 4) * 0.9; c.fillStyle = 'rgba(120,146,168,.55)'; c.beginPath(); c.ellipse(q[0] + o, q[1], 1.5, 0.8, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(q[0] + o - 1, q[1] - 1, 1.6, 0.5); }
    }
  }
  // 圧雪車：コースを蛇行しながら降り、通った跡に縞（コーデュロイ）が残る
  const night = hv != null && (hv >= 21 || hv < 6), cold = !S.last || S.last.temp == null || S.last.temp <= 1;
  SCN.groom = [];
  if (S.lv.groomer > 0 && !summer && depth >= 20) {
    const n = gN, work = nightOn;
    for (let k = 0; k < n; k++) {
      if (!nightOn) continue; const ci = k + jp * n; if (ci >= nC) continue; const p = pathOf(ci), tt = clamp(gTT, 0.003, 0.997); SCN.groom.push([ci, tt, k]);
      const nrm = f => { const a0 = posOn(p, Math.max(0, f - 0.01)), a1 = posOn(p, Math.min(0.999, f + 0.01)), dx = a1[0] - a0[0], dy = a1[1] - a0[1], d = Math.hypot(dx, dy) || 1; return [-dy / d, dx / d, dx, dy]; };
      const zig = f => Math.sin(f * 46 + k * 2) * 3.4, at = f => { const q = posOn(p, f), m = nrm(f); return [q[0] + m[0] * zig(f), q[1] + m[1] * zig(f)]; };
      // 跡：圧雪済みの帯（縞つき）
      if (work) {
        c.lineCap = 'butt'; c.lineJoin = 'round';
        c.strokeStyle = 'rgba(246,251,255,.72)'; c.lineWidth = 7.5; c.beginPath(); for (let j = 0; j <= 14; j++) { const q = at(Math.max(0, tt - 0.26 + j * 0.0186)); j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke();
        c.strokeStyle = 'rgba(176,200,222,.75)'; c.lineWidth = 0.55; for (const o of [-2.6, -0.9, 0.9, 2.6]) { c.beginPath(); for (let j = 0; j <= 14; j++) { const f = Math.max(0, tt - 0.26 + j * 0.0186), q = at(f), m = nrm(f); const X = q[0] + m[0] * o, Y = q[1] + m[1] * o; j ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); }
        c.lineCap = 'round';
      }
      const q = at(tt), m = nrm(tt), fd = m[2] >= 0 ? 1 : -1, x = q[0], y = q[1], tr = work && !reduceMotion ? TA * 14 : 0;
      c.save(); c.translate(x, y); c.scale(fd, 1);
      c.fillStyle = 'rgba(30,50,70,.25)'; c.fillRect(-6, 0, 12, 1);
      c.fillStyle = '#2f3a43'; c.beginPath(); c.roundRect ? c.roundRect(-5.6, -3, 11.2, 3.4, 1.7) : c.rect(-5.6, -3, 11.2, 3.4); c.fill();
      c.strokeStyle = '#59666f'; c.lineWidth = 0.5; for (let z = 0; z < 8; z++) { const zx = -5 + ((z * 1.45 + tr) % 11); c.beginPath(); c.moveTo(zx, -2.9); c.lineTo(zx, 0.3); c.stroke(); }
      c.fillStyle = '#ff7a33'; c.fillRect(-4.6, -6.8, 8.6, 4); c.fillStyle = '#e65f1c'; c.fillRect(-4.6, -4, 8.6, 1);
      c.fillStyle = '#bfe3f4'; c.fillRect(0.2, -6.2, 3.3, 2.2); c.fillStyle = '#ff7a33'; c.fillRect(-2.6, -8.4, 4.6, 1.8);
      c.fillStyle = '#ffd23f'; c.fillRect(4.6, -4.4, 2.6, 4.4); c.fillStyle = '#f2b705'; c.fillRect(7.2, -3.8, 0.8, 3.8);
      c.fillStyle = '#39454f'; c.fillRect(-7.6, -2.8, 2.4, 2.4); c.strokeStyle = '#8895a0'; c.lineWidth = 0.4; for (let z = 0; z < 4; z++) { c.beginPath(); c.moveTo(-7.4 + z * 0.6, -2.6); c.lineTo(-7.4 + z * 0.6, -0.5); c.stroke(); }
      c.fillStyle = '#fff4c2'; c.fillRect(3.2, -7, 1.2, 1); if (!reduceMotion) { c.fillStyle = '#ffb300'; c.fillRect(-1, -9.2, 1.4, 0.8); }
      if (lit) { c.fillStyle = 'rgba(255,240,170,.24)'; c.beginPath(); c.moveTo(7, -4); c.lineTo(30, -13); c.lineTo(30, 4); c.closePath(); c.fill(); }
      c.restore();
      if (work && !reduceMotion) { c.fillStyle = 'rgba(255,255,255,.8)'; for (let z = 0; z < 6; z++) { const pp = (TA * 1.4 + z / 6 + k * 0.2) % 1; c.beginPath(); c.arc(x + fd * (8.4 + pp * 4), y - 2 - pp * 4 + Math.sin(z * 3) * 0.8, 0.6 + pp * 0.7, 0, 7); c.globalAlpha = 0.8 * (1 - pp); c.fill(); c.globalAlpha = 1; } }
    }
  }
  // 造雪機：夜間や寒い日にスノーガンが雪を吹き上げ、足元に雪の山ができる
  SCN.gunRun = false;
  if (S.lv.snowgun > 0 && !summer) {
    const n = Math.min(8, S.lv.snowgun * 2), run = (S.last && S.last.running) || (night && cold && dayOpen);
    SCN.gunRun = run;
    for (let i = 0; i < n; i++) {
      const gx = GUNS[i], gy = GROUND - 2, dir = i % 2 ? -1 : 1, pile = 1.6 + clamp(depth / 70, 0, 1) * 2.4 + (run ? 0.8 : 0);
      c.fillStyle = 'rgba(244,249,253,.96)'; c.beginPath(); c.ellipse(gx + dir * 11, gy + 0.6, 8 + pile * 2, pile * 1.5, 0, Math.PI, 0); c.fill();
      c.fillStyle = 'rgba(190,210,228,.55)'; c.beginPath(); c.ellipse(gx + dir * 13, gy + 0.6, 5 + pile, pile * 0.8, 0, Math.PI, 0); c.fill();
      const ang = -0.75 + (reduceMotion ? 0 : Math.sin(TA * 0.45 + i * 1.3) * 0.22);
      c.fillStyle = '#44525e'; c.fillRect(gx - 1, gy - 9, 2, 9); c.fillStyle = '#39454f'; c.fillRect(gx - 3, gy - 1, 6, 1.4);
      c.save(); c.translate(gx, gy - 10); c.scale(dir, 1); c.rotate(ang); c.fillStyle = '#6a7c8a'; c.fillRect(-1.5, -1.8, 7, 3.4); c.fillStyle = '#9fb0bd'; c.fillRect(5.5, -2.4, 1.6, 4.6); if (run) { c.fillStyle = '#5ec8ff'; c.fillRect(-1.5, -2.2, 1.2, 1); } c.restore();
      if (run && lit) { c.fillStyle = 'rgba(255,240,180,.8)'; c.beginPath(); c.arc(gx, gy - 11.5, 0.9, 0, 7); c.fill(); glow(c, gx, gy - 11.5, 8, 0.35); }
      if (run && !reduceMotion) {
        const th = 0.85 + ang * 0.0, v0 = 36, K = 26;
        for (let k = 0; k < K; k++) {
          const pp = (TA * 0.55 + k / K + i * 0.17) % 1, tau = pp * 1.5, sp = 0.84 + (k % 5) * 0.045, x = gx + dir * (3 + v0 * Math.cos(sp) * tau * 1.05), y = gy - 11 - v0 * Math.sin(sp) * tau + 25 * tau * tau;
          if (y > gy + 1) continue; c.fillStyle = `rgba(255,255,255,${(0.9 - pp * 0.55).toFixed(2)})`; c.beginPath(); c.arc(x, y, 0.55 + pp * 1.4, 0, 7); c.fill();
        }
        c.fillStyle = 'rgba(240,248,255,.1)'; for (let k = 0; k < 3; k++) { const pp = (TA * 0.25 + k / 3 + i * 0.3) % 1; c.beginPath(); c.arc(gx + dir * (16 + pp * 26), gy - 20 + pp * 10, 7 + pp * 9, 0, 7); c.fill(); }
      }
    }
  }

  // 索道
  const nL = Math.min(S.lifts.length, LSLOT.length);
  for (let i = 0; i < nL; i++) {
    const ls = S.lifts[i], l = liftSlot(i), run = (active || (!summer && dayOpen && RIDN[i] > 0)) && ls.on && ls.down <= 0, lspd = run ? 0.075 : 0, ty = ls.type;
    const lph = LPH[i] = (LPH[i] || 0) + dtM * lspd;
    const gond = ty === 'gondola' || ty === 'gondola10' || ty === 'funitel', rope = ty === 'ropeway', carpet = ty === 'carpet', tow = ty === 'rope' || ty === 'tbar';
    const cable = ls.down > 0 ? 'rgba(208,56,56,.95)' : 'rgba(28,38,48,.85)';
    const CH = rope ? 10 : gond ? 7.5 : carpet ? 0 : tow ? 6 : 5.8, SAG = rope ? 1.7 : 1.1, nT = Math.max(2, Math.round(l.len / 75)), nite = dark || nightT > 0.3, snowy = !summer && sA > 0.3, spin = run ? T * 2.4 : 0;
    const LP = (t, o) => { const f = t * nT; return [l.x0 + (l.x1 - l.x0) * t + l.nx * o, l.y0 + (l.y1 - l.y0) * t + l.ny * o - CH - Math.sin((f - Math.floor(f)) * Math.PI) * SAG]; };
    const wheel = (wx, wy, r, an) => { c.strokeStyle = '#c8d3dc'; c.lineWidth = 0.7; c.beginPath(); c.arc(wx, wy, r, 0, 7); c.stroke(); c.strokeStyle = '#7d8c99'; c.lineWidth = 0.5; c.beginPath(); for (let q = 0; q < 3; q++) { const aa = an + q * 1.047; c.moveTo(wx - Math.cos(aa) * r, wy - Math.sin(aa) * r); c.lineTo(wx + Math.cos(aa) * r, wy + Math.sin(aa) * r); } c.stroke(); };
    // 鉄塔（トラス＋滑車）
    if (!carpet) for (let k = 1; k < nT; k++) {
      const t = k / nT, x = l.x0 + (l.x1 - l.x0) * t, y = l.y0 + (l.y1 - l.y0) * t, top = y - CH - 2.2, hw = rope ? 2.6 : 1.7;
      if (gond || rope) {
        c.strokeStyle = '#3a4752'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - hw, y + 1); c.lineTo(x - 0.6, top); c.moveTo(x + hw, y + 1); c.lineTo(x + 0.6, top); c.stroke();
        c.lineWidth = 0.45; c.beginPath(); for (let z = 0; z < 3; z++) { const y1 = y + 1 - (y + 1 - top) * z / 3, y2 = y + 1 - (y + 1 - top) * (z + 1) / 3; c.moveTo(x - hw + (hw - 0.6) * z / 3, y1); c.lineTo(x + hw - (hw - 0.6) * (z + 1) / 3, y2); c.moveTo(x + hw - (hw - 0.6) * z / 3, y1); c.lineTo(x - hw + (hw - 0.6) * (z + 1) / 3, y2); } c.stroke();
      } else {
        // 鋼管柱（下が太く上が細い）＋陰影、点検はしご
        const pg = c.createLinearGradient(x - 0.9, 0, x + 0.9, 0); pg.addColorStop(0, '#5d6b77'); pg.addColorStop(0.4, '#9aa7b2'); pg.addColorStop(1, '#3b4751');
        c.fillStyle = pg; c.beginPath(); c.moveTo(x - 0.95, y + 1); c.lineTo(x - 0.6, top + 0.6); c.lineTo(x + 0.6, top + 0.6); c.lineTo(x + 0.95, y + 1); c.fill();
        c.strokeStyle = 'rgba(40,50,60,.55)'; c.lineWidth = 0.18; c.beginPath(); for (let yy = y - 1; yy > top + 2; yy -= 1.1) { c.moveTo(x + 0.7, yy); c.lineTo(x + 1.5, yy); } c.moveTo(x + 1.5, y - 1); c.lineTo(x + 1.5, top + 2); c.stroke();
        c.fillStyle = '#3b4751'; c.fillRect(x - 0.3, top - 0.2, 0.6, 1.2);
      }
      c.fillStyle = 'rgba(40,62,86,.22)'; c.beginPath(); c.ellipse(x + 1.5, y + 1.4, 3.2, 0.7, 0, 0, 7); c.fill();
      c.fillStyle = '#8b939a'; c.fillRect(x - hw * 0.8 - 0.6, y + 0.4, hw * 1.6 + 1.2, 1.1);
      c.fillStyle = '#2f3b45'; c.fillRect(x - 3.6, top - 0.6, 7.2, 1.2);
      if (!tow) [-2.4, 2.4].forEach(o => wheel(x + o, top + 0.1, 0.9, spin * (o > 0 ? 1 : -1) + k)); else wheel(x, top + 0.1, 0.9, spin + k);
      if (snowy) { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(x - 3.6, top - 1.3, 7.2, 0.9); }
    }
    // v68 運行状況の色：ケーブルの間に半透明の帯（緑=運行中、橙=混雑、赤=故障、灰=止まっている、黄の破線=工事中）。選んだリフトは白く縁取る
    if (!carpet && !(summer && !ls.cons && !(S.phase === 'green' && summerLift(ls)))) { const stk = ls.cons ? 'c' : liftState(ls, (V65.W || {})[ls.id] || 0)[0], col = LSTC[stk], sel = ITEM && ITEM.t === 'lift' && ITEM.id === ls.id;
      c.save(); if (sel) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = tow ? 3.4 : 6.6; c.beginPath(); for (let j = 0; j <= nT * 6; j++) { const q = LP(j / (nT * 6), 0); j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); }
      c.strokeStyle = col; c.globalAlpha = stk === 'stop' ? 0.28 : 0.42; c.lineWidth = tow ? 1.8 : 4.4; if (stk === 'c') c.setLineDash([2.2, 1.6]); c.beginPath(); for (let j = 0; j <= nT * 6; j++) { const q = LP(j / (nT * 6), 0); j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); c.restore(); }
    if (!carpet) { c.strokeStyle = cable; c.lineWidth = rope ? 1.1 : 0.8; (tow ? [0] : [-2.4, 2.4]).forEach(o => { c.beginPath(); for (let j = 0; j <= nT * 6; j++) { const q = LP(j / (nT * 6), o); j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); }); }
    // 駅舎（ホーム・屋根・回転する大車輪）
    [[l.x0, l.y0, 0], [l.x1, l.y1, 1]].forEach(([bx, by, top]) => {
      if (carpet) { if (!top) { c.fillStyle = 'rgba(120,170,205,.35)'; c.fillRect(bx - 5, by - 7, 10, 7); c.strokeStyle = '#8ab'; c.lineWidth = 0.6; c.strokeRect(bx - 5, by - 7, 10, 7); } else { c.fillStyle = '#2a3640'; c.fillRect(bx - 4, by - 4, 8, 4); } return; }
      const big = rope || gond, LVs = livery(ls), hw = rope ? 8 : big ? 6 : (ty === 'quad' || ty === 'six') ? 7.4 : 4.6, hh = rope ? 12 : big ? 9 : 8;
      c.fillStyle = '#2a3640'; c.fillRect(bx - hw, by - 1.2, hw * 2, 1.2);
      if (big) { c.fillStyle = '#35444f'; c.fillRect(bx - hw, by - hh, hw * 2, hh - 1.2); c.fillStyle = nite ? '#ffe9a0' : 'rgba(180,220,242,.85)'; c.fillRect(bx - hw + 1.2, by - hh + 2.2, hw * 2 - 2.4, 2.6); c.fillStyle = '#2a3640'; c.fillRect(bx - 0.6, by - hh + 2.2, 1.2, 2.6); }
      else {
        // 乗り場：コンクリートの台、鋼の脚、滑車の覆い、係員小屋
        const sgn = l.x1 >= l.x0 ? 1 : -1, wy = by - CH;
        c.fillStyle = '#9aa1a8'; c.fillRect(bx - hw - 2, by - 1.4, hw * 2 + 4, 1.4); c.fillStyle = '#c5cbd0'; c.fillRect(bx - hw - 2, by - 1.4, hw * 2 + 4, 0.35);
        c.strokeStyle = '#46525c'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(bx - hw * 0.7, by - 1.4); c.lineTo(bx - 0.8, wy + 1); c.moveTo(bx + hw * 0.7, by - 1.4); c.lineTo(bx + 0.8, wy + 1); c.stroke();
        c.lineWidth = 0.3; c.beginPath(); c.moveTo(bx - hw * 0.45, by - 2.6); c.lineTo(bx + hw * 0.45, by - 2.6); c.stroke();
        if (!top) { const hx2 = bx - sgn * (hw + 4.5), hy2 = by - 1.4; c.fillStyle = 'rgba(40,62,86,.2)'; c.fillRect(hx2 - 2.6, hy2, 6, 0.8);
          c.fillStyle = '#e6e2d8'; c.fillRect(hx2 - 2.4, hy2 - 4.6, 4.8, 4.6); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(hx2 + 1.2, hy2 - 4.6, 1.2, 4.6);
          c.fillStyle = '#3a342f'; c.fillRect(hx2 - 1.9, hy2 - 3.9, 3.6, 2.1); c.fillStyle = nite ? '#ffe39a' : 'rgba(175,215,238,.95)'; c.fillRect(hx2 - 1.6, hy2 - 3.6, 3.0, 1.5);
          c.fillStyle = '#5a6670'; c.fillRect(hx2 - 3, hy2 - 5.3, 6, 0.8); if (snowy) { c.fillStyle = '#fbfdff'; c.beginPath(); c.roundRect ? c.roundRect(hx2 - 3.2, hy2 - 6.1, 6.4, 1.1, 0.5) : c.rect(hx2 - 3.2, hy2 - 6.1, 6.4, 1.1); c.fill(); } }
      }
      if (big) { c.fillStyle = LVs.acc; c.beginPath(); c.moveTo(bx - hw - 1.6, by - hh + 0.6); c.lineTo(bx, by - hh - 2.2); c.lineTo(bx + hw + 1.6, by - hh + 0.6); c.closePath(); c.fill();
      if (snowy) { c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.moveTo(bx - hw - 1.6, by - hh + 0.6); c.lineTo(bx, by - hh - 2.2); c.lineTo(bx + hw + 1.6, by - hh + 0.6); c.lineTo(bx + hw + 0.4, by - hh - 0.2); c.lineTo(bx, by - hh - 3.2); c.lineTo(bx - hw - 0.4, by - hh - 0.2); c.fill(); } }
      if (!big || rope) { const wy = by - CH + (rope ? 0 : 0.2); wheel(bx, wy, rope ? 3.2 : 2.5, spin * (top ? -1 : 1));
        if (!big) { const hg = c.createLinearGradient(0, wy - 2.6, 0, wy + 0.6); hg.addColorStop(0, '#eef1f4'); hg.addColorStop(1, '#9aa4ad'); c.fillStyle = hg; c.beginPath(); c.moveTo(bx - hw - 1.4, wy + 0.4); c.lineTo(bx - hw - 0.6, wy - 2.2); c.quadraticCurveTo(bx, wy - 3.6, bx + hw + 0.6, wy - 2.2); c.lineTo(bx + hw + 1.4, wy + 0.4); c.closePath(); c.fill();
          c.fillStyle = LVs.acc; c.fillRect(bx - hw - 1.1, wy - 0.5, hw * 2 + 2.2, 0.55); if (snowy) { c.fillStyle = '#fbfdff'; c.beginPath(); c.moveTo(bx - hw - 0.7, wy - 2.1); c.quadraticCurveTo(bx, wy - 4.2, bx + hw + 0.7, wy - 2.1); c.quadraticCurveTo(bx, wy - 3.1, bx - hw - 0.7, wy - 2.1); c.fill(); } } }
      if (nite) glow(c, bx, by - 5, 12, 0.4);
    });
    // マジックカーペット：ベルトと乗客
    if (carpet) {
      const cp = (t, o) => [l.x0 + (l.x1 - l.x0) * t + l.nx * o, l.y0 + (l.y1 - l.y0) * t + l.ny * o - 1];
      c.strokeStyle = '#3b4650'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(...cp(0, 0)); c.lineTo(...cp(1, 0)); c.stroke();
      c.strokeStyle = '#f0f4f8'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(...cp(0, -2.1)); c.lineTo(...cp(1, -2.1)); c.moveTo(...cp(0, 2.1)); c.lineTo(...cp(1, 2.1)); c.stroke();
      c.strokeStyle = '#6a7a88'; c.lineWidth = 0.5; c.beginPath(); for (let d = (T * (run ? 7 : 0)) % 6; d < l.len; d += 6) { const t = d / l.len, p1 = cp(t, -1.3), p2 = cp(t, 1.3); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); } c.stroke();
      { // 屋根付きギャラリー（半透明のかまぼこ屋根）
        const a = cp(0, 0), b = cp(1, 0), ang = Math.atan2(b[1] - a[1], b[0] - a[0]); c.save(); c.translate(a[0], a[1]); c.rotate(ang);
        const g = c.createLinearGradient(0, -4.6, 0, 0); g.addColorStop(0, 'rgba(210,235,250,.55)'); g.addColorStop(1, 'rgba(160,200,230,.18)'); c.fillStyle = g; c.beginPath(); c.moveTo(-1, 0); c.lineTo(-1, -3.2); c.quadraticCurveTo(-1, -4.6, 1, -4.6); c.lineTo(l.len - 1, -4.6); c.quadraticCurveTo(l.len + 1, -4.6, l.len + 1, -3.2); c.lineTo(l.len + 1, 0); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 0.3; for (let d = 0; d <= l.len; d += 5) { c.beginPath(); c.moveTo(d, 0); c.lineTo(d, -4.4); c.stroke(); } c.beginPath(); c.moveTo(-1, -3.9); c.lineTo(l.len + 1, -3.9); c.stroke();
        if (snowy) { c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(0, -5.2, l.len, 0.8); } c.restore(); }
      if (run && summer) for (let k = 0; k < 5; k++) { const t = ((T * 7 / l.len) + k / 5) % 1, q = cp(t, 0); c.fillStyle = JACKETS[(k * 3 + i) % 8]; c.fillRect(q[0] - 0.9, q[1] - 3.4, 1.8, 2.2); c.fillStyle = '#ffe0c2'; c.beginPath(); c.arc(q[0], q[1] - 4.3, 0.9, 0, 7); c.fill(); }
    }
    if (ls.cons) { c.strokeStyle = '#ff8a1f'; c.lineWidth = 1.4; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(l.x0, l.y0 - 1.5); c.lineTo(l.x1, l.y1 - 1.5); c.stroke(); c.setLineDash([]); [[l.x0, l.y0], [l.x1, l.y1]].forEach(([bx, by]) => { c.fillStyle = '#ff8a1f'; c.fillRect(bx - 7, by - 9, 14, 3); c.fillStyle = '#fff'; for (let z = 0; z < 4; z++) c.fillRect(bx - 7 + z * 4, by - 9, 2, 3); c.fillStyle = '#6b7885'; c.fillRect(bx - 7, by - 6, 1, 6); c.fillRect(bx + 6, by - 6, 1, 6); }); continue; }
    if (ls.down > 0) { c.strokeStyle = '#d03838'; c.lineWidth = 1.6; const mx = (l.x0 + l.x1) / 2, my = (l.y0 + l.y1) / 2 - 8; c.beginPath(); c.moveTo(mx - 3, my - 3); c.lineTo(mx + 3, my + 3); c.moveTo(mx + 3, my - 3); c.lineTo(mx - 3, my + 3); c.stroke(); }
    const N = liftN(l, ty), SEAT = { pair: 2, triple: 3, quad: 4, six: 6 }[ty] || 2, fill = clamp(busy + 0.25, 0.25, 1), rd = summer ? 0.35 : 1, LV = livery(ls), occOn = run;
    // v80 冬も、絵の人（来場者の一部）が乗っていない上りのチェアには混み具合に応じて客を描く（絵の人は来場者の約 1/9 しかいないため）
    if (!summer && QN[i] && !ls.cons) drawQueueRopes(c, l, QN[i]);
    const occ = summer ? null : new Set(skiers.filter(z => z.st === 'ride' && z.li === i).map(z => z.k));
    for (let k = 0; k < N; k++) {
      const base = chairT(ty, lph, k, N);
      [[base, 2.4], [1 - base, -2.4]].forEach(([t, o], dirI) => {
        if (rope && dirI === 1) t = (1 - ((lph * 0.5 + k * 0.5) % 1));
        const q = LP(t, o), x = q[0], y = q[1], sway = run ? Math.sin(T * 1.4 + k * 1.9 + dirI) * 0.5 : 0;
        const pax = dirI === 0 ? (occOn ? clamp(fill * rd, 0.15, 1) : 0) : (occOn ? 0.12 : 0), seed = (k * 7 + i * 13 + dirI * 5);
        if (rope) drawTram(c, x, y, sway, LV, pax, seed, nite, snowy, k);
        else if (gond) drawCabin(c, x, y, sway, LV, ty === 'gondola10' || ty === 'funitel', pax, seed, nite, snowy, k);
        else if (tow) drawTowCarrier(c, x, y, ty, LV, dirI, snowy);
        else {
          const hx = x + sway * 0.6, w = SEAT * 1.9 + 0.8;
          drawChair(c, x, y, hx, SEAT, ty === 'quad' || ty === 'six', LV, snowy && dirI === 1, k);
          if (ty === 'six') { if (dirI === 1) drawBubble(c, hx, y, w, false, LV); else BUB.push([hx, y, w, LV]); }
          if (dirI === 0 && run && (summer || !occ.has(k))) for (let z = 0; z < SEAT; z++) { if (((k * 7 + z * 13 + i * 5) % 10) / 10 > fill * rd) continue; drawSeated(c, summer ? { col: JACKETS[(k + z * 3 + i) % 8], ph: (k * 0.37 + z * 0.61 + i * 0.13) % 1, z, bd: false, _sum: 1 } : { col: JACKETS[(k + z * 3 + i) % 8], ph: (k * 0.37 + z * 0.61 + i * 0.13) % 1, z, bd: (k * 3 + z + i) % 4 === 0 }, hx, y, l.x1 >= l.x0 ? 1 : -1, SEAT); }
        }
      });
    }

  }

  // 人（滑走・ハイカー）
  const target = active ? Math.round(clamp(Math.round(S.last.V / (summer ? 14 : 9)), 3, summer ? 70 : 170) * hAct) : 0;
  const LATE = [];
  if (!summer) {
    if (!skiers.length && target > 12) { for (let k = 0, n = Math.round(target * 0.7); k < n; k++) skiers.push(spawnSkier(true)); }
    { const dk = S.season + '|' + (S.last ? S.last.label : ''); if (V65.skDay !== dk) { V65.skDay = dk; skiers = skiers.filter(z => !z.leave); } }
    if (nightOn) skiers = skiers.filter(z => z.st !== 'glide' && z.st !== 'ride' && z.st !== 'q');   // 圧雪は、斜面に客がいなくなってから   // v83 前の日に帰り始めた人は、翌朝には残さない
    let live = skiers.filter(s => !s.leave).length;
    if (live < target && Math.random() < 6 * dtM) { skiers.push(spawnSkier(false)); live++; }
    if (live > target) { for (let k = skiers.length - 1, n = live - target; k >= 0 && n > 0; k--) { const z = skiers[k]; if (!z.leave && z.st !== 'q' && z.st !== 'ride') { z.leave = true; n--; } } }   // v83 列や乗車中の人は帰さない
    if (skiers.length > target + 60) skiers.length = target + 60;
    winterSkiers(c, dtM, TA, { nC, active, late: LATE });
    BUB.forEach(b => drawBubble(c, b[0], b[1], b[2], true, b[3])); BUB.length = 0;
  }
  if (summer) {
  while (skiers.length < target) skiers.push(newSkier());
  while (skiers.length > target) skiers.pop();
  skiers.forEach(s => {
    if (s.c >= nC) s.c = Math.floor(Math.random() * nC);
    if (s.fall > 0) s.fall -= dt; else if (!summer && !reduceMotion && s.t > 0.15 && s.t < 0.85 && Math.random() < 0.012 * dt * (1 + (s.bd ? 0.6 : 0) + (50 - (S.last ? S.last.Q : 50)) / 100)) s.fall = 1.6 + Math.random();
    if (!(s.fall > 0)) s.t += s.sp * (summer ? 0.35 : 1) * dt * (g3on ? 0.3 : 1); if (s.t >= 1) { s.t = 0; s.c = Math.floor(Math.random() * nC); s.sp = 0.06 + Math.random() * 0.07; }
    const q = posOn(pathOf(s.c), s.t), x = q[0] + Math.sin(s.t * 28 + s.ph) * 2.6, y = q[1], hs = s.kid ? 0.78 : 1;
    if (summer) { const wk = Math.sin(T * 6 + s.ph * 2) * 0.9; c.strokeStyle = '#3d4a56'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x - 0.4, y - 1.4); c.lineTo(x - 0.4 + wk, y); c.moveTo(x + 0.4, y - 1.4); c.lineTo(x + 0.4 - wk, y); c.stroke(); c.fillStyle = s.col; c.fillRect(x - 0.9, y - 3.4, 1.8, 2.2); if (s.kid) { c.fillStyle = '#c9544a'; c.fillRect(x - 1.5, y - 3.2, 0.8, 1.6); } c.strokeStyle = s.col; c.lineWidth = 0.5; c.beginPath(); c.moveTo(x, y - 3); c.lineTo(x - 1.5 - wk * 0.5, y - 1.8); c.moveTo(x, y - 3); c.lineTo(x + 1.5 + wk * 0.5, y - 1.8); c.stroke(); c.fillStyle = '#ffe0c2'; c.fillRect(x - 0.7, y - 4.7, 1.4, 1.4); if (s.bd) { c.fillStyle = '#c9a56a'; c.fillRect(x - 1.6, y - 5.1, 3.2, 0.7); } return; }
    if (s.fall > 0) {
      c.fillStyle = 'rgba(40,70,90,.22)'; c.fillRect(x - 3, y, 6, 0.9);
      c.save(); c.translate(x, y - 0.8); c.rotate(-1.35); c.fillStyle = s.col; c.fillRect(-1.1, -3.6, 2.2, 3); c.fillStyle = '#2b3946'; c.fillRect(-0.9, -0.6, 0.8, 1.6); c.fillRect(0.1, -0.6, 0.8, 1.6); c.fillStyle = '#ffe0c2'; c.beginPath(); c.arc(0, -4.6, 1.15, 0, 7); c.fill(); c.restore();
      c.strokeStyle = '#26323d'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x + 2, y - 3.5); c.lineTo(x + 5.5, y - 5); c.moveTo(x - 3, y + 0.2); c.lineTo(x - 5.5, y - 1); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 4; k++) { const a = s.fall * 5 + k * 1.6; c.beginPath(); c.arc(x - 2 + k * 1.6, y - 1.4 - Math.abs(Math.sin(a)) * 2.2 * Math.min(1, s.fall), 0.7, 0, 7); c.fill(); }
      return;
    }
    const lat = Math.cos(s.t * 28 + s.ph), sw = Math.sin(T * 7 + s.ph * 3), pc = s.col === '#ffffff' ? '#8aa' : '#26323d';
    c.fillStyle = 'rgba(40,70,90,.22)'; c.fillRect(x - 2, y, 4.5, 0.9);
    c.save(); c.translate(x, y); c.rotate(lat * 0.3);
    const cr = s.bd ? 0.5 + 0.25 * Math.abs(lat) : 0.2 * Math.abs(lat);
    c.strokeStyle = '#26323d'; c.lineWidth = 0.7; c.beginPath();
    if (s.bd) { c.moveTo(-2.7, 0.5); c.lineTo(2.7, -0.2); } else { c.moveTo(-2.8, 0.4); c.lineTo(2.9, 0.4); c.moveTo(-2.4, 1.1); c.lineTo(3.2, 1.1); } c.stroke();
    c.fillStyle = '#2b3946'; c.fillRect(-0.9, -(0.9 + cr) * hs, 0.8, (0.9 + cr) * hs); c.fillRect(0.1, -(0.9 + cr) * hs, 0.8, (0.9 + cr) * hs);
    c.fillStyle = s.col; c.fillRect(-1.1, -(3.6 - cr) * hs, 2.2, (2.7 - cr) * hs);
    c.strokeStyle = s.col; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-1, -(3.1 - cr) * hs); c.lineTo(-2.4, -(1.9 + sw * 0.5) * hs); c.moveTo(1, -(3.1 - cr) * hs); c.lineTo(2.4, -(1.9 - sw * 0.5) * hs); c.stroke();
    if (!s.bd) { c.strokeStyle = 'rgba(40,50,60,.8)'; c.lineWidth = 0.35; c.beginPath(); c.moveTo(-2.4, -(1.9 + sw * 0.5) * hs); c.lineTo(-4, 1); c.moveTo(2.4, -(1.9 - sw * 0.5) * hs); c.lineTo(1.2, 1); c.stroke(); }
    c.fillStyle = '#ffe0c2'; c.beginPath(); c.arc(0, -(4.7 - cr) * hs, 1.15, 0, 7); c.fill();
    c.fillStyle = pc; c.fillRect(-1.2, -(5.3 - cr) * hs, 2.4, 0.9);
    c.fillStyle = 'rgba(120,200,235,.85)'; c.fillRect(0.1, -(4.75 - cr) * hs, 1.1, 0.5);
    c.restore();
    if (!reduceMotion && SPRAY.length < 150 && Math.abs(lat) > 0.75 && Math.random() < 1.6 * dt) SPRAY.push({ x: x - lat * 1.5, y: y, vx: -lat * (10 + Math.random() * 8), vy: -(6 + Math.random() * 9), l: 0.55 });
  });
  }
  // スクール（先生と子どもの列）
  if (S.lv.school > 0 && active && !summer) {
    const n = Math.min(8, 2 + S.lv.school);
    for (let k = 0; k <= n; k++) { const q = posOn(pathOf(0), clamp(0.74 + (T * 0.012) % 0.2 - k * 0.012, 0, 0.99)); c.fillStyle = k === 0 ? '#d33a3a' : JACKETS[(k + 2) % 8]; c.fillRect(q[0] - 1, q[1] - 3 * (k ? 0.78 : 1), 2, 2.6); c.fillStyle = '#ffe0c2'; c.fillRect(q[0] - 0.7, q[1] - 4.3 * (k ? 0.78 : 1), 1.4, 1.4); }
  }
  // MTB（夏）
  if (summer && S.green && S.green.mtb && active) { for (let k = 0; k < 5; k++) { const q = posOn(pathOf(Math.min(2, nC - 1)), (T * 0.08 + k * 0.2) % 1); c.fillStyle = JACKETS[k + 1]; c.fillRect(q[0] - 1, q[1] - 4, 2, 2.6); c.strokeStyle = '#222'; c.lineWidth = 0.7; c.beginPath(); c.arc(q[0] - 2, q[1], 1.2, 0, 7); c.arc(q[0] + 2, q[1], 1.2, 0, 7); c.stroke(); } }

  // 夏の彩り：花畑・パラグライダー・ハイカー
  if (summer) {
    for (let k = 0; k < 90; k++) { const fx = FLOWERS[k][0], fyy = FLOWERS[k][1]; c.fillStyle = autumn > 0.6 ? ['#e0a030', '#c8552b', '#e8c860'][k % 3] : ['#ffffff', '#ffd23f', '#ff7aa8', '#c44dff'][k % 4]; c.fillRect(fx, fyy, 1.5, 1.5); }
    if (active && curWeather() !== 'rain' && !reduceMotion) for (let k = 0; k < 2; k++) { const pt = (T * 0.018 + k * 0.5) % 1, px = 430 - pt * 300 + k * 120 + Math.sin(pt * 9) * 10, py = 56 + pt * 150 + k * 10; c.fillStyle = k ? '#e63946' : '#ffd23f'; c.beginPath(); c.ellipse(px, py, 8, 2.8, -0.2, 0, 7); c.fill(); c.strokeStyle = 'rgba(40,50,60,.6)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(px - 6, py + 1); c.lineTo(px, py + 8); c.lineTo(px + 6, py + 1); c.stroke(); c.fillStyle = '#26323d'; c.fillRect(px - 0.8, py + 8, 1.6, 2.2); }
    if (active && S.green && (S.green.terrace || S.green.view)) for (let k = 0; k < 5; k++) { const q = posOn(pathOf(Math.min(1, nC - 1)), clamp(0.05 + k * 0.05 + (T * 0.002) % 0.02, 0, 0.5)); c.fillStyle = JACKETS[(k + 3) % 8]; c.fillRect(q[0] - 0.9, q[1] - 3.2, 1.8, 3.2); c.fillStyle = '#ffe0c2'; c.fillRect(q[0] - 0.7, q[1] - 4.6, 1.4, 1.4); c.fillStyle = '#c9a56a'; c.fillRect(q[0] - 1.6, q[1] - 5.3, 3.2, 0.8); }
    if (S.green && S.green.terrace) { const tx = RIDGE[5][0] - 1, ty = ridgeY(tx) + 3; ['#e63946', '#2b82c6', '#ffd23f'].forEach((cl, k) => { c.fillStyle = '#d9d2c4'; c.fillRect(tx - 14 + k * 11, ty - 1, 0.8, 5); c.fillStyle = cl; c.beginPath(); c.moveTo(tx - 17 + k * 11, ty - 1); c.lineTo(tx - 13.6 + k * 11, ty - 4); c.lineTo(tx - 10 + k * 11, ty - 1); c.fill(); }); }
  }
  // ベースエリア
  const slotsAll = Math.round(14 + FAC.parking.val[S.lv.parking] / 3600 * 30);
  const PLH = 9 + Math.ceil(Math.min(slotsAll, MAXCAR) / 14) * 11;
  const gg = c.createLinearGradient(0, GROUND, 0, H); if (summer) { gg.addColorStop(0, '#7fb35a'); gg.addColorStop(1, '#4f8a42'); } else { gg.addColorStop(0, '#f3f8fc'); gg.addColorStop(1, '#c8dae7'); } c.fillStyle = gg; c.fillRect(-PAD, GROUND, W + 2 * PAD, H - GROUND + 200);
  c.fillStyle = 'rgba(52,86,108,.25)'; c.fillRect(-PAD, GROUND, W + 2 * PAD, 1);
  if (summer) {
    c.fillStyle = 'rgba(40,90,40,.10)'; for (let k = 0; k < 10; k++) { const sx = 270 + k * 52; if (k % 2) c.fillRect(sx, GROUND + 1, 26, H - GROUND); }
    for (let k = 0; k < 26; k++) { const dx = -PAD + ((k * 193 + 57) % (W + 2 * PAD)), dy = GROUND + 8 + (k * 37) % (H - GROUND - 12); c.fillStyle = k % 3 ? 'rgba(30,80,30,.14)' : 'rgba(200,230,140,.16)'; c.beginPath(); c.ellipse(dx, dy, 14 + (k * 29) % 30, 2 + (k % 3), 0, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(30,60,30,.18)'; const sg2 = c.createLinearGradient(0, GROUND, 0, GROUND + 10); sg2.addColorStop(0, 'rgba(30,60,30,.25)'); sg2.addColorStop(1, 'rgba(30,60,30,0)'); c.fillStyle = sg2; c.fillRect(-PAD, GROUND, W + 2 * PAD, 10);
    c.fillStyle = '#b7b2a4'; c.fillRect(22, GROUND + 12.5, 236, 1.6); c.fillRect(22, GROUND + 14 + PLH, 236, 1.6); c.fillRect(256.5, GROUND + 12.5, 1.6, PLH + 3);
  }
  if (!summer) {
    // 山すその影と照り返し
    const sg = c.createLinearGradient(0, GROUND, 0, GROUND + 16); sg.addColorStop(0, 'rgba(96,130,160,.30)'); sg.addColorStop(1, 'rgba(96,130,160,0)'); c.fillStyle = sg; c.fillRect(-PAD, GROUND, W + 2 * PAD, 16);
    // 雪のうねり（吹きだまり）：上が明るく下に影
    for (let k = 0; k < 22; k++) { const dx = -PAD + ((k * 193 + 57) % (W + 2 * PAD)), dy = GROUND + 10 + (k * 37) % (H - GROUND - 16), rw = 30 + (k * 29) % 60, rh = 2.4 + (k % 3) * 0.9;
      c.fillStyle = 'rgba(130,165,195,.22)'; c.beginPath(); c.ellipse(dx + 3, dy + rh * 0.6, rw, rh, 0, 0, Math.PI); c.fill();
      c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(dx, dy - rh * 0.3, rw * 0.8, rh * 0.7, 0, Math.PI, 7); c.fill(); }
    // 圧雪車のコーデュロイ（ゲレンデ下部の整地帯）
    c.strokeStyle = 'rgba(150,180,205,.32)'; c.lineWidth = 0.35;
    for (let k = 0; k < 9; k++) { const yy = GROUND + 3 + k * 1.2; c.beginPath(); c.moveTo(270, yy); c.lineTo(700, yy); c.stroke(); }
    // スキーの跡（ゆるい S 字）
    c.strokeStyle = 'rgba(140,170,198,.35)'; c.lineWidth = 0.4;
    for (let k = 0; k < 7; k++) { const x0 = 300 + k * 52, y0 = GROUND + 2; c.beginPath(); c.moveTo(x0, y0); for (let j = 1; j <= 8; j++) c.lineTo(x0 + Math.sin(j * 1.3 + k) * 6 - j * 2, y0 + j * 3.6); c.stroke(); }
    // 駐車場からロッジへ踏み固められた道
    c.fillStyle = 'rgba(170,192,212,.35)'; c.beginPath(); c.moveTo(256, GROUND + 26); c.quadraticCurveTo(300, GROUND + 20, 340, GROUND + 22); c.lineTo(340, GROUND + 28); c.quadraticCurveTo(300, GROUND + 27, 256, GROUND + 33); c.fill();
    // 細かい雪のきらめき
    c.fillStyle = 'rgba(255,255,255,.9)'; for (let k = 0; k < 60; k++) { const px = -PAD + ((k * 211 + 13) % (W + 2 * PAD)), py = GROUND + 4 + (k * 71) % (H - GROUND - 6); c.fillRect(px, py, 0.6, 0.6); }
  }
  // 駐車場（除雪したアスファルト、まわりに雪の壁）
  { const lx = 24, ly = GROUND + 14, lw = 232, lh = PLH, ag = c.createLinearGradient(0, ly, 0, ly + lh);
    if (summer) { ag.addColorStop(0, '#656b72'); ag.addColorStop(1, '#565c63'); } else { ag.addColorStop(0, 'rgba(118,130,144,.62)'); ag.addColorStop(1, 'rgba(100,114,130,.52)'); }
    c.fillStyle = ag; c.beginPath(); c.roundRect ? c.roundRect(lx, ly, lw, lh, 4) : c.rect(lx, ly, lw, lh); c.fill();
    if (!summer) { c.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 26; k++) { const px = lx + 4 + (k * 37) % (lw - 8), py = ly + 3 + (k * 53) % (lh - 6); c.fillRect(px, py, 5 + k % 4, 0.7); }
      c.strokeStyle = 'rgba(235,242,248,.35)'; c.lineWidth = 1.1; for (let k = 0; k < 5; k++) { const yy = ly + 9 + (k % 3) * 11; c.beginPath(); c.moveTo(lx + lw, yy + 2); c.bezierCurveTo(lx + lw * 0.7, yy - 1, lx + lw * 0.45, yy + 3, lx + 20 + k * 30, yy + 1); c.stroke(); }
      c.fillStyle = 'rgba(248,251,253,.55)'; for (let k = 0; k < 7; k++) { const px = lx + 12 + (k * 47) % (lw - 24), py = ly + 6 + (k * 19) % Math.max(4, lh - 10); c.beginPath(); c.ellipse(px, py, 7 + (k % 3) * 3, 1.6 + (k % 2), (k % 3 - 1) * 0.1, 0, 7); c.fill(); }
      for (let k = 0; k < 12; k++) { const bx = lx + 10 + k * 20; c.fillStyle = 'rgba(90,120,150,.22)'; c.beginPath(); c.ellipse(bx + 2, ly + lh + 1.6, 12, 3, 0, 0, 7); c.fill(); c.fillStyle = '#f7fafd'; c.beginPath(); c.ellipse(bx, ly + lh + 1, 11, 2.8, 0, 0, 7); c.fill(); }
      for (let k = 0; k < 12; k++) { const bx = lx + 10 + k * 20; c.fillStyle = 'rgba(90,120,150,.28)'; c.beginPath(); c.ellipse(bx + 2, ly - 0.2, 12, 3.4, 0, 0, 7); c.fill(); c.fillStyle = '#fbfdff'; c.beginPath(); c.ellipse(bx, ly - 1.4, 11, 3.2, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(bx - 3, ly - 2.4, 5, 1.6, 0, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(90,120,150,.22)'; c.fillRect(lx + lw, ly + 1, 3.2, lh - 1); c.fillStyle = '#f5f9fc'; c.beginPath(); c.moveTo(lx + lw, ly - 1); c.quadraticCurveTo(lx + lw + 5, ly + lh * 0.5, lx + lw, ly + lh + 1); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.34)'; for (let k = 0; k <= 14; k++) c.fillRect(lx + 4 + k * 16.2 - 0.3, ly + 3, 0.6, 19); }
  const cars = dayOpen ? Math.round(clamp(S.last.V / FAC.parking.val[S.lv.parking], 0, 1) * slotsAll * carProf(hv, S.lv.lights > 0 && !summer)) : (S.phase === 'pre' ? 0 : Math.round(slotsAll * 0.1)); SCN.cars = cars;
  for (let i = 0; i < slotsAll && i < MAXCAR; i++) {
    const col = i % 14, row = Math.floor(i / 14), x = 28 + col * 16.2, y = GROUND + 17 + row * 11;
    if (i < cars) {
      const bc = JACKETS[(i * 3) % 8], rc = RGB(bc);
      c.fillStyle = 'rgba(20,30,40,.28)'; c.fillRect(x + 0.6, y + 5.1, 10.4, 1.2);
      c.fillStyle = bc; c.beginPath(); c.roundRect ? c.roundRect(x, y + 1.6, 11.6, 3.8, 1) : c.rect(x, y + 1.6, 11.6, 3.8); c.fill();
      c.fillStyle = RGBS(MIXC(rc, [0, 0, 0], 0.22)); c.fillRect(x, y + 4.2, 11.6, 1.2);
      c.fillStyle = RGBS(MIXC(rc, [255, 255, 255], 0.12)); c.beginPath(); c.moveTo(x + 2.2, y + 1.7); c.lineTo(x + 3.6, y - 0.1); c.lineTo(x + 8.2, y - 0.1); c.lineTo(x + 9.6, y + 1.7); c.fill();
      c.fillStyle = 'rgba(190,225,245,.9)'; c.beginPath(); c.moveTo(x + 3.0, y + 1.5); c.lineTo(x + 4.0, y + 0.3); c.lineTo(x + 7.9, y + 0.3); c.lineTo(x + 8.9, y + 1.5); c.fill();
      if (!summer && sA > 0.3) { c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.roundRect ? c.roundRect(x + 3.4, y - 0.7, 5, 1.1, 0.5) : c.rect(x + 3.4, y - 0.7, 5, 1.1); c.fill(); c.fillRect(x + 0.4, y + 1.3, 2.2, 0.5); }
      c.fillStyle = '#1c232b'; c.beginPath(); c.arc(x + 2.6, y + 5.3, 1, 0, 7); c.arc(x + 9, y + 5.3, 1, 0, 7); c.fill();
      if (lit) { c.fillStyle = 'rgba(255,238,170,.9)'; c.fillRect(x + 11, y + 2.2, 0.8, 0.9); }
    }
  }
  // 建物
  const fy = BASEY + 32;
  // v96 冬の催し：ベースのツリーとイルミネーション（光の粒は夜の暗さのあとで輝かせる）
  const deco = !summer && S ? decoKind(S, -1) : '', TREE = [262, fy], treeLights = [];
  if (deco) { const [tx, ty] = TREE; c.fillStyle = '#5a3e2c'; c.fillRect(tx - 0.8, ty - 3, 1.6, 3);
    [[11, 7, 0], [9, 6.5, 5], [6.5, 6, 9.5]].forEach(([w2, h2, o]) => { c.fillStyle = '#1f5a3a'; c.beginPath(); c.moveTo(tx - w2 / 2, ty - 3 - o); c.lineTo(tx, ty - 3 - o - h2); c.lineTo(tx + w2 / 2, ty - 3 - o); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(tx - w2 / 2 + 0.6, ty - 3.4 - o, w2 - 1.2, 0.5); });
    c.fillStyle = '#ffd23f'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.9 : 2; c.lineTo(tx + Math.cos(a) * r, ty - 21.5 + Math.sin(a) * r); } c.closePath(); c.fill();
    const LC = ['#ff5a5a', '#ffd23f', '#6fd3ff', '#9bff8a'];
    for (let k = 0; k < 14; k++) { const yy = ty - 4 - (k % 7) * 2.3, half = 5.2 - (k % 7) * 0.65, xx = tx + (k < 7 ? -1 : 1) * half * (0.35 + ((k * 37) % 10) / 16), on = ((Math.floor(T * 2.2) + k) % 3) !== 0; treeLights.push([xx, yy, LC[k % 4], on]); if (on) { c.fillStyle = LC[k % 4]; c.fillRect(xx - 0.5, yy - 0.5, 1, 1); } }
    // 建物の軒先の電飾
    for (let k = 0; k < 22; k++) { const xx = 276 + k * 3.4, yy = fy - 15 + Math.sin(k * 0.9) * 0.8, on = ((Math.floor(T * 1.6) + k) % 2) === 0; treeLights.push([xx, yy, LC[k % 4], on]); if (on) { c.fillStyle = LC[k % 4]; c.fillRect(xx - 0.4, yy - 0.4, 0.8, 0.8); } } }
  // 建物より奥にいる人を先に描く（屋根の上に立って見えないように）
  LATE.sort((a, b) => (a.y || 0) - (b.y || 0)); { const back = LATE.filter(f => (f.y == null ? 999 : f.y) < fy - 1); back.forEach(f => f()); for (let i = LATE.length - 1; i >= 0; i--) if ((LATE[i].y == null ? 999 : LATE[i].y) < fy - 1) LATE.splice(i, 1); }
  const bld = (x, w2, h2, body, roof, win, floors) => {
    const l = x - w2 / 2, r = x + w2 / 2, top = fy - h2, pk = Math.max(5, w2 * 0.28), ry = top - pk, bc = RGB(body), snowy = !summer && sA > 0.3;
    c.fillStyle = 'rgba(40,62,86,.20)'; c.beginPath(); c.moveTo(l + 1, fy); c.lineTo(r + 1, fy); c.lineTo(r + 6 + h2 * 0.4, fy + 2.4); c.lineTo(l + 7, fy + 2.4); c.fill();
    const wg = c.createLinearGradient(0, top, 0, fy); wg.addColorStop(0, RGBS(MIXC(bc, [255, 255, 255], 0.10))); wg.addColorStop(1, RGBS(MIXC(bc, [0, 0, 0], 0.20)));
    c.fillStyle = wg; c.fillRect(l, top, w2, h2);
    c.strokeStyle = 'rgba(0,0,0,.10)'; c.lineWidth = 0.35; for (let yy = top + 2.2; yy < fy - 1; yy += 2.2) { c.beginPath(); c.moveTo(l, yy); c.lineTo(r, yy); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(r - w2 * 0.2, top, w2 * 0.2, h2);
    c.fillStyle = '#6b7078'; c.fillRect(l - 0.4, fy - 1.5, w2 + 0.8, 1.5);
    const rc2 = RGB(roof); c.fillStyle = roof; c.beginPath(); c.moveTo(l - 3, top + 0.6); c.lineTo(x, ry); c.lineTo(r + 3, top + 0.6); c.closePath(); c.fill();
    c.fillStyle = RGBS(MIXC(rc2, [0, 0, 0], 0.28)); c.beginPath(); c.moveTo(x, ry); c.lineTo(r + 3, top + 0.6); c.lineTo(r + 3, top + 1.8); c.lineTo(x, ry + 1.4); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.20)'; c.fillRect(l, top + 0.6, w2, 1.3);
    if (snowy) {
      c.fillStyle = '#fbfdff'; c.beginPath(); c.moveTo(x, ry - 0.9); c.lineTo(r + 3.2, top - 0.1);
      for (let k = 0; k <= 6; k++) { const px = r + 3.2 - k * (w2 + 6.4) / 6; c.quadraticCurveTo(px + 0.5, top + 1.9 + (k % 2) * 0.8, px - (w2 + 6.4) / 12, top + 0.6 + (k % 2)); }
      c.lineTo(x, ry - 0.9); c.fill();
      c.fillStyle = 'rgba(120,150,180,.35)'; c.beginPath(); c.moveTo(x, ry - 0.9); c.lineTo(r + 3.2, top - 0.1); c.lineTo(r + 3.2, top + 0.7); c.lineTo(x, ry + 0.3); c.fill();
      c.fillStyle = 'rgba(235,246,255,.9)'; for (let k = 0; k < Math.floor(w2 / 4.5); k++) { const ix = l - 2 + k * 4.5 + (k % 2) * 1.3; c.beginPath(); c.moveTo(ix, top + 1.9); c.lineTo(ix + 0.55, top + 1.9); c.lineTo(ix + 0.27, top + 2.9 + (k * 7 % 3) * 0.9); c.fill(); }
      c.fillStyle = 'rgba(90,120,150,.20)'; c.beginPath(); c.ellipse(x + 2, fy + 0.2, w2 * 0.62, 2.4, 0, 0, 7); c.fill(); c.fillStyle = '#f7fbff'; c.beginPath(); c.ellipse(x, fy - 0.2, w2 * 0.58, 2.1, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(l + 2, fy - 0.8, 4.5, 2.4, 0, 0, 7); c.ellipse(r - 3, fy - 0.9, 5, 2.2, 0, 0, 7); c.fill();
    }
    if (win) {
      const n = Math.max(1, Math.floor(w2 / 9)), fl = floors || 1;
      for (let f = 0; f < fl; f++) for (let i = 0; i < n; i++) {
        const wx = l + 3 + i * (w2 - 6) / n, wy = top + 3 + f * (h2 - 8) / fl;
        c.fillStyle = '#3a342f'; c.fillRect(wx - 0.5, wy - 0.5, 4.2, 4.6);
        const wgd = c.createLinearGradient(0, wy, 0, wy + 3.6); if (lit) { wgd.addColorStop(0, '#ffe9a6'); wgd.addColorStop(1, '#ffc65c'); } else { wgd.addColorStop(0, '#dcecf5'); wgd.addColorStop(1, '#9fbacb'); }
        c.fillStyle = wgd; c.fillRect(wx, wy, 3.2, 3.6); c.fillStyle = 'rgba(58,52,47,.85)'; c.fillRect(wx + 1.5, wy, 0.35, 3.6); c.fillRect(wx, wy + 1.7, 3.2, 0.35);
        if (snowy) { c.fillStyle = '#fff'; c.fillRect(wx - 0.6, wy + 3.9, 4.4, 0.8); }
      }
      if (w2 > 22) { c.fillStyle = '#4a3226'; c.fillRect(l + w2 * 0.5 - 2, fy - 7.2, 4, 5.7); if (lit) { c.fillStyle = 'rgba(255,230,150,.8)'; c.fillRect(l + w2 * 0.5 - 1.2, fy - 6.4, 2.4, 2.4); } }
    }
  };
  const smoke = (x, y) => { if (reduceMotion || summer) return; c.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 4; k++) { const p = (T * 0.25 + k / 4) % 1; c.beginPath(); c.arc(x + Math.sin(p * 6 + k) * 2 + p * 5, y - p * 16, 1.4 + p * 2.4, 0, 7); c.fill(); } };
  const lvL = S.lv.lodge;
  if (lvL > 0) { const fl = 1 + Math.ceil(lvL / 2), hh = 10 + fl * 9; bld(400, 34 + lvL * 8, hh, '#a06c45', '#43342b', true, fl); c.fillStyle = '#5a4030'; c.fillRect(400 + (34 + lvL * 8) / 2 - 8, fy - hh - 12, 3, 8); smoke(400 + (34 + lvL * 8) / 2 - 6.5, fy - hh - 12); }
  if (S.lv.restaurant > 0) { bld(310, 32 + S.lv.restaurant * 4, 17 + S.lv.restaurant * 1.6, '#c0553f', '#4a2a24', true, 2); c.fillStyle = '#ffd23f'; c.fillRect(310 - 2, fy - 6, 4, 5); c.fillStyle = lit ? '#fff0a8' : '#fff'; { const sy = fy - 17 - S.lv.restaurant * 1.6 - Math.max(5, (32 + S.lv.restaurant * 4) * 0.28) - 7; c.fillRect(310 - 6, sy, 12, 5); c.fillStyle = '#6b7078'; c.fillRect(310 - 0.4, sy + 5, 0.8, 3); c.fillStyle = '#b0332a'; c.fillRect(310 - 4.6, sy + 1, 9, 3); } }
  if (S.lv.rental > 0) { const rw = 24 + S.lv.rental * 3.5; bld(500, rw, 15 + S.lv.rental * 1.2, '#3b7ea8', '#223b4c', true); for (let k = 0; k < 4 + S.lv.rental; k++) { c.fillStyle = JACKETS[(k * 5) % 8]; c.fillRect(500 + rw / 2 + 4 + k * 2.6, fy - 9, 1.2, 9); } }
  const lvS = lvOf(S, 'shop'); if (lvS > 0) { const sw = 20 + lvS * 3.5; bld(580, sw, 14 + lvS, '#7a8f5a', '#3b4a2c', true); c.fillStyle = '#e0540c'; for (let k = 0; k < Math.floor(sw / 4); k++) if (k % 2 === 0) c.fillRect(580 - sw / 2 + k * 4, fy - 6, 4, 3); }
  const lvO = lvOf(S, 'onsen'); if (lvO > 0) { const ow = 30 + lvO * 4; bld(660, ow, 14 + lvO * 1.4, '#d7c9ad', '#6b4b36', true); c.fillStyle = '#1e3a5f'; c.fillRect(660 - 3, fy - 8, 6, 8); c.fillStyle = 'rgba(255,255,255,.55)'; if (!reduceMotion) for (let k = 0; k < 5; k++) { const p = (T * 0.3 + k / 5) % 1; c.beginPath(); c.arc(660 + 8 + Math.sin(p * 7 + k) * 3, fy - 14 - lvO * 1.4 - 6 - p * 20, 2 + p * 3, 0, 7); c.fill(); } }
  if (S.lv.groomer > 0) { const gx = 758; bld(gx, 28, 13, '#8d969e', '#3d4a56', false); c.fillStyle = '#2a3138'; c.fillRect(gx - 10, fy - 10, 20, 10); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 0.3; for (let yy = fy - 9; yy < fy; yy += 1.2) { c.beginPath(); c.moveTo(gx - 10, yy); c.lineTo(gx + 10, yy); c.stroke(); } if (!active || summer) { c.fillStyle = '#e8591a'; c.fillRect(gx - 7, fy - 6, 13, 4.6); c.fillStyle = '#1b2026'; c.fillRect(gx - 8, fy - 1.6, 15, 1.4); c.fillStyle = 'rgba(190,225,245,.85)'; c.fillRect(gx - 1, fy - 5.4, 4, 2); } }
  for (let i = 0; i < S.lv.school; i++) { const fx = 700 + i * 9; c.fillStyle = '#56626c'; c.fillRect(fx, fy - 15, 1, 15); c.fillStyle = JACKETS[(i + 1) % 8]; c.beginPath(); c.moveTo(fx + 1, fy - 15); c.lineTo(fx + 8, fy - 12.5); c.lineTo(fx + 1, fy - 10); c.fill(); }
  // 施設レベルに応じた成長
  {
    const t0 = T, lvR = S.lv.restaurant, lvRe = S.lv.rental, lvH = S.lv.lodge, roofY = (h, w) => fy - h - Math.max(5, w * 0.28);
    if (lvH >= 3) { const lw = 34 + lvH * 8, fl = 1 + Math.ceil(lvH / 2), hh = 10 + fl * 9, ry = roofY(hh, lw); for (let k = 0; k < Math.min(4, lvH - 2); k++) { const dx = -lw * 0.3 + k * (lw * 0.6 / 3); c.fillStyle = '#5a4636'; c.fillRect(400 + dx - 3, ry + 4, 6, 5); c.fillStyle = '#43342b'; c.beginPath(); c.moveTo(400 + dx - 4.2, ry + 4); c.lineTo(400 + dx, ry + 0.4); c.lineTo(400 + dx + 4.2, ry + 4); c.fill(); c.fillStyle = lit ? '#ffe08a' : '#cfe0ea'; c.fillRect(400 + dx - 1.4, ry + 5.2, 2.8, 2.4); } }
    if (lvH >= 5) { const lw = 34 + lvH * 8, fl = 1 + Math.ceil(lvH / 2), ry = roofY(10 + fl * 9, lw); c.fillStyle = '#56626c'; c.fillRect(400 + lw * 0.32, ry - 14, 1, 16); c.fillStyle = '#d33a3a'; c.beginPath(); const fw = reduceMotion ? 0 : Math.sin(t0 * 3) * 1; c.moveTo(400 + lw * 0.32 + 1, ry - 14); c.lineTo(400 + lw * 0.32 + 9, ry - 12 + fw); c.lineTo(400 + lw * 0.32 + 1, ry - 9); c.fill(); }
    if (lvH >= 7) { const lw = 34 + lvH * 8, fl = 1 + Math.ceil(lvH / 2), ry = roofY(10 + fl * 9, lw); c.fillStyle = '#d9d2c4'; c.fillRect(400 - lw * 0.3 - 4, ry - 6, 8, 9); c.fillStyle = '#43342b'; c.beginPath(); c.moveTo(400 - lw * 0.3 - 5.5, ry - 6); c.lineTo(400 - lw * 0.3, ry - 12); c.lineTo(400 - lw * 0.3 + 5.5, ry - 6); c.fill(); c.fillStyle = '#33414d'; c.beginPath(); c.arc(400 - lw * 0.3, ry - 2, 2.3, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(400 - lw * 0.3, ry - 2, 1.7, 0, 7); c.fill(); }
    if (lvH >= 9 && lit) { c.fillStyle = 'rgba(255,226,140,.9)'; c.fillRect(400 - 16, fy - 10 - (1 + Math.ceil(lvH / 2)) * 9 + 4, 32, 3); }
    if (lvR >= 2) { const rw = 18 + lvR * 4; for (let k = 0; k < Math.min(4, lvR - 1); k++) { const px = 310 - rw / 2 - 8 - k * 11; c.fillStyle = '#6b7885'; c.fillRect(px, fy - 7, 0.9, 7); c.fillStyle = ['#e63946', '#ffd23f', '#2b82c6', '#2a9d63'][k]; c.beginPath(); c.arc(px, fy - 7, 5, Math.PI, 0); c.fill(); c.fillStyle = '#f4efe4'; c.fillRect(px - 3, fy - 2.2, 6, 0.8); if (lit) glow(c, px, fy - 3, 8, 0.4); } }
    if (lvR >= 4) { c.fillStyle = '#d63a3a'; c.fillRect(310 - 11, fy - 11 - lvR * 1.6 - 1, 22, 4); c.fillStyle = '#fff'; c.fillRect(310 - 9, fy - 10.4 - lvR * 1.6, 18, 0.8); }
    if (lvRe >= 2) { const rw = 16 + lvRe * 3.5; for (let k = 0; k < Math.min(8, lvRe * 2); k++) { const sx = 500 - rw / 2 - 6 + (k % 2) * 0 - Math.floor(k / 2) * 2.2 - 3; c.strokeStyle = JACKETS[(k * 3) % 8]; c.lineWidth = 0.9; c.beginPath(); c.moveTo(sx, fy + 0.5); c.lineTo(sx + 1.6, fy - 11 - (k % 3)); c.stroke(); } c.strokeStyle = '#56626c'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(500 - rw / 2 - 11, fy - 5); c.lineTo(500 - rw / 2 - 1, fy - 5); c.stroke(); }
    const lvS = lvOf(S, 'shop'); if (lvS >= 3) { const sw = 14 + lvS * 3.5; for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? '#fff' : '#d63a3a'; c.fillRect(580 - sw / 2 + k * sw / 5, fy - 9, sw / 5, 3.2); } }
    if (lvS >= 5) for (let k = 0; k < 6; k++) { c.fillStyle = JACKETS[(k * 2) % 8]; const bx = 580 - 18 + k * 7; c.beginPath(); c.moveTo(bx, fy - 20 - lvS); c.lineTo(bx + 3, fy - 20 - lvS); c.lineTo(bx + 1.5, fy - 16.5 - lvS); c.fill(); }
    const lvO = lvOf(S, 'onsen'); if (lvO >= 2 && !summer) { const ow = 20 + lvO * 4, top = roofY(10 + lvO * 1.4, ow); c.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 4 + lvO; k++) { const p = reduceMotion ? k / (4 + lvO) : (t0 * 0.35 + k / (4 + lvO)) % 1; c.beginPath(); c.arc(660 + Math.sin(p * 6 + k) * (3 + p * 5), top - 2 - p * 22, 2 + p * 3.5, 0, 7); c.globalAlpha = 0.6 * (1 - p); c.fill(); c.globalAlpha = 1; } }
    if (lvO >= 4) { const ow = 20 + lvO * 4; c.fillStyle = '#8a6a4a'; for (let k = 0; k < 8; k++) c.fillRect(660 + ow / 2 + 3 + k * 2.2, fy - 7, 1.2, 7); c.fillStyle = '#6d5a48'; c.fillRect(660 + ow / 2 + 2, fy - 5, 19, 0.8); }
    if (lvO >= 5 && lit) { c.fillStyle = 'rgba(255,170,80,.9)'; c.beginPath(); c.arc(660 - (20 + lvO * 4) / 2 - 5, fy - 6, 1.4, 0, 7); c.fill(); c.fillStyle = 'rgba(255,170,80,.25)'; c.beginPath(); c.arc(660 - (20 + lvO * 4) / 2 - 5, fy - 6, 7, 0, 7); c.fill(); }
  }
  // キャンプ場（夏）
  if (S.green && S.green.camp) { c.fillStyle = '#ff9b3a'; c.beginPath(); c.arc(766, fy + 2, 1.8, 0, 7); c.fill(); if (!reduceMotion) { c.fillStyle = 'rgba(255,170,60,.28)'; c.beginPath(); c.arc(766, fy + 2, 7 + Math.sin(T * 9) * 1.2, 0, 7); c.fill(); } }
  if (S.green && S.green.camp) for (let k = 0; k < 4; k++) { const tx = 740 + (k % 2) * 22, ty = fy - 2 - Math.floor(k / 2) * 9; c.fillStyle = ['#e0540c', '#2b82c6', '#ffd23f', '#2ec4b6'][k]; c.beginPath(); c.moveTo(tx - 8, ty); c.lineTo(tx, ty - 9); c.lineTo(tx + 8, ty); c.fill(); }
  if (S.green && S.green.fes) { c.fillStyle = '#33414d'; c.fillRect(120, fy - 14, 34, 14); c.fillStyle = '#d63a3a'; c.fillRect(118, fy - 17, 38, 3); if (summer && S.last && S.last.rev && S.last.rev.gr && S.last.rev.gr.fes > 0) { for (let k = 0; k < 28; k++) { c.fillStyle = JACKETS[k % 8]; c.fillRect(110 + (k % 14) * 4.6, fy + 2 + Math.floor(k / 14) * 4, 1.6, 2.6); } } }
  // 工事中の施設
  (S.works || []).forEach(w => { if (w.k !== 'fac') return; const fx = FXPOS[w.id]; if (!fx) return; const hh = 12 + w.to * 3; c.fillStyle = 'rgba(255,138,31,.25)'; c.fillRect(fx - 14, fy - hh, 28, hh); c.strokeStyle = '#ff8a1f'; c.lineWidth = 1.2; c.strokeRect(fx - 14, fy - hh, 28, hh); c.beginPath(); c.moveTo(fx - 14, fy - hh); c.lineTo(fx + 14, fy); c.moveTo(fx + 14, fy - hh); c.lineTo(fx - 14, fy); c.stroke(); c.fillStyle = '#ff8a1f'; c.fillRect(fx + 10, fy - hh - 14, 1.6, 14); c.fillRect(fx + 2, fy - hh - 14, 10, 1.6); c.fillStyle = '#fff'; c.fillRect(fx - 3, fy - hh - 7, 6, 4); });
  // 大会ゲート
  if (S.mods.some(m => TOURNS.some(t => t.name === m.label))) { const ax = 320; c.fillStyle = '#33414d'; c.fillRect(ax - 22, GROUND - 20, 2, 20); c.fillRect(ax + 20, GROUND - 20, 2, 20); c.fillStyle = '#d63a3a'; c.fillRect(ax - 22, GROUND - 22, 46, 4); for (let k = 0; k < 8; k++) { c.fillStyle = JACKETS[k]; c.beginPath(); c.moveTo(ax - 22 + k * 6, GROUND - 18); c.lineTo(ax - 19 + k * 6, GROUND - 14); c.lineTo(ax - 16 + k * 6, GROUND - 18); c.fill(); } }
  LATE.forEach(f => f());
  // 歩く人（ベース）
  if (active && !summer) { const n = clamp(Math.round(S.last.V / 90), 1, 10); for (let k = 0; k < n; k++) { const px = 270 + ((k * 53.7 + T * (3 + (k % 5))) % 420), py = GROUND + 8 + (k % 4) * 5 + Math.sin(T * 3 + k) * 0.6; c.fillStyle = JACKETS[(k * 3) % 8]; c.fillRect(px - 0.9, py - 3, 1.8, 3); c.fillStyle = '#ffe0c2'; c.fillRect(px - 0.7, py - 4.4, 1.4, 1.4); } }
  // 照明ポール
  if (S.lv.lights > 0) for (let k = 0; k < 2 + S.lv.lights; k++) { const lx = 270 + k * (480 / (1 + S.lv.lights)); c.fillStyle = '#39454f'; c.fillRect(lx, GROUND - 6, 1.2, 12); c.fillStyle = lit ? '#fff2b0' : '#9aa6b0'; c.fillRect(lx - 2, GROUND - 7, 5.2, 1.6); if (dark || nightT > 0.3) { c.fillStyle = 'rgba(255,240,190,.10)'; c.beginPath(); c.moveTo(lx - 1.5, GROUND - 6); c.lineTo(lx - 9, GROUND + 7); c.lineTo(lx + 11, GROUND + 7); c.lineTo(lx + 3.5, GROUND - 6); c.fill(); glow(c, lx + 1, GROUND + 7, 16, 0.45, 0.28); glow(c, lx + 0.6, GROUND - 6.5, 5, 0.7); } }

  drawDetail(c, dt, T, { summer, autumn, active, w, nC, sA, dark, nightT });
  // 天気（切り替わりは前後の天気を混ぜる）
  (wi.a === wi.b ? [[w, 1]] : [[wi.a, 1 - wi.bl], [wi.b, wi.bl]]).forEach(([wk, fr]) => {
    if (fr < 0.03 || !(wk === 'snow' || wk === 'blizzard' || wk === 'rain')) return;
    const n = Math.round((wk === 'snow' ? 90 : wk === 'blizzard' ? 240 : 120) * (reduceMotion ? 0.35 : 1) * fr);
    for (let i = 0; i < n; i++) {
      const f = FLAKES[i];
      if (wk === 'rain') { f.y += (330 + f.z * 120) * dt; f.x -= 50 * dt; } else { f.y += (24 + f.z * 40 + (wk === 'blizzard' ? 50 : 0)) * dt; f.x += (wk === 'blizzard' ? 150 + f.z * 40 : Math.sin(T * 1.2 + i) * 12) * dt; }
      if (f.y > H) { f.y = -4; f.x = -PAD + Math.random() * (W + 2 * PAD); } if (f.x > W + PAD + 6) f.x = -PAD - 6; if (f.x < -PAD - 6) f.x = W + PAD + 6;
      if (wk === 'rain') { c.strokeStyle = 'rgba(210,228,245,.7)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x + 2, f.y - 8); c.stroke(); }
      else { c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(f.x, f.y, 0.8 + f.z * 1.1, 0, 7); c.fill(); }
    }
    if (wk === 'blizzard') { c.fillStyle = `rgba(236,243,249,${(0.28 * fr).toFixed(3)})`; c.fillRect(-PAD, 0, W + 2 * PAD, H); }
    if (wk === 'rain') { c.fillStyle = `rgba(60,76,92,${(0.12 * fr).toFixed(3)})`; c.fillRect(-PAD, 0, W + 2 * PAD, H); }
  });
  { const bc = document.getElementById('bClock'); if (bc) { const t = hv == null || cutMode ? '' : String(Math.floor(hv)).padStart(2, '0') + ':' + String(Math.floor((hv % 1) * 6) * 10).padStart(2, '0') + ' ' + (WXN[wi.bl > 0.5 ? wi.b : wi.a] || ''); if (bc._t !== t) { bc._t = t; bc.textContent = t; bc.hidden = !t; } } }
  { const hc = document.getElementById('hdClock'), bc = document.getElementById('bClock'); if (hc && bc && hc._t !== bc._t) { hc._t = bc._t; hc.textContent = (bc._t || '').split(' ')[0]; } }
  if (!summer) regTags(c, active, hv);
  // 朝焼け・夕焼けの色かぶり
  if (!dark && (!reduceMotion || hv != null)) {
    const gold = tod < 0.1 ? 1 - tod / 0.1 : tod > 0.5 && tod < 0.62 ? (tod - 0.5) / 0.12 : tod >= 0.62 && tod < 0.7 ? 1 - (tod - 0.62) / 0.08 : 0;
    if (gold > 0.01) { const gg2 = c.createLinearGradient(0, 0, 0, H), dawn = tod < 0.3; gg2.addColorStop(0, dawn ? `rgba(255,150,140,${(0.5 * gold).toFixed(3)})` : `rgba(255,100,50,${(0.55 * gold).toFixed(3)})`); gg2.addColorStop(0.7, `rgba(255,176,90,${(0.45 * gold).toFixed(3)})`); gg2.addColorStop(1, `rgba(255,214,150,${(0.2 * gold).toFixed(3)})`); c.fillStyle = gg2; c.fillRect(-PAD, -400, W + 2 * PAD, H + 600); }
  }
  // 夜（ダークテーマ）と照明
  if (dark) { c.fillStyle = 'rgba(6,14,28,.46)'; c.fillRect(-PAD, -400, W + 2 * PAD, H + 600); }
  else if (nightT > 0) { c.fillStyle = `rgba(12,20,50,${(0.52 * nightT).toFixed(2)})`; c.fillRect(-PAD, -400, W + 2 * PAD, H + 600); }
  if (deco && (dark || nightT > 0.3)) { treeLights.forEach(([x, y, col, on]) => { if (!on) return; glow(c, x, y, 3.2, 0.35); c.fillStyle = col; c.fillRect(x - 0.55, y - 0.55, 1.1, 1.1); }); glow(c, TREE[0], TREE[1] - 21.5, 7, 0.5); }
  // v96 大みそかの夜：カウントダウン花火
  if (deco === 'ny' && (dark || nightT > 0.5) && S.lv.lights > 0) { const d0 = dateOf(S, S.day - 1); if (d0.getMonth() === 11 && d0.getDate() === 31) { const FW = ['#ff5a5a', '#ffd23f', '#6fd3ff', '#ff9bf0', '#9bff8a'];
    for (let b = 0; b < 3; b++) { const ph = (T * 0.5 + b / 3) % 1, bx = 380 + b * 140 + Math.sin(b * 7.3 + Math.floor(T * 0.5 + b / 3)) * 40, by = BASEY - 150 - b * 22, r = 4 + ph * 26, a = Math.max(0, 1 - ph);
      for (let k = 0; k < 18; k++) { const an = k / 18 * Math.PI * 2, x = bx + Math.cos(an) * r, y = by + Math.sin(an) * r + ph * ph * 10; c.globalAlpha = a; c.fillStyle = FW[(b + k) % 5]; c.fillRect(x - 0.7, y - 0.7, 1.4, 1.4); } c.globalAlpha = 1; glow(c, bx, by, 18 * a + 2, 0.25 * a); } } }
  if (S.lv.lights > 0) {
    for (let i = 0; i < Math.min(nC, S.lv.lights + 1); i++) {
      const p = pathOf(i);
      for (let j = 4; j < 40; j += 6) { const q = p[j]; if (dark || nightT > 0.3) glow(c, q[0] + 7, q[1] - 4, 8, 0.45); c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(q[0] + 7, q[1] - 4, 1.3, 0, 7); c.fill(); }
    }
  }
  if (dark || nightT > 0.3) { c.save(); c.globalCompositeOperation = 'lighter'; [[400, 288], [310, 289], [500, 289], [580, 289], [660, 289]].forEach(p => glow(c, p[0], p[1], 26, 0.22, 0.32)); if (S.lv.lights > 0) for (let k = 0; k < 2 + S.lv.lights; k++) { const lx = 270 + k * (480 / (1 + S.lv.lights)); glow(c, lx + 1, GROUND + 6, 18, 0.25, 0.3); glow(c, lx + 0.6, GROUND - 6.5, 4, 0.6); } c.restore(); }
  finishGrade(c, el, dark || nightT > 0.3); c.setTransform(sc, 0, 0, sc, ox, oy);
  if (cutT > 0) {
    cutT -= dt; if (cutT <= 0) cutLbl = false; const k = cutT > 0.45 ? 1 : clamp(cutT / 0.45, 0, 1);
    c.fillStyle = `rgba(10,20,32,${(k * 0.92).toFixed(3)})`; c.fillRect(-PAD, -400, W + 2 * PAD, H + 600);
    if (cutLbl && S.last) { c.save(); c.globalAlpha = k; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 22px "Zen Kaku Gothic New","Hiragino Sans",sans-serif'; c.fillText(S.last.label + '　' + (S.last.tag || ''), W / 2, 118); c.font = '500 14px "Zen Kaku Gothic New","Hiragino Sans",sans-serif'; c.fillStyle = '#c8d6e0'; c.fillText((WXN[curWeather()] || '') + (S.last.open ? '' : '　休業'), W / 2, 146); c.restore(); }
  }
  if (pinsOn) drawPins(c, sc);
}

