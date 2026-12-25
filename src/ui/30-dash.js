/* ===== 指標ダッシュボード（推移つき） ===== */
const REVC = { ticket: ['#1f6fb5', 'リフト券'], night: ['#5b4fa8', 'ナイター'], park: ['#7f98a3', '駐車'], food: ['#e8591a', '食事'], rental: ['#1f7a5a', 'レンタル'], school: ['#b8860b', 'スクール'], lodge: ['#8a5a44', '宿泊'], shop: ['#6f7f88', '物販'], onsen: ['#c0568a', '温泉'], spons: ['#33475b', '協賛'], gr: ['#4d8f3a', '夏の売上'] };
function spark(vals, color, zero) {
  const n = vals.length; if (n < 2) return '<svg class="spk" viewBox="0 0 100 28" aria-hidden="true"></svg>';
  let lo = Math.min(...vals, zero ? 0 : Infinity), hi = Math.max(...vals, zero ? 0 : -Infinity); if (hi === lo) { hi += 1; lo -= 1; }
  const X = i => (i / (n - 1) * 98 + 1).toFixed(1), Y = v => (25 - (v - lo) / (hi - lo) * 22).toFixed(1);
  const pts = vals.map((v, i) => X(i) + ',' + Y(v)).join(' ');
  const z = zero && lo < 0 ? `<line x1="0" x2="100" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)" stroke-dasharray="2 2"/>` : '';
  return `<svg class="spk" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">${z}<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><circle cx="${X(n - 1)}" cy="${Y(vals[n - 1])}" r="2" fill="${color}"/></svg>`;
}
const kM = m => { const a = Math.abs(m), sg = m < 0 ? '−' : ''; return a >= 10000 ? sg + (a / 10000).toFixed(2) + '<small> 億円</small>' : sg + nf(a) + '<small> 万円</small>'; };
function renderKpis() {
  const el = $('kpis'); if (!el) return; const sm = isSummer(), HI = (sm ? S.ghist : S.hist) || [], L = S.last || {}, tail = HI.slice(-21);
  const prof = L.profit != null ? L.profit : 0, cap = sm ? 0 : liftCap(S, false), V = L.V || 0, ratio = cap > 0 ? V / cap : 0;
  const pc = prof >= 0 ? 'var(--ok, #1f7a5a)' : 'var(--bad, #c8382e)';
  const card = (lb, val, sub, sp, cls) => `<div class="kpi ${cls || ''}"><div class="kl">${lb}</div><div class="kv num">${val}</div>${sp}<div class="ks">${sub}</div></div>`;
  const gauge = `<div class="gauge" role="img" aria-label="輸送力の使用率 ${Math.round(ratio * 100)}%"><i style="width:${Math.min(100, ratio * 100).toFixed(0)}%" class="${ratio >= 0.98 ? 'full' : ''}"></i><b></b></div>`;
  const nm = L.rev || {}, tot = Object.values(nm).reduce((a, v) => a + (v > 0 ? v : 0), 0);
  const mix = tot > 0 ? `<div class="mix" role="img" aria-label="前日の売上の内訳">${Object.keys(REVC).filter(k => nm[k] > 0).map(k => `<i style="flex:${nm[k]};background:${REVC[k][0]}" title="${REVC[k][1]}"></i>`).join('')}</div><div class="mixl">${Object.keys(REVC).filter(k => nm[k] > 0).sort((a, b) => nm[b] - nm[a]).slice(0, 4).map(k => `<span><i style="background:${REVC[k][0]}"></i>${REVC[k][1]} ${Math.round(nm[k] / tot * 100)}%</span>`).join('')}</div>` : '';
  el.innerHTML = card('前日の利益', kM(prof), L.revenue != null ? '売上 ' + fmtM(L.revenue) : '—', spark(tail.map(h => h.p || 0), pc, true), prof < 0 ? 'neg' : '') +
    card('来場者', nf(V) + '<small> 人</small>', sm ? '夏の営業' : (L.open === false ? '休業' : '前日'), spark(tail.map(h => h.v || 0), 'var(--ice, #1f6fb5)', false)) +
    card('資金', kM(S.money), S.debt > 0 ? '借入 ' + fmtM(S.debt) : '借入なし', '', S.money < 0 ? 'neg' : '') +
    card('輸送力の使用率', sm ? '—' : Math.round(ratio * 100) + '<small>%</small>', sm ? '' : ratio >= 0.98 ? '上限に達しています' : '100%で満員', sm ? '' : gauge) +
    (mix ? `<div class="kpi wide"><div class="kl">前日の売上の内訳</div>${mix}</div>` : '');
}
function updateOps() {
  renderTodo(); renderTmr(); renderKpis();
  const g = goalsFor(S.season, S), st = S.stats;
  const rows = [['営業利益', st.revenue - st.cost, g.profit, v => fmtM(v)], ['評判', S.rep, g.rep, v => Math.round(v)], ['延べ来場者', st.visitors, g.visitors, v => nf(v) + ' 人']];
  if (S.phase === 'green' || S.phase === 'gend') { const gs = S.gstats || { rev: 0, cost: 0, visitors: 0 }; $('goals').innerHTML = `<div style="font-size:15px"><b>グリーンシーズン</b>（7/1〜10/31）${S.day}/${GREEN_LEN} 日</div><table class="tbl" style="margin-top:6px"><tbody><tr><td>売上</td><td>${fmtM(gs.rev)}</td></tr><tr><td>費用</td><td>${fmtM(gs.cost)}</td></tr><tr class="tot"><td>収益</td><td>${fmtM(gs.rev - gs.cost)}</td></tr><tr><td>延べ来場者</td><td>${nf(Math.round(gs.visitors))} 人</td></tr></tbody></table><p class="hint">夏は「夏の料金水準」で客数と単価のバランスを調整します。台風の日は休業です。</p>`; }
  else $('goals').innerHTML = rows.map(([lb, now, tg, f]) => `<div class="goal"><b>${lb}</b><span class="v">${f(now)} / ${f(tg)}</span><div class="meter ${now >= tg ? 'ok' : ''}"><i style="width:${clamp(now / tg * 100, 0, 100).toFixed(0)}%"></i></div></div>`).join('') +
    (S.scn ? scnGoalsHTML() : '') +
    (S.mode === 'rescue' ? `<div class="goal"><b>再生の目標（第 3 シーズンまでに）</b><span class="v">借入 ${nf(S.debt)} 万円 → 0</span><div class="meter ${S.debt <= 0 ? 'ok' : ''}"><i style="width:${clamp((1 - S.debt / 7000) * 100, 0, 100).toFixed(0)}%"></i></div></div>` : '') +
    `<p class="hint" style="margin-top:8px">客単価（今季）${S.stats.visitors ? nf(Math.round(st.revenue * 10000 / S.stats.visitors)) + ' 円' : '—'}${S.history.length && S.history[S.history.length - 1].spend ? ' ／ 前季 ' + nf(S.history[S.history.length - 1].spend) + ' 円（+10%で開発ポイント+1）' : ''}${S.pass ? ' ・ シーズン券 ' + nf(S.pass.sold) + ' 枚' : ''}<br>営業利益から、借入の利息・オフシーズン費・法人税などを引いた額が最終的な利益です。<br>評価S：目標を 3つとも達成し、最終的な利益が ${fmtM(Math.round(g.profit * dfOf(S).sK))} 以上（${dfOf(S).n}）</p>`;
  $('fc').innerHTML = [0, 1, 2].map(i => {
    const f = S.forecast[i]; if (!f) return '';
    const d = (S.phase === 'green' || S.phase === 'gend') ? greenDate(S, S.day + i) : dateOf(S, S.day + i), lb = i === 0 ? (S.phase === 'pre' ? '開幕日' : '明日') : i === 1 ? (S.phase === 'pre' ? '2 日目' : '明後日') : '3 日後';
    return `<div class="card ${i ? 'far' : ''}">${wxIcon(f.w, 26)}<div><div class="dt">${lb} ${dlabel(d)}</div><div class="wt">${WX[f.w].n} ${tf(f.t)} ℃</div><div class="tg">${dayInfo(d).tag}</div></div></div>`;
  }).join('');
  guideCard();
  updateParams();
  renderGOps();
  CAMPS.forEach(c => {
    const b = $('camp-' + c.id), ready = campReady(S, c), ses = S.phase === 'season';
    b.disabled = !ses || !ready || S.money < c.cost;
    b.textContent = !ses ? '開幕後に実施' : !ready ? `あと${S.cool[c.id] - S.day} 日で再実施` : `実施する ${c.cost} 万円`;
  });
  $('mods').innerHTML = locCal(S).map(c => `<span class="chip" title="${esc(LOCS[S.loc].area)}の暦">${esc(c.label)}<b>${Object.entries(c.fx).map(([k, v]) => ' ' + MODNAME[k] + (k === 'sat' ? ' +' + v : ' ×' + v)).join('')}</b></span>`).join('') + S.mods.map(m => `<span class="chip">${esc(m.label)} ${MODNAME[m.kind]}<b>${(m.kind === 'temp' || m.kind === 'sat') ? (m.val > 0 ? ' +' : ' ') + m.val : ' ×' + m.val}</b> あと${m.days} 日</span>`).join('');
  $('debtOut').textContent = nf(S.debt) + ' 万円';
  $('loanBtn').disabled = S.debt + 1000 > loanLimit(S);
  $('loanNote').textContent = `借入残高（金利${(loanRate(S) * 100).toFixed(0)}%・上限 ${nf(loanLimit(S))} 万円）`;
  $('repayBtn').disabled = S.debt <= 0 || S.money < Math.min(1000, S.debt);
}

/* --- 施設タブ --- */
const FACTAB = ORDER.filter(id => id !== 'rental');
function synHTML() { return `<div class="h">施設の組み合わせ</div><p class="hint">2 つの施設がそろうと、片方だけのときより客が増えます。</p>` + SYN.map(x => { const on = synOn(S, x.id), need = [x.a, x.b].filter(([id, lv]) => lvOf(S, id) < lv).map(([id, lv]) => `${FAC[id].name}を ${lv}${'\u00a0'}段に`);
  return `<div class="card mg"><div class="mg-h"><b>${x.n}</b><span class="st ${on ? 'on' : 'off'}">${on ? '効いている' : 'まだ'}</span></div><div class="spec muted">${FAC[x.a[0]].name} × ${FAC[x.b[0]].name}</div><div class="spec">${on ? x.fx : `あと${need.join('、')}と、${x.fx}`}</div><div class="spec muted">${x.why}</div></div>`; }).join(''); }
/* --- 経営タブ --- */
function locCardHTML(s) {
  const L = LOCS[s.loc], g = LOCGEO[s.loc]; if (!g) return '';
  const cal = g.cal.map(c => `<li><b>${esc(c.label)}</b>（${c.from[0] + 1}/${c.from[1]}〜${c.to[0] + 1}/${c.to[1]}）：${Object.entries(c.fx).map(([k, v]) => MODNAME[k] + (k === 'sat' ? ' +' + v : ' ×' + v)).join('、')}</li>`).join('');
  return `<h3 class="h">この土地 <span class="muted small">${esc(L.name)}</span></h3><div class="card"><p class="hint" style="margin:0 0 8px">モデルにした地域：${esc(g.model)}</p>
    <dl class="kv"><div><dt>標高</dt><dd class="num">${nf(g.base)}〜${nf(g.top)} m</dd></div><div><dt>標高差</dt><dd class="num">${nf(g.top - g.base)} m</dd></div><div><dt>コース／リフト</dt><dd class="num">${g.runs} 本／${g.lifts} 基</dd></div><div><dt>斜面の向き</dt><dd>${esc(g.face)}向き</dd></div></dl>
    <ul class="how" style="margin-top:8px"><li>眺め：${esc(g.view)}</li><li>ふもと：${esc(g.town)}</li><li>森：${esc(g.trees)}</li><li>${esc(g.note)}</li></ul>
    <p class="hint" style="margin:8px 0 4px"><b>この土地の暦</b>（その時期は自動で効きます）</p><ul class="how">${cal}</ul>
    <p class="hint" style="margin-top:8px">出典：${g.src.map(x => `<a href="${x[1]}" target="_blank" rel="noopener">${esc(x[0])}</a>`).join('、')}。斜面の向きは地形図からの推定。実在のスキー場の数値は参考で、ゲームのスキー場と施設は架空です。</p></div>`;
}
// v79 大会・イベント誘致（営業の「施策」に出す）
function tournHTML() {
  const ses = S.phase === 'season'; let h = '';
  h += `<h3 class="h">大会・イベント誘致</h3><div class="stack">` + TOURNS.map(t => {
    const done = S.tourn[t.id] === S.season, miss = tournMiss(S, t);
    return `<div class="card mg"><div class="mg-h"><b>${t.name}</b><span class="num muted">${nf(t.cost)} 万円</span></div><div class="spec">${t.desc}</div>
      <button class="btn small primary" type="button" data-mg="tourn:${t.id}" ${!ses || done || miss.length || S.money < t.cost ? 'disabled' : ''}>${done ? '今季開催済み' : miss.length ? '条件：' + miss.join('・') : !ses ? '開幕後に開催' : S.money < t.cost ? '資金不足' : '開催する'}</button></div>`;
  }).join('') + `</div>`;
  return h;
}
function renderMgmt() {
  ensureMgmt(S);
  const ri = rankInfo(S), sg = segMix(S), ses = S.phase === 'season';
  let h = `<div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b style="font-size:16px">${esc(ri.name)}</b><span class="muted small">規模スコア ${ri.score}${ri.next ? ' / 次 ' + ri.next : ''}</span></div>`;
  if (ri.held) h += `<p class="hint warnt">規模は「${RANK_NAMES[ri.held.want]}」相当ですが、昇格には ${ri.held.miss.map(esc).join('、')} が必要です。</p>`;
  else if (ri.nx) h += `<p class="hint">次の「${esc(ri.nx.name)}」：${ri.nx.scoreOk ? '規模は十分' : '施設・輸送力を増強'}${ri.nx.miss.length ? ' ／ 条件：' + ri.nx.miss.map(esc).join('、') : ''}</p>`;
  else h += `<p class="hint">最高ランクに到達しています。</p>`;
  h += `<p class="hint">昇格すると開発ポイント+2・評判+1。ランクはスポンサーや大会の条件にもなります。</p></div>`;
  // v79 目標（ランク・星）／市場（市況・土地・客層）／研究／会社／広げる／人と商品 に分ける
  h = `<div data-sub="a"><h3 class="h">規模ランク</h3>` + h + starsHTML() + `</div><div data-sub="f">` + rivalHTML() + trendHTML() + locCardHTML(S);
  h += `<h3 class="h">客層（来場者の構成）</h3><div class="card">` + SEGS.map(g => {
    const a = sg.aff[g.id], pct = Math.round(sg.sh[g.id] * 100);
    return `<div class="seg-row"><span class="sn">${g.name}</span><span class="sp num">${pct}%</span><div class="meter ${a >= 1 ? 'ok' : ''}"><i style="width:${clamp((a - 0.8) / 0.55 * 100, 4, 100).toFixed(0)}%"></i></div><span class="sa num">${a >= 1 ? '+' : '−'}${Math.abs(Math.round((a - 1) * 100))}%</span></div>`;
  }).join('') + `<p class="hint" style="margin-top:6px">右の％は、その客層の「受けの良さ」。全体の集客は ${sg.mult >= 1 ? '+' : '−'}${Math.abs(Math.round((sg.mult - 1) * 100))}% です。ファミリーはスクール・食堂、若者はナイター・コース・ショップ、上級者はコース・整備・高速リフト、海外客は宿泊・温泉・ショップに反応します。</p></div>`;

  h += `</div><div data-sub="c">`;
  h += researchHTML();

  h += `</div><div data-sub="e">`;
  h += `<h3 class="h">スポンサー契約 <span class="muted small">${S.spons.length} / ${MAX_SPONS}社（1 シーズン契約）</span></h3><div class="stack">` + SPONSORS.map(p => {
    const on = S.spons.includes(p.id), miss = sponsorMiss(S, p);
    return `<div class="card mg"><div class="mg-h"><b>${p.name}</b><span class="muted small">${p.kind}</span></div>
      <div class="spec">契約金 ${nf(p.up)} 万円 ＋ 営業日ごとに ${p.daily} 万円${p.perV ? ` ＋ 来場者×${(p.perV * 10000).toFixed(0)} 円` : ''}</div>
      <div class="spec muted">${p.note}</div>
      ${on ? `<button class="btn small" type="button" data-mg="cancel:${p.id}">契約を終える（評判−2）</button>` : `<button class="btn small primary" type="button" data-mg="sign:${p.id}" ${miss.length || S.spons.length >= MAX_SPONS ? 'disabled' : ''}>${miss.length ? '条件：' + miss.map(esc).join('・') : S.spons.length >= MAX_SPONS ? '枠がいっぱい' : '契約する'}</button>`}</div>`;
  }).join('') + `</div><p class="hint">評判が条件を 8以上下回ると、スポンサーは契約を解除します。</p>`;


  const gy = greenYear(S);
  h += `</div><div data-sub="b">` + expandHTML();
  h += `<h3 class="h">通年事業（夏の営業）${gy.inc ? ` <span class="muted small">夏の収益見込 約${nf(gy.inc - gy.upk)} 万円</span>` : ''}</h3><div class="stack">` + GREENS.map(g => {
    const on = !!S.green[g.id], lock = !techOn(S, 'green'), ok = g.need(S);
    return `<div class="card mg"><div class="mg-h"><b>${g.name}</b>${on ? '<span class="st on">営業中</span>' : `<span class="num muted">${nf(g.cost)} 万円</span>`}</div><div class="spec">${g.desc}</div><div class="spec muted">年間の売上目安 ${nf(g.inc)} 万円${VS}維持費 ${nf(g.upk)} 万円/年</div>
      ${on ? '' : `<button class="btn small primary" type="button" data-mg="green:${g.id}" ${lock || !ok || S.money < g.cost ? 'disabled' : ''}>${lock ? '要研究：通年観光計画' : !ok ? '条件：' + g.needTxt : S.money < g.cost ? '資金不足' : '開業する'}</button>`}</div>`;
  }).join('') + `</div><p class="hint">冬のシーズンが終わると「グリーンシーズン」（7/1〜10/31）に入り、事業ごとの収益が毎日入ります。夏の営業を見送ることもできます。</p>`;
  h += `</div><div data-sub="d">` + staffHTML() + prodHTML();
  h += `</div><div data-sub="e">` + insHTML() + groupHTML();
  $('mgmt').innerHTML = h + '</div>';
}
function techCard(t) {
  const on = techOn(S, t.id), need = t.need && !techOn(S, t.need), exOther = t.ex && TECHS.some(x => x.ex === t.ex && x.id !== t.id && techOn(S, x.id)), rk = t.rank && rankInfo(S).i < t.rank, ok = !on && !need && !exOther && !rk && S.rp >= t.rp && S.money >= t.cost;
  const why = exOther ? 'もう一方を選択済み' : rk ? `要：規模「${RANK_NAMES[t.rank]}」` : need ? `要：${techOf(t.need).name}` : S.rp < t.rp ? 'ポイント不足' : S.money < t.cost ? '資金不足' : '研究する';
  return `<div class="card mg${exOther ? ' off' : ''}"><div class="mg-h"><b>${t.name}</b>${on ? '<span class="st on">導入済み</span>' : `<span class="num muted">${t.rp}pt${VS}${nf(t.cost)} 万円</span>`}</div><div class="spec">${t.desc}</div>${on || exOther ? '' : `<button class="btn small primary" type="button" data-mg="tech:${t.id}" ${ok ? '' : 'disabled'}>${why}</button>`}</div>`;
}
function researchHTML() {
  const base = TECHS.filter(t => !t.ex && !t.rank), adv = TECHS.filter(t => !t.ex && t.rank);
  let h = `<h3 class="h">研究・開発 <span class="muted small">開発ポイント ${S.rp}</span></h3><div class="stack">` + base.map(techCard).join('') + `</div>`;
  h += `<h3 class="h">経営の路線 <span class="muted small">各組どちらか 1つ・規模「${RANK_NAMES[1]}」から</span></h3>` + Object.keys(TECH_EX).map(k => `<div class="h" style="margin:10px 0 4px;font-size:13px">${TECH_EX[k]}</div><div class="stack">${TECHS.filter(t => t.ex === k).map(techCard).join('')}</div>`).join('');
  h += `<h3 class="h">上級の研究</h3><div class="stack">` + adv.map(techCard).join('') + `</div>`;
  h += `<h3 class="h">開発ポイントの使い道 <span class="muted small">毎シーズン 1 回ずつ</span></h3><div class="stack">` + RPACTS.map(a => { const done = rpOn(S, a.id), c = a.cost ? a.cost(S) : 0, ok = !done && S.rp >= a.rp && S.money >= c;
    return `<div class="card mg"><div class="mg-h"><b>${a.name}</b><span class="num muted">${a.rp}pt${c ? VS + nf(c) + ' 万円' : ''}</span></div><div class="spec">${a.desc}</div><button class="btn small primary" type="button" data-mg="rpact:${a.id}" ${ok ? '' : 'disabled'}>${done ? '今季は実施済み' : S.rp < a.rp ? 'ポイント不足' : S.money < c ? '資金不足' : '実施する'}</button></div>`; }).join('') + `</div>`;
  return h + `<p class="hint">開発ポイントはシーズン終了時（達成した目標の数）、規模ランクの昇格、この立地の星で増えます。</p>`;
}
function starsHTML() {
  const ok = S.starOk || [], r = S.phase === 'season' ? { visitors: S.stats.visitors, profit: S.stats.revenue - S.stats.cost } : (S.result || { visitors: 0, profit: 0 });
  return `<h3 class="h">この立地の星 <span class="muted small">${starsOf(S)} / 3</span></h3><div class="card">` + starDefs(S).map(([k, th, lb], i) => { const m = SMET[k], v = starVal(S, k, r);
    return `<div class="goal"><b>${ok[i] ? '★' : '☆'} ${esc(lb)}</b><span class="v">${m.n} ${nf(Math.round(v))}${m.u} / ${nf(th)}${m.u}</span><div class="meter ${ok[i] ? 'ok' : ''}"><i style="width:${ok[i] ? 100 : clamp(v / th * 100, 0, 100).toFixed(0)}%"></i></div></div>`; }).join('') +
    `<p class="hint" style="margin-top:6px">1 シーズンの成績で届けば星（シーズン終了時に判定）。初めての星ごとに開発ポイント+3。星の合計でグループの新しい立地が開けます。</p></div>`;
}
function expandHTML() {
  const i = S.exp | 0, e = EXPAND[i], m = e ? expMiss(S) : [], pre = !(S.phase === 'season' || S.phase === 'green');
  return `<h3 class="h">山の拡張 <span class="muted small">${i} / ${EXPAND.length}</span></h3><div class="card">` + (i ? `<p class="hint" style="margin-top:0">完成：${EXPAND.slice(0, i).map(x => esc(x.name)).join('、')}（維持費 計${EXPAND.slice(0, i).reduce((a, x) => a + x.up, 0)} 万円/日）</p>` : '') +
    (e ? `<b>${esc(e.name)}</b><div class="spec">${esc(e.desc)}</div><div class="spec muted">工事費 ${nf(e.cost)} 万円 ・ 維持費 ${e.up} 万円/日</div><button class="btn small primary" type="button" data-mg="expand:1" ${!m.length && pre && S.money >= e.cost ? '' : 'disabled'}>${m.length ? '条件：' + m.map(esc).join('・') : !pre ? '開幕前の準備期間に工事' : S.money < e.cost ? '資金不足' : '拡張する'}</button>` : '<p class="hint" style="margin:0">この山の拡張はすべて終わりました。グループの新しい立地へ。</p>') + `</div>`;
}
function trendHTML() {
  const t = S.trends || [];
  return `<h3 class="h">市況の流れ</h3><div class="card">${t.length ? t.map(x => { const d = trendOf(x.id); return `<div class="spec"><b>${esc(d.name)}</b>（あと${x.left} シーズン）：${esc(d.note)}</div>`; }).join('') : '<p class="hint" style="margin:0">大きな流れはありません。3 シーズン目から、暖冬続き・インバウンドの波・近くのスキー場の開業や閉鎖などが起きます。</p>'}${S.buzz != null && Math.abs(S.buzz) >= 0.2 ? `<p class="hint">SNSの評判：${S.buzz > 0 ? '良い噂が広がっている（客足 +' : '悪い噂が広がっている（客足 −'}${Math.abs(Math.round(S.buzz * 15))}%）</p>` : ''}</div>`;
}
function scnGoalsHTML() {
  const ev = scnEval(S), sc = scnOf(S.scn.id);
  return `<div class="goal"><b>シナリオ「${esc(sc.name)}」${S.scn.done ? '（クリア済み）' : `（第 ${Math.min(S.season, S.scn.seasons)} / ${S.scn.seasons} シーズン）`}</b><span class="v"></span></div>` + ev.checks.map(c => `<div class="goal"><span>${c.ok ? '達成' : '未達'}${VS}${esc(c.label)}</span><span class="v">${esc(String(c.now))}</span><div class="meter ${c.ok ? 'ok' : ''}"><i style="width:${c.ok ? 100 : 30}%"></i></div></div>`).join('');
}
function staffHTML() {
  const wage = staffWage(S);
  return `<h3 class="h">スタッフ <span class="muted small">日給の合計 ${wage} 万円/日</span></h3><div class="stack">` + ROLES.map(r => {
    const lv = staffLv(S, r.id), miss = r.need && !r.need(S), c = STAFF_COST[lv + 1], full = lv >= 3;
    return `<div class="card mg"><div class="mg-h"><b>${r.name}</b><span class="num muted">${lv ? 'Lv' + lv + ' ／ 日給 ' + STAFF_WAGE[lv] + ' 万円' : '未配置'}</span></div>
      <div class="spec">${r.desc}${lv ? `<span class="vs"></span><b>${r.eff[lv]}</b>` : ''}</div>
      ${full ? '<div class="spec muted">最高のレベルです</div>' : `<div class="spec muted">次：${r.eff[lv + 1]}（日給 ${STAFF_WAGE[lv + 1]} 万円）</div>`}
      <div class="mg-b">${full ? '' : `<button class="btn small primary" type="button" data-mg="hire:${r.id}" ${miss || S.money < c ? 'disabled' : ''}>${miss ? '要：' + r.needTxt : S.money < c ? '資金不足' : (lv ? '育成する' : '採用する') + ' ' + nf(c) + ' 万円'}</button>`}${lv ? `<button class="btn small" type="button" data-mg="fire:${r.id}">体制を縮小</button>` : ''}</div></div>`;
  }).join('') + `</div><p class="hint">採用・育成は初期費用がかかり、毎日の日給が続きます。体制を縮小しても費用は戻りません。</p>`;
}
function prodHTML() {
  const dv = S.prod.dev, dp = dv && prodOf(dv.id);
  return `<h3 class="h">商品開発</h3>` + (dp ? `<div class="card workbox"><b>開発中：${dp.name}</b><div class="spec">あと${dv.left} 日で発売（営業日のみ進みます）</div><div class="meter"><i style="width:${Math.round((1 - dv.left / dp.days) * 100)}%"></i></div></div>` : '') + `<div class="stack">` + PRODS.map(p => {
    const d = S.prod.done[p.id], miss = !p.need(S), busy = !!dv;
    return `<div class="card mg"><div class="mg-h"><b>${p.name}</b>${d ? `<span class="st ${d.q > 1.5 ? 'on' : 'off'}">${d.q > 1.5 ? '大ヒット' : d.q < 1 ? '伸び悩み' : '発売中'}</span>` : `<span class="num muted">${nf(p.cost)} 万円${VS}${p.days} 日</span>`}</div>
      <div class="spec">${p.desc}</div><div class="spec muted">${PRODK[p.k]}の売上 +${Math.round(p.fx * (d ? d.q : 1) * 100)}%${d ? '' : '（出来しだいで変わる）'}</div>
      ${d ? '' : `<button class="btn small primary" type="button" data-mg="dev:${p.id}" ${miss || busy || S.money < p.cost ? 'disabled' : ''}>${miss ? '要：' + p.needTxt : busy ? '開発中の商品あり' : S.money < p.cost ? '資金不足' : '開発する'}</button>`}</div>`;
  }).join('') + `</div><p class="hint">発売すると、大ヒット・まずまず・伸び悩みのいずれかになります。大ヒットは効果が 1.7倍になり、評判と集客も上がります。</p>`;
}
function insHTML() {
  const pre = S.phase === 'pre';
  return `<h3 class="h">保険 <span class="muted small">保険料 ${nf(insFee(S))} 万円/シーズン（開幕時に支払い）</span></h3><div class="stack">` + INS.map(p => {
    const on = insOn(S, p.id);
    return `<div class="card mg"><div class="mg-h"><b>${p.name}</b><span class="num muted">${p.fee} 万円/シーズン</span></div><div class="spec">${p.desc}</div>
      <button class="btn small ${on ? '' : 'primary'}" type="button" data-mg="ins:${p.id}" ${pre ? '' : 'disabled'}>${on ? '加入中（解約する）' : '加入する'}</button></div>`;
  }).join('') + `</div><p class="hint">${pre ? '' : '加入と解約は開幕前の準備期間だけできます。'}雪崩・高温・停電・事故といった「できごと」で、損失が大きいほど効きます。パトロール隊長を置くと、そもそも起きにくくなります。</p>`;
}

/* --- 収支タブ --- */
function ledgerHTML(r) {
  if (!r) return '<div class="empty">開幕すると表示されます</div>';
  const rev = [['入場料（昼）', r.rev.ticket], ['ナイター', r.rev.night], ['駐車料金', r.rev.park], ['飲食', r.rev.food], ['レンタル', r.rev.rental], ['スクール', r.rev.school], ['宿泊', r.rev.lodge], ['ショップ・物販', r.rev.shop], ['温泉・スパ', r.rev.onsen], ['スポンサー協賛金', r.rev.spons]].concat(r.rev.gr ? GREENS.map(g => [g.name, r.rev.gr[g.id] || 0]) : []).filter(x => x[1] > 0.05);
  const cs = [['運営・人件費・原価', r.costs.ops], ['施設・索道の維持費', r.costs.upk], ['造雪の電気代', r.costs.power], ['広告費', r.costs.ad], ['修理・事故対応', r.costs.other]].filter(x => x[1] > 0.05);
  const row = ([a, b]) => `<tr><td>${a}</td><td>${nf(b)}</td></tr>`;
  return `<table class="tbl"><tbody>${rev.map(row).join('')}<tr class="tot"><td>売上</td><td>${nf(r.revenue)}</td></tr></tbody></table>
    <table class="tbl" style="margin-top:8px"><tbody>${cs.map(row).join('')}<tr class="tot"><td>費用</td><td>${nf(r.costT)}</td></tr></tbody></table>
    <table class="tbl" style="margin-top:8px"><tbody><tr class="tot"><td>利益（万円）</td><td class="${r.profit >= 0 ? 'pos' : 'neg'}">${r.profit >= 0 ? '+' : '−'}${nf(Math.abs(r.profit))}</td></tr></tbody></table>
    <p class="hint" style="margin-top:6px">${r.green ? `来場 ${nf(r.V)} 人` : `満足度 ${Math.round(r.sat)} ・ 来場 ${nf(r.V)} 人（需要 ${nf(r.D)} / 輸送力 ${nf(r.lc)}）`}${r.guests ? ' ・ 宿泊 ' + nf(r.guests) + ' 人' : ''}${r.passV ? ' ・ シーズン券来場 ' + nf(Math.round(r.passV)) + ' 人' : ''}</p>`;
}
function cashflowHTML(st) {
  const op = st.revenue - st.cost, ln = st.loan || 0, oth = S.money - st.m0 - op + st.capex - ln, sg = v => (v >= 0 ? '+' : '−') + nf(Math.abs(Math.round(v))), row = (a, b, c) => `<tr${c ? ' class="tot"' : ''}><td>${a}</td><td class="${b >= 0 || c ? '' : 'neg'}">${c ? fmtM(b) : sg(b)}</td></tr>`;
  return `<h3 class="h" style="margin:14px 0 6px">今季の資金の動き <span class="muted small">万円</span></h3><table class="tbl"><tbody>${row('季初の資金', st.m0, 1)}${row('営業利益（売上−費用）', op)}${row('設備・研究などの投資', -st.capex)}${row('借入・返済（差引）', ln)}${row('契約金・補助金・保険・利息ほか', oth)}${row('いまの資金', S.money, 1)}</tbody></table><p class="hint" style="margin-top:6px">営業利益には投資が入りません。利益が出ていても、投資が大きいと資金は減ります。</p>`;
}
function seasonHTML() {
  if (isSummer()) { const gs = S.gstats || { rev: 0, cost: 0, visitors: 0, per: {}, best: 0, bad: 0 }, rw = ([x, y]) => `<tr><td>${x}</td><td>${y}</td></tr>`; const bz = GREENS.filter(g => S.green[g.id]).map(g => { const p = gs.per[g.id] || { rev: 0, cost: 0 }; return [g.name, fmtM(p.rev - p.cost)]; }); return `<table class="tbl"><tbody>${[['夏の売上', fmtM(gs.rev)], ['夏の費用', fmtM(gs.cost)], ['夏の利益', fmtM(gs.rev - gs.cost)], ['延べ来場者', nf(Math.round(gs.visitors)) + ' 人'], ['台風の休業', gs.bad + ' 日']].concat(bz).map(rw).join('')}</tbody></table>`; }
  const st = S.stats, row = ([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`;
  return `<table class="tbl"><tbody>${[['売上', fmtM(st.revenue)], ['費用', fmtM(st.cost)], ['営業利益', fmtM(st.revenue - st.cost)], ['延べ来場者', nf(st.visitors) + ' 人'], ['最高の日', st.best ? `${nf(st.best)} 人（${st.bestDay}）` : '—'], ['休業日数', st.closed + ' 日'], ['設備投資', fmtM(st.capex)], ['借入残高', fmtM(S.debt)]].map(row).join('')}</tbody></table>`
    + (st.m0 != null ? cashflowHTML(st) : '');
}
function niceTop(v) { const st = v < 1000 ? 200 : v < 2500 ? 500 : 1000; return Math.ceil(v / st) * st; }
function chartFrame(len, ml, mr, mt, ph, W, H, xAt) {
  let s = '';
  for (let i = 0; i < len; i++) { const d = isSummer() ? greenDate(S, i) : dateOf(S, i); if (i === 0 || d.getDate() === 1) s += `<text x="${xAt(i).toFixed(1)}" y="${H - 4}" text-anchor="${i === 0 ? 'start' : 'middle'}">${d.getMonth() + 1} 月</text>`; }
  return s;
}
function chartVisitors() {
  const sm = isSummer(), HI = sm ? S.ghist : S.hist, len = sm ? GREEN_LEN : seasonLength(S), W = 360, H = 150, ml = 34, mr = 6, mt = 8, mb = 18, pw = W - ml - mr, ph = H - mt - mb;
  const capNow = sm ? 0 : Math.min(liftCap(S, false) * 1.12, FAC.parking.val[S.lv.parking]);
  const top = niceTop(Math.max(sm ? 100 : 300, capNow, ...HI.map(h => h.v)) * 1.05);
  const y = v => mt + ph * (1 - v / top), xAt = i => ml + pw * (i + 0.5) / len, bw = Math.max(1, pw / len * 0.78);
  let s = [0, 0.5, 1].map(f => `<line class="ax" x1="${ml}" x2="${W - mr}" y1="${y(top * f).toFixed(1)}" y2="${y(top * f).toFixed(1)}"/><text x="${ml - 4}" y="${(y(top * f) + 3).toFixed(1)}" text-anchor="end">${nf(top * f)}</text>`).join('');
  s += HI.map(h => h.v > 0 ? `<rect class="bar ${h.v >= capNow * 0.98 ? 'q' : ''}" x="${(xAt(h.d) - bw / 2).toFixed(1)}" y="${y(h.v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(ph * h.v / top).toFixed(1)}"/>` : '').join('');
  if (!sm) s += `<line class="cap" x1="${ml}" x2="${W - mr}" y1="${y(capNow).toFixed(1)}" y2="${y(capNow).toFixed(1)}"/>`;
  s += chartFrame(len, ml, mr, mt, ph, W, H, i => ml + pw * i / len);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="日ごとの来場者数">${s}</svg><div class="legend"><span><i style="background:var(--ice)"></i>来場者</span>${sm ? '' : '<span><i style="background:var(--warn)"></i>受入上限に達した日</span>'}</div>`;
}
function chartMoney() {
  const sm = isSummer(), HI = sm ? S.ghist : S.hist, len = sm ? GREEN_LEN : seasonLength(S), W = 360, H = 130, ml = 40, mr = 6, mt = 8, mb = 18, pw = W - ml - mr, ph = H - mt - mb;
  if (!HI.length) return '<div class="empty">開幕すると表示されます</div>';
  const vals = HI.map(h => h.m); let lo = Math.min(0, ...vals), hi = Math.max(0, ...vals); if (hi - lo < 500) hi = lo + 500;
  const pad = (hi - lo) * 0.06; lo -= pad; hi += pad;
  const y = v => mt + ph * (1 - (v - lo) / (hi - lo)), xAt = i => ml + pw * (i + 0.5) / len;
  let s = [lo, (lo + hi) / 2, hi].map(v => `<line class="ax" x1="${ml}" x2="${W - mr}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text x="${ml - 4}" y="${(y(v) + 3).toFixed(1)}" text-anchor="end">${nf(v)}</text>`).join('');
  if (lo < 0 && hi > 0) s += `<line class="zero" x1="${ml}" x2="${W - mr}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}"/>`;
  const pts = HI.map(h => `${xAt(h.d).toFixed(1)},${y(h.m).toFixed(1)}`);
  s += `<polyline class="ln" points="${pts.join(' ')}"/>`;
  const lastH = HI[HI.length - 1];
  s += `<circle cx="${xAt(lastH.d).toFixed(1)}" cy="${y(lastH.m).toFixed(1)}" r="3" fill="var(--accent)"/>`;
  s += chartFrame(len, ml, mr, mt, ph, W, H, i => ml + pw * i / len);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="資金の推移（万円）">${s}</svg>`;
}
function renderFin() { $('ledger').innerHTML = ledgerHTML(S.last); $('season').innerHTML = seasonHTML(); $('chartV').innerHTML = chartVisitors(); $('chartM').innerHTML = chartMoney(); }
function seasonLostHTML() { const T = S.stats && S.stats.lost, ks = lostTop(T, 1); if (!ks.length) return ''; const tot = ks.reduce((a, k) => a + T[k], 0);
  return `<div class="h" style="margin-top:12px">今季の取りこぼし（目安）</div><table class="tbl lostt"><tbody>${ks.map(k => `<tr><th>${LOSTN[k]}</th><td class="num">${nf(T[k])} 人</td><td class="bar"><i style="width:${Math.round(T[k] / tot * 100)}%"></i></td></tr>`).join('')}</tbody></table><p class="hint">いちばん多いのは「${LOSTN[ks[0]]}」。打つ手：${LOSTH[ks[0]]}。</p>`; }
function renderVoices() {
  const el = $('voices'); if (!el || !S) return;
  const m = Math.round(moraleOf(S)), hired = hiredRoles(S), vs = (S.voices || []).slice(0, 8);
  el.innerHTML = `<div class="goal"><b>現場の士気</b><span class="v">${m}${m < 35 ? '・疲れが見える' : m >= 75 ? '・活気がある' : ''}</span><div class="meter ${m >= 50 ? 'ok' : ''}"><i style="width:${m}%"></i></div></div>
    ${hired.length ? `<p class="hint" style="margin-top:6px">${hired.map(r => `${esc(r.name)}：${esc(crewName(S, r.id))}さん（Lv${staffLv(S, r.id)}）`).join(' ／ ')}</p>` : ''}
    ${seasonLostHTML()}
    <div class="h" style="margin-top:12px">お客様の声</div>
    ${vs.length ? `<ul class="logs vc">${vs.map(v => `<li class="${v.tone === 'good' ? 'good' : 'bad'}"><span class="dd">${esc(v.who)}</span><span class="t">${esc(v.txt)}</span></li>`).join('')}</ul>` : '<p class="hint">営業が始まると、お客様の声が届きます。</p>'}`;
}
function surveyHtml() {
  const sv = surveyOf(S); if (!sv) return '';
  return `<div class="card"><b>お客様アンケート</b><p class="hint" style="margin-top:6px">${sv.good ? `喜ばれたのは「${esc(VTOPIC[sv.good])}」。` : ''}${sv.bad ? `不満が多かったのは「${esc(VTOPIC[sv.bad])}」${sv.hint ? '。' + esc(sv.hint) + 'と、次の季節に効きそうです' : ''}。` : '大きな不満は出ませんでした。'}</p></div>`;
}
function renderLog() {
  renderVoices();
  $('logs').innerHTML = S.log.length ? S.log.map(e => { const d = new Date(2026 + e.season - 1, 11, 1 + e.d); return `<li class="${e.kind}"><span class="dd">${d.getMonth() + 1}/${d.getDate()}</span><span class="t">${esc(e.txt)}</span></li>`; }).join('') : '<li><span></span><span class="empty">まだ記録はありません</span></li>';
}
const subSel = {};
// PC（幅 1100px以上）では「状況」を眺めの下に常時表示し、右のパネルは操作に使う
const DASH_MQ = window.matchMedia('(min-width: 1100px)');
function dashOn() { return DASH_MQ.matches; }
function placeDash(evt) {
  const d = $('dash'), pane = $('tab-ops'); if (!d || !pane) return;
  const a = document.querySelector('#dash > [data-sub="a"]') || pane.querySelector(':scope > [data-sub="a"]'); if (!a) return;
  if (dashOn()) { if (a.parentElement !== d) d.appendChild(a); a.classList.remove('sub-off'); d.hidden = false; }
  else { if (a.parentElement !== pane) { const bar = pane.querySelector(':scope > .subtabs'); pane.insertBefore(a, bar ? bar.nextSibling : pane.firstChild); } d.hidden = true; }
  if (evt && S) { applySubs(); fit(); }
}
DASH_MQ.addEventListener ? DASH_MQ.addEventListener('change', placeDash) : DASH_MQ.addListener(placeDash);
function isSummer() { return !!S && (S.phase === 'green' || S.phase === 'gend'); }
function applySubs() {
  const pane = $('tab-' + tab); if (!pane) return; const spec = (isSummer() && pane.dataset.subsS) || pane.dataset.subs; if (!spec) return;
  let items = spec.split('|').map(s => s.split(':')); if (tab === 'ops' && dashOn()) items = items.filter(x => x[0] !== 'a'); if (!subSel[tab] || !items.some(x => x[0] === subSel[tab])) subSel[tab] = items[0][0];
  let bar = pane.querySelector(':scope > .subtabs');
  if (!bar) { bar = document.createElement('div'); bar.className = 'subtabs'; bar.setAttribute('role', 'tablist'); { const fn = pane.querySelector(':scope > .fnav'); pane.insertBefore(bar, fn ? fn.nextSibling : pane.firstChild); }
    bar.addEventListener('click', e => { const bt = e.target.closest('button[data-st]'); if (!bt) return; subSel[tab] = bt.dataset.st; applySubs(); if (tab === 'sky') renderSky(); const m = $('panel'); if (m) m.scrollTop = 0; }); }
  bar.innerHTML = items.map(x => `<button type="button" role="tab" data-st="${x[0]}" aria-selected="${subSel[tab] === x[0]}">${x[1]}</button>`).join('');
  pane.querySelectorAll('[data-sub]').forEach(el => el.classList.toggle('sub-off', el.dataset.sub !== subSel[tab]));
}
const FNAV = [['fac', '設備'], ['crs', 'コース'], ['lift', '索道'], ['rent', 'レンタル', 'w'], ['gr', '夏の事業', 's']];
function buildFnav(sm) {
  const items = FNAV.filter(x => !x[2] || (x[2] === 's') === sm), html = items.map(x => `<button type="button" data-tab="${x[0]}" aria-selected="${tab === x[0]}">${x[1]}</button>`).join('');
  ['fac', 'crs', 'lift', 'rent', 'gr'].forEach(k => {
    const pane = $('tab-' + k); if (!pane) return; let n = pane.querySelector(':scope > .fnav');
    if (!n) { n = document.createElement('div'); n.className = 'fnav'; n.setAttribute('role', 'group'); n.setAttribute('aria-label', '施設の分類'); pane.insertBefore(n, pane.firstChild);
      n.addEventListener('click', e => { const bt = e.target.closest('button[data-tab]'); if (!bt) return; tab = bt.dataset.tab; syncTabs(); renderTab(); }); }
    if (n.dataset.h !== html) { n.innerHTML = html; n.dataset.h = html; }
  });
}
function syncPhaseTabs() {
  const sm = isSummer(); $('app').classList.toggle('summer', sm);
  const q = k => document.querySelector(`.tabs button[data-tab="${k}"]`);
  q('rent').hidden = sm; q('gr').hidden = !sm; q('lift').hidden = false; q('fin').hidden = true; document.querySelectorAll('.pane > .fnav').forEach(n => n.remove());
  q('ops').querySelector('.tl').textContent = '現場';
  if (sm && tab === 'rent') { tab = 'gr'; syncTabs(); }
  if (!sm && tab === 'gr') { tab = 'ops'; syncTabs(); }
  const fh = $('facHint'); if (fh) fh.textContent = sm ? '夏のうちに来季へ向けた増強ができます。工事費の超過や、宿泊・温泉・物販の立ち上がりの遅れ（1〜2 シーズン）も見込んで、資金に余裕をもって投資しましょう。' : '施設は増強すると使えます。維持費は毎日かかり、シーズン終了後にも一部が残ります。投資のリスク：工事費は予定より増えることがあります（大型ほど起きやすく、+50%超の例も）。宿泊・温泉・物販は、お客さんに知られて稼げるようになるまで 1〜2 シーズンかかります。需要が輸送力や収容力を超えていないうちの増強は、回収できないことがあります。';
}
function renderTab() { syncPhaseTabs(); renderTab0(); renderWorks(); applySubs(); }
function renderTab0() {
  if (tab === 'fin') { tab = 'log'; subSel.log = 'b'; syncTabs(); }
  if (tab === 'biz' && V65.lastTab !== 'biz') V65.base = null;
  V65.lastTab = tab;
  if (tab === 'ops') { updateOps(); renderBoard(); renderDecide(); }
  else if (tab === 'biz') { updateOps(); renderBizPeek(); const tbx = $('tournBox'); if (tbx) tbx.innerHTML = tournHTML(); }
  else if (tab === 'crs') { renderCrs(); updateFac(); }
  else if (tab === 'lift') renderLifts(); else if (tab === 'rent') renderRent(); else if (tab === 'fac') updateFac(); else if (tab === 'gr') renderGr();
  else if (tab === 'mgmt') { renderMgmt(); updateOps(); }
  else if (tab === 'sky') { applySubs(); renderSky(); }
  else { renderFin(); renderLog(); renderNippoBox(); renderPeople(); }
}
// v66 コース：段階（切り開き → 整地 → 造雪配管）と特色を 1 本ずつ育てる
function renderCrs() {
  const el = $('crsList'); if (!el || !S) return; ensureMgmt(S);
  const n = nCourses(S), snowy = S.phase === 'season', gun = lvOf(S, 'snowgun') > 0;
  $('crsHint').innerHTML = `コースは「切り開き」→「整地」→「造雪配管」の順に育てます。段階が上がるほど少ない雪で開けられ、滑りやすくなります。整地と配管は土を動かすので、雪のない時期（夏・シーズン前）だけ工事できます。いまの積雪 <b class="num">${Math.round(S.depth)}</b> cm。`;
  let h = '';
  for (let i = 0; i < n; i++) {
    const c = courseOf(S, i), d = cdevOf(S, i), need = courseNeed(S, i), op = courseOpen(S, i), w = workOf(S, 'cdev', 'c' + i), g = c.g || 'g';
    const steps = [['切り開き', true], ['整地', d.st >= 1], ['造雪配管', !!d.pipe]].map(([t, on], k) => `<span class="cstep${on ? ' on' : ''}"><i>${k + 1}</i>${t}</span>`).join('');
    let act = '';
    if (!w) {
      if (d.st < 1) act += `<button class="btn small primary" type="button" data-cdev="grade:${i}" ${snowy || S.money < gradeCost(S, i) ? 'disabled' : ''}>整地する ${nf(gradeCost(S, i))} 万円・${offSeason(S) ? 'すぐ' : '12 日'}</button>`;
      else if (!d.pipe) act += `<button class="btn small primary" type="button" data-cdev="pipe:${i}" ${snowy || !gun || S.money < pipeCost(S, i) ? 'disabled' : ''}>造雪配管を埋める ${nf(pipeCost(S, i))} 万円・${offSeason(S) ? 'すぐ' : '6 日'}</button>`;
      if (snowy && (d.st < 1 || (!d.pipe && gun))) act += `<span class="hint">雪が消えたら工事できます</span>`;
      else if (!gun && d.st >= 1 && !d.pipe) act += `<span class="hint">造雪機があると配管を埋められます</span>`;
    }
    const feats = CFEAT_K.map(k => `<button type="button" data-cdev="feat:${i}:${k}" aria-pressed="${d.f === k}" ${w || (k && k !== 'powder' && d.st < 1) ? 'disabled' : ''}>${CFEAT[k].n}${CFEAT[k].cost && d.f !== k ? `<small>${nf(CFEAT[k].cost)} 万円</small>` : ''}</button>`).join('');
    h += `<div class="card crs"><div class="crs-h"><span class="cg ${g}" aria-label="${GN[g]}"></span><b>コース ${i + 1}</b><span class="muted small">${GN[g]}・約 ${nf(courseLenM(S, i))} m・幅 ${courseWidthM(S, i)} m</span><span class="sp"></span><span class="crs-st ${op ? 'ok' : 'ng'}">${op ? '滑走可' : '閉鎖'}</span></div>
      <div class="csteps">${steps}</div>
      <div class="spec">開けられる積雪 <b class="num">${need}</b> cm${d.st < 1 ? '（根株や藪が埋まるまで開けない）' : d.pipe && gun ? '（造雪で先に雪を置ける）' : ''}</div>
      ${w ? workHTML(w) : act ? `<div class="crs-a">${act}</div>` : ''}
      <div class="crs-f"><span class="lb">特色</span><div class="seg wide" role="group" aria-label="コース ${i + 1} の特色">${feats}</div></div>
      <p class="hint">${esc(CFEAT[d.f].d)}</p></div>`;
  }
  el.innerHTML = h;
}
$('crsList').addEventListener('click', e => {
  const b = e.target.closest('button[data-cdev]'); if (!b || b.disabled || !S) return; const [w, i, v] = b.dataset.cdev.split(':');
  const r = devCourse(S, +i, w, v || ''); sfx(r.ok ? 'build' : 'bad'); if (r.msg) toast(r.msg); renderAll(); save();
});
function renderAll() {
  syncTerrain(); placeDash(); renderHUD(); renderControls(); renderTab(); }

