/* ================= Ver2 α9：運行状況板の手応え =================
   営業の計算には触らない。飾りは足さず、スキー場にある現物で返す。
   めくれる数字（駅の案内板）／銘板（できあがり）／無線（できごと）／判子と日付印（日報・記念印帳） */
var FUN = { S: null, snap: null, q: [], cur: null, m: null, ready: false, t: 0 };
const GSTEP = {
  v: [200, 400, 600, 800, 1000, 1300, 1600, 2000, 2500, 3000, 4000, 5000, 6500, 8000, 10000, 15000, 20000],
  s: [3, 5, 7, 10, 14, 21, 30, 45, 60, 90], h: [1, 3, 5, 10, 20, 30, 50, 80], r: [30, 40, 50, 60, 70, 80, 90, 100], k: [1, 2, 3, 4, 5, 6], b: [1, 3, 6, 10, 15, 21, 28, 36]
};
const GN2 = { v: ['にぎわい', n => `1 日に ${nf(n)} 人を迎える`, 'biz'], s: ['連続黒字', n => `黒字を ${n} 日つづける`, 'biz'], h: ['雪読み', n => n === 1 ? '夜の雪の読みを当てる' : `雪の読みを ${n} 回当てる`, 'sky'], r: ['評判', n => `評判を ${n} にする`, 'log'], k: ['昇格', n => `「${RANK_NAMES[n]}」に昇格する`, 'mgmt'], b: ['工事', n => n === 1 ? '施設かコースを 1 つ増やす' : `施設とコースを合わせて ${n} 段増やす`, 'fac'] };
const funLvSum = s => ORDER.reduce((a, id) => a + lvOf(s, id), 0);
function funStreak(s) { let n = 0; const H = s.hist || []; for (let i = H.length - 1; i >= 0; i--) { if (!H[i].open) continue; if (H[i].p > 0) n++; else break; } return n; }
function funNow(s) { return { v: Math.max(s.fun ? s.fun.v : 0, ...(s.hist || []).map(h => h.v || 0)), s: funStreak(s), h: (s.skyS && s.skyS.hit) | 0, r: Math.round(s.rep), k: rankInfo(s).i, b: funLvSum(s) - (s.fun ? s.fun.l0 : funLvSum(s)) }; }
function funEnsure(s) {
  if (s.fun && s.fun.base) return; const past = Math.max(0, ...(s.history || []).map(h => h.best || 0), ...(s.hist || []).map(h => h.v || 0)); s.fun = { v: past, l0: funLvSum(s), done: {}, base: null };
  const n = funNow(s); s.fun.base = { v: n.v, s: n.s, h: n.h, r: n.r, k: n.k, b: 0 };   // 途中のセーブでは、すでに越えた段は数えない
}
function funNext(s, k) { return GSTEP[k].find(x => !s.fun.done[k + x] && x > s.fun.base[k]); }
function funGoals(s) {
  const N = funNow(s), mk = k => { const to = funNext(s, k); if (to == null) return null; let now = N[k], a = 0, z = to, lb = `${nf(now)} / ${nf(to)}`; if (k === 'k') { const ri = rankInfo(s); if (!ri.nx || ri.nx.i !== to) return null; now = ri.score; z = ri.nx.score; lb = ri.nx.scoreOk && ri.nx.miss.length ? '条件あり' : `規模 ${ri.score} / ${ri.nx.score}`; } else if (k === 'r') a = Math.min(now, to - 10); return { k, to, t: GN2[k][1](to), f: clamp((now - a) / (z - a || 1), 0, 1), lb, go: GN2[k][2] }; };
  const pick = (...ks) => ks.map(mk).filter(Boolean).sort((p, q) => q.f - p.f); if (s.phase === 'pre') return [mk('b'), mk('k'), mk('r')].filter(Boolean).slice(0, 3);
  const A = [mk('v'), mk('h')].filter(Boolean), B = pick('b', 's', 'r', 'k'); return A.concat(B).slice(0, 3);
}
function funTick() {   // 越えた目標は記念印帳へ
  const s = S; if (!s || s.demo || s.phase === 'over') return; funEnsure(s); const N = funNow(s); s.fun.v = N.v; const got = [];
  Object.keys(GSTEP).forEach(k => GSTEP[k].forEach(x => { if (x > s.fun.base[k] && !s.fun.done[k + x] && N[k] >= x) { s.fun.done[k + x] = [s.season, s.last ? s.last.label : '開幕前']; got.push([k, x]); } }));
  got.filter(g => g[0] !== 'k').slice(0, 2).forEach(([k, x]) => plate({ k: '目標達成', t: GN2[k][1](x), sub: '記念印帳に印を押しました', ink: inkSVG(k, x, s.fun.done[k + x], 76), snd: 'stamp', act: ['stamps', '印帳を開く'] }));
}
/* ---------- 朱肉の判子と日付印 ---------- */
const ink = q => `<filter id="ink${q}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="${q + 3}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="${q * 7 + 5}"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -4.5 3.75"/><feComposite in="d" operator="in"/></filter>`;   // 朱肉のかすれ。印ごとに種を変える
function hanko(t, sz) { return `<svg class="hanko" viewBox="0 0 100 100" width="${sz || 92}" height="${sz || 92}" role="img" aria-label="この日の評価：${t}"><defs>${ink(1)}</defs><g filter="url(#ink1)" fill="none" stroke="#c4281c"><rect x="6" y="6" width="88" height="88" stroke-width="6"/><text x="50" y="45" text-anchor="middle" font-family="var(--f-body)" font-weight="900" font-size="40" fill="#c4281c" stroke="none">${[...t][0]}</text><text x="50" y="86" text-anchor="middle" font-family="var(--f-body)" font-weight="900" font-size="40" fill="#c4281c" stroke="none">${[...t][1]}</text></g></svg>`; }
function inkSVG(k, n, d, sz) {   // 風景印ふうの日付印：上に題、中に日付、下に数
  const day = d ? String(d[1]).replace(/\(.*$/, '') : '', lb = k === 'k' ? RANK_NAMES[n].replace(/の.*|スキー場|ゲレンデ/g, '').slice(0, 5) : nf(n) + { v: ' 人', s: ' 日', h: ' 回', r: '', b: ' 段' }[k];
  const q = 2 + (n * 13 + k.charCodeAt(0)) % 89; return `<svg viewBox="0 0 100 100" width="${sz || 84}" height="${sz || 84}" role="img" aria-label="${esc(GN2[k][1](n))}"><defs>${ink(q)}</defs><g filter="url(#ink${q})" fill="none" stroke="#c4281c"><circle cx="50" cy="50" r="45" stroke-width="3"/><circle cx="50" cy="50" r="40" stroke-width="1.2"/><path d="M12 38H88M12 62H88" stroke-width="2"/><g fill="#c4281c" stroke="none" text-anchor="middle" font-family="var(--f-body)" font-weight="700"><text x="50" y="30" font-size="13">${GN2[k][0]}</text><text x="50" y="56" font-size="${day.length > 5 ? 13 : 17}" font-family="var(--f-num)">${day}</text><text x="50" y="79" font-size="${lb.length > 6 ? 12 : 15}">${lb}</text></g></g></svg>`;
}
function showStamps() {
  const f = S.fun, n = Object.keys(f.done).length; let h = '';
  Object.keys(GSTEP).forEach(k => { const L = GSTEP[k].filter(x => x > f.base[k]), D = L.filter(x => f.done[k + x]), nx = L.find(x => !f.done[k + x]); if (!L.length) return; h += `<tr><th>${GN2[k][0]}</th><td>${D.map(x => `<span title="${esc(GN2[k][1](x))}（第 ${f.done[k + x][0]} 期）">${inkSVG(k, x, f.done[k + x], 78)}</span>`).join('')}${nx ? `<span class="nx"><small>つぎ</small>${esc(GN2[k][1](nx))}</span>` : ''}</td></tr>`; });
  sheet.innerHTML = `<div class="paper stb"><div class="np-top"><span class="np-k">記念印帳</span><span class="np-d">${esc(S.name)}　${n} 印</span></div><table>${h}</table><div class="np-act"><span class="sp"></span><button class="btn" type="button" data-act="close">閉じる</button></div></div>`; sheet.classList.add('wide'); openModal();
}
/* ---------- 銘板：できあがり・昇格・達成 ---------- */
function plate(o) { if (typeof FT !== 'undefined' && FT.on) return; FUN.q.push(o); if (FUN.q.length > 3) FUN.q.splice(0, FUN.q.length - 3); }
function plateRun() {
  const el = $('plate'); if (!el || !S) return; const c = $('app').classList, off = modalOpen() || (ciOn() && c.contains('open')) || !$('start').hidden || ['riding', 'photo', 'drawing', 'intro'].some(k => c.contains(k));
  if (FUN.cur) { if (performance.now() > FUN.cur.t && !el.matches(':hover,:focus-within') || off) { FUN.cur = null; el.hidden = true; } return; } if (off || !FUN.q.length) return;
  const o = FUN.q.shift(), look = o.look && window.G3PC && G3PC.on && bxOn(); el.innerHTML = `<div class="pl">${o.ink ? `<span class="pl-i">${o.ink}</span>` : ''}<div class="pl-t"><small>${o.k}</small><b>${esc(o.t)}</b>${o.sub ? `<span>${esc(o.sub)}</span>` : ''}</div>${look ? `<button type="button" class="btn small" data-look="${o.look}">見に行く</button>` : o.act ? `<button type="button" class="btn small" data-pl="${o.act[0]}">${o.act[1]}</button>` : ''}<i></i><i></i><i></i><i></i></div>`;
  { const w = $('panel').getBoundingClientRect(), x = bxOn() ? (winClosed ? 72 : Math.min(w.right, innerWidth - 480)) : 0; el.style.left = Math.round(x) + 'px'; }
  el.hidden = false; FUN.cur = { t: performance.now() + (look ? 9000 : playing && speed <= 5 ? 2200 : 5200) }; sfx(o.snd || 'done');
}
function funDiff() {   // 前に描いたときと見比べて、できあがった物を知らせる
  const s = S, ri = rankInfo(s), sn = { lv: Object.assign({}, s.lv), co: nCourses(s), lf: {}, rk: ri.i }; s.lifts.forEach(l => { sn.lf[l.id] = l.cons ? 1 : 0; }); const p = FUN.S === s ? FUN.snap : null; FUN.S = s; FUN.snap = sn; if (!p || s.demo) return;
  ORDER.forEach(id => { if (id === 'course') return; const a = p.lv[id] | 0, b = sn.lv[id] | 0; if (b > a) plate({ k: a ? `${b} 段目 完成` : '開業', t: FAC[id].names[b].replace(/（.*$/, ''), sub: FAC[id].name, look: 'fac:' + id }); });
  if (sn.co > p.co) plate({ k: '開通', t: `コース ${sn.co}`, sub: '初滑りの客が並んでいます', look: 'course:' + (sn.co - 1) });
  s.lifts.forEach(l => { const a = p.lf[l.id]; if (a === 1 && !l.cons || a == null && !l.cons) plate({ k: '索道 竣工', t: `${l.id} 番 ${liftName(s, l)}`, sub: `${lmk(l).mk} ${lmk(l).model}`, look: 'lift:' + l.id }); });
  if (sn.rk > p.rk) plate({ k: '看板を掛け替えました', t: RANK_NAMES[sn.rk], sub: s.name, snd: 'chime' });
}
function lookAt(v) { const [t, id] = v.split(':'); if (!window.G3PC || !G3PC.on) return; if (!G3PC.look({ t, id: t === 'fac' ? id : +id }, bxOn() && !winClosed)) toast('いまの 3D には、まだ姿がありません'); }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-look],[data-pl]'); if (!b || !S) return; if (b.dataset.look) { lookAt(b.dataset.look); if (b.closest('#plate')) FUN.cur && (FUN.cur.t = 0, b.blur()); } else { FUN.cur && (FUN.cur.t = 0); showStamps(); } });
/* ---------- めくれる数字 ---------- */
function flap(el, txt, anim) {
  if (!el) return; let b = el.nextElementSibling; if (!b || !b.classList.contains('flp')) { b = document.createElement('span'); b.className = 'flp'; b.setAttribute('aria-hidden', 'true'); el.after(b); el.classList.add('sr'); } if (b._t === txt) return; b._t = txt;
  const ch = [...txt], key = ch.map(c => /\d/.test(c) ? 'd' : c).join(''); if (b._k !== key) { b._k = key; b.innerHTML = ch.map(c => /\d/.test(c) ? `<i><b>${c}</b></i>` : c === '.' || c === ',' || c === ':' || c === '−' ? `<s>${c}</s>` : c === ' ' || c === '\u00a0' ? '' : `<em>${c}</em>`).join(''); return; }
  const I = b.querySelectorAll('i'); let n = 0; ch.forEach(c => { if (!/\d/.test(c)) return; const i = I[n++], o = i.firstChild; if (!i || o.textContent === c) return; if (!anim || reduceMotion) { o.textContent = c; return; } const w = document.createElement('u'); w.textContent = o.textContent; o.textContent = c; i.querySelectorAll('u').forEach(q => q.remove()); i.appendChild(w); w.style.animationDelay = n * 28 + 'ms'; setTimeout(() => w.remove(), 260 + n * 28); });
}
function flaps() { if (!bxOn() || !S) return; const t = id => $(id).textContent; flap($('mMoney'), t('mMoney'), true); flap($('mVis'), t('mVis'), speed >= 15 || !playing); flap($('mRep'), t('mRep'), true); flap($('hdClock'), t('hdClock'), speed >= 60 || !playing); }
/* ---------- 目標の板・1 日の線・合図 ---------- */
function goalsDraw() {
  const el = $('goalC'); if (!el) return; const ok = S && !S.demo && S.fun && S.phase !== 'over' && S.phase !== 'gend' && !isSummer(); el.hidden = !ok; $('ciGoal').hidden = !ok; if (!ok) return; const G = funGoals(S), n = Object.keys(S.fun.done).length;
  setHTML(el, `<div class="gb-h"><b>目標</b><button type="button" data-pl="stamps">記念印帳 <span class="num">${n}</span></button></div>` + G.map(g => `<button type="button" class="gb" data-gg="${g.go}"><span>${esc(g.t)}</span><b class="num">${g.lb}</b><i><u style="width:${(g.f * 100).toFixed(0)}%"></u></i></button>`).join(''));
  const m = G.slice().sort((p, q) => q.f - p.f)[0]; $('ciGoal').hidden = !m; if (m) setHTML($('ciGoal'), `<span>${esc(m.t)}</span><b class="num">${m.lb}</b><i><u style="width:${(m.f * 100).toFixed(0)}%"></u></i>`);
}
function badges() {
  const L = S.last, lt = L && L.open && !isSummer() ? lostTop(L.lost, Math.max(40, (L.V || 0) * .08))[0] : '', B = {}; let nd = 0; try { nd = decideItems().length; } catch (e) { } if (nd) B.ops = nd; if (S.lifts.some(l => l.down > 0 && !l.cons) || lt === 'lift') B.lift = 1; if (lt === 'park') B.fac = 1; if (lt === 'price') B.biz = 1; if (S.phase === 'season' && FUN.sky !== S.season + ':' + S.day && S.forecast[0] && /snow|blizzard/.test(S.forecast[0].w)) B.sky = 1;
  document.querySelectorAll('.tabs button[data-tab]').forEach(b => { let e = b.querySelector('.tdot'); if (!e) { e = document.createElement('span'); e.className = 'tdot'; b.appendChild(e); } const v = B[b.dataset.tab]; e.hidden = !v || ciOn(); e.textContent = b.dataset.tab === 'ops' && v ? v : ''; e.classList.toggle('n', b.dataset.tab === 'ops'); });
}
/* ---------- 日報の評価 ---------- */
function funGrade() {
  const l = S.last, H = (S.hist || []).filter(h => h.open), pr = H.slice(0, -1), bestV = Math.max(0, ...pr.map(h => h.v)), bestP = Math.max(0, ...pr.map(h => h.p)); if (!l.open) return { t: '休業', p: 0, rec: [] }; const L7 = pr.slice(-7), av = L7.length ? L7.reduce((a, h) => a + h.p, 0) / L7.length : 0, ex = V65.exp && V65.exp.day === l.day ? V65.exp.V : null, rp = H.length > 1 ? H[H.length - 1].rp - H[H.length - 2].rp : 0, rec = [];
  if (pr.length >= 3 && l.V > bestV) rec.push(['v', 'これまでで最多']); if (pr.length >= 3 && l.profit > bestP && l.profit > 0) rec.push(['p', 'これまでで最高']); const st = funStreak(S); if (st >= 3) rec.push(['s', `黒字 ${st} 日目`]); let p = 0; if (l.profit > 0) p += 2; if (l.profit > av) p++; if (ex == null || l.V >= ex * .98) p++; if (l.sat >= 65) p++; if (rp > 0) p++; if (rec.some(r => r[0] !== 's')) p += 2; const G = p >= 6 ? '最良' : p >= 4 ? '好調' : p >= 2 ? '平穏' : '辛抱'; return { t: G, p, rec };
}
function funHanko(dlg) { return `<div class="np-hk${dlg ? ' go' : ''}">${hanko(funGrade().t, 92)}</div>`; }
function funRec(k) { const r = funGrade().rec.find(x => x[0] === k); return r ? `<span class="np-red">${r[1]}</span>` : ''; }
function funNippoGo() { if (!sheet.querySelector('.np-hk.go')) return; setTimeout(() => { if (modalOpen()) sfx('stamp'); }, reduceMotion ? 0 : 640); }
/* ---------- できごと：無線 ---------- */
const EVWHO = { liftfail: '索道', accident: 'パトロール', heavysnow: 'パトロール', warm: '圧雪', power: '事務所', subsidy: '事務所', sns: '広報', film: '広報', blogger: '広報', tournament: '広報', inbound: 'フロント', tour: 'フロント' };
function evWho(id) { return EVWHO[id] || (/aval|wind|snowroad/.test(id) ? 'パトロール' : /plow|warm|cold|light/.test(id) ? '圧雪' : /staff|condo|soto|onsen/.test(id) ? 'フロント' : '事務所'); }
function evPlace(id) { const down = S.lifts.find(l => l.on); return id === 'liftfail' && down ? 'lift:' + down.id : /accident|aval|tournament|film/.test(id) ? 'course:0' : /tour|condo|inbound/.test(id) ? 'fac:lodge' : ''; }
function evNote(t) { return String(t).split(/[、・]\s*/).filter(Boolean).map(x => `<i class="${/[−-]\s?\d|費用|下が|事故|壊|悪|失う|赤字/.test(x) ? 'dn' : /[+＋]\s?\d|増|上が|良/.test(x) ? 'up' : ''}">${esc(x.trim())}</i>`).join(''); }
/* ---------- 組み込み ---------- */
function funInit() {
  if (FUN.ready) return; const app = $('app'), mkE = (t, id, c, p) => { const e = document.createElement(t); if (id) e.id = id; if (c) e.className = c; p.appendChild(e); return e; };
  const R = mkE('section', 'goalC', 'gbd', app); R.setAttribute('aria-label', '目標'); R.hidden = true; const cg = mkE('button', 'ciGoal', 'ci-goal', app); cg.type = 'button'; cg.hidden = true; cg.dataset.pl = 'stamps'; const p = mkE('div', 'plate', '', document.body); p.hidden = true; p.setAttribute('role', 'status'); const dl = mkE('i', 'dayL', '', document.querySelector('#app header')); dl.setAttribute('aria-hidden', 'true'); dl.innerHTML = '<u></u>';
  R.addEventListener('click', e => { const g = e.target.closest('[data-gg]'); if (!g) return; tab = g.dataset.gg; syncTabs(); renderTab(); bxWin(true); });
  document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab="sky"]'); if (b && S) { FUN.sky = S.season + ':' + S.day; badges(); } });
  FUN.ready = true; setInterval(() => { if (!S) return; flaps(); plateRun(); const d = $('dayL'); d.style.setProperty('--d', (dayF * 100).toFixed(1) + '%'); if (S.phase === 'season') { const [h0, h1] = dayWin(); d.style.setProperty('--a', ((8.5 - h0) / (h1 - h0) * 100).toFixed(1) + '%'); d.style.setProperty('--b', ((8.5 + S.cfg.hours - h0) / (h1 - h0) * 100).toFixed(1) + '%'); } }, 200);
}
function funRender() { if (!S) return; if (!FUN.ready) funInit(); if (FUN.S !== S) { FUN.m = null; FUN.q = []; } funEnsure(S); funDiff(); funTick(); goalsDraw(); badges(); if (FUN.m != null && Math.abs(S.money - FUN.m) >= 1 && bxOn()) sfx('flap'); FUN.m = S.money; }
