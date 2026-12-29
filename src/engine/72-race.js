/* ================= Ver2 α4：公認コースと大会の階段 =================
   自分で引いたコースを公認に通し、町の大会から国際大会まで、何シーズンもかけて上っていく。勝負は、大会の朝の雪をどう仕上げるか。
   根拠
   - 公認の申請には、コースの方位・標高差・全長・平均斜度と最大斜度・積雪・風の影響を書く（全日本スキー連盟「競技施設公認規程」2026 年 7 月改正）
   - 回転・大回転の雪面は、できるだけ硬く仕上げる。競技中に降った雪は踏み固めるか取り除く（FIS 国際競技規則 802.1.4・902.2）
   - 雪が足りるかを大会の前に確かめる「スノーコントロール」があり、足りなければ中止になる（FIS の説明記事 2025 年 1 月）
   - 国スポ 2024 山形の大回転は、雪不足で高低差 300 m から 131 m に短くして行われた（山形県の発表）
   - 雪に水を入れて凍らせる仕上げは、競技のときだけに使う（WSL/SLF）
   ゲームの山は標高差が 200 m ほどなので、要る標高差は実際より小さくしてある。費用と採点はゲームの目安 */
const HOMO = [{ id: 'C', n: '公認 C', drop: 100, lo: 11, hi: 40, c: 60 }, { id: 'B', n: '公認 B', drop: 145, lo: 13, hi: 40, c: 140 }, { id: 'A', n: '公認 A', drop: 185, lo: 14.5, hi: 40, c: 320 }];
const RACES = [
  { id: 'town', n: '町民スキー大会', day: 47, cost: 60, homo: '', rep: 20, bed: 0, aud: 1.12, prize: [150, 100, 60, 20, 0], rg: [1.2, 0.8, 0.4, 0, -0.6], w: '近くの町の子どもから年配の人まで' },
  { id: 'ken', n: '県選手権 大回転', day: 61, cost: 220, homo: 'C', rep: 34, bed: 0, aud: 1.2, prize: [480, 340, 220, 90, 0], rg: [2.2, 1.5, 0.8, 0, -1.2], w: '県内の高校生と社会人の選手' },
  { id: 'nat', n: '全国選手権 大回転', day: 75, cost: 900, homo: 'B', rep: 50, bed: 1, aud: 1.35, prize: [2000, 1450, 950, 350, 0], rg: [3.6, 2.5, 1.3, 0, -2], w: '全国の代表選手。中継も入る' },
  { id: 'intl', n: '国際大会 大回転', day: 89, cost: 3000, homo: 'A', rep: 64, bed: 3, aud: 1.6, prize: [7000, 5000, 3300, 1200, 0], rg: [6, 4.2, 2.2, 0, -3.2], w: '世界を転戦する選手たち' }
];
const RGR = ['S', 'A', 'B', 'C', '中止'], RHOMO = { '': 0, C: 1, B: 2, A: 3 };
function homoOf(s, i) { return (s.homo && s.homo[i]) || ''; }
/* 公認の条件：1 つずつ「足りる・足りない」を返す */
function homoCheck(s, i, id) {
  const H = HOMO.find(h => h.id === id), t = crsTr(s, i), d = cdevOf(s, i), o = []; if (!t) return [{ t: '自分で引いたコース', ok: false, v: i < 5 ? '引き直すと対象になる' : '場所を決めると対象になる' }];
  o.push({ t: `標高差 ${H.drop} m 以上`, ok: t.drop >= H.drop, v: `${t.drop} m` }); o.push({ t: `平均斜度 ${H.lo} 度以上`, ok: t.avg >= H.lo, v: `${t.avg} 度` }); o.push({ t: '整地が済んでいる', ok: d.st >= 1, v: d.st >= 1 ? '済み' : 'まだ' });
  if (id !== 'C') o.push({ t: '造雪の配管がある', ok: !!d.pipe, v: d.pipe ? 'あり' : 'なし' }); if (id === 'A') o.push({ t: '雪崩の心配がない', ok: !t.av, v: t.av ? '風下の急斜面' : '問題なし' }); return o;
}
function homoNext(s, i) { return HOMO[RHOMO[homoOf(s, i)]] || null; }
function homologate(s, i) {
  ensureMgmt(s); const H = homoNext(s, i); if (!H) return { ok: false, msg: 'いちばん上の公認を取っています' }; const no = homoCheck(s, i, H.id).filter(x => !x.ok); if (no.length) return { ok: false, msg: `足りない条件：${no.map(x => x.t).join('・')}` };
  if (s.money < H.c) return { ok: false, msg: '資金が足りません' }; s.money -= H.c; s.stats.capex += H.c; (s.homo || (s.homo = {}))[i] = H.id; log(s, `${crsNm(s, i)}が「${H.n}」に通った（${nf(H.c)} 万円）。`, 'good'); return { ok: true, msg: `${crsNm(s, i)}が${H.n}に通りました` };
}
/* 招致：開催日の 20 日前まで。1 つ下の大会を B 以上で成功させていることが条件 */
function raceBest(s, id) { let b = 9; (s.raceLog || []).forEach(r => { if (r.id === id) b = Math.min(b, r.g); }); return b; }
function raceMiss(s, id) {
  const k = RACES.findIndex(r => r.id === id), r = RACES[k], m = []; { const nd = k === 3 ? 1 : 2; if (k > 0 && raceBest(s, RACES[k - 1].id) > nd) m.push(`${RACES[k - 1].n}を ${RGR[nd]} 以上で成功`); }
  if (s.rep < r.rep) m.push(`評判 ${r.rep}`); if (lvOf(s, 'lodge') < r.bed) m.push(`宿泊施設 ${r.bed} 段`); if (r.homo && !raceCourses(s, id).length) m.push(`公認 ${r.homo} のコース`); return m;
}
function raceCourses(s, id) { const r = RACES.find(x => x.id === id), n = nCourses(s), o = []; for (let i = 0; i < n; i++) if (cdevOf(s, i).f !== 'powder' && (!r.homo ? cdevOf(s, i).st > 0 : RHOMO[homoOf(s, i)] >= RHOMO[r.homo])) o.push(i); return o; }
function raceOpen(s) { return !s.scn && (s.phase !== 'season' || s.day < 100); }
function bidRace(s, id, ci) {
  ensureMgmt(s); const r = RACES.find(x => x.id === id); if (!r) return { ok: false, msg: '' }; if (s.race && s.race.se >= s.season && !s.race.done) return { ok: false, msg: 'すでに大会の予定があります。1 シーズンに 1 つずつです' };
  const m = raceMiss(s, id); if (m.length) return { ok: false, msg: '条件：' + m.join('・') }; const ok = raceCourses(s, id); if (!ok.includes(ci)) ci = ok[0]; if (ci == null) return { ok: false, msg: '使えるコースがありません' };
  const se = s.phase === 'season' ? (s.day <= r.day - 20 ? s.season : null) : s.phase === 'pre' ? s.season : s.season + 1; if (se == null) return { ok: false, msg: `受け付けは開催日の 20 日前までです。来季の分は夏から申し込めます` };
  if (s.raceLog && s.raceLog.some(x => x.se === se)) return { ok: false, msg: '今季の大会は終わりました' }; if (s.money < r.cost) return { ok: false, msg: '資金が足りません' };
  s.money -= r.cost; s.race = { id, ci, se, day: r.day, wet: 0, done: false }; log(s, `「${r.n}」の開催が決まった。会場は${crsNm(s, ci)}、${dlabel(new Date(s.startYear + (se - s.season), 11, 1 + r.day))}。`, 'good'); return { ok: true, msg: `${r.n}の開催が決まりました` };
}
function raceNow(s) { const q = s.race; return q && !q.done && q.se === s.season && s.phase === 'season' ? q : null; }
function raceIn(s) { const q = raceNow(s); return q ? q.day - s.day : null; }   // 0 なら、次に営業する日が大会の日（＝今夜が前夜）
function setRaceWet(s, v) { const q = raceNow(s); if (q) q.wet = v ? 1 : 0; }
const WETC = 30;
/* 大会の朝の雪：前の晩の段取り・水入れ・その後の雪・コースの向き・人の手で決まる。1 つずつの理由も返す */
function raceScore(s, q, r) {
  const n = s.nres && s.nres.day === r.day ? s.nres : null, t = crsTr(s, q.ci), W = []; let v = 56; const add = (d, tx) => { d = Math.round(d * 10) / 10; v += d; if (Math.abs(d) >= 1) W.push([d, tx]); };
  const H = n && SHIFT[n.g] ? SHIFT[n.g] : null; let aft = 0, at = r.temp; if (n && H) { n.sn.forEach((x, k) => { if (17 + k >= H.b) aft += x; }); at = n.tp[clamp(Math.round((H.a + H.b) / 2) - 17, 0, n.tp.length - 1)]; add(clamp(n.dq * 1.5, -18, 15), `${H.n}に圧雪${n.dq >= 1.5 ? '。時刻が合っていた' : n.dq <= -1.5 ? '。時刻が外れた' : ''}`); } else add(-14, '圧雪車がなく、雪面をそろえられなかった');
  if (q.wet) { if (at <= -5) add(16, `水を入れて ${at.toFixed(0)} ℃で凍らせ、最後の選手まで崩れない雪面になった`); else if (at <= -2) add(5, '水を入れたが冷え込みが足りず、半分だけ固まった'); else add(-14, '暖かい夜に水を入れ、雪がべたついた'); } else if (at <= -8) add(4, '強い冷え込みで、水なしでもよく締まった');
  if (aft > 2) add(-Math.min(16, aft * 0.9), `仕上げたあとに約 ${Math.round(aft)} cm 積もり、選手の前にかき出した`);
  if (r.w === 'blizzard') add(-22, '吹雪で視界が悪く、何度も中断した'); else if (r.w === 'rain') add(-20, '雨で雪面がゆるんだ'); else if (r.w === 'clear' || r.w === 'fine') add(4, '視界がよく、進行が順調だった');
  if (t) { if (r.temp > -3) add((0.5 - t.sun) * 14, t.sun < 0.5 ? '日かげの斜面で、昼まで硬さが残った' : '日なたの斜面で、後の選手ほど溝が深くなった'); if (t.wind > 0.3) add(-3, '風当たりが強く、旗門が何本か倒れた'); }
  add((lvOf(s, 'groomer') - 2) * 1.2 + staffLv(s, 'groom') * 2.5, '圧雪の担当と車の力'); if (s.cfg.staff === 2) add(4, '人手が足りていて、コース整備が早かった'); else if (s.cfg.staff === 0) add(-6, '人手が足りず、整備が追いつかなかった');
  return { v: clamp(Math.round(v), 0, 100), W: W.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])) };
}
function racePre(s) {   // 1 日の計算の前：当日は観客が来る
  const q = raceNow(s); if (!q) return; const R0 = RACES.find(r => r.id === q.id); if (q.day - s.day === 10 && !q.chk) { q.chk = 1; const dep = s.depth * trK(s, q.ci); log(s, dep >= 55 ? `大会の雪の検査に通った（${crsNm(s, q.ci)} 約 ${Math.round(dep)} cm）。` : `大会の雪の検査：${crsNm(s, q.ci)}の積雪は約 ${Math.round(dep)} cm。当日 40 cm に届かなければ中止になる。`, dep >= 55 ? 'good' : 'warn'); }
  if (q.day === s.day) { if (q.wet) addMoney(s, -WETC); addMod(s, { kind: 'demand', val: R0.aud, days: 1, label: R0.n }); }
}
function raceDay(s, r) {
  const q = raceNow(s); if (!q || q.day !== r.day) return null; const R0 = RACES.find(x => x.id === q.id), dep = s.depth * trK(s, q.ci); q.done = true; let g = 4, sc = { v: 0, W: [] }, why = '';
  if (!r.open || dep < 40) why = `雪が足りず（約 ${Math.round(dep)} cm）、中止になった`; else if (trShut(s, q.ci)) why = '雪崩の危険が高く、中止になった'; else { sc = raceScore(s, q, r); g = sc.v >= 86 ? 0 : sc.v >= 72 ? 1 : sc.v >= 56 ? 2 : 3; if (sc.v < 22) { g = 4; why = '雪面が荒れて競技にならず、途中で打ち切られた'; } }
  const m = R0.prize[g], rec = { id: q.id, se: s.season, d: r.day, ci: q.ci, nm: crsNm(s, q.ci), v: sc.v, g, W: sc.W.slice(0, 6), why, m, who: raceWho(s, q, g, sc.v), wx: r.w, tp: r.temp }; addMoney(s, m); addRep(s, R0.rg[g]); if (g < 2) s.buzz = clamp((s.buzz || 0) + 0.12 + 0.1 * RACES.indexOf(R0), -1, 1); if (g < 3) addMorale(s, 2 + (g === 0 ? 2 : 0));
  (s.raceLog || (s.raceLog = [])).push(rec); if (s.raceLog.length > 60) s.raceLog.shift(); log(s, g === 4 ? `${R0.n}：${why}。` : `${R0.n}が終わった。雪面の評価は ${RGR[g]}（${sc.v} 点）。${rec.who[0] ? rec.who[0].x : ''}`, g < 3 ? 'good' : 'warn'); return rec;
}
/* 常連が選手や手伝いとして加わる。中身は、その人の年齢とこれまでの通い方で変わる */
function raceWho(s, q, g, v) {
  const o = [], has = id => s.reg && s.reg[id] && !s.reg[id].gone ? s.reg[id] : null, age = id => { const x = regOf(id), y = s.reg[id]; return x.age + (s.season - y.se); }, u = skU(s, q.day, 91), pl = k => Math.max(1, Math.round(k * (1.5 - v / 100) * (0.6 + u))); if (g === 4) { if (has('fujita')) o.push({ id: 'fujita', x: '「雪のことは、だれのせいでもないよ」と藤田さん。撤収を最後まで手伝ってくれた。' }); return o; }
  if (has('hana')) { const a = age('hana'); if (q.id === 'town' && a < 16) o.push({ id: 'hana', x: `${a} 歳のハナさんは、子どもの部で ${pl(6)} 位。ゴールしてすぐ、もう 1 回滑りたいと言った。` }); else if (q.id === 'ken' && a >= 13 && a < 24) o.push({ id: 'hana', x: `ハナさん（${a}）が地元の代表で出場し、${pl(12)} 位。毎日滑ってきた斜面だった。` }); else if (q.id === 'nat' && a >= 16 && a < 28) o.push({ id: 'hana', x: `ハナさん（${a}）が全国の舞台に立った。${pl(22)} 位。応援の旗がいちばん多かった。` }); else if (q.id === 'intl' && a >= 17) o.push({ id: 'hana', x: `前走をつとめたハナさんが、だれも滑っていない雪に最初の線を引いた。` }); }
  if (has('tajima')) o.push({ id: 'tajima', x: q.id === 'town' ? `田島さんがチェアスキーの部を ${(52 + u * 6).toFixed(2)} 秒で滑りきった。` : '田島さんがコース係に入り、旗門のずれをだれより早く直していた。' }); if (has('fujita') && q.id !== 'town') o.push({ id: 'fujita', x: '藤田さんは夜明け前から、審判より先にコースの縁に立っていた。「いい音のする雪だ」' }); if (has('kuro') && g < 2) o.push({ id: 'kuro', x: '黒川さんの短い投稿。「最後の選手まで同じ雪だった。これが難しい」' }); if (has('okami') && q.id !== 'town') o.push({ id: 'okami', x: '志乃さんの旅館は、選手と家族で満室だった。夕飯は 2 回に分けて出したという。' }); return o.slice(0, 3);
}
