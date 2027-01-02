/* ===== 山と山をつなぐ連結ゴンドラ（山の拡張で、第 3・第 4 エリアを開くとできる） =====
   駅・支柱・索・客車を、ふもとのゴンドラと同じ部品で作る。索は支柱のあいだで森より高く保つ */
const LINKV = 5.2;   // 客車の速さ（m/秒）
function buildLinks(grp, links) {
  R.links = []; const ac = 0xc8382e;
  links.forEach(sg => {
    const a = [sg * 72, -452], b = [sg * 1380, -720], N = 9, S = 2.6, dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), ang = Math.atan2(dx, dz), px = dz / len, pz = -dx / len;
    const at = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], g = t => gH(...at(t)), sag = L => L * L / 9000, TW = [];
    for (let k = 0; k <= N; k++) TW.push(g(k / N) + (k === 0 || k === N ? 7.2 : 18));
    // 支柱のあいだで森（高さ 13 m ほど）に触れないように、足りない分だけ両側の支柱を上げる
    for (let r = 0; r < 6; r++) for (let k = 0; k < N; k++) for (let u = 1; u < 8; u++) { const e = u / 8, nr = Math.min(k + e, N - k - e), need = g((k + e) / N) + Math.min(17, 6 + nr * 14), y = lerp(TW[k], TW[k + 1], e) - sag(len / N) * 4 * e * (1 - e); if (y < need) { const q = need - y; if (k > 0) TW[k] += q * (k + 1 === N ? 1 : 1 - e * 0.5); if (k + 1 < N) TW[k + 1] += q * (k === 0 ? 1 : 0.5 + e * 0.5); } }
    const hy = t => { const f = clamp(t, 0, 1) * N, k = Math.min(N - 1, Math.floor(f)), e = f - k; return lerp(TW[k], TW[k + 1], e) - sag(len / N) * 4 * e * (1 - e); };
    const K = new Kit(), put = (k, M) => { k.a.forEach(([q, c]) => K.a.push([q.applyMatrix4(M), c])); k.s.forEach(([q, c]) => K.s.push([q.applyMatrix4(M), c])); };
    for (let n = 1; n < N; n++) { const [x, z] = at(n / N), h = TW[n] - gH(x, z), k = new Kit();   // 原点は索の高さ
      k.cyl(0.5, 0.8, h + 0.1, KC.galv, 0, -h / 2 - 0.45, 0, 14); [0.02, 0.36, 0.7].forEach(t => { const r = lerp(0.8, 0.5, t); k.cyl(r + 0.13, r + 0.13, 0.14, KC.steel, 0, -h - 0.35 + h * t, 0, 14); }); k.cyl(1.5, 1.7, 2.8, KC.conc, 0, -h - 0.9, 0, 12);
      k.box(S * 2 + 0.5, 0.55, 0.5, KC.galv, 0, -0.75, 0); k.cap(S * 2 + 0.3, 0.45, 0, -0.45, 0, 0.14); k.ladder(0, -h + 0.5, -0.9, 0.95);
      [-1, 1].forEach(s => { k.box(0.26, 0.3, 4.2, KC.steel, s * S, -0.42, 0); for (let i = 0; i < 8; i++) k.cyl(0.23, 0.23, 0.14, KC.rub, s * S, -0.23, -1.75 + i * 0.5, 10, 0, Math.PI / 2); k.box(0.5, 0.05, 4.6, KC.steel, s * (S - 0.75), -0.98, 0); k.rail([s * (S - 1), -0.95, -2.2], [s * (S - 1), -0.95, 2.2], 0.95, KC.galv); });
      put(k, new THREE.Matrix4().makeRotationY(ang).setPosition(x, TW[n], z)); }
    // 両端の駅：門形の脚・機械を覆う屋根・乗り場の床・壁の帯窓
    [0, N].forEach(n => { const [x, z] = at(n / N), y0 = gH(x, z), T = TW[n] - y0, o = n ? 1 : -1, k = new Kit(), W = 8.6, L = 17, zc = o * 4.6, by = T + 0.7;
      const lw = (u, v) => Math.min(0, gH(x + u * Math.cos(ang) + v * Math.sin(ang), z - u * Math.sin(ang) + v * Math.cos(ang)) - y0) - 0.6;
      [-6, 6].forEach(v => [-1, 1].forEach(s => { const b0 = lw(s * 3, zc + v); k.box(0.7, by - b0, 0.8, KC.galv, s * 3.1, (by + b0) / 2, zc + v); k.box(1.5, 1.1, 1.6, KC.conc, s * 3.1, b0 + 0.75, zc + v); }));
      k.box(W, 0.35, L, KC.dark, 0, by, zc); k.box(W - 0.2, 2.5, L - 0.2, KC.panel, 0, by + 1.4, zc); [-1, 1].forEach(s => { k.box(0.1, 0.85, L - 1.6, KC.glass, s * (W / 2 - 0.08), by + 1.75, zc); k.box(0.12, 0.26, L - 0.1, ac, s * (W / 2 - 0.06), by + 0.75, zc); for (let i = 1; i < 8; i++) k.box(0.14, 0.9, 0.1, KC.panel, s * (W / 2 - 0.05), by + 1.75, zc - L / 2 + 0.8 + i * (L - 1.6) / 8); });
      [-1, 1].forEach(s => { k.box(W - 1.6, 0.85, 0.1, KC.glass, 0, by + 1.75, zc + s * (L / 2 - 0.07)); k.box(W - 0.1, 0.26, 0.12, ac, 0, by + 0.75, zc + s * (L / 2 - 0.05)); }); k.box(W + 0.5, 0.24, L + 0.5, KC.dark, 0, by + 2.75, zc); k.cap(W + 0.3, L + 0.3, 0, by + 2.85, zc, 0.6);
      k.cyl(S, S, 0.24, KC.yel, 0, T, o * 0.6, 26); k.cyl(S - 0.35, S - 0.35, 0.28, KC.dark, 0, T, o * 0.6, 26); k.cyl(0.4, 0.5, 1.2, KC.steel, 0, T + 0.4, o * 0.6, 14);
      { const d0 = Math.min(lw(-4, zc - 7), lw(4, zc - 7), lw(-4, zc + 7), lw(4, zc + 7)); k.box(W + 1.4, 0.5 - d0, L, KC.conc, 0, (d0 + 0.5) / 2 - 0.05, zc); k.cap(W + 1.3, L - 0.2, 0, 0.42, zc, 0.12); [-1, 1].forEach(s => k.rail([s * (W / 2 + 0.6), 0.5, zc - L / 2 + 0.3], [s * (W / 2 + 0.6), 0.5, zc + L / 2 - 0.3], 1.05, KC.galv)); }
      put(k, new THREE.Matrix4().makeRotationY(ang).setPosition(x, y0, z)); });
    K.into(grp);
    // 索：細い管。遠くでは見えなくなり、太い黒い線にならない
    const rm = R.linkRope || (R.linkRope = new THREE.MeshStandardMaterial({ color: 0x66717a, roughness: 0.55 }));
    const RP = []; [-S, S].forEach(o => { const P = []; for (let i = 0; i <= N * 80; i++) { const t = i / (N * 80), [x, z] = at(t); P.push(new THREE.Vector3(x + px * o, hy(t), z + pz * o)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), N * 96, 0.07, 5), rm); m.userData = { n: N * 96 + 1, sg: 6 }; RP.push(m); grp.add(m); });
    // 客車：行きと帰りに同じ間隔で並べて走らせる
    const n = Math.round(len / 105) * 2, geo = carrierGeo('gondola', { frame: '#5f6b75', acc: '#c8382e', body: '#c8382e', V: {} }); if (!geo) return;
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.25 }), n); im.castShadow = true; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); grp.add(im);
    const gl = R.glass ? new THREE.InstancedMesh(cabinGlass('gondola', {}), R.glass, n) : null; if (gl) { gl.frustumCulled = false; gl.instanceMatrix.setUsage(THREE.DynamicDrawUsage); grp.add(gl); }
    R.links.push({ im, gl, rope: RP, n, len, S, ang, at, hy, px, pz, ph: 0 }); });
  moveLinks(0, true);
}
function moveLinks(dt, force) {
  if (!R.links || !R.links.length) return; const m = _lk.m || (_lk.m = new THREE.Matrix4()), q = _lk.q || (_lk.q = new THREE.Quaternion()), v = _lk.v || (_lk.v = new THREE.Vector3()), s = _lk.s || (_lk.s = new THREE.Vector3(1, 1, 1)), up = _lk.u || (_lk.u = new THREE.Vector3(0, 1, 0));
  if (!force && !dt) return;
  for (const L of R.links) { L.ph = (L.ph + dt * LINKV / (2 * L.len)) % 1; for (let i = 0; i < L.n; i++) { const u = (L.ph + i / L.n) % 1, back = u >= 0.5, t = back ? 2 - u * 2 : u * 2, [x, z] = L.at(t), o = back ? -L.S : L.S; m.compose(v.set(x + L.px * o, L.hy(t), z + L.pz * o), q.setFromAxisAngle(up, L.ang + (back ? Math.PI : 0)), s); L.im.setMatrixAt(i, m); if (L.gl) L.gl.setMatrixAt(i, m); } L.im.instanceMatrix.needsUpdate = true; if (L.gl) L.gl.instanceMatrix.needsUpdate = true; }
}
const _lk = {};
