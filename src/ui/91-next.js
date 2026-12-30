/* ================= Ver2 α11：ふだんの画面 =================
   空のことは空に、操作は手前の雪に、知らせは一度に 1 つ。営業の計算には触らない。
   再生・速さ・翌朝へ・メニューは元の要素を移して使い、道具の列（.tabs）は見えない所に残す。キー・ゲームパッド・読み上げは変わらない */
const NX = { on: null, home: {}, last: {}, later: {}, go: false };
const NXG = [['yama', '山', ['ops', 'lift', 'crs'], '<path d="M3 19l6-10 4 6 3-4 5 8z"/>'], ['mise', '店', ['fac', 'rent', 'gr'], '<path d="M4 20V10l8-6 8 6v10zM10 20v-6h4v6"/>'], ['ei', '営業', ['biz'], '<path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4zM14 7v10"/>'], ['kei', '経営', ['mgmt'], '<path d="M4 19h16M7 16V9M12 16V5M17 16v-4"/>'], ['ki', '記録', ['log'], '<path d="M6 3.500h12v17H6zM9 8.500h6M9 12.500h6"/>']];
const nxTab = t => document.querySelector(`.tabs button[data-tab="${t}"]`), nxCur = () => TGROUP[tab] || tab, nxOpen = () => bxOn() ? !winClosed : $('app').classList.contains('open') && !$('app').classList.contains('item');
function nxInit() {
  const d = document.createElement('div'); d.id = 'nx'; const wave = m => m ? 'M0 22C200 6 380 4 560 14S880 24 1000 12V200H0z' : 'M0 46C120 18 230 8 380 24S640 58 780 36 930 8 1000 20V200H0z';
  d.innerHTML = `<button type="button" class="x-sky" id="xSky" aria-label="空。天気図を開く"><span class="d" id="xDate"></span><b id="xClock"></b><span id="xWx"></span><span id="xSn"></span><span class="cu" id="xCu" hidden></span></button>
    <div class="x-top" id="xTop"><button type="button" class="x-goal" id="xGoal" aria-expanded="false"><small>つぎの目標</small><b id="xGoalT"></b><i><u id="xGoalU"></u></i></button></div>
    <div class="x-view" id="xView" role="group" aria-label="眺めの切り替え"></div>
    <div class="x-bank"><svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="xSnow" x1="0" y1="0" x2="0" y2="1"><stop class="g0" offset="0"/><stop class="g1" offset=".5"/><stop class="g2" offset="1"/></linearGradient></defs><path class="xw" fill="#9fbfdc" opacity=".35" transform="translate(0,-9)"/><path class="xw" fill="url(#xSnow)"/></svg>
      <div class="x-row"><div class="x-nums"><button type="button" id="xMoney" data-nx="log:b" aria-label="資金。収支を開く"><small>資金</small><b><span id="xMv"></span><i>万円</i></b><em id="xMd"></em></button><button type="button" data-nx="log:c" aria-label="来場。グラフを開く"><small id="xVk">きょうの来場</small><b><span id="xVv"></span><i>人</i></b></button><button type="button" data-nx="log:d" aria-label="評判。声と出来事を開く"><small>評判</small><b><span id="xRv"></span></b></button></div>
      <div class="x-tools" id="xTools" role="toolbar" aria-label="道具">${NXG.map(([k, t, , p]) => `<button type="button" data-xg="${k}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>${t}<em hidden></em></button>`).join('')}</div>
      <div class="x-run" id="xRun"></div></div></div>`;
  $('app').appendChild(d); NX.el = d; NX.wave = wave;
  const keep = (k, e, to) => { if (!e) return; const m = document.createComment(k); e.parentNode.insertBefore(m, e); NX.home[k] = [e, m, to]; };
  keep('controls', document.querySelector('.controls'), 'xRun'); keep('menu', $('pcMenuW'), 'xTop'); keep('news', $('bxNews'), 'nx'); ['g3Btn', 'zoomBtn', 'pinBtn'].forEach(k => keep(k, $(k), 'xView'));
  // 窓の見出し：同じ組の道具の切り替え
  const g = document.createElement('div'); g.className = 'x-grp'; g.id = 'xGrp'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', '見るものを切り替える'); NX.grp = g; const l = document.createElement('button'); l.type = 'button'; l.className = 'lk2'; l.textContent = '記念印帳'; l.hidden = true; l.addEventListener('click', () => showStamps()); NX.lk = l;
  g.addEventListener('click', e => { const b = e.target.closest('[data-xt]'); if (!b || b.dataset.xt === nxCur()) return; const r = nxTab(b.dataset.xt); if (r) r.click(); });
  $('xTools').addEventListener('click', e => { const b = e.target.closest('[data-xg]'); if (!b || !S) return; const G = NXG.find(x => x[0] === b.dataset.xg), c = nxCur(); if (nxOpen() && G[2].includes(c)) { sfx('file'); bxOn() ? bxWin(false) : ciClose(); nxTick(); return; } const L = G[2].filter(t => { const r = nxTab(t); return r && !r.hidden && (!FT.on || r.classList.contains('ftu')); }), t = L.includes(NX.last[G[0]]) ? NX.last[G[0]] : L[0], r = nxTab(t); if (r) r.click(); nxTick(); });
  $('xSky').addEventListener('click', () => { if (!S || FT.on) return; const r = nxTab('sky'); if (r) r.click(); nxTick(); });
  $('xGoal').addEventListener('click', e => { e.stopPropagation(); nxGoal(!NX.go); }); document.addEventListener('pointerdown', e => { if (NX.go && !e.target.closest('#goalC, #xGoal')) nxGoal(false); }); document.addEventListener('click', e => { if (NX.go && e.target.closest('#goalC button')) nxGoal(false); });
  d.addEventListener('click', e => { const b = e.target.closest('[data-nx]'); if (b && S) { const [t, s] = b.dataset.nx.split(':'); tab = t; subSel[t] = s; syncTabs(); renderTab(); if (bxOn()) bxWin(true); if (ciOn()) { ciOpen('menu'); ciHead(); } nxTick(); } });
  document.querySelectorAll('.tabs button').forEach(b => { b.tabIndex = -1; });
  // 端末が暗い表示でも、画面の色は変えない
  const H = document.documentElement, lit = () => { if (H.getAttribute('data-theme') !== 'light') H.setAttribute('data-theme', 'light'); }; lit(); new MutationObserver(lit).observe(H, { attributes: true, attributeFilter: ['data-theme'] });
  setInterval(nxTick, 120); window.addEventListener('resize', nxPlace); nxPlace();
}
function nxGoal(on) { NX.go = on; document.documentElement.classList.toggle('yk-go', on); $('xGoal').setAttribute('aria-expanded', String(on)); }
function nxPlace() {   // PC とスマホでは部品を雪の上へ移し、中くらいの幅では元の場所へ戻す
  if (!NX.el) return; const on = bxOn() || ciOn(), c = document.documentElement.classList; c.add('yk'); c.toggle('yk-on', on); c.toggle('yk-tb', !on); c.toggle('yk-pc', bxOn()); c.toggle('yk-sp', ciOn()); NX.el.querySelectorAll('.xw').forEach(p => p.setAttribute('d', NX.wave(ciOn())));
  { const h = bxOn() ? $('wHead') : document.querySelector('#ciHead .ci-top'), x = bxOn() ? $('wX') : $('ciX'); if (NX.grp.parentNode !== h) { h.insertBefore(NX.lk, x); h.insertBefore(NX.grp, NX.lk); } }
  if (NX.on === on) return; NX.on = on; document.querySelector('.tabs').setAttribute('aria-hidden', String(on)); Object.values(NX.home).forEach(([e, m, to]) => { if (on) $(to).appendChild(e); else m.parentNode.insertBefore(e, m.nextSibling); }); fit();
}
const nxT = (el, t) => { if (el._t === t) return; el._t = t; el.textContent = t; }, nxC = (el, c, on) => { if (el.classList.contains(c) !== !!on) el.classList.toggle(c, !!on); };
/* 知らせ：いま決めることの先頭から、急ぎの順に 1 件だけ。「あとで」は、急ぎと今夜の用はその日のあいだ、ほかはその季節のあいだ出さない（山の印には残る） */
const NXP = { sig: 0, bad: 1, warn: 2, acc: 3 };
function nxAskOf(L) { const k = x => S.season + ':' + S.phase + ':' + (x.tc === 'acc' && x.tag !== '今夜' ? '' : S.day) + ':' + x.title.replace(/[\d,.]+/g, ''), it = L.map((x, i) => ({ x, i, p: NXP[x.tc] == null ? (x.pri ? 3 : 9) : NXP[x.tc], k: k(x) })).filter(o => o.p < 9 && !NX.later[o.k]).sort((a, b) => a.p - b.p || (b.x.pri | 0) - (a.x.pri | 0) || a.i - b.i)[0]; return it || null; }
function nxTick() {
  if (!NX.on || !S) return; const app = $('app'), c = app.classList, H = document.documentElement.classList, off = !$('start').hidden; if (NX.el.hidden !== off) NX.el.hidden = off; if (off) return;
  { const g = nxCur(); if (app.dataset.tab !== g) app.dataset.tab = g; }
  if (R3V() && $('g3v').parentNode !== $('xView')) $('xView').appendChild($('g3v'));
  const sm = isSummer(), l = S.last; nxC(document.documentElement, 'yk-run', playing); nxC(document.documentElement, 'yk-lt', SCN.nightT > 0.38);
  { const q = /(\d+)\/(\d+)\((.)\)/.exec($('hdDate').textContent), tg = l ? l.tag : S.phase === 'pre' ? '開幕前' : '', t = q ? `${q[1]}月${q[2]}日 ${q[3]}曜日` : '', s = tg && !/^(平日|土曜|日曜)$/.test(tg) ? tg : ''; if (NX.d !== t + s) { NX.d = t + s; $('xDate').innerHTML = esc(t) + (s ? `<small>${esc(s)}</small>` : ''); } }
  const wx = lastWx(); nxT($('xClock'), $('hdClock').textContent || (S.phase === 'pre' ? '準備中' : '')); nxT($('xWx'), `${WX[SCN.w && l && !cutMode ? SCN.w : wx.w].n}　${tf(wx.t)} ℃`); nxT($('xSn'), sm ? '夏の営業' : l && !l.open && S.phase === 'season' ? `積雪 ${Math.round(S.depth)} cm　雪不足で休業中` : `積雪 ${Math.round(S.depth)} cm`);
  { const n = (S.works || []).length, e = $('xCu'); if (e.hidden !== !n) e.hidden = !n; if (n) nxT(e, `工事 ${n} 件`); }
  { const to = Math.round(S.money); if (NX.m == null || NX.ms !== S) { NX.m = to; NX.ms = S; } const df = to - NX.m; if (df) NX.m = Math.abs(df) < 3 || reduceMotion ? to : NX.m + Math.trunc(df * .42) + Math.sign(df); nxT($('xMv'), nf(NX.m)); nxC($('xMoney'), 'neg', to < 0); const dm = $('mMoneyD').textContent.replace(/^前日\s*/, '').replace(/\s*万円$/, ''); nxT($('xMd'), /\d/.test(dm) ? dm : ''); nxC($('xMd'), 'dn', /^[−-]/.test(dm)); }
  nxT($('xVk'), sm ? '夏の来場' : 'きょうの来場'); nxT($('xVv'), $('mVis').textContent.replace(/[^\d,]/g, '') || '0'); nxT($('xRv'), String(Math.round(S.rep)));
  { const ok = !$('goalC').hidden, G = ok ? funGoals(S).slice().sort((p, q) => q.f - p.f)[0] : null, e = $('xGoal'), v = G && !FT.on ? '' : 'hidden'; if (e.style.visibility !== v) e.style.visibility = v; if (G) { nxT($('xGoalT'), G.t); $('xGoalU').style.width = (G.f * 100).toFixed(0) + '%'; } if (!G && NX.go) nxGoal(false); }
  const cur = nxCur(), op = nxOpen(), n = S.phase === 'season' || S.phase === 'green' || S.phase === 'pre' ? +($('ciBdg').textContent || 0) : 0;
  NXG.forEach(([k, , T]) => { const b = $('xTools').querySelector(`[data-xg="${k}"]`), on = op && T.includes(cur); if (T.includes(cur) && op) NX.last[k] = cur; nxC(b, 'on', on); b.setAttribute('aria-pressed', String(on)); nxC(b, 'ftu', T.some(t => { const r = nxTab(t); return r && r.classList.contains('ftu'); })); const e = b.lastElementChild, B = FUN.B || {}, v = k === 'yama' ? (n ? String(n) : null) : T.some(t => B[t]) ? '' : null; if (e.hidden !== (v == null)) e.hidden = v == null; if (v != null) nxT(e, v); });
  { const G = NXG.find(x => x[2].includes(cur)), L = G ? G[2].filter(t => { const r = nxTab(t); return r && !r.hidden && (!FT.on || r.classList.contains('ftu')); }) : [], h = L.length > 1 ? L.map(t => `<button type="button" data-xt="${t}" aria-pressed="${t === cur}" title="${esc(nxTab(t).title || '')}">${{ ops: '運行' }[t] || nxTab(t).querySelector('.tl').textContent}</button>`).join('') : ''; setHTML(NX.grp, h); if (NX.grp.hidden !== !h) NX.grp.hidden = !h; const k = cur !== 'log' || !S.fun; if (NX.lk.hidden !== k) NX.lk.hidden = k; }
}
const R3V = () => $('g3v') && bxOn() || $('g3v') && ciOn();
/* ---------- 決裁の判子 ---------- */
function dkStamp(x, y) {   // 押した所へ判子が下りて、朱が残る
  let b = $('dkStamp'); if (b) b.remove(); if (reduceMotion) return; b = document.createElement('div'); b.id = 'dkStamp'; b.setAttribute('aria-hidden', 'true'); b.style.left = x + 'px'; b.style.top = y + 'px'; const nm = [...(S && S.name || '支配人')].slice(0, 2).join('');
  b.innerHTML = `<div class="dkm"><svg viewBox="0 0 34 34" width="34" height="34"><g fill="none" stroke="#c4281c"><circle cx="17" cy="17" r="14.5" stroke-width="1.8"/></g><g fill="#c4281c" font-family="var(--f-print)" font-weight="700" font-size="11" text-anchor="middle"><text x="17" y="15.5">${esc([...nm][0] || '')}</text><text x="17" y="27.5">${esc([...nm][1] || '')}</text></g></svg></div><div class="dks"></div>`; document.body.appendChild(b); setTimeout(() => b.remove(), 980); setTimeout(() => sfx('stamp'), 250);
}
// 日報の印の欄：索道・圧雪・営業は押してあり、支配人の欄はきょうの営業を始めるときに自分で押す
const DKST = (a, b) => `<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14.5" fill="none" stroke="#c4281c" stroke-width="1.6"/><g fill="#c4281c" font-family="var(--f-print)" font-weight="700" font-size="11.5" text-anchor="middle"><text x="17" y="15.5">${a}</text><text x="17" y="27.5">${b}</text></g></svg>`;
function dkAp() { return `<span class="ap" role="img" aria-label="決裁の欄"><span><i>索道</i>${DKST('滝', '沢')}</span><span><i>圧雪</i>${DKST('丸', '山')}</span><span><i>営業</i>${DKST('小', '林')}</span><span class="me"><i>支配人</i></span></span>`; }
document.addEventListener('click', e => {   // 日報の「きょうの営業を始める」：判子を押してから進む
  const q = e.target.closest && e.target.closest('[data-act="nippo-go"]'); if (!q || q._ok || reduceMotion) return; const m = sheet.querySelector('.ap .me'); if (!m) return; e.stopImmediatePropagation(); e.preventDefault(); q._ok = 1;
  const r = m.getBoundingClientRect(), vis = r.top > 0 && r.bottom < innerHeight, z = q.getBoundingClientRect(); dkStamp(vis ? r.left + r.width / 2 : z.right - 22, vis ? r.top + 39 : z.top + z.height / 2); setTimeout(() => { const k = $('dkStamp'); if (k) k.remove(); if (q.isConnected) q.click(); }, 760);
}, true);
