/* ================= グループ経営（何か所ものスキー場）と 2周目 =================
   グループの記録はセーブとは別に保存する。経営中でないスキー場は時間が止まっている。
   星の合計で次の立地を開ける（2 か所目は星 2つ、3 か所目は星 4つ…）。本部資金で行き来できる。
   どこかで「10 シーズン＋星 3つ」を達成すると名誉認定。2周目は引き継ぎボーナス付きで、目標が 15%高く市況の変化も多い。 */
const GKEY = 'gelande-group';
function loadG() { try { const g = JSON.parse(localStorage.getItem(GKEY)); if (g && g.v === 1) { if (!g.res) g.res = {}; if (!g.honors) g.honors = []; return g; } } catch (e) { } return { v: 1, gen: 1, fund: 0, honors: [], res: {} }; }
function saveG(g) { try { localStorage.setItem(GKEY, JSON.stringify(g)); } catch (e) { } }
function gSync() {
  if (!S || S.scn) return; const g = loadG(), r = g.res[S.loc] || (g.res[S.loc] = {});
  Object.assign(r, { name: S.name, stars: starsOf(S), seasons: S.history.length, money: Math.round(S.money), rank: rankInfo(S).i, diff: S.diff, phase: S.phase }); delete r.save; g.cur = S.loc;
  if (S.history.length >= 10 && starsOf(S) >= 3 && !g.honors.some(h => h.loc === S.loc && h.gen === g.gen)) { g.honors.push({ loc: S.loc, name: S.name, gen: g.gen, at: Date.now() }); S.honorNew = true; }
  saveG(g);
}
function gStars(g) { return Object.values(g.res).reduce((a, r) => a + (r.stars || 0), 0); }
function gNeed(g) { return Object.keys(g.res).length * 2; }
function gSeed(loc) { return Math.round(LOCS[loc].money * dfOf(S).money * 0.5); }
// 本部のノウハウ：いまのスキー場で研究済みの基本研究から、価値の高い 2つを新しいスキー場へ持っていく
function gCarry() { return TECHS.filter(t => !t.ex && !t.rank && techOn(S, t.id) && t.id !== 'cable2').sort((a, b) => b.rp - a.rp).slice(0, 2); }
function gOpen(loc) {
  if (isTrial()) return { ok: false, msg: 'グループ経営は製品版で遊べます' };
  const g = loadG(); if (g.res[loc]) return { ok: false, msg: 'すでにグループのスキー場です' };
  if (gStars(g) < gNeed(g)) return { ok: false, msg: `星があと${gNeed(g) - gStars(g)}つ必要です` };
  const c = gSeed(loc), fromFund = Math.min(g.fund, c); if (S.money + fromFund < c) return { ok: false, msg: '出資金が足りません' };
  g.fund -= fromFund; S.money -= c - fromFund; log(S, `グループの新しいスキー場（${LOCS[loc].name}）に${nf(c)} 万円を出資した。`, 'build');
  const carry = gCarry(), diff = S.diff;
  (g.res[S.loc] || (g.res[S.loc] = { name: S.name })).save = JSON.stringify(S); saveG(g);
  const n = newState(loc, `${LOCS[loc].area}${['スノーパーク', '高原スキー場', 'マウンテンリゾート'][Object.keys(g.res).length % 3]}`, 'normal', diff); ensureMgmt(n); n.gen = g.gen || 1;
  carry.forEach(t => { n.tech[t.id] = true; }); if (carry.length) log(n, `本部のノウハウを引き継いだ：${carry.map(t => t.name).join('・')}。`, 'good');
  S = n; skiers = []; playing = false; save(); return { ok: true, msg: `${LOCS[loc].name}を開業準備中です` };
}
function gSwitch(loc) {
  const g = loadG(), t = g.res[loc]; if (!t || !t.save) return { ok: false, msg: '切り替えられません' };
  (g.res[S.loc] || (g.res[S.loc] = { name: S.name })).save = JSON.stringify(S); const o = ensureMgmt(JSON.parse(t.save)); delete t.save; saveG(g);
  S = o; ORDER.forEach(id => { if (S.lv[id] == null) S.lv[id] = FAC[id].start; }); skiers = []; playing = false; save(); return { ok: true, msg: `${S.name}に切り替えました` };
}
function gMove(dir, amt) {
  const g = loadG(); amt = Math.round(amt);
  if (dir > 0) { if (S.money < amt || amt <= 0) return { ok: false, msg: '資金が足りません' }; S.money -= amt; g.fund += amt; }
  else { amt = Math.min(amt, g.fund); if (amt <= 0) return { ok: false, msg: '本部資金がありません' }; g.fund -= amt; S.money += amt; }
  saveG(g); log(S, dir > 0 ? `本部へ${nf(amt)} 万円を送った。` : `本部から${nf(amt)} 万円を受け取った。`, 'info'); return { ok: true, msg: dir > 0 ? '本部へ送りました' : '本部から受け取りました' };
}
function gNext() {
  const g = loadG(); if (!g.honors.some(h => h.gen === g.gen)) return { ok: false, msg: '名誉認定がまだありません' };
  g.bonus = { money: Math.round(Math.min(Math.max(0, g.fund + Object.values(g.res).reduce((a, r) => a + Math.max(0, r.money || 0), 0)), 200000) * 0.1), gen: g.gen + 1 };
  g.gen++; g.fund = 0; g.res = {}; g.cur = null; saveG(g);
  try { localStorage.removeItem(KEY); if (window.gelandeDesktop) window.gelandeDesktop.persist(''); } catch (e) { } S = null; return { ok: true, msg: `${g.gen}周目を始めます` };
}
// 2周目以降の新しいゲームに引き継ぎボーナスを付ける
function gApplyGen(s) {
  const g = loadG(); s.gen = g.gen || 1; if (s.gen <= 1) return;
  const b = g.bonus || {}; s.money += (b.money || 0) + 1000 * (s.gen - 1); s.rp += 5; ['ai', 'web', 'maint'].forEach(id => { s.tech[id] = true; });
  log(s, `${s.gen}周目の引き継ぎ：資金 +${nf((b.money || 0) + 1000 * (s.gen - 1))} 万円、研究 3つ（気象予測・ネット予約・予防保全）、開発ポイント +5。目標は${Math.round(15 * (s.gen - 1))}%高め。`, 'good');
}
function groupHTML() {
  if (S.scn) return '<div class="card"><p class="hint" style="margin:0">シナリオでは、グループ経営は使えません。</p></div>';
  const g = loadG(), st = gStars(g), need = gNeed(g), own = Object.keys(g.res), hon = g.honors.filter(h => h.gen === g.gen);
  let h = `<div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b style="font-size:16px">グループ経営${g.gen > 1 ? `（${g.gen}周目）` : ''}</b><span class="muted small">星の合計 ${st} ・ 本部資金 ${fmtM(g.fund)}</span></div>
    <p class="hint">星の合計で新しい立地を開けます（次は星${need}つ）。経営していないスキー場は時間が止まっています。本部資金で、スキー場どうしでお金を動かせます。</p>
    <div class="mg-b"><button class="btn small" type="button" data-mg="gsend:1000" ${S.money < 1000 ? 'disabled' : ''}>本部へ 1,000 万円送る</button><button class="btn small" type="button" data-mg="gsend:10000" ${S.money < 10000 ? 'disabled' : ''}>1 億円送る</button><button class="btn small" type="button" data-mg="gtake:1000" ${g.fund < 1 ? 'disabled' : ''}>本部から 1,000 万円受け取る</button><button class="btn small" type="button" data-mg="gtake:999999999" ${g.fund < 1 ? 'disabled' : ''}>全額受け取る</button></div></div>`;
  h += `<h3 class="h">グループのスキー場</h3><div class="stack">` + own.map(k => { const r = g.res[k], cur = k === S.loc;
    return `<div class="card mg"><div class="mg-h"><b>${esc(r.name || '')}</b><span class="muted small">${esc(LOCS[k].name)}</span></div><div class="spec">${'★'.repeat(r.stars || 0)}${'☆'.repeat(3 - (r.stars || 0))}${VS}${r.seasons || 0} シーズン${VS}資金 ${fmtM(r.money || 0)}${VS}${RANK_NAMES[r.rank || 0]}</div>
      ${cur ? '<div class="spec muted">いま経営中</div>' : `<button class="btn small primary" type="button" data-mg="gswitch:${k}">このスキー場へ切り替える</button>`}</div>`; }).join('') + `</div>`;
  const cand = Object.keys(LOCS).filter(k => !g.res[k]);
  h += `<h3 class="h">新しい立地を開く <span class="muted small">星 ${st} / ${need}</span></h3><p class="hint">出資金は立地の開業資金の半分。本部資金があれば先に充てます。今のスキー場で研究済みの基本研究から 2つ（${gCarry().map(t => esc(t.name)).join('・') || 'なし'}）を引き継げます。</p><div class="stack">` + cand.map(k => { const c = gSeed(k), ok = st >= need && S.money + g.fund >= c;
    return `<div class="card mg"><div class="mg-h"><b>${esc(LOCS[k].name)}</b><span class="num muted">出資金 ${nf(c)} 万円</span></div><div class="spec muted">${esc(LOCS[k].tag || '')}</div><button class="btn small primary" type="button" data-mg="gopen:${k}" ${ok ? '' : 'disabled'}>${st < need ? `星があと${need - st}つ` : !ok ? '資金不足' : 'ここに開業する'}</button></div>`; }).join('') + `</div>`;
  h += `<h3 class="h">名誉認定と 2周目</h3><div class="card"><p class="hint" style="margin-top:0">どこかのスキー場で「10 シーズン経営＋その立地の星 3つ」を達成すると名誉認定。認定があれば 2周目を始められます（いまのスキー場はすべて手放し、資金の 1 割・研究 3つ・開発ポイント 5を持って最初から。目標は 15%高く、市況の変化も多めになります）。</p>
    ${g.honors.length ? `<p class="hint">認定：${g.honors.map(x => `${esc(x.name)}（${x.gen}周目）`).join('、')}</p>` : ''}
    <button class="btn small ${hon.length ? 'primary' : ''}" type="button" data-mg="gnext:1" ${hon.length ? '' : 'disabled'}>${hon.length ? `${g.gen + 1}周目を始める` : 'まだ認定がありません'}</button></div>`;
  return h;
}
/* 中身の欠けたセーブを、遊べる形に補う。欠けていない所には触らない */
function healSave(o) {
  const num = v => typeof v === 'number' && Number.isFinite(v); if (LOCS[o.loc] && ['fresh', 'debt', 'anom', 'evCool'].every(k => num(o[k])) && num(o.startYear) && num(o.money) && num(o.season) && num(o.day) && num(o.rep) && num(o.depth) && Array.isArray(o.lifts) && o.lifts.length && o.cfg && o.rental && o.stats && Array.isArray(o.forecast) && o.forecast.length && Array.isArray(o.log) && Array.isArray(o.hist) && Array.isArray(o.mods) && Array.isArray(o.history) && o.cool && num(o.nextLift) && num(o.terr)) return o;
  const f = newState(LOCS[o.loc] ? o.loc : 'nagano', String(o.name || 'スキー場'), o.mode, o.diff), bad = (v, d) => v == null || (typeof d === 'number' && !num(v)) || (d && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d)));
  if (!LOCS[o.loc]) o.loc = f.loc; if (!/^(pre|season|end|green|gend|over)$/.test(o.phase)) o.phase = 'pre';
  Object.keys(f).forEach(k => { const d = f[k]; if (d == null) return; if (bad(o[k], d)) o[k] = d; else if (typeof d === 'object' && !Array.isArray(d)) Object.keys(d).forEach(q => { if (d[q] != null && bad(o[k][q], d[q])) o[k][q] = d[q]; }); });
  o.lifts = o.lifts.filter(l => l && LIFT_TYPES[l.type]); if (!o.lifts.length) o.lifts = f.lifts; o.nextLift = Math.max(o.nextLift, 1 + Math.max(...o.lifts.map(l => l.id | 0))); if (!o.forecast.length || o.forecast.some(q => !q || !q.w)) o.forecast = f.forecast; if (o.phase === 'season' && !o.last && o.day > 0) o.last = null; return o;
}
function loadSave() {
  try {
    const raw = localStorage.getItem(KEY); if (!raw) return null;
    const o = JSON.parse(raw);
    return o && o.v === 2 && o.lv && o.phase && o.forecast ? ensureMgmt(healSave(o)) : null;
  } catch (e) { return null; }
}

