/* ================= Ver2：空を読む（天気図・夜の時間変化・今夜の段取り・雪の断面） =================
   公式の予報が教えるのは「雪」「吹雪」といった天気と気温まで。何 cm 降るか、夜のいつ降るかは、支配人が天気図から読む。
   天気そのもの（晴れ・雪・雨の出方、降雪量の分布）は v96 と同じ。気圧配置は、決まった天気に合う型をあとから当てているので、難易度は動かない。
   根拠
   - 山雪型（等圧線が縦縞で混む）と里雪型（日本海で等圧線が袋状にたるむ）：気象庁 北陸地方の天候「山雪／里雪」、tenki.jp「冬型の気圧配置って?」
   - JPCZ・南岸低気圧：気象庁 予報用語、tenki.jp、青森地方気象台「あおもりゆきだより」
   - 圧雪した雪が固まる（焼結）には約 8 時間。乾いた夜は閉場直後に、夜に降るなら朝に、冷え込むなら凍る前に、暖まるなら待ってから：
     WSL/SLF「Slope Preparation and Grooming」(2019)、Wintersport-Arena Sauerland、Stubai Glacier、Bregenzerwald の圧雪の説明
   - 効き目の大きさ（雪質 ±何点）はゲームの目安 */
const V2F = { hands: false };   // 重い計算（打った手の手応え）は画面があるときだけ動かす
function skU(s, day, k) { let h = Math.imul((s.sk | 0) ^ 0x9E3779B9, 2654435761) ^ Math.imul((s.season | 0) * 1009 + (day | 0) * 31 + (k | 0) * 7919, 1597334677); h = Math.imul(h ^ h >>> 15, 2246822519); h = Math.imul(h ^ h >>> 13, 3266489917); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function snowU(s) { return s._pk ? 0.5 : skU(s, s.day, 11); }   // その日の降り方の強さ 0〜1（見込みの計算では真ん中）
const NP0 = { leave: 0, early: false, gun: null, call: null };
function v2Ensure(s) {
  if (s.sk == null) s.sk = Math.floor(R() * 2147483647);
  if (!s.np) s.np = Object.assign({ g: 'fuke' }, NP0);
  if (!s.skyS) s.skyS = { n: 0, hit: 0, st: 0, best: 0 };
  if (!s.skyBook) s.skyBook = {};
  if (!s.pack) s.pack = s.depth > 0 ? [{ k: 'shimari', h: s.depth, d: -9 }] : [];
  if (!s.hands) s.hands = [];
  if (!s.reg) s.reg = {};
  if (!s.chron) s.chron = [];
  if (s.phase === 'green' && !s.tyBook) tyScan(s);
}
/* ---- 気圧配置の型 ---- */
const SKYT = {
  yama:     { n: '冬型（山雪型）', k: '西高東低。等圧線が縦に並ぶ', how: '等圧線の本数が多いほど季節風が強く、日本海から山へ雪雲が押し寄せます。筋状の雲が大陸の岸の近くから始まっていれば、寒気が強いしるしです。' },
  sato:     { n: '冬型（里雪型）', k: '日本海で等圧線が袋状にたるむ', how: '日本海の上に気圧の谷があり、雪雲の太い帯（JPCZ）ができます。帯の先に入った所だけが、短い時間にまとまって降ります。' },
  yowa:     { n: '冬型ゆるむ', k: '縦の等圧線がまばら', how: '季節風が弱まり、雪雲はとぎれがち。冬型の終わりかけです。' },
  nangan:   { n: '南岸低気圧', k: '本州の南を低気圧が東へ', how: '太平洋側や内陸に湿った雪を降らせます。日本海側の山では、曇りで終わることが多い型です。' },
  nihonkai: { n: '日本海低気圧', k: '日本海に低気圧、南から暖気', how: '低気圧に向かって南風が吹き込み、山でも雨になります。寒冷前線が通ったあとは急に冷えて、濡れた雪面が凍ります。' },
  futatsu:  { n: '二つ玉低気圧', k: '日本海と南岸に低気圧が並ぶ', how: '本州をはさんで 2 つの低気圧が進みます。広い範囲で荒れ、風も強まります。' },
  ido:      { n: '移動性高気圧', k: '高気圧の中心が日本の上', how: '風が弱く、よく晴れます。夜は放射冷却で冷え込み、造雪に向きます。' },
  obi:      { n: '帯状の高気圧', k: '高気圧が東西に長くのびる', how: '晴れが続きます。冷え込んだ夜は雪の表面に霜の結晶が育ち、次の雪が乗ると弱い層になります。' },
  tani:     { n: '気圧の谷', k: '弱い低気圧や前線が通る', how: '谷が通る前後だけ、短く降ります。通り過ぎる時刻が勝負です。' }
};
const SKYW = {   // 天気ごとの型の出やすさ（日本海側／内陸・太平洋側）
  sea: { blizzard: { yama: 6, futatsu: 2.5, sato: 1.5 }, snow: { yama: 5, sato: 3, tani: 2 }, rain: { nihonkai: 7, futatsu: 1.5, tani: 1.5 }, cloudy: { tani: 3.5, nangan: 3.5, yowa: 3 }, clear: { ido: 6, obi: 4 }, fine: { ido: 5, obi: 2, yowa: 3 } },
  inl: { blizzard: { nangan: 7, futatsu: 3 }, snow: { nangan: 6.5, tani: 2, yama: 1.5 }, rain: { nangan: 5, nihonkai: 5 }, cloudy: { tani: 5, sato: 2, nangan: 3 }, clear: { yama: 4, ido: 3.5, obi: 2.5 }, fine: { yama: 4, ido: 3.5, yowa: 2.5 } }
};
function seaSide(s) { return s.loc !== 'ng_karui'; }
function skyOf(s, idx) {   // idx 0 = 次に営業する日（夜が明けたらその日）
  const f = (s.forecast || [])[idx]; if (!f || f.ty) return null;
  const day = s.day + idx, W = SKYW[seaSide(s) ? 'sea' : 'inl'][f.w] || { ido: 1 }, ks = Object.keys(W), tot = ks.reduce((a, k) => a + W[k], 0);
  let x = skU(s, day, 3) * tot, t = ks[0]; for (const k of ks) { x -= W[k]; if (x <= 0) { t = k; break; } }
  if (f.w === 'snow' && f.t > -0.3 && t === 'yama') t = 'tani';
  return { t, u: skU(s, day, 11), w: f.w, tp: f.t, day, j: skU(s, day, 5), pk: skyPk(s, day) };
}
const PASS = ['tani', 'nangan', 'nihonkai', 'futatsu'];   // 低気圧や谷が通り過ぎる型。山の上を通る時刻 pk（前の日の 0 時から数えた時刻）が雪の降る時刻になる
function skyPk(s, day) { return 18.5 + skU(s, day, 21) * 13; }
function skyPrev(s) {   // きょう（終わった日）の型。まだ始まっていなければ、弱い冬型とみなす
  const q = s.skyLast; if (q && q.season === s.season && q.day === s.day - 1) return q;
  return { t: 'yowa', u: 0.3, w: 'cloudy', tp: s.forecast && s.forecast[0] ? s.forecast[0].t : -3, day: s.day - 1, j: 0.5, pk: 24 };
}
function snowPot(k) { return !k ? 0 : k.w === 'blizzard' ? 18 + 17 * k.u : k.w === 'snow' ? 6 + 10 * k.u : 0; }   // 雪のもと（立地の倍率を掛ける前）
/* ---- 夜の時間変化：前の日の 17 時から翌朝 9 時まで（1 時間ごと） ----
   きょうとあすの天気図のあいだをつないで決める。冬型が強まる途中なら明け方に、ゆるむ途中なら宵に多い。気圧の谷・低気圧は通る時刻で決まる */
const NH0 = 17, NHN = 16;
function nightOf(s) {
  const a = skyPrev(s), b = skyOf(s, 0); if (!b) return null; const L = LOCS[s.loc], p0 = snowPot(a), p1 = snowPot(b), wt = [], tp = [];
  const pass = PASS.includes(b.t), pk = b.pk, wide = b.t === 'futatsu' ? 6 : b.t === 'tani' ? 2.2 : 3.4;
  for (let i = 0; i < NHN; i++) { const h = NH0 + i, f = (h - 9) / 24;
    wt.push(pass ? Math.exp(-Math.pow((h - pk) / wide, 2)) : Math.pow(Math.max(0, p0 * (1 - f) + p1 * f), 1.6) * (0.75 + 0.5 * skU(s, b.day, 40 + i)));
    const clr = b.w === 'clear' || b.w === 'fine', base = a.tp * (1 - f) + b.tp * f, dip = clr ? 5.5 : b.w === 'cloudy' ? 2 : 1, dn = Math.sin(Math.PI * clamp((h - 17) / 16, 0, 1) * 0.86);
    let t = base - dip * dn + 0.6; if (b.t === 'nihonkai' || (b.t === 'futatsu' && b.w === 'rain')) t += 3 * Math.exp(-Math.pow((h - pk) / 3.4, 2)) - (h > pk + 2.5 ? 2.5 : 0); tp.push(Math.round(t * 10) / 10); }
  const tw = wt.reduce((x, y) => x + y, 0) || 1, wet = b.w === 'rain', snowy = b.w === 'snow' || b.w === 'blizzard', tot = p1 * L.snow * 0.8, sn = wt.map(x => snowy ? x / tw * tot : 0), rn = wt.map(x => wet ? x / tw * 24 : 0);
  const sum = (A, x, y) => { let q = 0; for (let i = 0; i < NHN; i++) if (NH0 + i >= x && NH0 + i < y) q += A[i]; return q; };
  const e = sum(sn, 17, 22) + sum(rn, 17, 22), m = sum(sn, 22, 28) + sum(rn, 22, 28), d = sum(sn, 28, 33) + sum(rn, 28, 33), all = e + m + d;
  const kind = all < 0.5 ? 'none' : Math.max(e, m, d) / all < 0.45 ? 'yodoshi' : e >= m && e >= d ? 'yoi' : d >= m ? 'ake' : 'fuke';
  return { a, b, sn, rn, tp, tot: Math.round(tot * 10) / 10, kind, tmin: Math.min(...tp), sum };
}
const NKIND = { none: '降らなかった', yoi: '宵のうちに集中', fuke: '夜更けに集中', ake: '明け方に集中', yodoshi: '夜通し降った' };
/* ---- 今夜の段取り ---- */
const SHIFT = { yoi: { n: '宵', tm: '17〜22 時', a: 17, b: 22, d: '閉場してすぐ。朝まで 10 時間あり、よく締まる' }, fuke: { n: '夜更け', tm: '22〜3 時', a: 22, b: 27, d: 'いつもの時刻。どの夜にも大きくは外さない' }, ake: { n: '明け方', tm: '3〜7 時半', a: 27, b: 31.5, d: '夜の雪をまとめて均す。締まる時間は短い' } };
const SHIFTK = ['yoi', 'fuke', 'ake'];
function shiftQ(N, g) {   // その時刻に圧雪したときの、朝の雪面の出来（比べるための点）と理由
  const H = SHIFT[g], after = N.sum(N.sn, H.b, 33), rAfter = N.sum(N.rn, H.b, 33), hrs = 33 - H.b, at = N.tp[clamp(Math.round((H.a + H.b) / 2) - NH0, 0, NHN - 1)], dawn = N.tp[NHN - 1], eve = N.tp[1], why = [];
  let q = Math.min(hrs, 8) / 8 * 6.5;
  if (hrs >= 8) why.push(['good', `朝まで ${Math.round(hrs)} 時間あり、雪がよく締まった`]); else if (hrs < 3) why.push(['bad', '締まる前に開場し、昼には荒れはじめた']);
  if (after > 1.5) { q -= Math.min(12, after * 0.72); why.push(['bad', `仕上げたあとに ${Math.round(after)} cm 積もり、せっかくの縞が埋まった`]); }
  else if (N.tot >= 5) why.push(['good', `夜の ${Math.round(N.tot)} cm をまとめて均せた`]);
  const wet = N.tp.slice(0, 6).some(t => t > 0) || N.rn.some(x => x > 0.5);
  if (wet && N.tmin < -1.5) { if (at > -1) { q += 3; why.push(['good', '濡れた雪が凍る前に均せた']); } else { q -= 5; why.push(['bad', '凍ったあとで、氷の塊が残った']); } }
  else if (dawn > eve + 1.5 && dawn > -1.5) { if (g === 'ake') { q += 2.5; why.push(['good', '暖まってゆるんだ雪を均せた']); } else if (g === 'yoi') { q -= 2; why.push(['bad', '均したあとに気温が上がり、表面がゆるんだ']); } }
  if (N.tot >= 22 && g === 'ake') { q -= 3.5; why.push(['bad', '雪が多く、開場までに全部は回れなかった']); }
  if (rAfter > 3) { q -= 2.5; why.push(['bad', '仕上げたあとに雨が当たった']); }
  return { q, why, after };
}
function bestShift(N) { return SHIFTK.map(g => [g, shiftQ(N, g).q]).sort((x, y) => y[1] - x[1])[0][0]; }
const CALLS = ['降らない', '10 cm 未満', '10〜25 cm', '25 cm 以上'];
function callOf(cm) { return cm < 1 ? 0 : cm < 10 ? 1 : cm < 25 ? 2 : 3; }
function setNP(s, k, v) { v2Ensure(s); if (k === 'g') s.np.g = SHIFT[v] || v === 'crew' ? v : 'fuke'; else if (k === 'leave') s.np.leave = clamp(v | 0, 0, Math.min(2, Math.max(0, nCourses(s) - 1))); else if (k === 'early') s.np.early = !!v; else if (k === 'gun') s.np.gun = v == null ? null : clamp(v | 0, 0, 2); else if (k === 'call') s.np.call = v == null ? null : clamp(v | 0, 0, 3); }
const EARLY_COST = 20;
/* 夜が明ける：1 日の計算の直前に呼ぶ。段取りの効き目を返す（見込みの計算では 0） */
function nightRun(s) {
  if (s._pk) return { q: 0, sat: 0, dem: 1, cost: s.np && s.np.early ? EARLY_COST : 0, gun: s.np ? s.np.gun : null };
  v2Ensure(s); const N = nightOf(s); if (!N) return { q: 0, sat: 0, dem: 1, cost: 0, gun: null };
  const np = s.np, has = s.lv.groomer > 0, best = bestShift(N); let g = np.g, by = 'me';
  if (g === 'crew') { by = 'crew'; g = skU(s, s.day, 61) < 0.4 + 0.18 * staffLv(s, 'groom') ? best : 'fuke'; }
  const mine = shiftQ(N, g), std = shiftQ(N, 'fuke'), top = shiftQ(N, best), dq = has ? clamp((mine.q - std.q) * 1.8, -14, 12) : 0;
  const lv = np.leave | 0, lok = N.tot >= 12, eok = N.tot >= 15;
  const out = { q: dq + (lv ? (lok ? -1 : -2.5) * lv : 0), sat: (lv && lok ? 1.8 * lv : 0) + (np.early && eok ? 1.5 : 0), dem: np.early && eok ? 1.03 : 1, buzz: lv && lok ? 0.05 * lv : 0, cost: np.early ? EARLY_COST : 0, gun: np.gun };
  s.nres = { day: s.day, season: s.season, t: N.b.t, w: N.b.w, u: N.b.u, lines: skyLines(s, 0), m: skyMetric(N.b).v, tot: N.tot, kind: N.kind, sn: N.sn.map(x => Math.round(x * 10) / 10), rn: N.rn.map(x => Math.round(x * 10) / 10), tp: N.tp, g, by, best, has, dq: Math.round(dq * 10) / 10, room: has ? Math.round((top.q - mine.q) * 18) / 10 : 0, why: mine.why, leave: lv, lok, early: np.early, eok, gun: np.gun, call: np.call };
  return out;
}
/* 1 日が終わったあと：読みの答え合わせ、天気図の経験、雪の断面 */
function skyAfter(s, r) {
  v2Ensure(s); const n = s.nres; if (!n || n.day !== r.day || n.season !== s.season) return;
  n.cm = Math.round(r.snowfall);
  if (n.call != null) { const k = s.skyS, ok = callOf(r.snowfall) === n.call; n.hit = ok; k.n++; if (ok) { k.hit++; k.st++; k.best = Math.max(k.best, k.st); addMorale(s, 0.6); } else k.st = 0; }
  const bk = s.skyBook[n.t] || (s.skyBook[n.t] = { n: 0, o: [] }); bk.n++; bk.o.push([n.m == null ? n.lines : n.m, n.cm, r.w === 'rain' ? 1 : 0]); if (bk.o.length > 28) bk.o.shift();
  s.skyLast = { t: n.t, u: n.u, w: r.w, tp: r.temp, day: r.day, season: s.season, j: skU(s, r.day, 5), pk: skyPk(s, r.day) };
  packDay(s, r, n); Object.assign(s.np, NP0);
}
/* 等圧線の本数：日本付近（東経 130〜145 度・北緯 38 度）を横切る 4 hPa ごとの線。気圧の場から数える */
function skyLines(s, idx) { const k = skyOf(s, idx); return k ? linesOf(k) : 0; }
/* 読みの手がかりになる数字：冬型は等圧線の本数、低気圧の型は中心気圧 */
function skyMetric(k) { if (PASS.includes(k.t)) { const q = skySys(k)[0]; let m = 9999; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) m = Math.min(m, skyP(k, q[0] + i * 8, q[1] + j * 8)); return { v: Math.round(m), l: '中心気圧', u: 'hPa' }; } return { v: linesOf(k), l: '等圧線', u: '本' }; }
const SITE = { hokkaido: [140.68, 42.86], hk_furano: [142.35, 43.33], hk_sapporo: [141.2, 43.08], nagano: [138.45, 36.92], ng_hakuba: [137.83, 36.7], ng_shiga: [138.52, 36.77], ng_karui: [138.6, 36.34], niigata: [138.8, 36.95], ni_myoko: [138.17, 36.88], ni_tsunan: [138.65, 37.0], yg_zao: [140.4, 38.16] };
function siteXY(s) { const p = SITE[s.loc] || SITE.nagano; return skyXY(p[0], p[1]); }
function skyMove(s, k, h) { return PASS.includes(k.t) ? siteXY(s)[0] - skySys(k)[0][0] + (h - k.pk) * 7 : 0; }   // 低気圧は 1 時間に約 45 km 東へ（1 px ≒ 6.5 km）
function linesOf(k) { let n = 0, prev = null; for (let i = 0; i <= 60; i++) { const [x, y] = skyXY(130 + i * 0.25, 38), v = Math.floor(skyP(k, x, y) / 4); if (prev != null) n += Math.abs(v - prev); prev = v; } return n; }
// 極投影（中心は東経 137 度）。海岸線（Natural Earth）と同じ式
const SKYW0 = 600, SKYH0 = 440, SKYK = 1611.1313, SKYY0 = 0.36397, SKYX0 = -0.0172105;
function skyXY(lo, la) { const r = Math.tan(Math.PI / 4 - la * Math.PI / 360), t = (lo - 137) * Math.PI / 180; return [SKYW0 / 2 + (r * Math.sin(t) - SKYX0) * SKYK, (r * Math.cos(t) - SKYY0) * SKYK]; }
/* 気圧の場：型ごとに、高気圧と低気圧（ガウス形）を置いて足す */
const SKYF = {};
function skySys(k) {
  if (k.sys) return k.sys;   // 夏の型は、自分で高気圧と低気圧を持っている
  const id = k.t + '|' + k.w + '|' + Math.round(k.u * 200) + '|' + Math.round(k.j * 200); if (SKYF[id]) return SKYF[id];
  const u = k.u, j = k.j - 0.5, st = k.w === 'blizzard' ? 0.72 + 0.4 * u : k.w === 'snow' ? 0.3 + 0.5 * u : 0.35 + 0.2 * u, A = [], P = (lo, la, a, sx, sy, r) => { const q = skyXY(lo, la); A.push([q[0], q[1], a, sx, sy == null ? sx : sy, r || 0, a < 0 && lo < 143 && PASS.includes(k.t) ? 1 : 0]); };
  if (k.t === 'yama') { P(111, 46.5, 24 + 8 * st, 170, 200); P(151 + j * 3, 46 + j * 2, -18 - 36 * st, 150, 190); }
  else if (k.t === 'sato') { P(111, 46.5, 22, 170, 190); P(153, 45 + j * 2, -20 - 12 * st, 140, 160); P(134.5 + j * 2, 39.8, -5 - 7 * st, 46, 62, 0.5); }
  else if (k.t === 'yowa') { P(112, 38, 14 + 3 * j, 170, 170); P(157, 48, -20, 140, 150); }
  else if (k.t === 'nangan') { P(138.5 + j * 5, 33.2 - Math.abs(j) * 1.2, -14 - 14 * st, 70, 58, -0.35); P(140, 47, 11, 150, 90); P(112, 42, 12, 130, 130); }
  else if (k.t === 'nihonkai') { P(135.5 + j * 3, 42.2, -20 - 14 * st, 84, 76); P(156, 32, 12, 130, 120); P(110, 42, 9, 120, 140); }
  else if (k.t === 'futatsu') { P(134.5 + j * 2, 40.8, -13 - 11 * st, 62, 58); P(139.5 + j * 3, 33.4, -12 - 12 * st, 62, 52); P(108, 44, 16, 130, 150); P(160, 38, 7, 90, 120); }
  else if (k.t === 'ido') { P(137.5 + j * 5, 37 + j * 2, 13 + 4 * u, 118, 92); P(159, 46, -20, 110, 110); P(116, 33 + j * 3, -8, 90, 70); }
  else if (k.t === 'obi') { P(122 + j * 4, 38, 11, 130, 62); P(142 + j * 4, 36.5, 12, 130, 60); P(150, 50, -16, 150, 80); P(135, 26, -7, 170, 50); }
  else { P(137 + j * 4, 38.8, -5 - 6 * st, 54, 66, 0.4); P(113, 40, 11, 130, 140); P(156, 38, 7, 110, 140); }
  const ks = Object.keys(SKYF); if (ks.length > 60) delete SKYF[ks[0]]; return (SKYF[id] = A);
}
function skyP(k, x, y, mv) { let p = 1014; const A = skySys(k); for (let i = 0; i < A.length; i++) { const q = A[i], c = Math.cos(q[5]), n = Math.sin(q[5]), dx = x - q[0] - (mv || 0) * q[6], dy = y - q[1], a = (dx * c + dy * n) / q[3], b = (-dx * n + dy * c) / q[4]; p += q[2] * Math.exp(-0.5 * (a * a + b * b)); } return p; }
/* ---- 雪の断面（日本雪氷学会の積雪分類にならう） ---- */
const SNK = { shin: { n: '新雪', c: '#ffffff' }, koshi: { n: 'こしまり雪', c: '#e6f0f6' }, shimari: { n: 'しまり雪', c: '#c9dce7' }, zarame: { n: 'ざらめ雪', c: '#a9bfcc' }, shimo: { n: '霜の層（弱層）', c: '#d0383a' }, hyou: { n: '氷板', c: '#5f8aa3' }, jinko: { n: '人工雪', c: '#d9e3c9' } };
function packDay(s, r, n) {
  const p = s.pack, day = r.day, nm = (n && n.tmin != null) ? n.tmin : Math.min(...((n && n.tp) || [r.temp]));
  p.forEach(l => { const a = day - l.d; if (l.k === 'shin' && a >= 2) l.k = 'koshi'; else if (l.k === 'koshi' && a >= 6) l.k = 'shimari'; else if (l.k === 'shimo' && a >= 14) { l.k = 'shimari'; } if (l.k === 'shin') l.h *= 0.82; else if (l.k === 'koshi') l.h *= 0.95; });
  if (r.snowfall >= 1) { if (s.hoar) { p.push({ k: 'shimo', h: 0.6, d: day }); s.hoar = 0; } p.push({ k: 'shin', h: r.snowfall, d: day }); }
  if (r.made > 0.3) { const t = p[p.length - 1]; if (t && t.k === 'jinko') t.h += r.made; else p.push({ k: 'jinko', h: r.made, d: day }); }
  if (r.temp > 0 || r.w === 'rain') { let left = 8 + r.melt * 2; for (let i = p.length - 1; i >= 0 && left > 0; i--) { const l = p[i]; if (l.k !== 'zarame' && l.k !== 'hyou') l.k = 'zarame'; left -= l.h; } s.wetTop = 1; s.hoar = 0; }
  else if (s.wetTop && r.temp < -1) { p.push({ k: 'hyou', h: 0.8, d: day }); s.wetTop = 0; }
  if ((r.w === 'clear' || r.w === 'fine') && nm < -8 && r.snowfall < 1) s.hoar = 1; else if (r.w === 'blizzard') s.hoar = 0;
  let rm = r.melt || 0; while (rm > 0 && p.length) { const l = p[p.length - 1]; if (l.h > rm) { l.h -= rm; rm = 0; } else { rm -= l.h; p.pop(); } }
  for (let i = p.length - 1; i > 0; i--) { const a = p[i], b = p[i - 1]; if (a.k === b.k && a.k !== 'shin') { b.h += a.h; b.d = Math.max(a.d, b.d); p.splice(i, 1); } }
  while (p.length > 16) { p[1].h += p[0].h; p.shift(); }
  const thin = l => l.k === 'shimo' || l.k === 'hyou', fix = p.filter(thin).reduce((a, l) => a + l.h, 0), sum = p.filter(l => !thin(l)).reduce((a, l) => a + l.h, 0), k = sum > 0 ? Math.max(0, s.depth - fix) / sum : 0; p.forEach(l => { if (!thin(l)) l.h = Math.round(l.h * k * 10) / 10; });
  if (!sum && s.depth > 1) p.unshift({ k: 'shimari', h: Math.round(s.depth), d: day }); s.pack = s.depth < 1 ? [] : p.filter(l => l.h > 0.2);
}
/* 雪崩の危険度 1〜5：3 日間の新雪、埋もれた弱い層、雨や暖気で見る */
function avalLv(s) {
  const h = s.hist || [], r = s.last, p = s.pack || []; let nw = 0, above = 0, weak = false; for (let i = p.length - 1; i >= 0; i--) { const l = p[i]; if (l.k === 'shimo') { weak = above >= 8; break; } above += l.h; if (l.k === 'shin' || (l.k === 'koshi' && s.day - l.d <= 4)) nw += l.h; }
  let v = nw / 32 + (weak ? 1.4 : 0) + (r && r.temp > 1 ? 0.8 : 0) + (r && r.w === 'rain' ? 0.8 : 0); if (s.depth < 60) v *= 0.4;
  return { lv: clamp(Math.round(1 + v), 1, 5), nw: Math.round(nw), weak };
}
const AVN = ['', '小さい', 'やや注意', '注意', '高い', '非常に高い'];
function avalF(s) { return [0, 0.55, 0.8, 1, 1.2, 1.4][avalLv(s).lv]; }
