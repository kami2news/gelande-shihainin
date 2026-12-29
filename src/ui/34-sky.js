/* ================= Ver2：「空」の道具 — 天気図・今夜の段取り・答え合わせ・雪の断面・天気図帳 ================= */
const SKV = { t: null, cl: true, raf: 0, sig: '' };
const SKC = () => isDark() ? { sea: '#0f2531', land: '#27424c', coast: '#5d7f8c', iso: '#9fb9c3', hi: '#7fb4ea', lo: '#ff8a7a', cold: '#7fb4ea', warm: '#ff8a7a', cloud: '255,255,255', ca: 0.5, tx: '#dcebf0', site: '#ffb27a' } : { sea: '#b4cdd8', land: '#f7f6f0', coast: '#7d929a', iso: '#3f5862', hi: '#1f5fa8', lo: '#c8382e', cold: '#1f5fa8', warm: '#c8382e', cloud: '255,255,255', ca: 0.95, tx: '#0f2630', site: '#c0440f' };
let CoastP = null; function coastPath() { return CoastP || (CoastP = new Path2D(COAST_A)); }
function skyK(i) { return i <= 0 ? skyPrev(S) : skyOf(S, i - 1); }
function skyAt(t) { const i = clamp(Math.floor(t), 0, 2), f = clamp(t - i, 0, 1), a = skyK(i), b = skyK(i + 1) || a, h = 9 + 24 * f; return { a, b, f, ma: skyMove(S, a, h + 24), mb: skyMove(S, b, h) }; }   // h は「前の日の 0 時から」の時刻。a の低気圧は通り過ぎたあとの位置
function skyGrid(o) { const st = 8, nx = 76, ny = 56, G = new Float32Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i * st, y = j * st; G[j * nx + i] = o.f <= 0 ? skyP(o.a, x, y, o.ma) : o.f >= 1 ? skyP(o.b, x, y, o.mb) : skyP(o.a, x, y, o.ma) * (1 - o.f) + skyP(o.b, x, y, o.mb) * o.f; } if (o.ex) for (const q of o.ex) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const dx = (i * st - q[0]) / q[3], dy = (j * st - q[1]) / q[4], e = dx * dx + dy * dy; if (e < 40) G[j * nx + i] += q[2] * Math.exp(-0.5 * e); } return { G, st, nx, ny }; }
function isoPath(g, lv) {   // 4 hPa ごとの等値線（マーチングスクエア）
  const { G, st, nx, ny } = g, p = new Path2D(); let any = 0;
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = G[j * nx + i] - lv, b = G[j * nx + i + 1] - lv, c = G[(j + 1) * nx + i + 1] - lv, d = G[(j + 1) * nx + i] - lv, P = [];
    if (a > 0 !== b > 0) P.push([i + a / (a - b), j]); if (b > 0 !== c > 0) P.push([i + 1, j + b / (b - c)]); if (c > 0 !== d > 0) P.push([i + d / (d - c), j + 1]); if (d > 0 !== a > 0) P.push([i, j + a / (a - d)]);
    for (let q = 0; q + 1 < P.length; q += 2) { p.moveTo(P[q][0] * st, P[q][1] * st); p.lineTo(P[q + 1][0] * st, P[q + 1][1] * st); any = 1; }
  } return any ? p : null;
}
function skyCloud(c, k, w, mv, C) {   // 雲：冬型は日本海の筋状の雲（寒気が強いほど大陸の近くから始まる）、里雪型は太い帯、低気圧は北と東に広がる雲
  if (!k || w < 0.04) return; const cl = a => `rgba(${C.cloud},${(a * w * C.ca).toFixed(3)})`; c.lineCap = 'round';
  if (k.t === 'yama' || k.t === 'sato' || k.t === 'yowa') {
    const st = k.t === 'yama' ? (k.w === 'blizzard' ? 0.75 + 0.25 * k.u : k.w === 'snow' ? 0.3 + 0.5 * k.u : 0.3) : k.t === 'sato' ? 0.6 : 0.16, r = mkRnd(77 + Math.round(k.j * 1000));
    for (let i = 0; i < 30; i++) { const f = i / 29, p0 = skyXY(128.6 + 11.5 * f, 38.2 + 9.4 * f), ang = 0.72 + (r() - 0.5) * 0.1, off = 118 - 96 * st + (r() - 0.5) * 22, len = 84 + 70 * st - Math.abs(f - 0.45) * 40, wob = r() * 6; if (r() > 0.45 + st * 0.7) continue;
      for (let q = 0; q < 9; q++) { const z = off + len * q / 9, x = p0[0] + Math.cos(ang) * z, y = p0[1] + Math.sin(ang) * z + Math.sin(q * 1.3 + wob) * 1.6; c.strokeStyle = cl(0.22 + 0.6 * q / 9); c.lineWidth = 1.6 + 3.4 * st * q / 9; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang) * len / 13, y + Math.sin(ang) * len / 13); c.stroke(); } }
    if (k.t === 'sato') { const a = skyXY(129.9, 41.2), b = siteXY(S), e = [b[0] - 10 + (k.j - 0.5) * 36, b[1] + 2]; for (let q = 0; q < 26; q++) { const f = q / 25, x = a[0] + (e[0] - a[0]) * f + Math.sin(f * 7) * 3, y = a[1] + (e[1] - a[1]) * f + Math.sin(f * 3.1) * 13; c.fillStyle = cl(0.4 + 0.5 * f); c.beginPath(); c.ellipse(x, y, 7 + 9 * f, 5 + 6 * f, 0.6, 0, 7); c.fill(); } }
  } else if (PASS.includes(k.t)) skySys(k).filter(q => q[6]).forEach((q, n) => { const x = q[0] + mv, y = q[1], R0 = k.t === 'tani' ? 0.62 : 1, r = mkRnd(31 + n); for (let i = 0; i < 46; i++) { const a = -2.5 + r() * 3.3, d = (14 + r() * 74) * R0; c.fillStyle = cl(0.17); c.beginPath(); c.ellipse(x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d * 0.85, 22 * R0, 13 * R0, 0, 0, 7); c.fill(); } for (let i = 0; i < 16; i++) { const f = i / 15; c.fillStyle = cl(0.3); c.beginPath(); c.ellipse(x - 14 * f - 62 * f * f, y + 96 * f * R0, 9, 11, 0.5, 0, 7); c.fill(); } });
}
function skyFront(c, k, w, mv, C) {
  if (!k || !['nihonkai', 'futatsu', 'nangan', 'tani'].includes(k.t) || w < 0.25) return; const L = skySys(k).filter(q => q[6]); c.save(); c.globalAlpha = clamp((w - 0.2) / 0.5, 0, 1);
  L.forEach((q, n) => { const x = q[0] + mv, y = q[1], K = k.t === 'tani' ? 0.7 : n ? 0.8 : 1, bz = (P, t) => [0, 1].map(d => (1 - t) * (1 - t) * P[0][d] + 2 * t * (1 - t) * P[1][d] + t * t * P[2][d]);
    [[[[x, y], [x - 6 * K, y + 58 * K], [x - 74 * K, y + 124 * K]], C.cold, 0], ...(k.t === 'tani' ? [] : [[[[x, y], [x + 46 * K, y + 8 * K], [x + 96 * K, y + 48 * K]], C.warm, 1]])].forEach(([P, col, wm]) => {
      c.strokeStyle = c.fillStyle = col; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 20; i++) { const p = bz(P, i / 20); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke();
      for (let i = 1; i < 6; i++) { const t = i / 6, p = bz(P, t), p2 = bz(P, t + 0.02), dx = p2[0] - p[0], dy = p2[1] - p[1], d = Math.hypot(dx, dy) || 1, nxx = (wm ? 1 : 1) * dy / d, nyy = -dx / d; c.beginPath(); if (wm) { c.arc(p[0], p[1], 4.6, Math.atan2(dy, dx) - Math.PI, Math.atan2(dy, dx)); } else { c.moveTo(p[0] - dx / d * 5, p[1] - dy / d * 5); c.lineTo(p[0] + dx / d * 5, p[1] + dy / d * 5); c.lineTo(p[0] + nxx * 8, p[1] + nyy * 8); } c.fill(); } }); });
  c.restore();
}
function drawSky(cvs, o, opt) {
  opt = opt || {}; const W0 = cvs.clientWidth || opt.w || 300, dpr0 = Math.min(2, window.devicePixelRatio || 1), k = W0 / SKYW0; const cw = Math.round(W0 * dpr0), ch = Math.round(SKYH0 * k * dpr0); if (cvs.width !== cw || cvs.height !== ch) { cvs.width = cw; cvs.height = ch; }
  const c = cvs.getContext('2d'), C = SKC(), th = opt.thumb; c.setTransform(k * dpr0, 0, 0, k * dpr0, 0, 0); c.fillStyle = C.sea; c.fillRect(0, 0, SKYW0, SKYH0); c.fillStyle = C.land; c.fill(coastPath());
  if (opt.cloud !== false) { skyCloud(c, o.a, 1 - o.f, o.ma, C); skyCloud(c, o.b, o.f, o.mb, C); }
  if (o.g) gUnder(c, o, C);
  c.strokeStyle = C.coast; c.lineWidth = th ? 2 : 1; c.lineJoin = 'round'; c.stroke(coastPath());
  const g = skyGrid(o); let lo = 1e9, hi = -1e9; for (const v of g.G) { if (v < lo) lo = v; if (v > hi) hi = v; }
  c.strokeStyle = C.iso; c.lineCap = 'round'; for (let lv = Math.ceil(lo / 4) * 4; lv <= hi; lv += 4) { const p = isoPath(g, lv); if (!p) continue; c.lineWidth = (lv % 20 === 0 ? 2.1 : 1.1) * (th ? 2 : 1); c.stroke(p); }
  if (th) return; skyFront(c, o.a, 1 - o.f, o.ma, C); skyFront(c, o.b, o.f, o.mb, C);
  // 高・低
  const R1 = 7, pts = []; for (let j = 3; j < g.ny - 3; j++) for (let i = 3; i < g.nx - 3; i++) { const v = g.G[j * g.nx + i]; let mx = 1, mn = 1; for (let y = -R1; y <= R1 && (mx || mn); y++) for (let x = -R1; x <= R1; x++) { if (!x && !y) continue; const jj = j + y, ii = i + x; if (jj < 0 || ii < 0 || jj >= g.ny || ii >= g.nx) continue; const q = g.G[jj * g.nx + ii]; if (q >= v) mx = 0; if (q <= v) mn = 0; } if (mx || mn) pts.push([i * g.st, j * g.st, mx, v]); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; pts.forEach(([x, y, h, v]) => { if (o.ty && !h && Math.hypot(x - o.ty.x, y - o.ty.y) < 34) return; c.fillStyle = h ? C.hi : C.lo; c.strokeStyle = C.land; c.lineWidth = 4; c.font = '900 26px "Zen Kaku Gothic New",sans-serif'; const s1 = h ? '高' : '低', s2 = String(Math.round(v / 2) * 2); c.strokeText(s1, x, y - 6); c.fillText(s1, x, y - 6); c.font = `600 ${Math.max(16, 12 / k)}px "Barlow Semi Condensed",sans-serif`; c.strokeText(s2, x, y + 15); c.fillText(s2, x, y + 15); });
  const fs = 12 / k; if (o.g) gOver(c, o, C, fs);
  // この山
  const p = siteXY(S); c.fillStyle = C.site; c.strokeStyle = C.land; c.lineWidth = 3; c.beginPath(); c.moveTo(p[0] - 8, p[1] + 6); c.lineTo(p[0], p[1] - 8); c.lineTo(p[0] + 8, p[1] + 6); c.closePath(); c.stroke(); c.fill();
  c.font = `700 ${Math.max(14, fs)}px "Zen Kaku Gothic New",sans-serif`; c.textAlign = 'left'; c.strokeText('この山', p[0] + 12, p[1] + 1); c.fillText('この山', p[0] + 12, p[1] + 1);
}
function skyNowT() { if (S.phase === 'green') return gNowT(); const h = slowHour(); if (S.phase !== 'season' || h == null) return 0; const q = h < 9 ? h + 24 : h; return S.last ? clamp((q - 9) / 24, 0, 0.98) : 0; }
function skyTLabel(t) { const base = S.day - 1, h = 9 + t * 24, d = Math.floor(h / 24), hh = Math.floor(h % 24), g = skyDate(base + d); return `${dlabel(g)} ${hh} 時`; }
/* 夜の時間の図：気温の線（予報でわかる）と、雪・雨の棒（夜が明けるまでわからない） */
function nightSVG(o) {   // o: tp, sn, rn, g(選んだ時刻), pick, cur
  const W1 = 640, Hh = o.sn ? 178 : 150, L = 34, Rr = 12, x = h => L + (h - 17) / 16 * (W1 - L - Rr), tp = o.tp, lo = Math.min(-8, ...tp) - 1, hi = Math.max(1, ...tp) + 1, y0 = 14, y1 = Hh - 52, y = t => y1 - (t - lo) / (hi - lo) * (y1 - y0); let h = '';
  const S0 = SHIFT[o.g === 'crew' ? 'fuke' : o.g]; if (S0 && o.g !== 'crew') h += `<rect x="${x(S0.a)}" y="${y0 - 8}" width="${x(S0.b) - x(S0.a)}" height="${y1 - y0 + 8}" class="nsh"/>`;
  for (let k = 17; k <= 33; k += 2) h += `<line x1="${x(k)}" x2="${x(k)}" y1="${y1}" y2="${y1 + 4}" class="nax"/><text x="${x(k)}" y="${y1 + 17}" class="ntx" text-anchor="middle">${k % 24}${k === 17 ? ' 時' : ''}</text>`;
  h += `<line x1="${L}" x2="${W1 - Rr}" y1="${y1}" y2="${y1}" class="nax"/><line x1="${L}" x2="${W1 - Rr}" y1="${y(0)}" y2="${y(0)}" class="nz"/><text x="${L - 5}" y="${y(0) + 4}" class="ntx" text-anchor="end">0 ℃</text>`;
  if (o.sn) { const mx = Math.max(3, ...o.sn, ...(o.rn || [])); o.sn.forEach((v, i) => { if (v > 0.05) h += `<rect x="${x(17 + i) + 2}" y="${y1 - v / mx * (y1 - y0 - 6)}" width="${x(18) - x(17) - 4}" height="${v / mx * (y1 - y0 - 6)}" class="nsn"/>`; }); (o.rn || []).forEach((v, i) => { if (v > 0.05) h += `<rect x="${x(17 + i) + 2}" y="${y1 - v / mx * (y1 - y0 - 6)}" width="${x(18) - x(17) - 4}" height="${v / mx * (y1 - y0 - 6)}" class="nrn"/>`; }); }
  h += `<polyline points="${tp.map((t, i) => `${x(17 + i).toFixed(1)},${y(t).toFixed(1)}`).join(' ')}" class="ntp"/>`; const im = tp.indexOf(Math.min(...tp)); h += `<circle cx="${x(17 + im)}" cy="${y(tp[im])}" r="3.4" class="ntd"/><text x="${clamp(x(17 + im), L + 26, W1 - 40)}" y="${y(tp[im]) + (y(tp[im]) > y1 - 16 ? -9 : 17)}" class="ntx b" text-anchor="middle">${tf(tp[im])} ℃</text>`;
  h += SHIFTK.map(k => { const q = SHIFT[k], on = o.g === k; return `<g class="ngb${on ? ' on' : ''}${o.pick ? ' pk' : ''}" ${o.pick ? `data-ng="${k}" tabindex="0" role="button" aria-pressed="${on}" aria-label="圧雪を${q.n}（${q.tm}）に"` : ''}><rect x="${x(q.a) + 1.5}" y="${y1 + 25}" width="${x(q.b) - x(q.a) - 3}" height="25" rx="2"/><text x="${(x(q.a) + x(q.b)) / 2}" y="${y1 + 42}" text-anchor="middle">${q.n}に圧雪</text></g>`; }).join('');
  h += `<line x1="${x(32.5)}" x2="${x(32.5)}" y1="${y0 - 8}" y2="${y1}" class="nop"/><text x="${x(32.5) - 4}" y="${y0 + 3}" class="ntx" text-anchor="end">開場</text>`; if (o.cur != null) h += `<line x1="${x(o.cur)}" x2="${x(o.cur)}" y1="${y0 - 8}" y2="${y1}" class="ncu"/>`;
  return `<svg class="nsvg" viewBox="0 0 ${W1} ${Hh}" role="${o.pick ? 'group' : 'img'}" aria-label="17 時から翌朝 9 時までの気温${o.sn ? 'と降雪' : ''}">${h}</svg>`;
}
function bookPlot(k, cur) {   // この山での経験：手がかりの数字と、実際に積もった雪
  const B = S.skyBook[k.t], o = B ? B.o.filter(q => !q[2]) : [], m = skyMetric(k), W1 = 300, Hh = 128, L = 30, b0 = Hh - 24; if (o.length < 2) return `<p class="hint">この型の夜は、この山でまだ ${B ? B.n : 0} 回。回数を重ねると、${m.l}と積もる量の関係がここに点で残ります。</p>`;
  const xs = o.map(q => q[0]).concat(m.v), xa = Math.min(...xs) - 1, xb = Math.max(...xs) + 1, ym = Math.max(12, ...o.map(q => q[1])) * 1.12, x = v => L + (v - xa) / (xb - xa) * (W1 - L - 10), y = v => b0 - v / ym * (b0 - 10); const near = o.filter(q => Math.abs(q[0] - m.v) <= (m.u === '本' ? 0.6 : 2.5)).map(q => q[1]).sort((a, b) => a - b);
  let h = `<line x1="${L}" x2="${W1 - 6}" y1="${b0}" y2="${b0}" class="nax"/>`; [10, 25].filter(v => v < ym).forEach(v => { h += `<line x1="${L}" x2="${W1 - 6}" y1="${y(v)}" y2="${y(v)}" class="nz"/><text x="${L - 4}" y="${y(v) + 4}" class="ntx" text-anchor="end">${v}</text>`; });
  h += `<rect x="${x(m.v) - 7}" y="6" width="14" height="${b0 - 6}" class="nsh"/>` + o.map((q, i) => `<circle cx="${x(q[0]) + ((i * 7) % 5 - 2) * 1.6}" cy="${y(q[1])}" r="3.6" class="bpt"/>`).join('') + `<text x="${clamp(x(m.v), L + 24, W1 - 34)}" y="${Hh - 6}" class="ntx b" text-anchor="middle">あすは ${m.v} ${m.u}</text>`;
  return `<svg class="nsvg bk" viewBox="0 0 ${W1} ${Hh}" role="img" aria-label="${m.l}と降雪の記録">${h}</svg><p class="hint">縦は積もった量（cm）、横は${m.l}。${near.length ? `似た日は ${near.length} 回、${near.length > 1 ? near[0] + '〜' + near[near.length - 1] : near[0]} cm でした。` : 'ちょうど似た日は、まだありません。'}</p>`;
}
function skyChartHTML() { return `<div class="skc"><canvas id="skyCv" aria-label="天気図"></canvas><div class="skt num" id="skyT"></div></div><div class="sks"><input type="range" id="skyR" min="0" max="3" step="0.02" aria-label="天気図の時刻"><div class="skd">${['きょう', 'あす', 'あさって', '3 日後'].map((x, i) => `<button type="button" data-skt="${i}">${x} 9 時</button>`).join('')}</div></div>`; }
function skyTonight() {
  const N = nightOf(S), ses = S.phase === 'season', b = N && N.b; if (!N) return '<p class="muted">冬の営業が始まると、毎日の天気図が届きます。</p>'; const T = SKYT[b.t], m = skyMetric(b), np = S.np, has = S.lv.groomer > 0, tm = dlabel(dateOf(S, S.day)), k = S.skyS, snowy = b.w === 'snow' || b.w === 'blizzard';
  const crew = staffLv(S, 'groom');
  return `<div class="sky2"><div>${skyChartHTML()}
    <div class="skn"><div class="skn-h"><b>${T.n}</b><span>${T.k}</span></div><p>${T.how}</p><div class="skm"><span>あす 9 時の${m.l}</span><b class="num">${m.v}</b><span>${m.u}</span></div></div></div>
   <div><div class="nh"><b>あす ${tm}</b><span>${wxIcon(b.w, 18)}${WX[b.w].n} ${tf(b.tp)} ℃</span></div>
    <p class="hint">予報でわかるのは天気と気温まで。どれだけ、いつ降るかは天気図から読みます。</p>
    <div class="sk-q"><div class="lb">あすまでに積もる雪を読む${k.n ? `<span class="num">的中 ${k.hit}/${k.n}（${Math.round(k.hit / k.n * 100)} %）</span>` : ''}</div><div class="seg wide n4" role="group" aria-label="積もる雪の読み">${CALLS.map((x, i) => `<button type="button" data-np="call:${i}" aria-pressed="${np.call === i}" ${ses ? '' : 'disabled'}>${x}</button>`).join('')}</div></div>
    ${snowy ? bookPlot(b) : ''}<div class="sk-f"><div class="lb">この先</div>${[1, 2].map(i => { const q = skyOf(S, i); return q ? `<div><span>${dlabel(dateOf(S, S.day + i))}</span>${wxIcon(q.w, 20)}<b>${WX[q.w].n} ${tf(q.tp)} ℃</b><small>${SKYT[q.t].n}</small></div>` : ''; }).join('')}<p class="hint">2 日より先の予報は、入れ替わることがあります。</p></div></div></div>
   <div class="sk-n"><div class="nh"><b>今夜の段取り</b><span class="sp"></span><label class="tgl"><input type="checkbox" data-npx="crew" ${np.g === 'crew' ? 'checked' : ''}> 圧雪の担当に任せる${crew ? '' : '（経験が浅い）'}</label></div>
    ${has ? nightSVG({ tp: N.tp, g: np.g, pick: 1 }) : '<p class="hint">圧雪車がないので、圧雪の段取りはできません。</p>'}
    ${raceEve()}${has ? `<p class="hint">${np.g === 'crew' ? `担当が時刻を決めます。いまの腕なら、良い時刻を選べるのは約 ${Math.round((0.4 + 0.18 * crew) * 100)} %。` : SHIFT[np.g].d + '。この時刻は、変えるまで毎晩続きます。'}</p>${ses ? '<button type="button" class="btn small" data-watch="1">今夜の圧雪を見に行く</button>' : ''}` : ''}
    <div class="skx"><div><div class="lb">圧雪せずに残すコース</div><div class="seg wide" role="group" aria-label="圧雪せずに残すコース">${[0, 1, 2].map(v => `<button type="button" data-np="leave:${v}" aria-pressed="${np.leave === v}" ${v > nCourses(S) - 1 ? 'disabled' : ''}>${v ? v + ' 本' : 'なし'}</button>`).join('')}</div><p class="hint">夜に 12 cm 以上積もれば、朝いちの新雪として喜ばれます。外すと荒れた斜面が残るだけです。</p></div>
     <div><div class="lb">早出の除雪（${EARLY_COST} 万円）</div><div class="seg wide" role="group" aria-label="早出の除雪">${[[0, 'なし'], [1, '頼む']].map(([v, n]) => `<button type="button" data-np="early:${v}" aria-pressed="${!!np.early === !!v}">${n}</button>`).join('')}</div><p class="hint">15 cm 以上積もった朝は、駐車場と通路が早く開き、客足 +3 %・満足度 +1.5。</p></div>
     <div><div class="lb">今夜だけの造雪</div><div class="seg wide" role="group" aria-label="今夜だけの造雪">${[['', 'いつも'], [0, '止める'], [2, 'フル']].map(([v, n]) => `<button type="button" data-np="gun:${v}" aria-pressed="${(np.gun == null ? '' : np.gun) === v}" ${S.lv.snowgun > 0 ? '' : 'disabled'}>${n}</button>`).join('')}</div><p class="hint">いつも：${GUNMODE[S.cfg.gun].n}。冷え込む夜ほど、よく雪ができます。</p></div></div>
    <div class="sk-st"><span class="lb">再生中に、夕方で止めて知らせる</span><div class="seg" role="group" aria-label="夕方に止める夜">${[['key', '山場の夜だけ'], ['all', '雪と雨の夜'], ['off', '止めない']].map(([v, n]) => `<button type="button" data-npx="stop:${v}" aria-pressed="${skyStop() === v}">${n}</button>`).join('')}</div></div></div>`;
}
function skyAnswer(small) {
  const n = S.nres; if (!n || n.season !== S.season) return small ? '' : '<p class="muted">一晩明けると、ここに答え合わせが出ます。</p>'; const l = S.last, T = SKYT[n.t], good = n.dq >= 1.5, bad = n.dq <= -1.5, wet = n.w === 'rain';
  const head = n.hit === true ? `読みが当たりました。積雪は ${n.cm} cm` : n.hit === false ? `読みは外れ。積もったのは ${n.cm} cm` : wet ? '雨の夜でした' : n.cm < 1 ? '雪は降りませんでした' : `新雪 ${n.cm} cm`;
  const gline = !n.has ? '' : `<div class="an-r ${good ? 'up' : bad ? 'dn' : ''}"><b>${n.by === 'crew' ? '担当の判断：' : ''}${SHIFT[n.g].n}に圧雪</b><span class="num">雪質 ${n.dq >= 0 ? '+' : '−'}${Math.abs(n.dq).toFixed(1)}</span></div><ul class="an-w">${n.why.map(w => `<li class="${w[0]}">${w[1]}</li>`).join('')}</ul>${n.room >= 2 && n.best !== n.g ? `<p class="hint">この夜は「${SHIFT[n.best].n}」が合っていました（あと +${n.room.toFixed(1)}）。</p>` : n.best === n.g && n.room < 0.5 ? '<p class="hint">この夜の、いちばん良い時刻でした。</p>' : ''}`;
  const ext = [n.leave ? (n.lok ? `残した ${n.leave} 本の新雪が、朝いちの客に喜ばれた` : `残した ${n.leave} 本は雪が足りず、荒れた斜面のままだった`) : '', n.early ? (n.eok ? '早出の除雪で、駐車場が開場前に開いた' : '早出の除雪は、出番がなかった') : ''].filter(Boolean);
  return `<div class="an${small ? ' sm' : ''}"><div class="an-t"><span class="lb">${l ? esc(l.label) : ''} の朝の答え合わせ</span><h3>${head}</h3><p class="hint">${T.n}。${NKIND[n.kind]}${n.call != null ? `。あなたの読みは「${CALLS[n.call]}」` : ''}</p></div>
    ${small ? '' : nightSVG({ tp: n.tp, sn: n.sn, rn: n.rn, g: n.g })}<div class="an-g">${gline}${ext.length ? `<ul class="an-w">${ext.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${!small && S.phase === 'season' && DASH_MQ.matches ? '<button type="button" class="btn small" data-ride="" style="margin-top:10px">自分で滑って確かめる</button>' : ''}</div></div>`;
}
function packHTML() {
  const p = (S.pack || []).slice().reverse(), dep = S.depth, a = avalLv(S), H1 = 330; if (!p.length || dep < 1) return '<p class="muted">雪が積もると、ここに断面が出ます。</p>'; let y = 0; const tot = p.reduce((q, l) => q + l.h, 0) || 1; let rows = '', labs = '', ly = -20;
  p.forEach(l => { const h = Math.max(l.k === 'shimo' || l.k === 'hyou' ? 4 : 2, l.h / tot * (H1 - 20)), K = SNK[l.k]; rows += `<rect x="60" y="${y.toFixed(1)}" width="150" height="${h.toFixed(1)}" fill="${K.c}" class="pk-l"/>`; if (l.k === 'zarame') for (let i = 0; i < h * 1.6; i++) rows += `<circle cx="${66 + (i * 37) % 140}" cy="${(y + 3 + (i * 13) % Math.max(1, h - 5)).toFixed(1)}" r="1.5" fill="#7f9aa9"/>`; const my = Math.max(ly + 17, y + h / 2 + 4); ly = my; labs += `<path d="M212 ${(y + h / 2).toFixed(1)}L226 ${(my - 4).toFixed(1)}" class="pk-c"/><text x="230" y="${my.toFixed(1)}" class="ntx${l.k === 'shimo' ? ' bad' : ''}">${K.n}${l.h >= 1.5 ? ` ${Math.round(l.h)} cm` : ''}</text>`; y += h; });
  const HH = Math.max(y, ly) + 8; let ax = ''; const stp = dep > 150 ? 50 : dep > 60 ? 20 : 10; for (let v = 0; v <= dep; v += stp) { const yy = y - v / dep * y; ax += `<line x1="54" x2="60" y1="${yy.toFixed(1)}" y2="${yy.toFixed(1)}" class="nax"/><text x="50" y="${(yy + 4).toFixed(1)}" class="ntx" text-anchor="end">${v}</text>`; }
  return `<div class="sky2 pk"><div><svg class="nsvg" viewBox="0 0 380 ${HH.toFixed(0)}" role="img" aria-label="積雪の断面">${ax}${rows}<line x1="60" x2="210" y1="${y}" y2="${y}" class="nax"/>${labs}</svg></div><div><div class="nh"><b>雪崩の危険度</b></div><div class="av av${a.lv}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= a.lv ? 'on' : ''}"></i>`).join('')}<b class="num">${a.lv}</b><span>${AVN[a.lv]}</span></div>
    <ul class="an-w"><li>この数日の新しい雪：約 ${a.nw} cm</li><li class="${a.weak ? 'bad' : ''}">${a.weak ? '新しい雪の下に、霜の弱い層が埋もれています' : '埋もれた弱い層は見つかっていません'}</li>${S.hoar ? '<li>いま雪の表面に、霜の結晶が育っています。次に雪が乗ると弱い層になります</li>' : ''}</ul>
    <p class="hint">危険度が高い日に雪崩注意報が出たら、巡回を強めて営業しても起きやすくなります。点検で閉める判断の材料に。</p><details class="more"><summary>雪の名前<span class="muted">日本雪氷学会の分類から</span></summary><dl class="snl"><dt>新雪</dt><dd>降ったばかりの、結晶の形が残る雪。</dd><dt>しまり雪</dt><dd>重みで詰まり、粒どうしがつながった丈夫な雪。</dd><dt>ざらめ雪</dt><dd>溶けたり凍ったりをくり返した、粗い粒の雪。</dd><dt>霜の層</dt><dd>晴れて冷え込んだ夜に育つ霜の結晶。もろく、雪崩の滑り面になります。</dd></dl></details></div></div>`;
}
function bookHTML() { const B = S.skyBook, seen = Object.keys(SKYT).filter(k => B[k]).length; return `<p class="hint">出会った型 ${seen} / 9。出会うと天気図が残り、この山での降り方が書き足されます。</p><div class="bkg">${Object.keys(SKYT).map(k => { const T = SKYT[k], b = B[k], o = b ? b.o.filter(q => !q[2]).map(q => q[1]) : []; return `<div class="card bkc${b ? '' : ' no'}">${b ? `<canvas data-bk="${k}" aria-hidden="true"></canvas>` : '<div class="bk0" aria-hidden="true"></div>'}<div class="bk-t"><b>${b ? T.n : 'まだ見ぬ型'}</b>${b ? `<span class="num">${b.n} 回</span>` : ''}</div>${b ? `<p class="hint">${T.k}</p><p class="bk-s">この山では ${o.length ? `平均 <b class="num">${Math.round(o.reduce((x, y) => x + y, 0) / o.length)}</b> cm、最大 <b class="num">${Math.max(...o)}</b> cm` : '雨'}</p>` : '<p class="hint">この型の日が来るまで、伏せてあります。</p>'}</div>`; }).join('')}</div>
  <details class="more"><summary>天気図の読み方と出典</summary><ul class="how"><li>等圧線は 4 hPa ごと。間隔が狭いほど風が強くなります。</li><li>冬型の日は、日本海の筋状の雲が大陸の岸の近くから始まるほど、寒気が強いしるしです。</li><li>低気圧は、この図では 1 時間に約 45 km 東へ進みます。「この山」の真上を通る時刻が、いちばん降る時刻です。</li><li>夜に圧雪した雪が固まるには約 8 時間かかります（WSL/SLF の圧雪の手引き、ドイツ・オーストリアのスキー場の説明）。</li><li>山雪型・里雪型：気象庁「北陸地方の天候」、tenki.jp。JPCZ・冬型の気圧配置：気象庁 予報用語。海岸線：Natural Earth。</li><li>天気図はゲームのために描いた架空のもので、雪質や満足度への効き目はゲームの目安です。</li></ul></details>`; }
function skyStop() { try { return localStorage.getItem('gelande-skystop') || 'key'; } catch (e) { return 'key'; } }
/* 今夜の圧雪を見に行く：決めた時刻まで時計を進め、夜がゆっくり流れる速さにする。3D なら圧雪車の後ろにつく。夜が明けたら元の速さに戻す */
let WG = null;
function watchGroom() {
  if (!S || S.phase !== 'season' || !S.last) return; const g = SHIFT[S.np.g] || SHIFT.fuke, cl = S.lv.lights > 0 ? 21.5 : 17.5; if (!WG) WG = { sp: speed, day: S.day }; slowHour(); speed = 60; dayFresh = false; SKV.asked = S.season + ':' + S.day;
  keepHour(Math.max(cl, g.a) + 0.12); if (bxOn()) bxWin(false); if (ciOn()) ciClose(); const h = Math.max(cl, g.a) + 0.12, [h0, h1] = dayWin(); dayF = clamp((h - h0) / (h1 - h0), 0, 0.99); acc = dayF * STEP[speed]; skiers = []; playing = true; renderControls(); if (g3on && window.G3R && window.G3R.followCat) setTimeout(() => window.G3R.followCat(), 500);
}
function watchEnd() { if (WG && S && (S.day !== WG.day || S.phase !== 'season')) { if (speed === 60) { const hv = slowHour(); speed = WG.sp; keepHour(hv); } WG = null; renderControls(); } }
function skyKeyNight() { if (!S || S.phase !== 'season' || !S.last) return false; if (raceIn(S) === 0 && skyStop() !== 'off') return true; const b = skyOf(S, 0); if (!b || !(S.lv.groomer > 0)) return false; const wet = ['snow', 'blizzard', 'rain'].includes(b.w), we = dayInfo(dateOf(S, S.day)).tag !== '平日'; const m = skyStop(); return m === 'all' ? wet : m === 'key' ? b.w === 'blizzard' || b.w === 'rain' || (b.w === 'snow' && we) : false; }
function renderSky() {
  if (!S) return; v2Ensure(S); const live = S.phase === 'season' || S.phase === 'pre'; setHTML($('skyA'), live ? skyTonight() : S.phase === 'green' ? gskyHTML() : '<p class="muted">天気図と夜の段取りは、冬の営業で使います。</p>'); setHTML($('skyB'), S.phase === 'green' || S.phase === 'gend' ? tyLogHTML() : skyAnswer()); setHTML($('skyC'), packHTML()); setHTML($('skyD'), bookHTML());
  const r = $('skyR'); if (r && document.activeElement !== r) r.value = SKV.t == null ? Math.max(skyNowT(), 0) : SKV.t; skyPaint(true);
  document.querySelectorAll('canvas[data-bk]').forEach(cn => { if (cn._d || !cn.clientWidth) return; cn._d = 1; const t = cn.dataset.bk, k = { t, u: 0.7, j: 0.5, pk: 24, w: ['yama', 'sato', 'nangan', 'futatsu', 'tani'].includes(t) ? 'snow' : t === 'nihonkai' ? 'rain' : 'fine' }; const m = PASS.includes(t) ? siteXY(S)[0] - skySys(k)[0][0] : 0; drawSky(cn, { a: k, b: k, f: 0, ma: m, mb: m }, { thumb: true }); });
}
function skyPaint(force) {
  const cn = $('skyCv'); if (!cn || !cn.clientWidth || !S || !S.forecast ) return; if (S.phase === 'green' && !S.last) return; const t = SKV.t == null ? skyNowT() : SKV.t, sig = [S.season, S.day, t.toFixed(3), cn.clientWidth, isDark(), S.loc].join('|'); if (!force && sig === SKV.sig) return; SKV.sig = sig;
  { const o = S.phase === 'green' ? gskyAt(t) : skyAt(t); if (!o) return; drawSky(cn, o); } $('skyT').textContent = skyTLabel(t); const r = $('skyR'); if (r && SKV.t == null && document.activeElement !== r) r.value = t; document.querySelectorAll('[data-skt]').forEach(b => b.setAttribute('aria-pressed', String(Math.abs(+b.dataset.skt - t) < 0.02)));
}
{ const el = $('tab-sky');
  el.addEventListener('input', e => { if (e.target.id === 'skyR') { SKV.t = +e.target.value; skyPaint(); } });
  el.addEventListener('change', e => { const d = e.target.dataset.npx; if (d === 'crew') { setNP(S, 'g', e.target.checked ? 'crew' : 'fuke'); save(); renderSky(); } });
  const act = e => { const g = e.target.closest('[data-ng]'), b = e.target.closest('button'); if (g) { setNP(S, 'g', g.dataset.ng); sfx('tap'); save(); renderSky(); const q = el.querySelector(`[data-ng="${g.dataset.ng}"]`); if (q && e.type === 'keydown') q.focus(); return; } if (!b || b.disabled) return;
    if (b.dataset.watch) { watchGroom(); return; }
    if (b.dataset.skt) { SKV.t = +b.dataset.skt; const r = $('skyR'); if (r) r.value = SKV.t; skyPaint(); return; }
    if (b.dataset.np) { const [k, v] = b.dataset.np.split(':'); setNP(S, k, k === 'early' ? v === '1' : v === '' ? null : k === 'call' && S.np.call === +v ? null : +v); sfx('tap'); save(); renderSky(); }
    else if (b.dataset.npx && b.dataset.npx.startsWith('stop:')) { try { localStorage.setItem('gelande-skystop', b.dataset.npx.slice(5)); } catch (er) { } SKV.stopSet = b.dataset.npx.slice(5); renderSky(); } };
  el.addEventListener('click', act); el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-ng]')) { e.preventDefault(); act(e); } }); }
