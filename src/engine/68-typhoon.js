/* ================= Ver2：夏の空 — 台風の進路を読む =================
   台風は低緯度では東風で西へ流され、太平洋高気圧のまわりを北上し、中・高緯度では偏西風で速度を上げて北東へ進む
   （気象庁「台風とは」https://www.jma.go.jp/jma/kishou/know/typhoon/1-1.html ）。
   だから高気圧の縁がどこにあるかで進路が決まる：西へ張り出せば日本海側へ、東へ下がれば東の海へ、縁が山のあたりなら直撃。
   台風で休む日の出方（1 日 1.2 %）は v96 のまま。ここでは、それを数日前から天気図で読めるようにし、
   近づくが逸れる台風を加えた。2 日前までに「振替を案内する」かを決める。何もしなければ損得は v96 と同じ。
   地図は 1 px がおよそ 6.5 km。予報円は先の予報ほど大きい（48 時間先で半径 約 200 km とした） */
const TYV = { up: 1.1, days: 3, miss: 0.7 }, TYM = { 6: 0.010, 7: 0.018, 8: 0.022, 9: 0.012 };   // 逸れる台風の出やすさ（月ごと。7〜10 月に接近が多い）
function tyMake(s, day, hit) { const a = skU(s, day, 92), b = skU(s, day, 93), off = hit ? (a - 0.5) * 26 : (b < 0.5 ? -1 : 1) * (42 + a * 52); s.typ = { day, hit: !!hit, off, e: clamp(-off / 74 + (skU(s, day, 94) - 0.5) * 1.15, -1.5, 1.5), p: Math.round(938 + skU(s, day, 95) * 38), act: 0 }; return s.typ; }
function tyScan(s) {
  if (s.phase !== 'green') { s.typ = null; return; } if (!s.tyBook) s.tyBook = { n: 0, ok: 0 }; if (!s.tyLog) s.tyLog = [];
  if (s.typ && s.day > s.typ.day + 1) s.typ = null; if (s.typ) return;
  const i = s.forecast.findIndex(f => f.ty); if (i >= 0) { tyMake(s, s.day + i, 1); return; }
  const d = s.day + 3; if (d < GREEN_LEN - 1 && skU(s, d, 91) < (TYM[greenDate(s, d).getMonth()] || 0)) tyMake(s, d, 0);
}
const tyLead = s => s.typ ? s.typ.day - s.day : 99;   // 0 = あす、1 = あさって
const tyCan = s => !!s.typ && s.phase === 'green' && tyLead(s) >= 1;
function tyAct(s, v) { if (!tyCan(s)) return false; s.typ.act = v ? 1 : 0; return true; }
function tyBefore(s) { return s.typ && s.typ.day === s.day && s.typ.act && !s.typ.hit ? TYV.miss : 1; }   // 振替を案内したのに来なかった日
function tyAfter(s) {
  const t = s.typ; if (!t || t.day !== s.day || t.done) return; t.done = 1; const ok = !!t.act === t.hit; s.tyBook.n++; if (ok) s.tyBook.ok++;
  s.tyLog.push({ d: s.day, season: s.season, hit: t.hit, act: t.act, off: Math.round(t.off), p: t.p }); if (s.tyLog.length > 14) s.tyLog.shift();
  if (t.act && t.hit) { s.gmods.push({ label: '振替のお客様', val: TYV.up, days: TYV.days }); log(s, `台風が直撃。先に振替を案内していたので、このあと ${TYV.days} 日の客足が 1 割増える。`, 'good'); }
  else if (t.act) log(s, '台風は逸れた。振替を案内していたので、きょうの客足は 3 割減った。', 'warn'); else if (!t.hit) log(s, '台風は逸れ、いつもどおり営業できた。', 'info');
}
/* 進路：いちばん近づく時刻を 0 とした H 時間後の位置（地図の px）。前は北北西へゆっくり、後は北東へ加速 */
const TYP0 = (() => { const o = {}; let x = 0, y = 0; o[0] = [0, 0]; for (let h = 1; h <= 60; h++) { const a = Math.min(64, 20 + h * 1.3) * Math.PI / 180, v = Math.min(9, 4.2 + h * 0.16); x += Math.sin(a) * v; y -= Math.cos(a) * v; o[h] = [x, y]; } x = y = 0; for (let h = -1; h >= -140; h--) { const a = Math.max(-34, 20 + h * 0.55) * Math.PI / 180, v = Math.max(2.2, 4.2 + h * 0.025); x -= Math.sin(a) * v; y += Math.cos(a) * v; o[h] = [x, y]; } return o; })();
function tyXY(s, H) { const t = s.typ, p = siteXY(s), a = clamp(H, -139, 59), i = Math.floor(a), f = a - i, A = TYP0[i], B = TYP0[i + 1] || A; return [p[0] + Math.cos(0.35) * t.off + A[0] + (B[0] - A[0]) * f, p[1] + Math.sin(0.35) * t.off + A[1] + (B[1] - A[1]) * f]; }
const tyR = lead => 6 + lead * 0.52;   // 予報円の半径
function tyFc(s, lead) {   // きょう 9 時に出た予報の、lead 時間先の中心（ずれは先ほど大きい。毎日出し直される）
  const t = s.typ, H = (s.day - 1 - t.day) * 24 - 3 + lead, q = tyXY(s, H), e = (k, d) => skU(s, d, k) + skU(s, d + 700, k) - 1, m = lead * 1.12; return [q[0] + (e(96, t.day) * 0.6 + e(97, s.day) * 0.7) * m, q[1] + (e(98, t.day) * 0.6 + e(99, s.day) * 0.7) * m * 0.8];
}
/* 夏の気圧配置 */
const GSKT = {
  natsu: { n: '夏型', k: '南に大きな高気圧、北に低気圧', how: '太平洋高気圧が日本をおおい、晴れて暑くなります。高原や山の上は、涼みに来る客が増える日です。' },
  fuchi: { n: '高気圧の縁', k: '高気圧が南へ下がる', how: '高気圧の縁をまわって湿った空気が入り、雲が広がりやすい日です。' },
  zensen: { n: '前線が停滞', k: '東西にのびる前線が動かない', how: '北と南の空気がぶつかる所に前線が居すわり、雨が続きます。台風が南にあると、雨はさらに強まります。' },
  rai: { n: '大気が不安定', k: '等圧線の間がひろく、はっきりしない', how: '地面が熱せられ、山で雲がわき立ちます。朝は晴れていても、昼すぎから雷雨になりやすい日です。' },
  ido: { n: '移動性高気圧', k: '高気圧が西から東へ', how: '秋の空気が入り、すっきり晴れます。見晴らしが良く、展望の客が伸びます。' },
  taifu: { n: '台風が接近', k: '等圧線の混んだ渦が南から', how: '台風は、太平洋高気圧の縁に沿って北へ進みます。縁（太い青の線）が山の真上にあれば直撃、西へ張り出していれば日本海側へ、東へ下がっていれば東の海へ抜けます。' }
};
function gsky(s, i) {   // i=-1 はきょう、0 はあす
  const f = i < 0 ? s.last : s.forecast[i]; if (!f) return null; const day = s.day + i, m = greenDate(s, day).getMonth(), u = skU(s, day, 1), j = skU(s, day, 2) - 0.5, p = siteXY(s), ty = s.typ && Math.abs(s.typ.day - day) <= 3, dry = f.w === 'fine' || f.w === 'clear';
  const t = ty ? 'taifu' : dry ? (m === 9 || (m === 8 && u < 0.5) ? 'ido' : 'natsu') : f.w === 'cloudy' ? 'fuchi' : m === 7 && u < 0.65 ? 'rai' : 'zensen', A = [], P = (dx, dy, a, sx, sy, r) => A.push([p[0] + dx, p[1] + dy, a, sx, sy, r || 0, 0]);
  if (t === 'natsu') { P(200 + j * 40, 78, 14, 230, 92); P(-130, 26 + j * 20, 5, 86, 48); P(-60, -190, -14, 250, 70); P(-290, 60, -9, 90, 120); }
  else if (t === 'fuchi') { P(250, 100, 12, 190, 90); P(-30 + j * 40, -96, -8, 96, 60); P(-280, 40, -5, 90, 110); }
  else if (t === 'zensen') { P(230, 110, 12, 210, 80); P(20, -140, 9, 170, 62); P(-20, 6 + j * 10, -8, 330, 25, -0.12); }
  else if (t === 'rai') { P(250, 90, 8, 210, 110); P(-20 + j * 30, 10, -3, 74, 60); P(-240, -90, -7, 110, 90); }
  else if (t === 'ido') { P(-20 + j * 60, 14, 13, 118, 84); P(210, -110, -17, 100, 100); P(-260, 40, -7, 90, 90); }
  else { P(228 - s.typ.e * 74, 54, 14, 150, 84); P(-60, -190, -12, 250, 66); P(-290, 0, -4, 90, 120); }
  return { g: 1, t, w: f.w, u, j: j + 0.5, tp: f.t != null ? f.t : f.temp, day, sys: A, id: 'g' + s.season + '|' + day + '|' + t };
}
