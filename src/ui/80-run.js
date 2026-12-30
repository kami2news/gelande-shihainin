/* ================= 進行 ================= */
function advance() {
  // v65 朝の日報：×1・×5 のときは、1 日が終わって次の日を計算する前に、終わった日の結果ときょうの見込みを見せる
  const nip = S.phase === 'season' && nippoOn() && speed >= 60;
  if (nip && S.last && !S.last.green && V65.nipDay !== S.season + ':' + S.last.day && !modalOpen()) { V65.nipDay = S.season + ':' + S.last.day; V65.hold = true; resume = playing; playing = false; showNippo(); renderControls(); return; }
  V65.hold = false;
  if (nip) { const pre = peekDay(S); if (pre) V65.exp = { day: S.day, V: pre.V }; }
  const st = S.phase === 'green' ? advanceGreen(S) : advanceDay(S);
  renderAll(); save();
  if (st === 'event') { resume = playing; playing = false; showEvent(); renderControls(); }
  else if (st === 'end') { playing = false; if (S.phase === 'gend') showGreenEnd(); else showSeasonEnd(); renderControls(); }
  else if (st === 'over') { playing = false; showOver(); renderControls(); }
}
// v82 再開しても時刻を戻さない（前は acc を 0 にしていたので、その日の始まりに戻っていた）。日報のあと翌日へ進んだときだけ朝から
function setPlaying(v) { let nd = false; if (v && V65.hold && S && S.phase === 'season' && !modalOpen()) { advance(); nd = true; } playing = v && (S.phase === 'season' || S.phase === 'green') && !modalOpen(); acc = nd || dayFresh ? 0 : clamp(dayF, 0, 0.9999) * STEP[speed]; renderControls(); }

function newGame() {
  const nm = $('inName').value.trim() || 'ましろ高原スキー場';
  S = pickMode.startsWith('scn:') ? newScenario(pickMode.slice(4), nm, pickDiff) : newState(pickLoc, nm, pickMode, pickDiff); if (STT[S.loc]) S.terr = STT[S.loc]; Object.keys(STT).forEach(k => delete STT[k]); skiers = []; playing = false; tab = 'ops'; syncTabs();
  ensureMgmt(S); if (!S.scn) { const g = loadG(); g.res = {}; g.fund = 0; g.cur = null; saveG(g); gApplyGen(S); }
  $('start').hidden = true; closeModal(); renderAll(); save(); nxTick(); nxStartOut();
  ftBegin(); introPlay(); if (!FT.on) toast('設備を整えて「開幕する」を押そう');
}
const TGROUP = { fin: 'log' };  // v77 索道・コース・レンタル・夏の事業はそれぞれ道具に（二段の切り替えをやめた）
function syncTabs() { const gt = TGROUP[tab] || tab, g0 = $('app').dataset.tab; $('app').dataset.tab = gt; if (g0 && g0 !== gt && typeof nxSwitch === 'function') setTimeout(() => nxSwitch(g0, gt), 0); document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === gt))); document.querySelectorAll('.fnav button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab))); document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === 'tab-' + tab)); $('panel').scrollTop = 0; }

/* --- スマホのボトムシート（無段階ドラッグ＋3 か所に吸着） --- */
const COURSE_N = CRS_N;
const SHEETS = ['peek', 'half', 'full'], SH_MIN = 64; let SH_HALF = 176; const shHalf = () => (SH_HALF = Math.round(Math.max(176, window.innerHeight * 0.46)));
function sheetState() { return $('app').dataset.sheet || 'half'; }
function sheetMobile() { return window.matchMedia('(max-width: 599px)').matches && !ciOn(); }
function sheetMax() { const sc = $('scene'), pn = $('panel'), hid = getComputedStyle(pn).display === 'none'; return sc.getBoundingClientRect().height + (hid ? 0 : pn.clientHeight - 24); }
function sheetTarget(s, mx) { shHalf(); return s === 'peek' ? mx : s === 'full' ? SH_MIN : SH_HALF; }
function sheetAnim(h, state) {
  const app = $('app'), sc = $('scene'), cur = sc.getBoundingClientRect().height;
  if (!sheetMobile()) { app.dataset.sheet = state; return; }
  const finish = () => { app.classList.remove('snap'); sc.style.height = ''; app.dataset.sheet = state; $('panel').style.display = ''; try { sessionStorage.setItem('gl-sheet', state); } catch (e) { } fit(); };
  if (state === 'peek') { const pn = $('panel'); pn.style.display = ''; }
  sc.style.height = cur + 'px'; app.dataset.sheet = 'drag'; void sc.offsetHeight; app.classList.add('snap'); sc.style.height = h + 'px';
  let done = false; const fin = () => { if (done) return; done = true; sc.removeEventListener('transitionend', fin); finish(); };
  sc.addEventListener('transitionend', fin); setTimeout(fin, 320);
}
function setSheet(s) { if (!SHEETS.includes(s)) return; if (!sheetMobile()) { $('app').dataset.sheet = s; return; } const sc = $('scene'); const mx = sheetState() === 'peek' ? sc.getBoundingClientRect().height : sheetMax(); sheetAnim(sheetTarget(s, mx), s); }
(function () {
  let s = 'half'; try { s = sessionStorage.getItem('gl-sheet') || 'half'; } catch (e) { } if (!SHEETS.includes(s)) s = 'half'; $('app').dataset.sheet = s;
  const g = $('grip'); if (!g) return; const app = $('app'), sc = $('scene');
  let st = null;
  g.addEventListener('pointerdown', e => {
    if (!sheetMobile() || e.button > 0) return; shHalf(); app.classList.remove('snap');
    const wasPeek = sheetState() === 'peek', h0 = sc.getBoundingClientRect().height;
    if (wasPeek) $('panel').style.display = 'block';
    const mx = wasPeek ? h0 : sheetMax(); sc.style.height = h0 + 'px'; app.dataset.sheet = 'drag';
    st = { y: e.clientY, h0, mx, t: performance.now(), y1: e.clientY, t1: performance.now(), v: 0, moved: false, from: wasPeek ? 'peek' : (h0 < (SH_MIN + SH_HALF) / 2 ? 'full' : 'half'), id: e.pointerId };
    try { g.setPointerCapture(e.pointerId); } catch (_) { }
  });
  g.addEventListener('pointermove', e => {
    if (!st || e.pointerId !== st.id) return; const dy = e.clientY - st.y; if (Math.abs(dy) > 4) st.moved = true; if (!st.moved) return;
    const now = performance.now(); if (now - st.t1 > 40) { st.v = (e.clientY - st.y1) / (now - st.t1); st.y1 = e.clientY; st.t1 = now; }
    sc.style.height = clamp(st.h0 + dy, SH_MIN, Math.max(SH_HALF, st.mx - 24)) + 'px';
  });
  const end = e => {
    if (!st || e.pointerId !== st.id) return; const s0 = st; st = null;
    if (!s0.moved) { const cur = s0.from; app.dataset.sheet = cur; sc.style.height = ''; if (cur === 'peek') $('panel').style.display = ''; setSheet(SHEETS[(SHEETS.indexOf(cur) + 1) % 3]); return; }
    const h = sc.getBoundingClientRect().height, mx = s0.mx, pts = [[SH_MIN, 'full'], [SH_HALF, 'half'], [mx, 'peek']];
    const hp = clamp(h + s0.v * 160, SH_MIN, mx); let best = pts[0]; pts.forEach(p => { if (Math.abs(p[0] - hp) < Math.abs(best[0] - hp)) best = p; });
    if (best[1] !== 'peek') $('panel').style.display = ''; sheetAnim(best[0], best[1]);
  };
  g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
})();

