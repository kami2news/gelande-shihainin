/* ================= 画面の更新 ================= */
function lastWx() { return S.last ? { w: S.last.w, t: S.last.temp } : (S.forecast[0] || { w: 'fine', t: 0 }); }

// v95 上の帯に 7 日の小さな推移（資金・来場・評判）
function spark(vals) { const v = vals.filter(x => x != null && isFinite(x)); if (v.length < 2) return ''; const lo = Math.min(...v), hi = Math.max(...v), w = 42, h = 12, sp = hi - lo || 1;
  const pts = v.map((x, i) => `${(i / (v.length - 1) * w).toFixed(1)},${(h - 1 - (x - lo) / sp * (h - 2)).toFixed(1)}`).join(' '), up = v[v.length - 1] >= v[0];
  return `<svg class="spk ${up ? 'up' : 'dn'}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts}"/></svg>`; }
function renderSparks() { const hs = (S.hist || []).slice(-7), put = (sel, vals, lab) => { const k = document.querySelector(sel + ' .k'); if (!k) return; let e = k.querySelector('.spkw'); if (!e) { e = document.createElement('span'); e.className = 'spkw'; k.appendChild(e); } e.innerHTML = spark(vals); e.title = lab; };
  put('.tile.t-money', hs.map(x => x.m), '7 日の資金'); const tv = $('mVis') && $('mVis').closest('.tile'); if (tv) { const k = tv.querySelector('.k'); let e = k.querySelector('.spkw'); if (!e) { e = document.createElement('span'); e.className = 'spkw'; k.appendChild(e); } e.innerHTML = spark(hs.filter(x => x.open).map(x => x.v)); e.title = '7 日の来場'; }
  put('.tile.t-rep', hs.map(x => x.rp), '7 日の評判'); }
function renderHUD() {
  renderCourseStrip(); try { renderSparks(); } catch (e) { }
  $('resortName').textContent = S.name;
  $('seasonLine').innerHTML = `第 ${S.season} 期${VS}${rankInfo(S).name}${VS}${(LOCS[S.loc] || LOCS.nagano).name}${S.diff && S.diff !== 'normal' ? VS + DIFF[S.diff].n : ''}`;
  const mm = $('mMoney'); mm.textContent = fmtM(S.money); mm.classList.toggle('neg', S.money < 0);
  const md = $('mMoneyD');
  if (S.last) { const p = S.last.profit; md.textContent = `前日 ${p >= 0 ? '+' : '−'}${nf(Math.abs(p))} 万円`; md.className = 'd ' + (p >= 0 ? 'up' : 'dn'); }
  else { md.textContent = S.phase === 'pre' ? '開業準備中' : ''; md.className = 'd'; }
  const g = goalsFor(S.season, S), n = clamp(Math.round(S.rep / 20), 0, 5);
  $('mRep').textContent = Math.round(S.rep); $('mStars').textContent = '★'.repeat(n) + '☆'.repeat(5 - n); $('mRepD').textContent = `目標 ${g.rep}`;
  const l = S.last;
  $('mVis').textContent = l ? nf(l.V) + ' 人' : '—';
  $('mVisD').textContent = l ? (l.open ? (l.ratio > 1.05 ? '混雑 ' : '') + '需要 ' + nf(l.D) : '休業') : '輸送力 ' + nf(liftCap(S, false));
  $('mSnow').textContent = Math.round(S.depth) + ' cm';
  $('mSnowD').textContent = (S.phase === 'green' || S.phase === 'gend') ? 'グリーンシーズン' : l ? '雪質 ' + Math.round(l.Q) : (S.depth < 20 ? '積雪不足' : S.phase === 'pre' ? '開幕前' : '営業開始待ち');
  const wx = lastWx();
  $('mWx').innerHTML = wxIcon(wx.w, 20) + `<span>${WX[wx.w].n}</span>`;
  $('mWxD').textContent = `${tf(wx.t)} ℃` + (l ? '' : '（予報）');
  const open = l ? l.open : S.depth >= 20;
  $('bDate').innerHTML = l ? `${esc(l.label)} <span class="tg">${esc(l.tag)}</span>` : `${esc(dlabel(dateOf(S, 0)))} <span class="tg">${S.phase === 'pre' ? '開幕前' : '開幕日'}</span>`;
  { const st = S.phase === 'pre' ? '準備中' : S.phase === 'green' || S.phase === 'gend' ? (l && l.ty ? '台風で休業' : '夏の営業') : open ? '営業中' : '休業中', nCo = lvOf(S, 'course'), run = S.phase === 'season' ? (open ? nCo : 0) : nCo, nw = (S.works || []).length;
    $('bState').innerHTML = `${st} <span class="bsub">${VS}コース${COURSE_N[lvOf(S, 'course')] || run} 本</span>${nw ? ` <span class="wk">工事${nw}</span>` : ''}`; $('bState').classList.toggle('has-wk', nw > 0); }
  $('hdDate').textContent = l ? l.label : dlabel(dateOf(S, 0)); { const w0 = lastWx(); $('hdWxI').innerHTML = wxIcon(w0.w, 18) + `<span>${WX[w0.w].n} ${tf(w0.t)} ℃</span>`; } $('hdWx').innerHTML = stationsHTML();
  { const cap = isSummer() ? 0 : liftCap(S, false), r = l && l.open && cap > 0 ? l.V / cap : null;
    $('mLift').textContent = r == null ? '—' : Math.round(r * 100) + ' %'; $('mLift').classList.toggle('neg', r != null && r >= 0.98);
    $('mLiftD').textContent = cap ? '輸送力 ' + nf(Math.round(cap)) + ' 人' : '—'; }
  liveHUD();
  const msg = $('sceneMsg');
  if (S.phase === 'pre') { msg.hidden = false; msg.textContent = '開業準備中 ・ 設備を整えて 12/1に開幕'; }
  else if (l && !l.open) { msg.hidden = false; msg.textContent = '積雪が足りず休業中'; }
  else msg.hidden = true;
}

/* v81 来場とリフト使用率をいまの時刻で数える（1 日の結果はその日の朝に決まっているので、時刻に合わせて見せ方だけを変える） */
const ARRIVE = [[7.5, 0], [8.5, 0.25], [10, 0.7], [12, 0.88], [13, 0.96], [16, 1]];   // その時刻までに来た割合（朝に集中、昼に半日券）
function arrivedFrac(h) { if (h == null || h < 5) return 1; if (h <= ARRIVE[0][0]) return 0; for (let i = 1; i < ARRIVE.length; i++) if (h < ARRIVE[i][0]) { const [a, fa] = ARRIVE[i - 1], [b, fb] = ARRIVE[i]; return fa + (fb - fa) * (h - a) / (b - a); } return 1; }
const PROF_AVG = (() => { let t = 0, n = 0; for (let h = 8.5; h < 16.5; h += 0.25) { t += visProf(h, false); n++; } return t / n; })();   // 営業時間の平均の混み方
function liveHUD() {
  if (!S || !S.last || !S.last.open || S.phase !== 'season') return; const l = S.last, h = SCN.hv; if (h == null) return;
  const lights = S.lv.lights > 0, arr = Math.round(l.V * arrivedFrac(h)), prof = visProf(h, lights), on = Math.min(arr, Math.round(l.V * prof * 0.92));
  $('mVis').textContent = nf(arr) + ' 人'; $('mVisD').innerHTML = `いま ${nf(on)} 人${VS}見込み ${nf(l.V)}`;
  const cap = liftCap(S, false); if (!cap) return; const avg = l.V / cap, now = avg * prof / PROF_AVG;
  $('mLift').textContent = Math.round(Math.min(now, 1) * 100) + ' %'; $('mLift').classList.toggle('neg', now >= 0.98);
  $('mLiftD').textContent = `きょう平均 ${Math.round(Math.min(avg, 1) * 100)} %`;
}
function renderControls() {
  const pre = S.phase === 'pre', ses = S.phase === 'season' || S.phase === 'green';
  $('startBtn').hidden = !pre; $('playGroup').hidden = !ses;
  if (pre) $('startBtn').textContent = `第 ${S.season} シーズンを開幕する（12/1）`;
  $('playBtn').textContent = playing ? '一時停止' : '再生';
  document.querySelectorAll('.play .seg button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.speed === speed)));
}


/* --- 運営パラメータ --- */
const PARAMS = [
  { grp: 'prmPrice', id: 'price', t: 'r', step: 100, label: '1 日券（昼）', fmt: v => nf(v) + ' 円',
    hint: s => { const pf = clamp(1 + (1 - s.cfg.price / 5500) * 0.8, 0.15, 1.8), sg = clamp((5500 - s.cfg.price) / 500 * 1.2, -10, 8); const l = s.last; const x = l && l.open ? (l.ratio > 1.15 ? ' ・ 前日は混雑。値上げの余地あり' : l.ratio < 0.6 ? ' ・ 前日は空いていた。値下げで集客を' : '') : ''; return `基準 5,500 円 ・ 集客 ${Math.round(pf * 100)}% ・ 満足度 ${sg >= 0 ? '+' : ''}${sg.toFixed(0)}${x}`; } },
  { grp: 'prmPrice', id: 'auto', t: 's', opts: ['自分で決める', 'おまかせ'], label: '1 日券の値付け',
    hint: s => s.cfg.auto ? `おまかせ中：前日がリフト輸送力の 1.12倍より混んだら 100 円上げ、0.12倍より空いたら 100 円下げ、ふつうの日はシーズン初めの値段へ戻す（シーズン初めの −15〜+20 %）。いまは ${nf(s.cfg.price)} 円` : '混み具合を見て自分で値付けする。慣れないうちは「おまかせ」が安心' },
  { grp: 'prmPrice', id: 'wkd', t: 'r', step: 5, label: '平日割引（1 日券）', fmt: v => v ? v + '%引き' : 'なし',
    hint: s => { const w = (s.cfg.wkd | 0) / 100; if (!w) return '平日だけ 1 日券を値引きする。週末は満員でも平日がガラガラなときの打ち手'; const up = Math.pow(1 / (1 - w), 0.8); return `平日の客足 ×${up.toFixed(2)}、平日の 1 日券収入 ×${(up * (1 - w)).toFixed(2)}。食事・レンタルの売上は客足に比例して増える`; } },
  { grp: 'prmPrice', id: 'night', t: 'r', step: 100, label: 'ナイター券', fmt: v => nf(v) + ' 円',
    hint: s => s.lv.lights > 0 ? `基準 3,000 円 ・ 夜の来場の集客 ${Math.round(clamp(1 + (1 - s.cfg.night / 3000) * 0.8, 0.3, 1.8) * 100)}%` : 'ナイター照明を建てると効果が出ます' },
  { grp: 'prmPrice', id: 'pass', t: 'r', step: 1000, label: 'シーズン券（前売り）', fmt: v => v ? nf(v) + ' 円' : '販売しない',
    hint: s => { if (!s.cfg.pass) return '開幕の瞬間に枚数と代金が確定。購入者は日券を払わず、天候リスクの平準化と早めの現金化に効く'; const n = passEstimate(s, 1); return `${s.phase === 'pre' ? '開幕時に' : '今季はすでに販売済み。次季の'}販売見込み 約${nf(n)} 枚（${nf(Math.round(n * s.cfg.pass / 10000))} 万円）。購入者は年${passK(s).toFixed(1)} 回ほど来場し、日券は払わない。安いほど売れるが、来場 1 回あたりの収入は下がる`; } },
  { grp: 'prmPrice', id: 'kids', t: 'r', step: 5, label: '子ども・学生割引', fmt: v => v + '%',
    hint: s => `対象は来場者の約 25%。集客 +${(0.225 * s.cfg.kids).toFixed(1)}%、入場料収入 −${(0.25 * s.cfg.kids).toFixed(1)}%、満足度 +${(s.cfg.kids / 100 * 4).toFixed(1)}` },
  { grp: 'prmPrice', id: 'park', t: 'r', step: 100, label: '駐車料金（1 台）', fmt: v => v ? nf(v) + ' 円' : '無料',
    hint: s => `来場者の約 7 割が車。いまの収入は 1 日およそ ${nf((s.last ? s.last.V : 500) * 0.7 * s.cfg.park / 10000)} 万円。高いと客足と満足度が下がる` },
  { grp: 'prmPrice', id: 'food', t: 'r', step: 5, label: '食事の価格', fmt: v => v + '%',
    hint: s => `客単価およそ ${nf(FAC.restaurant.val[s.lv.restaurant] * 10000 * s.cfg.food / 100)} 円。安いと食べる人が増え、高いと減る` },
  { grp: 'prmPrice', id: 'lesson', t: 'r', step: 5, label: 'レッスン料', fmt: v => v + '%',
    hint: s => s.lv.school > 0 ? `1 回およそ ${nf((0.5 + 0.06 * s.lv.school) * 10000 * s.cfg.lesson / 100)} 円。高いと受講者が減る` : 'スキースクールを建てると効果が出ます' },
  { grp: 'prmPrice', id: 'lodgeP', t: 'r', step: 5, label: '宿泊料金', fmt: v => v + '%',
    hint: s => s.lv.lodge > 0 ? `1泊およそ ${nf(FAC.lodge.rate[s.lv.lodge] * 10000 * s.cfg.lodgeP / 100)} 円。高いと稼働率が下がる` : '宿泊施設を建てると効果が出ます' },
  { grp: 'prmOps', id: 'hours', t: 'r', step: 1, label: '営業時間', fmt: v => `9:00〜${9 + v}:00（${v} 時間）`,
    hint: s => `長いほど輸送力と集客が増え、満足度も上がる。人件費と索道の電気代も増える（いまの輸送力 ${nf(liftCap(s, false))} 人/日）` },
  { grp: 'prmOps', id: 'groom', t: 's', opts: GROOM.map(g => g.n), label: '圧雪の強さ',
    hint: s => s.lv.groomer > 0 ? `雪質 ${GROOM[s.cfg.groom].q >= 0 ? '+' : ''}${GROOM[s.cfg.groom].q}、圧雪車の燃料費 ${GROOM[s.cfg.groom].fuel >= 0 ? '+' : ''}${GROOM[s.cfg.groom].fuel * s.lv.groomer} 万円/日` : '圧雪車を導入すると効果が出ます' },
  { grp: 'prmOps', id: 'gun', t: 's', opts: GUNMODE.map(g => g.n), label: '造雪の方針',
    hint: s => s.lv.snowgun > 0 ? ['造雪しない。電気代はかからない。', '−2 ℃以下の日に、積雪 100 cmまでつくる。', '−1 ℃以下でも、積雪 260 cmまで。造雪量 +35%、電気代 +60%。'][s.cfg.gun] : '造雪機を導入すると効果が出ます' },
  { grp: 'prmOps', id: 'staff', t: 's', opts: STAFF.map(g => g.n), label: 'スタッフ配置',
    hint: s => `人件費 ×${STAFF[s.cfg.staff].cost.toFixed(2)}、満足度 ${STAFF[s.cfg.staff].sat >= 0 ? '+' : ''}${STAFF[s.cfg.staff].sat}、事故の確率 1 日${(STAFF[s.cfg.staff].inc * 100).toFixed(1)}%（吹雪の日は 2倍）` },
  { grp: 'prmOps', id: 'reserve', t: 'r', step: 5, label: '更新積立（利益の割合）', fmt: v => v ? v + '%' : '積み立てない',
    hint: s => `黒字のシーズン終了時に利益から積み立て、索道の更新工事に優先して使う。いまの積立金 ${nf(s.reserve || 0)} 万円（資金からは引かれる）` },
  { grp: 'prmOps', id: 'ad', t: 'r', step: 5, label: '広告費（毎日）', fmt: v => v ? v + ' 万円/日' : 'なし',
    hint: s => `集客 +${((0.2 * (1 - Math.exp(-s.cfg.ad / 25))) * 100).toFixed(1)}%。使うほど効きが鈍る。営業日のみ費用がかかる` }
];
function buildParams() {
  ['prmPrice', 'prmOps'].forEach(g => {
    $(g).innerHTML = PARAMS.filter(p => p.grp === g).map(p => {
      if (p.t === 'r') { const d = CFG_DEF[p.id]; return `<div class="prm${knobSimple(p.id) ? '' : ' adv'}" data-k="${p.id}"><div class="prm-h"><label for="p-${p.id}">${p.label}</label><output class="num" id="o-${p.id}"></output></div><input type="range" id="p-${p.id}" data-cfg="${p.id}" min="${d[0]}" max="${d[1]}" step="${p.step}"><div class="hint" id="h-${p.id}"></div></div>`; }
      return `<div class="prm${knobSimple(p.id) ? '' : ' adv'}" data-k="${p.id}"><div class="prm-h"><span>${p.label}</span></div><div class="seg wide" role="group" aria-label="${p.label}">${p.opts.map((o, i) => `<button type="button" data-seg="${p.id}" data-v="${i}" aria-pressed="false">${o}</button>`).join('')}</div><div class="hint" id="h-${p.id}"></div></div>`;
    }).join('');
  });
  // v65：料金は主な 4 つ（1 日券・値付け・平日割引・食事）を前に出し、ほかは「ほかの料金」にたたむ
  { const box = $('prmPrice'), more = document.createElement('details'); more.className = 'more'; more.innerHTML = '<summary>ほかの料金<span class="muted small">ナイター・シーズン券・子ども割引・駐車・レッスン・宿泊</span></summary>';
    box.querySelectorAll('.prm').forEach(el => { if (!['price', 'auto', 'wkd', 'food'].includes(el.dataset.k)) more.appendChild(el); }); box.appendChild(more); }
}
function updateSimple() {
  const sm = simpleOn(S); $('app').classList.toggle('simple', sm);
  $('advBar').hidden = S.diff !== 'easy';
  $('advTxt').textContent = sm ? 'かんたん表示：料金・営業時間・広告・圧雪・造雪だけ調整できます（ほかとレンタルの仕入れはおまかせ）' : 'すべての設定を表示中（レンタルの仕入れは手動）';
  $('advBtn').textContent = sm ? 'すべての設定を表示' : 'かんたん表示に戻す';
}
function updateParams() {
  updateSimple();
  PARAMS.forEach(p => {
    const box = document.querySelector(`.prm[data-k="${p.id}"]`); if (box) box.hidden = !knobOK(S, p.id); if (!knobOK(S, p.id)) return;
    const v = S.cfg[p.id] | 0;
    if (p.t === 'r') { const el = $('p-' + p.id); if (+el.value !== v) el.value = v; $('o-' + p.id).textContent = p.fmt(v); el.disabled = p.id === 'price' && !!S.cfg.auto && knobOK(S, 'auto'); }
    else document.querySelectorAll(`[data-seg="${p.id}"]`).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === v)));
    $('h-' + p.id).textContent = p.hint(S);
  });
  if (tab === 'biz') { clearTimeout(V65.pkT); V65.pkT = setTimeout(renderBizPeek, 220); }
}

/* --- 索道タブ --- */
const newMk = {};
function ptxt(m, base, inv) { const d = Math.round((m - 1) * 100); return d === 0 ? '標準' : (d > 0 ? '+' : '') + d + '%'; }
function mkStats(M) {
  const rel = M.bm <= 0.7 ? '非常に高い' : M.bm <= 0.9 ? '高い' : M.bm <= 1.1 ? '標準' : M.bm <= 1.5 ? '低い' : '低い（壊れやすい）';
  const pf = M.defunct ? (M.heir ? 1.15 : 1.4) : clamp(1.25 - (M.sv || M.share) / 100, 0.75, 1.2), part = pf <= 0.85 ? '早く安い' : pf <= 1.0 ? '標準的' : '遅く高い';
  return `シェア ${M.share}%${M.sv ? `（保守網 ${M.sv}%）` : ''}${VS}建設費 ${ptxt(M.cm)}${VS}維持費 ${ptxt(M.um)}${VS}信頼性 ${rel}${VS}修理 ${part}`;
}
const kv = a => `<dl class="kv">${a.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const liftFacts = (T, M, hr, up, nom) => kv([['定員', (M.seats || T.seats).replace('乗り', '')], ['全長', nf(T.len) + ' m'], ['標高差', T.drop + ' m'], ['乗車', '約' + T.ride + ' 分']]) + kv([['毎時', nf(Math.round(T.hourly * M.cap)) + ' 人'], ['1 日の輸送力', nf(nom) + ' 人'], ['吹雪の日', Math.round(T.wind * 100) + '%'], ['維持費', up.toFixed(1) + ' 万円/日']]);
function liftSpec(l) {
  const T = LIFT_TYPES[l.type], hr = S.cfg.hours;
  return { line1: `${T.seats}${VS}全長 ${nf(T.len)} m${VS}標高差 ${T.drop} m${VS}乗車 約${T.ride} 分`, nominal: T.hourly * lmk(l).cap * hr * SPD[l.spd].cap / RIDES };
}
/* --- レンタルタブ --- */
function brStats(B) {
  const dur = B.dur <= 0.95 ? '長持ち' : B.dur <= 1.1 ? '標準' : '消耗が早い';
  return `シェア ${B.share}%（借りる人 ${ptxt(0.9 + B.share * 0.0025)}）${VS}仕入 ${ptxt(B.uc)}${VS}${dur}${VS}満足度 ${B.sat >= 0 ? '+' : ''}${B.sat.toFixed(1)}<br>${B.note}`;
}
function itemSeason(id) {
  const rh = S.rhist || []; if (!rh.length) return '';
  let dem = 0, sv = 0, out = 0; rh.forEach(x => { const q = x.it && x.it[id]; if (!q) return; dem += q[0]; sv += q[1]; if (q[0] > q[2]) out++; });
  return `今季 貸出 ${nf(sv)} 点 / 需要 ${nf(dem)} 点（充足 ${dem ? Math.round(sv / dem * 100) : 100}%）${out ? '・品切れ ' + out + ' 日' : ''}`;
}
function renderRent() {
  const rs = S.rental, l = S.last, proc = FAC.rental.proc[S.lv.rental], slots = FAC.rental.slots[S.lv.rental];
  const rh = S.rhist || [], sum = k => rh.reduce((a, x) => a + x[k], 0), n = rh.length, no = rh.filter(x => x.o !== 0).length, rl = rh.filter(x => x.o !== 0).slice(-14);
  let h = '';
  if (n) {
    const R0 = sum('R0'), Rs = sum('Rs'), lost = sum('lost'), rev = sum('rev'), cost = sum('cost'), net = rev - cost, mx = Math.max(1, ...rl.map(x => Math.max(x.R0, x.Rs)));
    const bw = 100 / rl.length, bars = rl.map((x, i) => `<rect x="${(i * bw + bw * 0.15).toFixed(2)}" y="${(40 - x.R0 / mx * 40).toFixed(1)}" width="${(bw * 0.7).toFixed(2)}" height="${(x.R0 / mx * 40).toFixed(1)}" class="rb0"/><rect x="${(i * bw + bw * 0.15).toFixed(2)}" y="${(40 - x.Rs / mx * 40).toFixed(1)}" width="${(bw * 0.7).toFixed(2)}" height="${(x.Rs / mx * 40).toFixed(1)}" class="rb1"/>`).join('');
    h += `<div class="rs-h"><b>今季の累計</b><span class="muted small">${n} 日分${n > no ? '（休業' + (n - no) + ' 日を含む）' : ''}</span></div><dl class="kv"><div><dt>貸出人数</dt><dd>${nf(Rs)} 人</dd></div><div><dt>売上</dt><dd>${nf(Math.round(rev))} 万円</dd></div><div><dt>費用</dt><dd>${nf(Math.round(cost))} 万円</dd></div><div><dt>差引</dt><dd>${net >= 0 ? '+' : '−'}${nf(Math.abs(Math.round(net)))} 万円</dd></div></dl>
    <p class="hint" style="margin:6px 0 0">借りたい人の ${R0 ? Math.round(Rs / R0 * 100) : 0}% に貸し出せました。取りこぼしは延べ約${nf(lost)} 人（受付上限 ${nf(proc)} 人/日、または品切れ）。営業日あたり平均 ${nf(Math.round(Rs / Math.max(1, no)))} 人・${(rev / Math.max(1, no)).toFixed(1)} 万円。</p>
    <div class="rs-h" style="margin-top:12px"><b>直近${rl.length} 日の推移</b><span class="muted small"><i class="lg rb1"></i>貸出 <i class="lg rb0"></i>借りたい人</span></div>
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" class="rchart" role="img" aria-label="直近の貸出人数と借りたい人数の推移">${bars}</svg>`;
  } else h += `<div style="font-size:15px">来場者のおよそ 4 割がレンタルを使います。</div><p class="hint" style="margin-top:6px">開幕すると、今季の累計と日ごとの推移がここに出ます。板の料金が高いと借りる人が減り、ブーツ・ウェアなどの付属品は料金が高いほど付ける人が減ります。受付上限は ${nf(proc)} 人/日、各品の保管は ${nf(slots)} 点までです。</p>`;
  if (l && l.rent) h += `<p class="hint" style="margin-top:8px">前日：借りたい人 ${nf(l.rent.R0)} 人 → 貸出 ${nf(l.rent.Rs)} 人、売上 ${nf(Math.round(l.rent.rev * 10) / 10)} 万円。</p>`;
  $('rentSum').innerHTML = h;
  $('rentItems').innerHTML = RENT_ITEMS.map(it => {
    const st = rs.stock[it.id], pr = rs.price[it.id], x = l && l.rent ? l.rent.items[it.id] : null;
    const util = x && x.stock > 0 ? Math.round(x.served / x.stock * 100) : 0;
    const room = slots - st, BR = rbr(S, it.id), unit = rentUnit(S, it.id);
    return `<div class="card rent"><div class="rent-h"><b>${it.name}</b><span class="muted small">${it.note} ・ 借りる人の${Math.round(it.share * 100)}%${it.opt ? '（任意）' : ''}</span></div>
      <div class="seg wide mkseg" role="group" aria-label="ブランド">${RENT_BRANDS[it.id].map((x, n) => `<button type="button" data-brand="${it.id}" data-v="${n}" aria-pressed="${n === rbi(S, it.id)}">${x.b}<small>${x.model}</small></button>`).join('')}</div>
      <div class="spec mk">${BR.b} ${BR.model}</div>
      <div class="spec">${brStats(BR)}</div>
      <div class="rent-row"><span class="lb">料金</span><span class="val num">${nf(pr)} 円</span><span class="btns"><button class="btn small" type="button" data-rp="${it.id}" data-d="-100">−100</button><button class="btn small" type="button" data-rp="${it.id}" data-d="100">+100</button></span><span class="ref">基準 ${nf(it.base)} 円</span></div>
      <div class="rent-row"><span class="lb">在庫</span><span class="val num">${nf(st)} 点</span><span class="btns"><button class="btn small" type="button" data-rs="${it.id}" data-n="-10" ${st <= 0 ? 'disabled' : ''}>−10</button><button class="btn small" type="button" data-rs="${it.id}" data-n="10" ${room <= 0 ? 'disabled' : ''}>+10</button><button class="btn small" type="button" data-rs="${it.id}" data-n="50" ${room <= 0 ? 'disabled' : ''}>+50</button></span><span class="ref">仕入 ${unit.toFixed(2)} 万円/点 ・ 売却 ${(unit * 0.4).toFixed(2)} 万円/点</span></div>
      <div class="spec">${itemSeason(it.id)}</div>
      <div class="spec">${x ? `前日の貸出 ${nf(x.served)} 点 / 需要 ${nf(x.dem)} 点 / 在庫 ${nf(x.stock)} 点（稼働率 ${util}%${x.dem > x.stock ? '・品切れ' : ''}）` : '開幕すると貸出の実績が出ます'}</div></div>`;
  }).join('');
  const total = RENT_ITEMS.reduce((a, it) => a + rs.stock[it.id], 0);
  $('rentMaint').innerHTML = `<div class="seg wide" role="group" aria-label="整備方針">${MAINT.map((m, i) => `<button type="button" data-maint="${i}" aria-pressed="${rs.maint === i}">${m.n}</button>`).join('')}</div>
    <p class="hint" style="margin-top:6px">${MAINT[rs.maint].txt} いまの在庫は計 ${nf(total)} 点で、整備費は 1 日およそ ${(total * MAINT[rs.maint].cost).toFixed(1)} 万円です。貸し出すたびに、道具の消耗費もかかります。</p>`;
  const lv = S.lv.rental, F = FAC.rental;
  $('rentShop').innerHTML = `<div><b>${F.names[lv]}</b> <span class="muted small">Lv${lv}/${F.max}</span></div><div class="spec">${F.eff(lv)}</div>
    ${lv < F.max ? `<div class="spec">次：${F.names[lv + 1]}${VS}${F.eff(lv + 1)}</div><button class="btn primary small" type="button" data-build="rental" ${S.money < F.cost[lv] ? 'disabled' : ''} style="margin-top:6px">拡張する ${nf(F.cost[lv])} 万円</button>` : '<div class="spec">最大です</div>'}
    <p class="hint" style="margin-top:6px">維持費 ${F.up} 万円/日 × Lv。${F.note}</p>`;
}

/* --- 夏の運営・事業 --- */
function renderGOps() {
  if (!isSummer() || !$('gcamps')) return;
  const gs = S.gstats || { rev: 0, cost: 0, visitors: 0 }, gy = greenYear(S), n = Object.keys(S.green).filter(k => S.green[k]).length;
  $('gInfo').innerHTML = n ? `<b>夏の営業</b><p class="hint" style="margin-top:4px">開業中の事業 ${n} 件。施策は事業全体、または対象の事業の集客を一時的に押し上げます。事業ごとの営業・料金は「夏の事業」タブで調整します。</p>` : `<b>夏の営業はまだありません</b><p class="hint" style="margin-top:4px">「経営」タブで研究「通年観光計画」を終えると、夏の事業を開業できます。</p>`;
  const ses = S.phase === 'green';
  $('gcamps').innerHTML = GCAMPS.map(c => { const ready = gcampReady(S, c); return `<div class="card camp"><div class="nm">${c.name}</div><div class="ds">${c.desc}</div><button class="btn" type="button" data-gcamp="${c.id}" ${!ses || !ready || S.money < c.cost || !n ? 'disabled' : ''}>${!ses ? '営業期間中に実施' : !n ? '事業が必要' : !ready ? `あと${S.gcool[c.id] - S.day} 日で再実施` : `実施する ${c.cost} 万円`}</button></div>`; }).join('');
  $('gmods').innerHTML = (S.gmods || []).map(m => `<span class="chip">${esc(m.label)}<b> ×${m.val}</b> あと${m.days} 日</span>`).join('');
}
function renderGr() {
  ensureMgmt(S);
  const gs = S.gstats || { rev: 0, cost: 0, visitors: 0, per: {} }, gy = greenYear(S), td = S.last && S.last.rev && S.last.rev.gr ? S.last.rev.gr : {};
  const ses = S.phase === 'green', day = S.day;
  const prof = gs.rev - gs.cost, run = GREENS.filter(g => S.green[g.id] && S.gopen[g.id] !== false).length, tot = GREENS.filter(g => S.green[g.id]).length;
  $('grSum').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b style="font-size:16px">夏の営業 ${ses ? `${day}/${GREEN_LEN} 日` : '終了'}</b><span class="muted small">営業中 ${run} / 開業 ${tot}</span></div>
    <div class="gr-k"><div><span class="muted small">累計収益</span><b class="num">${nf(Math.round(gs.rev))} 万円</b></div><div><span class="muted small">累計費用</span><b class="num">${nf(Math.round(gs.cost))} 万円</b></div><div><span class="muted small">累計利益</span><b class="num ${prof < 0 ? 'neg' : ''}">${prof >= 0 ? '+' : ''}${nf(Math.round(prof))} 万円</b></div></div>
    <p class="hint">${tot ? '雨の日は屋外の事業が落ち、お盆と週末は伸びます。客足の少ない事業は、休業して固定費を抑えることもできます（休業中も維持費の 35%はかかります）。' : '夏の事業がありません。下の事業を開業すると、夏も収益が入ります。'}</p>`;
  $('grList').innerHTML = GREENS.map(g => {
    const on = !!S.green[g.id], open = S.gopen[g.id] !== false, p = (gs.per && gs.per[g.id]) || { rev: 0, cost: 0, v: 0 }, t = td[g.id] || 0, px = S.gpx[g.id] == null ? 100 : S.gpx[g.id];
    if (!on) { const lock = !techOn(S, 'green'), ok = g.need(S); return `<div class="card mg off"><div class="mg-h"><b>${g.name}</b><span class="num muted">${nf(g.cost)} 万円</span></div><div class="spec">${g.desc}</div><div class="spec muted">年間の見込 収益約${nf(g.inc)} 万円${VS}維持費 ${nf(g.upk)} 万円</div>
      <button class="btn small primary" type="button" data-mg="green:${g.id}" ${lock || !ok || S.money < g.cost ? 'disabled' : ''}>${lock ? '要研究：通年観光計画' : !ok ? '条件：' + g.needTxt : S.money < g.cost ? '資金不足' : '開業する'}</button></div>`; }
    const pr = p.rev - p.cost;
    return `<div class="card mg gbiz ${open ? '' : 'shut'}"><div class="mg-h"><b>${g.name}</b><span class="st ${open ? 'on' : 'off'}">${open ? '営業中' : '休業中'}</span></div>
      <div class="gr-k"><div><span class="muted small">昨日</span><b class="num">${nf(Math.round(t * 10) / 10)}万</b></div><div><span class="muted small">累計利益</span><b class="num ${pr < 0 ? 'neg' : ''}">${pr >= 0 ? '+' : ''}${nf(Math.round(pr))}万</b></div><div><span class="muted small">客数</span><b class="num">${nf(Math.round(p.v))} 人</b></div></div>
      <div class="prm"><div class="prm-h"><label for="gp-${g.id}">料金水準</label><output class="num" id="go-${g.id}">${px}%</output></div><input type="range" id="gp-${g.id}" data-gpx="${g.id}" min="70" max="150" step="5" value="${px}"><p class="hint">${px > 110 ? '高め：客数は減るが、客単価は上がる' : px < 90 ? '安め：客数が増えるが、客単価は下がる' : '標準的な料金'}</p></div>
      <div class="lift-c"><button class="btn small" type="button" data-gopen="${g.id}" ${ses ? '' : 'disabled'}>${open ? '休業する' : '営業を再開'}</button></div></div>`;
  }).join('');
}

/* --- 運営タブ --- */
const MODNAME = { demand: '集客', liftcap: '輸送力', ticket: '入場料収入', temp: '気温', power: '電気代', rental: 'レンタル', school: 'スクール', sat: '満足度', night: 'ナイター需要', lodge: '宿泊' };
function buildOps() {
  $('camps').innerHTML = CAMPS.map(c => `<div class="card camp"><div class="nm">${c.name}</div><div class="ds">${c.desc}</div><button class="btn" type="button" data-camp="${c.id}" id="camp-${c.id}"></button></div>`).join('');
}
function guideCard() {
  const el = $('guide'); if (!el) return;
  if (S.season > 1 || S.phase !== 'pre') { el.hidden = true; return; }
  const dflt = lvOf(S, 'course') > FAC.course.start || lvOf(S, 'snowgun') > FAC.snowgun.start || S.lifts.length > 1 || ORDER.some(id => lvOf(S, id) > FAC[id].start);
  const steps = [['料金とリフトの輸送力を確認する（営業タブ・索道タブ）', S.cfg.price !== CFG_DEF.price[2] || S.lifts.length > 1], ['資金の範囲で施設を 1つ増強する', dflt], ['レンタルの在庫を揃える', tab === 'rent' || RENT_ITEMS.some(it => S.rental.stock[it.id] !== defaultRental().stock[it.id])], ['「経営」タブで研究・スポンサーを見る', S.rp !== 3 || S.spons.length > 0 || Object.keys(S.tech).length > 0], ['12/1の開幕ボタンを押す', false]];
  el.hidden = false;
  el.innerHTML = `<b>はじめてガイド</b>` + steps.map(x => `<div class="gd ${x[1] ? 'ok' : ''}"><i></i>${x[0]}</div>`).join('') + `<p class="hint">天気予報を見て、雪が足りなければ造雪機、混みそうなら索道を足すのが基本です。</p>`;
}

/* --- 今日のひと手（運営の先頭） --- */
function tutDone() { try { return localStorage.getItem('gelande-tutdone') === '1'; } catch (e) { return false; } }
function todoItems() {
  const out = [], sm = S.phase === 'green' || S.phase === 'gend', ses = S.phase === 'season' || S.phase === 'pre';
  const f0 = S.forecast[0], f1 = S.forecast[1];
  if (S.season === 1 && S.phase === 'season' && S.day < 3 && !tutDone()) {
    const tx = ['開幕しました。1 日ずつ自動で進みます。止めたいときは「一時停止」を押してください。', '行列が長いときは「索道」でリフトの運転を増やし、空いているときは入場料の見直しを。', '赤字が続くなら営業時間や広告費を調整。お客様の声は「記録」タブで読めます。'][S.day];
    if (tx) out.push({ t: 'ガイド：' + tx, b: S.day === 1 ? '索道へ' : S.day === 2 ? '記録へ' : '', a: S.day === 1 ? 'tab:lift' : S.day === 2 ? 'tab:log' : '' });
  }
  if (S.season === 1 && S.phase === 'season' && S.day >= 3) { try { localStorage.setItem('gelande-tutdone', '1'); } catch (e) { } }
  if (S.morale != null && S.morale < 40 && ses) out.push({ t: '現場に疲れが見えます。手当や休憩の確保を考えましょう（記録タブで士気を確認できます）。', b: '記録へ', a: 'tab:log' });
  if (!sm && f0) {
    const hasGun = S.lv.snowgun > 0, d0 = dateOf(S, S.day), tag = dayInfo(d0).tag;
    if (hasGun && f0.t <= -2 && S.cfg.gun === 0) out.push({ t: `明日は${tf(f0.t)} ℃の冷え込み。造雪機を動かせば雪を積み増せます。`, b: '動かす', a: 'gun:1' });
    else if (hasGun && f0.t >= 3 && S.cfg.gun > 0) out.push({ t: `明日は${tf(f0.t)} ℃で造雪には暖かすぎます。止めて電気代を抑えましょう。`, b: '止める', a: 'gun:0' });
    if (S.lv.rental > 0 && /土曜|日曜|祝日|年末年始/.test(tag)) out.push({ t: `明日は${tag}。レンタルの在庫が足りるか確認しておきましょう。`, b: 'レンタルへ', a: 'tab:rent' });
    if (f0.w === 'blizzard' || f0.w === 'rain') out.push({ t: `明日は${WX[f0.w].n}の予報。客足が鈍りそうです。`, b: '', a: '' });
  }
  if (S.phase === 'pre') { const sb = scnBrief(S); if (sb) out.push({ t: sb, b: '', a: '' }); out.push({ t: `今季の見通し：${climateText(S)}。${S.mkt && S.mkt.t ? ' ' + mktText(S) : ''}${(S.trends || []).length ? ' 続いている流れ：' + trendText(S) + '。' : ''}`, b: (S.trends || []).length ? '市況を見る' : '', a: (S.trends || []).length ? 'tab:mgmt' : '' }); }
  if (ses && Math.abs(S.buzz || 0) >= 0.35) out.push({ t: S.buzz < 0 ? `SNSで悪い噂が広がっています（客足 −${Math.round(-S.buzz * 15)}%）。行列や故障を減らすと数日で収まります。` : `SNSで良い噂が広がっています（客足 +${Math.round(S.buzz * 15)}%）。混雑に備えましょう。`, b: '', a: '' });
  const sick = S.lifts.filter(l => l.down > 0 && !l.cons);
  if (sick.length) out.push({ t: `${sick.map(l => liftName(S, l) + (l.lastF ? `（${FAULTS.find(f => f.k === l.lastF).n}）` : '')).join('・')}が故障中です。復旧まで輸送力が下がります。`, b: '索道へ', a: 'tab:lift' });
  { const nx = S.lifts.filter(l => !l.cons && (((l.age | 0) === 19 && !l.o20) || ((l.age | 0) === 29 && !l.o30)))[0]; if (nx) out.push({ t: `${liftName(S, nx)}は来季で設置${(nx.age | 0) + 1} 年。法定の大規模改修で約${nf(Math.round(liftCost(nx.type, nx.mk) * 0.15))} 万円かかります（更新なら補助金の対象になることも）。積立金の設定がおすすめです。`, b: '索道へ', a: 'tab:lift' }); }
  const old = S.lifts.filter(l => !l.cons && (l.age | 0) >= 25).sort((a, b) => b.age - a.age)[0];
  if (old) { const c = renewCost(S, old); out.push({ t: `${liftName(S, old)}は設置から${old.age} 年。故障しやすくなっています（更新 ${nf(c)} 万円）。`, b: '更新する', a: 'renew:' + old.id, dis: S.money + (S.reserve || 0) < c }); }
  if (S.money < 0 || (S.money < 300 && S.debt + 1000 <= loanLimit(S) && !sm)) out.push({ t: S.money < 0 ? '資金がマイナスです。借入で当座をしのげます。' : '手元資金が少なくなっています。', b: '1,000 万円借りる', a: 'loan' });
  return out.slice(0, 3);
}
function renderTodo() {
  const el = $('todo'); if (!el) return;
  const it = todoItems();
  el.innerHTML = it.length ? it.map(x => `<div class="td"><span>${esc(x.t)}</span>${x.b ? `<button class="btn small" type="button" data-todo="${x.a}" ${x.dis ? 'disabled' : ''}>${x.b}</button>` : ''}</div>`).join('') : '<p class="muted" style="margin:0">いま急いで打つ手はありません。予報を見て、開幕・再生を進めましょう。</p>';
}
$('todo').addEventListener('click', e => {
  const bt = e.target.closest('button[data-todo]'); if (!bt || !S) return; const [k, v] = bt.dataset.todo.split(':');
  if (k === 'tab') { tab = v; syncTabs(); renderTab(); return; }
  if (k === 'gun') { setCfg(S, 'gun', +v); toast(+v ? '造雪機を動かします' : '造雪機を止めます'); }
  else if (k === 'renew') { toast(renewLift(S, +v).msg || '資金が足りません'); }
  else if (k === 'loan') { toast(loan(S, 1000).msg); }
  renderAll(); save();
});
function renderCourseStrip() {
  const el = $('courseStrip'); if (!el || !S) return; const g = { g: 0, r: 0, k: 0 }; for (let i = 0; i < (COURSE_N[lvOf(S, 'course')] || lvOf(S, 'course')); i++) g[courseOf(S, i).g]++; const n = g.g + g.r + g.k;
  el.innerHTML = n ? `<span class="cs-l">コース</span><span class="cs g"><i></i>初級 ${g.g}</span><span class="cs r"><i></i>中級 ${g.r}</span><span class="cs k"><i></i>上級 ${g.k}</span>` : '';
}

function rangeHTML() {
  const r = peekRange(S, 60); if (!r) return ''; const f = v => (v >= 0 ? '+' : '−') + nf(Math.abs(Math.round(v)));
  return `<p class="hint" style="margin:8px 0 0">ぶれの幅（60 回試算）：損益 <b>${f(r.profit[0])}</b>〜<b>${f(r.profit[2])}</b>万円（中央 ${f(r.profit[1])}）／来場 ${nf(Math.round(r.V[0]))}〜${nf(Math.round(r.V[2]))} 人。故障や事故が起きた日は下ぶれ側です。</p>`;
}
function renderTmr() {
  const el = $('tmr'), hd = $('tmrH'); if (!el) return; const p = peekDay(S);
  hd.hidden = el.hidden = !p; if (!p) return;
  const f = S.forecast[0], msg = !p.open ? '積雪が足りず、休業になりそうです。造雪や圧雪で雪を確保しましょう。' : p.D > p.lc * 1.05 ? '需要が輸送力を上回る見込みです。値上げで需要を絞るか、索道を増強すると取りこぼしが減ります。' : p.D < p.lc * 0.5 ? '輸送力に余裕があります。広告や値下げで需要を取りにいけます。' : '需要と輸送力はおおむね釣り合っています。';
  el.innerHTML = `<dl class="kv"><div><dt>日中の需要</dt><dd>${nf(Math.round(p.D))} 人</dd></div><div><dt>輸送力</dt><dd>${nf(Math.round(p.lc))} 人</dd></div><div><dt>見込み来場</dt><dd>${nf(Math.round(p.V))} 人</dd></div><div><dt>見込み損益</dt><dd>${p.profit >= 0 ? '+' : '−'}${nf(Math.abs(Math.round(p.profit)))} 万円</dd></div></dl>${rangeHTML()}<p class="hint" style="margin:8px 0 0">${msg}（${WX[f.w].n} ${tf(f.t)} ℃の予報での目安。実際は天候のぶれで上下します）</p>`;
}

