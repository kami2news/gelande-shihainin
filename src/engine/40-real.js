/* ================= 実在事例ベースの追加（前売り・老朽化・金利・再生） ================= */
function open0(s) { return s.depth >= 20; }
function hasGreen(s) { return !!(s.green && Object.keys(s.green).some(k => s.green[k])); }
function passK(s) { return 4 + s.rep / 20; }
function passEstimate(s, noise) {
  const c = s.cfg; if (!c.pass) return 0;
  const L = LOCS[s.loc], k = passK(s), Pf = c.price * k * 0.55;
  const f = Math.pow(clamp(Pf / c.pass, 0, 2.2), 1.6);
  return Math.round(1500 * L.demand * (0.4 + s.rep / 100) * f * (techOn(s, 'passplus') ? 1.4 : 1) * expF(s, 'dem') * (noise || 1));
}
function sellPass(s) {
  if (!s.cfg.pass) { s.pass = null; return; }
  const n = passEstimate(s, 0.9 + R() * 0.2), rev = n * s.cfg.pass / 10000;
  s.pass = { price: s.cfg.pass, sold: n, k: passK(s), rev };
  addMoney(s, rev); addRep(s, Math.min(2, n / 1500));
  log(s, `シーズン券（${nf(s.cfg.pass)} 円）を${nf(n)} 枚販売、前売り収入${nf(Math.round(rev))} 万円。`, 'good');
}
function opProfitLast(s) { const h = s.history[s.history.length - 1]; return h && h.op != null ? h.op : null; }
function loanRate(s) {
  const op = opProfitLast(s); if (op == null || s.debt <= 0) return 0.08 + dfOf(s).rate;
  const r = s.debt / Math.max(300, op);
  return 0.08 + dfOf(s).rate + (r > 6 ? 0.03 : r > 4 ? 0.02 : r > 2.5 ? 0.01 : 0);
}
function loanLimit(s) { const op = opProfitLast(s); return op == null ? loanMax(s) : Math.min(loanMax(s), Math.max(5000, Math.round(op * 6))); }
const renewGross = l => Math.round(liftCost(l.type, l.mk) * 0.6);
const renewSub = (s, l) => ((l.age | 0) >= dfOf(s).subAge && s.subYr !== s.season) ? Math.round(renewGross(l) * dfOf(s).sub) : 0;
function renewCost(s, l) { return renewGross(l) - renewSub(s, l); }
/* 架け替え：同じ線形で別の型式に建て替える。新設より安く（土木・支柱の一部流用で 8 割）、老朽索道なら補助金の対象。実際の更新の多くはこの形。 */
// v76 架け替えはメーカーも選ぶ（同じ型式でメーカーだけ替えるのも架け替え）。費用はそのメーカーの新設の 8 割
function swapCost(s, l, type, mk) { return Math.round(liftCost(type, mk | 0) * 0.8); }
function swapSub(s, l, type, mk) { return ((l.age | 0) >= dfOf(s).subAge && s.subYr !== s.season) ? Math.round(swapCost(s, l, type, mk) * dfOf(s).sub) : 0; }
function swapLift(s, id, type, mk) {
  mk = mk | 0; const l = s.lifts.find(x => x.id === id); if (!l || !LIFT_TYPES[type] || !LIFT_MAKERS[type][mk] || (type === l.type && mk === (l.mk | 0))) return { ok: false, msg: '' };
  if (LIFT_REQ[type] && !techOn(s, LIFT_REQ[type])) return { ok: false, msg: `研究「${techOf(LIFT_REQ[type]).name}」が必要です` };
  const off = s.phase === 'green' || s.phase === 'gend', sub = swapSub(s, l, type, mk), c = swapCost(s, l, type, mk) - sub, res = Math.min(s.reserve || 0, c), need = c - res;
  if (s.money < need) return { ok: false, msg: '資金が足りません' };
  s.reserve = (s.reserve || 0) - res; s.money -= need; s.stats.capex += c; if (sub) s.subYr = s.season; s.swapped = true;
  const from = liftName(s, l), UM = LIFT_MAKERS[type][mk]; l.type = type; l.mk = mk; l.mv = 1; l.age = UM.used || 0; l.o20 = l.o30 = false; l.spd = 1; if (!off) { l.down = Math.max(l.down, LDAYS[type] || 6); l.cons = true; ensureMgmt(s); addWork(s, { k: 'lift', id: l.id, days: l.down, total: l.down, cost: c, label: liftName(s, l) }); }
  log(s, `${from}を${UM.mk}の${LIFT_TYPES[type].name}に架け替え（${nf(c)} 万円${sub ? '、補助金' + nf(sub) + ' 万円を除く自己負担' : ''}）。`, 'build');
  return { ok: true, msg: `${UM.mk}の${LIFT_TYPES[type].name}に架け替えました（${nf(c)} 万円）` };
}
function renewLift(s, id) {
  const off = s.phase === 'green' || s.phase === 'gend';
  const l = s.lifts.find(x => x.id === id); if (!l) return { ok: false, msg: '' };
  const sub = renewSub(s, l), c = renewCost(s, l), res = Math.min(s.reserve || 0, c), need = c - res;
  if (s.money < need) return { ok: false, msg: '資金が足りません' };
  s.reserve = (s.reserve || 0) - res; s.money -= need; s.stats.capex += c; l.age = 0; l.o20 = l.o30 = false; if (sub) s.subYr = s.season; if (!off) l.down = Math.max(l.down, 2);
  log(s, `${liftName(s, l)}を更新工事（${nf(c)} 万円${sub ? '（補助金' + nf(sub) + ' 万円を除く自己負担）' : ''}${res ? '、うち積立金' + nf(res) + ' 万円' : ''}）。`, 'build');
  return { ok: true, msg: `${liftName(s, l)}を更新しました（${nf(c)} 万円）` };
}


