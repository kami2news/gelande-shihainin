/* ===== v65 UI 再設計：いま決めること・運行状況・営業の見込み・朝の日報 =====
   見せ方はスキー場の運行状況ページ（リフト番号と運行中・混雑・運休、コースの難易度と雪面、山頂と山麓の気温）にならう。 */
const V65 = { waits: {}, wt: 0, base: null, exp: null, lastTab: 'ops' };
const LAPSE = 0.6;  // 気温減率（℃/100 m）。予報の気温を山麓とみなし、山頂の気温を標高差から出す
function setHTML(el, h) { if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
const t1 = t => (t < 0 ? '−' : '') + Math.abs(t).toFixed(1);   // 縦に並べる気温は小数第 1 位で揃える
function stationsHTML() {
  const L = LOCGEO[S.loc] || LOCGEO.nagano, wx = lastWx(), top = Math.round((wx.t - LAPSE * (L.top - L.base) / 100) * 10) / 10;
  return `${wxIcon(wx.w, 22)}<div class="st2" title="山頂 ${nf(L.top)} m ／ 山麓 ${nf(L.base)} m"><span>山頂<span class="alt"> <i class="num">${nf(L.top)}</i> m</span></span><b class="num">${t1(top)}</b><span>℃</span><span>山麓<span class="alt"> <i class="num">${nf(L.base)}</i> m</span></span><b class="num">${t1(wx.t)}</b><span>℃</span></div><div class="sn"><span>積雪</span><b class="num">${Math.round(S.depth)}</b><span>cm</span></div>`;
}
// 待ち時間の見積もり：その日の需要と輸送力の比（S.last.ratio）から山全体の待ちを出し（比 1.0 でおよそ 10 分、1.35 で 20 分、
// 来場者の声で「待ちが長い」と出る境目に合わせた）、時間帯の客足（visProf）を掛ける。リフトごとの差は、情景の列の長さと輸送力の比で配る
function liftWaits() {
  const out = {}; if (!S || !S.lifts) return out;
  const l0 = S.last, hv = S.phase === 'season' ? slowHour() : null, act = l0 && l0.open ? visProf(hv, S.lv.lights > 0) : 0;
  const Wm = l0 && l0.open ? (2 + 30 * Math.pow(Math.max(0, (l0.ratio || 0) - 0.6), 1.5)) * act : 0;
  const q = {}; (skiers || []).forEach(k => { if (k.st === 'q' && k.li != null) q[k.li] = (q[k.li] || 0) + 1; });
  const hr = S.lifts.map(l => LIFT_TYPES[l.type].hourly * lmk(l).cap * SPD[l.spd].cap), on = S.lifts.map(l => l.on && !l.cons && !(l.down > 0));
  let qs = 0, hs = 0; S.lifts.forEach((l, i) => { if (on[i]) { qs += q[i] || 0; hs += hr[i]; } });
  S.lifts.forEach((l, i) => { const sh = qs > 0 && hs > 0 && hr[i] > 0 ? ((q[i] || 0) / hr[i]) / (qs / hs) : 1, w = on[i] ? Wm * clamp(sh, 0.3, 2.5) : 0, pv = V65.waits[l.id];
    V65.waits[l.id] = pv == null ? w : pv * 0.7 + w * 0.3; out[l.id] = Math.min(90, Math.round(V65.waits[l.id])); });
  return out;
}
// 夏は観光用（ゴンドラ・ロープウェイ）だけが、夏山ゴンドラ観光か山頂テラスを営業しているときに動く
function liftStatOf(l) { return l.cons ? 'c' : liftState(l, (V65.W || {})[l.id] || 0)[0]; }
function summerLift(l) { return ['gondola', 'funitel', 'gondola10', 'ropeway'].includes(l.type) && ['view', 'terrace'].some(id => S.green && S.green[id] && S.gopen[id] !== false); }
function liftState(l, w) {
  if (l.cons) return ['stop', '工事中'];
  if (l.down > 0) return ['bad', '故障'];
  if (!l.on) return ['stop', '運休'];
  if (S.phase === 'green') return summerLift(l) ? ['run', '夏山運行'] : ['stop', '点検・運休'];
  if (S.phase !== 'season') return ['stop', S.phase === 'pre' ? '準備中' : '運休'];
  if (S.last && !S.last.open) return ['stop', '運休'];
  return w >= 15 ? ['busy', '混雑'] : ['run', '運行中'];
}
const GRADE_N = { g: '初級', r: '中級', k: '上級' };
const LSTC = { run: '#2fa36b', busy: '#e08a1a', bad: '#d0383a', stop: '#7b8a94', c: '#e8b81a' };
function clockText() { const hv = S && (S.phase === 'season' || S.phase === 'green') ? slowHour() : null; return hv == null ? '' : String(Math.floor(hv)).padStart(2, '0') + ':' + String(Math.floor((hv % 1) * 6) * 10).padStart(2, '0'); }
// v68 夏の現場：夏の事業（営業・休業・前日の来場）、夏も動く索道、コースの段階（夏は整地の好機）
function summerBoard(n) {
  const gr = (S.last && S.last.rev && S.last.rev.gr) || {}, f0 = (S.forecast || [])[0] || {}, m = S.phase === 'green' ? greenDate(S, S.day).getMonth() : 9;
  const own = GREENS.filter(g => S.green && S.green[g.id]);
  let h = `<div class="bcol"><span></span><span>夏の事業</span><span>状況</span><span>前日</span></div>`;
  h += own.length ? own.map(g => { const shut = S.gopen[g.id] === false, idle = g.event && m !== 7, st = shut ? ['stop', '休業'] : f0.ty ? ['bad', '台風で中止'] : idle ? ['stop', '8月の週末'] : ['run', '営業中'], v = Math.round((gr[g.id] || 0) / g.unit);
    return `<div class="brow"><span class="lno gr" aria-hidden="true">${pic(PIC[g.id] ? g.id : 'mtn', 15, 2)}</span><span class="bn">${esc(g.name)}</span><span class="bst ${st[0]}"><i aria-hidden="true"></i>${st[1]}</span><span class="bw">${v ? `<b class="num">${nf(v)}</b> 人` : '—'}</span></div>`; }).join('')
    : `<div class="brow none"><span></span><span class="bn">まだありません<small>経営 › 夏の事業で始められます</small></span><span></span><span></span></div>`;
  h += `<div class="bcol"><span></span><span>リフト</span><span>状況</span><span>築</span></div>`;
  h += S.lifts.map(l => { const [k, t] = l.cons ? ['stop', '工事中'] : liftState(l, 0); return `<div class="brow"><span class="lno num">${l.id}</span><span class="bn">${esc(LIFT_TYPES[l.type].name)}</span><span class="bst ${k}"><i aria-hidden="true"></i>${t}</span><span class="bw"><b class="num">${l.age | 0}</b> 年</span></div>`; }).join('');
  if (n) { h += `<div class="bcol"><span></span><span>コース</span><span>段階</span><span>雪で開く</span></div>`;
    for (let i = 0; i < n; i++) { const c = courseOf(S, i), d = cdevOf(S, i), wk = workOf(S, 'cdev', 'c' + i), stg = wk ? ['stop', '工事中'] : d.st < 1 ? ['busy', '整地できる'] : d.pipe ? ['run', '配管済み'] : ['run', '整地済み'];
      h += `<div class="brow"><span class="cg ${c.g}" aria-label="${GRADE_N[c.g]}"></span><span class="bn">コース ${i + 1}<small>${GRADE_N[c.g]}${d.f ? '・' + CFEAT[d.f].n : ''}</small></span><span class="bst ${stg[0]}"><i aria-hidden="true"></i>${stg[1]}</span><span class="bw"><b class="num">${courseNeed(S, i)}</b> cm</span></div>`; } }
  return h;
}
function renderBoard() {
  const el = $('board'); if (!el || !S) return;
  const W = V65.W = liftWaits(), n = COURSE_N[lvOf(S, 'course')] || lvOf(S, 'course'), l0 = S.last;
  if (S.phase === 'green' || S.phase === 'gend') { setHTML(el, summerBoard(n)); const ct = clockText(); $('brdUpd').textContent = ct ? ct + ' 更新' : ''; return; }
  let h = `<div class="bcol"><span></span><span>リフト</span><span>状況</span><span>待ち</span></div>`;
  h += S.lifts.map(l => { const w = W[l.id] || 0, [k, t] = liftState(l, w), sp = l.spd !== 1 && !l.cons ? `<small>${SPD[l.spd].n}運転</small>` : '';
    return `<div class="brow"><span class="lno num" aria-label="${l.id} 番">${l.id}</span><span class="bn">${esc(LIFT_TYPES[l.type].name)}${sp}</span><span class="bst ${k}"><i aria-hidden="true"></i>${t}</span><span class="bw">${k === 'run' || k === 'busy' ? `<b class="num">${w}</b> 分` : '—'}</span></div>`; }).join('');
  if (n) {
    h += `<div class="bcol"><span></span><span>コース</span><span>雪面</span><span>状況</span></div>`;
    for (let i = 0; i < n; i++) { const c = courseOf(S, i), d = cdevOf(S, i), op = courseOpen(S, i), sf = !op ? `${courseNeed(S, i)} cm で開く` : d.st < 1 ? '切り開き' : d.f ? CFEAT[d.f].n : S.lv.groomer > 0 ? '圧雪' : '非圧雪';
      h += `<div class="brow"><span class="cg ${c.g}" aria-label="${GRADE_N[c.g]}"></span><span class="bn">${esc(crsNm(S, i))}<small>${GRADE_N[c.g]}</small></span><span class="bsf">${sf}</span><span class="bst ${op && S.phase === 'season' ? 'run' : 'stop'}"><i aria-hidden="true"></i>${op ? '滑走可' : '閉鎖'}</span></div>`; }
  }
  setHTML(el, h);
  const ct = clockText(); $('brdUpd').textContent = ct ? ct + ' 更新' : '';
}
function decideItems() {
  const out = [];
  { const ob = openBill(S), left = Math.round(S.money - ob), bk = dfOf(S).bk; if (S.phase === 'pre' && ob >= 100 && left < 700) out.push({ tag: '急ぎ', tc: 'sig', title: `開幕の日に ${nf(ob)} 万円の支払いがあります`, body: `いまの資金だと残りは ${left < 0 ? '−' + nf(-left) : nf(left)} 万円。赤字が ${nf(-bk)} 万円を超えると経営破綻です（索道の検査・大規模改修・保険の分）。`, b: '1,000 万円借りる', a: 'loan:1', dis: S.debt + 1000 > loanLimit(S), pri: true }); else if (S.phase === 'pre' && ob >= 300) out.push({ tag: '設備', tc: 'acc', title: `開幕の日に ${nf(ob)} 万円の支払いがあります`, body: `索道の検査・大規模改修・保険の分です。設備を増やすときは、この分を残しておきましょう。` }); }
  { const cb = S.phase === 'season' && S.day >= 85 ? closeBill(S) : null, left = cb ? Math.round(S.money - cb.sum) : 0, bk = dfOf(S).bk; if (cb && left < 300) out.push({ tag: '急ぎ', tc: 'sig', title: `季の終わりに約 ${nf(cb.sum)} 万円の支払いがあります`, body: `いまの資金だと残りは ${left < 0 ? '−' + nf(-left) : nf(left)} 万円。赤字が ${nf(-bk)} 万円を超えると経営破綻です（税 ${nf(cb.t)}・利息 ${nf(cb.i)}・オフの維持費 ${nf(cb.o)}${cb.r ? '・積立 ' + nf(cb.r) : ''}）。設備への投資は、税の計算では引けません。`, b: '1,000 万円借りる', a: 'loan:1', dis: S.debt + 1000 > loanLimit(S), pri: true }); }
  if (decoOffer(S)) out.push({ tag: '営業', tc: 'acc', title: 'クリスマスと年末年始の催し', body: `ベースにイルミネーションとツリーを飾り、大みそかは年越しナイターとカウントダウン花火、元日は初滑りの振る舞い。12/15〜25 は客足 +3〜8 %・満足度 +2、大みそかのナイター客 1.8 倍（12/19 まで用意できます）。`, b: `用意する（${DECO_COST} 万円）`, a: 'deco:1', dis: S.money < DECO_COST });
  raceDecide(out);
  { const k = skyKeyNight() && S.phase === 'season' && raceIn(S) !== 0 ? skyOf(S, 0) : null; if (k) out.push({ tag: '今夜', tc: 'acc', title: `${SKYT[k.t].n}。今夜の段取りを決める`, body: `あすは${WX[k.w].n}の予報です。天気図からいつ降るかを読んで、圧雪の時刻を決めましょう。いまは「${S.np.g === 'crew' ? '担当に任せる' : SHIFT[S.np.g].n}」です。`, b: '天気図を読む', a: 'tab:sky', pri: true }); }
  // v96 故障の兆し
  S.lifts.filter(l => l.sign && !l.cons).forEach(l => { const x = signFix(S, l); if (!x) return;
    out.push({ tag: '設備', tc: 'warn', title: `${liftName(S, l)}：${x.F.sg}`, body: `このままだと数日のうちに「${x.F.n}」で止まるおそれ。止まると修理の日数と費用が 3 割ほど増えます（4 回に 1 回は何も起きません）。前もって替えれば${x.days ? ` ${x.days} 日運休` : '夜間の作業で運休なし'}です。`, b: `部品を替える（${nf(x.c)} 万円）`, a: 'sign:' + l.id, dis: S.money < x.c, pri: true }); });
  if (S.phase === 'pre' && S.lifts.length && S.inspDeep !== S.season) out.push({ tag: '設備', tc: 'acc', title: '索道の定期検査をどこまでやるか', body: `毎年の定期検査に、握索機の分解点検と索の探傷を足せます。今季の故障が 2 割減り、故障の兆しにも気づきやすくなります（開幕時に約${nf(inspDeepCost(S))} 万円）。`, b: '入念にする', a: 'insp:1' });
  if (S.phase === 'season' && S.last && S.last.open) {
    const W = V65.W || liftWaits(), worst = S.lifts.filter(l => !l.cons && l.on && !(l.down > 0)).map(l => [l, W[l.id] || 0]).sort((a, b) => b[1] - a[1])[0];
    if (worst && worst[1] >= 15) { const l = worst[0], fast = l.spd < 2;
      out.push({ tag: '急ぎ', tc: 'sig', title: `${liftName(S, l)}の待ちが ${worst[1]} 分`, body: fast ? '15 分を超えると満足度が下がります。運転を速めると輸送力が 2 割増えます（電気代と故障の起きやすさも増えます）。' : 'すでに高速運転です。値上げで需要を絞るか、索道の増設を考えましょう。', b: fast ? '運転を速める' : '索道へ', a: fast ? 'fast:' + l.id : 'tab:lift', pri: true }); }
  }
  if (S.phase !== 'season') { const cs = cdevStats(S); if (cs.rough > 0) out.push({ tag: 'コース', tc: 'warn', title: `整地していないコースが ${cs.rough} 本`, body: `切り開いただけのコースは根株や藪が埋まる積雪 ${CST[0].need} cm まで開けられず、滑り心地も悪くなります。雪のないいまなら整地できます（${CST[1].need} cm で開けられる）。`, b: 'コースを見る', a: 'tab:crs', pri: 1 }); }
  if (S.phase === 'green') {
    if (!GREENS.some(g => S.green && S.green[g.id])) out.push({ tag: '夏', tc: 'acc', title: '夏の事業がまだありません', body: '夏は雪がないぶん、テラス・キャンプ場・マウンテンバイク・ゴンドラ観光で稼げます。冬の固定費を夏の売上で薄められます。', b: '夏の事業を見る', a: 'tab:gr', pri: 1 });
    const ty = (S.forecast || []).slice(0, 3).findIndex(f => f.ty); if (ty === 0) out.push({ tag: 'あすの予報', tc: 'warn', title: 'あすは台風で営業できません', body: '台風の日は夏の事業がすべて止まります。休業中も維持費の一部はかかります。' }); else if (S.typ && tyLead(S) >= 1) out.push({ tag: '台風', tc: 'warn', title: `${tyLead(S) + 1} 日後に台風が近づきます`, body: '直撃すると、台風の日は夏の事業がすべて止まります。休業中も維持費の一部はかかります。進路は、天気図の高気圧の縁から読めます。', b: '天気図を読む', a: 'tab:sky', pri: true });
    const old = S.lifts.filter(l => (l.age | 0) >= 20 && !l.cons).sort((a, b) => b.age - a.age)[0]; if (old) out.push({ tag: '設備', tc: 'warn', title: `${liftName(S, old)}は築 ${old.age | 0} 年`, body: '夏のあいだの更新工事なら冬の営業に影響しません。古いほど故障しやすく、部品も手配しにくくなります。', b: '索道を見る', a: 'tab:lift' });
  }
  todoItems().forEach(x => {
    const k = (x.a || '').split(':')[0]; let tag = 'お知らせ', tc = 'mut';
    if (k === 'loan') { tag = '資金'; tc = 'sig'; } else if (k === 'renew') { tag = '設備'; tc = 'warn'; } else if (/故障/.test(x.t)) { tag = '設備'; tc = 'bad'; }
    else if (/^ガイド/.test(x.t)) { tag = 'ガイド'; tc = 'acc'; } else if (k === 'gun' || /明日/.test(x.t)) tag = 'あすの予報';
    else if (/SNS/.test(x.t)) { tag = '評判'; tc = /悪い/.test(x.t) ? 'warn' : 'good'; } else if (/見通し/.test(x.t)) tag = '今季'; else if (/疲れ/.test(x.t)) { tag = '現場'; tc = 'warn'; }
    const t = x.t.replace(/^ガイド：/, ''), m = t.match(/^(.+?。)(.+)$/);
    out.push({ tag, tc, title: m ? m[1].replace(/。$/, '') : t.replace(/。$/, ''), body: m ? m[2] : '', b: x.b, a: x.a, dis: x.dis });
  });
  return out;
}
function renderDecide() {
  const el = $('decide'); if (!el || !S) return;
  const it = decideItems(); $('decN').textContent = it.length ? String(it.length) : '';
  $('decSub').textContent = S.phase === 'pre' ? '開幕前' : playing ? '時間は進んだまま' : '一時停止中';
  setHTML(el, it.length ? it.map(x => `<article class="dc"><div class="dtg ${x.tc}">${esc(x.tag)}</div><div class="dtt">${esc(x.title)}</div>${x.body ? `<p>${esc(x.body)}</p>` : ''}${x.b ? `<div class="da"><button class="btn small${x.pri ? ' primary' : ''}" type="button" data-dec="${x.a}" ${x.dis ? 'disabled' : ''}>${esc(x.b)}</button></div>` : ''}</article>`).join('')
    : `<p class="dc-none">いま急いで決めることはありません。予報を見ながら進めましょう。</p>`);
}
function decClick(e) {
  const bt = e.target.closest('button[data-dec]'); if (!bt || bt.disabled || !S) return; const [k, v] = bt.dataset.dec.split(':');
  if (k === 'tab') { tab = v; syncTabs(); renderTab(); if (bxOn()) bxWin(true); if (ciOn()) { ciOpen('menu'); ciHead(); } return; }
  if (k === 'fast') { setLift(S, +v, { spd: 2 }); V65.waits = {}; toast('運転を速めました（山 › 索道で戻せます）'); }
  else if (k === 'sign') toast(fixSign(S, +v).msg);
  else if (k === 'insp') toast(setInspDeep(S).msg);
  else if (k === 'deco') toast(setDeco(S).msg);
  else if (k === 'gun') { setCfg(S, 'gun', +v); toast(+v ? '造雪機を動かします' : '造雪機を止めます'); }
  else if (k === 'renew') toast(renewLift(S, +v).msg || '資金が足りません');
  else if (k === 'loan') toast(loan(S, 1000).msg);
  renderAll(); save(); bxNews();
}
$('decide').addEventListener('click', decClick);
// 営業：料金を動かすと、あすの見込みが「この画面を開いたとき」からどれだけ変わるかを出す
function renderBizPeek() {
  const el = $('bizPeek'); if (!el || !S) return; const p = peekDay(S); el.hidden = !p; if (!p) return;
  if (!V65.base || V65.base.day !== S.day) V65.base = { day: S.day, V: p.V, rev: p.revenue, profit: p.profit, sat: p.sat };
  const b = V65.base, f = S.forecast[0];
  const cell = (lb, val, unit, d) => { const r = Math.round(d), c = r > 0 ? 'up' : r < 0 ? 'dn' : ''; return `<div class="pkc"><span class="pkl">${lb}</span><span class="pkv"><b class="num">${val}</b>${unit ? ' ' + unit : ''}</span><span class="pkd num ${c}">${r > 0 ? '+' : r < 0 ? '−' : '±'}${nf(Math.abs(r))}</span></div>`; };
  const pf = Math.round(p.profit);
  el.innerHTML = `<div class="pkh">あすの見込み<span>この画面を開いたときとの差</span></div><div class="pkg">${cell('来場', nf(Math.round(p.V)), '人', p.V - b.V)}${cell('売上', nf(Math.round(p.revenue)), '万円', p.revenue - b.rev)}${cell('損益', (pf >= 0 ? '+' : '−') + nf(Math.abs(pf)), '万円', p.profit - b.profit)}${cell('満足度', Math.round(p.sat), '', p.sat - b.sat)}</div><p class="hint">${WX[f.w].n} ${tf(f.t)} ℃ の予報での目安。実際は天候のぶれで上下します</p>`;
}
// v95 取りこぼした客（目安）
const LOSTN = { lift: '行列で入れず帰った', park: '駐車場が満車で帰った', price: '料金で見送った', snow: '雪の少なさで見送った', wx: '天気で見送った' };
const LOSTH = { lift: 'リフトの運転を速めるか、索道を増やす', park: '駐車場・送迎を増強する', price: '1 日券を見直す（5,500 円の日と比べた差）', snow: '造雪配管のあるコースを斜面の 3 割以上に', wx: '天気は選べません。屋内の楽しみで満足度を支える' };
function lostTop(o, min) { return o ? Object.keys(LOSTN).filter(k => (o[k] || 0) >= min).sort((a, b) => o[b] - o[a]).slice(0, 3) : []; }
function lostHTML(l) { const ks = lostTop(l && l.lost, Math.max(30, (l && l.V || 0) * 0.03)); if (!ks.length) return ''; return `<div class="np-lost"><div class="np-sh dn">取りこぼした客（目安）</div>${ks.map(k => `<p><b>${LOSTN[k]}</b> 約 <b class="num">${nf(l.lost[k])}</b> 人<span class="muted">　→ ${LOSTH[k]}</span></p>`).join('')}</div>`; }
// 朝の日報
function nippoOn() { try { return localStorage.getItem('gelande-nippo') !== '0'; } catch (e) { return true; } }
function nippoHTML(dlg) {
  const l = S.last; if (!l || l.green) return '';
  const st = S.stats, g = goalsFor(S.season, S), ex = V65.exp && V65.exp.day === l.day ? V65.exp.V : null;
  const kind = !l.open ? '休業の日' : l.snowfall >= 20 ? '新雪の日' : l.w === 'blizzard' ? '吹雪の日' : l.w === 'rain' ? '雨の日' : `${WX[l.w].n}の${l.tag === '平日' ? '平日' : esc(l.tag)}`;
  const res = !l.open ? '積雪が足りず、営業できませんでした' : ex == null ? `来場は ${nf(l.V)} 人でした` : l.V > ex * 1.05 ? '客足は見込みを上回りました' : l.V < ex * 0.95 ? '客足は見込みを下回りました' : '客足はほぼ見込みどおりでした';
  const pf = Math.round(l.profit), sp = st.revenue - st.cost, tot = Object.values(l.rev || {}).reduce((a, v) => a + (v > 0 ? v : 0), 0), tk = tot > 0 ? Math.round((l.rev.ticket || 0) / tot * 100) : 0;
  const big = (lb, v, u, sub, c) => `<div class="nb"><span class="nbl">${lb}${lb === '来場' ? funRec('v') : lb === '利益' ? funRec('p') || funRec('s') : ''}</span><span class="nbv"><b class="num">${v}</b>${u ? ' ' + u : ''}</span><span class="nbs ${c || ''}">${sub}</span></div>`;
  const dayLog = (S.log || []).filter(x => x.d === l.day && x.season === S.season), good = dayLog.filter(x => x.kind === 'good').slice(0, 2), bad = dayLog.filter(x => x.kind === 'bad' || x.kind === 'warn').slice(0, 2);
  const mix = tot > 0 ? `<div class="mix" role="img" aria-label="売上の内訳">${Object.keys(REVC).filter(k => l.rev[k] > 0).map(k => `<i style="flex:${l.rev[k]};background:${REVC[k][0]}" title="${REVC[k][1]}"></i>`).join('')}</div><div class="mixl">${Object.keys(REVC).filter(k => l.rev[k] > 0).sort((a, b) => l.rev[b] - l.rev[a]).slice(0, 5).map(k => `<span><i style="background:${REVC[k][0]}"></i>${REVC[k][1]} ${Math.round(l.rev[k] / tot * 100)} %</span>`).join('')}</div>` : '';
  const f = S.forecast[0], p = S.phase === 'season' ? peekDay(S) : null;
  const tmsg = !p ? '' : !p.open ? '積雪が足りず、休業になりそうです。' : p.D > p.lc * 1.05 ? '輸送力を上回る客足の見込みです。リフトの運転を速めるか、値上げで需要を絞りましょう。' : p.D < p.lc * 0.5 ? '輸送力に余裕があります。広告や値下げで客足を取りにいけます。' : '客足と輸送力はおおむね釣り合いそうです。';
  return `<div class="np-top"><span class="np-k">日報</span><span class="np-d">${esc(l.label)}の営業　${esc(S.name)}</span>${dlg ? dkAp() : ''}</div>
    ${funHanko(dlg)}<h2 class="np-h">${kind}。${res}</h2>
    <div class="np-big">${big('来場', nf(l.V), '人', ex != null && l.open ? '見込みより ' + (l.V >= ex ? '+' : '−') + nf(Math.abs(Math.round(l.V - ex))) : esc(l.tag), ex != null && l.V >= ex ? 'up' : '')}${big('売上', nf(Math.round(l.revenue)), '万円', tot > 0 ? 'リフト券 ' + tk + ' %' : '—')}${big('利益', (pf >= 0 ? '+' : '−') + nf(Math.abs(pf)), '万円', '今季 ' + (sp >= 0 ? '' : '−') + nf(Math.abs(Math.round(sp))) + ' 万円', sp >= 0 ? 'up' : 'dn')}${big('評判', Math.round(S.rep), '', S.rep >= g.rep ? '目標に届いています' : '目標 ' + g.rep, S.rep >= g.rep ? 'up' : '')}</div>
    ${nippoV2()}
    <div class="np-mid"><div>${mix ? '<div class="np-sh">売上の内訳</div>' + mix : ''}</div><div class="np-gb">${good.length ? `<div><div class="np-sh up">よかったこと</div>${good.map(x => `<p>${esc(x.txt)}</p>`).join('')}</div>` : ''}${bad.length ? `<div><div class="np-sh dn">困ったこと</div>${bad.map(x => `<p>${esc(x.txt)}</p>`).join('')}</div>` : ''}${!good.length && !bad.length ? '<p class="muted">大きな出来事はありませんでした。</p>' : ''}</div></div>
    ${lostHTML(l)}
    ${f && p ? `<div class="np-today"><span class="np-sh">${dlg ? 'きょう' : 'あす'}</span><div>${wxIcon(f.w, 22)}<b>${WX[f.w].n} ${tf(f.t)} ℃</b>　来場の見込み <b class="num">${nf(Math.round(p.V))}</b> 人<p>${tmsg}</p></div></div>` : ''}
    ${dlg ? `<div class="np-act"><button class="btn small" type="button" data-act="nippo-tog" aria-pressed="${nippoOn()}">毎朝この日報を出す：${nippoOn() ? '入' : '切'}</button><span class="sp"></span><button class="btn" type="button" data-act="nippo-log">記録で詳しく見る</button><button class="btn sig" type="button" data-act="nippo-go">きょうの営業を始める</button></div>` : ''}`;
}
function showNippo() { const h = nippoHTML(true); if (!h) return; sheet.innerHTML = `<div class="nippo paper">${h}</div>`; sheet.classList.add('wide'); openModal(); funNippoGo(); const g = sheet.querySelector('[data-act="nippo-go"]'); if (g) g.focus({ preventScroll: true }); }
function renderNippoBox() { const el = $('nippoBox'); if (!el || !S) return; const h = S.last && !S.last.green ? nippoHTML(false) : ''; el.innerHTML = h ? `<div class="nippo card">${h}</div>` : '<p class="muted">開幕すると、毎朝ここに前日の日報が届きます。</p>'; }

