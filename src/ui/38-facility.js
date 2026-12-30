/* ================= Ver2：施設と索道の札。文字の羅列をやめ、「いまの詰まり具合」「次の段」「足したらどうなるか」を図でそろえる ================= */
let facSort = 'kind', prbC = {};
function prb(key, mut) { const sg = `${S.season}|${S.day}|${S.phase}|${S.cfg.price}|${S.cfg.hours}|${S.cfg.staff}|${Object.values(S.lv).join()}|${S.lifts.map(l => l.type + l.spd + (l.on ? 1 : 0) + (l.cons ? 'c' : '')).join()}`; if (prbC.sg !== sg) prbC = { sg }; if (!(key in prbC)) { try { prbC[key] = probeYear(S, mut); } catch (e) { prbC[key] = null; } } return prbC[key]; }
function facGain(id) { const l = lvOf(S, id); if (l >= fmax(S, id) || !S.lifts.length) return null; const a = prb('base'), b = prb('f:' + id, c => { c.lv[id] = l + 1; if (c.fb) delete c.fb[id]; if (id === 'rental') RENT_ITEMS.forEach(it => { c.rental.stock[it.id] = Math.round(c.rental.stock[it.id] * 1.4); }); }); if (!a || !b) return null; const P = b.P - a.P, V = (b.V - a.V) / a.n * (112 / a.n) / (112 / a.n), c = FAC[id].cost[l]; return { V, P, sat: b.sat - a.sat, y: P > 0 ? c / P : 99, c }; }
function facUse(id) {   // どれだけ使われているか（前の日の結果から）
  const l = lvOf(S, id), r = S.last && S.last.open && !S.last.green ? S.last : null; if (!l && id !== 'parking') return null; if (!r) return null;
  if (id === 'parking') return ['受け入れ', Math.min(r.D, FAC.parking.val[l]), FAC.parking.val[l], '人'];
  if (id === 'restaurant') { const cap = FAC.restaurant.cap[l], pr = FAC.restaurant.val[l] * S.cfg.food / 100 * prodFx(S, 'food'); return ['食堂の席', pr > 0 ? Math.min(cap, r.rev.food / pr) : 0, cap, '食']; }
  if (id === 'rental') return ['受付', r.rent.acc, FAC.rental.proc[l], '人'];
  if (id === 'lodge') return ['客室', r.guests, FAC.lodge.val[l], '人'];
  if (id === 'groomer') { const n = groomNeedHa(S, true), h = (GR_M[l] || 0) * GR_HA; return ['一晩の圧雪', Math.min(n, h * 1.4), h, 'ha']; }
  if (id === 'snowgun') return ['造雪が要る日', S.depth < 60 ? 1 : S.depth < 100 ? 0.5 : 0.05, 1, '']; return null;
}
function useHTML(u) { if (!u) return ''; const f = u[2] ? u[1] / u[2] : 0, c = f >= 0.97 ? 'full' : f >= 0.75 ? 'hot' : ''; return `<div class="use ${c}"><span>${u[0]}</span><i><b style="width:${(clamp(f, 0.02, 1) * 100).toFixed(0)}%"></b></i><span class="num">${u[3] ? `${nf(Math.round(u[1]))} / ${nf(u[2])} ${u[3]}` : f > 0.8 ? '高い' : f > 0.3 ? 'ふつう' : '低い'}</span></div>`; }
function gainHTML(g) { if (!g) return ''; const s = (v, d) => (v >= 0 ? '+' : '−') + nf(Math.abs(Math.round(v * d) / d)), Y = g.y; return `<div class="gn"><div><small>来場</small><b class="num ${g.V > 0.5 ? 'up' : ''}">${s(g.V, 1)}</b><small>人/日</small></div><div><small>1 期の利益</small><b class="num ${g.P > 0 ? 'up' : 'dn'}">${s(g.P, 1)}</b><small>万円</small></div><div class="gn-y"><small>回収</small><b class="num">${Y > 30 ? '—' : Y < 1 ? '1' : (Math.round(Y * 10) / 10)}</b><small>${Y > 30 ? '見込めない' : Y < 1 ? '期以内' : '期'}</small></div><i class="gn-b"><b style="width:${Y > 30 ? 0 : clamp(100 - Y / 15 * 100, 4, 100).toFixed(0)}%" class="${Y <= 5 ? 'up' : Y <= 12 ? '' : 'dn'}"></b></i></div>`; }
function buildFac() {
  $('facs').innerHTML = FACTAB.map(id => { const F = FAC[id]; return `<div class="card fac f2" id="fac-${id}"><div class="f2-p" data-r="art"></div><div class="f2-h"><div class="bd" aria-hidden="true">${pic(FPIC[id], 24)}</div><div class="nm"><b>${F.name}</b><span class="lvn" data-r="lvn"></span></div><span class="pips" data-r="pips"></span></div>
    <div data-r="use"></div><div class="ef" data-r="ef"></div><div data-r="gain"></div>
    <div class="f2-a"><button class="btn primary buy" type="button" data-build="${id}" data-r="buy"></button>${id === 'course' ? '<button class="btn small alt" type="button" data-build="course" data-r="alt">おまかせで増設</button>' : ''}</div>
    <details class="more"><summary>くわしく</summary><div class="nt" data-r="nt"></div></details></div>`; }).join('');
  { const cc = $('fac-course'), cp = $('tab-crs'); if (cc && cp) cp.insertBefore(cc, $('crsList').nextSibling); }
  if (!$('synBox')) { const d = document.createElement('div'); d.id = 'synBox'; d.className = 'synbox'; $('facs').after(d); }
  if (!$('facBar')) { const d = document.createElement('div'); d.id = 'facBar'; d.className = 'facbar'; $('facs').before(d); d.addEventListener('click', e => { const b = e.target.closest('button[data-fs]'); if (!b) return; facSort = b.dataset.fs; updateFac(); }); }
}
function updateFac() {
  setHTML($('synBox'), synHTML()); const G = {}; const show = tab === 'fac' || tab === 'crs'; if (show && !isSummer()) FACTAB.forEach(id => { if (tab === 'crs' && id !== 'course') return; G[id] = facGain(id); });
  if (tab === 'fac') { const tb = lostTop(S.last && S.last.lost, 30)[0]; setHTML($('facBar'), `<div class="seg" role="group" aria-label="並べ方"><button type="button" data-fs="kind" aria-pressed="${facSort === 'kind'}">種類の順</button><button type="button" data-fs="pay" aria-pressed="${facSort === 'pay'}">回収の早い順</button></div><p class="hint">${tb && tb === 'park' ? `前の日は、駐車場に入れず約 ${nf(S.last.lost.park)} 人が帰りました。` : ''}数字は、平日と土曜・晴れと雪の代表の日で「1 段足したら」を計算した見立てです。</p>`); }
  FACTAB.forEach(id => {
    const F = FAC[id], l = S.lv[id], root = $('fac-' + id), q = k => root.querySelector(`[data-r="${k}"]`), mx = fmax(S, id); let nm = F.names[l]; if (id === 'course') nm += ' ' + Array.from({ length: l }, (_, i) => `<i class="dot ${i < 5 ? gradeOf(i) : ['g', 'r', 'k'][i % 3]}"></i>`).join('');
    { const wk0 = workOf(S, id === 'course' ? 'course' : 'fac', id === 'course' ? 'course' : id); setHTML(q('art'), facArt(id, l) + `<span class="lvb num">${l >= mx ? '最大' : `${l}<small>段</small>`}</span>` + (wk0 ? '<span class="wkb">工事中</span>' : '')); root.classList.toggle('mx', l >= mx); } setHTML(q('lvn'), nm); setHTML(q('pips'), Array.from({ length: mx }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')); setHTML(q('use'), useHTML(facUse(id)));
    setHTML(q('ef'), l < mx ? `<div><small>いま</small><span>${F.eff(l)}</span></div><div><small>次の段</small><span><b>${F.names[l + 1].replace(/（.*$/, '')}</b><br>${F.eff(l + 1)}</span></div>` : `<div><small>いま</small><span>${F.eff(l)}（最大）</span></div>`);
    setHTML(q('gain'), l < mx && G[id] ? gainHTML(G[id]) : '');
    setHTML(q('nt'), `${F.note}<br>維持費 ${F.up} 万円/日 × 段${l < mx ? `<br>次の段：${F.names[l + 1]}` : ''}${id === 'lights' ? '<br>ナイターは営業後の夜の営業（ナイター券）。ゲレンデの絵では夕方に灯りがともります。' : ''}`);
    const b = q('buy'), wk = workOf(S, id === 'course' ? 'course' : 'fac', id === 'course' ? 'course' : id), alt = q('alt'); if (alt) alt.hidden = l >= 5 || !!wk;
    if (id === 'course') { if (l < 5) { b.removeAttribute('data-build'); b.dataset.draw = '1'; } else { b.dataset.build = 'course'; delete b.dataset.draw; } }
    if (l >= mx) { b.disabled = true; setHTML(b, '最大'); } else if (wk) { b.disabled = true; setHTML(b, `工事中<small>あと${Math.max(1, wk.days)} 日</small>`); }
    else { const c = F.cost[l], sh = Math.ceil(c - S.money); b.disabled = S.money < c; setHTML(b, sh > 0 ? `資金があと ${fmtM(sh)}足りません<small>${fmtM(c)}</small>` : id === 'course' ? `引いて増やす<small>${fmtM(c)}</small>` : `増強する<small>${fmtM(c)}・${offSeason(S) ? 'すぐ' : facDays(l) + ' 日'}</small>`); }
    root.style.order = facSort === 'pay' && id !== 'course' ? String(G[id] ? Math.round(G[id].y * 10) : 9999) : '';
  });
}
/* ---- 索道 ---- */
const MAXH = () => Math.max(...LIFT_ORDER.map(k => LIFT_TYPES[k].hourly));
function barRow(l, v, mx, t, c) { return `<div class="lb-r ${c || ''}"><span>${l}</span><i><b style="width:${clamp(v / mx * 100, 2, 100).toFixed(0)}%"></b></i><span class="num">${t}</span></div>`; }
function renderLifts() {
  const hr = S.cfg.hours, run = S.lifts.filter(l => l.on && l.down <= 0), cap = liftCap(S, false), ld = S.last && !S.last.green ? S.last : null, hourly = run.reduce((a, l) => a + LIFT_TYPES[l.type].hourly * lmk(l).cap * SPD[l.spd].cap, 0), MH = MAXH(), W = V65.W || {};
  setHTML($('liftSum'), `<div class="ls2"><div><small>運転中</small><b class="num">${run.length}</b> / ${S.lifts.length} 本</div><div><small>毎時</small><b class="num">${nf(hourly)}</b> 人</div><div><small>1 日の輸送力</small><b class="num">${nf(cap)}</b> 人</div></div>${ld && ld.open && cap ? barRow('前日の需要', ld.D, Math.max(cap, ld.D) * 1.02, `${nf(ld.D)} 人（輸送力の ${ld.ratio.toFixed(2)} 倍）`, ld.ratio > 1.05 ? 'bad' : '') : ''}
    <p class="hint">営業 ${hr} 時間（9:00〜${9 + hr}:00）、1 人が 1 日に約 ${RIDES} 回乗る想定。駐車場などの受入上限は ${nf(FAC.parking.val[S.lv.parking])} 人/日。索道は最大 ${liftMax(S)} 本、コースは最大 ${CRS_N[fmax(S, 'course')]} 本まで。</p>`);
  setHTML($('liftList'), S.lifts.map(l => {
    const T = LIFT_TYPES[l.type], sp = liftSpec(l), age = l.age | 0, st = l.cons ? ['off', `工事中（あと ${l.down} 日）`] : l.down > 0 ? ['down', `故障中（あと ${l.down} 日）`] : l.on ? ['on', '運転中'] : ['off', '停止中'], back = -Math.round(liftCost(l.type, l.mk) * dfOf(S).rem), M = lmk(l), up = liftUp(S, l);
    return `<div class="card lift l2"><div class="f2-p">${liftArt(l.type, l.down > 0 ? 'bad' : '')}</div><div class="lift-h"><span class="lno num">${l.id}</span><div class="nm"><b>${esc(T.name)}</b><small>${M.mk} ${M.model}</small></div><span class="st ${st[0]}">${st[1]}</span></div>
      ${barRow('毎時の輸送', T.hourly * M.cap * SPD[l.spd].cap, MH, `${nf(Math.round(T.hourly * M.cap * SPD[l.spd].cap))} 人`)}${barRow('築年数', age, 40, `${age} 年`, age >= 20 ? 'bad' : age > 10 ? 'warn' : '')}${barRow('故障のしやすさ', M.bm * liftAgeF(l) * SPD[l.spd].brk / 0.004, 3, `×${(M.bm * liftAgeF(l) * SPD[l.spd].brk / 0.004).toFixed(2)}`, M.bm * liftAgeF(l) > 1.5 ? 'bad' : '')}
      <div class="lift-c"><div class="seg adv" role="group" aria-label="運転速度">${SPD.map((x, i) => `<button type="button" data-lift="${l.id}" data-do="spd" data-v="${i}" aria-pressed="${l.spd === i}" title="${esc(x.txt)}">${x.n}</button>`).join('')}</div><button class="btn small" type="button" data-lift="${l.id}" data-do="toggle">${l.on ? '運転を止める' : '運転する'}</button><button class="btn small" type="button" data-lift="${l.id}" data-do="rpl" ${l.cons ? 'disabled' : ''}>更新・架け替え</button></div>
      <details class="more"><summary>くわしく・撤去など</summary>${age > 10 ? `<p class="hint">老朽化で故障しやすさ ×${liftAgeF(l).toFixed(2)}。</p>` : ''}${M.feat ? `<p class="hint mkf">${M.feat}</p>` : ''}<div class="spec adv">${mkStats(M)}</div>${liftFacts(T, M, hr, up, sp.nominal)}<p class="hint">${T.desc}${M.note}</p><p class="hint adv">${SPD[l.spd].n}：${SPD[l.spd].txt}</p>
      <div class="lift-c"><button class="btn small" type="button" data-lift="${l.id}" data-do="route" ${l.cons ? 'disabled' : ''}>ルートを引き直す</button><button class="btn small" type="button" data-lift="${l.id}" data-do="remove" ${S.lifts.length <= 1 ? 'disabled' : ''}>撤去 ${back >= 0 ? '払戻' : '費用'} ${fmtM(Math.abs(back))}</button></div></details></div>`;
  }).join(''));
  const MC = Math.max(...LIFT_ORDER.map(k => liftCost(k, 0)));
  setHTML($('liftNew'), LIFT_ORDER.map(k => {
    const T = LIFT_TYPES[k], full = S.lifts.length >= liftMax(S), A = LIFT_MAKERS[k], mi = Math.min(newMk[k] | 0, A.length - 1), M = A[mi], cost = liftCost(k, mi), locked = !!(LIFT_REQ[k] && !techOn(S, LIFT_REQ[k])), poor = S.money < cost * 0.7;
    return `<div class="card lift l2"><div class="f2-p">${liftArt(k)}</div><div class="lift-h"><div class="nm"><b>${T.name}</b><small>${T.seats}</small></div><span class="num pr">${fmtM(cost)}</span></div>
      <div class="seg wide mkseg adv" style="--mk:${mkN(A.length)}" role="group" aria-label="メーカー">${A.map((x, n) => `<button type="button" data-mkp="${k}" data-v="${n}" aria-pressed="${n === mi}">${x.mk}<small>${x.model}</small></button>`).join('')}</div>
      ${barRow('毎時の輸送', T.hourly * M.cap, MH, `${nf(Math.round(T.hourly * M.cap))} 人`)}${barRow('建設費', cost, MC, `${fmtM(cost)}`)}${barRow('故障のしやすさ', M.bm / 0.7, 3, `×${M.bm.toFixed(2)}`)}
      ${M.used ? `<p class="hint"><b class="agew">中古・築 ${M.used} 年</b></p>` : ''}<button class="btn primary small" type="button" data-newlift="${k}" ${full || locked || poor ? 'disabled' : ''}>${locked ? '要研究：' + esc(techOf(LIFT_REQ[k]).name) : full ? '本数が上限です' : poor ? '資金が足りません' : '線を引いて新設する'}</button>
      <details class="more"><summary>くわしく</summary>${M.feat ? `<p class="hint mkf">${M.feat}</p>` : ''}<div class="spec adv">${mkStats(M)}</div>${liftFacts(T, M, hr, T.up * M.um, T.hourly * M.cap * hr / RIDES)}<p class="hint">${T.desc}${M.note}</p></details></div>`;
  }).join(''));
}
