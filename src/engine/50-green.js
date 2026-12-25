/* ================= グリーンシーズン（夏の営業 7/1〜10/31） ================= */
const GREEN_LEN = 123;
function greenDate(s, day) { return new Date(s.startYear + 1, 6, 1 + day); }
function genSummerDay(s, prev, day) {
  const L = LOCS[s.loc], date = greenDate(s, day), m = date.getMonth();
  const base = { 6: 25, 7: 27, 8: 22, 9: 15 }[m] || 22;
  const t = Math.round((base + (R() - 0.5) * 7 + (L.temp || 0) * 0.8) * 10) / 10;
  let w = R() < 0.55 ? 'fine' : R() < 0.7 ? 'clear' : 'cloudy';
  const pr = prev && prev.w === 'rain' ? 0.42 : 0.15 + (m === 8 ? 0.05 : 0);
  if (R() < pr) w = 'rain';
  return { w, t, ty: R() < 0.012 };
}
function startGreen(s) {
  ensureMgmt(s); finishWorks(s);
  s.phase = 'green'; s.day = 0; s.depth = 0; s.fresh = 0; s.mods = []; s.hist = []; s.gmods = []; s.gcool = {}; s.ghist = [];
  s.gstats = { rev: 0, cost: 0, visitors: 0, per: {}, bad: 0, best: 0 };
  s.forecast = []; let prev = null;
  for (let i = 0; i < 4; i++) { prev = genSummerDay(s, prev, i); s.forecast.push(prev); }
  const d = greenDate(s, 0), info = dayInfo(d);
  s.last = { day: 0, label: dlabel(d), tag: info.tag, w: s.forecast[0].w, temp: s.forecast[0].t, depth: 0, Q: 50, D: 0, V: 0, dayV: 0, nightV: 0, ratio: 0, open: true, lc: 0, passV: 0, guests: 0, sat: s.rep, profit: 0, revenue: 0, costT: 0, rev: {}, costs: {}, green: true };
  s.typ = null; tyScan(s); log(s, `グリーンシーズン開幕（7/1〜10/31）。`, 'info');
}
function advanceGreen(s) {
  const L = LOCS[s.loc], date = greenDate(s, s.day), info = dayInfo(date), f = s.forecast[0], w = f.w, m = date.getMonth(), dm = date.getDate();
  const weekend = info.tag !== '平日', obon = m === 7 && dm >= 13 && dm <= 16;
  const mf = { 6: 0.8, 7: 1.4, 8: 0.85, 9: 1.0 }[m] || 1;
  const dayF = (obon ? 1.7 : weekend ? 1.35 : 0.85);
  const wxBase = { clear: 1.1, fine: 1.05, cloudy: 0.9, rain: 0.35 }[w] || 1;
  const repF = 0.6 + s.rep / 120, tyF = tyBefore(s);
  const df = dfOf(s), rev = {}, per = s.gstats.per; let totRev = 0, totCost = 0, V = 0;
  GREENS.forEach(g => {
    if (!s.green[g.id]) return;
    const gp = clamp((s.gpx[g.id] == null ? 100 : s.gpx[g.id]) / 100 * s.cfg.gprice / 100, 0.5, 1.8);
    const shut = s.gopen[g.id] === false;
    let gm = tyF; s.gmods.forEach(m => { if (!m.t || m.t.includes(g.id)) gm *= m.val; });
    let x = (f.ty || shut) ? 0 : wxBase * gm;
    if (g.id === 'mtb' || g.id === 'camp') x *= (w === 'rain' ? 0.6 : 1);
    if (g.id === 'view' || g.id === 'terrace') x *= (m === 9 ? 1.3 : 1) * (w === 'rain' ? 1.2 : 1);
    if (g.id === 'camp') x *= (weekend ? 1.2 : 1) * (m === 7 ? 1.15 : 1);
    let active = 1, baseDay = g.inc / GREEN_LEN;
    if (g.event) { active = (m === 7 && weekend) ? 1 : 0; baseDay = g.inc / 9; x = (f.ty || shut) ? 0 : (w === 'rain' ? 0.6 : 1) * gm; }
    const capF = g.cap ? clamp(liftCap(s, false) / 3000, 0.5, 3) : 1;
    const inbF = 0.9 + 0.2 * locp(L, 'inb');
    // 価格感応度は需要の強さで変わる：混む日は強気でも客が来る（ただし受入に上限）、閑散日は安さが効く
    const qd = Math.max(0.2, (g.event ? 1 : mf * dayF) * x * repF * capF), eps = clamp(1.4 - 0.3 * qd, 0.9, 1.4), volP = clamp(Math.min(Math.pow(1 / gp, gp <= 1 ? eps : eps + 0.6), 1.3 / qd), 0.2, 1.8);
    let r = active ? baseDay * (g.event ? 1 : mf * dayF) * x * repF * capF * inbF * volP * gp * (0.85 + R() * 0.3) * df.dem * (techOn(s, 'yearround') ? 1.25 : 1) : 0;
    const c = g.upk / GREEN_LEN * df.cost * (shut ? 0.35 : 1) + r * 0.15;
    const v = r / g.unit;
    rev[g.id] = r; totRev += r; totCost += c; V += v;
    const p = per[g.id] || (per[g.id] = { rev: 0, cost: 0, v: 0 }); p.rev += r; p.cost += c; p.v += v;
  });
  const profit = totRev - totCost;
  s.money += profit;
  s.gmods.forEach(m => { m.days--; }); s.gmods = s.gmods.filter(m => m.days > 0);
  s.lifts.forEach(l => { if (l.down > 0) l.down--; }); tickWorks(s);
  const gs = s.gstats; gs.rev += totRev; gs.cost += totCost; gs.visitors += V; if (V > gs.best) gs.best = V; if (f.ty) gs.bad++;
  const Vr = Math.round(V);
  s.last = { day: s.day, label: dlabel(date), tag: obon ? 'お盆' : info.tag, w: f.ty ? 'rain' : w, temp: f.t, depth: 0, Q: 50, D: Vr, V: Vr, dayV: Vr, nightV: 0, ratio: 0, open: true, lc: 0, passV: 0, guests: 0, sat: s.rep, profit, revenue: totRev, costT: totCost, rev: Object.assign({ gr: rev }, {}), costs: { ops: totCost }, green: true, ty: f.ty };
  s.ghist.push({ d: s.day, v: Vr, m: s.money, p: profit, rev: Object.assign({}, rev) });
  if (f.ty) log(s, `台風接近で夏の営業を中止。`, 'bad'); tyAfter(s);
  s.day++;
  s.forecast.shift();
  s.forecast.push(genSummerDay(s, s.forecast[s.forecast.length - 1], s.day + 3)); tyScan(s);
  if (s.money < dfOf(s).bk) { s.phase = 'over'; return 'over'; }
  if (s.day >= GREEN_LEN) { finishGreen(s); return s.phase === 'over' ? 'over' : 'end'; }
  return 'ok';
}
const GCAMPS = [
  { id: 'sns', name: '夏のSNSキャンペーン', cost: 80, cool: 10, days: 7, val: 1.2, desc: '7 日間、すべての事業の集客 +20%' },
  { id: 'tour', name: '団体ツアー誘致', cost: 120, cool: 14, days: 10, val: 1.25, t: ['terrace', 'view', 'camp'], desc: '10 日間、テラス・ゴンドラ観光・キャンプ場 +25%' },
  { id: 'night', name: '星空ナイト・ビアガーデン', cost: 150, cool: 20, days: 5, val: 1.5, t: ['terrace', 'camp', 'fes'], desc: '5 日間、テラス・キャンプ場・フェス +50%、評判 +1', rep: 1 },
  { id: 'trail', name: 'コース・遊歩道の整備', cost: 100, cool: 30, days: 30, val: 1.15, t: ['mtb', 'view', 'terrace'], desc: '30 日間、MTB・ゴンドラ観光・テラス +15%、評判 +1', rep: 1 }
];
function gcampReady(s, c) { return (s.gcool[c.id] || 0) <= s.day; }
function runGCamp(s, id) {
  ensureMgmt(s); const c = GCAMPS.find(x => x.id === id);
  if (!c || s.phase !== 'green') return { ok: false, msg: 'グリーンシーズン中に実施できます' };
  if (!gcampReady(s, c)) return { ok: false, msg: 'まだ実施できません' };
  if (s.money < c.cost) return { ok: false, msg: '資金が足りません' };
  s.money -= c.cost; s.gstats.cost += c.cost; s.gmods.push({ label: c.name, val: c.val, days: c.days, t: c.t || null }); s.gcool[c.id] = s.day + c.cool;
  if (c.rep) s.rep = clamp(s.rep + c.rep, 0, 100);
  log(s, `${c.name}を実施。`, 'info');
  return { ok: true, msg: `${c.name}を実施しました` };
}
function setGreenOpen(s, id, on) { ensureMgmt(s); s.gopen[id] = !!on; }
function setGreenPrice(s, id, v) { ensureMgmt(s); s.gpx[id] = clamp(Math.round(v / 5) * 5, 70, 150); }
function finishGreen(s) {
  const gs = s.gstats, profit = gs.rev - gs.cost;
  if (profit > 0) addRep(s, Math.min(2, gs.visitors / 40000));
  s.greenResult = { rev: gs.rev, cost: gs.cost, profit, visitors: Math.round(gs.visitors), per: gs.per, ty: gs.bad, best: Math.round(gs.best), money: s.money };
  log(s, `グリーンシーズン終了。収益 ${nf(Math.round(profit))} 万円。`, profit >= 0 ? 'good' : 'bad');
  s.phase = s.money < dfOf(s).bk ? 'over' : 'gend';
}


/* かんたん表示（やさしい）：調整項目を絞り、レンタル在庫は自動で補充 */
function simpleOn(s) { return s.diff === 'easy' && !s.adv; }
// 難易度ごとに触れる項目：やさしいは要点だけ（＋料金おまかせ）、ふつうは全部（＋おまかせ）、むずかしい・リアルは全部＋平日割引で、おまかせは無し
const KNOBS = { easy: { only: ['price', 'night', 'hours', 'ad', 'groom', 'gun', 'auto'], no: ['wkd'] }, normal: { no: [] }, hard: { no: ['auto'] }, real: { no: ['auto'] } };
function knobOK(s, id) { const k = KNOBS[(s && s.diff) || 'normal'] || KNOBS.normal; return !k.no.includes(id); }
function knobSimple(id) { return KNOBS.easy.only.includes(id); }
// 料金おまかせ：前日の混み具合を見て 1 日券を 100 円ずつ動かす（混雑なら上げ、空いていれば下げる）
// v85 シーズン初めの値段を基準に、上は +20 %、下は −15 %まで。混めば上げ、がらがらなら下げ、ふつうの日は基準へ戻す（前は空いていると 3,800 円まで下げ続け、索道を足すほど売上が落ちていた）
function autoPrice(s, r) { if (!r || !r.open) return; const p = s.cfg.price, b = s.pBase || p, hi = Math.min(9000, Math.round(b * 1.2 / 100) * 100), lo = Math.max(2000, Math.round(b * 0.85 / 100) * 100); if (r.ratio > 1.12 && p < hi) setCfg(s, 'price', p + 100); else if (r.ratio < 0.12 && p > lo) setCfg(s, 'price', p - 100); else if (r.ratio >= 0.2 && r.ratio <= 1 && p !== b) setCfg(s, 'price', p + (p < b ? 100 : -100)); }  // ふだんの混み具合ならシーズン初めの値段へ戻す  // 索道の使用率は実際でも平均 20 %ほど（野沢温泉 20.2 %・週末 27.3 %）。空いているだけでは下げない。v86 平日の 0.2〜0.3 倍はふつうなので、下げるのは 0.12 倍を割ったときだけ（前は 0.3 倍で、索道を足すと値下がりして元が取れなかった）
function autoRental(s) {
  if (s.phase !== 'season') return;
  const V = s.last && s.last.V ? s.last.V : Math.max(300, liftCap(s, false) * 0.4);
  const R0 = Math.min(V * 0.38 * 1.3 * (1 + 0.3 * locp(LOCS[s.loc], 'inb')), FAC.rental.proc[s.lv.rental]);
  RENT_ITEMS.forEach(it => {
    const want = Math.ceil(R0 * it.share * 1.2 / 10) * 10, cur = s.rental.stock[it.id];
    if (want > cur) buyStock(s, it.id, want - cur);
  });
}


/* ---------- 保険・リスク事件 ---------- */
const INS = [
  { id: 'acc', name: '賠償責任保険', fee: 80, cut: 0.2, desc: 'コース内事故の賠償・見舞いの費用を 8 割カバーします。' },
  { id: 'dis', name: '災害・雪崩補償', fee: 110, cut: 0.3, desc: '雪崩・停電・設備被害の損失を 7 割カバーします。' },
  { id: 'warm', name: '暖冬補償', fee: 130, pay: 350, desc: '季節外れの高温に見舞われたとき、保険金 350 万円が出ます。' }
];
function insOn(s, id) { return !!(s.ins && s.ins[id]); }
function insCut(s, id) { return insOn(s, id) ? INS.find(x => x.id === id).cut : 1; }
function insFee(s) { return INS.reduce((a, p) => a + (insOn(s, p.id) ? p.fee : 0), 0); }
function setIns(s, id, on) {
  ensureMgmt(s);
  if (s.phase !== 'pre') return { ok: false, msg: '加入・解約は開幕前（準備期間）だけです' };
  s.ins[id] = !!on; return { ok: true, msg: on ? '加入しました（保険料は開幕時に支払い）' : '解約しました' };
}
function payInsurance(s) { ensureMgmt(s); const f = insFee(s); if (f > 0) { addMoney(s, -f); log(s, `保険料 ${f} 万円を支払った。`, 'info'); } }
function warmPay(s) { if (!insOn(s, 'warm')) return ''; addMoney(s, 350); return '暖冬補償から保険金 350 万円が下りた。'; }
EVENTS.push(
  { id: 'aval', w: 1.2, when: s => s.depth >= 110 && s.day >= 5, title: '雪崩注意報',
    text: s => { const a = avalLv(s); return `短時間の大雪で、上部の急斜面に雪崩の危険が高まっています。危険度は「${AVN[a.lv]}」（${a.lv}／5）。${a.weak ? '新しい雪の下に、霜の弱い層が埋もれています。' : '弱い層は見つかっていません。'}判断を急がれています。`; },
    choices: [
      { label: '上部を閉鎖して点検', note: '3 日間 集客 −25%、安全に過ごせる',
        run: s => { addMod(s, { kind: 'demand', val: 0.75, days: 3, label: '雪崩点検' }); return '上部を閉鎖して点検し、無事に 3 日間を乗り切った。'; } },
      { label: '巡回を強めて営業', note: '費用 60 万円 ・ 雪崩が起きるおそれ（パトロールで減る）', ok: s => s.money >= 60,
        run: s => { addMoney(s, -60); if (R() < 0.3 * avalF(s) * staffFx(s, 'patrol')) return avalHit(s); return '巡回が功を奏し、何も起きなかった。'; } },
      { label: 'そのまま営業', note: 'リスク大 ・ 起きれば大きな損失',
        run: s => { if (R() < 0.55 * avalF(s) * staffFx(s, 'patrol')) return avalHit(s); return '幸い、雪崩は起きなかった。'; } }
    ] },
  { id: 'warmspell', w: 1, when: s => s.day >= 8 && s.day <= 90 && s.depth >= 40, title: '季節外れの高温',
    text: '南から暖気が入り、数日は雨と高温が続く見込みです。積雪が一気に減りそうです。',
    choices: [
      { label: '造雪機をフル稼働', note: '費用 100 万円 ・ 積雪の減りを抑える（造雪機が必要）', ok: s => s.money >= 100 && s.lv.snowgun > 0,
        run: s => { addMoney(s, -100); s.depth = Math.max(0, s.depth - 6); addMod(s, { kind: 'demand', val: 0.9, days: 3, label: '高温' }); return '造雪機を回し続け、積雪の減りを抑えた。' + warmPay(s); } },
      { label: '様子を見る', note: '積雪 −25 cm ・ 3 日間 集客 −20%',
        run: s => { s.depth = Math.max(0, s.depth - 25); addMod(s, { kind: 'demand', val: 0.8, days: 3, label: '高温' }); return '雨と高温で雪が目に見えて減った。' + warmPay(s); } }
    ] },
  { id: 'crash', w: 0.9, when: s => s.day >= 4, title: 'コース内で重大事故',
    text: '初心者のスキーヤーが転倒し、救急搬送されました。ご家族が対応を求めています。',
    choices: [
      { label: '誠意をもって補償', note: '補償 約 500 万円（保険で軽減）、評判は守られる',
        run: s => { const c = Math.round(500 * insCut(s, 'acc')); addMoney(s, -c); return `誠意ある対応が好意的に受け止められた（補償${c} 万円）。`; } },
      { label: '規約どおりに対応', note: '補償 約 150 万円 ・ 評判 −6（パトロールで軽減）',
        run: s => { const c = Math.round(150 * insCut(s, 'acc')); addMoney(s, -c); const d = Math.round(6 * staffFx(s, 'patrol')); addRep(s, -d); return `対応への不満がSNSに広がった（補償${c} 万円、評判 −${d}）。`; } }
    ] },
  { id: 'blackout', w: 0.8, when: s => s.day >= 3 && s.lifts.some(l => l.on && l.down <= 0), title: '大規模停電',
    text: '雪の影響で送電が止まり、リフトが動かなくなりました。',
    choices: [
      { label: '非常用発電機で復旧', note: '費用 90 万円 ・ すぐ再開', ok: s => s.money >= 90,
        run: s => { const c = Math.round(90 * insCut(s, 'dis')); addMoney(s, -c); return `発電機を手配して再開した（費用${c} 万円）。`; } },
      { label: '復旧を待つ', note: '全リフトが 2 日間停止、損失 約 200 万円（保険で軽減）',
        run: s => { const c = Math.round(200 * insCut(s, 'dis')); addMoney(s, -c); s.lifts.forEach(l => { if (l.on && l.down <= 0) l.down = 2; }); return `復旧まで 2 日かかった（損失${c} 万円）。`; } }
    ] }
);
function avalHit(s) {
  const loss = Math.round((600 + R() * 500) * insCut(s, 'dis')); addMoney(s, -loss); addRep(s, -5);
  addMod(s, { kind: 'demand', val: 0.6, days: 5, label: '雪崩の影響' });
  return `小規模な雪崩が発生し、コースの一部が損壊した（損失${loss} 万円、評判 −5）。`;
}

/* ---------- スタッフ ---------- */
const ROLES = [
  { id: 'patrol', name: 'パトロール隊長', need: null, fx: [1, 0.75, 0.6, 0.45], eff: ['', '事故・雪崩のリスク −25%', '事故・雪崩のリスク −40%', '事故・雪崩のリスク −55%'], desc: '雪崩や事故への備えを固める。' },
  { id: 'eng', name: '索道技師長', need: null, fx: [1, 0.85, 0.72, 0.6], eff: ['', 'リフト故障 −15%', 'リフト故障 −28%', 'リフト故障 −40%'], desc: '点検を細かくして、止まりにくい索道にする。' },
  { id: 'chef', name: '料理長', need: s => lvOf(s, 'restaurant') >= 1, needTxt: 'レストランLv1', fx: [1, 1.05, 1.1, 1.16], eff: ['', '飲食の売上 +5%', '飲食の売上 +10%', '飲食の売上 +16%'], desc: '味と回転の良さで食堂の売上を伸ばす。' },
  { id: 'inst', name: 'スクール主任', need: s => lvOf(s, 'school') >= 1, needTxt: 'スクールLv1', fx: [1, 1.08, 1.16, 1.25], eff: ['', 'スクール収入 +8%', 'スクール収入 +16%', 'スクール収入 +25%'], desc: '指導の質が上がり、受講者が増える。' },
  { id: 'mkt', name: '広報担当', need: null, fx: [1, 1.03, 1.06, 1.09], eff: ['', '集客 +3%', '集客 +6%', '集客 +9%'], desc: 'SNSや旅行会社への営業で客足を伸ばす。' },
  { id: 'groom', name: '整備長', need: s => lvOf(s, 'groomer') >= 1, needTxt: '圧雪車Lv1', fx: [0, 2, 4, 6], eff: ['', '雪質 +2', '雪質 +4', '雪質 +6'], desc: '圧雪の腕前で、雪質を底上げする。' }
];
const STAFF_COST = [0, 150, 400, 900], STAFF_WAGE = [0, 2, 4, 7];
function roleOf(id) { return ROLES.find(r => r.id === id); }
function staffLv(s, id) { return (s.staff && s.staff[id]) | 0; }
function staffFx(s, id) { const r = roleOf(id); return r ? r.fx[staffLv(s, id)] : 1; }
function staffWage(s) { return ROLES.reduce((a, r) => a + STAFF_WAGE[staffLv(s, r.id)], 0); }
function hireStaff(s, id) {
  ensureMgmt(s); const r = roleOf(id), lv = staffLv(s, id);
  if (!r) return { ok: false, msg: '不明な職種です' };
  if (lv >= 3) return { ok: false, msg: 'これ以上は育てられません' };
  if (r.need && !r.need(s)) return { ok: false, msg: `先に「${r.needTxt}」が必要です` };
  const c = STAFF_COST[lv + 1]; if (s.money < c) return { ok: false, msg: '資金が足りません' };
  s.money -= c; s.stats.capex += c; s.staff[id] = lv + 1;
  log(s, `${r.name}を${lv ? '育成' : '採用'}した（${r.eff[lv + 1]}）。`, 'build');
  return { ok: true, msg: `${r.name}${lv ? 'を育成しました' : 'を採用しました'}` };
}
function releaseStaff(s, id) { ensureMgmt(s); const lv = staffLv(s, id); if (!lv) return { ok: false, msg: '' }; s.staff[id] = lv - 1; log(s, `${roleOf(id).name}の体制を縮小した。`, 'info'); return { ok: true, msg: '体制を縮小しました' }; }

/* ---------- 商品開発 ---------- */
const PRODS = [
  { id: 'curry', name: '名物 雪原カレー', k: 'food', fx: 0.08, need: s => lvOf(s, 'restaurant') >= 1, needTxt: 'レストランLv1', cost: 80, days: 6, desc: '地元の野菜と肉を使った、ゲレンデの定番メニュー。' },
  { id: 'nabe', name: '地酒と郷土鍋', k: 'food', fx: 0.1, need: s => lvOf(s, 'restaurant') >= 3, needTxt: 'レストランLv3', cost: 160, days: 8, desc: '冷えた体に効く、地元の味の鍋。夜の営業にも合う。' },
  { id: 'sweets', name: '雪だるまスイーツ', k: 'food', fx: 0.12, need: s => lvOf(s, 'restaurant') >= 5, needTxt: 'レストランLv5', cost: 260, days: 10, desc: '写真映えするデザートで、若い客層の足を止める。' },
  { id: 'goods', name: 'ご当地タオルとステッカー', k: 'shop', fx: 0.15, need: s => lvOf(s, 'shop') >= 1, needTxt: 'ショップLv1', cost: 90, days: 6, desc: 'このスキー場だけの絵柄のグッズ。' },
  { id: 'omiyage', name: '手みやげ詰め合わせ', k: 'shop', fx: 0.25, need: s => lvOf(s, 'shop') >= 3, needTxt: 'ショップLv3', cost: 200, days: 9, desc: '帰り際に手に取ってもらえる、地元の名産セット。' },
  { id: 'manju', name: '温泉まんじゅう', k: 'onsen', fx: 0.15, need: s => lvOf(s, 'onsen') >= 2, needTxt: '温泉Lv2', cost: 120, days: 7, desc: '湯上がりにひと休みする客の定番。' },
  { id: 'kids', name: 'キッズ雪遊びパック', k: 'school', fx: 0.12, need: s => lvOf(s, 'school') >= 1, needTxt: 'スクールLv1', cost: 110, days: 7, desc: 'ソリ・雪遊び・レッスンを組み合わせた家族向けの商品。' }
];
const PRODK = { food: '飲食', shop: 'ショップ', onsen: '温泉', school: 'スクール' };
function prodOf(id) { return PRODS.find(p => p.id === id); }
function prodFx(s, k) { if (!s.prod) return 1; return 1 + PRODS.reduce((a, p) => a + (p.k === k && s.prod.done[p.id] ? p.fx * s.prod.done[p.id].q : 0), 0); }
function startDev(s, id) {
  ensureMgmt(s); const p = prodOf(id);
  if (!p) return { ok: false, msg: '不明な商品です' };
  if (s.prod.done[id]) return { ok: false, msg: '開発済みです' };
  if (s.prod.dev) return { ok: false, msg: 'ほかの商品を開発中です' };
  if (!p.need(s)) return { ok: false, msg: `先に「${p.needTxt}」が必要です` };
  if (s.money < p.cost) return { ok: false, msg: '資金が足りません' };
  s.money -= p.cost; s.stats.capex += p.cost; s.prod.dev = { id, left: p.days };
  log(s, `新商品「${p.name}」の開発を始めた（${p.days} 日）。`, 'build');
  return { ok: true, msg: '開発を始めました' };
}
function tickProd(s) {
  const d = s.prod && s.prod.dev; if (!d) return;
  d.left--; if (d.left > 0) return;
  const p = prodOf(d.id), r = R(); s.prod.dev = null;
  const o = r < 0.22 ? { q: 1.7, t: '大ヒット' } : r < 0.8 ? { q: 1, t: 'まずまずの出来' } : { q: 0.4, t: '伸び悩み' };
  s.prod.done[p.id] = o;
  if (o.q > 1.5) { addRep(s, 2); addMod(s, { kind: 'demand', val: 1.12, days: 6, label: p.name + 'が話題' }); }
  log(s, `「${p.name}」が発売。${o.t}（${PRODK[p.k]}の売上 ${o.q >= 1 ? '+' : '+'}${Math.round(p.fx * o.q * 100)}%）。`, o.q > 1.5 ? 'good' : o.q < 1 ? 'warn' : 'info');
}

/* ---------- シナリオ ---------- */
const nOld = (s, k) => s.lifts.filter(l => (l.age | 0) >= k).length, nNew = (s, k) => s.lifts.filter(l => (l.age | 0) <= k).length;
const SCENARIOS = [
  { id: 'warm', name: '暖冬つづきの山', loc: 'ng_karui', seasons: 3, mon: 1.3, rep: 40,
    desc: '首都圏から近い、標高の低い山。このところ暖冬が続き、12 月に雪が降らない年もある。造雪・保険・スタッフ配置で 3 シーズンを黒字で乗り切る。',
    climate: [[1.1, 0.97], [0.9, 1.0], [0.7, 1.0]],
    brief: ['第 1 シーズン：記録的な暖冬の予報。開幕に間に合う造雪機がカギになる。', '第 2 シーズン：暖冬は続く見通し。前季の赤字を引きずらないよう固定費に注意。', '第 3 シーズン：やや戻るが平年より暖かい。最終年、黒字と評判を両立させたい。'],
    goals: [
      { label: '3 シーズンとも黒字', ok: (s, c, fin) => s.history.every(h => h.profit > 0) && (!fin || c.profit > 0), now: (s, c) => `${s.history.filter(h => h.profit > 0).length}/${s.history.length}季` },
      { label: '休業日の合計 24 日以内', ok: (s, c) => scnClosed(s, c) <= 24, now: (s, c) => `${scnClosed(s, c)} 日` },
      { label: '評判 55以上', ok: s => s.rep >= 55, now: s => Math.round(s.rep) }
    ], setup: s => {} },
  { id: 'inbound', name: '世界が来る山', loc: 'hokkaido', seasons: 3, mon: 1.5, rep: 45,
    desc: 'パウダーを求め、海外から客が押し寄せるニセコ。年々増える外国人客に、泊まれて、湯に浸かれて、評判の高い山で応える。',
    climate: [[-0.3, 1.15], [0, 1.1], [-0.2, 1.1]], dem: [1.1, 1.25, 1.4],
    brief: ['第 1 シーズン：海外客が増え始めた年。宿泊の受け皿が足りない。', '第 2 シーズン：客足は前年を上回る見込み。レンタルと食事の混雑に備えたい。', '第 3 シーズン：世界的な人気に。評判を落とさず受け入れきれるか。'],
    goals: [
      { label: '宿泊施設 Lv3以上', ok: s => lvOf(s, 'lodge') >= 3, now: s => 'Lv' + lvOf(s, 'lodge') },
      { label: '日帰り温泉 Lv2以上', ok: s => lvOf(s, 'onsen') >= 2, now: s => 'Lv' + lvOf(s, 'onsen') },
      { label: '評判 63以上', ok: s => s.rep >= 63, now: s => Math.round(s.rep) }
    ], setup: s => {} },
  { id: 'family', name: '家族で通う山', loc: 'ni_tsunan', seasons: 3, mon: 1.1, rep: 45,
    desc: '客足は細い、雪深い秘境のスキー場。地元の家族が毎週通い、子どもが上達していく。安全を第一に、通い続けたくなる山を育てる。',
    climate: [[-0.8, 1.2], [-0.5, 1.15], [-0.6, 1.15]],
    brief: ['第 1 シーズン：雪は十分。大型化せず、スクールと安全を整える年。', '第 2 シーズン：リピーターが増える見込み。事故ゼロを続けたい。', '第 3 シーズン：評判が口コミで広がる頃。無理な値上げは禁物。'],
    goals: [
      { label: 'スクール Lv3以上', ok: s => lvOf(s, 'school') >= 3, now: s => 'Lv' + lvOf(s, 'school') },
      { label: 'コース内事故 5 件以内', ok: s => (s.accN | 0) <= 5, now: s => (s.accN | 0) + ' 件' },
      { label: '評判 60以上', ok: s => s.rep >= 60, now: s => Math.round(s.rep) }
    ], setup: s => {} },
  { id: 'rebuild', name: '老舗の再建', loc: 'ni_myoko', seasons: 4, mon: 1.25, rep: 38,
    desc: 'バブル期に造った大型リフトが、築 30 年を迎えた老舗スキー場。借入が残り、設備は古く、客は減り続けている。4 シーズンで借入を減らし、設備を入れ替える。',
    climate: [[0, 1], [0, 1], [0, 1], [0, 1]],
    brief: ['第 1 シーズン：古いリフトが止まりやすい。まず資金繰りを安定させる。', '第 2 シーズン：修繕費がかさむ時期。更新の優先順位を決めたい。', '第 3 シーズン：更新の成果が客足に出始める頃。', '第 4 シーズン：最終年。借入を返し切れるか。'],
    goals: [
      { label: '借入残高 2,000 万円以下', ok: s => s.debt <= 2000, now: s => nf(Math.round(s.debt)) + ' 万円' },
      { label: '築 10 年以内のリフト 1 本以上', ok: s => nNew(s, 10) >= 1, now: s => nNew(s, 10) + ' 本' },
      { label: '評判 55以上', ok: s => s.rep >= 55, now: s => Math.round(s.rep) }
    ], setup: s => { s.debt = 3000; s.lifts = [{ id: 1, type: 'pair', mv: 1, on: true, spd: 1, down: 0, age: 29 }, { id: 2, type: 'rope', mv: 1, on: true, spd: 1, down: 0, age: 33 }]; s.nextLift = 3; } },
  { id: 'night', name: '仕事帰りのナイター', loc: 'hk_sapporo', seasons: 3, mon: 1, rep: 40,
    desc: '市街地から車で 30 分。休日は混むが、平日の昼はがら空き。ナイター営業と平日の仕事帰り客で、通年の黒字をつくる。',
    climate: [[0.2, 0.95], [0, 1], [0.1, 1]], dem: [0.92, 1.0, 1.06],
    brief: ['第 1 シーズン：平日昼の客足が薄い。ナイターの照明が整うかどうか。', '第 2 シーズン：会社帰りの客が定着し始める頃。', '第 3 シーズン：ナイターが看板に。食事と駐車場の混雑を捌きたい。'],
    goals: [
      { label: 'ナイター設備 Lv3以上', ok: s => lvOf(s, 'lights') >= 3, now: s => 'Lv' + lvOf(s, 'lights') },
      { label: '3 シーズンとも黒字', ok: (s, c, fin) => s.history.every(h => h.profit > 0) && (!fin || c.profit > 0), now: (s, c) => `${s.history.filter(h => h.profit > 0).length}/${s.history.length}季` },
      { label: '評判 66以上', ok: s => s.rep >= 66, now: s => Math.round(s.rep) }
    ], setup: s => {} },
  { id: 'storm', name: '豪雪と雪崩の冬', loc: 'ng_shiga', seasons: 3, mon: 1.1, rep: 45,
    desc: '標高の高い山岳スキー場。雪は申し分ないが、吹雪と雪崩の危険がつきまとう。保険と安全管理を整え、事故と休業を抑えて乗り切る。',
    climate: [[-1.2, 1.3], [-0.8, 1.2], [-1.0, 1.25]],
    brief: ['第 1 シーズン：例年にない豪雪。除雪と圧雪、安全対策に手が回るか。', '第 2 シーズン：雪は多め。雪崩注意報が出る日が増える見通し。', '第 3 シーズン：寒さが厳しい冬。停電や設備被害にも備えたい。'],
    goals: [
      { label: '賠償責任保険と災害・雪崩補償に加入', ok: s => insOn(s, 'acc') && insOn(s, 'dis'), now: s => `${insOn(s, 'acc') ? '賠償○' : '賠償×'} ${insOn(s, 'dis') ? '災害○' : '災害×'}` },
      { label: 'コース内事故 3 件以内', ok: s => (s.accN | 0) <= 3, now: s => (s.accN | 0) + ' 件' },
      { label: '休業日の合計 8 日以内', ok: (s, c) => scnClosed(s, c) <= 8, now: (s, c) => `${scnClosed(s, c)} 日` }
    ], setup: s => {} },
  { id: 'quiet', name: '海外客が消えた冬', loc: 'ng_hakuba', seasons: 3, mon: 1, rep: 50,
    desc: '外国人客に頼ってきた白馬。国境が閉じ、客足が急に細る。国内客・地元客に目を向け、固定費と借入を抑えて、回復の日まで持ちこたえる。',
    climate: [[-0.5, 1.1], [-0.3, 1.1], [-0.4, 1.1]], dem: [0.58, 0.74, 0.96],
    brief: ['第 1 シーズン：海外客がほぼ来ない。営業日数と人件費を見直したい。', '第 2 シーズン：少しずつ戻るが、まだ半ば。無理な投資は禁物。', '第 3 シーズン：回復の年。人手と設備が足りるかどうか。'],
    goals: [
      { label: '最終の資金 4,000 万円以上', ok: s => s.money >= 4000, now: s => nf(Math.round(s.money)) + ' 万円' },
      { label: '借入残高 3,000 万円以内', ok: s => s.debt <= 3000, now: s => nf(Math.round(s.debt)) + ' 万円' },
      { label: '評判 55以上', ok: s => s.rep >= 55, now: s => Math.round(s.rep) }
    ], setup: s => {} },
  { id: 'zao', name: '樹氷と温泉の町', loc: 'yg_zao', seasons: 3, mon: 1.4, rep: 45,
    desc: '樹氷で知られる東北の大型スキー場。海外からも見に来るが、風が強く吹雪の日も多い。温泉街とつながり、泊まって遊べる山に育てる。',
    climate: [[-1.0, 1.15], [-0.7, 1.15], [-0.9, 1.15]], dem: [1.05, 1.15, 1.25],
    brief: ['第 1 シーズン：樹氷の人気が高まる年。宿泊の受け皿を整えたい。', '第 2 シーズン：温泉と食事が評判を押し上げる頃。', '第 3 シーズン：強風で止まる日をどう減らすか。索道の整備が問われる。'],
    goals: [
      { label: '宿泊施設 Lv3以上', ok: s => lvOf(s, 'lodge') >= 3, now: s => 'Lv' + lvOf(s, 'lodge') },
      { label: '日帰り温泉 Lv3以上', ok: s => lvOf(s, 'onsen') >= 3, now: s => 'Lv' + lvOf(s, 'onsen') },
      { label: '評判 62以上', ok: s => s.rep >= 62, now: s => Math.round(s.rep) }
    ], setup: s => {} }
];
function scnDem(s) { if (!s.scn) return 1; const sc = scnOf(s.scn.id); return sc && sc.dem ? sc.dem[Math.min(s.season - 1, sc.dem.length - 1)] : 1; }
function scnBrief(s) { if (!s.scn) return ''; const sc = scnOf(s.scn.id); return sc && sc.brief ? (sc.brief[Math.min(s.season - 1, sc.brief.length - 1)] || '') : ''; }
function scnOf(id) { return SCENARIOS.find(x => x.id === id); }
function scnClosed(s, c) { return ((s.scnData && s.scnData.closed) | 0) + (c ? c.closed | 0 : (s.stats ? s.stats.closed : 0)); }
function scnEval(s, c, fin) {
  const sc = scnOf(s.scn.id); if (!sc) return null;
  c = c || { profit: s.stats.revenue - s.stats.cost, closed: s.stats.closed };
  const checks = sc.goals.map(g => ({ label: g.label, ok: !!g.ok(s, c, fin), now: g.now(s, c) }));
  return { id: sc.id, name: sc.name, season: s.season, seasons: s.scn.seasons, final: s.season >= s.scn.seasons, checks, ok: checks.every(x => x.ok) };
}
function newScenario(id, name, diff) {
  const sc = scnOf(id), s = newState(sc.loc, name, 'normal', diff);
  s.money = Math.round(s.money * sc.mon); s.rep = sc.rep; s.scn = { id, seasons: sc.seasons }; s.scnData = { closed: 0 };
  sc.setup(s); newClimate(s); s.stats.m0 = s.money; s.stats.m0v = 2; initForecast(s);
  log(s, `シナリオ「${sc.name}」開始。${sc.seasons} シーズンのうちに目標を達成しよう。`, 'info');
  return s;
}

/* ---------- 実績と総括 ---------- */
const RANKPT = { S: 4, A: 3, B: 2, C: 1, D: 0 };
const ACH = [
  { id: 'star3', n: 'この土地の顔', d: 'ひとつの立地で星を 3つそろえる', ok: s => (s.starOk || []).filter(Boolean).length >= 3 },
  { id: 'expand', n: '山を広げる', d: '山の拡張で新しいエリアを開く', ok: s => (s.exp | 0) >= 1 },
  { id: 'line', n: '路線を決める', d: '経営路線の研究（どちらか 1つ）を選ぶ', ok: s => !!(s.tech && Object.keys(s.tech).some(k => ['lux', 'mass'].includes(k))) },
  { id: 'gen2', n: '2周目の支配人', d: '2周目以降のスキー場を経営する', ok: s => (s.gen | 0) >= 2 },
  { id: 'first', n: '初めての黒字', d: 'シーズンの最終利益が黒字になる', ok: s => s.history.some(h => h.profit > 0) },
  { id: 'rankS', n: '文句なしの大成功', d: '評価Sを取る', ok: s => s.history.some(h => h.rank === 'S') },
  { id: 'run3', n: '3 シーズン連続黒字', d: '黒字を 3 シーズン続ける', ok: s => s.history.some((h, i) => i >= 2 && s.history.slice(i - 2, i + 1).every(x => x.profit > 0)) },
  { id: 'ovh', n: '節目の改修を乗り切る', d: '築 20 年超のリフトの大規模改修を払ったうえで、経営を続ける', ok: s => s.lifts.some(l => l.o20) && s.money > 0 },
  { id: 'sub', n: '補助金を活用', d: '老朽リフトの更新・架け替えで補助金を受ける', ok: s => s.subYr != null },
  { id: 'swap', n: '架け替えで輸送力アップ', d: 'リフトを上位の型式に架け替える', ok: s => !!s.swapped },
  { id: 'warm', n: '暖冬を耐えた', d: '休業が 20 日以上あっても黒字で終える', ok: s => s.history.some(h => (h.closed || 0) >= 20 && h.profit > 0) },
  { id: 'debt0', n: '無借金経営', d: '5 シーズン運営して、借入がゼロ', ok: s => s.history.length >= 5 && s.debt <= 0 },
  { id: 'rescue', n: '再建成功', d: '再生モードで借入を完済する', ok: s => s.mode === 'rescue' && s.history.length >= 1 && s.debt <= 0 },
  { id: 'million', n: '延べ 100 万人', d: '累計の来場者が 100 万人に届く', ok: s => s.history.reduce((a, h) => a + (h.visitors || 0), 0) >= 1000000 },
  { id: 'ten', n: '10 シーズン運営', d: '10 シーズン続ける', ok: s => s.history.length >= 10 },
  { id: 'real5', n: 'リアルで 5 シーズン', d: '難易度「リアル」で 5 シーズン続ける', ok: s => s.diff === 'real' && s.history.length >= 5 }
];
function newAch(s, have) { return ACH.filter(a => !have[a.id] && a.ok(s)); }
function careerTitle(s) {
  if (s.history.length < 3) return '新米支配人';
  const h = s.history, n = Math.max(1, h.length), avg = h.reduce((a, x) => a + (RANKPT[x.rank] || 0), 0) / n, loss = h.filter(x => x.profit < 0).length;
  if (avg >= 3.3) return '名支配人'; if (avg >= 2.5) return '敏腕支配人'; if (avg >= 1.6) return '堅実な支配人'; if (loss <= n / 2) return '苦労人の支配人'; return '粘り強い支配人';
}
function postMortem(s) {
  const r = s.result || {}, st = s.stats || {}, rev = Math.max(1, r.revenue || st.revenue || 1), tips = [];
  const ratio = (r.interest || 0) / rev, capex = (st.capex || 0) / rev;
  if (ratio >= 0.06) tips.push(`借入の利息が売上の${Math.round(ratio * 100)}%を占めました。利益が薄いうちの借入は、返済の見通しを立ててから。`);
  if ((r.closed || 0) >= 15) tips.push(`雪不足や荒天で${r.closed} 日休業しました。造雪機や営業日数の確保が、固定費を回収するカギです。`);
  if (capex >= 0.5) tips.push(`設備投資が売上の${Math.round(capex * 100)}%に達しました。投資は回収まで年単位。余力を残して進めましょう。`);
  const lifts = (s.lifts || []).filter(l => (l.age | 0) >= 20).length;
  if (lifts) tips.push(`築 20 年超のリフトが${lifts} 本あります。節目の大規模改修に備えて、更新積立金を設定しましょう。`);
  if ((r.cost || 0) > rev * 0.95) tips.push('営業費用が売上とほぼ同じでした。料金、営業時間、スタッフ体制を見直す余地があります。');
  if (!tips.length) tips.push('固定費が重く、利益が薄い中で資金がつきました。実際のスキー場でも、設備の更新が重なる年が経営の山場になります。');
  return tips.slice(0, 3);
}
/* ---------- 現場の声：スタッフとお客様 ---------- */
const evT = (ev, k, s) => typeof ev[k] === 'function' ? ev[k](s) : ev[k];
const CREW_NM = ['田村', '佐々木', '北村', '小川', '森田', '吉田', '三浦', '青木', '岩崎', '内田', '松本', '宮下'];
function crewName(s, id) {
  if (!s.crew) s.crew = {};
  if (!s.crew[id]) { const used = Object.keys(s.crew).map(k => s.crew[k]); let n, g = 0; do { n = CREW_NM[Math.floor(R() * CREW_NM.length)]; } while (used.includes(n) && ++g < 30); s.crew[id] = n; }
  return s.crew[id];
}
function crewCall(s, id) { const r = roleOf(id); return `${r ? r.name : 'スタッフ'}の${crewName(s, id)}さん`; }
function moraleOf(s) { return s.morale == null ? 60 : s.morale; }
function addMorale(s, v) { s.morale = clamp(moraleOf(s) + v, 0, 100); }
function hiredRoles(s) { return ROLES.filter(r => staffLv(s, r.id) > 0); }
function bestRole(s) { const h = hiredRoles(s).sort((a, b) => staffLv(s, b.id) - staffLv(s, a.id)); return h[0] ? h[0].id : null; }
function tickMorale(s, r) {
  if (s.morale == null) s.morale = 60;
  let d = (60 - s.morale) * 0.012;
  if (r.open) {
    d -= 0.10; if (r.ratio > 1.3) d -= 0.25; d -= (s.cfg.hours - 7) * 0.12; d += STAFF[s.cfg.staff].sat * 0.04; if (r.profit > 0) d += 0.08;
    if (s.cfg.night) d -= 0.03;
  } else d += 0.25;
  s.morale = clamp(s.morale + d, 0, 100);
}
const VTOPIC = { queue: 'リフトの待ち時間', rental: 'レンタル', snow: '雪とコースの整備', price: '料金', food: '食事', staff: 'スタッフの対応', kids: '子ども連れへの配慮', school: 'スクール', weather: '天候', lodge: '宿泊・温泉' };
const VHINT = { queue: 'リフトの増強や運転速度、営業時間を見直す', rental: 'レンタルの在庫を増やす', snow: '圧雪や造雪を厚くする', price: '入場料を見直す', food: '食事の価格や座席数を見直す', staff: 'スタッフの待遇と休息を整える', weather: '悪天候の日の割引や屋内の楽しみを用意する' };
function genVoice(s, r) {
  if (!r.open || R() > 0.65) return;
  const c = s.cfg, m = moraleOf(s), C = [], add = (t, who, txts, tone, w) => C.push({ t, who, txts, tone, w: w || 1 });
  if (r.ratio > 1.35) add('queue', '家族連れ', ['リフトの待ち時間が長くて、子どもが寒がっていました。', '行列で、滑るより並ぶ時間のほうが長かった。'], 'bad', 3);
  if (r.ratio > 1.35) add('queue', '上級者', ['朝イチ以外は並びすぎ。滑走回数が稼げない。'], 'bad', 2);
  if (r.ratio < 0.35) add('queue', '常連', ['空いていて、のびのび滑れた。', 'ほぼ待たずに乗れて最高でした。'], 'good', 2);
  if (r.rent && r.rent.lost > 40) add('rental', '初心者', ['レンタルのサイズが切れていて、滑るまでに時間がかかった。', '借りたかった板がなくて残念でした。'], 'bad', 3);
  if (r.Q >= 72) add('snow', '上級者', ['圧雪がきれい。朝イチのコーデュロイが最高でした！', '雪質がよくて、また来たいと思った。'], 'good', 3);
  if (r.Q <= 38) add('snow', '常連', ['雪が重くてコースが荒れている。もう少し整備してほしい。', 'コブだらけで、初級コースなのに滑りにくかった。圧雪を増やしてほしい。'], 'bad', 3);
  if (c.price >= 7500) add('price', '家族連れ', ['一日券が高い。家族 4 人だと厳しい。', 'もう少し安いと通いやすい。'], 'bad', 2);
  if (c.price <= 4200) add('price', '学生', ['この値段なら、また友だちと来たい！', 'リフト券が安くて助かる。'], 'good', 2);
  if (c.food >= 140) add('food', '常連', ['ゲレンデ飯がちょっと高いかな。'], 'bad', 1);
  if (c.food <= 70) add('food', '学生', ['ご飯が安くて助かる。'], 'good', 1);
  if (m < 35) add('staff', '常連', ['スタッフの方が疲れているように見えた。', '案内の対応が少し雑になっていた気がする。'], 'bad', 3);
  if (m >= 75) add('staff', '初心者', ['スタッフの皆さんの対応がとても親切でした。', 'リフトで声をかけてもらえて、安心して乗れた。'], 'good', 3);
  if (c.kids >= 20) add('kids', '家族連れ', ['子ども料金があって助かります。'], 'good', 2);
  if (s.lv.school >= 1) add('school', '初心者', ['スクールの先生が丁寧で、初めてでも滑れるようになった！'], 'good', 1.5);
  if (s.lv.lodge >= 1) add('lodge', '遠方からのお客様', ['滑ったあとにゆっくり休めて、満足でした。'], 'good', 1);
  if (r.w === 'blizzard') add('weather', '外国のお客様', ['吹雪で視界が悪くて、ちょっと怖かった。'], 'bad', 2);
  if (r.w === 'rain') add('weather', '常連', ['雨で濡れて寒かった。屋内の休憩所がもっとあれば。'], 'bad', 2);
  if (r.w === 'fine' || r.w === 'clear') add('weather', '外国のお客様', ['晴れて景色が最高でした！写真をたくさん撮りました。'], 'good', 1.5);
  if (!C.length) return;
  const recent = (s.voices || []).slice(0, 6).map(v => v.txt), cand = C.filter(x => x.txts.some(tx => !recent.includes(tx)));
  if (!cand.length) return;
  let tot = cand.reduce((a, x) => a + x.w, 0), x = R() * tot, pick = cand[0];
  for (const k of cand) { x -= k.w; if (x <= 0) { pick = k; break; } }
  const opts = pick.txts.filter(tx => !recent.includes(tx)), txt = opts[Math.floor(R() * opts.length)];
  if (!s.voices) s.voices = []; s.voices.unshift({ d: s.day, season: s.season, who: pick.who, txt, tone: pick.tone, t: pick.t }); if (s.voices.length > 40) s.voices.length = 40;
  if (!s.vtally) s.vtally = {}; const tl = s.vtally[pick.t] || (s.vtally[pick.t] = { g: 0, b: 0 }); if (pick.tone === 'good') tl.g++; else tl.b++;
}
function surveyOf(s) {
  const tl = s.vtally || {}, ks = Object.keys(tl), total = ks.reduce((a, k) => a + tl[k].g + tl[k].b, 0); if (total < 4) return null;
  let good = ks.filter(k => tl[k].g >= 2).sort((a, b) => tl[b].g - tl[a].g)[0], bad = ks.filter(k => tl[k].b >= 2).sort((a, b) => tl[b].b - tl[a].b)[0];
  if (good && good === bad) { if (tl[good].g >= tl[good].b) bad = ks.filter(k => k !== good && tl[k].b >= 2).sort((a, b) => tl[b].b - tl[a].b)[0]; else good = ks.filter(k => k !== bad && tl[k].g >= 2).sort((a, b) => tl[b].g - tl[a].g)[0]; }
  return { total, good, bad, hint: bad ? VHINT[bad] : '' };
}
function topBad(s) { const tl = s.vtally || {}; return Object.keys(tl).filter(k => tl[k].b >= 1).sort((a, b) => tl[b].b - tl[a].b)[0] || null; }
EVENTS.push(
  { id: 'wage', w: 2.5, when: s => moraleOf(s) < 58 && s.day > 8, title: '現場から待遇の相談',
    text: s => `シーズンの忙しさで、現場に疲れが出ています。${hiredRoles(s).length ? crewCall(s, bestRole(s)) + 'を通じて、' : ''}時給の見直しと休憩の確保を求める声が上がりました。`,
    choices: [
      { label: '手当を出す', note: '費用 150 万円 ・ 現場の士気 +14', ok: s => s.money >= 150, run: s => { addMoney(s, -150); addMorale(s, 14); return '特別手当を出した。現場の表情が明るくなった。'; } },
      { label: '休憩の人員を増やす', note: '費用 90 万円 ・ 現場の士気 +9', ok: s => s.money >= 90, run: s => { addMoney(s, -90); addMorale(s, 9); return '交代で休める体制を整えた。'; } },
      { label: '今は様子を見る', note: '現場の士気 −6', run: s => { addMorale(s, -6); return '話は聞いたが、対応は先送りにした。'; } }
    ] },
  { id: 'quit', w: 3, when: s => moraleOf(s) < 46 && !!bestRole(s), title: s => `${crewCall(s, bestRole(s))}から相談`,
    text: s => `「ほかの会社から誘いがあって…」と、${crewCall(s, bestRole(s))}から退職の相談を受けました。現場の疲れがたまっているようです。`,
    choices: [
      { label: '待遇を上げて引き止める', note: '費用 220 万円 ・ 現場の士気 +10', ok: s => s.money >= 220, run: s => { addMoney(s, -220); addMorale(s, 10); return `${crewCall(s, bestRole(s))}は「もう少し頑張ります」と残ってくれた。`; } },
      { label: '送り出す', note: '担当の体制が 1 段階下がる ・ 士気 −8', run: s => { const id = bestRole(s), nm = crewCall(s, id); s.staff[id] = Math.max(0, staffLv(s, id) - 1); addMorale(s, -8); return `${nm}が退職した。現場の体制が一段、薄くなった。`; } }
    ] },
  { id: 'idea', w: 1.6, when: s => moraleOf(s) >= 50 && s.day > 10, title: '新人アルバイトからの提案',
    text: '「初心者のお客さんに、リフトの乗り方を声かけで教えてみたい」と、アルバイトの学生が提案してくれました。',
    choices: [
      { label: '採用する', note: '費用 40 万円 ・ 12 日間 満足度 +3 ・ 士気 +6', ok: s => s.money >= 40, run: s => { addMoney(s, -40); addMod(s, { kind: 'sat', val: 3, days: 12, label: '声かけ運動' }); addMorale(s, 6); return '声かけ運動が始まり、リフト乗り場が和やかになった。'; } },
      { label: '今回は見送る', note: '士気 −2', run: s => { addMorale(s, -2); return '提案はありがたく受け取り、見送りとした。'; } }
    ] },
  { id: 'night', w: 1.4, when: s => s.lv.groomer >= 1 && s.day > 6, title: '圧雪オペレーターの夜勤が続いている',
    text: '夜明けまでの圧雪が続き、オペレーターが疲れた様子です。「今週はさすがにきつい」と話しています。',
    choices: [
      { label: '交代要員を入れる', note: '費用 100 万円 ・ 士気 +7', ok: s => s.money >= 100, run: s => { addMoney(s, -100); addMorale(s, 7); return '夜勤を交代制にした。顔色が戻ってきた。'; } },
      { label: '続けてもらう', note: '士気 −7', run: s => { addMorale(s, -7); return 'もう少しだけ頑張ってもらうことにした。'; } }
    ] },
  { id: 'hiyari', w: 1.2, when: s => s.day > 6, title: 'ヒヤリハットの報告',
    text: 'パトロールから「コース脇のネットが一部たるんでいる」と報告が上がりました。',
    choices: [
      { label: 'すぐ補修する', note: '費用 50 万円 ・ 評判 +1 ・ 士気 +3', ok: s => s.money >= 50, run: s => { addMoney(s, -50); addRep(s, 1); addMorale(s, 3); return '補修を済ませた。現場から「声を拾ってくれる」と評判。'; } },
      { label: '後回しにする', note: '小さな賭け：事故が起きると費用と評判の低下', run: s => { if (R() < 0.3) { addMoney(s, -200); addRep(s, -4); addMorale(s, -4); return '後回しにした場所で転倒事故が起きた（費用 200 万円、評判 −4）。'; } addMorale(s, -1); return '幸い、何も起きなかった。'; } }
    ] },
  { id: 'part', w: 1.2, when: s => s.lv.restaurant >= 1 && s.day > 8, title: 'レストランのパートさんが足りない',
    text: '週末にシフトの穴が空きそうです。厨房から「このままだと回らない」と声が上がっています。',
    choices: [
      { label: '時給を上げて募集', note: '費用 60 万円 ・ 士気 +4', ok: s => s.money >= 60, run: s => { addMoney(s, -60); addMorale(s, 4); return '時給を上げたところ、すぐに人が集まった。'; } },
      { label: '数日は我慢してもらう', note: '5 日間 満足度 −2 ・ 士気 −3', run: s => { addMod(s, { kind: 'sat', val: -2, days: 5, label: '食堂の人手不足' }); addMorale(s, -3); return '少人数で乗り切ることにした。食堂は少し混み合いそうだ。'; } }
    ] },
  { id: 'letter', w: 1.8, when: s => !!topBad(s) && s.day > 6, title: 'お客様からの手紙',
    text: s => `${{ queue: '家族で来たお客様', rental: '初めてスキーをしたお客様', snow: '長年の常連のお客様', price: 'ご家族連れのお客様', food: '常連のお客様', staff: '常連のお客様', weather: '遠方から来たお客様' }[topBad(s)] || 'お客様'}から、「${VTOPIC[topBad(s)]}」についての率直な手紙が届きました。「好きなゲレンデだからこそ、伝えたい」とあります。`,
    choices: [
      { label: '真摯に受け止め、改善を約束', note: '10 日間 満足度 +2 ・ 士気 +2', run: s => { addMod(s, { kind: 'sat', val: 2, days: 10, label: 'お客様の声への対応' }); addMorale(s, 2); return `手紙を全員で読み、「${VTOPIC[topBad(s)]}」の改善に取り組むことにした。`; } },
      { label: 'お礼だけ返す', note: '何も起こらない', run: s => '丁寧なお礼状を返した。' }
    ] },
  { id: 'lost', w: 1, when: s => s.day > 5, title: '迷子の子どもを保護',
    text: 'ゲレンデの下で、泣いている男の子を見つけたスタッフが保護しました。保護者は場内放送で探しているところです。',
    choices: [
      { label: '放送して、温かいココアを出す', note: '費用 5 万円 ・ 評判 +2 ・ 士気 +3', ok: s => s.money >= 5, run: s => { addMoney(s, -5); addRep(s, 2); addMorale(s, 3); return '無事に保護者と会えた。「また来ます」と笑顔で帰っていった。'; } },
      { label: '放送だけ行う', note: '評判 +1', run: s => { addRep(s, 1); return '放送で保護者が見つかり、一件落着した。'; } }
    ] }
);
if (typeof module !== 'undefined') module.exports = { ACH, newAch, careerTitle, postMortem, CAPEX, swapLift, swapCost, swapSub, mktText, mktF, rampF, riskRoll, fmax, liftMax, sizeOf, scnBrief, scnDem, applyTerrain, climateText, mkRnd, peekRange, facDays, seasonLength, peekDay, INS, insOn, insCut, insFee, setIns, ROLES, STAFF_COST, STAFF_WAGE, roleOf, staffLv, staffFx, staffWage, hireStaff, releaseStaff, PRODS, PRODK, prodOf, prodFx, startDev, tickProd, SCENARIOS, scnOf, scnEval, newScenario, RIDGE, ridgeY, GROUND, DEF_PATHS, DEF_COURSES, courseOf, courseGrades, evalCourse, GN, LDAYS, workOf, tickWorks, finishWorks, rushWork, rushCost, buildCourse, removeCourse, facDays, offSeason, GCAMPS, gcampReady, runGCamp, setGreenOpen, setGreenPrice, simpleOn, DIFF, startGreen, advanceGreen, hasGreen, passEstimate, sellPass, loanRate, loanLimit, renewLift, renewCost, liftAgeF, TECHS, SPONSORS, TOURNS, GREENS, techOn, buyTech, signSponsor, cancelSponsor, runTourn, buyGreen, segMix, rankInfo, ensureMgmt, greenYear, loanMax, scaleRank, lvOf, LIFT_MAKERS, RENT_BRANDS, liftCost, lmk, rbr, rentUnit, setBrand, partsF, RENT_ITEMS, LIFT_TYPES, LIFT_ORDER, CFG_DEF, buildLift, removeLift, setLift, buyStock, sellStock, setRentPrice, setMaint, setCfg, liftCap, ECON, FAC, ORDER, LOCS, CAMPS, EVENTS, WX, newState, startSeason, nextSeason, advanceDay, resolveEvent, build, loan, repay, runCamp, goalsFor, seasonLength, dateOf, dayInfo, simulateDay, totalUp };

