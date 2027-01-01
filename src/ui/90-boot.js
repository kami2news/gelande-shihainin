/* ================= 起動 ================= */
S = newState('nagano', 'ましろ高原スキー場');
S.log = [];
window.__dbgUI = { showOver, showAch, showSeasonEnd, showTrialEnd, bundleText, parseSave, state: () => S, edition: () => EDITION,
  decideItems, showNippo, closeModal, renderAll, startSeason, advanceDay, resolveEvent, setTab: t => { tab = t; syncTabs(); renderTab(); }, stop: () => setPlaying(false) };  // v95 画面確認用
V2F.hands = true;
buildOps(); buildParams(); buildFac(); fit(); renderAll(); bxApply(); nxInit(); showStart();
if (window.ResizeObserver) new ResizeObserver(fit).observe(cv); else window.addEventListener('resize', fit);
let lastT = performance.now(), clock = 0;
function frame(now) {
  const dt = Math.max(0, Math.min(0.1, (now - lastT) / 1000)); lastT = now; clock += dt;   // 開いた直後の 1 コマは、時刻の基準の違いで経過がマイナスになることがある
  if (playing && !modalOpen()) {
    acc += dt * 1000; if (RIDE.on) acc = Math.min(acc, STEP[speed] * 0.96);   // 滑っているあいだは日を送らない
    while (acc >= STEP[speed] && playing && !modalOpen()) { acc -= STEP[speed]; advance(); }
  }
  if (WG) watchEnd();
  if (playing && S && S.phase === 'green' && !modalOpen() && speed > 5 && tyKey()) { const h = slowHour(), kd = 'g' + S.season + ':' + S.day; if (h != null && h >= 15 && SKV.asked !== kd) { SKV.asked = kd; SKV.t = null; setPlaying(false); tab = 'sky'; subSel.sky = 'a'; syncTabs(); renderTab(); if (bxOn()) bxWin(true); if (ciOn()) { ciOpen('menu'); ciHead(); } toast('台風が近づいています。振替を案内するか決めたら再生してください'); } }
  if (playing && S && S.phase === 'season' && !modalOpen() && !RIDE.on) { const h = slowHour(), kd = S.season + ':' + S.day; if (h != null && h >= 17.2 && h < 21 && speed > 5 && SKV.asked !== kd && skyKeyNight()) { SKV.asked = kd; SKV.t = null; setPlaying(false); tab = 'sky'; subSel.sky = 'a'; syncTabs(); renderTab(); if (bxOn()) bxWin(true); if (ciOn()) { ciOpen('menu'); ciHead(); } toast('山場の夜です。段取りを決めたら再生してください'); } }
  { const st = !$('start').hidden; if ($('app').classList.contains('stv') !== st) $('app').classList.toggle('stv', st); }   // 開始画面のうしろに 2D の情景を映す間は、3D のときも 2D の土台を縮めない
  if (!$('start').hidden) { const g0 = g3on; g3on = false; drawScene(dt, clock); g3on = g0; heroPaint(); } else drawScene(dt, clock);
  if (S && tab === 'sky' && now - (SKV.pt || 0) > 120) { SKV.pt = now; if (SKV.t == null) skyPaint(); }
  if (S && ciOn() && now - (V65.ct || 0) > 500) { V65.ct = now; ciHud(); if (ITEM && $('app').classList.contains('item')) ciVis(); }
  if (S && tab === 'ops' && now - V65.wt > 2000) { V65.wt = now; renderBoard(); renderDecide(); if (ITEM && DASH_MQ.matches) renderItemBox(); }
  if (S && now - (V65.ht || 0) > 300) { V65.ht = now; liveHUD(); }
  if (S && (bxOn() || ciOn()) && now - (V65.bt || 0) > 1000) { V65.bt = now; bxNews(); if (ITEM) renderItemBox(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ===== PC版 3D描画への橋渡し（ゲームの状態を読み取るだけ） ===== */
window.G3 = { toast: x => toast(x),
  rideHud: rideHudUp, sfxOn: () => SND.st.sfx,
  regs: () => regAssign(S && S.last && S.last.open !== false, SCN.hv).map(([z, q]) => ({ z, id: q.id, name: regShort(q.id), full: regOf(q.id).n, beat: q.beat ? 1 : 0, tx: q.tx || '' })), openRegs() { tab = 'log'; subSel.log = 'f'; syncTabs(); renderTab(); if (bxOn()) bxWin(true); },
  get S() { return S; }, get item() { return ITEM; }, get skiers() { return skiers; }, get PAD() { return PAD; }, get terr() { return terrSeen; }, SCN, sunTimes, LPH, RIDN, FXPOS, W, H, GROUND, BASEY, MAXCAR,
  LOCGEO, pathOf, visC, gradeOf, cdevOf, liftStatOf, LSTC, ridgeY, liftSlot, liftN, chairT, posOn, lvOf, livery, lmk, LIFT_TYPES, FAC, SEATN, CHH, tapAt, showItem, dashOn, fit, modalOpen, decoKind: () => decoKind(S, -1), crsNm: i => crsNm(S, i), dateNow: () => S && S.phase === 'season' ? dateOf(S, S.day) : null,
  set3D(on) { g3on = !!on; $('app').classList.toggle('g3d', !!on); fit(); }
};
window.dispatchEvent(new Event('g3-ready'));

})();
</script>
