/* ================= 山の眺め ================= */
const cv = $('scene'), cx = cv.getContext('2d');
const cv2 = $('scene2'), cx2 = cv2.getContext('2d');
let dpr = 1, zoomOn = false, zoomPan = 0, zoomPanY = 0, zoomK = 1, zoomKT = 1, zAnc = null, zVel = [0, 0], zHeld = false, vVel = 0, vHeld = false, ZMAX = 4, drawMode = false, drawPts = [], drawEval = null, drawing = false, drawKind = 'course', drawLift = null;
function fitOne(c) { const r = c.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); c.width = Math.max(2, Math.round(r.width * dpr)); c.height = Math.max(2, Math.round(r.height * dpr)); }
const HUD = { t: 0, b: 0 };
function fit() {
  const mob = window.matchMedia('(max-width: 599px)').matches, hd = document.querySelector('#app header');
  HUD.t = ciOn() ? 58 : mob && hd ? hd.offsetHeight * 0.72 : 0; HUD.b = ciOn() ? 70 : mob ? 34 : 0;
  fitOne(cv); if (zoomOn) fitOne(cv2);
}

const W = 800, H = 300, BASEY = 254;
let PAD = 0, viewPan = 0;
const rY = x => ridgeY(x < 0 ? -x : x > W ? 2 * W - x : x);
function extP(a) { if (!PAD) return a; const L = [], R = []; for (const p of a) { if (p[0] > 0 && p[0] <= PAD) L.push([-p[0], p[1]]); if (p[0] < W && p[0] >= W - PAD) R.push([2 * W - p[0], p[1]]); } L.reverse(); R.reverse(); const o = L.concat(a, R); o.unshift([-PAD, o[0][1]]); o.push([W + PAD, o[o.length - 1][1]]); return o; }
const XO = new Map();
function extO(a) { if (!PAD) return a; const k = a.length + ':' + PAD + ':' + (a[0] ? a[0].x + a[0].y : 0), e = XO.get(a); if (e && e.k === k) return e.o; const o = a.slice(); for (const t of a) { if (t.x > 0 && t.x <= PAD) o.push(Object.assign({}, t, { x: -t.x })); if (t.x < W && t.x >= W - PAD) o.push(Object.assign({}, t, { x: 2 * W - t.x })); } o.sort((p, q) => p.y - q.y); XO.set(a, { k, o }); return o; }
const SCN = {};
const FXPOS = { lodge: 400, restaurant: 310, rental: 500, shop: 580, onsen: 660, school: 716, groomer: 758, parking: 140, lights: 270, snowgun: 60 };
const XC = [];
function pathOf(i) {
  if (i < 5 || (S.courses && S.courses[i])) return courseOf(S, i).pts;
  const b = courseOf(S, 0).pts, e = XC[i]; if (e && e.b === b && e.pad === PAD) return e.p;
  const j = i - 5, left = j % 2 === 0, idx = Math.floor(j / 2), m = Math.max(1, Math.ceil((visC() - 5 - (left ? 0 : 1)) / 2));
  const reach = (left ? 100 : 160) + PAD, tx = left ? 100 - (idx + 0.5) * reach / m : 640 + (idx + 0.5) * reach / m, dir = left ? -1 : 1;
  const yT = Math.min(rY(tx) + 6, GROUND - 60), yB = b[b.length - 1][1], bx = tx + dir * 12, ph = j * 1.7, amp = 5 + (j % 3) * 2.5, p = [];
  for (let k = 0; k <= 40; k++) { const t = k / 40; p.push([tx + (bx - tx) * t + Math.sin(t * Math.PI * 2.4 + ph) * amp * Math.sin(Math.PI * Math.min(1, t * 1.15)), yT + (yB - yT) * t]); }
  XC[i] = { b, p, pad: PAD }; return p;
}
const gradeOf = i => i < 5 || (S.courses && S.courses[i]) ? courseOf(S, i).g : ['g', 'r', 'k'][i % 3];
const visC = () => Math.max(1, Math.min(20, COURSE_N[lvOf(S, 'course')] || lvOf(S, 'course')));
function posOn(p, t) { const f = clamp(t, 0, 0.9999) * (p.length - 1), i = Math.floor(f), k = f - i; return [p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k]; }
// v90 2 本目の場所をコース 2（左へ下る中級）の横に。前は右の林の中で、下にコースがなかった（3 本目と入れ替え）
const LSLOT = [{ x0: 332, x1: 386, tf: 10 }, { x0: 240, x1: 350, tf: 16 }, { x0: 468, x1: 432, tf: 12 }, { x0: 560, x1: 462, tf: 22 }, { x0: 150, x1: 300, tf: 30 }, { x0: 640, x1: 540, tf: 34 }, { x0: 196, x1: 262, tf: 40 }, { x0: 90, x1: 210, tf: 46 }, { x0: 712, x1: 618, tf: 52 }, { x0: 676, x1: 650, tf: 28 }, { x0: 610, x1: 575, tf: 44 }, { x0: 40, x1: 120, tf: 38 }, { x0: 770, x1: 700, tf: 66 }, { x0: 300, x1: 330, tf: 58 }];
LSLOT.forEach(l => { l.y0 = GROUND - 2; l.y1 = ridgeY(l.x1) + l.tf; const dx = l.x1 - l.x0, dy = l.y1 - l.y0, n = Math.hypot(dx, dy); l.len = n; l.nx = dy / n; l.ny = -dx / n; });
const rndSeed = sd => () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
const TREES = [], FLOWERS = [], ROCKS = [];
const FAR1_0 = [[60, 170], [140, 150], [210, 176], [280, 124], [350, 158], [450, 112], [540, 150], [610, 100], [690, 146], [760, 118], [800, 128]], FAR2_0 = [[90, 150], [180, 172], [260, 118], [330, 150], [430, 98], [520, 142], [600, 92], [700, 136], [800, 108]];
const FAR1 = FAR1_0.map(p => p.slice()), FAR2 = FAR2_0.map(p => p.slice()), LSLOT0 = LSLOT.map(l => ({ x0: l.x0, x1: l.x1, tf: l.tf }));
function buildTerrainUI(seed) {
  const sd = k => seed ? ((Math.abs(seed) * k + k) % 2147483646) + 1 : k, rnd = rndSeed(sd(7)), fr = rndSeed(sd(5)), rr = rndSeed(sd(11)), vr = rndSeed(sd(13)), dx = TERR.dx || 0;
  LSLOT.forEach((l, i) => { const b = LSLOT0[i]; l.x0 = b.x0; l.x1 = clamp(b.x1 + dx * 0.7, 20, 780); l.tf = b.tf; l.y0 = GROUND - 2; l.y1 = ridgeY(l.x1) + l.tf; const ddx = l.x1 - l.x0, ddy = l.y1 - l.y0, n = Math.hypot(ddx, ddy); l.len = n; l.nx = ddy / n; l.ny = -ddx / n; });
  const nT = seed ? 115 + Math.floor(vr() * 80) : 150, bir = seed ? 0.08 + vr() * 0.2 : 0.18;
  TREES.length = 0; for (let i = 0; i < nT; i++) { const x = 6 + rnd() * 788, y0 = ridgeY(x) + 24, y = y0 + rnd() * (GROUND - 2 - y0); TREES.push({ x, y, s: 4 + rnd() * 6 + (y - y0) / 40, k: rnd() < bir ? 1 : 0 }); } TREES.sort((p, q) => p.y - q.y);
  FLOWERS.length = 0; for (let k = 0; k < 90; k++) FLOWERS.push([8 + fr() * 784, GROUND - 2 - fr() * 22]);
  ROCKS.length = 0; const nR = seed ? 14 + Math.floor(vr() * 24) : 26; for (let i = 0; i < nR; i++) { const x = 250 + dx + rr() * 300, y = ridgeY(x) + 4 + rr() * 34; ROCKS.push({ x, y, s: 3 + rr() * 6 }); }
  FAR1.forEach((p, i) => { p[1] = FAR1_0[i][1] + (seed ? (vr() - 0.5) * 40 : 0); p[0] = FAR1_0[i][0] + (seed && i < FAR1.length - 1 ? (vr() - 0.5) * 30 : 0); });
  FAR2.forEach((p, i) => { p[1] = FAR2_0[i][1] + (seed ? (vr() - 0.5) * 40 : 0); p[0] = FAR2_0[i][0] + (seed && i < FAR2.length - 1 ? (vr() - 0.5) * 30 : 0); });
}
let terrSeen = null;
(function () { const NM = ['ましろ高原スキー場', '白嶺スノーパーク', '霧ヶ峰フォレストスキー場', '雪見ヶ丘リゾート', '銀峰スキー場', '白樺ハイランド', 'つらら岳スキーリゾート', '朝霧高原スノーフィールド', '風花の里スキー場', '紅葉ヶ岳スキー場', '氷ノ山ファミリーパーク', '深雪ヶ原スキー場']; const el = $('inName'); if (el && el.value === 'ましろ高原スキー場') el.value = NM[Math.floor(Math.random() * NM.length)]; })();
function syncTerrain() { const sd = S ? (S.terr | 0) : 0; if (sd === terrSeen) return; terrSeen = sd; applyTerrain(sd); buildTerrainUI(sd); }
syncTerrain();
const GUNS = [60, 150, 255, 345, 465, 520, 610, 690];
const SKY = { clear: ['#4a9ce6', '#def0fd'], fine: ['#5ba7e8', '#e2f1fc'], cloudy: ['#8fb0ca', '#e2ecf4'], snow: ['#8bb0ce', '#e6f0f8'], blizzard: ['#8ea9c2', '#d3e0ec'], rain: ['#7f9bb4', '#c6d6e4'] };
const CLOUD_N = { clear: 0, fine: 2, cloudy: 6, snow: 6, blizzard: 6, rain: 6 };
const CLOUDS = Array.from({ length: 6 }, (_, i) => ({ x: [440, 575, 205, 310, 505, 640][i], y: [22, 34, 30, 14, 12, 58][i], s: 0.8 + (i % 4) * 0.25, sp: 1.5 + i * 0.5 }));
const FLAKES = Array.from({ length: 260 }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() }));
const JACKETS = ['#ef6a3a', '#d63c46', '#2d73bd', '#f4c13d', '#27a39b', '#5f5bb0', '#ffffff', '#1f3f66'];
let skiers = [];
const SPRAY = [];
const MAXCAR = 54;
const VS = '<i class="vs"></i>';

/* ===== 1 日の中の時間 =====
   時計は速さに関係なく、いつも朝から順に進む（日によって時刻が飛ぶことはない）。速さで 1 日に見せる時間帯が変わる：
   ×1・×5（1 日 5 分・1 分）…… 6:30〜翌 6:30 の 24 時間（夜の圧雪まで見える）
   ×10・×20（30 秒・15 秒）…… 7:00〜19:00（ナイターがあれば 22:30 まで）。夜はすぐに明けて翌朝へ
   ×30・×60（10 秒・5 秒）…… 7:30〜17:30 の営業時間。夜はすぐに明けて翌朝へ
   速さを切り替えても、その日の時刻と進み具合はそのまま。 */
let animK = 1, g3on = false, TA = 0, dayF = 0.2, dayFresh = true, dwKey = null, dwW = 'fine', dwPrev = 'fine';
let cutMode = false, cutT = 0;
function dawnK() { if (cutT <= 0 || g3on) return 0; const u = 1 - cutT; return u < 0.25 ? 0.25 + 2.6 * u : 0.9 * (1 - smoothS((u - 0.25) / 0.75)); }   // 夜の深さ：すっと暮れて、ゆっくり明ける
function dayWin() { const st = STEP[speed]; if (st >= 60000) return [6.5, 30.5]; const lit = S && S.lv && S.lv.lights > 0 && S.phase === 'season'; return st >= 15000 ? [7, lit ? 22.5 : 19] : [7.5, 17.5]; }
function slowHour() {
  cutMode = false; if (!S) return null;
  const key = S.last ? S.season + '|' + S.last.label : S.phase, w0 = curWeather(), [h0, h1] = dayWin();
  if (key !== dwKey) { const first = dwKey === null; dwPrev = first ? w0 : dwW; dwKey = key; dwW = w0; if (!playing) { dayF = clamp((10.5 - h0) / (h1 - h0), 0, 0.99); dayFresh = true; }   // まだ動かしていない日は 10:30 の景色を見せ、再生したら朝から
    if (!first && h1 < 29 && !reduceMotion && S.phase === 'season') cutT = 1; }   // 夜を省くときは、同じ山のまま日が落ちて明ける
  if (playing && !modalOpen()) { dayF = clamp(acc / STEP[speed], 0, 0.9999); dayFresh = false; }
  return (h0 + dayF * (h1 - h0)) % 24;
}
// 速さを変えた直後：見えている時刻がなるべく変わらないように、その日の進み具合を合わせる
function keepHour(hv) { if (hv == null || dayFresh) return; const [h0, h1] = dayWin(); let h = hv < h0 - 2 ? hv + 24 : hv; dayF = clamp((h - h0) / (h1 - h0), 0, 0.9999); acc = dayF * STEP[speed]; }
window.__setDayF = v => { dayF = v; acc = v * STEP[speed]; }; window.__cutT = () => cutT; window.__dbgSk = () => JSON.stringify(skiers.reduce((a, s) => (a[s.st] = (a[s.st] || 0) + 1, a), {}));
/* 日の出・日の入り（本州の山。冬は日付で変わる：12 月は 16 時半に沈み、3 月末は 18 時まで明るい）。2D と 3D の両方がこれを使う */
const SUNT = [[0, 6.6, 16.5], [31, 7.0, 16.7], [62, 6.8, 17.2], [90, 6.2, 17.7], [121, 5.5, 18.1]];
function sunTimes(s) { if (!s) return [6.5, 17]; if (s.phase === 'green' || s.phase === 'gend') { const m = greenDate(s, Math.min(s.day, GREEN_LEN - 1)).getMonth(), a = m === 8 ? 0.45 : m > 8 ? 1 : 0; return [4.7 + a * 1.1, 18.8 - a * 1.7]; } const d = clamp(s.day || 0, 0, 121); for (let i = 1; i < SUNT.length; i++) if (d <= SUNT[i][0]) { const a = SUNT[i - 1], b = SUNT[i], t = (d - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } return [5.5, 18.1]; }
function hourPh(h) { const [r, e] = sunTimes(S), hh = h < r ? h + 24 : h; return hh <= e ? (hh - r) / (e - r) * 0.62 : 0.62 + (hh - e) / (24 + r - e) * 0.38; }
/* 夜の深さ：日の入りから 1 時間あまりで暗くなり、日の出の前に明ける */
function nightOf(h) { const [r, e] = sunTimes(S); return h < 12 ? 1 - smoothS((h - (r - 1)) / 1) : smoothS((h - (e - 0.1)) / 1.1); }
const smoothS = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
function hashS(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const hrand = (key, n) => { let t = (hashS(key) + n * 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function wxShift(w, key, n) {
  const sm = S.phase === 'green' || S.phase === 'gend', ord = sm ? ['clear', 'fine', 'cloudy', 'rain'] : ['clear', 'fine', 'cloudy', 'snow', 'blizzard'];
  let i = ord.indexOf(w); if (i < 0) return w; const r = hrand(key, n); i += r < 0.3 ? -1 : r < 0.6 ? 1 : 0; return ord[clamp(i, 0, ord.length - 1)];
}
function wxInfo(h) {
  const hh = h < 5 ? h + 24 : h, nx = S.forecast && S.forecast[0] ? S.forecast[0].w : dwW, k = String(dwKey);
  const seq = [dwW, wxShift(dwW, k, 1), dwW, wxShift(dwW, k, 2), nx], bd = [6, 10.5, 14, 17];
  for (let j = 0; j < 4; j++) if (Math.abs(hh - bd[j]) < 0.4) return { a: seq[j], b: seq[j + 1], bl: smoothS((hh - (bd[j] - 0.4)) / 0.8) };
  let i = 0; while (i < 4 && hh >= bd[i]) i++; return { a: seq[i], b: seq[i], bl: 0 };
}
const WXN = { clear: '快晴', fine: '晴れ', cloudy: '曇り', snow: '雪', blizzard: '吹雪', rain: '雨' };
const lerpHex = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
// 来場の波：朝に増え、昼にピーク、午後に減る（照明があれば夜も少し）
function visProf(h, lights) {
  if (h == null) return 1;
  let v = h < 7.5 ? 0 : h < 10.5 ? (h - 7.5) / 3 : h < 14 ? 1 : h < 16.5 ? 1 - (h - 14) / 2.5 * 0.55 : h < 17.5 ? 0.45 * (17.5 - h) : 0;
  if (lights && h >= 17 && h < 21.5) v = Math.max(v, 0.45 * clamp((21.5 - h) / 1.5, 0, 1) * clamp((h - 16.5), 0, 1));
  return v;
}
// 駐車場の車の台数の波（スキーヤーより早く埋まり、遅く空く）
function carProf(h, lights) { if (h == null) return 1; return h < 6 ? 0.05 : h < 9.5 ? 0.05 + (h - 6) / 3.5 * 0.95 : h < 15 ? 1 : h < 18 ? 1 - (h - 15) / 3 * 0.85 : lights && h < 21.5 ? 0.15 + 0.25 * clamp((21.5 - h) / 3.5, 0, 1) : 0.1; }
function curWeather() { return S.last ? S.last.w : (S.forecast[0] ? S.forecast[0].w : 'fine'); }
function newSkier() { return { c: Math.floor(Math.random() * visC()), t: Math.random(), sp: 0.06 + Math.random() * 0.07, col: JACKETS[Math.floor(Math.random() * JACKETS.length)], ph: Math.random() * 6, bd: Math.random() < 0.3, kid: Math.random() < 0.2 }; }
function liftSlotOf(s, i) {
  const ls = s && s.lifts && s.lifts[i], g = ls && ls.geo; if (ls && ls.type === 'carpet') { const b = g || LSLOT[i % LSLOT.length], L = Math.hypot(b.x1 - b.x0, b.y1 - b.y0) || 1, k = Math.min(1, (LIFT_TYPES.carpet.len || 120) / 3 / L), key = 'c' + [b.x0, b.y0, b.x1, b.y1].join(); if (ls._gk === key && ls._g) return ls._g;   /* 動く歩道は緩い斜面の約 120 m だけ（画面の 1 単位 ≒ 3 m） */
    const x1 = b.x0 + (b.x1 - b.x0) * k, y1 = b.y0 + (b.y1 - b.y0) * k, n = L * k, o = { x0: b.x0, y0: b.y0, x1, y1, len: n, nx: (y1 - b.y0) / n, ny: -(x1 - b.x0) / n, tf: 0, custom: !!g }; Object.defineProperty(ls, '_g', { value: o, writable: true, enumerable: false, configurable: true }); Object.defineProperty(ls, '_gk', { value: key, writable: true, enumerable: false, configurable: true }); return o; }
  if (!g) return LSLOT[i % LSLOT.length];
  const key = g.x0 + ',' + g.y0 + ',' + g.x1 + ',' + g.y1; if (ls._gk === key && ls._g) return ls._g;
  const dx = g.x1 - g.x0, dy = g.y1 - g.y0, n = Math.hypot(dx, dy) || 1; const o = { x0: g.x0, y0: g.y0, x1: g.x1, y1: g.y1, len: n, nx: dy / n, ny: -dx / n, tf: 0, custom: true };
  Object.defineProperty(ls, '_g', { value: o, writable: true, enumerable: false, configurable: true }); Object.defineProperty(ls, '_gk', { value: key, writable: true, enumerable: false, configurable: true }); return o;
}
function liftSlot(i) { return liftSlotOf(S, i); }
const atBase = l => l.y0 >= GROUND - 8;


/* ===== ビュワー上のピン（施設のレベル・索道の状態。タップで詳細） ===== */
let pinsOn = window.matchMedia('(max-width: 599px)').matches; try { const v = localStorage.getItem('gelande-pins2'); if (v != null) pinsOn = v === '1'; } catch (e) { }
const PINX = ['snowgun', 'parking', 'groomer', 'lights', 'restaurant', 'lodge', 'rental', 'shop', 'onsen', 'school'];
function pinLayout() { return PINX.map((id, i) => ({ id, x: FXPOS[id] != null ? FXPOS[id] : 100 + i * 60 })).sort((a, b) => a.x - b.x).map((p, i) => Object.assign(p, { row: i % 2 })); }
function drawPins(c, sc) {
  const u = 1 / sc, fs = 11 * u, ink = '#0f2630', pad = 4 * u;
  c.save(); c.font = `700 ${fs}px "Zen Kaku Gothic New","Hiragino Sans",sans-serif`; c.textBaseline = 'middle'; c.textAlign = 'center';
  pinLayout().forEach(p => {
    const F = FAC[p.id], l = lvOf(S, p.id), wk = workOf(S, 'fac', p.id), y = BASEY + (14 + p.row * 15) * u * 1.0;
    const txt = l > 0 ? String(l) : '＋', is = 10 * u, tw = c.measureText(txt).width, w = is + tw + pad * 2.6, h = 14 * u, x0 = p.x - w / 2;
    c.beginPath(); c.roundRect ? c.roundRect(x0, y - h / 2, w, h, 3 * u) : c.rect(x0, y - h / 2, w, h);
    c.fillStyle = wk ? '#e8591a' : l > 0 ? ink : 'rgba(251,252,252,.9)'; c.fill();
    if (l === 0 && !wk) { c.strokeStyle = ink; c.lineWidth = 1 * u; c.setLineDash([3 * u, 2 * u]); c.stroke(); c.setLineDash([]); }
    const fg = wk ? '#fff' : l > 0 ? '#fff' : ink; c.fillStyle = fg; c.fillText(txt, x0 + pad * 1.6 + is + tw / 2, y + 0.5 * u);
    const pp = pic2d(FPIC[p.id]); if (pp) { c.save(); c.translate(x0 + pad, y - is / 2); c.scale(is / 24, is / 24); c.strokeStyle = fg; c.lineWidth = 2.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(pp); c.restore(); }
  });
  // 索道：始点に番号と状態（緑=稼働 / 赤=故障・停止 / 橙=工事 / 琥珀=老朽）
  const nL = Math.min(S.lifts.length, LSLOT.length);
  for (let i = 0; i < nL; i++) {
    const ls = S.lifts[i], l = liftSlot(i), age = ls.age | 0, st = ls.cons ? 'c' : ls.down > 0 ? 'd' : !ls.on ? 'o' : age >= 25 ? 'a' : 'g';
    const col = { c: '#e8591a', d: '#c8382e', o: '#6b7c85', a: '#c98a00', g: '#1f7a5a' }[st], x = l.x0, y = l.y0 - 26 * u, r = 7 * u;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 1.4 * u; c.strokeStyle = '#fff'; c.stroke();
    c.fillStyle = '#fff'; c.font = `700 ${9.5 * u}px "Zen Kaku Gothic New",sans-serif`; c.fillText(String(i + 1), x, y + 0.4 * u);
    c.beginPath(); c.moveTo(x, y + r); c.lineTo(x, l.y0 - 12 * u); c.lineWidth = 1 * u; c.strokeStyle = col; c.stroke();
  }
  c.restore();
}
function tapPin(x, y, sc) {
  const u = 1 / sc; if (!pinsOn) return false;
  if (y > BASEY + 4 * u && y < BASEY + 40 * u) { let best = null, bd = 1e9; pinLayout().forEach(p => { const yy = BASEY + (14 + p.row * 15) * u, d = Math.hypot((x - p.x) * sc, (y - yy) * sc); if (d < bd) { bd = d; best = p; } }); if (best && bd < 20) { showItem({ t: 'fac', id: best.id }); return true; } }
  return false;
}

/* ===== 冬の来場者の行動：駐車場→リフト待ち→乗車→降り場→滑走→（食事など）→リフト待ち ===== */
const PLEN = new WeakMap(), LPH = [], PTK = [], RIDN = [], LBT = [];
function plenOf(p) { let v = PLEN.get(p); if (v == null) { v = 0; for (let i = 1; i < p.length; i++) v += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); PLEN.set(p, v); } return v; }
const liftN = (l, ty) => ty === 'ropeway' ? 2 : (ty === 'gondola' || ty === 'gondola10' || ty === 'funitel') ? 7 : ty === 'carpet' ? 0 : ty === 'tbar' ? Math.max(8, Math.round(l.len / 12)) : ty === 'rope' ? Math.max(8, Math.round(l.len / 9)) : Math.max(8, Math.round(l.len / 14));
const chairT = (ty, lph, k, N) => ty === 'ropeway' ? (lph * 0.5 + k * 0.5) % 1 : (lph + k / N) % 1;
const SEATN = { pair: 2, triple: 3, fquad: 4, funitel: 10, quad: 4, six: 6, gondola: 6, gondola10: 10, ropeway: 20, rope: 1, tbar: 2 };
const CHH = ty => ty === 'ropeway' ? 10 : (ty === 'gondola' || ty === 'gondola10' || ty === 'funitel') ? 7.5 : ty === 'carpet' ? 0 : ty === 'tbar' ? 7 : ty === 'rope' ? 2.7 : 5.8;
/* 上りと下りの索の開き（真ん中から片側）：座席が多いほど広く取り、いす同士が重ならないようにする */
const LOFS = { pair: 3.1, triple: 3.9, quad: 4.9, six: 6.6, gondola: 3.4, gondola10: 4.1, funitel: 4.1, ropeway: 4.6 }, lofs = ty => LOFS[ty] || 2.4;
/* 座る順：まん中の席から埋める */
const SEATO = { 2: [0, 1], 3: [1, 0, 2], 4: [1, 2, 0, 3], 6: [2, 3, 1, 4, 0, 5] };
function liftPos(l, ty, t, o) { const nT = Math.max(2, Math.round(l.len / 75)), f = t * nT, SAG = ty === 'ropeway' ? 1.7 : ty === 'rope' ? 0.35 : 1.1; return [l.x0 + (l.x1 - l.x0) * t + l.nx * o, l.y0 + (l.y1 - l.y0) * t + l.ny * o - CHH(ty) - Math.sin((f - Math.floor(f)) * Math.PI) * SAG]; }
// v80 乗り場の列：ロープで仕切った折り返しの列（ふもとは 1 列 18 人、中腹は 8 人）
const QPER = 18, QDX = 2.3, QDY = 4.4, QN = [];
function qSlot(l, k) { const dir = l.x1 >= l.x0 ? -1 : 1; if (!atBase(l)) { const row = Math.floor(k / 8), j = row % 2 ? 7 - (k % 8) : k % 8; return [l.x0 + dir * (3 + j * 2.4), l.y0 + 1.2 + row * 2.0]; } const row = Math.floor(k / QPER), j = row % 2 ? QPER - 1 - (k % QPER) : k % QPER; return [l.x0 + dir * (4 + j * QDX), GROUND + 3 + row * QDY]; }
function drawQueueRopes(c, l, n) { if (!atBase(l) || n < 4) return; const dir = l.x1 >= l.x0 ? -1 : 1, rows = Math.ceil(n / QPER), xa = l.x0 + dir * 2.6, xb = l.x0 + dir * (4 + (QPER - 1) * QDX + 1.6);
  c.strokeStyle = 'rgba(214,52,52,.85)'; c.lineWidth = 0.35; c.fillStyle = '#4a5560';
  for (let r = 0; r <= rows; r++) { const y = GROUND + 3 + r * QDY - QDY * 0.45, gapA = r > 0 && r < rows && r % 2 === 1, gapB = r > 0 && r < rows && r % 2 === 0, x1 = gapA ? xa + dir * 3 : xa, x2 = gapB ? xb - dir * 3 : xb; c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke(); for (let x = x1; dir < 0 ? x >= x2 - 0.1 : x <= x2 + 0.1; x += dir * 6) c.fillRect(x - 0.2, y - 1.2, 0.4, 1.4); } }
function restSpots() { const a = []; if (S.lv.restaurant > 0) a.push({ x: 308, y: BASEY + 35, hide: false }); if (S.lv.lodge > 0) a.push({ x: 400, y: BASEY + 34, hide: true }); if (lvOf(S, 'shop') > 0) a.push({ x: 580, y: BASEY + 34, hide: true }); if (lvOf(S, 'onsen') > 0) a.push({ x: 660, y: BASEY + 34, hide: true }); if (S.lv.rental > 0) a.push({ x: 500, y: BASEY + 35, hide: false }); return a; }
// v83 帰る人：4 分の 3 は近くの建物（着替え・食事）へ入って消え、残りは駐車場へ
function leaveWp(s, x) { const rs = restSpots(); if (rs.length && Math.random() < 0.75) { rs.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)); const r = rs[Math.floor(Math.random() * Math.min(2, rs.length))]; return [[x, s.lane], [r.x + (Math.random() - 0.5) * 6, r.y - 2]]; } return [[x, s.lane], [150, s.lane + 8]]; }
function spawnSkier(initial) {
  const s = newSkier(); s.sp = 0.07 + Math.random() * 0.05; s.fall = 0; s.lane = GROUND + 6 + Math.random() * 15; s.qwait = 0; s.fd = 1;
  if (initial) { s.st = 'glide'; s.t = Math.random() * 0.95; const p = pathOf(s.c); const q = posOn(p, s.t); s.x = q[0]; s.y = q[1]; }
  else { const rs = restSpots(), r0 = rs.length && Math.random() < 0.75 ? rs[Math.floor(Math.random() * rs.length)] : null;   // v83 着替えて建物から出てくる人が多い（駐車場から歩くと 1 日が終わってしまう）
    s.st = 'walk'; s.x = r0 ? r0.x + (Math.random() - 0.5) * 10 : 40 + Math.random() * 210; s.y = r0 ? r0.y - 3 - Math.random() * 5 : GROUND + 16 + Math.random() * 40; s.wp = null; s.nx = 'q'; s.needPlan = 'arrive'; }
  return s;
}
function pickLift(ctx, fromX, fromY) {
  let r = []; ctx.run.forEach((ok, i) => { if (ok) r.push(i); }); if (!r.length) return -1;
  const base = fromY == null || fromY >= GROUND - 8;
  if (base) { const b = r.filter(i => atBase(liftSlot(i))); if (b.length) r = b; r.sort((a, b) => Math.abs(liftSlot(a).x0 - fromX) - Math.abs(liftSlot(b).x0 - fromX)); return r[Math.floor(Math.random() * Math.min(2, r.length))]; }
  r.sort((a, b) => Math.hypot(liftSlot(a).x0 - fromX, liftSlot(a).y0 - fromY) - Math.hypot(liftSlot(b).x0 - fromX, liftSlot(b).y0 - fromY)); return r[0];
}
function planQueue(s, ctx, from) {
  const li = pickLift(ctx, from[0], from[1]); if (li < 0) { s.st = 'rest'; s.rt = 2; s.hid = false; return; }
  const l = liftSlot(li), k = ctx.qn[li]++, sl = qSlot(l, k);
  s.li = li; s.st = 'walk'; s.nx = 'q'; s.wi = 0;
  if (!atBase(l) || from[1] < GROUND - 8) s.wp = [sl];
  else s.wp = [[from[0], s.y > GROUND + 3 ? s.y : s.lane], [from[0] * 0.3 + sl[0] * 0.7, s.lane], sl];
}
function planCourse(s, top) {
  const nC = visC(), c = []; for (let i = 0; i < nC; i++) { const p = pathOf(i); c.push([i, Math.hypot(p[0][0] - top[0], p[0][1] - top[1])]); }
  c.sort((a, b) => a[1] - b[1]); const near = c.filter(z => z[1] < 45); const pool = near.length ? near : c.slice(0, Math.min(3, c.length)); s.c = pool[Math.floor(Math.random() * pool.length)][0]; const p0 = pathOf(s.c)[0];
  s.st = 'walk'; s.nx = 'glide'; s.wp = [[p0[0], p0[1]]]; s.wi = 0; s.t = 0; s.sp = 0.07 + Math.random() * 0.05;
}
/* 途中で終わる乗り物から：いちばん近いコースの、いちばん近い所から滑る */
function joinCourse(s, p) { let b = null; for (let i = 0; i < visC(); i++) { const q = pathOf(i); for (let j = 0; j < q.length - 2; j++) { const d = Math.hypot(q[j][0] - p[0], q[j][1] - p[1]) + (gradeOf(i) === 'g' ? 0 : 8); if (!b || d < b[0]) b = [d, i, j / (q.length - 1)]; } } if (!b) return planCourse(s, p); s.c = b[1]; s.st = 'walk'; s.nx = 'glide'; s.t0 = b[2]; s.t = b[2]; s.wp = [posOn(pathOf(b[1]), b[2])]; s.wi = 0; s.sp = 0.07 + Math.random() * 0.02; }
function planExit(s, ctx) {
  const p = pathOf(s.c), e = p[p.length - 1], from = [e[0], e[1]]; s.x = e[0]; s.y = e[1]; s.fd = 1;
  if (s.leave) { s.st = 'walk'; s.nx = 'gone'; s.wp = leaveWp(s, e[0]); s.wi = 0; return; }
  if (e[1] < GROUND - 8) {
    // 中腹で終わるコース：近くの乗り場へ並ぶか、続きのコースへ
    let best = -1, bd = 1e9; (ctx.run || []).forEach((ok, i) => { if (!ok) return; const l = liftSlot(i), d = Math.hypot(l.x0 - e[0], l.y0 - e[1]); if (d < bd) { bd = d; best = i; } });
    const nC = visC(), nx = []; for (let i = 0; i < nC; i++) { if (i === s.c) continue; const p = pathOf(i); let dm = 1e9, jm = 0; p.forEach((q, j) => { const d = Math.hypot(q[0] - e[0], q[1] - e[1]); if (d < dm && j < p.length - 2) { dm = d; jm = j; } }); if (dm < 30) nx.push([i, jm / (p.length - 1), dm]); }
    if (best >= 0 && bd < 45 && (!nx.length || Math.random() < 0.6)) { const l = liftSlot(best), k = ctx.qn[best]++, sl = qSlot(l, k); s.li = best; s.st = 'walk'; s.nx = 'q'; s.wp = [sl]; s.wi = 0; return; }
    if (nx.length) { const pk = nx[Math.floor(Math.random() * nx.length)], q = posOn(pathOf(pk[0]), pk[1]); s.c = pk[0]; s.st = 'walk'; s.nx = 'glide'; s.wp = [q]; s.wi = 0; s.t0 = pk[1]; return; }
    if (best >= 0) { const l = liftSlot(best), k = ctx.qn[best]++, sl = qSlot(l, k); s.li = best; s.st = 'walk'; s.nx = 'q'; s.wp = [sl]; s.wi = 0; return; }
  }
  const sp = restSpots(), r = Math.random();
  if (sp.length && r < 0.2) { const d = sp[Math.floor(Math.random() * sp.length)]; s.st = 'walk'; s.nx = 'rest'; s.spot = d; s.wp = [[e[0], s.lane], [d.x + (Math.random() - 0.5) * 12, s.lane], [d.x + (Math.random() - 0.5) * 8, d.y]]; s.wi = 0; return; }
  planQueue(s, ctx, from);
}
const BOARDC = ['#e8591a', '#1f6fb5', '#2a9d63', '#c44dff', '#e63946', '#14b8c4', '#f2b705', '#ff5fa2'], SKIC = ['#1c2a36', '#c0392b', '#2b82c6', '#e8eef2', '#2a9d63'];
const boardOf = s => BOARDC[Math.floor(s.ph * 10) % BOARDC.length], skiOf = s => SKIC[Math.floor(s.ph * 7) % SKIC.length];
// 人物：ウェア上下の色分け、日向と日陰、ヘルメットとゴーグル、グローブとブーツ
const PANTS = ['#1f2833', '#2c3e50', '#3b3f45', '#5b4a3a', '#1e3d32', '#e9edf0', '#46336b', '#20252b'], HELM = ['#f4f6f8', '#1c232b', '#c0392b', '#2b82c6', '#e8a33d', '#58636d'];
const LENS = ['#ff9f43', '#4fb3e8', '#c56cf0', '#f6d743'];
function figKit(s) {
  if (!s._k) { const h = Math.floor((s.ph || 0) * 997); s._k = { pc: PANTS[h % PANTS.length], hm: HELM[(h >> 3) % HELM.length], ln: LENS[(h >> 5) % LENS.length], jc: s.col, jd: RGBS(MIXC(RGB(s.col), [10, 20, 35], 0.32)), jl: RGBS(MIXC(RGB(s.col), [255, 255, 255], 0.22)), pd: null }; s._k.pd = RGBS(MIXC(RGB(s._k.pc), [0, 0, 0], 0.3)); if (s.col === '#ffffff') s._k.jc = '#f3f5f7'; }
  return s._k;
}
function figHead(c, k, hx, hy, r, face) {
  c.fillStyle = '#e9c3a0'; c.beginPath(); c.arc(hx, hy, r, 0, 7); c.fill();
  c.fillStyle = k.hm; c.beginPath(); c.arc(hx, hy - r * 0.08, r * 1.12, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(hx + r * 1.1, hy + r * 0.05); c.lineTo(hx - r * 1.1, hy + r * 0.05); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(hx - r * 0.35, hy - r * 0.6, r * 0.35, 0, 7); c.fill();
  c.fillStyle = '#20262c'; c.fillRect(hx - r * 1.05, hy - r * 0.05, r * 2.1, r * 0.55);
  if (face) { const g = c.createLinearGradient(0, hy - r * 0.05, 0, hy + r * 0.5); g.addColorStop(0, k.ln); g.addColorStop(1, '#3a2a5a'); c.fillStyle = g; c.fillRect(hx + r * 0.05, hy, r * 0.95, r * 0.45); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(hx + r * 0.2, hy + 0.05, r * 0.3, r * 0.12); }
}
/* tl：板の傾き（進む向きの斜面に合わせる。＋が先下がり）、fs：板の見える長さ（こちらを向くと短く見える） */
function drawSkiFig(c, s, x, y, lat, sw, fd, T, tl, fs) {
  if (tl == null) { tl = lat * 0.3; fs = 1; } const tb = tl * 0.35, tr = tl - tb;
  const hs = (s.kid ? 0.78 : 1) * 0.78, k = figKit(s), Y = v => -v * hs;
  c.fillStyle = 'rgba(40,70,100,.22)'; c.beginPath(); c.ellipse(x + 0.4, y + 0.6, 3.2 * fs, 0.55, tl * fd, 0, 7); c.fill();
  c.save(); c.translate(x, y); c.scale(fd, 1); c.rotate(tb); c.lineCap = 'round'; c.lineJoin = 'round';
  if (s.bd) {
    const cr = 0.55 + 0.35 * Math.abs(lat) + (s.crouch || 0), bc = boardOf(s), e = lat * 0.35;
    // 板
    c.save(); c.rotate(tr); c.scale(fs, 1); c.fillStyle = bc; c.beginPath(); c.moveTo(-3.6, 0.25 + e); c.quadraticCurveTo(-3.9, 0.85 + e, -3.2, 0.95 + e); c.lineTo(3.2, 0.55 - e); c.quadraticCurveTo(3.9, 0.45 - e, 3.6, -0.15 - e); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-3.1, 0.8 + e * 0.9, 6.2, 0.22);
    // ブーツと脚（膝を曲げる）
    c.fillStyle = '#1b2026'; c.fillRect(-1.9, -0.5, 1.3, 0.9); c.fillRect(0.6, -0.6, 1.3, 0.9); c.restore();
    const hipY = Y(1.9 + 0.2 - cr * 0.55), knY = Y(1.0);
    c.strokeStyle = k.pd; c.lineWidth = 1.05; c.beginPath(); c.moveTo(1.1, -0.3); c.lineTo(1.6, knY); c.lineTo(0.5, hipY); c.stroke();
    c.strokeStyle = k.pc; c.beginPath(); c.moveTo(-1.2, -0.3); c.lineTo(-0.5, knY); c.lineTo(-0.6, hipY); c.stroke();
    // 胴（横向き、少しかがむ）
    const sh = Y(4.0 - cr * 0.75);
    c.fillStyle = k.jc; c.beginPath(); c.moveTo(-1.25, hipY + 0.2); c.lineTo(1.25, hipY + 0.2); c.lineTo(1.05, sh + 0.3); c.quadraticCurveTo(0, sh - 0.25, -1.05, sh + 0.3); c.closePath(); c.fill();
    c.fillStyle = k.jd; c.beginPath(); c.moveTo(0.25, hipY + 0.2); c.lineTo(1.25, hipY + 0.2); c.lineTo(1.05, sh + 0.3); c.quadraticCurveTo(0.7, sh, 0.25, sh - 0.05); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(15,25,35,.35)'; c.lineWidth = 0.16; c.beginPath(); c.moveTo(-1.25, hipY + 0.2); c.lineTo(1.25, hipY + 0.2); c.lineTo(1.05, sh + 0.3); c.quadraticCurveTo(0, sh - 0.25, -1.05, sh + 0.3); c.closePath(); c.stroke();
    // 腕を広げる
    c.strokeStyle = k.jd; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-0.9, sh + 0.5); c.lineTo(-3.4, Y(3.0 + sw * 0.7 - cr * 0.5)); c.stroke();
    c.strokeStyle = k.jc; c.beginPath(); c.moveTo(0.9, sh + 0.5); c.lineTo(3.4, Y(3.0 - sw * 0.7 - cr * 0.5)); c.stroke();
    c.fillStyle = '#1b2026'; c.beginPath(); c.arc(-3.5, Y(3.0 + sw * 0.7 - cr * 0.5), 0.42, 0, 7); c.arc(3.5, Y(3.0 - sw * 0.7 - cr * 0.5), 0.42, 0, 7); c.fill();
    figHead(c, k, 0.15, sh - 1.05, 0.95, true);
  } else {
    const cr = 0.2 * Math.abs(lat) + (s.crouch || 0), kc = skiOf(s);
    // スキー板（先が反る）
    c.save(); c.rotate(tr); c.scale(fs, 1);
    [[0.55, 1], [1.25, 0.75]].forEach(([yy, a]) => { c.strokeStyle = kc; c.globalAlpha = a; c.lineWidth = 0.55; c.beginPath(); c.moveTo(-3.3, yy + 0.05); c.lineTo(3.0, yy - 0.1); c.quadraticCurveTo(3.7, yy - 0.15, 3.8, yy - 0.7); c.stroke(); });
    c.globalAlpha = 1; c.restore();
    c.fillStyle = '#1b2026'; c.beginPath(); c.roundRect ? c.roundRect(-0.9, -0.45, 1.9, 1.1, 0.3) : c.rect(-0.9, -0.45, 1.9, 1.1); c.fill();
    // 脚（膝を前に）
    const hipY = Y(2.0 - cr * 0.7), knY = Y(1.05);
    c.strokeStyle = k.pd; c.lineWidth = 0.95; c.beginPath(); c.moveTo(0.4, -0.3); c.lineTo(1.05, knY); c.lineTo(-0.1, hipY); c.stroke();
    c.strokeStyle = k.pc; c.beginPath(); c.moveTo(-0.2, -0.3); c.lineTo(0.55, knY + 0.1); c.lineTo(-0.5, hipY); c.stroke();
    // 胴（前傾）
    c.save(); c.translate(-0.3, hipY); c.rotate(0.22 + (s.crouch ? 0.25 : 0));
    const th = Y(2.0 - cr * 0.3);
    c.fillStyle = k.jc; c.beginPath(); c.moveTo(-1.05, 0.25); c.lineTo(1.0, 0.25); c.lineTo(0.95, th + 0.25); c.quadraticCurveTo(0, th - 0.3, -0.95, th + 0.25); c.closePath(); c.fill();
    c.fillStyle = k.jd; c.beginPath(); c.moveTo(0.2, 0.25); c.lineTo(1.0, 0.25); c.lineTo(0.95, th + 0.25); c.quadraticCurveTo(0.6, th - 0.05, 0.2, th - 0.1); c.closePath(); c.fill();
    c.fillStyle = k.jl; c.fillRect(-0.95, th * 0.5, 0.35, -th * 0.35);
    c.fillStyle = k.pc; c.fillRect(-1.05, 0.05, 2.05, 0.45);
    c.strokeStyle = 'rgba(15,25,35,.35)'; c.lineWidth = 0.16; c.beginPath(); c.moveTo(-1.05, 0.5); c.lineTo(1.0, 0.5); c.lineTo(0.95, th + 0.25); c.quadraticCurveTo(0, th - 0.3, -0.95, th + 0.25); c.closePath(); c.stroke();
    figHead(c, k, 0.2, th - 0.85, 0.9, true);
    c.restore();
    // 腕とストック
    const shx = 0.2, shy = hipY + Y(1.7), h1 = [1.7, Y(2.2 + sw * 0.4)], h2 = [2.3, Y(2.3 - sw * 0.4)];
    c.strokeStyle = k.jd; c.lineWidth = 0.62; c.beginPath(); c.moveTo(shx, shy); c.lineTo(h1[0], h1[1]); c.stroke();
    c.strokeStyle = k.jc; c.beginPath(); c.moveTo(shx + 0.4, shy + 0.1); c.lineTo(h2[0], h2[1]); c.stroke();
    c.strokeStyle = 'rgba(60,70,80,.9)'; c.lineWidth = 0.3; c.beginPath(); c.moveTo(h1[0], h1[1]); c.lineTo(-1.3, 1.15); c.moveTo(h2[0], h2[1]); c.lineTo(-0.5, 1.25); c.stroke();
    c.fillStyle = '#1b2026'; c.beginPath(); c.arc(h1[0], h1[1], 0.36, 0, 7); c.arc(h2[0], h2[1], 0.36, 0, 7); c.fill();
  }
  c.restore();
}
function drawWalkFig(c, s, x, y, fd, T, moving) {
  const hs = (s.kid ? 0.8 : 1) * 0.78, k = figKit(s), ph = T * 9 + s.ph * 3, sw = moving ? Math.sin(ph) * 0.9 : 0, bob = moving ? Math.abs(Math.sin(ph)) * 0.35 : Math.sin(T * 1.3 + s.ph) * 0.12;
  c.fillStyle = 'rgba(40,70,100,.2)'; c.beginPath(); c.ellipse(x + 0.3, y + 0.35, 2, 0.45, 0, 0, 7); c.fill();
  c.save(); c.translate(x, y); c.scale(fd, 1); c.lineCap = 'round'; c.lineJoin = 'round';
  const Y = v => -v * hs - bob, hip = Y(2.0), sh = Y(4.3);
  if (s.bd) { c.save(); c.translate(1.5, Y(3.5)); c.rotate(0.2); c.fillStyle = boardOf(s); c.beginPath(); c.roundRect ? c.roundRect(-0.6, -3.3, 1.25, 6.6, 0.6) : c.rect(-0.6, -3.3, 1.25, 6.6); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-0.15, -2.6, 0.35, 5.2); c.fillStyle = '#1b2026'; c.fillRect(-0.55, -1.2, 1.15, 0.5); c.fillRect(-0.55, 0.9, 1.15, 0.5); c.restore(); }
  // 脚（ブーツで歩く）
  c.strokeStyle = k.pd; c.lineWidth = 0.85; c.beginPath(); c.moveTo(0.3, hip); c.lineTo(0.3 - sw, -0.6); c.stroke();
  c.strokeStyle = k.pc; c.beginPath(); c.moveTo(-0.3, hip); c.lineTo(-0.3 + sw, -0.6); c.stroke();
  c.fillStyle = '#1b2026'; c.fillRect(-0.85 + sw, -0.75, 1.3, 0.8); c.fillRect(-0.25 - sw, -0.75, 1.3, 0.8);
  // 胴
  c.fillStyle = k.jc; c.beginPath(); c.moveTo(-1.05, hip + 0.35); c.lineTo(1.05, hip + 0.35); c.lineTo(1.0, sh + 0.3); c.quadraticCurveTo(0, sh - 0.25, -1.0, sh + 0.3); c.closePath(); c.fill();
  c.fillStyle = k.jd; c.beginPath(); c.moveTo(0.25, hip + 0.35); c.lineTo(1.05, hip + 0.35); c.lineTo(1.0, sh + 0.3); c.quadraticCurveTo(0.6, sh, 0.25, sh - 0.05); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(15,25,35,.35)'; c.lineWidth = 0.15; c.beginPath(); c.moveTo(-1.05, hip + 0.35); c.lineTo(1.05, hip + 0.35); c.lineTo(1.0, sh + 0.3); c.quadraticCurveTo(0, sh - 0.25, -1.0, sh + 0.3); c.closePath(); c.stroke();
  if (!s.bd) { const kc = skiOf(s); c.strokeStyle = kc; c.lineWidth = 0.5; c.beginPath(); c.moveTo(-0.6, sh + 0.9); c.lineTo(1.6, Y(8.2)); c.moveTo(-0.1, sh + 1.1); c.lineTo(2.3, Y(7.7)); c.stroke(); c.strokeStyle = 'rgba(60,70,80,.9)'; c.lineWidth = 0.3; c.beginPath(); c.moveTo(1.2, Y(3.2)); c.lineTo(2.1 + sw * 0.4, 0); c.stroke(); }
  // 腕
  c.strokeStyle = k.jd; c.lineWidth = 0.6; c.beginPath(); c.moveTo(0.6, sh + 0.5); c.lineTo(1.2 + (s.bd ? 0.4 : 0), Y(3.0) + (s.bd ? -0.4 : 0)); c.stroke();
  c.strokeStyle = k.jc; c.beginPath(); c.moveTo(-0.6, sh + 0.5); c.lineTo(-0.7 + sw * 0.6, Y(2.6)); c.stroke();
  c.fillStyle = '#1b2026'; c.beginPath(); c.arc(-0.7 + sw * 0.6, Y(2.6), 0.33, 0, 7); c.fill();
  figHead(c, k, 0.15, sh - 0.95, 0.88, true);
  c.restore();
}
function drawSeated(c, s, x, y, fd, SEAT) {
  const sx = x + (((SEATO[SEAT] || [])[s.z] ?? s.z) - (SEAT - 1) / 2) * 1.9, k = figKit(s);
  c.lineCap = 'round';
  // 胴（座って少し後ろにもたれる）
  c.fillStyle = k.jc; c.beginPath(); c.moveTo(sx - 0.85, y + 3.3); c.lineTo(sx + 0.85, y + 3.3); c.lineTo(sx + 0.8, y + 1.15); c.quadraticCurveTo(sx, y + 0.75, sx - 0.8, y + 1.15); c.closePath(); c.fill();
  c.fillStyle = k.jd; c.fillRect(sx + 0.2, y + 1.1, 0.65, 2.2);
  // 太ももと垂れた脚
  c.strokeStyle = k.pc; c.lineWidth = 0.75; c.beginPath(); c.moveTo(sx - 0.35, y + 3.35); c.lineTo(sx - 0.35 + fd * 0.6, y + 3.7); c.lineTo(sx - 0.25 + fd * 0.8, y + 5.4); c.moveTo(sx + 0.35, y + 3.35); c.lineTo(sx + 0.35 + fd * 0.6, y + 3.7); c.lineTo(sx + 0.45 + fd * 0.8, y + 5.4); c.stroke();
  c.fillStyle = '#1b2026'; c.fillRect(sx - 0.7 + fd * 0.8, y + 5.2, 1.6, 0.6);
  if (s._sum) { } else if (s.bd) { c.strokeStyle = boardOf(s); c.lineWidth = 1.05; c.beginPath(); c.moveTo(sx + fd * 0.2, y + 5.9); c.lineTo(sx + fd * 3.4, y + 7.6); c.stroke(); }
  else { c.strokeStyle = skiOf(s); c.lineWidth = 0.5; c.beginPath(); c.moveTo(sx - 1.3, y + 6.0); c.lineTo(sx + 3.2, y + 5.6); c.quadraticCurveTo(sx + 3.8, y + 5.5, sx + 3.9, y + 5.0); c.moveTo(sx - 1.0, y + 6.6); c.lineTo(sx + 3.5, y + 6.2); c.stroke(); }
  // 腕（安全バーに置く）
  c.strokeStyle = k.jd; c.lineWidth = 0.5; c.beginPath(); c.moveTo(sx + 0.7, y + 1.5); c.lineTo(sx + 0.9, y + 2.9); c.stroke();
  figHead(c, k, sx, y + 0.1, 0.82, false);
}
// v80 リフト待ち：運行状況の待ち時間（分）を、乗車時間（分）との比でアニメの時間に直し、その分だけ列で待ってから乗る
const RIDET = [];
function qTarget(i) { const ls = S.lifts[i]; if (!ls) return 0; const w = (V65.W || {})[ls.id] || 0, rm = LIFT_TYPES[ls.type].ride || 5; return w > 0 ? w / rm * (RIDET[i] || 6) : 0; }
function winterSkiers(c, dt, T, ctx) {
  const { nC, active, late } = ctx, nL = Math.min(S.lifts.length, LSLOT.length);
  ctx.run = []; ctx.qn = []; ctx.q = [];
  for (let i = 0; i < nL; i++) { const ls = S.lifts[i]; ctx.run[i] = !!(active && ls.on && ls.down <= 0 && !ls.cons); ctx.qn[i] = 0; ctx.q[i] = []; RIDN[i] = 0; }
  const rest = [];
  skiers.forEach(s => {
    if (s.st == null || s.c >= nC && s.st === 'glide') { if (s.st == null) { s.st = 'glide'; s.lane = GROUND + 6 + Math.random() * 15; s.fd = 1; } s.c = Math.min(s.c, nC - 1); }
    if (s.li != null && s.li >= nL) s.li = 0;
    if (s.st === 'q') { ctx.q[s.li].push(s); ctx.qn[s.li]++; } else if (s.st === 'walk' && s.nx === 'q' && s.li != null) ctx.qn[s.li]++;
    if (s.st === 'ride') RIDN[s.li]++;
  });
  for (let i = 0; i < nL; i++) { ctx.q[i].sort((a, b) => a.qt - b.qt); QN[i] = ctx.q[i].length; }
  // 乗車：チェアが乗り場を通るたびに、先頭の人から座席ぶん乗る
  for (let i = 0; i < nL; i++) {
    const ls = S.lifts[i], l = liftSlot(i), ty = ls.type, N = liftN(l, ty), lph = LPH[i] || 0, q = ctx.q[i];
    if (!PTK[i] || PTK[i].length !== N) PTK[i] = new Array(N).fill(null);
    if (ty === 'carpet') { LBT[i] = (LBT[i] || 0) - dt; if (ctx.run[i] && q.length && LBT[i] <= 0) { const s = q[0], sl = qSlot(l, 0); if (Math.hypot(s.x - sl[0], s.y - sl[1]) < 3) { if (T - (s.qt || 0) < qTarget(i)) continue; q.shift(); s.st = 'ride'; s.u = 0; s.li = i; s.z = 0; s.bT = T; LBT[i] = 1.2; } } continue; }
    for (let k = 0; k < N; k++) {
      const t = chairT(ty, lph, k, N), pv = PTK[i][k]; PTK[i][k] = t;
      if (pv != null && t < pv - 0.5 && ctx.run[i]) { const seat = SEATN[ty] || 2; for (let z = 0; z < seat && q.length; z++) { const s = q[0], sl = qSlot(l, 0); if (Math.hypot(s.x - sl[0], s.y - sl[1]) > 9 + z * 3 || T - (s.qt || 0) < qTarget(i)) break; q.shift(); s.st = 'ride'; s.k = k; s.z = z; s.pt = t; s.li = i; s.bT = T; } }
    }
  }
  skiers.forEach(s => {
    const sm = !reduceMotion;
    if (s.needPlan === 'arrive') { s.needPlan = null; planQueue(s, ctx, [s.x, s.y]); if (s.st === 'rest') { s.rt = 3; } }
    // ---- 歩き（降り場→コース、コース→待ち行列、休憩所へ）----
    if (s.st === 'walk') {
      if (!s.wp) { planQueue(s, ctx, [s.x, s.y]); }
      if (s.wp) {
        const w = s.wp[s.wi], sp = (s.nx === 'gone' ? 32 : 20) * (s.kid ? 0.8 : 1) * (0.85 + (s.ph % 1) * 0.3), dx = w[0] - s.x, dy = w[1] - s.y, d = Math.hypot(dx, dy), stp = sp * dt;
        if (d <= stp) { s.x = w[0]; s.y = w[1]; s.wi++; if (s.wi >= s.wp.length) {
          if (s.nx === 'q') { s.st = 'q'; s.qt = T; s.qwait = 0; }
          else if (s.nx === 'glide') { s.st = 'glide'; s.t = s.t0 || 0; s.t0 = 0; s.gr = 0; }
          else if (s.nx === 'rest') { s.st = 'rest'; s.rt = 5 + Math.random() * 9; s.hid = !!(s.spot && s.spot.hide); }
          else if (s.nx === 'gone') s.gone = true;
        } } else { s.x += dx / d * stp; s.y += dy / d * stp; if (Math.abs(dx) > 0.3) s.fd = dx > 0 ? 1 : -1; }
      }
      const fn = () => drawWalkFig(c, s, s.x, s.y, s.fd, T, true); fn.y = s.y; (s.y > GROUND - 3 ? late : { push: f => f() }).push(fn);
      return;
    }
    if (s.st === 'q') {
      if (s.leave) { s.st = 'walk'; s.nx = 'gone'; s.wp = leaveWp(s, s.x); s.wi = 0; return; }
      const l = liftSlot(s.li), k = Math.max(0, ctx.q[s.li].indexOf(s)), sl = qSlot(l, k), dx = sl[0] - s.x, dy = sl[1] - s.y, d = Math.hypot(dx, dy), stp = 6.4 * dt;
      if (d > stp) { s.x += dx / d * stp; s.y += dy / d * stp; if (Math.abs(dx) > 0.3) s.fd = dx > 0 ? 1 : -1; } else { s.x = sl[0]; s.y = sl[1]; s.fd = l.x1 >= l.x0 ? 1 : -1; }
      if (!ctx.run[s.li] && active) { s.qwait += dt; if (s.qwait > 9) { s.qwait = 0; const li = pickLift(ctx, s.x); if (li >= 0 && li !== s.li) { const l2 = liftSlot(li); ctx.q[s.li] = ctx.q[s.li].filter(z => z !== s); s.li = li; s.st = 'walk'; s.nx = 'q'; s.wp = [[s.x, s.lane], qSlot(l2, ctx.qn[li]++)]; s.wi = 0; } } }
      const moving = d > stp * 1.5;
      { const fq = () => drawWalkFig(c, s, s.x, s.y, s.fd, T, moving); fq.y = s.y; fq.x = s.x; late.push(fq); } return;
    }
    if (s.st === 'rest') {
      s.rt -= dt; if (s.rt <= 0) { s.hid = false; if (s.leave) { s.st = 'walk'; s.nx = 'gone'; s.wp = leaveWp(s, s.x); s.wi = 0; } else planQueue(s, ctx, [s.x, s.y]); return; }
      if (!s.hid) { const fr = () => { drawWalkFig(c, s, s.x, s.y, s.fd, T, false); if (sm && (s.ph % 2) < 1) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(s.x + s.fd * 2.4, s.y - 4.6 - ((T * 0.8 + s.ph) % 1) * 2.4, 0.6, 0, 7); c.fill(); } }; fr.y = s.y; fr.x = s.x; late.push(fr); } return;
    }
    // ---- リフト乗車中 ----
    if (s.st === 'ride') {
      const ls = S.lifts[s.li], l = liftSlot(s.li), ty = ls.type, N = liftN(l, ty);
      let t, arrived = false; const car0 = ty === 'carpet';
      if (ty === 'carpet') { s.u += (ctx.run[s.li] || RIDN[s.li] > 0 && ls.down <= 0 ? 7 : 0) * dt / l.len; t = s.u; arrived = s.u >= 1; }
      else { t = chairT(ty, LPH[s.li] || 0, s.k, N); if (t < s.pt - 0.5) arrived = true; s.pt = t; }
      if (arrived) { if (s.bT != null && T > s.bT) { const d = T - s.bT; RIDET[s.li] = RIDET[s.li] ? RIDET[s.li] * 0.9 + d * 0.1 : d; } s.bT = null; if (car0) joinCourse(s, [l.x1, l.y1]); else planCourse(s, [l.x1, l.y1]); s.x = l.x1; s.y = l.y1; return; }
      const gond = ty === 'gondola' || ty === 'gondola10' || ty === 'funitel' || ty === 'ropeway', tow = ty === 'rope' || ty === 'tbar', car = ty === 'carpet';
      if (gond) { s.x = l.x0 + (l.x1 - l.x0) * t; s.y = l.y0 + (l.y1 - l.y0) * t; return; }
      if (tow) { const f = towFoot(l, ty, t, s.z) || towAt(l, t, TOWO[ty] + 1); s.x = f[0]; s.y = f[1]; drawTowRider(c, s, f[0], f[1], (l.x1 - l.x0) / l.len, (l.y1 - l.y0) / l.len, ty, T, towHold(l, ty, t, f)); return; }
      if (car) { const x = l.x0 + (l.x1 - l.x0) * t + l.nx * (car ? 0 : 2.4), y = l.y0 + (l.y1 - l.y0) * t + l.ny * (car ? 0 : 2.4) - (car ? 1 : 0); s.x = x; s.y = y; drawTowRider(c, s, x, y, (l.x1 - l.x0) / l.len, (l.y1 - l.y0) / l.len, 'carpet', T, [[1, -1.7]]); return; }
      const q = liftPos(l, ty, t, lofs(ty)); s.x = q[0]; s.y = q[1]; drawSeated(c, s, q[0], q[1], l.x1 >= l.x0 ? 1 : -1, SEATN[ty] || 2); return;
    }
    // ---- 滑走 ----
    const p = pathOf(s.c), pl = plenOf(p);
    if (s.fall > 0) s.fall -= dt; else if (sm && s.t > 0.15 && s.t < 0.85 && Math.random() < 0.012 * dt * (1 + (s.bd ? 0.6 : 0) + (50 - (S.last ? S.last.Q : 50)) / 100)) s.fall = 1.6 + Math.random();
    const a = posOn(p, s.t), b = posOn(p, Math.min(0.999, s.t + 0.02)), bl = Math.hypot(b[0] - a[0], b[1] - a[1]) + 1e-6, steep = clamp(Math.abs(b[1] - a[1]) / bl, 0, 1);
    // 進み方は道のりで（点の間隔が違っても速さが跳ねない）。ターンは滑った距離で刻み、腕前で弧の大きさと間隔を変える
    const n1 = p.length - 1, fi = Math.min(n1 - 1, Math.floor(clamp(s.t, 0, 0.9999) * n1)), seg = Math.hypot(p[fi + 1][0] - p[fi][0], p[fi + 1][1] - p[fi][1]) || pl / n1, v = s.sp * (0.5 + 1.0 * steep) * 230;
    const sk = clamp((s.sp - 0.07) / 0.05, 0, 1) * (s.kid ? 0.4 : 1), lam = s.bd ? 6 - sk * 2 : 7 - sk * 3.5, amp = (s.bd ? 3 - sk * 0.8 : 3.3 - sk * 1.6) * (s.gr == null ? 1 : s.gr) * clamp((1 - s.t) / 0.05, 0, 1);
    if (s.tp == null) s.tp = s.ph;
    if (!(s.fall > 0)) { s.t += v * dt / (seg * n1); s.tp += v * dt / lam; if (s.gr != null) s.gr = Math.min(1, s.gr + v * dt / 14); }
    s.crouch = steep > 0.8 ? 0.45 : 0;
    const q = posOn(p, Math.min(0.9999, s.t)), off = Math.sin(s.tp) * amp, x = q[0] + (b[1] - a[1]) / bl * off, y = q[1] - (b[0] - a[0]) / bl * off;
    const dxs = (b[0] - a[0]) / bl + (b[1] - a[1]) / bl * amp * Math.cos(s.tp) / lam; if (Math.abs(dxs) > 0.06) s.fd = dxs > 0 ? 1 : -1;
    s.x = x; s.y = y;
    if (s.t >= 1) { planExit(s, ctx); return; }
    if (s.fall > 0) {
      c.fillStyle = 'rgba(40,70,90,.22)'; c.fillRect(x - 3, y, 6, 0.9);
      c.save(); c.translate(x, y - 0.8); c.rotate(-1.35 * s.fd); c.fillStyle = s.col; c.fillRect(-1.1, -3.6, 2.2, 3); c.fillStyle = '#2b3946'; c.fillRect(-0.9, -0.6, 0.8, 1.6); c.fillRect(0.1, -0.6, 0.8, 1.6); c.fillStyle = '#ffe0c2'; c.beginPath(); c.arc(0, -4.6, 1.15, 0, 7); c.fill(); c.restore();
      if (s.bd) { c.strokeStyle = boardOf(s); c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 1, y - 0.4); c.lineTo(x + 5.5, y - 3.2); c.stroke(); } else { c.strokeStyle = skiOf(s); c.lineWidth = 0.6; c.beginPath(); c.moveTo(x + 2, y - 3.5); c.lineTo(x + 6, y - 5.2); c.moveTo(x - 3, y + 0.2); c.lineTo(x - 5.8, y - 1.2); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 4; k++) { const aa = s.fall * 5 + k * 1.6; c.beginPath(); c.arc(x - 2 + k * 1.6, y - 1.4 - Math.abs(Math.sin(aa)) * 2.2 * Math.min(1, s.fall), 0.7, 0, 7); c.fill(); }
      return;
    }
    const lat = Math.cos(s.tp), sw = Math.sin(T * 7 + s.ph * 3);
    // 板の向き：進む方向（コースの下り＋ターンの横）に合わせる。まっすぐ下りるときは、板を手前に向けて短く見せる
    { const ux = (b[0] - a[0]) / bl, uy = (b[1] - a[1]) / bl, m = amp * Math.cos(s.tp) / lam, vx = ux + uy * m, vy = uy - ux * m, w = clamp(Math.atan2(vy, Math.abs(vx)), -0.2, 0.78), k = 1 - Math.exp(-Math.max(dt, 0.004) * 14); s.tl = s.tl == null ? w : s.tl + (w - s.tl) * k; const f = clamp(0.52 + Math.abs(vx) * 0.75, 0.52, 1); s.fs = s.fs == null ? f : s.fs + (f - s.fs) * k; }
    drawSkiFig(c, s, x, y, lat, sw, s.fd, T, s.tl, s.fs);
    if (sm && SPRAY.length < 150 && Math.abs(lat) > 0.75 && Math.random() < 1.6 * dt) SPRAY.push({ x: x - lat * 1.5, y: y, vx: -lat * (10 + Math.random() * 8), vy: -(6 + Math.random() * 9), l: 0.55 });
  });
  skiers = skiers.filter(s => !s.gone);
}

