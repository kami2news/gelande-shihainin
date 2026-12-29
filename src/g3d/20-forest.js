/* ---------- PC 版：森の描き分け ----------
   近くは細かい木、遠くは面の少ない木、画面の外は描かない。影は専用の軽い形で落とす（細かい木は影の計算に出さない）。
   v96 まではすべての木を細かい形のまま毎回描いていた（約 840 万面。M5 の MacBook Pro で描画時間の 7 割）。 */
const FCELL = 170;
function lodForest(items, mat, grp) {   // items：[近い形, 遠い形 or null（1 段だけ）, 行列の Float32Array, 数, 種類, 影]
  const L = R.lod = { sets: [], cells: new Map(), pos: new THREE.Vector3(1e9, 0, 0), q: new THREE.Quaternion(), t: 0 };
  items.forEach(([hi, ik, mx, n, vr, sh, far], si) => { if (!n) return; const I = impostor(hi, ik), only = far === 0; const mk = (g, c, mt) => { const im = new THREE.InstancedMesh(g, mt || mat, c); im.count = 0; im.frustumCulled = false; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); grp.add(im); return im; };
    const s = { hi: only ? null : mk(hi, n), lo: mk(I.quad, n, I.mat), mx, n, vr, k: far || 1, cell: new Map() }; L.sets.push(s); if (vr >= 0) R.conIMs.push(s);
    if (only) { s.lo.instanceMatrix.setUsage(THREE.StaticDrawUsage); s.lo.instanceMatrix.array.set(mx.subarray(0, n * 16)); s.lo.count = n; s.lo.receiveShadow = false; s.fix = true; return; }
    if (sh) { const cs = new THREE.InstancedMesh(I.quad, I.mat, n); cs.customDepthMaterial = I.dep; cs.instanceMatrix.array.set(mx.subarray(0, n * 16)); cs.castShadow = true; cs.frustumCulled = false; const N = n; cs.onBeforeRender = () => { cs.count = 0; }; cs.onAfterRender = () => { cs.count = N; }; grp.add(cs); s.cs = cs; }
    for (let i = 0; i < n; i++) { const x = mx[i * 16 + 12], z = mx[i * 16 + 14], key = Math.floor(x / FCELL) + ',' + Math.floor(z / FCELL); let a = s.cell.get(key); if (!a) s.cell.set(key, a = []); a.push(i); let c = L.cells.get(key); if (!c) L.cells.set(key, c = { x: 0, y: 0, z: 0, n: 0 }); c.x += x; c.y += mx[i * 16 + 13]; c.z += z; c.n++; }
    s.cell.forEach((a, k) => s.cell.set(k, Uint32Array.from(a))); });
  L.cells.forEach(c => { c.x /= c.n; c.y /= c.n; c.z /= c.n; });
}
const _fr = {}; 
function updForest(now, force) {
  const L = R.lod; if (!L || !R.forest || !R.forest.visible) return; const cam = R.camera; if (!force && now < L.t) return; const mv = cam.position.distanceTo(L.pos), dq = 1 - Math.abs(cam.quaternion.dot(L.q)); if (!force && mv < 4 && dq < 2e-5) return; L.t = now + (R.ride ? 90 : 60);
  L.pos.copy(cam.position); L.q.copy(cam.quaternion); cam.updateMatrixWorld(); const F = _fr.f || (_fr.f = new THREE.Frustum()), M = _fr.m || (_fr.m = new THREE.Matrix4()), S = _fr.s || (_fr.s = new THREE.Sphere()); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const D = QUALS[QUAL].lod * (R.lodK || 1), cx = cam.position.x, cy = cam.position.y, cz = cam.position.z; const vis = []; L.cells.forEach((c, k) => { S.center.set(c.x, c.y + 6, c.z); S.radius = FCELL * 0.86 + 34; if (F.intersectsSphere(S)) vis.push([k, Math.hypot(c.x - cx, c.y - cy, c.z - cz)]); });
  for (const s of L.sets) { if (s.fix) continue; let h = 0, l = 0; const H = s.hi && s.hi.instanceMatrix.array, O = s.lo && s.lo.instanceMatrix.array, X = s.mx, d1 = D * s.k, d2 = d1 * d1;
    for (const [k, dc] of vis) { const a = s.cell.get(k); if (!a) continue; const near = !s.lo ? 1 : !s.hi ? -1 : dc + FCELL * 0.9 < d1 ? 1 : dc - FCELL * 0.9 > d1 ? -1 : 0;
      for (let j = 0; j < a.length; j++) { const o = a[j] * 16; let hi = near > 0; if (!near) { const dx = X[o + 12] - cx, dy = X[o + 13] - cy, dz = X[o + 14] - cz; hi = dx * dx + dy * dy + dz * dz < d2 * (0.86 + (a[j] % 9) * 0.035); } const T = hi ? H : O, t = (hi ? h++ : l++) * 16; for (let e = 0; e < 16; e++) T[t + e] = X[o + e]; } }
    if (s.hi) { s.hi.count = h; const u = s.hi.instanceMatrix; u.clearUpdateRanges(); u.addUpdateRange(0, h * 16); u.needsUpdate = true; } if (s.lo) { s.lo.count = l; const u = s.lo.instanceMatrix; u.clearUpdateRanges(); u.addUpdateRange(0, l * 16); u.needsUpdate = true; } }
}
function setConLvl(lv) { R.conIMs.forEach(s => { const I = impostor(coniferGeo(lv, s.vr), 'c' + (lv * 10 + s.vr)); if (s.lo.material !== I.mat) { s.lo.geometry = I.quad; s.lo.material = I.mat; if (s.hi) s.hi.geometry = coniferGeo(lv, s.vr); if (s.cs) { s.cs.geometry = I.quad; s.cs.material = I.mat; s.cs.customDepthMaterial = I.dep; } } }); }
