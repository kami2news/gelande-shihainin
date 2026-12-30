/* ================= Ver2 α10：支配人室の机 =================
   画面の部品は、支配人室にある物でできている。営業の計算には触らない。
   操作の部品（道具の並び・再生と速さ）は元の要素をそのまま机へ移して使うので、キー・ゲームパッド・読み上げは変わらない。
   物の画像は tools/desk の Blender の形から焼いたもの（src/assets/desk） */
const DK = { el: null, vis: null, home: {}, day: '', m: null, mt: 0, meter: null };
const SEGWX = { clear: '1', fine: '1', cloudy: '2', rain: '3', snow: '4', blizzard: '4' };   // 液晶の天気の印（DSEG Weather）
function dkInit() {
  const d = document.createElement('div'); d.id = 'desk'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', '支配人室の机');
  const tick = (() => { let s = ''; for (let i = 0; i <= 12; i++) { const a = (-52 + i * 104 / 12) * Math.PI / 180, r0 = i % 2 ? 41 : 38; s += `<path d="M${(47 + Math.sin(a) * r0).toFixed(1)} ${(56 - Math.cos(a) * r0).toFixed(1)}L${(47 + Math.sin(a) * 45).toFixed(1)} ${(56 - Math.cos(a) * 45).toFixed(1)}"/>`; } return s; })();
  const lab = [0, 40, 80, 120].map(v => { const a = (-52 + v / 120 * 104) * Math.PI / 180; return `<text x="${(47 + Math.sin(a) * 31).toFixed(1)}" y="${(59 - Math.cos(a) * 31).toFixed(1)}">${v}</text>`; }).join('');
  const arc = (a, b, r) => { const p = v => { const t = (-52 + v / 120 * 104) * Math.PI / 180; return `${(47 + Math.sin(t) * r).toFixed(1)} ${(56 - Math.cos(t) * r).toFixed(1)}`; }; return `M${p(a)}A${r} ${r} 0 0 1 ${p(b)}`; };
  d.innerHTML = `<div class="dk-bg" aria-hidden="true"></div><div class="dk-in">
    <div class="dk-files" id="dkFiles"></div>
    <div class="dk-mid">
      <div class="dk-o dk-cal" id="dkCal"><div class="cp"><small id="dcM"></small><b id="dcD"></b><span id="dcW"></span><i id="dcT"></i></div></div>
      <div class="dk-o dk-wx" id="dkWx"><div class="lcd"><div class="lt"><span class="sg" id="dwT"></span><span class="wi" id="dwI"></span><span class="wn" id="dwN"></span></div><div class="lr"><span><em>山頂</em><b class="sg" id="dwA"></b><i>℃</i></span><span><em>山麓</em><b class="sg" id="dwB"></b><i>℃</i></span><span><em>積雪</em><b class="sg" id="dwS"></b><i>cm</i></span></div><div class="ld" id="dwD"><u></u></div></div></div>
      <button type="button" class="dk-o dk-calc" id="dkCalc" data-dk="log:b" aria-label="資金。収支を開く"><span class="lcd"><small id="dmK">万円</small><b class="sg" id="dmV"></b></span><span class="tp" id="dmD"></span></button>
      <button type="button" class="dk-o dk-cnt" id="dkCnt" data-dk="log:c" aria-label="来場。グラフを開く"><span class="dr" id="dvV">${'<i><u>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</u></i>'.repeat(5)}</span><span class="tp">来場</span><span class="tp t2" id="dvD"></span></button>
      <button type="button" class="dk-o dk-card" id="dkCard" data-dk="log:d" aria-label="評判。声と出来事を開く"><span class="cp"><small>お客様の声</small><b id="drV"></b><span id="drS"></span><i id="drD"></i></span></button>
    </div>
    <div class="dk-o dk-con" id="dkCon"><div class="cn"><b id="dnN"></b><span id="dnS"></span></div>
      <svg class="mt" viewBox="0 0 94 61" role="img" aria-labelledby="dmL"><title id="dmL">リフト使用率</title><g fill="none" stroke="#1a1f1e" stroke-width="1">${tick}<path d="${arc(0, 98, 45)}"/><path d="${arc(98, 120, 43.5)}" stroke="#c4281c" stroke-width="4"/></g><g class="mn">${lab}</g><text x="47" y="51" class="mu">%</text><g id="dkNd"><path d="M47 60L47 13" stroke="#c4281c" stroke-width="1.6"/></g></svg><div class="ml"><b>リフト使用率</b><span class="num" id="dmP"></span></div>
      <div class="lamp" aria-hidden="true"></div><div class="knob" id="dkKnob" aria-hidden="true"></div></div></div>`;
  $('modal').parentNode.insertBefore(d, $('modal')); DK.el = d;
  const keep = (k, e) => { const m = document.createComment(k); e.parentNode.insertBefore(m, e); DK.home[k] = [e, m]; }; keep('tabs', document.querySelector('.tabs')); keep('controls', document.querySelector('.controls')); if ($('pcMenuW')) keep('menu', $('pcMenuW'));
  d.addEventListener('click', e => { const b = e.target.closest('[data-dk]'); if (!b || !S) return; const [t, s] = b.dataset.dk.split(':'); tab = t; subSel[t] = s; syncTabs(); renderTab(); if (bxOn()) bxWin(true); if (ciOn()) { ciOpen('menu'); ciHead(); } });
  setInterval(dkTick, 120); window.addEventListener('resize', dkPlace); dkPlace();
}
function dkPlace() {   // 広い画面とスマホでは机へ移し、中くらいの幅では元の場所へ戻す
  if (!DK.el) return; const on = bxOn() || ciOn(), H = DK.home; document.documentElement.classList.add('dk'); document.documentElement.classList.toggle('dk-tb', !on); document.documentElement.classList.toggle('dk-pc', bxOn()); document.documentElement.classList.toggle('dk-sp', ciOn());
  document.documentElement.style.setProperty('--k', bxOn() ? Math.max(.74, Math.min(1.22, innerWidth / (innerWidth < 1240 ? 1486 : 1536))).toFixed(4) : Math.min(1.12, innerWidth / 390).toFixed(4));
  if (DK.on === on) return; DK.on = on; const mv = (k, to) => { if (!H[k]) return; const [e, m] = H[k]; if (on) to.appendChild(e); else m.parentNode.insertBefore(e, m.nextSibling); };
  mv('tabs', $('dkFiles')); mv('menu', $('dkFiles')); mv('controls', $('dkCon')); fit();
}
const dkSeg = (el, t) => { if (el._t === t) return; el._t = t; el.textContent = t; };
function dkMoney() {   // 電卓：数字が目標の値まで打ち込まれるように動く
  const to = Math.round(S.money); if (DK.m == null || DK.ms !== S) { DK.m = to; DK.ms = S; } const df = to - DK.m; if (df) DK.m = Math.abs(df) < 3 || reduceMotion ? to : DK.m + Math.trunc(df * .42) + Math.sign(df);
  dkSeg($('dmV'), (DK.m < 0 ? '-' : '') + String(Math.abs(DK.m)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')); $('dkCalc').classList.toggle('neg', to < 0); dkSeg($('dmD'), $('mMoneyD').textContent.replace(/\s*万円$/, ''));
}
function dkTick() {
  if (!DK.on || !S) return; const c = $('app').classList, off = !$('start').hidden || ['riding', 'photo', 'drawing', 'intro', 'g3big'].some(k => c.contains(k)); DK.el.hidden = off; if (off) return;
  { const a = $('app'), g = TGROUP[tab] || tab; if (a.dataset.tab !== g) a.dataset.tab = g; }
  const pre = S.phase === 'pre', sm = isSummer(); DK.el.dataset.ph = S.phase; DK.el.classList.toggle('run', !!playing); DK.el.classList.toggle('open', c.contains('open')); DK.el.classList.toggle('wclosed', bxOn() && winClosed); DK.el.classList.toggle('ftg', c.contains('ft')); $('dkKnob').dataset.k = { 300: 0, 60: 1, 15: 2, 5: 3 }[speed];
  { const q = /(\d+)\/(\d+)\((.)\)/.exec($('hdDate').textContent); if (q && DK.day !== q[0]) { const f = DK.day; DK.day = q[0]; const cal = $('dkCal'); if (f && !reduceMotion && speed > 5) { const o = cal.querySelector('.cp').cloneNode(true); o.classList.add('tear'); o.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); cal.appendChild(o); sfx('tear'); setTimeout(() => o.remove(), 620); } dkSeg($('dcM'), q[1] + '月'); dkSeg($('dcD'), q[2]); dkSeg($('dcW'), q[3] + '曜日'); cal.classList.toggle('sun', q[3] === '日'); cal.classList.toggle('sat', q[3] === '土'); }
    const l = S.last, tg = l ? l.tag : pre ? '開幕前' : ''; dkSeg($('dcT'), tg === '平日' || tg === '土曜' || tg === '日曜' ? `第 ${S.season} 期` : tg); }
  const wx = lastWx(), G = LOCGEO[S.loc] || LOCGEO.nagano, tp = Math.round((wx.t - LAPSE * (G.top - G.base) / 100) * 10) / 10, f1 = v => v.toFixed(1); dkSeg($('dwT'), $('hdClock').textContent || '--:--'); dkSeg($('dwI'), SEGWX[wx.w] || '2'); dkSeg($('dwN'), WX[wx.w].n); dkSeg($('dwA'), f1(tp)); dkSeg($('dwB'), f1(wx.t)); dkSeg($('dwS'), String(Math.round(S.depth)));
  if (S.phase === 'season') { const [h0, h1] = dayWin(), D = $('dwD').style; D.setProperty('--d', (dayF * 100).toFixed(1) + '%'); D.setProperty('--a', ((8.5 - h0) / (h1 - h0) * 100).toFixed(1) + '%'); D.setProperty('--b', ((8.5 + S.cfg.hours - h0) / (h1 - h0) * 100).toFixed(1) + '%'); }
  if (ciOn() && modalOpen() && sheet.querySelector('.rad')) $('modal').style.setProperty('--rh', sheet.offsetHeight + 'px');
  dkMoney();
  if (tab === 'sky') { const d = dateOf(S, S.phase === 'season' ? S.day : 0), x = $('tab-sky'); x.dataset.fax = `${d.getMonth() + 1}/${String(d.getDate()).padStart(2, '0')} 05:32   FROM 気象FAX   TO ${S.name}   P.01/01`; }
  { const v = parseInt($('mVis').textContent.replace(/\D/g, '') || '0', 10), s = String(Math.min(99999, v)).padStart(5, '0'); if (DK.v !== s) { DK.v = s; $('dvV').querySelectorAll('u').forEach((u, i) => { u.style.transform = `translateY(-${s[i]}0%)`; }); } dkSeg($('dvD'), S.last && S.last.open ? ($('mVisD').textContent.match(/見込み\s*[\d,]+/) || [`需要 ${nf(S.last.D)}`])[0] : ''); }
  { const g = goalsFor(S.season, S), n = clamp(Math.round(S.rep / 20), 0, 5); dkSeg($('drV'), String(Math.round(S.rep))); dkSeg($('drS'), '★'.repeat(n) + '☆'.repeat(5 - n)); dkSeg($('drD'), `目標 ${g.rep}`); }
  { const t = $('mLift').textContent, p = parseInt(t, 10); dkSeg($('dmP'), isNaN(p) ? '―' : p + ' %'); $('dkNd').style.transform = `rotate(${(-52 + Math.min(120, isNaN(p) ? 0 : p) / 120 * 104).toFixed(1)}deg)`; $('dkCon').classList.toggle('hot', p >= 98); }
  dkSeg($('dnN'), S.name); dkSeg($('dnS'), `第 ${S.season} 期　${rankInfo(S).name}`);
}
/* ---------- 決裁の判子 ---------- */
function dkStamp(x, y) {   // 押した所へ判子が下りて、朱が残る
  let b = $('dkStamp'); if (b) b.remove(); if (reduceMotion) return; b = document.createElement('div'); b.id = 'dkStamp'; b.setAttribute('aria-hidden', 'true'); b.style.left = x + 'px'; b.style.top = y + 'px'; const nm = [...(S && S.name || '支配人')].slice(0, 2).join('');
  b.innerHTML = `<div class="dkm"><svg viewBox="0 0 34 34" width="34" height="34"><g fill="none" stroke="#c4281c"><circle cx="17" cy="17" r="14.5" stroke-width="1.8"/></g><g fill="#c4281c" font-family="var(--f-print)" font-weight="700" font-size="11" text-anchor="middle"><text x="17" y="15.5">${esc([...nm][0] || '')}</text><text x="17" y="27.5">${esc([...nm][1] || '')}</text></g></svg></div><div class="dks"></div>`; document.body.appendChild(b); setTimeout(() => b.remove(), 980); setTimeout(() => sfx('stamp'), 250);
}
// 日報の印の欄：索道・圧雪・営業は押してあり、支配人の欄はきょうの営業を始めるときに自分で押す
const DKST = (a, b) => `<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14.5" fill="none" stroke="#c4281c" stroke-width="1.6"/><g fill="#c4281c" font-family="var(--f-print)" font-weight="700" font-size="11.5" text-anchor="middle"><text x="17" y="15.5">${a}</text><text x="17" y="27.5">${b}</text></g></svg>`;
function dkAp() { return `<span class="ap" role="img" aria-label="決裁の欄"><span><i>索道</i>${DKST('滝', '沢')}</span><span><i>圧雪</i>${DKST('丸', '山')}</span><span><i>営業</i>${DKST('小', '林')}</span><span class="me"><i>支配人</i></span></span>`; }
document.addEventListener('click', e => { if (!DK.on) return; const q = e.target.closest && e.target.closest('[data-act="nippo-go"]'); if (q && !q._ok && !reduceMotion) { const m = sheet.querySelector('.ap .me'); if (m) { e.stopImmediatePropagation(); e.preventDefault(); q._ok = 1; const r = m.getBoundingClientRect(), vis = r.top > 0 && r.bottom < innerHeight, z = q.getBoundingClientRect(); dkStamp(vis ? r.left + r.width / 2 : z.right - 22, vis ? r.top + 39 : z.top + z.height / 2); setTimeout(() => { const k = $('dkStamp'); if (k) k.remove(); if (q.isConnected) q.click(); }, 760); return; } } if (q) return; const b = e.target.closest && e.target.closest('.btn.primary, .btn.sig'); if (!b || b.disabled || b.closest('#desk') || !b.closest('.panel, .sheet, #itemBox, .bx-news')) return; const r = b.getBoundingClientRect(); if (r.width) dkStamp(r.right - 22, r.top + r.height / 2); }, true);
