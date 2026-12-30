/* ================= スタート画面 ================= */
let pickLoc = 'nagano', pickMode = 'normal', pickDiff = 'normal', lastScn = SCENARIOS[0].id;
const isScn = () => pickMode.startsWith('scn:');
const MODE_D = { normal: '資金と設備をゼロから整える、標準の開業です。', rescue: '資金は約半分、借入 7,000 万円、評判 22、築 24 年・30 年の古い索道からスタート。第 3 シーズンまでに借入ゼロを目指します。', scn: 'お題つきで、3〜4 シーズンのうちに目標を達成します。立地はお題で決まっています。' };
const pips = (v, lo, hi) => { const n = Math.max(1, Math.min(5, Math.round(1 + (v - lo) / (hi - lo) * 4))); let h = ''; for (let i = 1; i <= 5; i++) h += `<i${i <= n ? ' class="on"' : ''}></i>`; return `<span class="pips" role="img" aria-label="5 段階中${n}">${h}</span>`; };
const LMET = [['山の規模', L => pips(L.size, 1, 5)], ['雪', L => pips(L.snow, 0.6, 1.8)], ['寒さ', L => pips(-L.temp, -2, 5.5)], ['客足', L => pips(L.demand, 0.7, 1.25)], ['平日', L => pips(locp(L, 'wk'), 0.8, 1.35)], ['外国客', L => pips(locp(L, 'inb'), 0, 0.5)], ['宿泊', L => pips(locp(L, 'lodge'), 0.5, 1.3)], ['運営費', L => pips(locp(L, 'cost'), 0.85, 1.15)]];
function initMoney(L, scn) { const f = (DIFF[pickDiff] || DIFF.normal).money, rs = pickMode === 'rescue' ? 0.45 : 1; return Math.round(L.money * rs * f * (scn ? scn.mon : 1)); }
function renderKarte() {
  const scn = isScn() ? scnOf(pickMode.slice(4)) : null, L = LOCS[scn ? scn.loc : pickLoc];
  const rows = LMET.map(m => `<div class="kr"><span>${m[0]}</span>${m[1](L)}</div>`).join('');
  $('karte').innerHTML = `<div class="k-h"><b>${scn ? esc(scn.name) : L.area}</b><span>${scn ? `${L.name}・${scn.seasons} シーズン` : L.tag}</span></div>
    ${scn ? '' : `<p class="k-d">${L.desc}</p><p class="k-d sk">${seaSide({ loc: pickLoc }) ? '雪を運ぶのは、冬型の気圧配置' : '雪を運ぶのは南岸低気圧。冬型の日は晴れます'}</p>`}<div class="k-m">${rows}</div>
    <div class="k-c"><span>初期資金</span><b>${scn ? '約' : ''}<span class="num">${nf(initMoney(L, scn))}</span> 万円</b></div>
    ${scn ? `<ul class="k-g">${scn.goals.map(g => `<li>${esc(g.label)}</li>`).join('')}</ul>` : pickMode === 'rescue' ? '<p class="k-n">借入 7,000 万円・築 30 年の索道つき</p>' : ''}`;
  $('goBtn').textContent = scn ? 'このお題ではじめる' : '開業準備にとりかかる';
}
/* 立地ごとの山の形。開始画面で見た山が、始めたあとも同じ山になる */
const STT = {};
function startHill() { if (!S || !S.demo) return; const k = isScn() ? scnOf(pickMode.slice(4)).loc : pickLoc; if (S.loc === k && !STT.set) { if (S.name === '見本') STT[k] = S.terr; return; } if (S.loc === k && STT[k] === S.terr) return; STT.set = 1; if (!STT[k]) STT[k] = 1 + Math.floor(Math.random() * 2147483000); S.loc = k; S.terr = STT[k]; skiers = []; }
function refreshInit() { document.querySelectorAll('.init').forEach(el => { el.textContent = nf(initMoney(LOCS[el.dataset.k])); }); renderKarte(); }
function buildStart() {
  let html = '', lastP = '';
  Object.keys(LOCS).forEach(k => {
    const L = LOCS[k];
    if (L.pref !== lastP) { html += `<div class="pref">${L.pref}</div>`; lastP = L.pref; }
    html += `<button type="button" class="loc" role="radio" aria-checked="${k === pickLoc}" data-loc="${k}"><span class="l1"><b>${L.area}</b><em>${L.tag}</em></span><span class="l2">${L.desc}${LOCGEO[k] ? `<br><span class="muted">${nf(LOCGEO[k].base)}〜${nf(LOCGEO[k].top)} m・${esc(LOCGEO[k].view)}</span>` : ''}</span><span class="l3"><span>規模${pips(L.size, 1, 5)}</span><span>雪${pips(L.snow, 0.6, 1.8)}</span><span>客足${pips(L.demand, 0.7, 1.25)}</span><span>外国客${pips(locp(L, 'inb'), 0, 0.5)}</span><span class="l-m"><span class="init num" data-k="${k}">${nf(L.money)}</span> 万円</span></span></button>`;
  });
  $('locs').innerHTML = html;
  const o = loadSave(); $('contBtn').hidden = !o;
  if (o) $('contSub').textContent = `${o.name || ''}${o.name ? '・' : ''}${o.season ? '第 ' + o.season + ' シーズン' : ''}`.replace(/・$/, '') || '前回のセーブデータ';
}
function buildScns() {
  $('scns').innerHTML = SCENARIOS.map(sc => { const on = pickMode === 'scn:' + sc.id; return `<button type="button" class="scn" role="radio" aria-checked="${on}" data-scn="${sc.id}"><span class="s1"><b>${sc.name}</b><em>${LOCS[sc.loc].area}・${sc.seasons} シーズン</em></span><span class="s2">${sc.desc}</span><span class="s3">${sc.goals.map(g => `<span>${esc(g.label)}</span>`).join('')}</span></button>`; }).join('');
}
function renderStart() {
  { const g = loadG(), el = $('genNote'); if (el) { el.hidden = !(g.gen > 1); if (g.gen > 1) el.innerHTML = `<b>${g.gen}周目</b>：資金 +${nf(((g.bonus && g.bonus.money) || 0) + 1000 * (g.gen - 1))} 万円、研究 3つ、開発ポイント +5 で始まります。目標は${15 * (g.gen - 1)}%高く、市況の変化も多めです。`; } }
  const m = isScn() ? 'scn' : pickMode;
  document.querySelectorAll('#modes button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.mode === m)));
  $('modeDesc').textContent = MODE_D[m];
  $('newBox').hidden = m === 'scn'; $('scnBox').hidden = m !== 'scn';
  document.querySelectorAll('.loc').forEach(x => x.setAttribute('aria-checked', String(x.dataset.loc === pickLoc)));
  if (m === 'scn') buildScns();
  buildJmap(); refreshInit(); startHill();
}
function buildRidge() {
  const n = 28, pts = []; let y = 30, v = 0;
  for (let i = 0; i <= n; i++) { v = v * 0.55 + (Math.random() - 0.5) * 22; y = Math.max(8, Math.min(50, y * 0.8 + 30 * 0.2 + v)); pts.push((i / n * 400).toFixed(1) + ',' + y.toFixed(1)); }
  $('stRidgeL').setAttribute('points', pts.join(' '));
}
/* Ver2 日本地図から立地を選ぶ。信越は近くに固まっているので、右に拡大図 */
function buildJmap() {
  const pin = (k, x, y, lx, ly, a) => { const L = LOCS[k], on = k === pickLoc; return `<g class="jp${on ? ' on' : ''}" data-loc="${k}" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}" aria-label="${L.area}：${L.tag}"><path d="M${x} ${y}L${x + lx * 0.82} ${y + ly * 0.82}" class="jl"/><circle cx="${x}" cy="${y}" r="${on ? 7 : 5}"/><text x="${x + lx}" y="${y + ly + 5}" text-anchor="${a || 'start'}">${L.area}</text><rect x="${a === 'end' ? x + lx - 74 : x + Math.min(0, lx) - 8}" y="${y + Math.min(0, ly) - 13}" width="92" height="${26 + Math.abs(ly)}" class="jh"/></g>`; };
  const B = k => coastB(SITE[k][0], SITE[k][1]), z = 6, c0 = coastB(138.33, 36.66), Z = k => { const p = B(k); return [430 + (p[0] - c0[0]) * z + 145, 290 + (p[1] - c0[1]) * z]; }, zl = { nagano: [-14, -30, 'end'], ng_hakuba: [14, 14], ng_shiga: [16, 6], ng_karui: [-14, 0, 'end'], niigata: [-2, 24], ni_myoko: [-12, 12, 'end'], ni_tsunan: [-30, -28] }, ml = { hokkaido: [-14, 8, 'end'], hk_furano: [14, 12], hk_sapporo: [-10, -20, 'end'], yg_zao: [16, 0] };
  const tl = [c0[0] - 145 / z, c0[1] - 150 / z], bw = 290 / z, bh = 300 / z;
  $('jmap').innerHTML = `<svg viewBox="60 40 672 470" role="radiogroup" aria-label="立地を地図から選ぶ"><defs><clipPath id="jzc"><rect x="430" y="140" width="290" height="300"/></clipPath></defs><path d="${COAST_B.d}" class="jc"/><rect x="${tl[0]}" y="${tl[1]}" width="${bw}" height="${bh}" class="jb"/><path d="M${tl[0] + bw} ${tl[1]}L430 140M${tl[0] + bw} ${tl[1] + bh}L430 440" class="jb"/><g clip-path="url(#jzc)"><rect x="430" y="140" width="290" height="300" class="js"/><path d="${COAST_B.d}" class="jc" transform="translate(${575 - c0[0] * z} ${290 - c0[1] * z}) scale(${z})" vector-effect="non-scaling-stroke"/></g><rect x="430" y="140" width="290" height="300" class="jf"/><text x="440" y="160" class="jt">信越（拡大）</text>
    ${Object.keys(ml).map(k => pin(k, ...B(k), ...ml[k])).join('')}${Object.keys(zl).map(k => pin(k, ...Z(k), ...zl[k])).join('')}</svg>`;
}
{ const pick = k => { pickLoc = k; sfx('tap'); renderStart(); const q = document.querySelector(`#jmap [data-loc="${k}"]`); if (q) q.focus({ preventScroll: true }); };
  $('jmap').addEventListener('click', e => { const g = e.target.closest('[data-loc]'); if (g) pick(g.dataset.loc); });
  $('jmap').addEventListener('keydown', e => { const ks = Object.keys(LOCS), i = ks.indexOf(pickLoc), d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); pick(ks[(i + d + ks.length) % ks.length]); }); }
/* 開始画面のうしろで動いている見本のスキー場（保存はしない） */
function demoState() { try { const o = loadSave(); if (o && o.lifts && o.log && !STT.set) { o.demo = 1; o.pendingEvent = null; if (o.phase === 'over' || o.phase === 'end' || o.phase === 'gend') o.phase = 'pre'; ensureMgmt(o); return o; } } catch (e) { } try { const d = newState('nagano', '見本', 'normal', 'normal'); d.demo = 1; Object.assign(d.lv, { course: 5, lodge: 2, restaurant: 3, snowgun: 2, groomer: 3, parking: 3, school: 2, lights: 2, onsen: 1 }); d.lifts = [{ id: 1, type: 'quad', mk: 0, mv: 1, on: true, spd: 1, down: 0, age: 2 }, { id: 2, type: 'pair', mk: 0, mv: 1, on: true, spd: 1, down: 0, age: 6 }, { id: 3, type: 'gondola', mk: 0, mv: 1, on: true, spd: 1, down: 0, age: 1 }]; d.nextLift = 4; d.money = 50000; startSeason(d); for (let i = 0; i < 46; i++) { advanceDay(d); d.pendingEvent = null; d.phase = 'season'; } d.forecast[0] = { w: 'fine', t: -6 }; d.last.w = 'fine'; d.last.open = true; d.log = []; d.demo = 1; return d; } catch (e) { return null; } }
function heroPaint() { const h = $('stScene'); if (!h || (typeof NX !== 'undefined' && NX.on) || !h.clientWidth || !cv.width) return; const k = Math.min(2, window.devicePixelRatio || 1), w = Math.round(h.clientWidth * k), q = Math.round(h.clientHeight * k); if (h.width !== w || h.height !== q) { h.width = w; h.height = q; } const x = h.getContext('2d'), sc = Math.max(w / cv.width, q / cv.height), sw = w / sc, sh = q / sc; x.drawImage(cv, (cv.width - sw) / 2, Math.max(0, (cv.height - sh) * 0.62), sw, sh, 0, 0, w, q); }
function showStart() { if (!S || !S.lifts || !S.log || !S.log.length || S.demo) { const d = demoState(); if (d) { S = d; skiers = []; playing = false; renderAll(); } } buildScns(); buildStart(); buildRidge(); renderStart(); renderTrialNote(); $('start').hidden = false; }

