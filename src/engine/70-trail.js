/* ================= Ver2 α4：引いたコースの地形 =================
   コースを引いた場所の向き・斜度・高さから、雪のたまり方・ゆるみ方・工費・雪崩の起きやすさを出す。
   根拠
   - 冬の季節風は北西から。風上の尾根は雪が飛ばされ、風下に吹きだまる（気象庁 予報用語「季節風」、日本雪氷学会「吹きだまり」）
   - 日の当たる斜面は春先と暖かい日にゆるみ、日陰は粉雪と硬い雪が残る（WSL/SLF「Slope Preparation and Grooming」2019）
   - 乾いた雪の雪崩は 30〜45 度の風下の急斜面で多い（SLF、日本雪崩ネットワーク）
   - 効き目の大きさはゲームの目安。開業時からあるコースと、α3 までに作ったコースは「平均的な斜面」とみなし、計算を変えない（難易度が動かないように） */
const TFDEG = { 北: 0, 東: 90, 南: 180, 西: 270 }, TDIR = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
const TKX = 1.25, TPROF = 1.4, TLZ = 600, TM = 1.19;   // 3D と同じ形（横 1.25 倍、奥行 600、山の断面は 1.4 乗）。TM は図の 1 単位の長さ（m）
function trFace(s) { const g = LOCGEO[s.loc]; return TFDEG[g ? g.face : '北'] || 0; }
function trPlan(p) { const R0 = Math.max(10, GROUND - ridgeY(p[0])), f = clamp((GROUND - p[1]) / R0, 0, 1); return [p[0] * TKX, -Math.pow(f, 1 / TPROF) * TLZ, GROUND - p[1], f, R0]; }
function trAspect(s, p) {   // その場所の斜面が向く方角（度。北 0・東 90）
  const [, , , f, R0] = trPlan(p), d = (ridgeY(p[0] + 6) - ridgeY(p[0] - 6)) / 12, t = Math.max(0.05, Math.pow(f, 1 / TPROF)), ax = d * f / TKX, az = R0 * TPROF * Math.pow(t, 0.4) / TLZ;
  return ((trFace(s) - Math.atan2(ax, az) * 180 / Math.PI) % 360 + 360) % 360;
}
const cosd = a => Math.cos(a * Math.PI / 180);
function trailOf(s, pts) {
  const n = pts.length, P = pts.map(trPlan), sl = []; let L = 0, sx = 0, sy = 0, hi = 0, L2 = 0;
  for (let i = 1; i < n; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), dh = P[i - 1][2] - P[i][2]; sl.push(Math.atan2(dh, Math.max(0.5, d)) * 180 / Math.PI); L += Math.hypot(d, dh); L2 += d; }
  pts.forEach((p, i) => { const a = trAspect(s, p); sx += cosd(a); sy += Math.sin(a * Math.PI / 180); hi += P[i][3]; }); hi /= n;
  const sm = sl.map((v, i) => { let a = 0, c = 0; for (let k = -2; k <= 2; k++) if (sl[i + k] != null) { a += sl[i + k]; c++; } return a / c; });
  const asp = (Math.atan2(sy, sx) * 180 / Math.PI + 360) % 360, drop = Math.max(0, P[0][2] - P[n - 1][2]), avg = Math.atan2(drop, Math.max(1, L2)) * 180 / Math.PI, max = Math.max(...sm);
  // 日当たり 0〜1（方角そのもの）。風は、この山の正面の斜面とくらべて −1（吹きだまる）〜 +1（飛ばされる）。立地ぜんたいの雪の多さは、もともと立地の降雪に入っている
  const F = trFace(s), sun = 0.5 + 0.5 * cosd(asp - 200), wind = clamp((cosd(asp - 315) - cosd(F - 315)) * (0.7 + 1.3 * hi), -1, 1);
  const k = clamp(1 - 0.16 * Math.max(0, wind) + 0.12 * Math.max(0, -wind) - 0.06 * (sun - 0.5 - 0.5 * cosd(F - 200)), 0.78, 1.14);
  return { asp: Math.round(asp), avg: Math.round(avg * 10) / 10, max: Math.round(max * 10) / 10, drop: Math.round(drop * TM), len: Math.round(L * TM / 10) * 10, hi: Math.round(hi * 100) / 100, sun: Math.round(sun * 100) / 100, wind: Math.round(wind * 100) / 100, k: Math.round(k * 1000) / 1000, av: max >= 26 && wind < -0.15 && hi > 0.45 ? 1 : 0, sl: sm.map(v => Math.round(v)) };
}
const trDirN = a => TDIR[Math.round(a / 45) % 8];
function crsTr(s, i) { const c = s.courses && s.courses[i]; return c && c.tr ? c.tr : null; }
function trK(s, i) { const t = crsTr(s, i); return t ? t.k : 1; }
function trShut(s, i) { const t = crsTr(s, i); return !!(t && t.av && s.phase === 'season' && s.pack && avalLv(s).lv >= 4); }   // 風下の急斜面は、雪崩の危険度が「高い」日は閉める
function trCostF(t) { return clamp(0.72 + 0.28 * t.len / 640 + (t.max > 26 ? 0.06 : 0), 0.8, 1.4); }
/* その日の雪質への効き目：開いているコースの平均。引いたコースがなければ 0 */
function trDayQ(s, i, T, w, snowfall) {   // この山の正面の斜面（平均）との差
  const t = crsTr(s, i); return t ? clamp(trQ0(s, t, T, w, snowfall) - trQ0(s, { sun: 0.5 + 0.5 * cosd(trFace(s) - 200), wind: 0 }, T, w, snowfall), -9, 7) : 0;
}
function trQ0(s, t, T, w, snowfall) {
  const spr = s.day > 85 ? 1.5 : 1, sunny = w === 'clear' || w === 'fine'; let q = 0;
  if (T > -3 && sunny) q += ((1 - t.sun) * 3 - t.sun * 6) * spr; else if (T > 0) q += ((1 - t.sun) * 2 - t.sun * 3) * spr;
  if (T < -7 && t.sun < 0.35) q -= 1.5;   // 冷え込んだ日陰は硬くなる
  if (T < -7 && t.sun > 0.6 && sunny) q += 2.5;   // 寒い晴れの日は、日なたがちょうどよくゆるむ
  if (snowfall >= 6) q += -t.wind * 4; return q;
}
function trailQ(s, T, w, snowfall) { if (!s.courses) return 0; const n = nCourses(s); let a = 0, o = 0; for (let i = 0; i < n; i++) if (courseOpen(s, i)) { o++; a += trDayQ(s, i, T, w, snowfall); } return o ? a / o : 0; }
/* 引いたコースの性格を短い言葉で */
function trTags(t) {
  const o = []; o.push(t.sun > 0.68 ? ['sun', '日なた', '寒い晴れの日はちょうどよくゆるみ、春先と暖かい日は早く傷む'] : t.sun < 0.32 ? ['shade', '日かげ', '粉雪が長く残り、春まで傷みにくい。冷え込んだ朝は硬い'] : ['', '日当たりは半々', '日なたと日かげの中間。くせがない']);
  o.push(t.wind > 0.28 ? ['wind', '風上', `季節風で雪が飛ばされ、積雪は約 ${Math.round((1 - t.k) * 100)} % 少ない`] : t.wind < -0.28 ? ['lee', '風下', `吹きだまりで積雪が約 ${Math.max(1, Math.round((t.k - 1) * 100))} % 多く、新雪の日に強い`] : ['', '風は横から', '雪の飛びとたまりは、ほぼ釣り合う']);
  if (t.av) o.push(['av', '雪崩に注意', '風下の急斜面。雪崩の危険度が「高い」日は閉めることになる']); return o;
}
function trNames(t, g) { const o = []; if (t.wind < -0.28) o.push('吹きだまり', 'ゆきぶくろ'); if (t.wind > 0.28) o.push('風切り', '風見尾根'); if (t.sun > 0.68) o.push('ひなた坂', '夕映え'); if (t.sun < 0.32) o.push('北の沢', '日かげ沢'); if (g === 'k') o.push('一枚板', '鷹落とし'); if (g === 'g') o.push('うさぎ道', '遠まわり'); if (g === 'r') o.push('白樺ライン', '中尾根'); return [...new Set(o)]; }
function crsNm(s, i) { return (s.cnm && s.cnm[i]) || `コース ${i + 1}`; }
function renameCourse(s, i, nm) { nm = String(nm || '').replace(/[<>&"]/g, '').trim().slice(0, 12); s.cnm = s.cnm || {}; if (nm) s.cnm[i] = nm; else delete s.cnm[i]; return { ok: true, msg: nm ? `「${nm}」と名づけました` : '名前を外しました' }; }
/* 引き直す：6 本目からの自動で置かれたコースは、1 度だけ無料で場所を決められる */
function rerouteInfo(s, i) { const free = i >= 5 && !(s.courses && s.courses[i]); return { free, base: Math.round(FAC.course.cost[clamp(Math.min(i, 4), 0, 4)] * 0.45), can: s.phase !== 'season' || free }; }
function rerouteCourse(s, i, raw) {
  ensureMgmt(s); if (i < 0 || i >= nCourses(s)) return { ok: false, msg: 'コースが見つかりません' }; const q = rerouteInfo(s, i); if (!q.can) return { ok: false, msg: '引き直しは、雪のない時期（夏・シーズン前）にできます' }; if (workOf(s, 'cdev', 'c' + i)) return { ok: false, msg: 'このコースは工事中です' };
  const ev = evalCourse(s, raw, i); if (!ev.ok) return { ok: false, msg: ev.why[0] }; const c = q.free ? 0 : Math.round(q.base * trCostF(ev.tr)); if (s.money < c) return { ok: false, msg: '資金が足りません' };
  s.money -= c; s.stats.capex += c; s.courses = s.courses || []; s.courses[i] = { pts: ev.pts, g: ev.g, len: ev.len, tr: ev.tr }; if (!q.free) { const d = cdevOf(s, i); d.st = 0; d.pipe = 0; if (d.f && d.f !== 'powder') d.f = ''; } if (s.rides) delete s.rides[i]; if (s.homo) delete s.homo[i];
  log(s, `${crsNm(s, i)}を引き直した${c ? `（${nf(c)} 万円）` : ''}。${trDirN(ev.tr.asp)}向き、標高差 ${ev.tr.drop} m。`, 'build'); return { ok: true, msg: `${crsNm(s, i)}を引き直しました${q.free ? '' : '。整地からやり直しです'}` };
}
/* おまかせの線：性格のちがう 3 本を提案する（指で引けない場面でも作れるように） */
const TRI = [['春まで雪が残る', (e, t) => (1 - t.sun) * 3 - Math.max(0, t.wind) * 2 + (e.g === 'r' ? 0.6 : 0) + t.drop / 300], ['初めての人にやさしい', (e, t) => (e.g === 'g' ? 3 : 0) - Math.abs(t.avg - 11) * 0.12 - t.max * 0.03 + t.len / 1500], ['大会を呼べる', (e, t) => t.drop / 60 - Math.abs(t.avg - 18) * 0.12 - (t.av ? 1.2 : 0) - t.sun * 1.2]];
function trailIdeas(s, skip) {
  const r = mkRnd((s.sk | 0) + s.season * 7 + nCourses(s) * 131 + 5), C = []; for (let q = 0; q < 150; q++) {
    const tx = 60 + r() * 680, bx = clamp(tx + (r() - 0.5) * 420, 24, 776), zg = 0.6 + r() * 2.6, am = 4 + r() * 38, ph = r() * 6.28, y0 = ridgeY(tx) + 8 + r() * 34, p = []; for (let i = 0; i <= 40; i++) { const t = i / 40, env = Math.sin(Math.PI * Math.min(1, t * 1.25) * 0.8); p.push([tx + (bx - tx) * t + Math.sin(t * Math.PI * zg + ph) * am * env, y0 + (GROUND - 1 - y0) * t]); }
    const e = evalCourse(s, p, skip); if (e.ok) C.push(e); }
  const out = []; TRI.forEach(([n, f]) => { const b = C.filter(e => !out.some(o => o.e === e)).map(e => [e, f(e, e.tr) - (e.note.length ? 0.8 : 0)]).sort((x, y) => y[1] - x[1])[0]; if (b) out.push({ n, e: b[0] }); }); return out;
}
