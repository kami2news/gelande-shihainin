/* ================= Ver2：夏の「空」— 天気図で台風の進路を読む ================= */
const skyDate = d => S.phase === 'green' || S.phase === 'gend' ? greenDate(S, d) : dateOf(S, d);
function gskyAt(t) {   // t：きょう 9 時から何日先か（0〜3）
  const i = clamp(Math.floor(t), 0, 2), f = clamp(t - i, 0, 1), a = gsky(S, i - 1), b = gsky(S, i) || a, o = { a: a || b, b: b || a, f, ma: 0, mb: 0, g: 1 }; if (!o.a) return null; const T = S.typ;
  if (T) { const lead = Math.max(0, (t - gNowT()) * 24), H = (S.day - 1 - T.day) * 24 - 3 + t * 24; if (H < 40) { const q = lead < 1 ? tyXY(S, H) : tyFc(S, t * 24), g = clamp((H + 100) / 100, 0.55, 1) * (H > 0 ? Math.max(0.35, 1 - H / 60) : 1), dp = (1014 - T.p) * g; o.ty = { x: q[0], y: q[1], p: 1014 - dp, now: lead < 1, H }; o.ex = [[q[0], q[1], -dp * 0.72, 17, 17], [q[0], q[1], -dp * 0.28, 46, 42]]; } o.fc = 1; }
  return o;
}
function gNowT() { const h = S.phase === 'green' ? slowHour() : null; return S.last && h != null ? clamp((h - 9) / 24, 0, 0.6) : 0; }
function gUnder(c, o, C) {   // 雲：台風の渦、前線の帯、夕立の雲
  const cl = a => `rgba(${C.cloud},${(a * C.ca).toFixed(3)})`, p = siteXY(S);
  [[o.a, 1 - o.f], [o.b, o.f]].forEach(([k, w]) => { if (!k || w < 0.05) return; const r = mkRnd(311 + Math.round(k.u * 999));
    if (k.t === 'zensen' || (k.t === 'taifu' && k.w === 'rain')) for (let i = 0; i < 90; i++) { const x = r() * 640 - 20, y = p[1] + 6 + (x - p[0]) * -0.12 - 12 + (r() - 0.5) * 40; c.fillStyle = cl(0.2 * w); c.beginPath(); c.ellipse(x, y, 24, 11, -0.12, 0, 7); c.fill(); }
    else if (k.t === 'rai') for (let i = 0; i < 26; i++) { const x = p[0] - 110 + r() * 210, y = p[1] - 50 + r() * 90; c.fillStyle = cl(0.42 * w); c.beginPath(); c.arc(x, y, 5 + r() * 9, 0, 7); c.fill(); }
    else if (k.t === 'fuchi') for (let i = 0; i < 34; i++) { const x = p[0] - 190 + r() * 340, y = p[1] - 70 + r() * 130; c.fillStyle = cl(0.17 * w); c.beginPath(); c.ellipse(x, y, 30, 12, -0.3, 0, 7); c.fill(); } });
  if (o.ty) { const { x, y } = o.ty, sp = o.ty.H * -0.09; c.lineCap = 'round'; for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 34; i++) { const f = i / 33, a = arm * 2.094 + sp - f * 3.5, d = 9 + f * f * 86; c.fillStyle = cl(0.5 * (1 - f * 0.75)); c.beginPath(); c.ellipse(x + Math.cos(a) * d * 1.12, y + Math.sin(a) * d * 0.9, 12 - 3 * f, 9 - 2 * f, a, 0, 7); c.fill(); } c.fillStyle = cl(0.85); c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); }
}
function gOver(c, o, C, fs) {
  const p = siteXY(S), lb = (tx, x, y, col, sz) => { sz = Math.max(sz || 14, fs || 0); c.font = `700 ${sz}px "Zen Kaku Gothic New",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = C.land; c.lineWidth = 4; c.lineJoin = 'round'; x = clamp(x, 40, SKYW0 - 40); y = clamp(y, 12, SKYH0 - 12); c.strokeText(tx, x, y); c.fillStyle = col; c.fillText(tx, x, y); };
  [[o.a, 1 - o.f], [o.b, o.f]].forEach(([k, w]) => { if (!k || k.t !== 'zensen' || w < 0.3) return; c.save(); c.globalAlpha = clamp((w - 0.2) / 0.5, 0, 1); const y = x => p[1] + 6 - (x - p[0]) * 0.12; c.lineWidth = 2;   // 停滞前線：寒冷と温暖の記号を交互に
    for (let x = 60, n = 0; x < 560; x += 34, n++) { const col = n % 2 ? C.warm : C.cold; c.strokeStyle = c.fillStyle = col; c.beginPath(); c.moveTo(x, y(x)); c.lineTo(x + 34, y(x + 34)); c.stroke(); c.beginPath(); if (n % 2) c.arc(x + 17, y(x + 17), 5, Math.PI - 0.12, -0.12); else { c.moveTo(x + 11, y(x + 11)); c.lineTo(x + 23, y(x + 23)); c.lineTo(x + 17, y(x + 17) + 9); } c.fill(); } c.restore(); });
  if (!S.typ) return;
  if (o.a.t === 'taifu' || o.b.t === 'taifu') { const g = skyGrid({ a: o.a, b: o.b, f: o.f, ma: 0, mb: 0 }), q = isoPath(g, 1020); if (q) { c.save(); c.strokeStyle = C.hi; c.lineWidth = 3.6; c.lineCap = 'round'; c.stroke(q); c.restore(); const e = p[0] + 228 - S.typ.e * 74 - 196; lb('高気圧の縁', e + 70, p[1] + 84, C.hi, 14); } }
  const n0 = gNowT(), t0 = tyXY(S, (S.day - 1 - S.typ.day) * 24 - 3 + n0 * 24), L = [24, 48, 72, 96].filter(l => l > n0 * 24 + 6).map(l => [tyFc(S, l), tyR(l - n0 * 24), l, (S.day - 1 - S.typ.day) * 24 - 3 + l]).filter(q => q[3] < 36);   // 予報円
  if (S.typ.day >= S.day - 1) { c.save(); c.strokeStyle = C.lo; c.lineWidth = 1.6; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(t0[0], t0[1]); L.forEach(q => c.lineTo(q[0][0], q[0][1])); c.stroke(); c.setLineDash([]); L.forEach(q => { c.beginPath(); c.arc(q[0][0], q[0][1], q[1], 0, 7); c.globalAlpha = 0.12; c.fillStyle = C.lo; c.fill(); c.globalAlpha = 1; c.stroke(); }); c.restore();
    L.forEach(q => { if (q[0][1] < SKYH0 + 10) { const g = greenDate(S, S.day - 1 + q[2] / 24); const nr = Math.abs(q[0][0] - p[0]) < 70 && Math.abs(q[0][1] - p[1]) < 24 ? -1 : 1; lb(`${g.getDate()} 日 9 時`, q[0][0] + nr * (q[1] + 8 + Math.max(12.5, fs || 0) * 2.1), q[0][1], C.lo, 12.5); } }); }
  if (o.ty) { const { x, y } = o.ty, off = y > SKYH0 - 8; c.save(); c.strokeStyle = C.land; c.fillStyle = C.lo; c.lineWidth = 2.5; if (!off) { c.beginPath(); c.arc(x, y, 7, 0, 7); c.stroke(); c.fill(); c.fillStyle = C.land; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); } c.restore(); lb(off ? '台風（図の外、はるか南）' : `台風 ${Math.round(o.ty.p / 5) * 5}`, off ? 300 : x, off ? SKYH0 - 14 : y - 22, C.lo, 15); }
}
function gskyHTML() {
  if (!S.last) return '<p class="muted">夏の営業が始まると、毎日の天気図が届きます。</p>';
  const k = gsky(S, 0) || gsky(S, -1), T = GSKT[k.t], t = S.typ, ld = tyLead(S), can = tyCan(S), B = S.tyBook || { n: 0, ok: 0 }, d = t ? dlabel(greenDate(S, t.day)) : '', any = GREENS.some(g => S.green[g.id]);
  const day = i => { const f = S.forecast[i]; return f ? `<div><span>${dlabel(greenDate(S, S.day + i))}</span>${wxIcon(i === 0 && f.ty ? "rain" : f.w, 20)}<b>${i === 0 && f.ty ? "台風" : WX[f.w].n} ${tf(f.t)} ℃</b><small>${GSKT[gsky(S, i).t].n}</small></div>` : ''; };
  let ty = '';
  if (t && ld >= 0) { const st = ld === 0 ? (t.hit ? 'あす直撃します' : 'あすは近くを通りますが、逸れる見込みです') : `${d} ごろ、いちばん近づきます`;
    ty = `<div class="ty"><div class="nh"><b>台風が${ld === 0 ? '目の前です' : '近づいています'}</b></div><p class="ty-s">${st}</p>
      <div class="lb">その日の予約の客に、振替を案内する</div><div class="seg wide" role="group" aria-label="振替の案内">${[[0, 'いつもどおり'], [1, '振替を案内する']].map(([v, n]) => `<button type="button" data-ty="${v}" aria-pressed="${t.act === v}" ${can ? '' : 'disabled'}>${n}</button>`).join('')}</div>
      <p class="hint">${can ? (ld === 1 ? 'きょうが締め切りです（2 日前まで）。' : `あと ${ld} 日のうちに決めます（2 日前まで）。`) : '締め切りました。'}直撃なら、案内した客が後日来るので ${TYV.days} 日のあいだ客足 +10 %。逸れたら、その日の客足が −30 %。直撃の日はどちらでも休業です。</p></div>`; }
  else if (t) ty = `<div class="ty"><p class="ty-s">${(d => t.hit ? `${d}、台風が直撃しました。` : `${d}、台風は逸れました。`)(ld === -1 ? 'きょう' : 'きのう')}${!!t.act === t.hit ? '進路の読みは当たりです。' : '進路の読みは外れでした。'}</p></div>`;
  return `<div class="sky2"><div>${skyChartHTML()}<div class="skn"><div class="skn-h"><b>${T.n}</b><span>${T.k}</span></div><p>${T.how}</p></div></div>
    <div>${ty}<div class="sk-f"><div class="lb">この先の天気</div>${[0, 1, 2].map(day).join('')}</div>
    <p class="hint">${any ? '雨の日は屋外の事業の客足が大きく落ちます。晴れと週末が重なる日は、料金を上げても客が来ます。' : '夏の事業を開業すると、天気が毎日の売上に効きます。'}</p>${B.n ? `<p class="hint">進路の読み：${B.n} 回のうち ${B.ok} 回が当たり。</p>` : ''}
    ${t ? '' : '<p class="hint">台風は、近づく 3〜4 日前から天気図の南に現れます。多いのは 8 月と 9 月です。</p>'}</div></div>`;
}
function tyLogHTML() {
  const L = (S.tyLog || []).slice().reverse(); if (!L.length) return '<p class="muted">この山に近づいた台風が、ここに残ります。</p>';
  return `<div class="hds">${L.map(q => { const ok = !!q.act === q.hit, km = Math.round(Math.abs(q.off) * 6.5 / 10) * 10; return `<div class="hd-r"><div class="hd-t"><b>${q.hit ? '直撃' : `${q.off < 0 ? '日本海側' : '東の海'}へ逸れた`}</b><small>${dlabel(new Date(S.startYear + 1 - (S.season - q.season), 6, 1 + q.d))}・第 ${q.season} 期・中心 ${Math.round(q.p / 5) * 5} hPa・山から 約 ${nf(km)} km</small></div><p class="hint">${q.act ? '振替を案内した' : 'いつもどおり営業した'}。<b class="${ok ? 'up' : 'dn'}">${ok ? '読みは当たり' : '読みは外れ'}</b>${q.act && q.hit ? '。後日の客足が増えた' : q.act ? '。その日の客足が減った' : ''}</p></div>`; }).join('')}</div>`;
}
function tyKey() { return !!S && S.phase === 'green' && tyCan(S) && tyLead(S) === 1 && GREENS.some(g => S.green[g.id]) && skyStop() !== 'off'; }   // 振替の締め切りの日
$('tab-sky').addEventListener('click', e => { const b = e.target.closest('[data-ty]'); if (!b || b.disabled) return; if (tyAct(S, +b.dataset.ty)) { sfx('tap'); save(); renderSky(); const q = document.querySelector(`[data-ty="${b.dataset.ty}"]`); if (q) q.focus(); } });
