/* ================= 入力 ================= */
document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => { const same = (TGROUP[tab] || tab) === b.dataset.tab, app = $('app');
  if (bxOn() && same && !winClosed) { bxWin(false); return; }
  if (ciOn() && same && app.classList.contains('open') && !app.classList.contains('item')) { ciClose(); return; }
  tab = b.dataset.tab; syncTabs(); renderTab(); if (bxOn()) bxWin(true);
  if (ciOn()) { if (!app.classList.contains('open') || app.classList.contains('item')) ciOpen('menu'); ciHead(); const pn = $('panel'); if (pn) pn.scrollTop = 0; } else if (sheetState() === 'peek') setSheet('half'); }));
document.addEventListener('click', e => { const b = e.target.closest('button, .tabs button'); if (b) sfx(b.id === 'playBtn' ? 'relay' : b.dataset.speed ? 'knob' : b.id === 'nextBtn' || b.id === 'startBtn' ? 'push' : b.closest('.tabs, #pcMenuW') || b.id === 'wX' || b.id === 'ciX' ? 'file' : b.closest('.subtabs') || b.closest('.sheet') ? 'paper' : 'tap'); }, true);
$('menuBtn').addEventListener('click', () => { if (S) showMenu(false); });
$('startBtn').addEventListener('click', () => { sfx('start'); startSeason(S); renderAll(); save(); slotAuto(); setPlaying(true); });
$('playBtn').addEventListener('click', () => setPlaying(!playing));
$('nextBtn').addEventListener('click', () => { if ((S.phase === 'season' || S.phase === 'green') && !modalOpen()) { playing = false; advance(); renderControls(); } });
document.querySelectorAll('.play .seg button').forEach(b => b.addEventListener('click', () => { const ns = +b.dataset.speed; if (ns === speed) return; const hv0 = S ? slowHour() : null; acc = acc / STEP[speed] * STEP[ns]; speed = ns; keepHour(hv0); renderControls(); }));
let saveT = 0;

$('panel').addEventListener('input', e => { const gk = e.target.dataset && e.target.dataset.gpx; if (gk) { setGreenPrice(S, gk, +e.target.value); const o = $('go-' + gk); if (o) o.textContent = S.gpx[gk] + '%'; clearTimeout(saveT); saveT = setTimeout(save, 400); return; }
   const k = e.target.dataset && e.target.dataset.cfg; if (!k) return; setCfg(S, k, +e.target.value); updateParams(); clearTimeout(saveT); saveT = setTimeout(save, 400); });
$('panel').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t || t.disabled) return;
  if (t.dataset.seg) { setCfg(S, t.dataset.seg, +t.dataset.v); updateParams(); save(); }
  else if (t.dataset.do === 'rpl') showRpl(+t.dataset.lift);
  else if (t.dataset.do === 'route') { const l = S.lifts.find(x => x.id === +t.dataset.lift); if (l) openZoom(true, { k: 'lift', type: l.type, mk: l.mk, id: l.id }); }
  else if (t.dataset.do) { const id = +t.dataset.lift; if (t.dataset.do === 'toggle') { const l = S.lifts.find(x => x.id === id); setLift(S, id, { on: !l.on }); } else if (t.dataset.do === 'spd') setLift(S, id, { spd: +t.dataset.v }); else { const r = removeLift(S, id); toast(r.msg); } renderAll(); save(); }
  else if (t.dataset.gopen) { const id = t.dataset.gopen; setGreenOpen(S, id, S.gopen[id] === false); renderAll(); save(); }
  else if (t.dataset.mg && /^g(open|switch|send|take|next)$/.test(t.dataset.mg.split(':')[0])) { const [a, id] = t.dataset.mg.split(':'); const r = a === 'gopen' ? gOpen(id) : a === 'gswitch' ? gSwitch(id) : a === 'gsend' ? gMove(1, +id) : a === 'gtake' ? gMove(-1, +id) : gNext(); toast(r.msg); if (r.ok && a === 'gnext') { closeModal(); playing = false; showStart(); return; } if (r.ok && (a === 'gopen' || a === 'gswitch')) { tab = 'ops'; syncTabs(); } save(); renderAll(); }
  else if (t.dataset.mg) { const [a, id] = t.dataset.mg.split(':'); const r = ({ rpact: runRpAct, expand: (s2) => buyExpand(s2), tech: buyTech, sign: signSponsor, cancel: cancelSponsor, tourn: runTourn, green: buyGreen, hire: hireStaff, fire: releaseStaff, dev: startDev, ins: (s, i) => setIns(s, i, !insOn(s, i)) })[a](S, id); toast(r.msg); renderAll(); save(); }
  else if (t.dataset.newlift) { openZoom(true, { k: 'lift', type: t.dataset.newlift, mk: newMk[t.dataset.newlift] | 0 }); }
  else if (t.dataset.rp) { setRentPrice(S, t.dataset.rp, S.rental.price[t.dataset.rp] + +t.dataset.d); renderAll(); save(); }
  else if (t.dataset.mkp) { newMk[t.dataset.mkp] = +t.dataset.v; renderLifts(); }
  else if (t.dataset.brand) { const r = setBrand(S, t.dataset.brand, +t.dataset.v); toast(r.msg); renderAll(); save(); }
  else if (t.dataset.rs) { const n = +t.dataset.n, r = n > 0 ? buyStock(S, t.dataset.rs, n) : sellStock(S, t.dataset.rs, -n); toast(r.msg); renderAll(); save(); }
  else if (t.dataset.maint) { setMaint(S, +t.dataset.maint); renderAll(); save(); }
});
document.addEventListener('click', e => { const b = e.target.closest('[data-rush]'); if (!b || b.disabled) return; const [k, id] = b.dataset.rush.split(':'); const r = rushWork(S, k, k === 'lift' ? +id : id); toast(r.msg); renderAll(); save(); if (!modalOpen()) return; const w = (S.works || [])[0]; });
$('panel').addEventListener('click', e => { const b = e.target.closest('[data-draw]'); if (!b || b.disabled) return; openDraw(null); });
$('gcamps').addEventListener('click', e => { const b = e.target.closest('[data-gcamp]'); if (!b || b.disabled) return; const r = runGCamp(S, b.dataset.gcamp); toast(r.msg); renderAll(); save(); });
$('camps').addEventListener('click', e => { const b = e.target.closest('[data-camp]'); if (!b) return; const r = runCamp(S, b.dataset.camp); toast(r.msg); renderAll(); save(); });
$('panel').addEventListener('click', e => { const b = e.target.closest('[data-build]'); if (!b) return; const r = build(S, b.dataset.build); sfx(r.ok === false ? 'bad' : 'build'); toast(r.msg); renderAll(); save(); });
$('loanBtn').addEventListener('click', () => { sfx('coin'); toast(loan(S, 1000).msg); renderAll(); save(); });
$('repayBtn').addEventListener('click', () => { sfx('coin'); toast(repay(S, 1000).msg); renderAll(); save(); });
/* v76 更新・架け替えの窓：型式（いまと同じ＝更新、上位＝架け替え）とメーカーを選ぶ */
let RPL = null;
function showRpl(id) { const l = S.lifts.find(x => x.id === id); if (!l) return; RPL = { id, type: l.type, mk: l.mk | 0 }; sheet.innerHTML = rplHTML(); openModal(); }
function rplHTML() {
  const l = S.lifts.find(x => x.id === RPL.id); if (!l) return ''; const T0 = LIFT_TYPES[l.type];
  const types = [l.type].concat(LIFT_ORDER.filter(k => k !== l.type && LIFT_TYPES[k].hourly > T0.hourly)), A = LIFT_MAKERS[RPL.type], M = A[RPL.mk], T = LIFT_TYPES[RPL.type];
  const renew = RPL.type === l.type && RPL.mk === (l.mk | 0), locked = !!(LIFT_REQ[RPL.type] && !techOn(S, LIFT_REQ[RPL.type]));
  const gross = renew ? renewGross(l) : swapCost(S, l, RPL.type, RPL.mk), sub = renew ? renewSub(S, l) : swapSub(S, l, RPL.type, RPL.mk), c = gross - sub, res = Math.min(S.reserve || 0, c), off = offSeason(S);
  const days = renew ? 2 : (LDAYS[RPL.type] || 6), why = locked ? `研究「${esc(techOf(LIFT_REQ[RPL.type]).name)}」が必要です` : renew && (l.age | 0) < 1 ? '築 1 年未満なので、まだ更新できません' : S.money < c - res ? `資金が足りません（あと ${nf(c - res - Math.round(S.money))} 万円）` : '';
  return `<div class="eyebrow">索道 ${l.id} 番　いまは ${esc(lmk(l).mk)} の${T0.name}・築 ${l.age | 0} 年</div><h2>更新・架け替え</h2>
    <div class="pref">型式</div><div class="seg wide mkseg" style="--mk:${mkN(types.length)}" role="group" aria-label="型式">${types.map(k => `<button type="button" data-act="rpl-type" data-v="${k}" aria-pressed="${k === RPL.type}">${LIFT_TYPES[k].name}<small>${k === l.type ? 'いまと同じ' : '毎時 ' + nf(LIFT_TYPES[k].hourly) + ' 人'}</small></button>`).join('')}</div>
    <div class="pref">メーカー</div><div class="seg wide mkseg" style="--mk:${mkN(A.length)}" role="group" aria-label="メーカー">${A.map((x, n) => `<button type="button" data-act="rpl-mk" data-v="${n}" aria-pressed="${n === RPL.mk}">${x.mk}<small>${x.model}${RPL.type === l.type && n === (l.mk | 0) ? '（いま）' : ''}</small></button>`).join('')}</div>
    <div class="spec mk">${M.mk} ${M.model}${M.used ? `${VS}<b class="agew">中古・築 ${M.used} 年</b>` : ''}</div>${M.feat ? `<p class="hint mkf">${M.feat}</p>` : ''}
    <div class="spec">${mkStats(M)}</div>
    <p class="hint">${renew ? '同じメーカーのまま、搬器・原動機・制御をまとめて新しくします（新設の 6 割）。築年数が 0 に戻ります。' : `${RPL.type === l.type ? 'メーカーを替えて' : T.name + 'に'}架け替えます。線形と土台の一部を使うので新設の 8 割。${M.used ? '中古なので築年数は引き継ぎます。' : '築年数は 0 になります。'}`}</p>
    ${kv([['工事費', nf(gross) + ' 万円'], ['補助金', sub ? '−' + nf(sub) + ' 万円' : 'なし'], ['うち積立金', res ? nf(res) + ' 万円' : 'なし'], ['工期', off ? 'すぐ（営業していない時期）' : days + ' 日運休']])}
    ${why ? `<p class="hint warnt">${why}</p>` : ''}
    <div class="lift-c"><button class="btn primary" type="button" data-act="rpl-go" ${why ? 'disabled' : ''}>${renew ? '更新する' : '架け替える'} ${nf(c)} 万円</button><button class="btn" type="button" data-act="close">やめる</button></div>`;
}
sheet.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
  if (a === 'rpl-type' || a === 'rpl-mk' || a === 'rpl-go') { if (!RPL) return; const l = S.lifts.find(x => x.id === RPL.id); if (!l) return;
    if (a === 'rpl-type') { RPL.type = b.dataset.v; RPL.mk = RPL.type === l.type ? l.mk | 0 : 0; sheet.innerHTML = rplHTML(); return; }
    if (a === 'rpl-mk') { RPL.mk = +b.dataset.v; sheet.innerHTML = rplHTML(); return; }
    const renew = RPL.type === l.type && RPL.mk === (l.mk | 0), r = renew ? renewLift(S, l.id) : swapLift(S, l.id, RPL.type, RPL.mk); sfx(r.ok === false ? 'bad' : 'build'); if (r.msg) toast(r.msg); if (r.ok !== false) { RPL = null; closeModal(); } else sheet.innerHTML = rplHTML(); renderAll(); save(); if (ITEM) renderItemBox(); return; }
  if (a === 'choice') { const msg = resolveEvent(S, +b.dataset.i); closeModal(); toast(msg); renderAll(); save(); if (resume && (S.phase === 'season' || S.phase === 'green')) setPlaying(true); resume = false; }
  else if (a === 'toGreen') { startGreen(S); closeModal(); renderAll(); save(); toast('グリーンシーズン開幕。夏の料金水準を調整できます'); }
  else if (a === 'nextSeason') { if (trialOver(S)) { showTrialEnd(); return; } nextSeason(S); closeModal(); renderAll(); save(); toast(`第 ${S.season} シーズンの準備を始めよう`); }
  else if (a.startsWith('it-')) itAct(a, b, false);
  else if (a === 'saveio') showSaveIO();
  else if (a === 'io-file') downloadSave();
  else if (a === 'trial-info') showTrialEnd(true);
  else if (a === 'trial-buy' || a === 'trial-restore') { const h = appHost(); if (h) h.postMessage(JSON.stringify({ t: a === 'trial-buy' ? 'buy' : 'restore' })); }
  else if (a === 'ach') showAch();
  else if (a === 'credits') showCredits();
  else if (a === 'snd-sfx') { SND.toggle('sfx'); showMenu(false); }
  else if (a === 'snd-bgm') { SND.toggle('bgm'); showMenu(false); }
  else if (a === 'tutAgain') { try { localStorage.removeItem('gelande-tutdone'); } catch (e) { } closeModal(); toast('次に開幕した第 1 シーズンで、案内がもう一度出ます'); }
  else if (a === 'io-copy') { const t = $('ioOut'); t.select(); try { navigator.clipboard.writeText(t.value).then(() => toast('コピーしました'), () => { document.execCommand('copy'); toast('コピーしました'); }); } catch (er) { try { document.execCommand('copy'); toast('コピーしました'); } catch (e2) { toast('選択した文字列を手動でコピーしてください'); } } }
  else if (a === 'io-load') { try { const o = parseSave($('ioIn').value); S = o; skiers = []; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } closeModal(); $('start').hidden = true; playing = false; tab = 'ops'; syncTabs(); renderAll(); toast('セーブを読み込みました'); if (S.pendingEvent) showEvent(); } catch (er) { showSaveIO('読み込めませんでした。書き出した文字列かファイルを確認してください。'); } }
  else if (a === 'away') { runAway(+b.dataset.n); }
  else if (a === 'nippo-go') { closeModal(); resume = false; advance(); if (!modalOpen() && S.phase === 'season') setPlaying(true); }
  else if (a === 'postcard') { postcard(); }
  else if (a === 'postback') { showSeasonEnd(); }
  else if (a === 'nippo-log') { closeModal(); resume = false; tab = 'log'; subSel.log = 'b'; syncTabs(); renderTab(); toast('「翌朝へ」で次の日に進みます'); }
  else if (a === 'nippo-tog' || a === 'nippo-menu') { try { localStorage.setItem('gelande-nippo', nippoOn() ? '0' : '1'); } catch (er) { } if (a === 'nippo-menu') showMenu(false); else { b.setAttribute('aria-pressed', String(nippoOn())); b.textContent = '毎朝この日報を出す：' + (nippoOn() ? '入' : '切'); } }
  else if (a === 'close') closeModal();
  else if (a === 'askRestart') showMenu(true);
  else if (a === 'restart') { try { localStorage.removeItem(KEY); if (window.gelandeDesktop) window.gelandeDesktop.persist(''); } catch (er) { } { const g = loadG(); g.res = {}; g.fund = 0; g.cur = null; saveG(g); } closeModal(); playing = false; showStart(); }
});
$('locs').addEventListener('click', e => { const b = e.target.closest('[data-loc]'); if (!b) return; pickLoc = b.dataset.loc; renderStart(); });
$('scns').addEventListener('click', e => { const b = e.target.closest('[data-scn]'); if (!b) return; lastScn = b.dataset.scn; pickMode = 'scn:' + lastScn; renderStart(); });
$('modes').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (!b) return; pickMode = b.dataset.mode === 'scn' ? 'scn:' + lastScn : b.dataset.mode; renderStart(); });
$('diffs').addEventListener('click', e => { const b = e.target.closest('[data-diff]'); if (!b) return; pickDiff = b.dataset.diff; document.querySelectorAll('#diffs button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.diff === pickDiff))); $('diffDesc').textContent = DIFF[pickDiff].d; refreshInit(); });
$('advBtn').addEventListener('click', () => { S.adv = !S.adv; renderAll(); save(); toast(S.adv ? 'すべての設定を表示します' : 'かんたん表示に戻しました'); });
let zoomFrom = null;
function setZoomK(k, anc, now) { zoomKT = clamp(k, 1, ZMAX); zAnc = anc || null; if (now) { zoomK = zoomKT; } $('zIn').disabled = zoomKT >= ZMAX - 0.01; $('zOut').disabled = zoomKT <= 1.01; }
// 倍率を k にし、画面上の点 a（キャンバスの画素）の下にある場所をそのまま保つ
function zoomAt(el, k, a) { const tf = el._tf; k = clamp(k, 1, ZMAX); if (tf && tf.sc) { const p = a || [el.width / 2, el.height / 2], wx = (p[0] - tf.ox) / tf.sc, wy = (p[1] - tf.oy) / tf.sc, sc2 = Math.max(el.width / W, el.height / H) * k;
    zoomPan = p[0] - wx * sc2 - (el.width - W * sc2) / 2; zoomPanY = p[1] - wy * sc2 - (el.height - H * sc2); } zoomK = k; }
const cvPt = (el, x, y) => { const r = el.getBoundingClientRect(); return [(x - r.left) * el.width / r.width, (y - r.top) * el.height / r.height]; };
function openZoom(dm, kind) { zoomFrom = document.activeElement; zoomOn = true; zoomPan = 0; zoomPanY = 0; zVel = [0, 0]; setZoomK(1, null, true); drawMode = !!dm; drawKind = kind && kind.k ? kind.k : 'course'; drawLift = kind && kind.k ? kind : null; $('zdAuto').hidden = drawKind !== 'lift'; drawPts = []; drawEval = null; drawing = false; cv2.style.touchAction = 'none'; $('zoom').hidden = false; $('zbarView').hidden = drawMode; $('zbarDraw').hidden = !drawMode; cv2.parentElement.classList.toggle('crs', drawMode && drawKind === 'course'); layoutZoom(); updateDrawBar(); try { (drawMode ? $('zdCancel') : $('zoomClose')).focus({ preventScroll: true }); } catch (e) { } }
function layoutZoom() { const cr = cv2.parentElement.classList.contains('crs') && window.innerWidth >= 1000, w = cv2.parentElement.clientWidth - (cr ? 400 : 0); if (cr) { cv2.style.height = Math.min(window.innerHeight - 40, 640) + 'px'; fitOne(cv2); return; } cv2.style.height = Math.round(drawMode ? Math.min(window.innerHeight * 0.58, 520, w * 0.64) : Math.min(window.innerHeight * 0.62, 520)) + 'px'; fitOne(cv2); }
function closeZoom() { zoomOn = false; drawMode = false; if (!DRW.d3) DRW.on = false; setHTML($('zdInfo'), ''); drawing = false; $('zoom').hidden = true; try { if (zoomFrom && zoomFrom.focus) zoomFrom.focus({ preventScroll: true }); } catch (e) { } zoomFrom = null; }
function toWorld(el, e) { const r = el.getBoundingClientRect(), f = el._tf; if (!f) return null; const k = el.width / r.width; return [((e.clientX - r.left) * k - f.ox) / f.sc, ((e.clientY - r.top) * k - f.oy) / f.sc]; }
function updateDrawBar() {
  if (!drawMode) return;
  if (drawKind !== 'course') { $('zbarDraw').classList.remove('crs'); setHTML($('zdInfo'), '');
    const L = drawLift, T = LIFT_TYPES[L.type], cur = L.id != null ? S.lifts.find(x => x.id === L.id) : null; let msg, ok = false, c = 0;
    if (!drawEval) msg = `${T.name}：下の乗り場から上の降り場へ、指でまっすぐ線を引いてください。中腹から上へ架けることもできます。長いほど建設費が上がります。`;
    else if (!drawEval.ok) msg = '注意: ' + drawEval.why[0];
    else { c = cur ? Math.round(liftLenCost(cur.type, cur.mk, drawEval.lenF) * 0.45) : liftLenCost(L.type, L.mk, drawEval.lenF); ok = S.money >= c; msg = `${T.name}（長さ 約${drawEval.len}${atBase(drawEval.geo) ? '・ふもとから' : '・中腹から'}）。${cur ? '付け替え' : '建設'}費 ${nf(c)} 万円${S.money < c ? ' ／ 資金が足りません' : ''}${drawEval.note && drawEval.note.length ? '。' + drawEval.note[0] : ''}`; }
    $('zdMsg').textContent = msg; $('zdOk').disabled = !ok; $('zdOk').textContent = ok ? `この線で${cur ? '付け替える' : '建てる'} ${nf(c)} 万円` : `この線で${cur ? '付け替える' : '建てる'}`; return;
  }
  DRW.on = true; DRW.ev = drawEval; setHTML($('zdInfo'), `<div class="zi-b">${drBody()}</div><div class="zi-f">${drFoot()}</div>`); $('zbarDraw').classList.add('crs'); $('zdMsg').textContent = drTitle(); return;
}
$('pinBtn').addEventListener('click', () => { pinsOn = !pinsOn; try { localStorage.setItem('gelande-pins2', pinsOn ? '1' : '0'); } catch (e) { } $('pinBtn').classList.toggle('on', pinsOn); $('pinBtn').setAttribute('aria-pressed', pinsOn); });
$('pinBtn').classList.toggle('on', pinsOn); $('pinBtn').setAttribute('aria-pressed', pinsOn);
$('zoomBtn').addEventListener('click', () => openZoom(false)); $('zoomClose').addEventListener('click', closeZoom);
$('zIn').addEventListener('click', () => setZoomK(zoomKT * 1.5)); $('zOut').addEventListener('click', () => setZoomK(zoomKT / 1.5));
cv2.addEventListener('wheel', e => { if (drawMode) return; e.preventDefault(); const k = window.devicePixelRatio || 1, d = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1;
  if (e.ctrlKey || e.metaKey || (!e.shiftKey && Math.abs(e.deltaY) >= Math.abs(e.deltaX) && Math.abs(e.deltaY * d) >= 40) || e.deltaMode) setZoomK(zoomKT * Math.exp(-clamp(e.deltaY * d, -250, 250) * (e.ctrlKey ? 0.012 : 0.0022)), cvPt(cv2, e.clientX, e.clientY));
  else { zoomPan -= (e.shiftKey ? e.deltaY : e.deltaX) * d * k; if (!e.shiftKey) zoomPanY -= e.deltaY * d * k; zVel = [0, 0]; } }, { passive: false });
cv2.addEventListener('dblclick', e => { if (drawMode) return; setZoomK(zoomKT >= ZMAX - 0.2 ? 1 : zoomKT * 1.8, cvPt(cv2, e.clientX, e.clientY)); });
document.addEventListener('keydown', e => {
  if (!zoomOn) return; const st = 60 * (window.devicePixelRatio || 1);
  if (e.key === 'Escape') { e.preventDefault(); closeZoom(); return; }
  if (drawMode) return;
  const v = 1.3 * (window.devicePixelRatio || 1);
  if (e.key === 'ArrowLeft') { zVel[0] = v; e.preventDefault(); } else if (e.key === 'ArrowRight') { zVel[0] = -v; e.preventDefault(); }
  else if (e.key === 'ArrowUp') { zVel[1] = v; e.preventDefault(); } else if (e.key === 'ArrowDown') { zVel[1] = -v; e.preventDefault(); }
  else if (e.key === '+' || e.key === '=') { setZoomK(zoomKT * 1.5); e.preventDefault(); } else if (e.key === '-' || e.key === '_') { setZoomK(zoomKT / 1.5); e.preventDefault(); }
});
$('zdCancel').addEventListener('click', closeZoom);
$('zdRedo').addEventListener('click', () => { drawPts = []; drawEval = null; updateDrawBar(); });
$('zdAuto').addEventListener('click', () => { if (!drawLift || drawLift.id != null) return; const r = buildLift(S, drawLift.type, drawLift.mk); toast(r.msg); if (r.ok) { closeZoom(); renderAll(); save(); } });
$('zdOk').addEventListener('click', () => { if (!drawEval || !drawEval.ok) return;
  if (drawKind !== 'course') { const L = drawLift, r = L.id != null ? rerouteLift(S, L.id, drawEval.geo, drawEval.lenF) : buildLift(S, L.type, L.mk, drawEval.geo, drawEval.lenF); toast(r.msg); if (r.ok) { closeZoom(); renderAll(); save(); } else updateDrawBar(); return; }
  const r = buildCourse(S, drawEval.pts); toast(r.msg); if (r.ok) { closeZoom(); renderAll(); save(); } else updateDrawBar(); });
window.addEventListener('resize', () => { if (zoomOn) layoutZoom(); });
$('zoom').addEventListener('click', e => { if (e.target === $('zoom')) closeZoom(); });
(function () {
  let drag = null, pinch = null; const pts = new Map();
  cv2.addEventListener('pointerdown', e => { cv2.setPointerCapture(e.pointerId); if (drawMode) { if (drawKind === 'course' && drWhy()) return; const w = toWorld(cv2, e); drawing = true; drawPts = [w]; drawEval = null; return; } pts.set(e.pointerId, [e.clientX, e.clientY]); zVel = [0, 0]; zHeld = true; zoomKT = zoomK; if (pts.size === 2) { const [a, b] = [...pts.values()]; const m = cvPt(cv2, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), tf = cv2._tf || { sc: 1, ox: 0, oy: 0 }; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, k: zoomK, w: [(m[0] - tf.ox) / tf.sc, (m[1] - tf.oy) / tf.sc] }; if (drag) drag.moved = true; return; } drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, lt: performance.now(), vx: 0, vy: 0, moved: false }; });
  cv2.addEventListener('pointermove', e => { if (drawMode) { if (!drawing) return; const w = toWorld(cv2, e), l = drawPts[drawPts.length - 1]; if (!w) return; if (drawKind !== 'course') { drawPts = [drawPts[0], w]; return; } if (Math.hypot(w[0] - l[0], w[1] - l[1]) > 2) drawPts.push(w); return; } if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); const k = cv2.width / Math.max(1, cv2.getBoundingClientRect().width);
    if (pinch && pts.size >= 2) { const [a, b] = [...pts.values()], m = cvPt(cv2, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), nk = clamp(pinch.k * (Math.hypot(a[0] - b[0], a[1] - b[1]) || 1) / pinch.d, 1, ZMAX), sc2 = Math.max(cv2.width / W, cv2.height / H) * nk;
      zoomPan = m[0] - pinch.w[0] * sc2 - (cv2.width - W * sc2) / 2; zoomPanY = m[1] - pinch.w[1] * sc2 - (cv2.height - H * sc2); setZoomK(nk, null, true); return; }
    if (drag) { if (Math.abs(e.clientX - drag.x) > 5 || Math.abs(e.clientY - drag.y) > 5) drag.moved = true; const t = performance.now(), dx = (e.clientX - drag.lx) * k, dy = (e.clientY - drag.ly) * k, dtm = Math.max(1, t - drag.lt); zoomPan += dx; zoomPanY += dy; drag.vx = drag.vx * 0.5 + dx / dtm * 0.5; drag.vy = drag.vy * 0.5 + dy / dtm * 0.5; drag.lx = e.clientX; drag.ly = e.clientY; drag.lt = t; } });
  cv2.addEventListener('pointerup', e => { if (drawMode) { if (!drawing) return; drawing = false; if (drawKind !== 'course') { drawEval = drawPts.length === 2 ? evalLift(S, drawPts[0], drawPts[1], drawLift && drawLift.id) : null; } else drawEval = (drawPts = drawPts.length > 1 ? drDense(drawPts) : drawPts).length > 3 ? evalCourse(S, drawPts, DRW.i == null ? undefined : DRW.i) : null; if (!drawEval) drawPts = []; updateDrawBar(); return; } pts.delete(e.pointerId); if (pinch) { if (pts.size < 2) pinch = null; if (!pts.size) { zHeld = false; drag = null; } return; } if (drag && !drag.moved && Math.abs(e.clientY - drag.y) < 6) tapScene(cv2, e); else if (drag && performance.now() - drag.lt < 90) zVel = [clamp(drag.vx, -4, 4), clamp(drag.vy, -4, 4)]; drag = null; zHeld = false; });
  cv2.addEventListener('pointercancel', e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { drag = null; zHeld = false; } });
  { let dg = null;
    cv.addEventListener('pointerdown', e => { const f = cv._tf; if (!f || cv.width >= (W + 2 * PAD) * f.sc - 2) return; dg = { x: e.clientX, lx: e.clientX, lt: performance.now(), v: 0, m: false }; vVel = 0; vHeld = true; });
    cv.addEventListener('pointermove', e => { if (!dg) return; if (Math.abs(e.clientX - dg.x) > 5) { dg.m = true; try { cv.setPointerCapture(e.pointerId); } catch (_) { } } if (dg.m) { const k = window.devicePixelRatio || 1, t = performance.now(), dx = (e.clientX - dg.lx) * k; viewPan += dx; dg.v = dg.v * 0.5 + dx / Math.max(1, t - dg.lt) * 0.5; dg.lx = e.clientX; dg.lt = t; } });
    const end = () => { if (dg && dg.m) { cv._noTap = Date.now(); if (performance.now() - dg.lt < 90) vVel = clamp(dg.v, -4, 4); } dg = null; vHeld = false; };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('click', e => { if (cv._noTap && Date.now() - cv._noTap < 350) return; tapScene(cv, e); }); }
})();
function segDist(px, py, x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, t = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - (x0 + dx * t), py - (y0 + dy * t)); }
function tapScene(el, e) {
  if (!S || modalOpen()) return; const w = toWorld(el, e); if (!w) return; tapAt(w[0], w[1], Math.max(7, 10 / (el._tf.sc || 1) * 1.2), el._tf.sc || 1);
}
function tapAt(x, y, rad, scl) {
  if (!S || modalOpen()) return; const el = { _tf: { sc: scl || 1 } };
  for (let i = 0; i < Math.min(S.lifts.length, LSLOT.length); i++) { const l = liftSlot(i); if (segDist(x, y, l.x0, l.y0, l.x1, l.y1) < rad) return showItem({ t: 'lift', id: S.lifts[i].id }); }
  if (tapPin(x, y, el._tf.sc || 1)) return;
  const BX = [['lodge', 400, 34], ['restaurant', 310, 30], ['rental', 500, 28], ['shop', 580, 24], ['onsen', 660, 30], ['school', 716, 22], ['groomer', 758, 16]];
  if (y > GROUND - 6) { for (const [id, bx, hw] of BX) if (Math.abs(x - bx) <= hw + 6 && y < BASEY + 40 && y > BASEY - 4 - (id === 'lodge' ? 40 : 14)) return showItem({ t: 'fac', id }); if (x > 20 && x < 262 && y > GROUND + 10) return showItem({ t: 'fac', id: 'parking' }); }
  for (let i = Math.min(5, visC()) - 1; i >= 0; i--) { const p = pathOf(i); for (let j = 1; j < p.length; j++) if (segDist(x, y, p[j - 1][0], p[j - 1][1], p[j][0], p[j][1]) < rad * 0.9) return showItem({ t: 'course', i }); }
  if (S.lv.snowgun > 0 && GUNS.some(gx => Math.abs(x - gx) < rad && Math.abs(y - (GROUND - 6)) < rad + 4)) return showItem({ t: 'fac', id: 'snowgun' });
}
function workHTML(w) {
  const name = w.k === 'lift' || w.k === 'cdev' ? w.label : w.k === 'course' ? 'コース増設' : `${FAC[w.id].name} 増強`;
  return `<div class="workrow"><span><b>${esc(name)}</b> <span class="muted small">あと${Math.max(1, w.days)} 日 / 全${w.total} 日</span></span><button class="btn small" type="button" data-rush="${w.k}:${w.id}" ${w.rushed || S.money < rushCost(w) ? 'disabled' : ''}>${w.rushed ? '急ぎ中' : `急ぐ ${nf(rushCost(w))} 万円`}</button><div class="meter"><i style="width:${clamp((1 - w.days / w.total) * 100, 4, 100).toFixed(0)}%"></i></div></div>`;
}
function renderWorks() {
  const ws = S.works || [], h = ws.length ? `<div class="card workbox"><b>工事中 ${ws.length} 件</b>${ws.map(workHTML).join('')}<p class="hint">完成するまで効果は出ません。「急ぐ」は費用の 25%で残り日数を半分にします。</p></div>` : '';
  ['workFac', 'workLift', 'workCrs'].forEach(id => { const el = $(id); if (el) el.innerHTML = h; });
}
// v70 スマホ：Coffee Inc 2 に倣った全画面の情景と、浮かせた札・暗いメニュー
const CI_MQ = window.matchMedia('(max-width: 599px)');
function ciOn() { return CI_MQ.matches; }
function ciApply() { const app = $('app'); if (!app) return; const on = ciOn(); app.classList.toggle('ci', on); if (!on) app.classList.remove('open', 'item'); fit(); }
function ciHead() {
  if (!S) return; const h = ITEM, inItem = h && $('app').classList.contains('item'); let t = S.name, sub = `${LOCS[S.loc] ? LOCS[S.loc].area : ''}　第 ${S.season} 期`, mk = pic('mtn', 20); { const tb = document.querySelector(`.tabs button[data-tab="${TGROUP[tab] || tab}"]`); if (tb && !inItem) { t = (tb.querySelector('.tl') || tb).textContent.trim(); sub = S.name; const ic = tb.querySelector('.ic'); if (ic) mk = ic.innerHTML; } }
  if (inItem && h.t === 'lift') { const l = S.lifts.find(x => x.id === h.id); if (l) { const M = lmk(l); t = liftName(S, l); sub = `${M.mk} ${M.model}`; mk = String(l.id); } }
  else if (inItem && h.t === 'fac') { const F = FAC[h.id]; t = F.name; sub = `${F.names[lvOf(S, h.id)]}　Lv${lvOf(S, h.id)}`; mk = pic(FPIC[h.id], 20); }
  else if (inItem && h.t === 'course') { const c = courseOf(S, h.i); t = `第 ${h.i + 1}コース`; sub = GN[c.g]; mk = String(h.i + 1); }
  $('ciHT').textContent = t; $('ciHS').textContent = sub; $('ciHM').innerHTML = mk;
  $('ciVis').hidden = !inItem; requestAnimationFrame(() => { const hd = $('ciHead'); if (hd) document.documentElement.style.setProperty('--ci-h', hd.offsetHeight + 'px'); });
}
// 詳細の上に、情景のその場所を切り抜いて見せる（地図をその場所へ寄せてから写す）
function ciItemXY(h) {
  if (h.t === 'lift') { const i = S.lifts.findIndex(x => x.id === h.id), l = liftSlot(i); if (!l) return null; return [l.x0 + (l.x1 - l.x0) * 0.18, l.y0 + (l.y1 - l.y0) * 0.18 - 6]; }
  if (h.t === 'fac') return [FXPOS[h.id] != null ? FXPOS[h.id] : 400, BASEY - 8];
  if (h.t === 'course') { const p = pathOf(h.i); const q = p[Math.floor(p.length * 0.55)]; return [q[0], q[1]]; }
  return null;
}
function ciCenter(h) { const xy = ciItemXY(h), tf = cv._tf; if (!xy || !tf) return; viewPan = cv.width / 2 - xy[0] * tf.sc - (cv.width - W * tf.sc) / 2; vVel = 0; }
function ciVis() {
  const h = ITEM, c2 = $('ciVis'), tf = cv._tf; if (!h || !c2 || c2.hidden || !tf) return; const xy = ciItemXY(h); if (!xy) return;
  const w = c2.clientWidth, hh = c2.clientHeight; if (!w || !hh) return; const d = Math.min(2, window.devicePixelRatio || 1); if (c2.width !== Math.round(w * d)) { c2.width = Math.round(w * d); c2.height = Math.round(hh * d); }
  const span = h.t === 'fac' ? 130 : 170, sw = span * tf.sc, sh = sw * hh / w, cx = xy[0] * tf.sc + tf.ox, cy = xy[1] * tf.sc + tf.oy, g = c2.getContext('2d');
  g.fillStyle = '#0b1820'; g.fillRect(0, 0, c2.width, c2.height); try { g.drawImage(cv, cx - sw / 2, cy - sh * 0.62, sw, sh, 0, 0, c2.width, c2.height); } catch (e) { }
}
function ciOpen(mode, h) {
  const app = $('app'); app.classList.add('open'); app.classList.toggle('item', mode === 'item');
  if (mode === 'item') { ITEM = h; if (tab !== 'ops') { tab = 'ops'; syncTabs(); renderTab(); } renderItemBox(); ciCenter(h); setTimeout(ciVis, 80); }
  else { ITEM = null; renderItemBox(); }
  const pn = $('panel'); if (pn) pn.scrollTop = 0; ciHead();
}
function ciClose() { const app = $('app'); app.classList.remove('open', 'item'); ITEM = null; renderItemBox(); }
function ciHud() {
  if (!S) return; const q = id => { const e = $(id); return e ? e.textContent : ''; };
  setHTML($('ciName'), esc(S.name)); setHTML($('ciMoney'), typeof DK !== 'undefined' && DK.on ? ((S.money < 0 ? '-' : '') + String(Math.abs(Math.round(S.money))).replace(/\B(?=(\d{3})+(?!\d))/g, ',')) : esc(q('mMoney'))); setHTML($('ciDate'), esc(q('hdDate'))); setHTML($('ciClock'), esc(q('hdClock')));
  { const wi = $('hdWxI'), sv = wi && wi.querySelector('svg'); setHTML($('ciWx'), sv ? sv.outerHTML : ''); }
  const it = S.phase === 'season' || S.phase === 'green' || S.phase === 'pre' ? decideItems() : [], n = it.length, bd = $('ciBdg'); bd.hidden = !n; bd.textContent = n;
  const top = it.find(x => /急ぎ|設備|資金|あすの予報|コース/.test(x.tag)), nw = $('ciNews'); nw.hidden = !top || $('app').classList.contains('open'); if (top) setHTML(nw, `<i>${esc(top.tag)}</i><span>${esc(top.title)}</span>`);
}
// v68 情景で押したもの（リフト・建物・コース）の詳細。PC は右の「現場」の先頭に、スマホは下から出るシートに出す
let ITEM = null;
const STC = { run: '運行中', busy: '混雑', bad: '故障', stop: '止まっている' };
function itemHTML(h) {
  if (h.t === 'lift') {
    const l = S.lifts.find(x => x.id === h.id); if (!l) return ''; const T = LIFT_TYPES[l.type], M = lmk(l), sp = liftSpec(l), w = workOf(S, 'lift', l.id), W = V65.W || {}, wt = W[l.id] || 0, [k, t] = liftState(l, wt), pf = partsF(l);
    return `<div class="eyebrow">索道 ${l.id} 番</div><h2>${esc(liftName(S, l))}</h2><div class="spec mk">${M.mk} ${M.model}${VS}築${l.age | 0} 年</div>${M.feat ? `<p class="hint mkf">${M.feat}</p>` : ''}
      <div class="itm-st"><span class="bst ${k}"><i aria-hidden="true"></i>${t}</span>${k === 'run' || k === 'busy' ? `<span>待ち <b class="num">${wt}</b> 分</span>` : ''}<span>${SPD[l.spd].n}運転</span></div>
      ${kv([['毎時', nf(Math.round(T.hourly * M.cap * SPD[l.spd].cap)) + ' 人'], ['1 日の輸送力', nf(sp.nominal) + ' 人'], ['故障のしやすさ', '×' + (M.bm * liftAgeF(l) * SPD[l.spd].brk / 0.004).toFixed(2)], ['部品の手配', pf <= 0.85 ? '早い' : pf <= 1.0 ? '標準' : M.defunct ? 'メーカーなし' : '遅い']])}<p class="hint">起きやすい故障：${faultTop(l)}${l.down > 0 && !l.cons && l.lastF ? `。いまは「${FAULTS.find(f => f.k === l.lastF).n}」で停止中` : ''}</p>
      ${w ? workHTML(w) : ''}
      ${l.cons ? '' : `<div class="seg itm-spd" role="group" aria-label="運転速度">${SPD.map((x, i) => `<button type="button" data-act="it-spd" data-id="${l.id}" data-v="${i}" aria-pressed="${l.spd === i}">${x.n}</button>`).join('')}</div>
      <div class="lift-c"><button class="btn small" type="button" data-act="it-toggle" data-id="${l.id}">${l.on ? '運転を止める' : '運転する'}</button><button class="btn small" type="button" data-act="it-rpl" data-id="${l.id}" ${l.cons ? 'disabled' : ''}>更新・架け替え</button><button class="btn small" type="button" data-act="it-tab" data-tab="lift">索道の画面へ</button></div>`}`;
  }
  if (h.t === 'fac') {
    const F = FAC[h.id], l = lvOf(S, h.id), mx = fmax(S, h.id), w = workOf(S, 'fac', h.id), why = l >= mx ? '最大です' : w ? '工事中です' : S.money < F.cost[l] ? '資金が足りません（あと' + nf(F.cost[l] - Math.round(S.money)) + ' 万円）' : '';
    return `<div class="eyebrow">施設</div><h2>${F.name}</h2><div class="spec"><b>${F.names[l]}</b>${VS}Lv${l}/${mx}</div>
      <ol class="itm-lv">${F.names.slice(0, mx + 1).map((nm, i) => `<li class="${i < l ? 'done' : i === l ? 'now' : ''}"><span>${nm}</span><small>${F.eff(i)}</small></li>`).join('')}</ol>
      <p class="hint">${F.note}</p>${w ? workHTML(w) : ''}
      ${l < mx && !w ? `<button class="btn primary wide" type="button" data-act="it-build" data-id="${h.id}" ${why ? 'disabled' : ''}>増強 ${fmtM(F.cost[l])}（工期${offSeason(S) ? 'すぐ' : facDays(l) + ' 日'}）</button>` : ''}${why && !w ? `<p class="hint warnt">${why}</p>` : ''}`;
  }
  if (h.t === 'course') {
    const c = courseOf(S, h.i), n = lvOf(S, 'course'), d = cdevOf(S, h.i), op = courseOpen(S, h.i), wk = workOf(S, 'cdev', 'c' + h.i);
    return `<div class="eyebrow">コース</div><h2>第 ${h.i + 1}コース <span class="grade ${c.g}">${GN[c.g]}</span></h2>
      <div class="itm-st"><span class="bst ${op && S.phase === 'season' ? 'run' : 'stop'}"><i aria-hidden="true"></i>${op ? '滑走可' : '閉鎖'}</span><span>積雪 ${courseNeed(S, h.i)} cm で開く</span><span>${d.f ? CFEAT[d.f].n : '特色なし'}</span></div>
      <div class="csteps">${CST.map((x, i) => `<span class="cstep ${(i === 0 || (i === 1 && d.st >= 1) || (i === 2 && d.pipe)) ? 'on' : ''}"><i>${i + 1}</i>${x.n}</span>`).join('')}</div>
      ${wk ? workHTML(wk) : ''}<p class="hint">${c.def ? '標準のコース' : `あなたが描いたコース（全長 約${c.len}）`}。段階を上げると、少ない雪で開けられて滑り心地も良くなります。</p>
      <div class="lift-c"><button class="btn small primary" type="button" data-act="it-tab" data-tab="crs">コースを育てる</button><button class="btn small" type="button" data-act="it-rmcourse" data-id="${h.i}" ${n <= 1 || workOf(S, 'course', 'course') ? 'disabled' : ''}>閉鎖する 払戻${fmtM(Math.round(FAC.course.cost[n - 1] * 0.4))}</button></div>`;
  }
  return '';
}
function renderItemBox() {
  const el = $('itemBox'); if (!el) return; const html = ITEM && S ? itemHTML(ITEM) : '';
  if (!html) { ITEM = null; el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false; setHTML(el, `<div class="bh"><h3>選んだもの</h3><span class="sp"></span><button class="btn small" type="button" data-act="it-close">閉じる</button></div><div class="itm-b">${html}</div>`);
  if (bxOn()) bxPlace();
}
function showItem(h) {
  if (ciOn()) { ciOpen('item', h); return; }
  if (bxOn()) { ITEM = h; renderItemBox(); return; }
  if (DASH_MQ.matches) { ITEM = h; if (tab !== 'ops') { tab = 'ops'; syncTabs(); renderTab(); } renderItemBox(); const pn = $('panel'); if (pn) pn.scrollTop = 0; return; }
  const html = itemHTML(h); if (!html) return; ITEM = h;
  sheet.innerHTML = html + `<button class="btn wide" type="button" data-act="close" style="margin-top:8px">閉じる</button>`; openModal();
}
// 詳細の中のボタン（シートと右の欄で共通）
function itAct(a, b, inBox) {
  const id = +b.dataset.id, l = S.lifts.find(x => x.id === id);
  if (a === 'it-close') { ITEM = null; renderItemBox(); if (ciOn()) ciClose(); return; }
  if (a === 'it-tab') { ITEM = null; renderItemBox(); if (!inBox) closeModal(); tab = b.dataset.tab; syncTabs(); renderTab(); if (ciOn()) ciOpen('menu'); if (bxOn()) bxWin(true); return; }
  if (a === 'it-toggle' && l) setLift(S, id, { on: !l.on });
  else if (a === 'it-spd' && l) { setLift(S, id, { spd: +b.dataset.v }); V65.waits = {}; }
  else if (a === 'it-renew') toast(renewLift(S, id).msg);
  else if (a === 'it-rpl') { showRpl(id); return; }
  else if (a === 'it-remove') { toast(removeLift(S, id).msg); ITEM = null; if (ciOn()) ciClose(); }
  else if (a === 'it-build') { const r = build(S, b.dataset.id); sfx(r.ok === false ? 'bad' : 'build'); toast(r.msg); }
  else if (a === 'it-rmcourse') { toast(removeCourse(S, id).msg); ITEM = null; if (ciOn()) ciClose(); }
  renderAll(); save();
  if (inBox) { renderItemBox(); if (ciOn()) ciHead(); } else if (ITEM && (a === 'it-toggle' || a === 'it-spd')) showItem(ITEM); else closeModal();
}
$('ciMenu').addEventListener('click', () => { if (!S) return; ciOpen('menu'); });
$('ciCo').addEventListener('click', () => { if (!S) return; ciOpen('menu'); });
$('ciNews').addEventListener('click', () => { if (!S) return; tab = 'ops'; syncTabs(); renderTab(); ciOpen('menu'); });
$('ciX').addEventListener('click', () => { const app = $('app'); if (app.classList.contains('item') && 0) return; ciClose(); });
CI_MQ.addEventListener ? CI_MQ.addEventListener('change', ciApply) : CI_MQ.addListener(ciApply); ciApply();
$('itemBox').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled || !S) return; itAct(b.dataset.act, b, true); });
