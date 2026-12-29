/* ---------- PC 版：森の描き分け ----------
   近くは細かい木、遠くは面の少ない木、画面の外は描かない。影は専用の軽い形で落とす（細かい木は影の計算に出さない）。
   v96 まではすべての木を細かい形のまま毎回描いていた（約 840 万面。M5 の MacBook Pro で描画時間の 7 割）。 */
const FCELL = 170;
function thinGeo(g, keep, grow) {   // 枝のように細い形は、面を間引いて残りを太らせる（遠目の濃さが変わらない）
  const src = g.index ? g.toNonIndexed() : g, p = src.attributes.position, c = src.attributes.color, n = src.attributes.normal, T = p.count / 3, P = [], C = [], N = []; let s = 97; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let t = 0; t < T; t++) { if (r() > keep) continue; const i = t * 3, cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3; for (let k = 0; k < 3; k++) { const j = i + k; P.push(cx + (p.getX(j) - cx) * grow, cy + (p.getY(j) - cy) * grow, cz + (p.getZ(j) - cz) * grow); C.push(c.getX(j), c.getY(j), c.getZ(j)); N.push(n.getX(j), n.getY(j), n.getZ(j)); } }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return o;
}
function coniferLo(lvl, vr) {   // 針葉樹の遠景：段の数・色・雪の付き方は近景と同じ、1 段 6 面
  const key = lvl * 10 + vr; R.conLo = R.conLo || {}; if (R.conLo[key]) return R.conLo[key]; const V = CONV[vr], parts = [], G1 = new THREE.Color(V[0]), G0 = new THREE.Color(V[1]), SN = new THREE.Color(0xeef4f9), cc = new THREE.Color();
  [[3.6, 4.6, 1.8], [2.9, 4.0, 4.4], [2.2, 3.6, 6.8], [1.1, 5.0, 9.2]].forEach(([r, h, y], ti) => { const g = new THREE.ConeGeometry(r * V[2] * (0.88 + ((ti * 37 + vr * 11) % 7) * 0.04), h * V[3], 6, 1, true).rotateY(ti * 0.5).toNonIndexed(); h *= V[3]; y *= V[3]; g.translate(0, y + h / 2, 0); const p = g.attributes.position, col = new Float32Array(p.count * 3);
    for (let f = 0; f < p.count; f++) { const cy = (p.getY(f) - y) / h, ang = Math.atan2(p.getZ(f), p.getX(f)), top = cy > 0.5 ? 0.92 : 0.14, wave = Math.sin(ang * 3 + ti * 1.7) * 0.5 + 0.5, amt = lvl === 0 ? 0 : clamp([0, 0.32, 0.6, 0.85][lvl] * (0.35 + top * 0.9) * (0.55 + wave * 0.6) + (cy > 0.9 ? 0.25 : 0), 0, 1); cc.copy(G0).lerp(G1, cy > 0.5 ? 0.8 : 0.2).lerp(SN, smooth(0.3, 0.8, amt) * 0.62); if (cy <= 0.5) cc.multiplyScalar(0.5);   // 近い木は枝の下が暗く見える。その分を裾の色で合わせる
      col.set([cc.r, cc.g, cc.b], f * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); parts.push(g); });
  const o = mergeGeometries(parts); o.userData.keep = true; return (R.conLo[key] = o);
}
function lodForest(items, mat, grp) {   // items：[近い形, 遠い形 or null（1 段だけ）, 行列の Float32Array, 数, 種類, 影]
  const L = R.lod = { sets: [], cells: new Map(), pos: new THREE.Vector3(1e9, 0, 0), q: new THREE.Quaternion(), t: 0 };
  items.forEach(([hi, lo, mx, n, vr, sh, far], si) => { if (!n) return; const mk = (g, c) => { const im = new THREE.InstancedMesh(g, mat, c); im.count = 0; im.frustumCulled = false; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); grp.add(im); return im; };
    const s = { hi: hi ? mk(hi, n) : null, lo: lo ? mk(lo, n) : null, mx, n, vr, k: far || 1, cell: new Map() }; L.sets.push(s); if (vr >= 0) R.conIMs.push(s);
    if (sh) { const cs = new THREE.InstancedMesh(lo || hi, mat, n); cs.instanceMatrix.array.set(mx.subarray(0, n * 16)); cs.castShadow = true; cs.frustumCulled = false; const N = n; cs.onBeforeRender = () => { cs.count = 0; }; cs.onAfterRender = () => { cs.count = N; }; grp.add(cs); s.cs = cs; }
    for (let i = 0; i < n; i++) { const x = mx[i * 16 + 12], z = mx[i * 16 + 14], key = Math.floor(x / FCELL) + ',' + Math.floor(z / FCELL); let a = s.cell.get(key); if (!a) s.cell.set(key, a = []); a.push(i); let c = L.cells.get(key); if (!c) L.cells.set(key, c = { x: 0, y: 0, z: 0, n: 0 }); c.x += x; c.y += mx[i * 16 + 13]; c.z += z; c.n++; }
    s.cell.forEach((a, k) => s.cell.set(k, Uint32Array.from(a))); });
  L.cells.forEach(c => { c.x /= c.n; c.y /= c.n; c.z /= c.n; });
}
const _fr = {}; 
function updForest(now, force) {
  const L = R.lod; if (!L || !R.forest || !R.forest.visible) return; const cam = R.camera; if (!force && now < L.t) return; const mv = cam.position.distanceTo(L.pos), dq = 1 - Math.abs(cam.quaternion.dot(L.q)); if (!force && mv < 4 && dq < 2e-5) return; L.t = now + (R.ride ? 90 : 60);
  L.pos.copy(cam.position); L.q.copy(cam.quaternion); cam.updateMatrixWorld(); const F = _fr.f || (_fr.f = new THREE.Frustum()), M = _fr.m || (_fr.m = new THREE.Matrix4()), S = _fr.s || (_fr.s = new THREE.Sphere()); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const D = QUALS[QUAL].lod * (R.lodK || 1), cx = cam.position.x, cy = cam.position.y, cz = cam.position.z; const vis = []; L.cells.forEach((c, k) => { S.center.set(c.x, c.y + 6, c.z); S.radius = FCELL * 0.86 + 34; if (F.intersectsSphere(S)) vis.push([k, Math.hypot(c.x - cx, c.y - cy, c.z - cz)]); });
  for (const s of L.sets) { let h = 0, l = 0; const H = s.hi && s.hi.instanceMatrix.array, O = s.lo && s.lo.instanceMatrix.array, X = s.mx, d1 = D * s.k, d2 = d1 * d1;
    for (const [k, dc] of vis) { const a = s.cell.get(k); if (!a) continue; const near = !s.lo ? 1 : !s.hi ? -1 : dc + FCELL * 0.9 < d1 ? 1 : dc - FCELL * 0.9 > d1 ? -1 : 0;
      for (let j = 0; j < a.length; j++) { const o = a[j] * 16; let hi = near > 0; if (!near) { const dx = X[o + 12] - cx, dy = X[o + 13] - cy, dz = X[o + 14] - cz; hi = dx * dx + dy * dy + dz * dz < d2 * (0.86 + (a[j] % 9) * 0.035); } const T = hi ? H : O, t = (hi ? h++ : l++) * 16; for (let e = 0; e < 16; e++) T[t + e] = X[o + e]; } }
    if (s.hi) { s.hi.count = h; const u = s.hi.instanceMatrix; u.clearUpdateRanges(); u.addUpdateRange(0, h * 16); u.needsUpdate = true; } if (s.lo) { s.lo.count = l; const u = s.lo.instanceMatrix; u.clearUpdateRanges(); u.addUpdateRange(0, l * 16); u.needsUpdate = true; } }
}
function setConLvl(lv) { R.conIMs.forEach(s => { const g = coniferGeo(lv, s.vr); if (s.hi.geometry !== g) { s.hi.geometry = g; s.lo.geometry = coniferLo(lv, s.vr); } }); }
