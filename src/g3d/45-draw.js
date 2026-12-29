/* ---------- 3D の山に、コースの線を直接引く ---------- */
function groundRay(cx, cy) {   // 視線を地形に沿って進めて、当たった地面を返す（地形の面を 1 枚ずつ調べるより速い）
  const r = R.cv.getBoundingClientRect(), rc = R.dRay || (R.dRay = new THREE.Raycaster()); rc.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), R.camera); const o = rc.ray.origin, d = rc.ray.direction, p = new THREE.Vector3(); let t = 0, pt = 0;
  for (let i = 0; i < 160 && t < 4200; i++) { p.copy(o).addScaledVector(d, t); const h = p.y - gH(p.x, p.z); if (h < 0) { let a = pt, b = t; for (let k = 0; k < 12; k++) { const m = (a + b) / 2; p.copy(o).addScaledVector(d, m); if (p.y < gH(p.x, p.z)) b = m; else a = m; } return p; } pt = t; t += clamp(h * 0.45, 1.5, 60); } return null;
}
const SLC = v => v < 13 ? [0.16, 0.62, 0.39] : v < 20 ? [0.83, 0.23, 0.23] : [0.08, 0.13, 0.17];   // 緩い・中くらい・急（トレイルマップの色）
function drawRibbon(pts, col, w) {
  const q = pts.map(p => to3(p[0], p[1])), n = q.length, C = 5, P = new Float32Array(n * C * 3), K = new Float32Array(n * C * 3), ix = []; for (let i = 0; i < n; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, c = col(i); for (let j = 0; j < C; j++) { const o = (j / (C - 1) - 0.5) * w, X = q[i][0] - dz / L * o, Z = q[i][1] + dx / L * o, k = i * C + j; P.set([X, gH(X, Z) + 1.7, Z], k * 3); K.set(c, k * 3); if (i && j) ix.push(k - C - 1, k - 1, k - C, k - C, k - 1, k); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, R.drawMat || (R.drawMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.86, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, depthWrite: false }))); m.renderOrder = 6; m.frustumCulled = false; return m;
}
function drawClear(k) { const D = R.draw; if (D && D[k]) { R.scene.remove(D[k]); D[k].geometry.dispose(); D[k] = null; } }
function drawShow(pts, sl, bad) { if (!R.draw) return; drawClear('line'); if (!pts || pts.length < 2) return; R.draw.line = drawRibbon(pts, i => bad ? [0.9, 0.22, 0.27] : sl ? SLC(sl[Math.min(sl.length - 1, i)]) : [0.17, 0.51, 0.78], bad || !sl ? 9 : 17); R.scene.add(R.draw.line); }
function drawMap(f) {   // 山の面に、雪のたまりやすさ・日当たりの色を重ねる
  if (!R.draw) return; drawClear('map'); if (!f) return; const NX = 62, NY = 34, P = [], K = [], ix = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const x = 10 + 780 * i / NX, y0 = ridge(x) + 3, y = y0 + (G.GROUND - 2 - y0) * j / NY, a = to3(x, y), c = f(x, y); P.push(a[0], gH(a[0], a[1]) + 1.1, a[1]); K.push(c[0], c[1], c[2], c[3]); if (i && j) { const k = j * (NX + 1) + i; ix.push(k - NX - 2, k - 1, k - NX - 1, k - NX - 1, k - 1, k); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(ix); const m = new THREE.Mesh(g, R.mapMat || (R.mapMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }))); m.renderOrder = 5; m.frustumCulled = false; R.draw.map = m; R.scene.add(m);
}
function drawStart(cb) {
  if (!ON || !R.ready || R.ride || R.photo || R.draw) return false; navStop(); R.draw = { cb, raw: [], dn: false, lb: R.controls.mouseButtons.LEFT, t1: R.controls.touches.ONE }; R.controls.mouseButtons.LEFT = null; R.controls.touches.ONE = null;
  camAnim = { t: 0, p0: R.camera.position.clone(), t0: R.controls.target.clone(), p1: new THREE.Vector3(150, 350, 700), t1: new THREE.Vector3(142, 72, -150), d: 1.4 }; markView(-1); R.cv.style.cursor = 'crosshair'; hideHint();
  if (!R.drawEv) { R.drawEv = true; const cv = R.cv, stop = e => { e.stopImmediatePropagation(); e.preventDefault(); }, at = e => { const p = groundRay(e.clientX, e.clientY); return p ? from3(p.x, p.z) : null; };
    cv.addEventListener('pointerdown', e => { const D = R.draw; if (!D || (e.pointerType === 'mouse' && e.button !== 0)) return; stop(e); const a = at(e); if (!a) return; try { cv.setPointerCapture(e.pointerId); } catch (x) { } camAnim = null; const L = D.raw[D.raw.length - 1]; D.raw = D.keep && L && Math.hypot(L[0] - a[0], L[1] - a[1]) < 16 ? D.raw : [a]; D.dn = true; D.cb('down', D.raw); }, true);
    cv.addEventListener('pointermove', e => { const D = R.draw; if (!D || !D.dn) return; stop(e); const a = at(e), L = D.raw[D.raw.length - 1]; if (!a || Math.hypot(L[0] - a[0], L[1] - a[1]) < 2.4) return; D.raw.push(a); D.cb('move', D.raw); }, true);
    const up = e => { const D = R.draw; if (!D || !D.dn) return; stop(e); D.dn = false; D.keep = true; D.cb('up', D.raw); }; cv.addEventListener('pointerup', up, true); cv.addEventListener('pointercancel', up, true); }
  return true;
}
function drawStop() { const D = R.draw; if (!D) return; drawClear('line'); drawClear('map'); R.controls.mouseButtons.LEFT = D.lb; R.controls.touches.ONE = D.t1; R.cv.style.cursor = ''; R.draw = null; goView(1); }
function drawReset() { if (R.draw) { R.draw.raw = []; R.draw.keep = false; drawClear('line'); } }
