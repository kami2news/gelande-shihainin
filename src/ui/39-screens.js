/* ================= Ver2：コース・レンタル・営業・経営の画面。元の操作と説明は全部残し、読む順（いま → 足りない所 → 打つ手 → 見立て）に組み直す ================= */
const sgn = (v, d) => { const k = d || 1, r = Math.round(v * k) / k, a = Math.abs(r); return (r > 0 ? '+' : r < 0 ? '−' : '±') + (k > 1 && a < 100 ? a.toFixed(1) : nf(Math.round(a))); };
const VCRS = { i: 0 };
/* ---- コース：山の図で選び、積雪のものさしで「開くか」を見比べる ---- */
function crsMapSVG(n) {
  const x0 = -Math.max(0, PAD) - 6, x1 = W + Math.max(0, PAD) + 6; let rg = ''; for (let x = x0; x <= x1; x += 8) rg += `${x},${rY(x).toFixed(1)} `; let h = `<polygon points="${x0},${GROUND + 10} ${rg}${x1},${GROUND + 10}" class="cm-m"/>`;
  const line = i => { const p = pathOf(i), k = []; for (let j = 0; j < p.length; j += 2) k.push(p[j][0].toFixed(1) + ',' + p[j][1].toFixed(1)); k.push(p[p.length - 1].map(v => v.toFixed(1)).join()); return k.join(' '); };
  S.lifts.forEach((l, i) => { const q = liftSlot(i); h += `<line x1="${q.x0}" y1="${q.y0}" x2="${q.x1}" y2="${q.y1}" class="cm-l"/>`; });
  const ord = Array.from({ length: n }, (_, i) => i).sort((a, b) => (a === VCRS.i) - (b === VCRS.i));
  ord.forEach(i => { const g = gradeOf(i), op = courseOpen(S, i), on = i === VCRS.i, P = line(i), e = pathOf(i), at = e[Math.floor(e.length * (0.36 + (i % 3) * 0.17))]; h += `<g class="cm-c ${g}${op ? '' : ' ng'}${on ? ' on' : ''}" data-crsel="${i}" tabindex="0" role="button" aria-pressed="${on}" aria-label="コース ${i + 1}（${GN[g]}・${op ? '滑走可' : '閉鎖'}）"><polyline points="${P}" class="hit"/>${on ? `<polyline points="${P}" class="hl"/>` : ''}<polyline points="${P}" class="ln"/><circle cx="${at[0]}" cy="${at[1]}" r="${on ? 13 : 10.5}"/><text x="${at[0]}" y="${at[1] + 4.6}" text-anchor="middle">${i + 1}</text></g>`; });
  const top = Math.min(...RIDGE.map(p => p[1])) - 12; return `<svg class="cmap" viewBox="${x0} ${top} ${x1 - x0} ${GROUND + 10 - top}" role="group" aria-label="コースの地図。押すと選べます">${h}</svg>`;
}
function crsGain(i, k) { const m = k === 'grade' ? c => { c.cdev[i].st = 1; } : k === 'pipe' ? c => { c.cdev[i].pipe = 1; } : c => { c.cdev[i].f = k.slice(1); }; const sg = S.cdev.map(d => d.st + '' + (d.pipe ? 1 : 0) + d.f).join(), b = prb('c' + i + k + sg, m), a2 = prb('cb' + sg, null); return a2 && b ? { V: (b.V - a2.V) / a2.n, P: b.P - a2.P, sat: b.sat - a2.sat } : null; }
function renderCrs() {
  const el = $('crsList'); if (!el || !S) return; ensureMgmt(S); if (S.cdev == null) cdevInit(S);
  const n = nCourses(S), snowy = S.phase === 'season', gun = lvOf(S, 'snowgun') > 0, D = Math.round(S.depth), mx = Math.max(100, D * 1.05), i = VCRS.i = clamp(VCRS.i | 0, 0, n - 1), nOp = cdevStats(S).open;
  const list = Array.from({ length: n }, (_, k) => { const d = cdevOf(S, k), need = courseNeed(S, k), op = courseOpen(S, k), g = gradeOf(k), w = workOf(S, 'cdev', 'c' + k);
    return `<button type="button" class="cr-r${k === i ? ' on' : ''}" data-crsel="${k}" aria-pressed="${k === i}"><span class="cr-n"><i class="cg ${g}"></i><b class="num">${k + 1}</b></span><span class="cr-g"><i class="cr-b"><b style="width:${clamp(D / mx * 100, 0, 100).toFixed(1)}%" class="${op ? 'ok' : 'ng'}"></b><em style="left:${(need / mx * 100).toFixed(1)}%"></em></i></span><span class="cr-s num">${need} cm</span><span class="cr-p" aria-label="段階 ${1 + d.st + (d.pipe ? 1 : 0)}/3"><i class="on"></i><i class="${d.st ? 'on' : ''}"></i><i class="${d.pipe ? 'on' : ''}"></i></span><span class="cr-t ${w ? 'wk' : op ? 'ok' : 'ng'}">${w ? '工事中' : op ? (d.f ? CFEAT[d.f].n : '滑走可') : '閉鎖'}</span></button>`; }).join('');
  const d = cdevOf(S, i), need = courseNeed(S, i), op = courseOpen(S, i), w = workOf(S, 'cdev', 'c' + i), g = gradeOf(i);
  const steps = [['切り開き', true, CST[0].d], ['整地', d.st >= 1, CST[1].d], ['造雪配管', !!d.pipe, '給水と給電の配管を埋める。造雪で先に雪を置けるので、さらに早く開けられる']];
  const need3 = [CST[0].need, CST[1].need, 20], cost3 = [0, gradeCost(S, i), pipeCost(S, i)];
  let act = '';
  if (!w) {
    if (d.st < 1) act += `<button class="btn primary" type="button" data-cdev="grade:${i}" ${snowy || S.money < gradeCost(S, i) ? 'disabled' : ''}>整地する ${nf(gradeCost(S, i))} 万円・${offSeason(S) ? 'すぐ' : '12 日'}</button>`;
    else if (!d.pipe) act += `<button class="btn primary" type="button" data-cdev="pipe:${i}" ${snowy || !gun || S.money < pipeCost(S, i) ? 'disabled' : ''}>造雪配管を埋める ${nf(pipeCost(S, i))} 万円・${offSeason(S) ? 'すぐ' : '6 日'}</button>`;
    if (snowy && (d.st < 1 || (!d.pipe && gun))) act += `<span class="hint">雪が消えたら工事できます</span>`; else if (!gun && d.st >= 1 && !d.pipe) act += `<span class="hint">造雪機があると配管を埋められます</span>`; }
  const G = {}; let vm = 1; CFEAT_K.forEach(k => { G[k] = k === d.f ? { V: 0, P: 0, sat: 0 } : crsGain(i, '_' + k); if (G[k]) vm = Math.max(vm, Math.abs(G[k].V)); });
  const feats = CFEAT_K.map(k => { const q = G[k], on = d.f === k, lock = w || (k && k !== 'powder' && d.st < 1); return `<button type="button" class="cf" data-cdev="feat:${i}:${k}" aria-pressed="${on}" ${lock ? 'disabled' : ''}><span class="cf-n"><b>${CFEAT[k].n}</b><small>${on ? 'いまの特色' : k && k !== 'powder' && d.st < 1 ? '先に整地' : CFEAT[k].cost ? nf(CFEAT[k].cost) + ' 万円' : '無料'}</small></span><span class="cf-d">${esc(CFEAT[k].d)}</span>${on || !q ? '' : `<span class="cf-v"><i class="dv"><b class="${q.V >= 0 ? 'p' : 'm'}" style="width:${(Math.abs(q.V) / vm * 50).toFixed(0)}%"></b></i><small class="num">来場 ${sgn(q.V)}　満足度 ${sgn(q.sat, 10)}　利益 ${sgn(q.P)} 万円</small></span>`}</button>`; }).join('');
  setHTML($('crsHint'), `いまの積雪 <b class="num">${D}</b> cm。${n} 本のうち <b class="num">${nOp}</b> 本が開いています。`);
  setHTML(el, `${crsMapSVG(n)}<div class="cr2"><div class="cr-c"><div class="cr-h"><span>コース</span><span>積雪と、開けられる高さ（縦の印）</span><span>段階</span></div><div class="cr-l">${list}</div>${n < 20 ? '<button class="btn small cr-add" type="button" data-cradd="1">コースを増やす</button>' : ''}</div>
    <div class="crs"><div class="crs-h"><span class="cg ${g}" aria-label="${GN[g]}"></span><b>コース ${i + 1}</b><span class="sp"></span><span class="crs-st ${op ? 'ok' : 'ng'}">${op ? '滑走可' : `閉鎖・あと ${Math.max(1, Math.ceil(need - S.depth))} cm`}</span></div>
      <p class="hint">${GN[g]}・約 ${nf(courseLenM(S, i))} m・幅 ${courseWidthM(S, i)} m・${(courseLenM(S, i) * courseWidthM(S, i) / 10000).toFixed(1)} ha。開けられる積雪 <b class="num">${need}</b> cm${d.st < 1 ? '（根株や藪が埋まるまで開けない）' : d.pipe && gun ? '（造雪で先に雪を置ける）' : ''}</p>
      <ol class="cst">${steps.map(([t, on, tx], k) => `<li class="${on ? 'on' : (k === 1 ? true : d.st >= 1) ? 'nx' : ''}"><i class="num">${need3[k]}<small>cm</small></i><div><b>${t}</b><small>${on ? '済み' : cost3[k] ? nf(cost3[k]) + ' 万円' : ''}</small><p>${tx}</p></div></li>`).join('')}</ol>
      ${op && S.phase === 'season' && DASH_MQ.matches ? `<button class="btn wide" type="button" data-ride="${i}" style="margin:10px 0">このコースを自分で滑る</button>` : ''}
      ${w ? workHTML(w) : act ? `<div class="crs-a">${act}</div>` : ''}
      <div class="lb" style="margin-top:14px">特色</div><div class="cfs" role="group" aria-label="コース ${i + 1} の特色">${feats}</div>
      <details class="more"><summary>コースの育て方</summary><p class="hint">コースは「切り開き」→「整地」→「造雪配管」の順に育てます。段階が上がるほど少ない雪で開けられ、滑りやすくなります。整地と配管は土を動かすので、雪のない時期（夏・シーズン前）だけ工事できます。特色の数字は、雪が十分ある代表の日で計算した見立てです（来場は 1 日あたり、利益は 1 期ぶん）。</p></details></div></div>`);
}
/* ---- レンタル：借りたい人 → 受付 → 品ごとの在庫、の順に「どこで取りこぼしたか」 ---- */
function rentTrend(id) {   // 品ごとの直近 21 日：需要の棒と、そのときの在庫の線。在庫を超えた日は赤
  const L = (S.rhist || []).filter(x => x.o !== 0 && x.it && x.it[id]).slice(-21), st = S.rental.stock[id]; if (L.length < 2) return ''; const mx = Math.max(st, 1, ...L.map(x => Math.max(x.it[id][0], x.it[id][2]))) * 1.06, bw = 100 / 21, y = v => 34 - v / mx * 32;
  return `<svg class="rtr" viewBox="0 0 100 34" preserveAspectRatio="none" role="img" aria-label="直近 ${L.length} 日の需要と在庫">${L.map((x, k) => { const q = x.it[id], X = (k + 21 - L.length) * bw, over = q[0] > q[2]; return `<rect x="${(X + bw * 0.14).toFixed(2)}" y="${y(Math.min(q[0], q[2])).toFixed(1)}" width="${(bw * 0.72).toFixed(2)}" height="${(34 - y(Math.min(q[0], q[2]))).toFixed(1)}" class="a"/>${over ? `<rect x="${(X + bw * 0.14).toFixed(2)}" y="${y(q[0]).toFixed(1)}" width="${(bw * 0.72).toFixed(2)}" height="${(y(q[2]) - y(q[0])).toFixed(1)}" class="o"/>` : ''}`; }).join('')}<line x1="0" x2="100" y1="${y(st).toFixed(1)}" y2="${y(st).toFixed(1)}" class="s"/></svg>`;
}
function renderRent() {
  const rs = S.rental, l = S.last, proc = FAC.rental.proc[S.lv.rental], slots = FAC.rental.slots[S.lv.rental];
  const rh = S.rhist || [], sum = k => rh.reduce((a, x) => a + x[k], 0), n = rh.length, no = rh.filter(x => x.o !== 0).length, rl = rh.filter(x => x.o !== 0).slice(-14);
  let h = '';
  if (n) {
    const R0 = sum('R0'), Rs = sum('Rs'), lost = sum('lost'), rev = sum('rev'), cost = sum('cost'), net = rev - cost, mx = Math.max(1, ...rl.map(x => Math.max(x.R0, x.Rs)));
    const bw = 100 / Math.max(1, rl.length), bars = rl.map((x, i) => `<rect x="${(i * bw + bw * 0.15).toFixed(2)}" y="${(40 - x.R0 / mx * 40).toFixed(1)}" width="${(bw * 0.7).toFixed(2)}" height="${(x.R0 / mx * 40).toFixed(1)}" class="rb0"/><rect x="${(i * bw + bw * 0.15).toFixed(2)}" y="${(40 - x.Rs / mx * 40).toFixed(1)}" width="${(bw * 0.7).toFixed(2)}" height="${(x.Rs / mx * 40).toFixed(1)}" class="rb1"/>`).join('');
    h += `<div class="ls2"><div><small>今季の差引</small><b class="num ${net < 0 ? 'dn' : ''}">${sgn(net)}</b> 万円</div><div><small>貸出人数</small><b class="num">${nf(Rs)}</b> 人</div><div><small>貸せた割合</small><b class="num">${R0 ? Math.round(Rs / R0 * 100) : 0}</b> %</div></div>`;
    h += `<div class="rn2"><div><div class="lb">前の営業日、どこで取りこぼしたか</div>`; const r = l && l.rent;
    if (r) { const m = Math.max(1, r.R0); h += barRow('借りたい人', r.R0, m, `${nf(r.R0)} 人`) + barRow('受付できた', r.acc != null ? r.acc : r.Rs, m, `${nf(r.acc != null ? r.acc : r.Rs)} 人`, r.R0 > proc ? 'bad' : '') + barRow('貸し出せた', r.Rs, m, `${nf(r.Rs)} 人`, r.Rs < r.R0 * 0.97 ? 'bad' : '');
      const sh = RENT_ITEMS.filter(it => r.items[it.id] && r.items[it.id].dem > r.items[it.id].stock).map(it => it.name); h += `<p class="hint">${r.R0 > proc ? `受付は ${nf(proc)} 人/日が上限です。ショップを広げると増えます。` : ''}${sh.length ? `品切れ：${sh.join('、')}。` : r.R0 <= proc ? '取りこぼしはありません。' : ''}前日の売上 ${nf(Math.round(r.rev * 10) / 10)} 万円。</p>`; } else h += '<p class="hint">前の日は休業でした。</p>';
    h += `</div><div><div class="lb">直近 ${rl.length} 日の推移<span class="muted small"><i class="lg rb1"></i>貸出 <i class="lg rb0"></i>借りたい人</span></div><svg viewBox="0 0 100 40" preserveAspectRatio="none" class="rchart" role="img" aria-label="直近の貸出人数と借りたい人数の推移">${bars}</svg></div></div>`;
    h += `<details class="more"><summary>今季の累計</summary><dl class="kv"><div><dt>日数</dt><dd>${n} 日${n > no ? '（休業 ' + (n - no) + ' 日を含む）' : ''}</dd></div><div><dt>売上</dt><dd>${nf(Math.round(rev))} 万円</dd></div><div><dt>費用</dt><dd>${nf(Math.round(cost))} 万円</dd></div><div><dt>取りこぼし</dt><dd>約 ${nf(lost)} 人</dd></div></dl><p class="hint">営業日あたり平均 ${nf(Math.round(Rs / Math.max(1, no)))} 人・${(rev / Math.max(1, no)).toFixed(1)} 万円。取りこぼしは、受付上限（${nf(proc)} 人/日）か品切れによるものです。</p></details>`;
  } else h += `<div style="font-size:15px">来場者のおよそ 4 割がレンタルを使います。</div><p class="hint" style="margin-top:6px">開幕すると、今季の累計と日ごとの推移がここに出ます。板の料金が高いと借りる人が減り、ブーツ・ウェアなどの付属品は料金が高いほど付ける人が減ります。受付上限は ${nf(proc)} 人/日、各品の保管は ${nf(slots)} 点までです。</p>`;
  setHTML($('rentSum'), h);
  setHTML($('rentItems'), RENT_ITEMS.map(it => {
    const st = rs.stock[it.id], pr = rs.price[it.id], x = l && l.rent ? l.rent.items[it.id] : null, util = x && x.stock > 0 ? Math.round(x.served / x.stock * 100) : 0, room = slots - st, BR = rbr(S, it.id), unit = rentUnit(S, it.id), pk = Math.max(0, ...rl.map(q => q.it && q.it[it.id] ? q.it[it.id][0] : 0)), M = Math.max(1, st, pk, x ? x.dem : 0) * 1.02;
    return `<div class="card rent"><div class="rent-h"><b>${it.name}</b><span class="muted small">借りる人の ${Math.round(it.share * 100)}%${it.opt ? '（任意）' : ''}</span></div>
      ${x ? `<div class="rn-u">${barRow('需要', x.dem, M, `${nf(x.dem)} 点`, x.dem > x.stock ? 'bad' : '')}${barRow('在庫', st, M, `${nf(st)} 点`)}</div>` : ''}${rentTrend(it.id)}
      <p class="hint rn-s">${x ? (x.dem > x.stock ? `<b class="dn">品切れ。あと ${nf(x.dem - x.stock)} 点あれば貸せました。</b>` : `稼働率 ${util}%。`) : '開幕すると貸出の実績が出ます。'}${pk ? `この 2 週間で最も多かった日は ${nf(pk)} 点。` : ''}</p>
      <div class="rent-row"><span class="lb">在庫</span><span class="val num">${nf(st)} 点</span><span class="btns"><button class="btn small" type="button" data-rs="${it.id}" data-n="-10" ${st <= 0 ? 'disabled' : ''}>−10</button><button class="btn small" type="button" data-rs="${it.id}" data-n="10" ${room <= 0 ? 'disabled' : ''}>+10</button><button class="btn small" type="button" data-rs="${it.id}" data-n="50" ${room <= 0 ? 'disabled' : ''}>+50</button></span></div>
      <div class="rent-row"><span class="lb">料金</span><span class="val num">${nf(pr)} 円</span><span class="btns"><button class="btn small" type="button" data-rp="${it.id}" data-d="-100">−100</button><button class="btn small" type="button" data-rp="${it.id}" data-d="100">+100</button></span></div>
      <p class="hint">仕入 ${unit.toFixed(2)} 万円/点・売却 ${(unit * 0.4).toFixed(2)} 万円/点・基準の料金 ${nf(it.base)} 円</p>
      <details class="more"><summary>ブランドと実績　${BR.b}</summary><div class="seg wide mkseg" role="group" aria-label="ブランド">${RENT_BRANDS[it.id].map((q, k) => `<button type="button" data-brand="${it.id}" data-v="${k}" aria-pressed="${k === rbi(S, it.id)}">${q.b}<small>${q.model}</small></button>`).join('')}</div>
      <div class="spec mk">${BR.b} ${BR.model}</div><div class="spec">${brStats(BR)}</div><div class="spec">${it.note}</div><div class="spec">${itemSeason(it.id)}</div>
      <div class="spec">${x ? `前日の貸出 ${nf(x.served)} 点 / 需要 ${nf(x.dem)} 点 / 在庫 ${nf(x.stock)} 点（稼働率 ${util}%${x.dem > x.stock ? '・品切れ' : ''}）` : ''}</div></details></div>`;
  }).join(''));
  const total = RENT_ITEMS.reduce((a, it) => a + rs.stock[it.id], 0);
  setHTML($('rentMaint'), `<div class="seg wide" role="group" aria-label="整備方針">${MAINT.map((m, i) => `<button type="button" data-maint="${i}" aria-pressed="${rs.maint === i}">${m.n}</button>`).join('')}</div>
    <p class="hint" style="margin-top:6px">${MAINT[rs.maint].txt} いまの在庫は計 ${nf(total)} 点で、整備費は 1 日およそ ${(total * MAINT[rs.maint].cost).toFixed(1)} 万円です。貸し出すたびに、道具の消耗費もかかります。</p>`);
  const lv = S.lv.rental, F = FAC.rental, g = tab === 'rent' && lv < F.max && !isSummer() ? facGain('rental') : null, wk = workOf(S, 'fac', 'rental');
  setHTML($('rentShop'), `<div class="f2-h"><div class="nm"><b>${F.names[lv]}</b><span class="lvn">Lv${lv}/${F.max}</span></div><span class="pips">${Array.from({ length: F.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span></div>${useHTML(facUse('rental'))}<div class="spec">${F.eff(lv)}</div>
    ${lv < F.max ? `<div class="spec">次：${F.names[lv + 1]}${VS}${F.eff(lv + 1)}</div>${gainHTML(g)}<button class="btn primary small" type="button" data-build="rental" ${S.money < F.cost[lv] || wk ? 'disabled' : ''} style="margin-top:6px">${wk ? `工事中（あと ${Math.max(1, wk.days)} 日）` : `拡張する ${nf(F.cost[lv])} 万円`}</button>` : '<div class="spec">最大です</div>'}
    <p class="hint" style="margin-top:6px">維持費 ${F.up} 万円/日 × Lv。${F.note}</p>`);
}
/* ---- 営業：つまみの真下に、その範囲ぜんぶの見立てを描く。値上げで「来場・利益・満足度」が別々の向きに動くのが見える ---- */
const CRV = { sg: '', C: {}, q: [], t: 0 }, CRVK = ['price', 'food', 'wkd', 'night', 'kids', 'park', 'lesson', 'lodgeP', 'hours', 'ad', 'groom', 'staff'];
function crvSig(k) { return `${S.season}|${S.day}|${S.phase}|${Object.entries(S.cfg).filter(e => e[0] !== k && !/^(pass|reserve|gprice)$/.test(e[0])).map(e => e[1]).join()}|${Object.values(S.lv).join()}|${S.lifts.map(l => l.type + l.spd + (l.on ? 1 : 0) + (l.cons ? 'c' : '')).join()}|${S.cdev ? S.cdev.map(d => d.st + d.f).join() : ''}`; }
function crvVals(k) { const d = CFG_DEF[k], p = PARAMS.find(x => x.id === k); if (p.t !== 'r') return p.opts.map((_, i) => i); if (k === 'hours') return [6, 7, 8, 9]; const N = k === 'price' ? 14 : 6; return Array.from({ length: N + 1 }, (_, i) => Math.round((d[0] + (d[1] - d[0]) * i / N) / p.step) * p.step); }
function crvRun() {   // 1 つずつ、手が空いたときに計算する（動かしている間はもたつかせない）
  clearTimeout(CRV.t); if (tab !== 'biz' || isSummer() || !S.lifts.length) return; const K = CRVK.filter(k => { const b = document.querySelector(`.prm[data-k="${k}"]`); return b && b.offsetParent && knobOK(S, k); });
  const nx = K.find(k => { const c = CRV.C[k]; return !c || c.sg !== crvSig(k); }); if (!nx) { K.forEach(crvDraw); return; }
  const sg = crvSig(nx), xs = crvVals(nx), pt = xs.map(v => { let r = null; try { r = probeYear(S, c => { c.cfg[nx] = v; c.cfg.auto = 0; }); } catch (e) { } return r && { x: v, V: r.V / r.n, P: r.P / r.n, s: r.sat }; }).filter(Boolean); CRV.C[nx] = { sg, pt }; crvDraw(nx); CRV.t = setTimeout(crvRun, 30);
}
function crvAt(pt, v, k) { let i = 1; while (i < pt.length - 1 && pt[i].x < v) i++; const a = pt[i - 1], b = pt[i], u = b.x > a.x ? clamp((v - a.x) / (b.x - a.x), 0, 1) : 0; return a[k] + (b[k] - a[k]) * u; }
function crvDraw(k) {
  const box = document.querySelector(`.prm[data-k="${k}"]`), c = CRV.C[k]; if (!box || !c) return; let el = box.querySelector('.crv'); if (!el) { el = document.createElement('div'); el.className = 'crv'; const a = box.querySelector('input[type="range"],.seg'); a.after(el); }
  const pt = c.pt, p = PARAMS.find(x => x.id === k), v = S.cfg[k] | 0; if (pt.length < 2) { setHTML(el, ''); return; }
  const rng = f => { const a = pt.map(q => q[f]); return [Math.min(...a), Math.max(...a)]; }, [p0, p1] = rng('P'), [v0, v1] = rng('V'), [s0, s1] = rng('s'), flat = p1 - p0 < 0.1 && v1 - v0 < 2 && s1 - s0 < 0.25; if (flat) { setHTML(el, '<p class="hint">いまの施設では、ここを動かしても差が出ません。</p>'); return; }
  if (p.t !== 'r') { const cur = pt.find(q => q.x === v) || pt[0], m = Math.max(0.5, ...pt.map(q => Math.abs(q.P - cur.P))); setHTML(el, `<div class="crv-o">${pt.map(q => `<div class="${q.x === v ? 'on' : ''}"><i class="dv"><b class="${q.P >= cur.P ? 'p' : 'm'}" style="width:${(Math.abs(q.P - cur.P) / m * 50).toFixed(0)}%"></b></i><small class="num">${q.x === v ? 'いま' : `利益 ${sgn(q.P - cur.P, 10)} 万円/日<br>満足度 ${sgn(q.s - cur.s, 10)}`}</small></div>`).join('')}</div>`); return; }
  const d = CFG_DEF[k], big = k === 'price', X = q => (q - d[0]) / (d[1] - d[0]) * 100, row = (f, lb, hh, cls, un, dg) => { const [a, b] = rng(f), sp = Math.max(b - a, f === 's' ? 2 : f === 'V' ? 12 : 0.6), mid = (a + b) / 2, y = q => hh - 3 - (q - (mid - sp / 2)) / sp * (hh - 6), now = crvAt(pt, v, f); return `<div class="crv-r ${cls}"><span>${lb}</span><div class="crv-g" style="height:${hh}px"><svg viewBox="0 0 100 ${hh}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pt.map(q => X(q.x).toFixed(1) + ',' + y(q[f]).toFixed(1)).join(' ')}"/></svg><i style="left:${X(v).toFixed(1)}%;top:${y(now).toFixed(1)}px"></i></div><b class="num">${f === 'V' ? nf(Math.round(now)) : now.toFixed(1)}<small>${un}</small></b></div>`; };
  setHTML(el, big ? row('V', '来場', 38, 'v', '人/日') + row('P', '利益', 52, 'p', '万円/日') + row('s', '満足度', 30, 's', '') : row('P', '利益', 26, 'p', '万円/日') + (s1 - s0 >= 0.25 ? row('s', '満足度', 20, 's', '') : ''));
}
function crvMark() { CRVK.forEach(k => { const c = CRV.C[k]; if (c && c.sg === crvSig(k)) crvDraw(k); }); }
/* ---- 経営 ---- */
function paceOf() {   // この日までに来ているはずの割合（休日と時期の重みつき）
  const N = seasonLength(S); let a = 0, b = 0; for (let d = 0; d < N; d++) { const f = dayInfo(dateOf(S, d)).f; b += f; if (d < S.day) a += f; } return b ? a / b : 0;
}
function goalRow(lb, now, tg, f, pace) {   // 目標の棒。縦の印は「きょうまでの目安」
  const ok = now >= tg, r = tg ? now / tg : 0, late = pace != null && !ok && r < pace * 0.92; return `<div class="gl${ok ? ' ok' : late ? ' late' : ''}"><div class="gl-h"><b>${lb}</b><span class="num"><strong>${f(now)}</strong> / ${f(tg)}</span></div><div class="gl-b"><i style="width:${clamp(r * 100, 0, 100).toFixed(1)}%"></i>${pace != null && pace > 0.01 && pace < 0.995 ? `<em style="left:${(pace * 100).toFixed(1)}%"></em>` : ''}</div>${pace != null && pace > 0.08 ? `<small>${ok ? '達成しました' : now <= 0 ? '目安より遅れています' : `この調子なら ${f(now / pace)}（目標の ${Math.round(now / pace / tg * 100)} %）`}</small>` : ok ? '<small>届いています</small>' : ''}</div>`;
}
function rankHTML() {
  const ri = rankInfo(S); let h = `<div class="rk"><div class="rk-n"><b>${esc(ri.name)}</b><span class="muted small">規模スコア <span class="num">${ri.score}</span>${ri.next ? ` / 次 <span class="num">${ri.next}</span>` : ''}</span></div><ol class="rk-l">${RANK_NAMES.map((nm, k) => `<li class="${k < ri.i ? 'on' : k === ri.i ? 'on now' : ''}"><i style="height:${10 + k * 6}px"></i><small>${esc(nm.replace('のスキー場', '').replace('スキー場', '').replace('の山岳リゾート', '').replace('のリゾート', '').replace('の大型', ''))}</small></li>`).join('')}</ol>`;
  if (ri.held) h += `<p class="hint warnt">規模は「${RANK_NAMES[ri.held.want]}」相当ですが、昇格には ${ri.held.miss.map(esc).join('、')} が必要です。</p>`;
  else if (ri.nx) h += `<p class="hint">次の「${esc(ri.nx.name)}」：${ri.nx.scoreOk ? '規模は十分' : `施設・輸送力を増強（あと ${ri.nx.score - ri.score}）`}${ri.nx.miss.length ? ' ／ 条件：' + ri.nx.miss.map(esc).join('、') : ''}</p>`; else h += `<p class="hint">最高ランクに到達しています。</p>`;
  return h + `<p class="hint">昇格すると開発ポイント+2・評判+1。ランクはスポンサーや大会の条件にもなります。</p></div>`;
}
function segHTML() {
  const sg = segMix(S), C = ['var(--cat-1)', 'var(--cat-2)', 'var(--cat-3)', 'var(--muted)']; let h = `<div class="sgm">${SEGS.map((g, i) => `<div style="flex:${Math.max(0.04, sg.sh[g.id])};background:${C[i % 4]}"></div>`).join('')}</div>`;
  h += SEGS.map((g, i) => { const a = sg.aff[g.id], p = Math.round((a - 1) * 100); return `<div class="seg-row s2"><span class="sn"><i style="background:${C[i % 4]}"></i>${g.name}</span><span class="sp num">${Math.round(sg.sh[g.id] * 100)}%</span><i class="dv"><b class="${p >= 0 ? 'p' : 'm'}" style="width:${clamp(Math.abs(p) / 40 * 50, 1, 50).toFixed(0)}%"></b></i><span class="sa num ${p > 0 ? 'up' : p < 0 ? 'dn' : ''}">${sgn(p)}%</span></div>`; }).join('');
  return `<h3 class="h">客層（来場者の構成）</h3><div class="card">${h}<p class="hint" style="margin-top:6px">右の％は、その客層の「受けの良さ」。全体の集客は ${sg.mult >= 1 ? '+' : '−'}${Math.abs(Math.round((sg.mult - 1) * 100))}% です。ファミリーはスクール・食堂、若者はナイター・コース・ショップ、上級者はコース・整備・高速リフト、海外客は宿泊・温泉・ショップに反応します。</p></div>`;
}
/* 研究の図：左から 基本 → 路線（どちらか 1 つ）→ 上級。前提のある研究は線でつなぐ */
const TMAP = [['雪づくり', ['gun'], ['factory', 'powder'], []], ['索道', ['cable'], [], ['cable2']], ['', ['maint'], [], ['auto']], ['売り方', ['web'], ['dyn2', 'passplus'], ['pass2']], ['客層', ['fam'], ['mass', 'lux'], []], ['', ['lang'], [], ['intl']], ['夜と朝', [], ['nfest', 'dawn'], []], ['通年', ['green'], [], ['yearround']], ['運営', ['ai', 'safe', 'eco'], [], []]];
let techSel = null;
function techState(t) { return techOn(S, t.id) ? 'on' : t.ex && TECHS.some(x => x.ex === t.ex && x.id !== t.id && techOn(S, x.id)) ? 'x' : (t.need && !techOn(S, t.need)) || (t.rank && rankInfo(S).i < t.rank) ? 'lock' : S.rp >= t.rp && S.money >= t.cost ? 'can' : 'wait'; }
function techMap() {
  if (!techSel || !techOf(techSel)) techSel = (TECHS.find(t => techState(t) === 'can') || TECHS.find(t => !techOn(S, t.id)) || TECHS[0]).id;
  const nd = id => { const t = techOf(id); if (!t) return ''; const st = techState(t); return `<button type="button" class="tn ${st}${techSel === id ? ' sel' : ''}${t.need ? ' nd' : ''}" data-tsel="${id}" aria-pressed="${techSel === id}"><b>${esc(t.name.replace(/（.*$/, ''))}</b><small class="num">${st === 'on' ? '導入済み' : st === 'x' ? 'ほかを選択' : t.rp + ' pt'}</small></button>`; };
  const known = new Set(TMAP.flatMap(r => [...r[1], ...r[2], ...r[3]])), rest = TECHS.filter(t => !known.has(t.id)).map(t => t.id);
  const rows = TMAP.concat(rest.length ? [['ほか', rest, [], []]] : []).map(r => { const far = !r[2].length && r[3].some(id => techOf(id) && techOf(id).need); return `<div class="tr${far ? ' far' : ''}${r[1].length > 1 ? ' w3' : ''}"><span class="tr-l">${r[0]}</span><div class="tr-a">${r[1].map(nd).join('')}</div>${r[1].length > 1 ? '' : `<div class="tr-b${r[2].length ? ' or' : ''}">${r[2].map(nd).join('')}</div><div class="tr-c">${r[3].map(nd).join('')}</div>`}</div>`; }).join('');
  return `<div class="tm2"><div class="tmap"><div class="tr th"><span></span><div>基本</div><div>経営の路線（どちらか 1 つ）</div><div>上級</div></div>${rows}</div><div class="td"><div class="lb">選んだ研究</div>${techCard(techOf(techSel))}<p class="hint">経営の路線は規模「${RANK_NAMES[1]}」から。同じ組のもう一方は、選ぶと使えなくなります。</p></div></div>`;
}
function researchHTML() {
  const done = TECHS.filter(t => techOn(S, t.id)).length;
  let h = `<h3 class="h">研究・開発 <span class="muted small">開発ポイント <b class="num">${S.rp}</b>　導入 ${done} / ${TECHS.length}</span></h3>` + techMap();
  h += `<h3 class="h">開発ポイントの使い道 <span class="muted small">毎シーズン 1 回ずつ</span></h3><div class="stack">` + RPACTS.map(a => { const dn = rpOn(S, a.id), c = a.cost ? a.cost(S) : 0, ok = !dn && S.rp >= a.rp && S.money >= c;
    return `<div class="card mg"><div class="mg-h"><b>${a.name}</b><span class="num muted">${a.rp}pt${c ? VS + nf(c) + ' 万円' : ''}</span></div><div class="spec">${a.desc}</div><button class="btn small primary" type="button" data-mg="rpact:${a.id}" ${ok ? '' : 'disabled'}>${dn ? '今季は実施済み' : S.rp < a.rp ? 'ポイント不足' : S.money < c ? '資金不足' : '実施する'}</button></div>`; }).join('') + `</div>`;
  const base = TECHS.filter(t => !t.ex && !t.rank), adv = TECHS.filter(t => !t.ex && t.rank);
  h += `<details class="more"><summary>研究を一覧で見る</summary><h3 class="h">基本の研究</h3><div class="stack">${base.map(techCard).join('')}</div><h3 class="h">経営の路線 <span class="muted small">各組どちらか 1つ・規模「${RANK_NAMES[1]}」から</span></h3>${Object.keys(TECH_EX).map(k => `<div class="h" style="margin:10px 0 4px;font-size:13px">${TECH_EX[k]}</div><div class="stack">${TECHS.filter(t => t.ex === k).map(techCard).join('')}</div>`).join('')}<h3 class="h">上級の研究</h3><div class="stack">${adv.map(techCard).join('')}</div></details>`;
  return h + `<p class="hint">開発ポイントはシーズン終了時（達成した目標の数）、規模ランクの昇格、この立地の星で増えます。</p>`;
}
$('panel').addEventListener('click', e => { if (e.target.closest('[data-cradd]')) { const q = $('fac-course'); if (q) { q.scrollIntoView({ block: 'center' }); const b = q.querySelector('button'); if (b) b.focus({ preventScroll: true }); } return; } const c = e.target.closest('[data-crsel]'); if (c) { VCRS.i = +c.dataset.crsel; const svg = c.tagName !== 'BUTTON'; renderCrs(); const f = document.querySelector(`#tab-crs ${svg ? 'g' : 'button'}[data-crsel="${VCRS.i}"]`); if (f) f.focus({ preventScroll: true }); if (!svg && innerWidth < 620) { const d = document.querySelector('#tab-crs .cr2 .crs'); if (d) d.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } return; }
  const t = e.target.closest('[data-tsel]'); if (t) { techSel = t.dataset.tsel; const y = $('panel').scrollTop; renderMgmt(); $('panel').scrollTop = y; const f = document.querySelector(`[data-tsel="${techSel}"]`); if (f) f.focus({ preventScroll: true }); if (innerWidth < 620) { const d = document.querySelector('#mgmt .td'); if (d) d.scrollIntoView({ block: 'nearest', behavior: 'auto' }); } } });
$('panel').addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const c = e.target.closest && e.target.closest('g[data-crsel]'); if (c) { e.preventDefault(); c.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-gd]'); if (!b) return; const q = document.querySelector(`.tabs button[data-tab="${b.dataset.gd}"]`); if (q) q.click(); });
$('tab-biz').addEventListener('toggle', () => { clearTimeout(CRV.t); CRV.t = setTimeout(crvRun, 60); }, true);
