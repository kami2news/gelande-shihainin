/* ================= Ver2 α5：空・空気・雪・森の見た目 =================
   1. 空：太陽の側と反対側で色が違う地平、薄い筋雲と積み雲を毎ピクセルで描く
   2. 空気：低い所ほど濃い霞と、太陽の方向の明るい霞（全部の材質に効く）
   3. 雪：風紋・日の当たる粒のきらめき・木立の下の暗がり
   4. 森：枝を 1 本ずつ垂らした針葉樹。遠くの木は、近くの木をその場で撮った 1 枚絵（向きと光の当たり方つき）にして、本数を増やしながら軽くする */
const LK = { sun: { value: null }, fogS: { x: 1, y: 0.95, z: 0.85 }, fogD: { x: 0, y: 1, z: 0 }, fogP: { x: 0.0006, y: 0.012, z: 0.6 } };
function lookInit() {   // 材質を作る前に 1 度だけ
  if (LK.ok) return; LK.ok = true; LK.sun.value = new THREE.Vector3(0.4, 0.7, 0.5); const C = THREE.ShaderChunk;
  C.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogV;\n#endif'; C.fog_vertex = '#ifdef USE_FOG\n vFogDepth = - mvPosition.z; vFogV = mvPosition.xyz;\n#endif';
  C.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogV; uniform float fogNear; uniform float fogFar; uniform vec3 fogS; uniform vec3 fogD; uniform vec3 fogP;\n#endif';
  C.fog_fragment = `#ifdef USE_FOG
  { float fd = length(vFogV); vec3 wd = normalize((vec4(vFogV, 0.0) * viewMatrix).xyz); float cy = max(cameraPosition.y, 0.0), k = wd.y * fogP.y;
    float hf = fogP.x * exp(-fogP.y * cy) * (abs(k) > 1e-5 ? (1.0 - exp(-clamp(k * fd, -20.0, 20.0))) / k : fd);
    float ff = 1.0 - (1.0 - smoothstep(fogNear, fogFar, vFogDepth)) * exp(-max(hf, 0.0)); float sg = max(dot(wd, normalize(fogD)), 0.0);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(fogColor, fogS, (pow(sg, 5.0) * 0.75 + pow(sg, 40.0) * 0.25) * fogP.z), clamp(ff, 0.0, 1.0)); }
#endif`;
  for (const k of ['standard', 'physical', 'basic', 'lambert', 'phong', 'points', 'sprite', 'dashed']) { const s = THREE.ShaderLib[k]; if (s) { s.uniforms.fogS = { value: LK.fogS }; s.uniforms.fogD = { value: LK.fogD }; s.uniforms.fogP = { value: LK.fogP }; } }
}
/* ---------- 空 ---------- */
function domeMat() {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { nightK: { value: 0 }, moonDir: { value: new THREE.Vector3(-0.4, 0.55, -0.73).normalize() }, zen: { value: new THREE.Color(0x3f7fc8) }, hor: { value: new THREE.Color(0xcfe2f2) }, horB: { value: new THREE.Color(0xcfe2f2) }, belt: { value: new THREE.Color(0xe8b8c8) }, beltK: { value: 0 }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color(0xfff4d8) }, sunK: { value: 1 }, cLit: { value: new THREE.Color(0xffffff) }, cShd: { value: new THREE.Color(0x9fb0c4) }, cov: { value: 0.3 }, cir: { value: 0.4 }, over: { value: 0 }, t: { value: 0 }, qk: { value: 1 }, uNz: NZ },
    vertexShader: 'varying vec3 vd; void main(){ vd = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }',
    fragmentShader: `uniform float nightK, sunK, beltK, cov, cir, over, t, qk; uniform vec3 moonDir, zen, hor, horB, belt, sunDir, sunCol, cLit, cShd; varying vec3 vd;
float hs(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
uniform sampler2D uNz;
float fb(vec2 p, int n){ float a = textureLod(uNz, p / 32.0, 0.0).g * 0.94; if (n < 5) return a; return a * 0.86 + textureLod(uNz, (mat2(1.6, 1.2, -1.2, 1.6) * p * 4.0 + 11.3) / 32.0, 0.0).g * 0.13; }
void main(){ vec3 d = normalize(vd), sd = normalize(sunDir); float h = clamp(d.y, -0.2, 1.0), s = max(dot(d, sd), 0.0);
  float side = dot(normalize(d.xz + 1e-5), normalize(sd.xz + 1e-5)); vec3 hz = mix(horB, hor, smoothstep(-0.75, 0.85, side));
  vec3 c = mix(hz, zen, 1.0 - exp(-max(h, 0.0) * 3.6)); c = mix(c, zen * 0.82, smoothstep(0.35, 1.0, h) * 0.5);
  c = mix(c, belt, beltK * exp(-pow((h - 0.13) / 0.075, 2.0)) * smoothstep(0.35, -0.55, side));
  c += sunCol * (pow(s, 1800.0) * 9.0 + pow(s, 220.0) * 0.55 + pow(s, 9.0) * 0.16) * sunK; c += sunCol * pow(s, 3.0) * exp(-max(h, 0.0) * 7.0) * 0.28 * sunK;
  if (nightK > 0.0) { vec3 q = floor(d * 420.0); float r = hs(q), st = step(0.9962, r) * (0.35 + 0.65 * hs(q + 7.0)) * smoothstep(0.02, 0.25, d.y), br = step(0.99965, r); c += mix(vec3(0.8, 0.88, 1.0), vec3(1.0, 0.92, 0.8), hs(q + 3.0)) * (st + br * 1.6) * nightK;
    if (qk > 0.5) { float mw = exp(-pow(dot(d, normalize(vec3(0.72, 0.42, 0.55))) / 0.17, 2.0)); c += vec3(0.30, 0.34, 0.46) * mw * (0.25 + fb(d.xz * 7.0 + d.y * 5.0, 4) * 0.75) * 0.42 * nightK * smoothstep(0.02, 0.35, d.y); }
    float m = dot(d, moonDir); c += vec3(0.95, 0.97, 1.0) * (smoothstep(0.9993, 0.9996, m) * 1.6 + pow(max(m, 0.0), 60.0) * 0.18) * nightK; }
  if (qk > 0.5 && d.y > 0.012) { float fade = smoothstep(0.012, 0.16, d.y); vec2 p = d.xz / (d.y + 0.10);
    if (cir > 0.0) { vec2 q = vec2(p.x * 0.9 + p.y * 0.35, p.y * 0.28 - p.x * 0.1); float w = fb(q * 1.3 + t * 0.004 + fb(q * 2.2, 3) * 0.9, 5); float a = smoothstep(0.42, 0.86, w) * cir * fade * (1.0 - over); c = mix(c, cLit * (1.0 + pow(s, 8.0) * 0.6), a * 0.62); }
    float cv = max(cov, over); if (cv > 0.01) { vec2 q = p * mix(1.25, 0.75, over) + vec2(t * 0.012, t * 0.004); float n = fb(q, 6), e = mix(0.70, 0.30, cv), a = smoothstep(e, e + mix(0.13, 0.30, over), n) * fade;
      vec2 so = normalize(sd.xz + 1e-4) * mix(0.16, 0.05, clamp(sd.y, 0.0, 1.0)); float n2 = fb(q + so, 4), lit = clamp(0.62 + (n - n2) * 3.4 - smoothstep(e + 0.05, e + 0.4, n) * 0.42, 0.0, 1.0);
      vec3 cc = mix(cShd, cLit, lit) * (1.0 + pow(s, 14.0) * 0.8 * (1.0 - a * 0.6) * sunK); c = mix(c, cc, a * mix(0.94, 0.8, over)); } }
  c = mix(c, hz, smoothstep(0.03, -0.02, d.y)); gl_FragColor = vec4(c, 1.0); }` });
}
/* ---------- 雪面：風紋・きらめき・木立の下の暗がり ---------- */
const FMAP = { W: 640, H: 500, x0: -1600, z0: -1800, w: 3200, d: 2500, tex: null, u: { value: null } };
function forestMap(lists) {   // 木の立っている密さを 1 枚の地図にする（地面を暗くする）
  const { W, H: Hh } = FMAP, a = new Float32Array(W * Hh); lists.forEach(([L, k]) => L.forEach(t => { const u = (t[0] - FMAP.x0) / FMAP.w * W, v = (t[2] - FMAP.z0) / FMAP.d * Hh, iu = Math.round(u), iv = Math.round(v), s = t[3] * k; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const x = iu + i, y = iv + j; if (x < 0 || y < 0 || x >= W || y >= Hh) continue; const d2 = (x - u) ** 2 + (y - v) ** 2; a[y * W + x] += Math.exp(-d2 * 0.75) * s; } }));
  const b = new Uint8Array(W * Hh); for (let i = 0; i < b.length; i++) b[i] = Math.min(255, (1 - Math.exp(-a[i] * 0.75)) * 255); if (FMAP.tex) FMAP.tex.dispose(); const t = new THREE.DataTexture(b, W, Hh, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; FMAP.tex = FMAP.u.value = t;
}
const SNOW_U = { uSpk: { value: 1 }, uSnow: { value: 1 } };
const SPARK = `{ vec3 vv = normalize(cameraPosition - vWP); float ds = length(cameraPosition - vWP), dl = dot(reflectedLight.directDiffuse, vec3(0.33)); if (uSpk > 0.0 && ds < 260.0) { float cs = ds < 40.0 ? 9.0 : ds < 110.0 ? 4.0 : 1.8; vec2 gc = floor(vWP.xz * cs), gf = fract(vWP.xz * cs) - 0.5; float r1 = h21(gc), tw = fract(r1 * 71.0 + dot(vv, vec3(9.0, 5.0, 7.0)) * 3.0); outgoingLight += vec3(1.0, 0.98, 0.94) * smoothstep(0.985, 1.0, tw) * smoothstep(0.30, 0.05, length(gf)) * smoothstep(0.12, 0.4, dl) * uSpk * 2.2 * (1.0 - smoothstep(140.0, 260.0, ds)); } }`;
function groundDetail(m) {
  m.onBeforeCompile = sh => { WP_VERT(sh); Object.assign(sh.uniforms, SNOW_U, { uNz: NZ, uPool: LAMP.u, uPoolK: LAMP.k }); sh.uniforms.uFor = FMAP.u;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform sampler2D uFor, uPool; uniform float uSpk, uSnow, uPoolK;' + NOISE_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
  { vec2 xz = vWP.xz; float fw = length(fwidth(xz)); float near = 1.0 - smoothstep(0.6, 3.0, fw); float sl = 1.0 - normalize(vWN).y;
    float d1 = fb(xz * 0.045) - 0.5, d2 = vn(xz * 0.32) - 0.5, d3 = vn(vec2(xz.x * 0.9, xz.y * 0.18)) - 0.5;
    diffuseColor.rgb *= 1.0 + d1 * 0.05 + (d2 * 0.025 + d3 * 0.02) * near;
    float rk = smoothstep(0.5, 0.75, sl) * smoothstep(0.55, 0.3, max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b));
    diffuseColor.rgb *= 1.0 + rk * (0.18 * sin(vWP.y * 0.6 + d1 * 9.0) + d2 * 0.25) * near;
    vec2 fuv = (xz - vec2(${FMAP.x0}.0, ${FMAP.z0}.0)) / vec2(${FMAP.w}.0, ${FMAP.d}.0); float fo = texture2D(uFor, fuv).r; fo *= 0.72 + 0.5 * vn(xz * 0.11); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * mix(vec3(0.62, 0.72, 0.5), vec3(0.50, 0.57, 0.63), uSnow), clamp(fo, 0.0, 1.0)); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  if (uSnow > 0.0) { vec2 xz = vWP.xz; float fw = length(fwidth(xz)), n1 = 1.0 - smoothstep(0.25, 1.4, fw), n2 = 1.0 - smoothstep(1.2, 6.0, fw); vec2 w = vec2(xz.x * 0.16 + xz.y * 0.05, xz.y * 0.62 - xz.x * 0.08); float wa = vn(xz * 0.006); vec2 g1 = fbg(w), g2 = fbg(xz * 0.05);
    vec3 g = vec3(-g1.x * 0.5, 0.0, -g1.y) * 0.26 * n1 * smoothstep(0.35, 0.7, wa) + vec3(-g2.x, 0.0, -g2.y) * 0.2 * n2; float n0 = 1.0 - smoothstep(0.012, 0.11, fw); if (n0 > 0.0) { vec2 g3 = fbg(xz * 1.7), g4 = fbg(xz.yx * 6.3 + 5.0); g += vec3(-g3.x, 0.0, -g3.y) * 0.3 * n0 + vec3(-g4.y, 0.0, -g4.x) * 0.22 * n0; } normal = normalize(normal + mat3(viewMatrix) * g * uSnow); }`)
      .replace('#include <opaque_fragment>', SPARK + LAMP_GLSL + '\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'gnd5'; return m; }
function pisteMat(m, cord, wild) {   // 圧雪の帯：近くでは畝が光の向きで見える
  m.onBeforeCompile = sh => { WP_VERT(sh); Object.assign(sh.uniforms, SNOW_U, { uNz: NZ, uPool: LAMP.u, uPoolK: LAMP.k });
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform float uSpk, uSnow; uniform sampler2D uPool; uniform float uPoolK;' + NOISE_GLSL).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  #ifdef USE_MAP
  { float fw = length(fwidth(vWP.xz)), k = (1.0 - smoothstep(0.05, 0.5, fw)) * ${cord ? '1.0' : '0.0'}; if (k > 0.0) { vec2 du = vec2(dFdx(vMapUv.x), dFdy(vMapUv.x)); vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), ac = normalize(px * du.x + py * du.y); float wr = 0.35 + 0.65 * smoothstep(0.30, 0.68, vn(vWP.xz * 0.21) * 0.6 + vn(vWP.zx * 0.05 + 7.0) * 0.4), kf = 1.0 - smoothstep(0.02, 0.16, fw); normal = normalize(normal + ac * (cos(vMapUv.x * 1650.0) * 0.17 * kf + cos(vMapUv.x * 50.3) * 0.035) * k * wr); }
    vec2 g2 = fbg(vWP.xz * 0.07); normal = normalize(normal + mat3(viewMatrix) * vec3(-g2.x, 0.0, -g2.y) * 0.13);${wild ? ' { vec2 g5 = fbg(vWP.xz * 0.31 + 7.0); normal = normalize(normal + mat3(viewMatrix) * vec3(-g5.x, 0.0, -g5.y) * 0.24 * (1.0 - smoothstep(0.15, 1.6, fw))); }' : ''} float n0 = 1.0 - smoothstep(0.012, 0.11, fw); if (n0 > 0.0) { vec2 g3 = fbg(vWP.xz * 1.4), g4 = fbg(vWP.zx * 6.1); normal = normalize(normal + mat3(viewMatrix) * vec3(-g3.x - g4.y, 0.0, -g3.y - g4.x) * 0.16 * n0); } }
  #endif${wild ? '\n{ float e = min(vMapUv.x, 1.0 - vMapUv.x) + (fbg(vWP.xz * 0.12).x + fbg(vWP.zx * 0.45).y * 0.5) * 0.05; diffuseColor.a *= smoothstep(0.015, 0.15, e); }' : ''}`).replace('#include <opaque_fragment>', SPARK + LAMP_GLSL + '\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'pst7' + (cord ? 1 : 0) + (wild ? 'w' : ''); return m; }
/* ---------- ナイターの明かり：照明ごとの光だまりを 1 枚の地図に焼いて、雪面を照らす ---------- */
/* 夏の草のコースにも、地面と同じ照明の光を当てる */
function grassLamp(m) { m.onBeforeCompile = sh => { WP_VERT(sh); Object.assign(sh.uniforms, { uNz: NZ, uPool: LAMP.u, uPoolK: LAMP.k }); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform sampler2D uPool; uniform float uPoolK;' + NOISE_GLSL).replace('#include <opaque_fragment>', LAMP_GLSL + '\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'grl1'; return m; }
const LAMP = { u: { value: null }, k: { value: 0 }, W: 640, H: 500 };
const LAMP_GLSL = ` if (uPoolK > 0.0) { vec2 pu = (vWP.xz - vec2(${FMAP.x0}.0, ${FMAP.z0}.0)) / vec2(${FMAP.w}.0, ${FMAP.d}.0); vec3 pl = texture2D(uPool, pu).rgb; outgoingLight += diffuseColor.rgb * pl * pl * uPoolK * (0.75 + 0.45 * vn(vWP.xz * 0.2)); }`;
function lampMap(L, old) {   // L：[x, z, 半径, 明るさ, 暖かさ 0〜1]
  const { W, H: Hh } = LAMP, a = new Float32Array(W * Hh * 3); L.forEach(([x, z, r, I, w]) => { const u = (x - FMAP.x0) / FMAP.w * W, v = (z - FMAP.z0) / FMAP.d * Hh, ru = r / FMAP.w * W, n = Math.ceil(ru * 2.2); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const X = Math.round(u) + i, Y = Math.round(v) + j; if (X < 0 || Y < 0 || X >= W || Y >= Hh) continue; const d2 = ((X - u) ** 2 + (Y - v) ** 2) / (ru * ru), f = I / (1 + d2 * 2.2) * Math.max(0, 1 - d2 / 4.4), o = (Y * W + X) * 3; a[o] += f; a[o + 1] += f * lerp(0.98, 0.76, w); a[o + 2] += f * lerp(1.0, 0.46, w); } });
  const b = new Uint8Array(W * Hh * 4); for (let i = 0; i < W * Hh; i++) for (let k = 0; k < 3; k++) { b[i * 4 + k] = Math.sqrt(Math.min(1, a[i * 3 + k])) * 255; b[i * 4 + 3] = 255; } if (old) old.dispose(); const t = new THREE.DataTexture(b, W, Hh, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
/* ---------- 木：枝を 1 本ずつ垂らす ---------- */
function firGeo(lvl, vr, rich) {   // rich：広場の木。段と枝を増やして、間近でも幹が透けないように
  const V = CONV[vr], P = [], N = [], C = [], AB = []; let sd = 17 + vr * 91; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, G1 = new THREE.Color(V[0]).multiplyScalar(1.15), G0 = new THREE.Color(V[1]), SN = new THREE.Color(0xf4f8fb), c = new THREE.Color(), H1 = 13.6 * V[3], R0 = 3.15 * V[2], T = rich ? 23 : 14, sn = [0, 0.32, 0.58, 0.86][lvl];
  const tri = (a, b, d, ka, kb, kd, nm, uv) => { [[a, ka], [b, kb], [d, kd]].forEach(([p, k], q) => { if (uv) AB.push(uv[q][0], uv[q][1]); else AB.push(0, 0); P.push(p[0], p[1], p[2]); const L = Math.hypot(p[0], p[2]) || 1; N.push(nm[0] * 0.35 + p[0] / L * 0.55, nm[1] * 0.35 + 0.62, nm[2] * 0.35 + p[2] / L * 0.55); c.copy(G0).lerp(G1, k[1]).lerp(SN, k[0]); C.push(c.r, c.g, c.b); }); };
  for (let k = 0; k < T; k++) { const t = k / (T - 1), y = (1.3 + (H1 - 1.75) * (rich ? 1 - Math.pow(1 - t, 1.22) : Math.pow(t, 0.9))), rad = R0 * Math.pow(1 - t, 0.86) * (0.86 + r() * 0.24) + 0.28, n = Math.round(lerp(rich ? 14 : 11, rich ? 5 : 4, t)), a0 = k * 2.4 + r();
    for (let i = 0; i < n; i++) { const a = a0 + (i + (r() - 0.5) * 0.5) / n * Math.PI * 2, L = rad * (0.7 + r() * 0.5), dr = lerp(0.5, 0.05, t) * (0.6 + r() * 0.8) + sn * 0.1, ca = Math.cos(a), sa = Math.sin(a), w = L * (0.25 + r() * 0.08) + 0.12, s = sn * (0.62 + r() * 0.55), at = (d, o, h) => [ca * d - sa * o, y + h, sa * d + ca * o];
      const c0 = at(0.1, 0, 0.34 + L * 0.1), c1 = at(L * 0.56, 0, 0.12 - dr * L * 0.34), tip = at(L, 0, -dr * L), l1 = at(L * 0.52, w, -dr * L * 0.5 - w * 0.4), r1 = at(L * 0.52, -w, -dr * L * 0.5 - w * 0.4), nm = [ca * 0.4, 0.9, sa * 0.4], K = (q, g) => [clamp(q * s, 0, 0.97), g];
      tri(c0, l1, c1, K(0.5, 0.2), K(0.02, 0.55), K(1.2, 0.8), nm, [[0.02, 0], [0.52, 1], [0.56, 0]]); tri(c0, c1, r1, K(0.5, 0.2), K(1.2, 0.8), K(0.02, 0.55), nm, [[0.02, 0], [0.56, 0], [0.52, 1]]); tri(l1, tip, c1, K(0.02, 0.55), K(0.35, 1), K(1.2, 0.8), nm, [[0.52, 1], [1, 0], [0.56, 0]]); tri(c1, tip, r1, K(1.2, 0.8), K(0.35, 1), K(0.02, 0.55), nm, [[0.56, 0], [1, 0], [0.52, 1]]); } }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, b = (i + 1) / 6 * 6.283, R1 = R0 * (rich ? 0.26 : 0.36); tri([Math.cos(a) * R1, 1.4, Math.sin(a) * R1], [0, H1 * 0.9, 0], [Math.cos(b) * R1, 1.4, Math.sin(b) * R1], [0, 0.3], [0, 0.4], [0, 0.3], [Math.cos(a), -0.8, Math.sin(a)]); tri([Math.cos(a) * 0.05, H1 - 1.2, Math.sin(a) * 0.05], [0, H1 - 0.05, 0], [Math.cos(b) * 0.05, H1 - 1.2, Math.sin(b) * 0.05], [sn * 0.6, 0.5], [sn, 1], [sn * 0.6, 0.5], [Math.cos(a), 0.5, Math.sin(a)]); }
  { const g = paint(new THREE.CylinderGeometry(0.2, 0.34, 2.4, 6, 1, true).translate(0, 1.0, 0).toNonIndexed(), 0x4a3a2e), p = g.attributes.position, n = g.attributes.normal, q = g.attributes.color; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(q.getX(i), q.getY(i), q.getZ(i)); AB.push(0, 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('aB', new THREE.Float32BufferAttribute(AB, 2)); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.normalizeNormals(); g.userData.keep = true; return g;
}
/* 近くの針葉樹：枝の面を、櫛の歯のような葉の形に抜く。雪はまだらに載せ、縁に葉の色を出す（遠くでは抜かない） */
function treeMat(m) { m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aB; varying vec2 vB; varying vec3 vBp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = aB; vBp = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vB; varying vec3 vBp; float bh(float x) { return fract(sin(x * 91.7) * 4373.1); }').replace('#include <color_fragment>', `#include <color_fragment>
  if (vB.y < -0.5) { vec3 q = vBp * 3.4; float a = sin(q.x * 2.1 + sin(q.y * 1.7) * 1.6) * sin(q.y * 2.6 + sin(q.z * 1.9) * 1.7) * sin(q.z * 2.3 + sin(q.x * 1.3) * 1.5), b = sin(q.x * 6.3 + q.y * 2.0) * sin(q.y * 7.1 - q.z * 2.2) * sin(q.z * 6.7 + q.x * 1.7), fw = length(fwidth(vBp)), nr = 1.0 - smoothstep(0.06, 0.3, fw), h = a * 0.55 + b * 0.75 * nr; float rim = abs(dot(normalize(vNormal), normalize(vViewPosition)));
    if (h < 0.10 - rim * 0.95) discard; diffuseColor.rgb *= 0.86 + h * 0.75 + (rim - 0.5) * 0.22; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.22, 1.16, 0.7), smoothstep(0.25, 0.6, h) * 0.7); }
  if (vB.x > 0.0) { float u = vB.x, fw = fwidth(u) * 11.0, e = vB.y / max(min(u / 0.52, (1.0 - u) / 0.46), 0.02), sd = floor(vBp.y * 1.3) * 3.1, t = u * 11.0 - vB.y * 1.7 + bh(sd) * 3.0, tw = abs(fract(t) * 2.0 - 1.0), nd = abs(fract(t * 7.0 + e * 3.0) * 2.0 - 1.0), near = 1.0 - smoothstep(0.35, 1.1, fw);
    float edge = mix(1.0, mix(0.98, 0.42, pow(tw, 0.9)) - nd * 0.16, near); if (e > edge && vB.y > 0.03) discard;
    float lum = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), nz = bh(floor(t) + sd) * 0.5 + 0.25 * sin(t * 6.28) + 0.25, fr = smoothstep(0.30, 0.86, e + (nz - 0.5) * 0.62) * smoothstep(0.12, 0.4, lum); vec3 gr = vec3(0.045, 0.085, 0.062) * (0.8 + 0.7 * nd);
    diffuseColor.rgb = mix(diffuseColor.rgb, gr, fr * 0.86 * near); diffuseColor.rgb *= 1.0 - 0.22 * near * nd * smoothstep(0.35, 0.1, lum); }`); }; m.customProgramCacheKey = () => 'fir7'; return m; }
function twigGeo(kind) {   // 葉の落ちた木を遠くから撮るとき用：細い枝を多めに足して、ほうき状の枝ぶりを残す
  const P = [broadGeo(kind)], col = kind === 'birch' ? 0xb8aea3 : 0x9d9186; let s = 71; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 170; k++) { const a = r() * 6.283, t = Math.pow(r(), 0.8), y = 3.6 + t * 5.4, d = (0.35 + t * 2.1) * Math.sqrt(1 - Math.pow(Math.max(0, t - 0.55) / 0.62, 2)) * Math.pow(r(), 0.6), L = 0.9 + r() * 1.3; P.push(paint(new THREE.CylinderGeometry(0.012, 0.042, L, 3, 1, true).translate(0, L / 2, 0).rotateZ(-0.08 - d * 0.17 - r() * 0.25).rotateY(a).translate(Math.cos(a) * d, y, -Math.sin(a) * d).toNonIndexed(), col)); } return mergeGeometries(P.map(g => { const o = new THREE.BufferGeometry(); ['position', 'normal', 'color'].forEach(n => o.setAttribute(n, g.attributes[n])); return o; })); }
/* ---------- 遠くの木：その場で撮った 1 枚絵 ---------- */
const IMP = new Map();
/* 遠くの木の輪郭：なめらかにする設定があるときは、縁を半分だけ塗って点々にしない */
const IMPCOV = { value: 0 };
function setImpCov(on) { IMPCOV.value = on ? 1 : 0; IMP.forEach(I => { if (I.mat.transparent) return; I.mat.alphaToCoverage = on; I.mat.alphaTest = on ? 0.04 : 0.42; }); }
function impostor(geo, key) {
  const thin = key[0] === 'b' && key !== 'bleaf' && key !== 'bturn' && key !== 'bautumn' || key === 'l0';
  if (IMP.has(key)) return IMP.get(key); if (key === 'bbare' || key === 'bbirch') geo = twigGeo(key.slice(1)); geo.computeBoundingBox(); const bb = geo.boundingBox, hw = Math.max(-bb.min.x, bb.max.x, -bb.min.z, bb.max.z) * 1.03, y0 = Math.min(0, bb.min.y), hh = bb.max.y * 1.02 - y0, W = 128, Hh = 256, rr = R.renderer;
  const cam = new THREE.OrthographicCamera(-hw, hw, hh / 2, -hh / 2, 0.1, 200); cam.position.set(0, y0 + hh / 2 + 9, 60); cam.lookAt(0, y0 + hh / 2, 0); const sc = new THREE.Scene(), cm = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }), nm = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying vec3 n; void main(){ n = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 n; void main(){ gl_FragColor = vec4(normalize(n) * 0.5 + 0.5, 1.0); }' }), me = new THREE.Mesh(geo, cm); sc.add(me);
  const mk = type => new THREE.WebGLRenderTarget(W, Hh, { type, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, samples: 4, anisotropy: 2 }), A = mk(THREE.HalfFloatType), B = mk(THREE.UnsignedByteType);
  const ca = geo.attributes.color, av = new THREE.Color(0, 0, 0); for (let i = 0; i < ca.count; i += 7) { av.r += ca.getX(i); av.g += ca.getY(i); av.b += ca.getZ(i); } av.multiplyScalar(1 / Math.ceil(ca.count / 7));
  const o = { t: rr.getRenderTarget(), c: rr.getClearColor(new THREE.Color()), a: rr.getClearAlpha(), tm: rr.toneMapping, sh: rr.shadowMap.autoUpdate }; rr.toneMapping = THREE.NoToneMapping; rr.shadowMap.autoUpdate = false;
  rr.setClearColor(av, 0); rr.setRenderTarget(A); rr.clear(); rr.render(sc, cam); me.material = nm; rr.setClearColor(new THREE.Color().setRGB(0.5, 0.8, 0.8), 0); rr.setRenderTarget(B); rr.clear(); rr.render(sc, cam); rr.setRenderTarget(o.t); rr.setClearColor(o.c, o.a); rr.toneMapping = o.tm; rr.shadowMap.autoUpdate = o.sh; cm.dispose(); nm.dispose();
  const quad = new THREE.PlaneGeometry(hw * 2, hh).translate(0, y0 + hh / 2, 0); quad.userData.keep = true; const nT = { value: B.texture };
  const VH = 'uniform vec3 uSun; varying float vFl; varying vec3 vBR; varying vec3 vBF;', BB = face => `vec3 iC = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float isx = length(instanceMatrix[0].xyz), isy = length(instanceMatrix[1].xyz); vec3 bF = ${face}; bF.y = 0.0; bF = normalize(bF + vec3(1e-4, 0.0, 0.0)); vec3 bR = vec3(bF.z, 0.0, -bF.x); vec3 iW = iC + bR * transformed.x * isx + vec3(0.0, transformed.y * isy, 0.0); vFl = fract(iC.x * 7.31 + iC.z * 3.17) < 0.5 ? 1.0 : -1.0; if (vFl < 0.0) vMapUv.x = 1.0 - vMapUv.x; vBR = bR; vBF = bF; vec4 mvPosition = viewMatrix * vec4(iW, 1.0); gl_Position = projectionMatrix * mvPosition;`;
  const mat = new THREE.MeshStandardMaterial({ map: A.texture, alphaTest: thin ? 0.03 : 0.42, transparent: thin, depthWrite: !thin, roughness: 0.95 }); if (!thin && IMPCOV.value > 0.5) { mat.alphaToCoverage = true; mat.alphaTest = 0.04; } mat.onBeforeCompile = sh => { sh.uniforms.uSun = LK.sun; sh.uniforms.uNrm = nT; sh.uniforms.uCov = IMPCOV;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VH).replace('#include <project_vertex>', BB('cameraPosition - iC')).replace('#include <worldpos_vertex>', 'vec4 worldPosition = vec4(iW + uSun * 4.2 * isx, 1.0);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNrm; uniform float uCov; varying float vFl; varying vec3 vBR; varying vec3 vBF;').replace('#include <map_fragment>', `vec4 mt = texture2D(map, vMapUv); { vec2 tx = fwidth(vMapUv) * vec2(128.0, 256.0); float lod = max(0.0, log2(max(tx.x, tx.y))); mt.a *= ${thin ? '1.2' : '1.0 + lod * 0.10'}; ${thin ? '' : 'if (uCov > 0.5) mt.a = clamp((mt.a - 0.42) / max(fwidth(mt.a), 0.08) + 0.5, 0.0, 1.0);'} } diffuseColor *= vec4(mt.rgb, min(mt.a, 1.0));`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 tn = texture2D(uNrm, vMapUv).xyz * 2.0 - 1.0; vec3 normal = normalize((viewMatrix * vec4(vBR * tn.x * vFl + vec3(0.0, tn.y, 0.0) + vBF * tn.z, 0.0)).xyz); vec3 nonPerturbedNormal = normal;').replace('#include <normal_fragment_maps>', '').replace('#include <opaque_fragment>', thin ? '#include <opaque_fragment>' : 'gl_FragColor = vec4(outgoingLight, uCov > 0.5 ? diffuseColor.a : 1.0);'); }; mat.customProgramCacheKey = () => 'imp8' + (thin);
  const dep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: A.texture, alphaTest: 0.42 }); dep.onBeforeCompile = sh => { sh.uniforms.uSun = LK.sun; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VH).replace('#include <project_vertex>', BB('uSun')); }; dep.customProgramCacheKey = () => 'impd5';
  const r = { quad, mat, dep }; IMP.set(key, r); return r;
}

/* 平野：近いほど手前の雪原の色に寄せて、境目を消す。日なたの雪には、ゆるい起伏の陰影も付ける */
function plainLook(m) { m.onBeforeCompile = sh => { WP_VERT(sh); Object.assign(sh.uniforms, SNOW_U, { uNz: NZ });
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform float uSnow;' + NOISE_GLSL).replace('#include <map_fragment>', `#include <map_fragment>
  { float k = 1.0 - smoothstep(620.0, 2400.0, vWP.z + (vn(vWP.xz * 0.004) - 0.5) * 700.0), lum = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.905, 0.935, 0.965), k * uSnow * smoothstep(0.30, 0.62, lum)); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  if (uSnow > 0.0) { float fw = length(fwidth(vWP.xz)); vec2 a = fbg(vWP.xz * 0.05), b = fbg(vWP.xz * 0.009 + 3.0); normal = normalize(normal + mat3(viewMatrix) * (vec3(-a.x, 0.0, -a.y) * 0.2 * (1.0 - smoothstep(1.2, 6.0, fw)) + vec3(-b.x, 0.0, -b.y) * 0.12 * (1.0 - smoothstep(8.0, 40.0, fw))) * uSnow); }`); }; m.customProgramCacheKey = () => 'pln1'; return m; }
