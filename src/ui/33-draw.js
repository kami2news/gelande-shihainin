/* ================= Ver2 α4：コースを引く（3D の山に直接／2D の図の上に）・地形の見立て・引き直し・名前 ================= */
const DRW = { on: false, i: null, ev: null, raw: null, map: 'snow', ideas: null, d3: false, nm: '' };
const SLH = v => v < 13 ? '#2a9d63' : v < 20 ? '#d33a3a' : '#14202a';
/* 方位盤：季節風・日差し・コースの向き */
function rose(t, sz) {
  const c = 50, P = (a, r) => [c + Math.sin(a * Math.PI / 180) * r, c - Math.cos(a * Math.PI / 180) * r], [ax, ay] = P(t ? t.asp : 0, 33), w0 = P(315, 47), w1 = P(315, 30), arc = (a, b, r) => { const p = P(a, r), q = P(b, r); return `M${p[0].toFixed(1)} ${p[1].toFixed(1)}A${r} ${r} 0 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; };
  return `<svg class="rose" viewBox="0 0 100 100" width="${sz || 118}" height="${sz || 118}" role="img" aria-label="${t ? `コースは${trDirN(t.asp)}向き` : '方位'}。季節風は北西から、日差しは南から"><circle cx="50" cy="50" r="37" class="ro-c"/><path d="${arc(120, 250, 37)}" class="ro-s"/>${[['北', 0], ['東', 90], ['南', 180], ['西', 270]].map(([n, a]) => { const p = P(a, 45); return `<text x="${p[0]}" y="${p[1] + 3.4}" text-anchor="middle">${n}</text>`; }).join('')}<path d="M${w0[0].toFixed(1)} ${w0[1].toFixed(1)}L${w1[0].toFixed(1)} ${w1[1].toFixed(1)}" class="ro-w"/><path d="M${w1[0].toFixed(1)} ${w1[1].toFixed(1)}l-1.5-7m1.5 7l-7-1.5" class="ro-w"/>${t ? `<path d="M50 50L${ax.toFixed(1)} ${ay.toFixed(1)}" class="ro-a"/><circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="4.4" class="ro-d"/>` : ''}<circle cx="50" cy="50" r="2.4" class="ro-o"/></svg>`;
}
/* 縦断図：上から下まで、斜度を色で */
function profSVG(ev) {
  const t = ev.tr, n = t.sl.length, W1 = 320, H1 = 92, h = [0]; t.sl.forEach(v => h.push(h[h.length - 1] + Math.tan(Math.max(-8, v) * Math.PI / 180))); const mx = h[n] || 1, x = i => 4 + i / n * (W1 - 8), y = i => 8 + h[i] / mx * (H1 - 26); let s = '';
  for (let i = 0; i < n; i++) s += `<path d="M${x(i).toFixed(1)} ${y(i).toFixed(1)}L${x(i + 1).toFixed(1)} ${y(i + 1).toFixed(1)}V${H1 - 14}H${x(i).toFixed(1)}Z" fill="${SLH(t.sl[i])}" opacity=".2"/><path d="M${x(i).toFixed(1)} ${y(i).toFixed(1)}L${x(i + 1).toFixed(1)} ${y(i + 1).toFixed(1)}" stroke="${SLH(t.sl[i])}" stroke-width="3.4" stroke-linecap="round" class="pf-l"/>`;
  const im = t.sl.indexOf(Math.max(...t.sl)); return `<svg class="prof" viewBox="0 0 ${W1} ${H1}" role="img" aria-label="縦断図。平均 ${t.avg} 度、最大 ${t.max} 度">${s}<text x="${clamp(x(im), 66, W1 - 66)}" y="${H1 - 2}" text-anchor="middle">いちばん急な所 ${Math.round(t.max)} 度</text></svg>`;
}
function trPanel(ev, i) {
  const t = ev.tr, cs = HOMO.filter(h => t.drop >= h.drop && t.avg >= h.lo).pop(); return `<div class="tr-h"><span class="cg ${ev.g}"></span><b>${GN[ev.g]}</b><span>${trDirN(t.asp)}向き</span><span class="sp"></span><span class="num">${nf(t.len)} m</span></div>
    <div class="tr-g">${rose(t)}<dl class="tr-n"><div><dt>標高差</dt><dd class="num">${t.drop} <small>m</small></dd></div><div><dt>平均斜度</dt><dd class="num">${t.avg.toFixed(0)} <small>度</small></dd></div><div><dt>積もる雪</dt><dd class="num ${t.k > 1.02 ? 'up' : t.k < 0.98 ? 'dn' : ''}">${t.k >= 1 ? '+' : '−'}${Math.abs(Math.round((t.k - 1) * 100))} <small>%</small></dd></div></dl></div>${profSVG(ev)}
    <ul class="tr-t">${trTags(t).map(x => `<li class="${x[0]}"><b>${x[1]}</b>${x[2]}</li>`).join('')}<li class="${cs ? 'ok' : ''}"><b>${cs ? `${cs.n} に届く` : '公認には届かない'}</b>${cs ? '整地などを済ませれば、大会を呼べるコースになる' : `大会を呼ぶなら、標高差 ${HOMO[0].drop} m・平均 ${HOMO[0].lo} 度から`}</li></ul>${ev.note.length ? `<p class="tr-w">${ev.note[0]}</p>` : ''}`;
}
function drCost(ev) { if (DRW.i != null) { const q = rerouteInfo(S, DRW.i); return q.free ? 0 : Math.round(q.base * trCostF(ev.tr)); } return Math.round((FAC.course.cost[lvOf(S, 'course')] || 0) * trCostF(ev.tr)); }
function drWhy() {   // いま引けない理由
  if (DRW.i != null) return rerouteInfo(S, DRW.i).can ? '' : '引き直しは、雪のない時期（夏・シーズン前）にできます。'; if (workOf(S, 'course', 'course')) return 'いまコースを工事中です。完成してから次を引けます。'; if (lvOf(S, 'course') >= fmax(S, 'course')) return `この山のコースは最大です（${CRS_N[fmax(S, 'course')]} 本）。`; return '';
}
function drTitle() { return DRW.i != null ? `${esc(crsNm(S, DRW.i))}を${rerouteInfo(S, DRW.i).free ? '置く場所' : '引き直す'}` : 'コースを引く'; }
function drIdeas() { if (!DRW.ideas) DRW.ideas = trailIdeas(S, DRW.i); return DRW.ideas; }
function drBody() {
  const why = drWhy(); if (why) return `<p class="hint">${why}</p>`; const ev = DRW.ev; if (ev && !ev.ok) return `<p class="tr-w">${ev.why[0]}</p>${drIdeaHTML()}`; if (ev) return trPanel(ev);
  return `<p class="dr-l">山頂の側から、ふもとへ。${DRW.d3 ? '山の上をそのままなぞってください。' : '図の上をなぞってください。'}</p><ul class="dr-u"><li>まっすぐなほど急に、曲げるほどゆるくなります。</li><li>向きと風の当たり方で、雪のたまり方と傷み方が変わります。</li><li>中腹から始めても、中腹で終えてもかまいません。</li></ul>${drIdeaHTML()}`;
}
function drIdeaHTML() { const L = drIdeas(); return L.length ? `<div class="lb">おまかせの線から選ぶ</div><div class="dr-i">${L.map((x, k) => `<button type="button" data-dri="${k}"><i class="cg ${x.e.g}"></i><span><b>${x.n}</b><small class="num">${trDirN(x.e.tr.asp)}向き・標高差 ${x.e.tr.drop} m・${x.e.tr.avg.toFixed(0)} 度</small></span></button>`).join('')}</div>` : ''; }
function drFoot() {
  const ev = DRW.ev, ok = ev && ev.ok && !drWhy(), c = ok ? drCost(ev) : 0, poor = ok && S.money < c, off = offSeason(S), nms = ok ? trNames(ev.tr, ev.g) : []; const q = DRW.i != null ? rerouteInfo(S, DRW.i) : null;
  return `${ok ? `<div class="dr-nm"><label for="drNm">名前</label><input id="drNm" type="text" maxlength="12" autocomplete="off" placeholder="${esc(DRW.i != null ? crsNm(S, DRW.i) : `コース ${nCourses(S) + 1}`)}" value="${esc(DRW.nm)}"><div class="dr-ns">${nms.slice(0, 3).map(n => `<button type="button" data-drn="${n}">${n}</button>`).join('')}</div></div>` : ''}
    <div class="dr-f">${ev ? '<button type="button" class="btn" data-dra="redo">引き直す</button>' : ''}<button type="button" class="btn primary" data-dra="ok" ${ok && !poor ? '' : 'disabled'}>${ok ? `${q ? 'この線にする' : 'この線で作る'}${c ? ` ${nf(c)} 万円` : '（無料）'}` : 'この線で作る'}</button></div>
    ${ok ? `<p class="hint">${poor ? `資金があと ${nf(c - S.money)} 万円足りません。` : q ? (q.free ? '自動で置かれていたコースなので、1 度だけ無料です。' : '木を切り直すので、整地と配管はやり直しになります。') : off ? 'すぐに完成します。' : '工期は 5 日ほど。雪のある間は切り開きだけで、整地は春から。'}</p>` : ''}`;
}
function drRender() { if (!DRW.on) return; if (DRW.d3) { const el = $('drp'); const a = document.activeElement, f = a && a.id === 'drNm' ? [a.selectionStart, a.selectionEnd] : null; setHTML($('drT'), drTitle()); setHTML($('drB'), drBody()); setHTML($('drF'), drFoot()); document.querySelectorAll('#drM button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.drm === DRW.map))); if (f && $('drNm')) { $('drNm').focus(); $('drNm').setSelectionRange(...f); } } else updateDrawBar(); }
function drMapF() {   // 山の面の色：雪のたまりやすさは青〜橙、日当たりは紺〜黄
  if (DRW.map === 'none') return null; const F = trFace(S), b = 0.5 + 0.5 * cosd(F - 200); return (x, y) => { const p = [x, y], a = trAspect(S, p), f = trPlan(p)[3], sun = 0.5 + 0.5 * cosd(a - 200); if (DRW.map === 'sun') return sun > 0.5 ? [1, 0.72, 0.1, (sun - 0.5) * 1.05] : [0.1, 0.24, 0.6, (0.5 - sun) * 1.05]; const w = clamp((cosd(a - 315) - cosd(F - 315)) * (0.7 + 1.3 * f), -1, 1) + 0.25 * (sun - b); return w < 0 ? [0.1, 0.42, 0.86, Math.min(0.62, -w * 0.95)] : [0.95, 0.42, 0.08, Math.min(0.62, w * 0.95)]; };
}
/* 速くなぞると点が数個しか取れない。間を埋めてから見立てる */
function drDense(P) { const o = []; for (let i = 0; i < P.length; i++) { if (i) { const a = P[i - 1], b = P[i], n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / (n + 1), a[1] + (b[1] - a[1]) * k / (n + 1)]); } o.push(P[i]); } return o; }
function drSet(raw, fin) { raw = raw && raw.length > 1 ? drDense(raw) : raw; if (fin && raw && raw.length < 4) { G3PC.drawReset(); raw = null; } DRW.raw = raw; DRW.ev = raw && raw.length > 3 ? evalCourse(S, raw, DRW.i == null ? undefined : DRW.i) : null; if (DRW.d3) { if (DRW.ev && DRW.ev.ok) G3PC.drawShow(DRW.ev.pts, DRW.ev.tr.sl); else if (raw && raw.length > 1) G3PC.drawShow(raw, null, fin); } drRender(); }
let drT = 0;
function openDraw(i) {
  if (!S || S.demo || RIDE.on) return; DRW.i = i == null ? null : i; DRW.ev = DRW.raw = DRW.ideas = null; DRW.nm = i == null ? '' : (S.cnm && S.cnm[i]) || ''; closeModal(); const why = drWhy(); if (why) { toast(why); return; }
  if (window.G3PC && G3PC.on && DASH_MQ.matches && G3PC.drawStart((k, raw) => { const now = performance.now(); if (k === 'move' && now - drT < 60) return; drT = now; drSet(raw.slice(), k === 'up'); })) {
    DRW.on = DRW.d3 = true; DRW.pl = playing; setPlaying(false); ITEM = null; DRW.win = !winClosed; $('app').classList.add('drawing', 'wclosed'); let el = $('drp'); if (!el) { el = document.createElement('section'); el.id = 'drp'; el.setAttribute('aria-label', 'コースを引く'); el.innerHTML = `<div class="dr-h"><b id="drT"></b><button type="button" class="wx" data-dra="x" aria-label="やめる"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="dr-m" id="drM" role="group" aria-label="山に重ねる色"><button type="button" data-drm="snow">雪のたまり方</button><button type="button" data-drm="sun">日当たり</button><button type="button" data-drm="none">なし</button></div><div class="dr-k" id="drK"></div><div class="dr-b" id="drB" aria-live="polite"></div><div class="dr-fw" id="drF"></div>`; document.body.appendChild(el); drBind(el); }
    el.hidden = false; drKey(); G3PC.drawMap(drMapF()); drRender(); return; }
  DRW.on = true; DRW.d3 = false; openZoom(true);
}
function drKey() { setHTML($('drK'), DRW.map === 'none' ? '' : DRW.map === 'sun' ? '<i class="k1"></i>日かげ<span class="sp"></span>日なた<i class="k2"></i>' : '<i class="k3"></i>たまりやすい<span class="sp"></span>飛ばされやすい<i class="k4"></i>'); }
function drClose(ok) { if (!DRW.on) return; DRW.on = false; if (DRW.d3) { DRW.d3 = false; G3PC.drawStop(); $('drp').hidden = true; $('app').classList.remove('drawing'); bxWin(DRW.win); if (DRW.pl) setPlaying(true); } else closeZoom(); if (ok) { renderAll(); save(); } }
function drOk() {
  const ev = DRW.ev; if (!ev || !ev.ok) return; const at = DRW.i == null ? nCourses(S) : DRW.i, nm = DRW.nm, r = DRW.i == null ? buildCourse(S, ev.pts) : rerouteCourse(S, DRW.i, ev.pts); toast(r.msg); if (!r.ok) { drRender(); return; } if (nm || DRW.i != null) renameCourse(S, at, nm); VCRS.i = Math.min(at, nCourses(S) - 1); sfx('build'); drClose(true); if (typeof ftStep === 'function') ftStep('draw');
}
function drBind(el) {
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.dri) { const x = drIdeas()[+d.dri]; DRW.ev = x.e; DRW.raw = x.e.pts; if (DRW.d3) G3PC.drawShow(x.e.pts, x.e.tr.sl); else { drawPts = x.e.pts.slice(); drawEval = x.e; } drRender(); } else if (d.drn) { DRW.nm = d.drn; if ($('drNm')) $('drNm').value = d.drn; } else if (d.drm) { DRW.map = d.drm; drKey(); G3PC.drawMap(drMapF()); drRender(); } else if (d.dra === 'x') drClose(); else if (d.dra === 'redo') { DRW.ev = DRW.raw = null; if (DRW.d3) G3PC.drawReset(); else { drawPts = []; drawEval = null; } drRender(); } else if (d.dra === 'ok') drOk(); });
  el.addEventListener('input', e => { if (e.target.id === 'drNm') DRW.nm = e.target.value; });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && DRW.on && DRW.d3) { e.preventDefault(); e.stopImmediatePropagation(); drClose(); } }, true);
/* 2D の図に引くとき（スマホ・2D 表示）：下の帯に同じ見立てを出す */
{ const z = $('zdMsg'); z.insertAdjacentHTML('afterend', '<div id="zdInfo"></div>'); drBind($('zdInfo')); }
/* コースの画面：地形・引き直し・公認・名前 */
function crsTerr(i) {
  const t = crsTr(S, i), g = gradeOf(i), H = homoNext(S, i), have = homoOf(S, i), q = rerouteInfo(S, i); let h = `<div class="lb" style="margin-top:14px">地形</div>`;
  h += t ? `<div class="tr-g sm">${rose(t, 92)}<ul class="tr-t">${trTags(t).map(x => `<li class="${x[0]}"><b>${x[1]}</b>${x[2]}</li>`).join('')}</ul></div>${trShut(S, i) ? '<p class="tr-w">雪崩の危険度が高く、きょうは閉めています。</p>' : ''}` : `<p class="hint">${q.free ? '自動で置かれたコースです。1 度だけ、無料で好きな場所に引けます。' : 'この山の平均的な斜面として計算しています。引き直すと、向きや風が雪に効くようになります。'}</p>`;
  h += `<div class="crs-a"><button class="btn small" type="button" data-crdraw="${i}" ${q.can ? '' : 'disabled'}>${q.free ? '場所を決める（無料）' : `引き直す 約 ${nf(q.base)} 万円`}</button><button class="btn small" type="button" data-crname="${i}">名前をつける</button>${q.can ? '' : '<span class="hint">引き直しは雪が消えてから</span>'}</div>`;
  if (t) { const C = H ? homoCheck(S, i, H.id) : [], ok = C.every(x => x.ok); h += `<div class="lb" style="margin-top:14px">大会の公認${have ? `<span class="hm">${HOMO[RHOMO[have] - 1].n}</span>` : ''}</div>${H ? `<ul class="hmc">${C.map(x => `<li class="${x.ok ? 'ok' : ''}"><span>${x.t}</span><b class="num">${x.v}</b></li>`).join('')}</ul><button class="btn small${ok ? ' primary' : ''}" type="button" data-crhomo="${i}" ${ok && S.money >= H.c ? '' : 'disabled'}>${H.n}を申請する ${nf(H.c)} 万円</button>` : '<p class="hint">いちばん上の公認です。国際大会まで開けます。</p>'}`; }
  return h;
}
$('panel').addEventListener('click', e => { const b = e.target.closest('[data-crdraw],[data-crname],[data-crhomo]'); if (!b || b.disabled) return; const d = b.dataset; if (d.crdraw) openDraw(+d.crdraw); else if (d.crhomo) { const r = homologate(S, +d.crhomo); toast(r.msg); renderAll(); save(); } else { const i = +d.crname, t = crsTr(S, i); sheet.innerHTML = `<h2>コース ${i + 1} の名前</h2><p class="hint">リフト券の裏の地図にも、この名前で載ります（12 文字まで）。</p><input id="crNm" type="text" maxlength="12" value="${esc((S.cnm && S.cnm[i]) || '')}" placeholder="コース ${i + 1}" style="width:100%;min-height:46px;font-size:17px;padding:8px 12px"><div class="dr-ns" style="margin:10px 0 16px">${(t ? trNames(t, gradeOf(i)) : ['白樺ライン', '中尾根', '朝日']).map(n => `<button type="button" data-crn="${n}">${n}</button>`).join('')}</div><div class="zdb"><button class="btn" type="button" data-act="close">やめる</button><button class="btn primary" type="button" data-crno="${i}">決める</button></div>`; openModal(); const q = $('crNm'); if (q) q.focus(); } });
sheet.addEventListener('click', e => { const b = e.target.closest('[data-crn],[data-crno]'); if (!b) return; if (b.dataset.crn) { $('crNm').value = b.dataset.crn; return; } const r = renameCourse(S, +b.dataset.crno, $('crNm').value); closeModal(); toast(r.msg); renderAll(); save(); });
