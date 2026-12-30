/* ================= α6：索道の設備と人の作り込み =================
   駅・支柱・搬器・人を、部品の形から組み直す。動かない部品は 1 つの面のまとまりに焼き込み（Kit）、
   描画の命令を増やさずに細かくする。色は頂点に持たせる */
const KC = { galv: 0xa7b0b6, steel: 0x7f8a92, dark: 0x333c44, conc: 0x9a978f, panel: 0xe4e9ec, seam: 0xb9c2c8, wood: 0x7d5c40, wood2: 0x64482f, snow: 0xf4f8fc, glass: 0x2b3d49, red: 0xc8382e, yel: 0xe8b32c, grn: 0x2a9d63, org: 0xf07a28, rub: 0x20262b };
class Kit {
  constructor() { this.a = []; this.s = []; }
  put(g, hex, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { g = g.index ? g.toNonIndexed() : g; if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); (hex === KC.snow ? this.s : this.a).push([g, hex]); return this; }
  box(w, h, d, hex, x, y, z, ry, rx, rz) { return this.put(new THREE.BoxGeometry(w, h, d), hex, x, y, z, ry, rx, rz); }
  cyl(r0, r1, h, hex, x, y, z, seg = 12, rx = 0, rz = 0) { return this.put(new THREE.CylinderGeometry(r0, r1, h, seg), hex, x, y, z, 0, rx, rz); }
  rod(a, b, r, hex, seg = 6, r2) { const va = new THREE.Vector3(...a), dv = new THREE.Vector3(...b).sub(va), len = dv.length(); if (len < 1e-4) return this; const g = new THREE.CylinderGeometry(r2 == null ? r : r2, r, len, seg, 1).toNonIndexed(); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dv.normalize())); g.translate(va.x, va.y, va.z); (hex === KC.snow ? this.s : this.a).push([g, hex]); return this; }
  /* 屋根に積もった雪：縁を丸め、厚みをむらにする */
  cap(w, d, x, y, z, t = 0.4, ry = 0, rx = 0) { const g = new THREE.BoxGeometry(w, t, d, 8, 2, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w / 2), v = p.getZ(i) / (d / 2), e = Math.max(Math.abs(u), Math.abs(v)), up = p.getY(i) > t * 0.3; if (up) p.setXYZ(i, p.getX(i) * 0.965, p.getY(i) - Math.pow(e, 5) * t * 0.55 + Math.sin(u * 3.1 + x) * Math.cos(v * 2.7 + z) * t * 0.13, p.getZ(i) * 0.965); } g.computeVertexNormals(); return this.put(g, KC.snow, x, y + t / 2, z, ry, rx); }
  /* 手すり：支柱と 2 段の横棒 */
  rail(a, b, h = 1, hex = KC.yel) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(L / 1.6)); for (let k = 0; k <= n; k++) { const q = [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k / n); this.rod(q, [q[0], q[1] + h, q[2]], 0.035, hex, 5); } [h, h * 0.52].forEach(o => this.rod([a[0], a[1] + o, a[2]], [b[0], b[1] + o, b[2]], 0.035, hex, 5)); return this; }
  ladder(x, y0, y1, z, hex = KC.steel) { [-0.22, 0.22].forEach(o => this.rod([x + o, y0, z], [x + o, y1, z], 0.035, hex, 5)); for (let y = y0 + 0.3; y < y1; y += 0.42) this.rod([x - 0.22, y, z], [x + 0.22, y, z], 0.022, hex, 4); return this; }
  /* 格子の柱：4 隅の材と筋交い */
  lattice(w0, w1, h, y0, hex, r = 0.09, bay = 1.7) { const n = Math.max(2, Math.round(h / bay)), P = (k, i) => { const w = w0 + (w1 - w0) * k / n; return [(i === 0 || i === 3 ? -1 : 1) * w / 2, y0 + h * k / n, (i < 2 ? -1 : 1) * w / 2]; }; for (let i = 0; i < 4; i++) { this.rod(P(0, i), P(n, i), r, hex, 5); for (let k = 0; k < n; k++) { const j = (i + 1) % 4; this.rod(P(k, i), P(k + 1, j), r * 0.55, hex, 4); this.rod(P(k + 1, i), P(k + 1, j), r * 0.55, hex, 4); } } return this; }
  into(grp, sh = true) { const mk = (L, m) => { if (!L.length) return; const o = new THREE.Mesh(mergeGeometries(L.map(([g, c]) => paint(g, c))), m); o.castShadow = sh; o.receiveShadow = true; grp.add(o); }; mk(this.a, kitMat()); mk(this.s, capMat()); return this; }
}
const kitMat = () => R.kitMat || (R.kitMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, metalness: 0.12 }));
const capMat = () => R.capMat || (R.capMat = snowLook(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }), 'cap'));   // 雪。夏は見せない
const hexOf = s => typeof s === 'number' ? s : parseInt(String(s).replace('#', ''), 16);
const mixHex = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();

/* まわりの地面の色を拾う（季節や積雪で変わるので、地形の頂点から取る） */
function padTint(X, Z) { const g = R.ground && R.ground.geometry, P = g && g.attributes.position, C = g && g.attributes.color; if (!C) return [0.95, 0.97, 0.99]; let r = [0, 0, 0], n = 0; for (let i = 0; i < P.count; i++) { const dx = P.getX(i) - X, dz = P.getZ(i) - Z; if (dx * dx + dz * dz < 500) { r[0] += C.getX(i); r[1] += C.getY(i); r[2] += C.getZ(i); n++; } } return n ? r.map(v => v / n) : [0.95, 0.97, 0.99]; }
/* 乗り場・降り場の雪の平場：まわりの地面になじませて盛る（板を置かない） */
function snowPad(lg, p, ang, w, d, z0, h) {
  const nx = 18, nz = 22, g = new THREE.PlaneGeometry(w, d, nx, nz).rotateX(-Math.PI / 2), a = g.attributes.position, ca = Math.cos(ang), sa = Math.sin(ang), y0 = gH(p[0], p[1]);
  for (let i = 0; i < a.count; i++) { const lx = a.getX(i), lz = a.getZ(i) + z0, X = p[0] + lx * ca + lz * sa, Z = p[1] - lx * sa + lz * ca, u = Math.abs(a.getX(i)) / (w / 2), v = Math.abs(a.getZ(i)) / (d / 2), k = (1 - smooth(0.34, 0.74, u)) * (1 - smooth(0.36, 0.74, v)), gy = gH(X, Z); a.setXYZ(i, X, lerp(gy - 0.12, Math.max(gy + 0.05, y0 + h), k), Z); }
  { const c = new Float32Array(a.count * 4), q = padTint(p[0], p[1]); for (let i = 0; i < a.count; i++) { const u = (i % (nx + 1)) / nx * 2 - 1, v = Math.floor(i / (nx + 1)) / nz * 2 - 1, e = Math.pow(Math.pow(Math.abs(u), 2.6) + Math.pow(Math.abs(v), 2.6), 1 / 2.6); c.set([q[0], q[1], q[2], 1 - smooth(0.72, 0.98, e)], i * 4); } g.setAttribute('color', new THREE.BufferAttribute(c, 4)); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, R.rampMat || (R.rampMat = groundDetail(new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })))); m.receiveShadow = true; m.renderOrder = 1; lg.add(m);
}

/* 係員の小屋：板張りの壁、三方の窓、戸口、煙突、雪の屋根 */
function opHut(k, g, x, z, ry, wall, label) {
  const hk = new Kit(), w = 3.4, d = 2.8, h = 2.5; hk.box(w + 0.3, 0.5, d + 0.3, KC.conc, 0, 0.05, 0); hk.box(w, h, d, wall, 0, 0.3 + h / 2, 0);
  for (let i = 0; i < 9; i++) { const y = 0.45 + i * 0.27; hk.box(w + 0.03, 0.025, d + 0.03, mixHex(wall, 0x000000, 0.28), 0, y, 0); }
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => hk.box(0.16, h, 0.16, KC.wood2, sx * w / 2, 0.3 + h / 2, sz * d / 2));
  hk.box(2.5, 1.12, 0.1, KC.wood2, 0, 1.85, d / 2 + 0.01); hk.box(0.1, 1.12, 1.9, KC.wood2, -w / 2 - 0.01, 1.85, 0); hk.box(0.95, 2.0, 0.08, KC.wood2, 0.9, 1.3, -d / 2 - 0.02); hk.box(0.8, 1.85, 0.08, mixHex(wall, 0x2a1c12, 0.55), 0.9, 1.25, -d / 2 - 0.05);
  hk.box(w + 1.0, 0.16, d + 1.0, KC.wood2, 0, h + 0.42, 0, 0, 0.09); hk.cap(w + 1.0, d + 1.0, 0, h + 0.5, 0, 0.42, 0, 0.09); hk.cyl(0.11, 0.11, 1.0, KC.dark, -1.1, h + 1.0, -0.6, 8); hk.cyl(0.2, 0.2, 0.08, KC.dark, -1.1, h + 1.52, -0.6, 8);
  const o = new THREE.Group(); hk.into(o); const wm = (W, H2, X, Y, Z, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H2), R.winMat); m.position.set(X, Y, Z); m.rotation.y = r; o.add(m); }; wm(2.3, 0.95, 0, 1.85, d / 2 + 0.07, 0); wm(1.7, 0.95, -w / 2 - 0.07, 1.85, 0, -Math.PI / 2);
  if (label) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6 * 112 / 512), new THREE.MeshStandardMaterial({ map: signTex(label), roughness: 0.6 })); sg.position.set(0, h + 0.05, d / 2 + 0.12); o.add(sg); }
  o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); return o;
}
/* 看板：2 本の柱に板。雪の帽子つき */
function postSign(k, g, x, y, z, w, text, ry) { const h = w * 112 / 512; const c = Math.cos(ry), s = Math.sin(ry); [-1, 1].forEach(sd => k.rod([x + sd * (w / 2 - 0.15) * c, -0.6, z - sd * (w / 2 - 0.15) * s], [x + sd * (w / 2 - 0.15) * c, y + h / 2, z - sd * (w / 2 - 0.15) * s], 0.06, KC.wood2, 6)); k.box(w + 0.16, h + 0.16, 0.1, KC.wood2, x, y, z, ry); k.cap(w + 0.2, 0.3, x, y + h / 2 + 0.08, z, 0.16, ry); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: signTex(text), roughness: 0.6 })); m.position.set(x + Math.sin(ry) * 0.07, y, z + Math.cos(ry) * 0.07); m.rotation.y = ry; g.add(m); }

/* 大車輪：溝のある縁、板のスポーク、軸 */
function bullwheel(k, r, y, z, spoke) { const T = (rr, t, hex, dy) => k.put(new THREE.TorusGeometry(rr, t, 6, 36), hex, 0, y + dy, z, 0, Math.PI / 2); T(r, 0.1, KC.rub, 0); T(r - 0.06, 0.09, KC.steel, 0.14); T(r - 0.06, 0.09, KC.steel, -0.14); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.box(r - 0.45, 0.16, 0.2, spoke, Math.cos(a) * (r * 0.5 + 0.18), y, z - Math.sin(a) * (r * 0.5 + 0.18), a); } k.cyl(0.46, 0.46, 0.75, KC.steel, 0, y, z, 14); k.cyl(0.2, 0.2, 1.4, KC.dark, 0, y + 0.1, z, 10); }

/* 機械カバーの外装：断面の形を押し出し、端を面取りする */
function shell(k, prof, len, x, y, z, hex) { const sh = new THREE.Shape(prof.map(v => new THREE.Vector2(v[0], v[1]))), g = new THREE.ExtrudeGeometry(sh, { depth: len - 0.5, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.22, bevelOffset: -0.22, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(len - 0.5) / 2); k.put(g, hex, x, y, z); }
const arcProf = (w, h, n = 14, pow = 1) => { const P = [[-w / 2, 0]]; for (let i = 0; i <= n; i++) { const a = Math.PI - Math.PI * i / n; P.push([Math.cos(a) * w / 2, Math.pow(Math.sin(a), pow) * h]); } P.push([w / 2, 0]); return P.filter((q, i) => !i || Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]) > 1e-3); };
const boxProf = (w, h, c) => [[-w / 2, 0], [w / 2, 0], [w / 2, h - c], [w / 2 - c, h], [-w / 2 + c, h], [-w / 2, h - c]];
/* 外装の継ぎ目・換気口・点検扉 */
function dress(k, w, h, len, y, z, acc, door) { const n = Math.round(len / 1.5); for (let i = 1; i < n; i++) k.box(w + 0.05, h, 0.03, KC.seam, 0, y + h / 2, z - len / 2 + i * len / n); k.box(w + 0.08, 0.3, len + 0.08, acc, 0, y + 0.28, z);
  [-1, 1].forEach(s => { for (let i = 0; i < 5; i++) k.box(0.06, 0.07, 1.1, KC.dark, s * (w / 2 + 0.03), y + h * 0.5 + i * 0.13, z - len * 0.24); }); if (door) k.box(0.06, h * 0.68, 0.8, KC.steel, w / 2 + 0.03, y + h * 0.42, z + len * 0.22); }

/* 固定循環式（ペア・トリプル・固定クワッド）と T バーの駅。形はメーカーごと：2col／kama／cover／old */
function fixedHead(lg, g, d, cf, p, ang, top, T) {
  const k = new Kit(), S = cf.sep, V = d.L.V || {}, tb = d.ty === 'tbar', fx = V.fx || 'old', acc = hexOf(d.L.acc), W = S * 2 + 1.5, hy = T + 0.55, big = !top && !tb;
  if (fx === '2col') { [-1.25, 1.25].forEach(z => { k.box(0.85, T + 0.5, 0.75, KC.galv, 0, (T + 0.5) / 2 - 0.5, z); k.box(1.25, 0.18, 1.15, KC.steel, 0, 0.12, z); k.cyl(0.95, 1.15, 0.9, KC.conc, 0, -0.35, z, 14); }); k.box(0.6, 0.5, 2.2, KC.galv, 0, T * 0.52, 0); }
  else if (fx === 'kama') { [-1, 1].forEach(s => { k.rod([-0.75, -0.5, s * 2.5], [-0.35, hy, s * 1.7], 0.24, KC.galv, 8); k.rod([0.75, -0.5, s * 2.5], [0.35, hy, s * 1.7], 0.24, KC.galv, 8); k.rod([-0.6, T * 0.5, s * 2.1], [0.6, T * 0.5, s * 2.1], 0.12, KC.galv, 6); k.box(2.3, 0.7, 1.1, KC.conc, 0, -0.2, s * 2.5); }); }
  else if (fx === 'cover') { k.cyl(0.55, 0.8, T + 0.6, KC.galv, 0, T / 2 - 0.2, 0, 18); k.cyl(1.2, 1.4, 0.8, KC.conc, 0, -0.2, 0, 18); k.cyl(0.95, 0.95, 0.14, KC.steel, 0, 0.26, 0, 18); }
  else { k.lattice(tb ? 1.7 : 2.6, tb ? 1.3 : 2.1, T + 0.2, -0.3, KC.galv, tb ? 0.08 : 0.11, 1.5); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => k.box(0.8, 0.7, 0.8, KC.conc, a * (tb ? 0.85 : 1.3), -0.25, b * (tb ? 0.85 : 1.3))); }
  k.box(W * 0.62, 0.3, 3.2, KC.steel, 0, T + 0.42, 0); bullwheel(k, S, T, 0, top ? KC.yel : KC.panel);
  if (!top) { // 山麓：原動機と緊張装置の機械室
    const len = fx === 'kama' ? 6 : fx === 'cover' ? 6.4 : 5.4, z = -0.6, h = tb ? 1.5 : 2;
    if (fx === 'kama') { shell(k, arcProf(W, 2.5), len, 0, hy, z, KC.panel); k.box(W + 0.06, 0.28, len + 0.06, acc, 0, hy + 0.2, z); for (let i = 1; i < 4; i++) k.put(new THREE.TorusGeometry(1, 0.012, 4, 24, Math.PI).scale(W / 2 + 0.02, 2.52, 3), KC.seam, 0, hy, z - len / 2 + i * len / 4); k.cap(W * 0.62, len * 0.96, 0, hy + 2.2, z, 0.5); }
    else if (fx === 'cover') { k.put(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(W / 2 + 0.5, 1.9, len / 2), KC.panel, 0, hy + 0.1, z); k.put(new THREE.CylinderGeometry(1, 1, 0.34, 32).scale(W / 2 + 0.54, 1, len / 2 + 0.04), acc, 0, hy + 0.15, z); k.put(new THREE.SphereGeometry(1, 20, 6, 0, Math.PI * 2, 0, Math.PI * 0.27).scale(W / 2 + 0.55, 2.08, len / 2 + 0.08), KC.snow, 0, hy + 0.12, z); }
    else { shell(k, boxProf(W, h, 0.35), len, 0, hy, z, KC.panel); dress(k, W, h * 0.8, len, hy, z, acc, true); k.cap(W - 0.3, len - 0.1, 0, hy + h - 0.04, z, 0.45); }
    if (big) { const px = W / 2 + 0.55; k.box(0.9, 0.08, len - 0.4, KC.steel, px, hy - 0.02, z); k.rail([px + 0.42, hy, z - len / 2 + 0.3], [px + 0.42, hy, z + len / 2 - 0.3]); [-0.38, 0.38].forEach(t => k.rod([px, hy - 0.05, z + t * len], [0.5, T - 1.1, z + t * len * 0.5], 0.07, KC.galv, 5)); k.ladder(px, -0.3, hy, z - len / 2 + 0.1);
      k.rod([-0.55, T - 0.7, 1.6], [-0.55, T - 0.7, 4.2], 0.16, KC.steel, 10); k.rod([-0.55, T - 0.7, 4.0], [-0.55, T - 0.7, 5.1], 0.08, KC.panel, 8); k.cyl(0.5, 0.5, 1.2, acc, 0.7, hy + h * 0.3, z - len / 2 - 0.35, 14, Math.PI / 2); }
  } else { // 山頂：折り返し。大車輪の上に小さな覆い、作業台
    shell(k, fx === 'kama' ? arcProf(1.8, 0.9, 8) : boxProf(1.8, 0.75, 0.2), 3.0, 0, T + 0.55, 0, fx === 'old' ? KC.steel : KC.panel); k.box(1.84, 0.16, 3.02, acc, 0, T + 0.68, 0); k.cap(1.7, 2.9, 0, T + (fx === 'kama' ? 1.35 : 1.27), 0, 0.3);
    if (!tb) { k.ladder(0, -0.3, T + 0.4, fx === '2col' ? 1.75 : 1.4); [-1, 1].forEach(s => { k.box(0.5, 0.06, 2.2, KC.steel, s * 0.85, T - 0.75, 0); }); } }
  // 乗る線・待つ線、係員の小屋、柵、看板
  const lane = tb ? 1.8 : S * 1.25 + 0.4, lx = -S;
  if (!top) { k.box(lane + 1.4, 0.05, 0.3, KC.red, lx, 0.36, 0.9); k.box(lane + 1.4, 0.05, 0.22, KC.grn, lx, 0.36, -3.0); snowPad(lg, p, ang, S * 2 + 13, 24, 1, 0.32); opHut(k, g, S + 4.6, 1.4, -Math.PI / 2, 0x9c4a3a, '乗り場');
    [-1, 1].forEach(s => { const X = lx + s * (lane / 2 + 1.1), Z = [-10, -7.6, -5.2, -2.8]; Z.forEach((z, i) => { k.rod([X, -0.3, z], [X, 1.25, z], 0.05, KC.org, 6); k.cyl(0.09, 0.09, 0.1, KC.panel, X, 1.28, z, 8); if (i) { let a = [X, 1.1, Z[i - 1]]; for (let q = 1; q <= 5; q++) { const t = q / 5, b = [X, 1.1 - Math.sin(t * Math.PI) * 0.18, Z[i - 1] + (z - Z[i - 1]) * t]; k.rod(a, b, 0.022, KC.yel, 4); a = b; } } }); });
    postSign(k, g, lx - lane / 2 - 2.6, 2.4, 0.4, 2.6, 'リフトのりば', Math.PI); }
  else { snowPad(lg, p, ang, S * 2 + 14, 26, 3, 0.26); k.box(lane + 1.2, 0.05, 0.3, KC.grn, lx, 0.3, -0.9); opHut(k, g, S + 4.8, 1.6, -Math.PI / 2, 0x4f6a5a, '降り場'); postSign(k, g, lx - lane / 2 - 1.9, 2.6, -2.2, 3.0, 'ここで降りる', Math.PI);
    if (!tb) { const nz = -7.4, ny = gH(p[0] + Math.sin(ang) * nz, p[1] + Math.cos(ang) * nz) - gH(p[0], p[1]); [-1, 1].forEach(s => { k.rod([lx + s * 1.9, ny - 0.6, nz], [lx + s * 1.9, -0.35, nz], 0.07, KC.steel, 6); k.rod([lx + s * 1.9, -0.35, nz], [lx + s * 1.9, -0.1, -3.2], 0.05, KC.steel, 6); }); for (let q = 0; q <= 8; q++) k.rod([lx - 1.9, lerp(-0.35, -0.1, q / 8), lerp(nz, -3.2, q / 8)], [lx + 1.9, lerp(-0.35, -0.1, q / 8), lerp(nz, -3.2, q / 8)], 0.018, KC.org, 3); for (let q = 0; q <= 7; q++) k.rod([lx - 1.9 + q * 3.8 / 7, -0.35, nz], [lx - 1.9 + q * 3.8 / 7, -0.1, -3.2], 0.018, KC.org, 3); }
    [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) { const X = s * (S + 3.2 + i * 0.5), z = 2.2 + i * 2.6; if (s > 0 && i < 2) continue; k.rod([X, -0.8, z], [X, 1.2, z], 0.045, KC.org, 5); } }); }
  k.into(g);
}
/* 自動循環式（クワッド・6 人乗り）の駅。覆いの形はメーカーごと：uni／poma／pinin／dline */
function detStation(lg, g, d, cf, p, ang, top, T) {
  const oz = top ? -7 : 2; { const q = new THREE.Group(); q.position.z = oz; g.add(q); g = q; }   // 覆いは索の側へ延ばす（山頂の斜面にもぐらないように）
  const k = new Kit(), S = cf.sep, acc = hexOf(d.L.acc), dt = (d.L.V || {}).dt || 'uni', W = S * 2 + 4.4, len = 24, by = T + 0.75, sg = top ? -1 : 1, dark = dt === 'dline' ? 0x46515a : KC.panel;
  // 門形の脚・横梁・基礎
  [-6.6, 5.2].forEach(z => { [-1, 1].forEach(s => { k.box(0.7, by + 0.6, 0.95, KC.galv, s * 0.95, (by + 0.6) / 2 - 0.6, z); k.box(1.3, 0.8, 1.7, KC.conc, s * 0.95, -0.25, z); }); k.box(W - 1.6, 0.55, 0.7, KC.galv, 0, by - 0.1, z); k.box(1.4, 0.45, 0.6, KC.galv, 0, by * 0.5, z); });
  // 搬器を送る馬蹄形の軌道とタイヤの列
  const zE = -sg * (len / 2 - S - 1.2); [-1, 1].forEach(s => { k.box(0.16, 0.26, len - S * 2 - 2, KC.dark, s * S, by - 0.32, sg * (S + 0.2) * 0.5); for (let i = 0; i < 17; i++) k.cyl(0.24, 0.24, 0.12, KC.rub, s * (S - 0.28), by - 0.12, -len / 2 + 2 + i * 1.22, 10, 0, Math.PI / 2); }); k.put(new THREE.TorusGeometry(S, 0.12, 6, 20, Math.PI), KC.dark, 0, by - 0.32, zE, 0, sg > 0 ? -Math.PI / 2 : Math.PI / 2);
  bullwheel(k, S, T, sg * (len / 2 - S - 2.4) * -0.2, KC.yel); k.box(W - 0.5, 0.12, len - 0.8, KC.dark, 0, by + 0.12, 0);
  const y0 = by + 0.18; let hTop = 3;
  if (dt === 'dline') { hTop = 3.1; shell(k, boxProf(W, hTop, 0.5), len, 0, y0, 0, dark); k.box(W + 0.06, 0.14, len + 0.06, acc, 0, y0 + 0.4, 0); k.cap(W - 0.9, len - 0.8, 0, y0 + hTop - 0.03, 0, 0.4); }
  else if (dt === 'poma') { hTop = 2.7; const P = [[-len / 2, 0], [len / 2, 0], [len / 2 - 0.3, 0.9], [len / 2 - 2.6, hTop], [-len / 2 + 2.6, hTop], [-len / 2 + 0.3, 0.9]], g2 = new THREE.ExtrudeGeometry(new THREE.Shape(P.map(v => new THREE.Vector2(v[0], v[1]))), { depth: W - 0.6, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.25, bevelOffset: -0.25, bevelSegments: 2 }); g2.translate(0, 0, -(W - 0.6) / 2); g2.rotateY(Math.PI / 2); k.put(g2, KC.panel, 0, y0, 0); k.box(W + 0.06, 0.42, len - 0.5, acc, 0, y0 + 0.5, 0); k.cap(W - 0.6, len - 5.4, 0, y0 + hTop - 0.03, 0, 0.42); }
  else if (dt === 'pinin') { hTop = 3.2; const g2 = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(W / 2 + 0.3, hTop, len / 2 + 0.8); { const a = g2.attributes.position; for (let i = 0; i < a.count; i++) { const z = a.getZ(i) / (len / 2 + 0.8); a.setX(i, a.getX(i) * (1 + 0.16 * z * z)); a.setY(i, a.getY(i) * (1 + 0.12 * z)); } g2.computeVertexNormals(); } k.put(g2, KC.panel, 0, y0, 0); k.put(new THREE.CylinderGeometry(1, 1, 0.3, 40).scale(W / 2 + 0.36, 1, len / 2 + 0.86), acc, 0, y0 + 0.1, 0); k.put(new THREE.SphereGeometry(1, 28, 6, 0, Math.PI * 2, 0, Math.PI * 0.25).scale(W / 2 + 0.36, hTop + 0.17, len / 2 + 0.9), KC.snow, 0, y0 + 0.02, 0); }
  else { hTop = 2.9; shell(k, arcProf(W, hTop, 16, 0.55), len, 0, y0, 0, KC.panel); k.box(W + 0.06, 0.4, len + 0.04, acc, 0, y0 + 0.4, 0); k.cap(W * 0.7, len - 0.7, 0, y0 + hTop - 0.1, 0, 0.42); }
  if (dt !== 'pinin') { const n = 9; for (let i = 1; i < n; i++) { const z = -len / 2 + i * len / n; if (dt === 'poma' && (i < 2 || i > n - 2)) continue; [-1, 1].forEach(s => k.box(0.05, hTop * (dt === 'uni' ? 0.55 : 0.78), 0.035, KC.seam, s * (W / 2 + 0.02), y0 + hTop * 0.34, z)); } [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) k.box(0.05, 0.07, 1.5, KC.dark, s * (W / 2 + 0.02), y0 + 0.9 + i * 0.12, -len * 0.3); }); }
  // 点検の歩廊と階段はしご
  const px = W / 2 + 0.6; k.box(0.95, 0.08, len * 0.7, KC.steel, px, y0 - 0.08, -1.2); k.rail([px + 0.45, y0 - 0.04, -1.2 - len * 0.35], [px + 0.45, y0 - 0.04, -1.2 + len * 0.35]); k.ladder(px, -0.3, y0, -1.2 - len * 0.35 + 0.3); [-0.3, 0, 0.3].forEach(t => k.rod([px + 0.2, y0 - 0.1, -1.2 + t * len], [W / 2 - 1.4, T - 0.6, -1.2 + t * len], 0.06, KC.galv, 5));
  // ガラスの帯（夜は明かり）
  if (dt !== 'pinin') [-1, 1].forEach(s => { const gm = new THREE.Mesh(new THREE.PlaneGeometry(len * (dt === 'dline' ? 0.86 : 0.42), dt === 'dline' ? 1.35 : 0.8), stGlassMat()); gm.rotation.y = s * Math.PI / 2; gm.position.set(s * (W / 2 + 0.05), y0 + (dt === 'dline' ? 1.55 : 1.35), dt === 'dline' ? 0 : len * 0.18); g.add(gm); });
  const lx = -S, lane = (CHN[d.ty] || 4) * 0.82 + 1.2; snowPad(lg, p, ang, W + 15, 38, oz + (top ? 3 : 1), 0.26);
  if (!top) { k.box(lane + 0.6, 0.05, 0.32, KC.red, lx, 0.3, 6.4); k.box(lane + 0.6, 0.05, 0.24, KC.grn, lx, 0.3, 1.6); const n = CHN[d.ty] || 4; for (let i = 0; i <= n; i++) { const X = lx - lane / 2 + i * lane / n; k.box(0.22, 1.15, 0.9, KC.dark, X, 0.7, -1.2); k.box(0.24, 0.12, 0.5, KC.grn, X, 1.34, -1.2); if (i < n) k.rod([X + 0.1, 0.95, -0.9], [X + lane / n - 0.12, 0.95, -0.9], 0.03, acc, 5); }
    opHut(k, g, W / 2 + 3.6, 7, -Math.PI / 2, 0x3f5666, '乗り場'); postSign(k, g, lx - lane / 2 - 2.4, 2.7, -1.2, 3.2, 'リフトのりば', Math.PI); }
  else { k.box(lane + 0.4, 0.05, 0.3, KC.grn, lx, 0.3, -5.6); opHut(k, g, W / 2 + 3.6, -4, -Math.PI / 2, 0x3f5666, '降り場'); postSign(k, g, lx - lane / 2 - 2.2, 2.8, -8.4, 3.2, 'ここで降りる', Math.PI); }
  k.into(g);
}

/* 支柱：亜鉛めっきの鋼管、腕、受索輪の列、作業台、吊り上げ枠、はしご、番号札 */
function numTex() { if (R.numTx) return R.numTx; const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); for (let i = 0; i < 64; i++) { const x = i % 8 * 64, y = (i >> 3) * 64; g.fillStyle = '#f2f5f7'; g.fillRect(x, y, 64, 64); g.strokeStyle = '#24313a'; g.lineWidth = 4; g.strokeRect(x + 4, y + 4, 56, 56); g.fillStyle = '#18242c'; g.font = '700 38px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i, x + 32, y + 34); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return R.numTx = t; }
function buildTowers(lg, d, cf, ang) {
  const all = [], caps = [], nums = [], ty = d.ty, V = d.L.V || {}, S = cf.sep, tb = ty === 'tbar', cab = ty === 'gondola' || ty === 'gondola10', rw = ty === 'ropeway', acc = hexOf(d.L.acc);
  cf.tw.forEach((tw, n) => { if (n === 0 || n === cf.NT) return; const h = tw.top - tw.g, k = new Kit(), arm = -0.62, r0 = cab ? 0.75 : tb ? 0.28 : 0.52, r1 = cab ? 0.5 : tb ? 0.2 : 0.34;   // 原点は索の高さ
    if (ty === 'rope') { k.rod([0, -h - 0.5, 0], [0, 0.2, 0], 0.11, V.tw === 'wood' ? KC.wood : KC.galv, 8, 0.09); k.box(S * 2 + 0.3, 0.14, 0.14, V.tw === 'wood' ? KC.wood : KC.galv, 0, 0.12, 0); [-1, 1].forEach(s => k.cyl(0.14, 0.14, 0.07, KC.rub, s * S, 0.0, 0, 10, 0, Math.PI / 2)); }
    else if (rw) { k.lattice(6.2, 2.4, h - 0.6, -h - 0.4, KC.galv, 0.2, 3.2); k.box(7.4, 0.9, 7.4, KC.conc, 0, -h - 0.1, 0); k.box(S * 2 + 3, 0.8, 1.5, KC.galv, 0, -0.9, 0); [-1, 1].forEach(s => { k.box(1.2, 0.4, 6.4, KC.steel, s * S, -0.36, 0); for (let i = 0; i < 9; i++) k.cyl(0.3, 0.3, 0.2, KC.rub, s * S, -0.18, -2.8 + i * 0.7, 10, 0, Math.PI / 2); k.rail([s * (S + 1.6), -0.5, -2.6], [s * (S + 1.6), -0.5, 2.6]); }); k.ladder(0, -h, -1, 1.9); k.cap(S * 2 + 2.6, 1.4, 0, -0.5, 0, 0.3); }
    else { const kind = V.tw || 'tube';
      if (kind === 'pyr') { k.put(new THREE.CylinderGeometry(r1 * 1.25, r0 * 1.7, h + 0.2, 4, 1).rotateY(Math.PI / 4), KC.galv, 0, -h / 2 - 0.35, 0); [0.25, 0.5, 0.75].forEach(t => k.put(new THREE.CylinderGeometry(1, 1, 0.07, 4).rotateY(Math.PI / 4).scale(lerp(r0 * 1.7, r1 * 1.25, t) + 0.03, 1, lerp(r0 * 1.7, r1 * 1.25, t) + 0.03), KC.steel, 0, -h - 0.45 + h * t, 0)); }
      else if (kind === 'truss') k.lattice(r0 * 3.2, r1 * 2.6, h - 0.5, -h - 0.2, KC.galv, 0.085, 1.4);
      else if (kind === 'wood') { [-0.5, 0.5].forEach(x => k.rod([x * 1.5, -h - 0.5, 0], [x, 0.4, 0], 0.17, KC.wood, 8, 0.13)); [-h * 0.75, -h * 0.4].forEach((y, i) => k.rod([-0.75, y - 0.9, 0], [0.72, y + 0.9, 0], 0.07, KC.wood2, 6)); }
      else { k.cyl(r1, r0, h + 0.1, KC.galv, 0, -h / 2 - 0.35, 0, 16); [0.02, 0.36, 0.7].forEach(t => { const r = lerp(r0, r1, t); k.cyl(r + 0.13, r + 0.13, 0.12, KC.steel, 0, -h - 0.3 + h * t, 0, 16); }); }
      k.cyl(r0 * 1.9, r0 * 2.2, 1.1, KC.conc, 0, -h - 0.15, 0, 14); k.put(new THREE.SphereGeometry(1, 14, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(r0 * 3.4, 0.55, r0 * 3.4), KC.snow, 0, -h + 0.02, 0);
      // 腕：根元が太く先が細い箱桁
      const aw = S - 0.24, g2 = new THREE.BoxGeometry(aw * 2, 0.42, 0.42, 6, 1, 1), a = g2.attributes.position; for (let i = 0; i < a.count; i++) { const u = Math.abs(a.getX(i)) / aw; if (a.getY(i) < 0) a.setY(i, a.getY(i) * lerp(V.arm === 'trap' ? 3.4 : 1.7, 0.7, Math.pow(u, V.arm === 'trap' ? 0.55 : 1))); a.setZ(i, a.getZ(i) * lerp(1.25, 0.8, u)); } g2.computeVertexNormals(); k.put(g2, KC.galv, 0, arm, 0); k.cap(aw * 1.9, 0.42, 0, arm + 0.2, 0, 0.13);
      const nW = tb ? 2 : cab ? 8 : 6, pt = tb ? 0.55 : 0.5, wr = tb ? 0.18 : 0.23; [-1, 1].forEach(s => { const L = nW * pt; k.box(0.09, 0.2, L, KC.steel, s * (S - 0.13), -0.36, 0); for (let i = 0; i < nW; i += 2) k.box(0.07, 0.16, pt * 1.5, KC.dark, s * (S - 0.2), -0.28, -L / 2 + pt * (i + 1)); for (let i = 0; i < nW; i++) { const z = -L / 2 + pt * (i + 0.5); k.cyl(wr, wr, 0.11, KC.rub, s * S, -0.08 - wr, z, 12, 0, Math.PI / 2); k.cyl(wr * 0.55, wr * 0.55, 0.13, KC.panel, s * S, -0.08 - wr, z, 8, 0, Math.PI / 2); }
        if (!tb) { const gx = s * (S - 0.72); k.box(0.52, 0.05, L + 0.7, KC.steel, gx, arm - 0.18, 0); k.rail([gx - s * 0.24, arm - 0.16, -L / 2 - 0.3], [gx - s * 0.24, arm - 0.16, L / 2 + 0.3], 0.95, KC.galv); } });
      if (!tb) { const fw = S * 0.62; [-1, 1].forEach(s => k.rod([s * fw * 0.55, arm + 0.1, 0], [s * fw, 1.35, 0], 0.075, KC.galv, 6)); k.box(S * 2 + 0.5, 0.17, 0.15, KC.galv, 0, 1.42, 0); k.cap(S * 2 + 0.4, 0.17, 0, 1.5, 0, 0.09); k.ladder(0, -h + 0.5, arm - 0.1, r0 + 0.16); }
      nums.push([tw, n, h]); }
    const m = new THREE.Matrix4().makeRotationY(ang).setPosition(tw.x, tw.top, tw.z); k.a.forEach(([g, c]) => all.push([g.applyMatrix4(m), c])); k.s.forEach(([g, c]) => caps.push([g.applyMatrix4(m), c]));
    if (ty !== 'rope' && !rw) { const lamp = new THREE.Mesh(R.lampG || (R.lampG = new THREE.SphereGeometry(0.2, 8, 6)), R.lampMat); lamp.position.set(tw.x, tw.top + (tb ? 0.3 : 1.72), tw.z); lg.add(lamp); } });
  const fin = new Kit(); fin.a = all; fin.s = caps; fin.into(lg);
  if (nums.length) { const G2 = nums.map(([tw, n, h]) => { const g = new THREE.PlaneGeometry(0.95, 0.95), uv = g.attributes.uv, i = n % 64; for (let q = 0; q < uv.count; q++) uv.setXY(q, (i % 8 + uv.getX(q)) / 8, 1 - ((i >> 3) + 1 - uv.getY(q)) / 8); g.rotateY(Math.PI).translate(0, -h * 0.42, -(cab ? 0.72 : tb ? 0.34 : 0.56)).applyMatrix4(new THREE.Matrix4().makeRotationY(ang).setPosition(tw.x, tw.top, tw.z)); return g.toNonIndexed(); }); const m = new THREE.Mesh(mergeGeometries(G2), R.numMat || (R.numMat = new THREE.MeshStandardMaterial({ map: numTex(), roughness: 0.6 }))); lg.add(m); }
}

/* いす：吊り金具の先に、管を曲げた枠・座面・背もたれ・安全バー・足置き */
function chairParts(B, SEG, HANG, n, det, V, fr, ac) {
  const w = n * 0.82 + 0.3, hw = w / 2, seat = det ? ac : 0x3a4650, r = det ? 0.055 : 0.042;
  B(det ? 0.42 : 0.24, det ? 0.36 : 0.24, det ? 0.95 : 0.5, 0, 0, 0, 0x39434b); B(det ? 0.3 : 0.18, 0.12, det ? 1.15 : 0.62, 0, 0.2, 0, 0xa7b0b6); HANG(det ? 0.07 : 0.05, -2.45);
  SEG([-hw - 0.06, -2.45, -0.42], [hw + 0.06, -2.45, -0.42], r * 1.25, fr); SEG([0, -2.45, -0.3], [0, -2.45, -0.42], r * 1.3, fr);
  [-1, 1].forEach(s => { const x = s * (hw + 0.06); SEG([x, -2.45, -0.42], [x, -3.72, -0.46], r, fr); SEG([x, -3.72, -0.46], [x, -3.96, -0.3], r, fr); SEG([x, -3.96, -0.3], [x, -3.96, 0.44], r, fr); SEG([x, -3.34, -0.45], [x, -3.38, 0.3], r, fr); SEG([x, -3.38, 0.3], [x, -3.96, 0.4], r * 0.85, fr); B(0.09, 0.05, 0.6, x, -3.33, -0.05, 0x20262b); });
  if (det) { B(w, 0.15, 0.82, 0, -3.88, 0.04, seat); B(w, 0.1, 0.2, 0, -3.84, 0.44, seat); B(w, 0.72, 0.13, 0, -3.36, -0.42, seat, -0.12); B(w * 0.98, 0.3, 0.1, 0, -2.88, -0.46, seat, -0.12); for (let z = 1; z < n; z++) { B(0.035, 0.02, 0.8, -hw + z * w / n, -3.795, 0.04, 0x20262b); B(0.035, 0.7, 0.02, -hw + z * w / n, -3.36, -0.345, 0x20262b, -0.12); } }
  else { for (let i = 0; i < 5; i++) B(w, 0.045, 0.13, 0, -3.9, -0.28 + i * 0.16, seat); for (let i = 0; i < 3; i++) B(w, 0.13, 0.035, 0, -3.55 + i * 0.2, -0.45, seat, -0.1); }
  if (V.hood === 'split') for (let z = 1; z < n; z++) B(0.05, 0.42, 0.72, -hw + z * w / n, -3.62, 0.05, fr);
  // 安全バーと足置き（乗っている間は下ろした形）
  if (n >= 2) { SEG([-hw + 0.02, -3.18, 0.55], [hw - 0.02, -3.18, 0.55], r * 0.8, 0xe8b32c); [-1, 1].forEach(s => { SEG([s * (hw - 0.02), -3.18, 0.55], [s * (hw + 0.05), -2.75, -0.42], r * 0.8, 0xe8b32c); SEG([s * (hw * 0.5), -3.18, 0.55], [s * (hw * 0.5), -4.42, 0.86], r * 0.7, fr); SEG([s * (hw * 0.5) - 0.34, -4.42, 0.86], [s * (hw * 0.5) + 0.34, -4.42, 0.86], r * 0.8, fr); }); }
}

/* ---------- 人：上着・手袋・ゴーグル・靴・板まで形にする ---------- */
const liteQ = () => QUAL === 'xs' || QUAL === 'lo';
/* 画質を変えたとき、人の形の細かさも入れ替える */
function swapPeople() { if (!R.ppl || R.pplLite === liteQ()) return; R.pplLite = liteQ(); for (const kind in R.ppl) { const g = poseGeos(kind); for (const k in g) { const o = R.ppl[kind][k]; o.geometry.dispose(); o.geometry = g[k]; } } }
function poseGeos(kind, lite) {
  const Lt = lite || liteQ(), n = (a, b) => Lt ? b : a, Q = { J: [], P: [], H: [], S: [], G: [], LL: [] }, WH = 0xffffff;
  const add = (k, g, c = WH, f) => { g = g.index ? g.toNonIndexed() : g; if (f) f(g); Q[k].push([g, c]); };
  const limb = (k, a, b, r0, r1, c, seg = n(7, 4)) => { const va = new THREE.Vector3(...a), dv = new THREE.Vector3(...b).sub(va), L = dv.length(), g = new THREE.CapsuleGeometry(1, 1, n(2, 1), seg), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = clamp(y + 0.5, 0, 1), r = lerp(r0, r1, t), cy = y > 0.5 ? L + (y - 0.5) * r : y < -0.5 ? (y + 0.5) * r : t * L; p.setXYZ(i, p.getX(i) * r, cy, p.getZ(i) * r); } g.computeVertexNormals(); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dv.normalize())); g.translate(...a); add(k, g, c); };
  const body = (hx, hy, hz, lean, skirt = 1) => { const M = new THREE.Matrix4().makeRotationX(lean).setPosition(hx, hy, hz), at = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(M).toArray(), prof = [[0.0, -0.1], [0.2, -0.1], [0.215 * skirt, -0.06], [0.2, 0.08], [0.205, 0.24], [0.225, 0.38], [0.205, 0.5], [0.13, 0.575], [0.085, 0.6], [0.09, 0.66], [0, 0.66]].map(v => new THREE.Vector2(...v));
    add('J', new THREE.LatheGeometry(prof, n(12, 7)), WH, g => { g.scale(1.12, 1, 0.78); g.applyMatrix4(M); }); add('J', new THREE.CylinderGeometry(0.222, 0.222, 0.05, n(12, 7), 1, true), 0x8c949a, g => { g.scale(1.12, 1, 0.78); g.translate(0, 0.15, 0); g.applyMatrix4(M); }); add('J', new THREE.TorusGeometry(0.1, 0.045, n(5, 3), n(10, 6)), 0xdfe4e8, g => { g.rotateX(Math.PI / 2); g.translate(0, 0.62, -0.015); g.applyMatrix4(M); });
    const hd = at(0, 0.8, 0.05), nod = new THREE.Matrix4().makeRotationX(lean * 0.35).setPosition(...hd);
    add('S', new THREE.SphereGeometry(0.118, n(10, 6), n(8, 5)), WH, g => { g.scale(0.92, 1.1, 1); g.applyMatrix4(nod); }); add('H', new THREE.SphereGeometry(0.152, n(14, 8), n(7, 4), 0, Math.PI * 2, 0, Math.PI * 0.56), WH, g => { g.scale(0.95, 1.02, 1.08); g.translate(0, 0.035, -0.012); g.applyMatrix4(nod); }); add('H', new THREE.TorusGeometry(0.147, 0.013, 3, n(14, 6)), 0x5a636a, g => { g.rotateX(Math.PI / 2); g.scale(0.95, 1, 1.08); g.translate(0, 0.012, -0.012); g.applyMatrix4(nod); });
    add('H', new THREE.SphereGeometry(0.137, n(10, 5), n(3, 2), Math.PI * 0.2, Math.PI * 0.6, Math.PI * 0.42, Math.PI * 0.2), 0x20303c, g => { g.scale(1, 1, 1.1); g.applyMatrix4(nod); }); return at; };
  const boot = (k, x, y, z) => { add(k, new THREE.BoxGeometry(0.13, 0.27, 0.17), 0x3b434a, g => { g.rotateX(0.18); g.translate(x, y + 0.17, z - 0.02); }); add(k, new THREE.BoxGeometry(0.125, 0.11, 0.33), 0x2a3137, g => g.translate(x, y + 0.075, z + 0.05)); };
  const ski = (x, y, z, L = 1.72, up = 0) => { const g = new THREE.BoxGeometry(0.095, 0.028, L, 1, 1, n(9, 3)), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getZ(i) / (L / 2); if (t > 0.78) { p.setY(i, p.getY(i) + Math.pow((t - 0.78) / 0.22, 1.7) * 0.13); p.setX(i, p.getX(i) * (1 - (t - 0.78) * 1.6)); } else p.setX(i, p.getX(i) * (0.82 + 0.18 * t * t)); } g.computeVertexNormals(); add('G', g, WH, q => { if (up) q.rotateX(up); q.translate(x, y, z); }); if (!up) add('G', new THREE.BoxGeometry(0.075, 0.05, 0.34), 0x4a5259, q => q.translate(x, y + 0.035, z - 0.05)); };
  const glove = 0x2b3238;
  if (kind === 'ski') { const at = body(0, 0.84, -0.04, 0.42, 1.2);
    [-1, 1].forEach(s => { const sh = at(s * 0.225, 0.47, 0), el = [s * 0.37, 1.02, 0.3], ha = [s * 0.36, 0.98, 0.54]; limb('J', sh, el, 0.082, 0.066); limb('J', el, ha, 0.066, 0.055); add('J', new THREE.SphereGeometry(0.062, n(7, 4), n(5, 3)), glove, g => g.translate(ha[0], ha[1], ha[2] + 0.04)); limb('G', [ha[0], ha[1] + 0.1, ha[2] + 0.04], [s * 0.44, 0.03, -0.12], 0.011, 0.009, 0xb9c2c8, 4); add('G', new THREE.CylinderGeometry(0.042, 0.042, 0.012, 7), 0x39434b, g => g.translate(s * 0.436, 0.12, -0.06));
      limb('P', [s * 0.1, 0.84, -0.06], [s * 0.145, 0.5, 0.24], 0.118, 0.092); limb('P', [s * 0.145, 0.5, 0.24], [s * 0.145, 0.27, 0.05], 0.092, 0.088); boot('G', s * 0.145, 0.03, 0.04); ski(s * 0.145, 0.018, 0.12); });
  } else if (kind === 'stand') { const at = body(0, 0.93, 0, 0.03); [-1, 1].forEach(s => { const sh = at(s * 0.22, 0.47, 0), el = [s * 0.31, 1.13, -0.02], ha = s > 0 ? [0.33, 1.12, 0.2] : [-0.31, 0.9, 0.07]; limb('J', sh, el, 0.08, 0.064); limb('J', el, ha, 0.064, 0.054); add('J', new THREE.SphereGeometry(0.06, n(7, 4), n(5, 3)), glove, g => g.translate(...ha)); });
    limb('P', [-0.06, 0.88, 0], [0.06, 0.88, 0], 0.135, 0.135); [0.33, 0.4].forEach((x, i) => { const g = new THREE.BoxGeometry(0.09, 1.7, 0.028, 1, n(8, 3), 1), p = g.attributes.position; for (let q = 0; q < p.count; q++) { const t = p.getY(q) / 0.85; if (t > 0.78) p.setZ(q, p.getZ(q) + (i ? 1 : -1) * Math.pow((t - 0.78) / 0.22, 1.7) * 0.1); } g.computeVertexNormals(); add('G', g, WH, z => { z.rotateX(-0.12); z.rotateZ(-0.1); z.translate(x + 0.02, 1.25, 0.18 - i * 0.04); }); });
    const lg = 'LL'; limb(lg, [0, 0, 0], [0, -0.42, 0.025], 0.112, 0.092); limb(lg, [0, -0.42, 0.025], [0, -0.66, 0], 0.092, 0.095); add(lg, new THREE.BoxGeometry(0.135, 0.13, 0.33), 0x343c43, g => g.translate(0, -0.79, 0.05));
  } else { const at = body(0, -3.72, -0.12, -0.1, 0.95); [-1, 1].forEach(s => { const sh = at(s * 0.225, 0.47, 0), el = [s * 0.3, -3.52, 0.12], ha = [s * 0.18, -3.2, 0.48]; limb('J', sh, el, 0.08, 0.064); limb('J', el, ha, 0.064, 0.054); add('J', new THREE.SphereGeometry(0.06, n(7, 4), n(5, 3)), glove, g => g.translate(...ha)); limb('P', [s * 0.1, -3.7, -0.08], [s * 0.13, -3.7, 0.46], 0.115, 0.095); limb('P', [s * 0.13, -3.7, 0.46], [s * 0.13, -4.12, 0.56], 0.095, 0.088); boot('G', s * 0.13, -4.4, 0.6); ski(s * 0.13, -4.41, 0.66, 1.68); });
    limb('G', [0.3, -3.05, 0.42], [0.34, -4.2, 0.74], 0.011, 0.009, 0xb9c2c8, 4); }
  const out = {}; for (const k of ['J', 'P', 'H', 'S', 'G', 'LL']) if (Q[k].length) out[k] = mergeGeometries(Q[k].map(([g, c]) => paint(g, c))); if (out.LL) out.LR = out.LL.clone(); return out;
}

/* 大きな駅のガラス：空の映り込みと、奥の柱・人の気配を 1 枚に描く */
function stGlassMat() { if (R.stGlass) return R.stGlass; const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#9fbccd'); q.addColorStop(0.42, '#5d7d91'); q.addColorStop(0.5, '#3a5364'); q.addColorStop(1, '#2a3c49'); g.fillStyle = q; g.fillRect(0, 0, 1024, 256);
  let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; g.fillStyle = 'rgba(20,32,40,.55)'; for (let i = 0; i < 26; i++) { const x = rn() * 1024, h = 58 + rn() * 14; g.beginPath(); g.ellipse(x, 256 - h, 6, 7, 0, 0, 7); g.fill(); g.fillRect(x - 9, 256 - h + 7, 18, h); }
  g.fillStyle = 'rgba(255,236,200,.5)'; for (let i = 0; i < 14; i++) g.fillRect(24 + i * 72, 34, 34, 5); g.fillStyle = 'rgba(235,246,252,.20)'; for (let i = 0; i < 7; i++) { const x = i * 160 - 30; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 54, 0); g.lineTo(x - 66, 256); g.lineTo(x - 120, 256); g.fill(); }
  g.fillStyle = '#26323a'; for (let i = 0; i <= 24; i++) g.fillRect(i * 1024 / 24 - 2, 0, 4, 256); [84, 170].forEach(y => g.fillRect(0, y - 2, 1024, 4)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return R.stGlass = new THREE.MeshStandardMaterial({ map: t, color: 0xffffff, roughness: 0.16, metalness: 0.1, emissive: 0xffd28a, emissiveMap: t, emissiveIntensity: 0 }); }
