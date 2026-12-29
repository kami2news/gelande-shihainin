/* ================= 工事・コース描画 ================= */
const GROUND = 232;
const RIDGE = [[0, 196], [70, 168], [150, 132], [240, 96], [320, 64], [400, 40], [470, 62], [545, 92], [630, 120], [720, 152], [800, 178]];
function ridgeY(x) { for (let i = 1; i < RIDGE.length; i++) { if (x <= RIDGE[i][0]) { const a = RIDGE[i - 1], b = RIDGE[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } } return RIDGE[RIDGE.length - 1][1]; }
const DEF_COURSES = [
  { tx: 398, bx: 300, zig: 2.0, amp: 16, ph: 0.5, g: 'g' }, { tx: 372, bx: 200, zig: 2.5, amp: 20, ph: 1.4, g: 'r' },
  { tx: 420, bx: 420, zig: 1.5, amp: 24, ph: 2.5, g: 'k' }, { tx: 350, bx: 120, zig: 2.0, amp: 14, ph: 3.2, g: 'g' },
  { tx: 444, bx: 560, zig: 2.2, amp: 18, ph: 4.1, g: 'r' }
];
const DEF_PATHS = DEF_COURSES.map(c => {
  const pts = [], ty = ridgeY(c.tx) + 14;
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, env = Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5) * (1 - Math.pow(t, 3));
    pts.push([c.tx + (c.bx - c.tx) * t + Math.sin(t * Math.PI * c.zig + c.ph) * c.amp * env, ty + (GROUND - ty) * t]);
  }
  return pts;
});
/* ---- 地形：ゲームごとに山の形が変わる（seed=0は従来の形。古いセーブはこれ） ---- */
const RIDGE0 = RIDGE.map(p => p.slice()), DC0 = DEF_COURSES.map(c => Object.assign({}, c)), TERR = { seed: 0, dx: 0 };
function mkRnd(sd) { let a = (sd | 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function rebuildDefPaths() {
  DEF_PATHS.length = 0;
  DEF_COURSES.forEach(c => {
    const pts = [], ty = ridgeY(c.tx) + 14;
    for (let i = 0; i <= 40; i++) { const t = i / 40, env = Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5) * (1 - Math.pow(t, 3)); pts.push([c.tx + (c.bx - c.tx) * t + Math.sin(t * Math.PI * c.zig + c.ph) * c.amp * env, ty + (GROUND - ty) * t]); }
    DEF_PATHS.push(pts);
  });
}
function applyTerrain(seed) {
  seed = seed | 0; if (TERR.seed === seed && seed !== 0) return TERR; if (seed === 0 && TERR.seed === 0 && !TERR.dirty) return TERR;
  if (seed === 0) { RIDGE0.forEach((p, i) => { RIDGE[i][0] = p[0]; RIDGE[i][1] = p[1]; }); DC0.forEach((c, i) => Object.assign(DEF_COURSES[i], c)); TERR.seed = 0; TERR.dx = 0; TERR.dirty = false; rebuildDefPaths(); return TERR; }
  const r = mkRnd(seed), dx = Math.round((r() - 0.5) * 110), pk = 400 + dx;
  RIDGE0.forEach((p, i) => {
    let x = p[0]; if (i < 5) x = p[0] * pk / 400; else if (i > 5) x = 800 - (800 - p[0]) * (800 - pk) / 400; else x = pk;
    let y = p[1] + (r() - 0.5) * (i === 0 || i === 10 ? 26 : 20);
    if (i === 5) y = 28 + r() * 26;
    RIDGE[i][0] = x; RIDGE[i][1] = clamp(y, 24, 205);
  });
  const side = r() < 0.5 ? [2, 3] : [7, 8], bi = side[r() < 0.5 ? 0 : 1]; RIDGE[bi][1] = clamp(RIDGE[bi][1] - 6 - r() * 16, 40, 205);
  DC0.forEach((c, i) => { const d = DEF_COURSES[i]; Object.assign(d, c); d.tx = clamp(c.tx + dx, 40, 760); d.bx = clamp(c.bx + dx * 0.6 + (r() - 0.5) * 50, 30, 770); d.amp = c.amp * (0.7 + r() * 0.7); d.ph = c.ph + r() * 2; });
  TERR.seed = seed; TERR.dx = dx; TERR.dirty = true; rebuildDefPaths(); return TERR;
}
function courseOf(s, i) { return (s.courses && s.courses[i]) || { pts: DEF_PATHS[i % 5], g: DEF_COURSES[i % 5].g, def: true }; }
function courseGrades(s) { const o = { g: 0, r: 0, k: 0 }; const n = nCourses(s); for (let i = 0; i < n; i++) if (i < 5 || (s.courses && s.courses[i])) o[courseOf(s, i).g]++; return o; }
function resamplePts(pts, n) {
  const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = d[d.length - 1], out = []; if (L <= 0) return pts.slice();
  for (let k = 0; k <= n; k++) { const t = L * k / n; let i = 1; while (i < d.length - 1 && d[i] < t) i++; const a = pts[i - 1], b = pts[i], u = d[i] > d[i - 1] ? (t - d[i - 1]) / (d[i] - d[i - 1]) : 0; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }
  return out;
}
function evalCourse(s, raw, skip) {
  const why = []; if (!raw || raw.length < 2) return { ok: false, why: ['指でなぞってコースを描いてください'] };
  let pts = raw.slice(); if (pts[0][1] > pts[pts.length - 1][1] + 20) pts.reverse();
  { const cut = []; for (const q of pts) { if (q[1] >= GROUND - 1) { cut.push([q[0], GROUND - 1]); break; } cut.push(q); } pts = cut; }
  const first = pts[0], last = pts[pts.length - 1];
  // 下端がふもとに近ければふもとまでつなぐ。中腹で終わるコースも作れる
  if (last[1] >= GROUND - 22) pts = pts.concat([[last[0], GROUND - 1]]);
  if (first[1] > GROUND - 30) why.push('ふもとから始まっています。上から下へなぞってください');
  pts = resamplePts(pts, 40);
  let len = 0, up = 0; for (let i = 1; i < pts.length; i++) { const dy = pts[i][1] - pts[i - 1][1]; len += Math.hypot(pts[i][0] - pts[i - 1][0], dy); if (dy < -0.3) up++; }
  const a = pts[0], b = pts[pts.length - 1], chord = Math.hypot(b[0] - a[0], b[1] - a[1]), drop = b[1] - a[1];
  if (pts.some(q => q[1] < ridgeY(q[0]) + 4 || q[0] < 6 || q[0] > 794)) why.push('山の外（空）にはみ出しています');
  if (len < 70) why.push('コースが短すぎます（もう少し長くなぞってください）');
  if (up > pts.length * 0.22) why.push('登り坂が多すぎます。上から下へなぞってください');
  const n = nCourses(s);
  for (let i = 0; i < n; i++) { if (i === skip || (i >= 5 && !(s.courses && s.courses[i]))) continue; const o = courseOf(s, i).pts; let near = 0; pts.forEach(q => { if (o.some(r => Math.abs(r[0] - q[0]) < 9 && Math.abs(r[1] - q[1]) < 9)) near++; }); if (near > pts.length * 0.6) { why.push('既存のコースとほぼ重なっています'); break; } }
  const m = (drop / Math.max(1, len)) * (chord / Math.max(1, len)) * 1.15, g = m >= 0.78 ? 'k' : m >= 0.55 ? 'r' : 'g';
  const note = courseLinks(s, pts, skip);
  return { ok: why.length === 0, why, pts, g, len: Math.round(len), m, note, tr: trailOf(s, pts) };
}
// コースの上り口・下り口がリフトや他のコースとつながっているか（つながらなくても作れるが、知らせる）
function courseLinks(s, pts, skip) {
  const a = pts[0], b = pts[pts.length - 1], L = typeof LSLOT === 'undefined' ? 0 : Math.min(s.lifts.length, LSLOT.length), n = nCourses(s), out = [], has = i => i !== skip && (i < 5 || (s.courses && s.courses[i]));
  let upOK = false; for (let i = 0; i < L; i++) { const l = liftSlotOf(s, i); if (Math.hypot(l.x1 - a[0], l.y1 - a[1]) < 45) upOK = true; }
  for (let i = 0; i < n; i++) { if (!has(i)) continue; const p = courseOf(s, i).pts; if (p.some(q => Math.hypot(q[0] - a[0], q[1] - a[1]) < 14)) upOK = true; }
  if (!upOK) out.push('上り口の近くにリフトの降り場がありません（あとからリフトを引けます）');
  if (b[1] < GROUND - 8) { let dnOK = false; for (let i = 0; i < L; i++) { const l = liftSlotOf(s, i); if (Math.hypot(l.x0 - b[0], l.y0 - b[1]) < 45) dnOK = true; } for (let i = 0; i < n; i++) { if (!has(i)) continue; const p = courseOf(s, i).pts; if (p.some(q => Math.hypot(q[0] - b[0], q[1] - b[1]) < 14)) dnOK = true; } if (!dnOK) out.push('中腹で終わります。下り口の近くにリフトの乗り場か別のコースを用意してください'); }
  return out;
}
// 索道の線を評価（下の乗り場→上の降り場）
function evalLift(s, A, B, skip) {
  const why = []; if (!A || !B) return { ok: false, why: ['乗り場から降り場へ、まっすぐ線を引いてください'] };
  let a = A.slice(), b = B.slice(); if (a[1] < b[1]) { const t = a; a = b; b = t; }
  if (a[1] > GROUND - 14) a[1] = GROUND - 2;
  a[0] = clamp(a[0], 10, 790); b[0] = clamp(b[0], 10, 790);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), rise = a[1] - b[1];
  if (a[1] < ridgeY(a[0]) + 10 || b[1] < ridgeY(b[0]) + 6) why.push('山の外（空）にはみ出しています');
  for (let k = 1; k < 10; k++) { const t = k / 10, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; if (y < ridgeY(x) + 4) { why.push('途中で尾根を越えています'); break; } }
  if (len < 45) why.push('短すぎます（もう少し長く引いてください）');
  if (rise < 20) why.push('ほとんど登っていません。下から上へ引いてください');
  if (Math.abs(b[0] - a[0]) > rise * 2.6) why.push('横に寝すぎています（もっと上へ向けてください）');
  const L = Math.min(s.lifts.length, LSLOT.length);
  for (let i = 0; i < L; i++) { if (s.lifts[i].id === skip) continue; const l = liftSlotOf(s, i); if (Math.hypot(l.x0 - a[0], l.y0 - a[1]) < 10 && Math.hypot(l.x1 - b[0], l.y1 - b[1]) < 14) { why.push('既存の索道とほぼ重なっています'); break; } }
  const n = Math.min(5, lvOf(s, 'course')), note = [];
  let topOK = false; for (let i = 0; i < n; i++) { const p = courseOf(s, i).pts; if (Math.hypot(p[0][0] - b[0], p[0][1] - b[1]) < 45) topOK = true; }
  if (!topOK) note.push('降り場の近くにコースの上り口がありません');
  return { ok: why.length === 0, why, note, geo: { x0: Math.round(a[0] * 10) / 10, y0: Math.round(a[1] * 10) / 10, x1: Math.round(b[0] * 10) / 10, y1: Math.round(b[1] * 10) / 10 }, len: Math.round(len), lenF: clamp(len / 190, 0.5, 1.6) };
}
// 長さで建設費が変わる（駅舎は固定、索と支柱は長さに比例）
function liftLenCost(type, mk, lenF) { return Math.round(liftCost(type, mk) * (0.4 + 0.6 * (lenF == null ? 1 : lenF))); }
const GN = { g: '初級', r: '中級', k: '上級' };
const LDAYS = { carpet: 3, rope: 4, tbar: 4, pair: 6, triple: 7, fquad: 7, funitel: 13, quad: 8, six: 10, gondola: 12, gondola10: 14, ropeway: 16 };
function offSeason(s) { return !(s.phase === 'season' || s.phase === 'green'); }
function facDays(l) { return Math.min(10, 2 + l * 2); }
function workOf(s, k, id) { return (s.works || []).find(w => w.k === k && w.id === id); }
function addWork(s, w) { ensureMgmt(s); s.works.push(w); }
function tickWorks(s) {
  ensureMgmt(s);
  s.works = s.works.filter(w => {
    if (w.k === 'lift') { const l = s.lifts.find(x => x.id === w.id); if (!l) return false; w.days = l.down; if (l.down <= 0) { l.cons = false; log(s, `${liftName(s, l)}が完成。`, 'build'); return false; } return true; }
    w.days--; if (w.days > 0) return true;
    if (w.k === 'fac') { s.lv[w.id] = Math.max(lvOf(s, w.id), w.to); log(s, `${FAC[w.id].name}「${FAC[w.id].names[w.to]}」が完成。`, 'build'); }
    else if (w.k === 'course') { s.lv.course = Math.max(lvOf(s, 'course'), w.to); log(s, `コースが完成（${w.g ? GN[w.g] : ''}）。`, 'build'); }
    else if (w.k === 'cdev') { applyCdev(s, w.ci, w.what, w.to); log(s, `${w.label}が完成。`, 'build'); }
    return false;
  });
}
function finishWorks(s) {
  ensureMgmt(s);
  s.works.forEach(w => { if (w.k === 'lift') { const l = s.lifts.find(x => x.id === w.id); if (l) { l.down = 0; l.cons = false; } } else if (w.k === 'fac') s.lv[w.id] = Math.max(lvOf(s, w.id), w.to); else if (w.k === 'course') s.lv.course = Math.max(lvOf(s, 'course'), w.to); else if (w.k === 'cdev') applyCdev(s, w.ci, w.what, w.to); });
  s.works = [];
}
function rushCost(w) { return Math.max(10, Math.round(w.cost * 0.25)); }
function rushWork(s, k, id) {
  const w = workOf(s, k, id); if (!w) return { ok: false, msg: '工事は完了しています' };
  if (w.rushed) return { ok: false, msg: 'すでに急ぎ工事です' };
  const c = rushCost(w); if (s.money < c) return { ok: false, msg: '資金が足りません' };
  s.money -= c; s.stats.capex += c; w.rushed = true;
  if (k === 'lift') { const l = s.lifts.find(x => x.id === id); l.down = Math.max(1, Math.ceil(l.down / 2)); w.days = l.down; } else w.days = Math.max(1, Math.ceil(w.days / 2));
  log(s, `工事を急ぐ（${nf(c)} 万円）。`, 'build');
  return { ok: true, msg: `工期を短縮しました（${nf(c)} 万円）` };
}
function buildCourse(s, raw) {
  ensureMgmt(s); const l = lvOf(s, 'course'), F = FAC.course;
  if (l >= fmax(s, 'course')) return { ok: false, msg: `この山のコースは最大です（${CRS_N[fmax(s, 'course')]} 本）` };
  if (workOf(s, 'course', 'course')) return { ok: false, msg: 'コースを工事中です' };
  let c = F.cost[l], drawn = null; const at = nCourses(s);
  if (raw) { const ev = evalCourse(s, raw); if (!ev.ok) return { ok: false, msg: ev.why[0] }; drawn = { pts: ev.pts, g: ev.g, len: ev.len, tr: ev.tr }; c = Math.round(c * trCostF(ev.tr)); }
  if (s.money < c) return { ok: false, msg: '資金が足りません' };
  s.money -= c; s.stats.capex += c; const rk = applyRisk(s, c);
  if (!s.courses) s.courses = []; if (l < 5) { if (drawn) s.courses[l] = drawn; else delete s.courses[l]; } else if (drawn) s.courses[at] = drawn;   // 6 段目からは一度に何本か増える。描いた線は最初の 1 本に使い、残りはあとから場所を決められる
  const g = drawn ? drawn.g : (l < 5 ? DEF_COURSES[l].g : null);
  const rt = rk.extra ? `（工事費 +${rk.pct}%超過）` : '';
  if (offSeason(s)) { s.lv.course = l + 1; log(s, `コースを増設${g ? '（' + GN[g] + '）' : ''}（${nf(c)} 万円）。`, 'build'); return { ok: true, msg: `コースを増設しました${g ? '（' + GN[g] + '）' : ''}${rt}` }; }
  const d = 5 + Math.round(5 * rk.pct / 100 * 1.2); addWork(s, { k: 'course', id: 'course', to: l + 1, days: d, total: d, cost: c + rk.extra, g, label: 'コース' });
  log(s, `コースの工事を開始（${nf(c)} 万円・${d} 日）。`, 'build');
  return { ok: true, msg: `コースの工事を始めました（${d} 日）${rt}` };
}
/* --- v66 コースの整備（切り開き → 整地 → 造雪配管）と特色 ---
   実際の造成：1 ha を超える森林の開発には都道府県知事の許可（林地開発許可）がいり、運用基準では滑走コースの幅はおおむね 50 m 以下、
   切土は 1 ha あたりおおむね 1,000 m³ 以下（三重県・鳥取県などの林地開発許可の基準）。地形の改変は最小限にとどめ、裸地は緑化する。
   木を切っただけのコースは根株・藪・岩が雪に埋まるまで開けられず、伐根・切土盛土・排水・緑化をした斜面は少ない雪で開けられる。
   開けられる積雪は目安（切り開き 60 cm、整地 30 cm、造雪配管つき 20 cm）。整地は土を動かすので雪のない時期だけ。
   費用は目安：整地 500 万円/ha（伐根・小規模な切土盛土・排水・緑化）、造雪配管 1.2 万円/m（給水・給電の配管と消火栓型の接続口）。 */
const CST = [{ n: '切り開き', need: 60, d: '木を切って通り道を作っただけ。根株や藪が雪に埋まるまで開けられず、でこぼこで初心者には滑りにくい' }, { n: '整地', need: 30, d: '伐根・切土盛土・排水・緑化を済ませた斜面。少ない雪で開けられ、圧雪がよく効く' }];
const CFEAT = {
  '': { n: 'ふつう', cost: 0, d: 'ふつうの圧雪コース' },
  fam: { n: 'ファミリー', cost: 600, d: '幅を広げ、緩い迂回路をつける。家族連れと初心者の受けが良い', aff: { family: 0.03 }, sat: 0.4 },
  mogul: { n: 'こぶ', cost: 150, d: '一部を圧雪せずにこぶを育てる。上級者の受けが良い', aff: { core: 0.03 } },
  park: { n: 'パーク', cost: 900, upk: 1, d: 'ジャンプ台やレールを置く。若い客の受けが良いが、毎日の整備費（1 万円/日）がかかる', aff: { youth: 0.04 } },
  powder: { n: '非圧雪', cost: 0, d: '圧雪しない。新雪の日は上級者と海外客が喜ぶが、ふだんの雪質は下がる', aff: { core: 0.02, inb: 0.03 } }
};
const CFEAT_K = ['', 'fam', 'mogul', 'park', 'powder'];
function nCourses(s) { return COURSE_N[lvOf(s, 'course')] || lvOf(s, 'course'); }
function cdevInit(s) { if (s.cdev) return; const p = lvOf(s, 'snowgun') > 0 ? 1 : 0; s.cdev = []; for (let i = 0; i < nCourses(s); i++) s.cdev[i] = { st: 1, pipe: p, f: '' }; }
function cdevOf(s, i) { if (!s.cdev) cdevInit(s); return s.cdev[i] || (s.cdev[i] = { st: 0, pipe: 0, f: '' }); }
function courseNeed(s, i) { const d = cdevOf(s, i); return d.pipe && lvOf(s, 'snowgun') > 0 && d.st > 0 ? 20 : CST[d.st].need; }
/* v87 圧雪車は台数とコースの広さの釣り合いで効く。カタログの圧雪能力は平らな雪面で 1 時間に約 3 万 m²（北大 低温科学 28 輯）、
   斜面では落ちるので、一晩（6〜7 時間）で 1 台 約 8 ha とする。アルプスのフィス（460 ha・19 台）は 1 台あたり約 24 ha だが毎晩すべては圧雪しない。
   コースの幅は 40 m とみる。足りない分は圧雪されない斜面が残り、雪質の上乗せがその割合で減る。
   圧雪されていないコースは初心者・中級者が滑りにくいので、客を呼ぶ力は 4 割とみる（推定） */
const GR_M = [0, 1, 2, 3, 4, 5, 6, 8, 10], GR_HA = 8;
function groomNeedHa(s, openOnly) { const n = nCourses(s); let a = 0; for (let i = 0; i < n; i++) { const d = cdevOf(s, i); if (d.f === 'powder') continue; if (openOnly && !courseOpen(s, i)) continue; a += courseLenM(s, i) * 40 / 10000; } return a; }
function groomCov(s, openOnly) { const m = GR_M[lvOf(s, 'groomer')] || 0; if (!m) return 0; const need = groomNeedHa(s, openOnly); return need > 0 ? Math.min(1, m * GR_HA / need) : 1; }
function courseOpen(s, i) { return s.depth * trK(s, i) >= courseNeed(s, i) && !trShut(s, i); }
// コースの長さ（m）：画面の 1 単位をおよそ 3 m とみる（標準のコースで 700〜800 m）
function courseLenM(s, i) { const t = crsTr(s, i); if (t) return t.len; if (i >= 5) return 750; const c = courseOf(s, i); let L = c.len; if (!L) { L = 0; const p = c.pts; for (let k = 1; k < p.length; k++) L += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); } return Math.round(L * 3 / 10) * 10; }
function courseWidthM(s, i) { const d = cdevOf(s, i); return d.f === 'fam' ? 50 : courseOf(s, i).g === 'k' ? 30 : 40; }
function gradeCost(s, i) { return Math.max(300, Math.round(courseLenM(s, i) * courseWidthM(s, i) / 10000 * 500 / 10) * 10); }
function pipeCost(s, i) { return Math.round(courseLenM(s, i) * 1.2 / 10) * 10; }
function cdevStats(s) { const n = nCourses(s); let open = 0, rough = 0, graded = 0; const f = { fam: 0, mogul: 0, park: 0, powder: 0 };
  for (let i = 0; i < n; i++) { const d = cdevOf(s, i), o = courseOpen(s, i); if (o) { open++; if (d.st === 0) rough++; } if (d.st > 0) graded++; if (d.f && o) f[d.f]++; }
  return { n, open, rough, graded, f }; }
function devCourse(s, i, what, v) {
  ensureMgmt(s); const n = nCourses(s); if (i < 0 || i >= n) return { ok: false, msg: 'コースが見つかりません' };
  const d = cdevOf(s, i), key = 'c' + i; if (workOf(s, 'cdev', key)) return { ok: false, msg: 'このコースは工事中です' };
  const snowy = s.phase === 'season';
  let cost = 0, days = 0, label = '', to = null;
  if (what === 'grade') { if (d.st >= 1) return { ok: false, msg: 'すでに整地済みです' }; if (snowy) return { ok: false, msg: '整地は土を動かすので、雪のない時期（夏・シーズン前）にしかできません' }; cost = gradeCost(s, i); days = 12; label = '整地'; }
  else if (what === 'pipe') { if (d.pipe) return { ok: false, msg: 'すでに配管があります' }; if (d.st < 1) return { ok: false, msg: '先に整地が必要です' }; if (lvOf(s, 'snowgun') < 1) return { ok: false, msg: '造雪機がありません' }; if (snowy) return { ok: false, msg: '配管の埋設は雪のない時期にしかできません' }; cost = pipeCost(s, i); days = 6; label = '造雪配管'; }
  else if (what === 'feat') { if (!(v in CFEAT) || d.f === v) return { ok: false, msg: '変更はありません' }; if (v && d.st < 1 && v !== 'powder') return { ok: false, msg: '先に整地が必要です' }; cost = CFEAT[v].cost; days = cost ? 4 : 0; label = CFEAT[v].n; to = v; }
  else return { ok: false, msg: '' };
  if (s.money < cost) return { ok: false, msg: '資金が足りません' };
  s.money -= cost; s.stats.capex += cost;
  const nm = `コース ${i + 1}`;
  if (offSeason(s) || !days) { applyCdev(s, i, what, to); log(s, `${nm}：${label}${cost ? `（${nf(cost)} 万円）` : ''}。`, 'build'); return { ok: true, msg: `${nm}を「${label}」にしました` }; }
  addWork(s, { k: 'cdev', id: key, ci: i, what, to, days, total: days, cost, label: `${nm} ${label}` });
  log(s, `${nm}の${label}を始めた（${nf(cost)} 万円・${days} 日）。`, 'build');
  return { ok: true, msg: `${nm}の${label}を始めました（${days} 日）` };
}
function applyCdev(s, i, what, to) { const d = cdevOf(s, i); if (what === 'grade') d.st = 1; else if (what === 'pipe') d.pipe = 1; else if (what === 'feat') d.f = to || ''; }
function removeCourse(s, i) {
  const n = lvOf(s, 'course'); if (n <= 1) return { ok: false, msg: 'コースは最低 1 本必要です' };
  if (workOf(s, 'course', 'course')) return { ok: false, msg: '工事中は撤去できません' };
  if (i < 0 || i >= Math.min(5, n)) return { ok: false, msg: '見つかりません' };
  const back = Math.round(FAC.course.cost[n - 1] * 0.4);
  const arr = []; for (let k = 0; k < 5; k++) arr.push(courseOf(s, k)); arr.splice(i, 1); while (arr.length < 5) { const k = arr.length; arr.push({ pts: DEF_PATHS[k], g: DEF_COURSES[k].g, def: true }); }
  { const rest = (s.courses || []).slice(5); s.courses = arr.map(c => (c.def ? null : c)).concat(rest); } if (s.cnm) { const m = {}; Object.keys(s.cnm).forEach(k => { if (+k !== i) m[+k > i ? +k - 1 : +k] = s.cnm[k]; }); s.cnm = m; } if (s.homo) { const m = {}; Object.keys(s.homo).forEach(k => { if (+k !== i) m[+k > i ? +k - 1 : +k] = s.homo[k]; }); s.homo = m; }
  if (s.cdev) s.cdev.splice(i, 1);
  s.lv.course = n - 1; s.money += back; log(s, `コースを 1 本閉鎖（払戻 ${nf(back)} 万円）。`, 'build');
  return { ok: true, msg: `コースを閉鎖しました（払戻 ${nf(back)} 万円）` };
}

