/* ================= Ver2 α8：遊ぶ画面 =================
   営業の計算には触らない。進み具合を見せる・褒める・手応えを返すための層。
   目標とスタンプ（S.fun）／完成と昇格のお祝い／数字の弾み／空の移り変わる時計／案内役のユキマル／道具の合図 */
var FUN = { S: null, snap: null, q: [], busy: 0, m: null, r: null, palT: 0, palK: '', palTap: 0, ready: false, conf: [] };
const GSTEP = {
  v: [200, 400, 600, 800, 1000, 1300, 1600, 2000, 2500, 3000, 4000, 5000, 6500, 8000, 10000, 15000, 20000],
  s: [3, 5, 7, 10, 14, 21, 30, 45, 60, 90], h: [1, 3, 5, 10, 20, 30, 50, 80], r: [30, 40, 50, 60, 70, 80, 90, 100], k: [1, 2, 3, 4, 5, 6], b: [1, 3, 6, 10, 15, 21, 28, 36]
};
const GN2 = { v: ['にぎわい', n => `1 日に ${nf(n)} 人を迎える`, 'biz'], s: ['連続黒字', n => `黒字を ${n} 日つづける`, 'biz'], h: ['雪読み', n => n === 1 ? '夜の雪の読みを当てる' : `雪の読みを ${n} 回当てる`, 'sky'], r: ['評判', n => `評判を ${n} にする`, 'log'], k: ['昇格', n => `「${RANK_NAMES[n]}」に昇格する`, 'mgmt'], b: ['山づくり', n => n === 1 ? '施設かコースを 1 つ増やす' : `施設とコースを合わせて ${n} 段増やす`, 'fac'] };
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
function funTick() {   // 越えた目標にスタンプを押す
  const s = S; if (!s || s.demo || s.phase === 'over') return; funEnsure(s); const N = funNow(s); s.fun.v = N.v; const got = [];
  Object.keys(GSTEP).forEach(k => GSTEP[k].forEach(x => { if (x > s.fun.base[k] && !s.fun.done[k + x] && N[k] >= x) { s.fun.done[k + x] = [s.season, s.last ? s.last.label : '開幕前']; got.push([k, x]); } }));
  got.filter(g => g[0] !== 'k').slice(0, 3).forEach(([k, x]) => funParty({ art: stampSVG(k, x, 88), lb: '目標達成', t: GN2[k][1](x), sub: `スタンプが ${Object.keys(s.fun.done).length} 個になりました`, snd: 'stamp', st: true }));
}
/* ---------- スタンプ ---------- */
const STC2 = { v: '#2f9bea', s: '#e5352f', h: '#7a52e0', r: '#e08a00', k: '#2b8f47', b: '#96613a' }, STI = { v: 'ops', s: 'biz', h: 'sky', r: 'mgmt', k: 'crs', b: 'fac' };
function stampSVG(k, n, sz, off) { const c = off ? '#9fb0c8' : STC2[k], lb = k === 'k' ? RANK_NAMES[n].replace(/の.*|スキー場|ゲレンデ/g, '').slice(0, 4) || '昇格' : nf(n); return `<svg viewBox="0 0 100 100" width="${sz || 72}" height="${sz || 72}" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="${off ? 'none' : '#fff'}" stroke="${c}" stroke-width="5" ${off ? 'stroke-dasharray="7 6"' : 'stroke-dasharray="3 5.030" stroke-linecap="round"'}/><circle cx="50" cy="50" r="38" fill="${off ? 'none' : c}"/><g transform="translate(34 18) scale(1)" style="--tc:${c}" opacity="${off ? .5 : 1}">${off ? '' : TOOLI[STI[k]]}</g><text x="50" y="74" text-anchor="middle" font-family="var(--f-display)" font-weight="900" font-size="${lb.length > 5 ? 15 : lb.length > 3 ? 18 : 22}" fill="${off ? c : '#fff'}">${lb}</text></svg>`; }
function showStamps() {
  const f = S.fun, n = Object.keys(f.done).length; let h = `<div class="eyebrow">スタンプ帳</div><h2>${esc(S.name)}のあゆみ</h2><p class="hint">目標を越えると、その日のスタンプが押されます。いま <b class="num">${n}</b> 個。</p><div class="stmg">`;
  Object.keys(GSTEP).forEach(k => { const L = GSTEP[k].filter(x => x > f.base[k]); if (!L.length) return; h += `<div><div class="lb">${GN2[k][0]}</div><div class="stmps">${L.map((x, i) => { const d = f.done[k + x]; return i > 0 && !d && !f.done[k + L[i - 1]] ? '' : `<div class="stmp${d ? ' on' : ''}" title="${esc(GN2[k][1](x))}">${stampSVG(k, x, 64, !d)}<small>${d ? `${d[0]} 期 ${esc(d[1])}` : 'つぎ'}</small></div>`; }).join('')}</div></div>`; });
  sheet.innerHTML = h + '</div><div class="np-act"><span class="sp"></span><button class="btn primary" type="button" data-act="close">閉じる</button></div>'; sheet.classList.add('wide'); openModal();
}
/* ---------- お祝い：完成・昇格・達成 ---------- */
function funParty(o) { if (typeof FT !== 'undefined' && FT.on) return; FUN.q.push(o); if (FUN.q.length > 4) FUN.q.splice(0, FUN.q.length - 4); }
function funPartyRun() {
  if (FUN.busy || !FUN.q.length || modalOpen() || !$('start').hidden) return; const c = $('app').classList; if (c.contains('riding') || c.contains('photo') || c.contains('drawing') || c.contains('intro')) return;
  const o = FUN.q.shift(), el = $('party'), fast = playing && speed <= 5; el.innerHTML = `<div class="pt${o.st ? ' st' : ''}${o.big ? ' big' : ''}"><div class="pt-a">${o.art}</div><div class="pt-t"><small>${o.lb}</small><b>${esc(o.t)}</b>${o.sub ? `<span>${esc(o.sub)}</span>` : ''}</div></div>`; el.hidden = false; FUN.busy = 1; sfx(o.snd || 'done'); if (!fast || o.big) funConfetti(o.big ? 150 : 70); palSay('happy', o.pal || pickOne(['やったね、支配人！', 'いい調子！', 'みんな喜んでるよ！'])); const ms = o.big ? 3400 : fast ? 1300 : 2500; setTimeout(() => { el.firstChild && el.firstChild.classList.add('out'); setTimeout(() => { el.hidden = true; FUN.busy = 0; }, reduceMotion ? 0 : 220); }, ms);
}
const pickOne = a => a[Math.floor(Math.random() * a.length)];
function funDiff() {   // 前に描いたときと見比べて、できあがったものを祝う
  const s = S, ri = rankInfo(s), sn = { lv: Object.assign({}, s.lv), co: nCourses(s), lf: {}, rk: ri.i }; s.lifts.forEach(l => { sn.lf[l.id] = l.cons ? 1 : 0; }); const p = FUN.S === s ? FUN.snap : null; FUN.S = s; FUN.snap = sn; if (!p || s.demo) return;
  ORDER.forEach(id => { if (id === 'course') return; const a = p.lv[id] | 0, b = sn.lv[id] | 0; if (b > a) funParty({ art: facArt(id, b), lb: a ? '増強が完成' : '新しく開店', t: FAC[id].name + (a ? `が ${b} 段に` : 'ができました'), sub: FAC[id].names[b].replace(/（.*$/, ''), snd: 'done' }); });
  if (sn.co > p.co) funParty({ art: facArt('course', sn.co), lb: '新しいコース', t: `コースが ${sn.co} 本になりました`, sub: '初滑りのお客さんが並んでいます', snd: 'done' });
  s.lifts.forEach(l => { const a = p.lf[l.id]; if (a === 1 && !l.cons || a == null && !l.cons) funParty({ art: liftArt(l.type), lb: '索道が完成', t: liftName(s, l) + 'が動き出します', sub: LIFT_TYPES[l.type].seats || '', snd: 'done' }); });
  if (sn.rk > p.rk) funParty({ art: emblem(sn.rk, 84), lb: '昇格', t: RANK_NAMES[sn.rk], sub: 'スキー場の格が上がりました', snd: 'fan', big: true, pal: 'すごい！ 看板を書きかえなきゃ！' });
}
function funConfetti(n) {
  if (reduceMotion) return; const cn = $('confetti'); cn.hidden = false; const d = Math.min(2, devicePixelRatio || 1); cn.width = innerWidth * d; cn.height = innerHeight * d; const g = cn.getContext('2d'), C = ['#ff5d46', '#ffc531', '#35b86a', '#2f9bea', '#ffffff', '#ff8ab0'], run = FUN.conf.length > 0;
  for (let i = 0; i < n; i++) { const l = i % 2 ? 1 : -1; FUN.conf.push({ x: innerWidth / 2 + l * (120 + Math.random() * 160), y: 190 + Math.random() * 40, vx: l * (40 + Math.random() * 360), vy: -180 - Math.random() * 380, r: Math.random() * 6, w: (Math.random() - .5) * 12, s: 5 + Math.random() * 7, c: C[i % C.length], t: 0, life: 1.4 + Math.random() * 1.1, sn: i % 5 === 0 }); } if (run) return; let t0 = performance.now();
  const fr = t => { const dt = Math.min(.05, (t - t0) / 1000); t0 = t; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); FUN.conf = FUN.conf.filter(p => (p.t += dt) < p.life); FUN.conf.forEach(p => { p.vy += 620 * dt; p.vx *= 1 - 1.6 * dt; p.vy *= 1 - .9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt; g.save(); g.globalAlpha = Math.min(1, (p.life - p.t) * 3); g.translate(p.x, p.y); g.rotate(p.r); if (p.sn) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 3; k++) { g.rotate(Math.PI / 3); g.moveTo(-p.s * .8, 0); g.lineTo(p.s * .8, 0); } g.stroke(); } else { g.fillStyle = p.c; g.scale(1, Math.cos(p.t * 9 + p.r)); g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); } g.restore(); }); if (FUN.conf.length) requestAnimationFrame(fr); else { g.clearRect(0, 0, innerWidth, innerHeight); cn.hidden = true; } }; requestAnimationFrame(fr);
}
/* ---------- 上の帯：数字の弾みと、増えたぶんの札 ---------- */
function funFly(sel, txt, up) { const t = document.querySelector(sel); if (!t || !t.offsetParent || reduceMotion) return; t.querySelectorAll('.fly').forEach(e => e.remove()); const e = document.createElement('i'); e.className = 'fly ' + (up ? 'up' : 'dn'); e.textContent = txt; t.appendChild(e); t.classList.remove('bump'); void t.offsetWidth; t.classList.add('bump'); setTimeout(() => e.remove(), 1500); }
function funHUD() {
  if (!FUN.ready || !S) return; const ri = rankInfo(S), a = RANK_SCORE[ri.i], f = ri.next ? clamp((ri.score - a) / (ri.next - a), 0, 1) : 1; setHTML($('hdEmb'), emblem(ri.i, 46)); setHTML($('hdRk'), `<i><b style="width:${(f * 100).toFixed(0)}%"></b></i>`); $('hdRk').title = ri.next ? `次の規模まで ${ri.score} / ${ri.next}` : '最高の規模です';
  { const cm = $('ciCo'), mk = cm && cm.querySelector('.mk'); if (mk) setHTML(mk, emblem(ri.i, 34)); }
  if (FUN.S === S && FUN.m != null && Math.abs(S.money - FUN.m) >= 1) { const d = Math.round(S.money - FUN.m); funFly(ciOn() ? '#ciCo' : '.tile.t-money', (d >= 0 ? '+' : '−') + (Math.abs(d) >= 10000 ? fmtM(Math.abs(d)) : nf(Math.abs(d)) + ' 万'), d >= 0); funRoll($('mMoney'), FUN.m, S.money, fmtM); }
  if (FUN.S === S && FUN.r != null && Math.round(S.rep) !== Math.round(FUN.r)) { const d = Math.round(S.rep) - Math.round(FUN.r); funFly('.tile.t-rep', (d > 0 ? '+' : '−') + Math.abs(d), d > 0); } FUN.m = S.money; FUN.r = S.rep;
  $('resortName').style.fontSize = S.name.length > 12 ? '12px' : S.name.length > 10 ? '13.5px' : ''; const l = S.last, sm = isSummer(), sf = l && !sm ? l.snowfall || 0 : 0, sc = sm || (l && (l.w === 'rain' || l.temp > 4)) ? 0 : sf >= 15 ? 12 : sf >= 4 ? 8 : S.depth > 60 ? 4 : 0; document.documentElement.style.setProperty('--sc', sc + 'px');
  funGoalsDraw(); funBadges();
}
function funRoll(el, a, b, fmt, ms) { if (!el || reduceMotion) return; const t0 = performance.now(), id = el._ro = (el._ro || 0) + 1, D = ms || 520; const f = t => { if (el._ro !== id) return; const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(Math.round(a + (b - a) * e)); if (k < 1) requestAnimationFrame(f); }; el.textContent = fmt(Math.round(a)); requestAnimationFrame(f); }
function funGoalsDraw() {
  const el = $('goalC'); if (!el) return; const ok = S && !S.demo && S.phase !== 'over' && S.phase !== 'gend' && S.fun; el.hidden = !ok || isSummer(); if (el.hidden) { $('ciGoal').hidden = true; return; } const G = funGoals(S), n = Object.keys(S.fun.done).length;
  setHTML(el, `<div class="gc-h"><b>つぎの目標</b><button type="button" class="gc-s" data-stp="1" aria-label="スタンプ帳を開く。いま ${n} 個">${stampSVG('v', '', 22).replace(/<text.*?<\/text>/, '')}<span class="num">${n}</span></button></div>` + G.map(g => `<button type="button" class="gc${g.f >= .8 ? ' near' : ''}" data-gg="${g.go}" style="--tc:${STC2[g.k]}"><span class="gc-i">${toolIcon(STI[g.k], 22)}</span><span class="gc-t"><b>${esc(g.t)}</b><span class="gc-b"><i style="width:${(Math.max(.03, g.f) * 100).toFixed(0)}%"></i></span><small class="num">${g.lb}</small></span></button>`).join(''));
  const m = G.slice().sort((p, q) => q.f - p.f)[0], cg = $('ciGoal'); cg.hidden = !m; if (m) setHTML(cg, `<span class="gc-i" style="--tc:${STC2[m.k]}">${toolIcon(STI[m.k], 18)}</span><span class="cg-t"><b>${esc(m.t)}</b><span class="gc-b"><i style="width:${(Math.max(.03, m.f) * 100).toFixed(0)}%"></i></span></span><small class="num">${m.lb}</small>`);
}
/* 道具の合図：いま行くと良いことがある所だけに印をつける */
function funBadges() {
  const sm = isSummer(), L = S.last, lt = L && L.open && !sm ? lostTop(L.lost, Math.max(40, (L.V || 0) * .08))[0] : '', B = {}; let nd = 0; try { nd = decideItems().length; } catch (e) { } if (nd) B.ops = nd; if (S.lifts.some(l => l.down > 0 && !l.cons) || lt === 'lift') B.lift = '!'; if (lt === 'park') B.fac = '!'; if (lt === 'price') B.biz = '!';
  if (S.phase === 'season' && FUN.sky !== S.season + ':' + S.day && S.forecast[0] && (S.forecast[0].w === 'snow' || S.forecast[0].w === 'blizzard')) B.sky = '雪'; try { if (TECHS.some(t => !techOn(S, t.id) && !(t.need && !techOn(S, t.need)) && !(t.ex && TECHS.some(x => x.ex === t.ex && x.id !== t.id && techOn(S, x.id))) && !(t.rank && rankInfo(S).i < t.rank) && S.rp >= t.rp && S.money >= t.cost * 1.5)) B.mgmt = '★'; } catch (e) { }
  document.querySelectorAll('.tabs button[data-tab]').forEach(b => { let e = b.querySelector('.tdot'); if (!e) { e = document.createElement('span'); e.className = 'tdot'; b.appendChild(e); } const v = B[b.dataset.tab]; e.hidden = v == null || (ciOn() && b.dataset.tab === 'ops'); if (v != null && e.textContent !== String(v)) e.textContent = v; });
}
/* ---------- 空の時計：帯の右の小さな空。時刻で色が変わり、日と月が渡る ---------- */
const FSKY = [[0, 16, 26, 62], [5, 28, 42, 92], [6.4, 138, 74, 99], [8, 38, 112, 186], [12, 26, 100, 184], [15.4, 38, 108, 178], [17, 170, 76, 50], [18.4, 62, 44, 104], [20, 18, 30, 72], [24, 16, 26, 62]];
function skyRGB(h, gray) { let i = 0; while (i < FSKY.length - 2 && h >= FSKY[i + 1][0]) i++; const a = FSKY[i], b = FSKY[i + 1], f = clamp((h - a[0]) / (b[0] - a[0]), 0, 1), g = [70, 88, 116]; return [1, 2, 3].map(k => Math.round((a[k] + (b[k] - a[k]) * f) * (1 - gray) + g[k - 1] * gray * (h > 6 && h < 17.5 ? 1 : .5))); }
function funClock() {
  const p = $('dayP'); if (!p || !S) return; const hv = SCN.hv == null ? 10 : ((SCN.hv % 24) + 24) % 24, w = lastWx().w, gray = w === 'fine' || w === 'sunny' || w === 'clear' ? 0 : w === 'cloudy' ? .45 : w === 'snow' ? .5 : .7, c = skyRGB(hv, gray), day = hv >= 6 && hv < 17.6, k = day ? (hv - 6) / 11.6 : (hv >= 17.6 ? hv - 17.6 : hv + 6.4) / 12.4;
  p.style.setProperty('--sky', `rgb(${c})`); p.classList.toggle('nt', !day); p.classList.toggle('sn', w === 'snow' || w === 'blizzard'); const s = $('dayS'); s.style.left = (6 + k * 84).toFixed(1) + '%'; s.style.top = (44 - Math.sin(k * Math.PI) * 36).toFixed(1) + 'px';
  const pb = $('playBtn'); pb.style.setProperty('--df', (dayF * 360).toFixed(0) + 'deg'); { const N = isSummer() ? GREEN_LEN : S.phase === 'season' ? seasonLength(S) : 0, q = $('dayL'); q.hidden = !N; if (N) q.firstChild.style.width = clamp((S.day + dayF - 1) / N * 100, 0, 100).toFixed(1) + '%'; }
}
/* ---------- 案内役のユキマル ---------- */
function palLines() {
  const s = S, l = s.last, f = s.forecast && s.forecast[0], hv = SCN.hv == null ? 10 : ((SCN.hv % 24) + 24) % 24, o = [], P = (m, t) => o.push([m, t]); if (s.phase === 'pre') { P('', '開幕まであとすこし。お金の使い道、いっしょに考えよう'); P('happy', 'ことしはどんな冬になるかな'); if (s.money > 2500) P('', '施設の札の「回収」が短いものから増やすのが堅いよ'); return o; }
  if (isSummer()) { P('happy', '夏毛に衣がえしたよ。見えないけど'); P('', '夏のうちに索道を直すと、冬にお客さんを待たせないよ'); return o; } if (!l) return [['', 'いよいよだね']];
  const cap = liftCap(s, false), r = cap ? l.V / cap : 0; if (hv >= 21 || hv < 4.5) { P('sleep', 'むにゃ……圧雪車の音、すきだな'); if (f && f.w === 'snow') P('', 'いま降ってる。あした、ふかふかだよ'); } else if (hv >= 15.5) { P('', f ? `あすは${WX[f.w].n}、${tf(f.t)} ℃の予報だって` : 'おつかれさま'); if (f && (f.w === 'snow' || f.w === 'blizzard')) P('wow', '今夜は雪だよ。圧雪の時刻、「空」で決めた？'); }
  else { if (!l.open) { P('sad', '雪が足りなくて滑れないよ……'); return o; } if (r > .95) P('wow', '満員だ！ リフトの前に長い列ができてる'); else if (r < .35) P('sad', 'きょうは静かだね。貸し切りみたい'); else P('happy', 'いいにぎわい。食堂からいい匂いがするよ'); if (l.snowfall >= 15) P('wow', `新雪 ${Math.round(l.snowfall)} cm！ ぼくも滑ってきていい？`); if (l.w === 'fine') P('happy', '空が青い！ 頂上から町まで見えるよ'); if (l.w === 'blizzard') P('sad', 'ひげが凍る……。上のリフト、気をつけて'); if (l.temp > 4) P('sad', 'あったかいね。雪がざらめになっちゃう'); }
  if (s.lifts.some(x => x.down > 0 && !x.cons)) P('sad', 'リフトが止まってるよ。「索道」で見てあげて'); if (s.money < 300) P('sad', 'お財布がさみしいよ……'); if (l.profit > 300) P('happy', `きのうは ${nf(Math.round(l.profit))} 万円の黒字だって！`); const st = funStreak(s); if (st >= 4) P('happy', `黒字が ${st} 日つづいてる！`); if ((s.works || []).length) P('', '工事の音がする。できあがりが楽しみだね'); if (s.lv.onsen > 0) P('happy', '温泉の湯気って、雪に似てるよね'); return o;
}
function palSay(m, t, ms) { const el = $('pal'); if (!el) return; setHTML($('palF'), palSVG(m, 84)); const b = $('palB'); b.textContent = t; b.hidden = false; b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); clearTimeout(FUN.palT); FUN.palT = setTimeout(() => { b.hidden = true; }, ms || 5200); }
function palTick() {
  const el = $('pal'); if (!el) return; const a = $('app').classList, off = !S || S.demo || !$('start').hidden || S.phase === 'over' || S.phase === 'end' || a.contains('ft') || (ciOn() && a.contains('open')); el.hidden = off; if (off) return; const hv = SCN.hv == null ? 10 : ((SCN.hv % 24) + 24) % 24, seg = hv < 5 || hv >= 21 ? 'n' : hv < 15.5 ? 'd' : 'e', k = S.season + ':' + S.day + seg + S.phase; if (k === FUN.palK) return; const first = !FUN.palK; FUN.palK = k; const L = palLines(); if (!L.length) return; const [m, t] = pickOne(L); if (!first && playing && speed <= 15 && (S.day + (seg === 'd' ? 0 : 1)) % 2) { setHTML($('palF'), palSVG(m, 84)); return; } palSay(m, t);
}
/* ---------- 日報の結果発表 ---------- */
function funGrade() {
  const l = S.last, H = (S.hist || []).filter(h => h.open), pr = H.slice(0, -1), bestV = Math.max(0, ...pr.map(h => h.v)), bestP = Math.max(0, ...pr.map(h => h.p)); if (!l.open) return { t: '休業', c: '#5d7391', p: 0, rec: [] }; const L7 = pr.slice(-7), av = L7.length ? L7.reduce((a, h) => a + h.p, 0) / L7.length : 0, ex = V65.exp && V65.exp.day === l.day ? V65.exp.V : null, rp = H.length > 1 ? H[H.length - 1].rp - H[H.length - 2].rp : 0, rec = [];
  if (pr.length >= 3 && l.V > bestV) rec.push('来場の自己ベスト'); if (pr.length >= 3 && l.profit > bestP && l.profit > 0) rec.push('利益の自己ベスト'); const st = funStreak(S); if (st >= 3) rec.push(`黒字 ${st} 日つづき`); let p = 0; if (l.profit > 0) p += 2; if (l.profit > av) p++; if (ex == null || l.V >= ex * .98) p++; if (l.sat >= 65) p++; if (rp > 0) p++; if (rec.length && rec[0].includes('ベスト')) p += 2; const G = p >= 6 ? ['最高', '#d6312b'] : p >= 4 ? ['好調', '#d6312b'] : p >= 2 ? ['上々', '#b86a00'] : ['辛抱', '#3a63a8']; return { t: G[0], c: G[1], p, rec };
}
function funHero(dlg) { const g = funGrade(); return `<div class="np-hero${dlg ? ' go' : ''}"><div class="np-hk">${hanko(g.t, g.c, 104)}</div></div>`; }
function funRec(dlg) { const g = funGrade(); return g.rec.length ? `<div class="np-rec${dlg ? ' go' : ''}">${g.rec.map(r => `<span>${r}</span>`).join('')}</div>` : ''; }
function funNippoGo() {   // 数え上げ → 判子 → 自己ベストなら紙吹雪
  const el = sheet.querySelector('.np-hero.go'); if (!el) return; const g = funGrade(); if (reduceMotion) { sfx('stamp'); return; }
  sheet.querySelectorAll('.np-big .nbv > b').forEach((b, i) => { const m = b.textContent.match(/^([+−]?)([\d,]+)$/); if (!m) return; const v = +m[2].replace(/,/g, ''); if (v < 5) return; funRoll(b, 0, v, x => m[1] + nf(x), 620 + i * 130); }); let k = 0; const t = setInterval(() => { if (!modalOpen() || ++k > 7) { clearInterval(t); return; } sfx('tick'); }, 90); setTimeout(() => { if (modalOpen()) sfx('stamp'); }, 1050); if (g.rec.length && g.rec[0].includes('ベスト')) setTimeout(() => { if (modalOpen()) { sfx('fan'); funConfetti(110); } }, 1300);
}
/* ---------- できごと：報せに来た人と、場面の絵 ---------- */
const CAST = { patrol: { n: 'パトロール', hair: 'cap', col: '#d3322a', hat: '#a5211b' }, lift: { n: '索道係', hair: 'beard', col: '#1d6fb8', hat: '#ffc531' }, pr: { n: '広報', hair: 'bob', col: '#d63a78', hat: '#d63a78' }, acc: { n: '経理', hair: 'glass', col: '#4560d0', hat: '#4560d0' }, snow: { n: '圧雪の担当', hair: 'cap', col: '#e0761a', hat: '#33415e' }, desk: { n: 'フロント', hair: 'bun', col: '#0e8f83', hat: '#0e8f83' } };
const EVCAST = { liftfail: 'lift', accident: 'patrol', heavysnow: 'patrol', warm: 'snow', power: 'acc', subsidy: 'acc', sns: 'pr', film: 'pr', blogger: 'pr', tournament: 'pr', inbound: 'desk', tour: 'desk' }, EVART = { liftfail: 'course', accident: 'course', heavysnow: 'course', warm: 'snowgun', power: 'lights', film: 'course', sns: 'course', blogger: 'restaurant', tournament: 'school', inbound: 'rental', tour: 'lodge', subsidy: 'parking' };
function evWho(id) { const t = id || ''; return EVCAST[t] || (/aval|wind|snowroad/.test(t) ? 'patrol' : /plow|warm|cold|light/.test(t) ? 'snow' : /staff|condo|soto|onsen/.test(t) ? 'desk' : 'pr'); }
function evArt(id) { const t = id || ''; return EVART[t] || (/soto|onsen|yu/.test(t) ? 'onsen' : /condo|lodge/.test(t) ? 'lodge' : /night|after|light/.test(t) ? 'lights' : /shop|outlet/.test(t) ? 'shop' : /plow|road/.test(t) ? 'groomer' : 'course'); }
function evScene(ev) { const w = evWho(ev.id), c = CAST[w], a = evArt(ev.id); return `<div class="ev-s">${facArt(a, Math.max(2, lvOf(S, a)))}<div class="ev-p" style="--pc:${c.col}">${faceSVG({ id: w, n: c.n, hair: c.hair, col: c.col, hat: c.hat }, 104)}<span>${c.n}</span></div></div>`; }
function evNote(t) { return String(t).split(/[、・]\s*/).filter(Boolean).map(x => `<i class="${/[−-]\s?\d|費用|下が|事故|壊|悪|失う|赤字/.test(x) ? 'dn' : /[+＋]\s?\d|増|上が|良/.test(x) ? 'up' : ''}">${esc(x.trim())}</i>`).join(''); }
/* ---------- 画面の組み替え ---------- */
function funApply() {
  if (!FUN.ready) return; const on = bxOn(), sw = document.querySelector('.scene-wrap'), row = $('camR'); ['pinBtn', 'zoomBtn', 'g3Btn'].forEach(id => { const b = $(id), to = on ? row : sw; if (b && b.parentNode !== to) to.appendChild(b); }); const v = $('g3v'); if (v) { const to = on ? $('funR') : sw; if (v.parentNode !== to) { if (on) to.insertBefore(v, row); else to.appendChild(v); } }
}
function funInit() {
  if (FUN.ready) return; const app = $('app'), mkE = (t, id, c) => { const e = document.createElement(t); if (id) e.id = id; if (c) e.className = c; return e; };
  document.querySelectorAll('.tabs button[data-tab]').forEach(b => { const k = b.dataset.tab, ic = b.querySelector('.ic'); b.style.setProperty('--tc', TOOLC[k] || TOOLC.ops); if (ic) ic.innerHTML = toolIcon(k, 30); });
  { const br = document.querySelector('.titlebar .brand'), mk = br.querySelector('.mark'); mk.id = 'hdEmb'; mk.innerHTML = emblem(0, 46); const nm = br.querySelector('.names'), r = mkE('span', 'hdRk', 'rkb'); nm.appendChild(r); br.style.cursor = 'pointer'; br.addEventListener('click', () => { if (!S || !bxOn()) return; funGo('mgmt'); }); }
  { const st = document.querySelector('header .stats'); [['.t-money', 'money'], ['#mVis', 'vis'], ['.t-lift', 'lift'], ['.t-rep', 'rep'], ['.t-snow', 'snow']].forEach(([q, k]) => { let e = st.querySelector(q); if (!e) return; e = e.closest('.tile'); const i = mkE('span', '', 'ti'); i.innerHTML = hudIcon(k, 34); e.insertBefore(i, e.firstChild); e.classList.add('has-i'); if (k === 'vis') e.classList.add('t-vis'); }); }
  { const w = $('hdWhen'), x = $('hdWx'), p = mkE('div', 'dayP', 'dayp'); w.parentNode.insertBefore(p, w); p.innerHTML = '<i class="dp-s" id="dayS"></i><svg class="dp-h" viewBox="0 0 240 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30V20l34-12 22 9 40-16 30 14 34-8 36 12 44-9v20z" fill="#fff" opacity=".16"/></svg><i class="dp-f" aria-hidden="true"></i><span class="dp-l" id="dayL"><i></i></span>'; p.appendChild(w); p.appendChild(x); }
  const R = mkE('aside', 'funR'); R.setAttribute('aria-label', '目標と視点'); R.innerHTML = '<section class="goals" id="goalC" aria-label="つぎの目標" hidden></section><div class="camr" id="camR"></div>'; app.appendChild(R);
  const cg = mkE('button', 'ciGoal', 'ci-goal'); cg.type = 'button'; cg.hidden = true; app.appendChild(cg); cg.addEventListener('click', () => showStamps());
  const pal = mkE('div', 'pal'); pal.hidden = true; pal.innerHTML = '<p id="palB" aria-live="off" hidden></p><button type="button" id="palF" aria-label="ユキマルに話しかける"></button>'; app.appendChild(pal);
  const pt = mkE('div', 'party'); pt.hidden = true; pt.setAttribute('aria-live', 'polite'); document.body.appendChild(pt); const cf = mkE('canvas', 'confetti'); cf.hidden = true; cf.setAttribute('aria-hidden', 'true'); document.body.appendChild(cf);
  R.addEventListener('click', e => { const g = e.target.closest('[data-gg]'); if (e.target.closest('[data-stp]')) showStamps(); else if (g) funGo(g.dataset.gg); });
  $('palF').addEventListener('click', () => { const L = palLines(); FUN.palTap++; const q = FUN.palTap % 6 === 5 ? ['wow', 'つつきすぎだよ！'] : pickOne(L.length ? L : [['happy', 'えへへ']]); palSay(q[0], q[1]); sfx('pop'); const f = $('palF'); f.classList.remove('hop'); void f.offsetWidth; f.classList.add('hop'); });
  document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b && b.dataset.tab === 'sky' && S) { FUN.sky = S.season + ':' + S.day; funBadges(); } });
  ['.titlebar', '#goalC', '#wHead', '#ciCo'].forEach(q => { const e = document.querySelector(q); if (e) e.classList.add('cap'); }); document.querySelectorAll('header .stats .tile, .tabs button[data-tab], #pcMenu').forEach(e => e.classList.add('cap'));   // 雪が積もる札
  FUN.ready = true; funApply(); setInterval(() => { if (!S) return; funApply(); funClock(); palTick(); funPartyRun(); }, 200);
}
function funGo(k) { tab = k; syncTabs(); renderTab(); if (bxOn()) bxWin(true); if (ciOn()) { ciOpen('menu'); ciHead(); } sfx('pop'); }
function funTab() { const gt = TGROUP[tab] || tab; $('app').style.setProperty('--tc', TOOLC[gt] || TOOLC.ops); }
function funRender() { if (!S) return; if (!FUN.ready) funInit(); if (FUN.S !== S) { FUN.m = FUN.r = null; FUN.q = []; } funEnsure(S); funDiff(); funTick(); funHUD(); funTab(); }
/* 札に添える小さな絵：スタッフ・施策・協賛 */
const STAFFC = ['patrol', 'lift', 'acc', 'desk', 'pr', 'snow'], CAMPART = { illum: 'lights', ad: 'lodge', fes: 'course', novice: 'school' };
function staffFace(id) { const i = ROLES.findIndex(r => r.id === id), c = CAST[STAFFC[(i + 6) % 6]], h = ['cap', 'beard', 'glass', 'bun', 'bob', 'cap'][(i + 6) % 6]; return faceSVG({ id: 'r' + id, n: ROLES[i] ? ROLES[i].name : '', hair: h, col: c.col, hat: c.hat }, 56); }
function markTile(n, i) { const C = ['#dd4a2c', '#2384d6', '#0e8f83', '#7a52e0', '#bf7400', '#d63a78', '#2b8f47', '#4560d0']; return `<span class="mkt" style="background:${C[i % 8]}" aria-hidden="true">${esc([...n][0])}</span>`; }
