/* ================= Ver2：打った手の手応え =================
   施設・索道・料金・人員・研究の変化を毎日の状態の差から見つけ、その後の営業日ごとに「もし打っていなかったら」と比べて積み上げる。
   比べ方：同じ日を、いまの状態と、その手だけを元に戻した状態で 1 回ずつ計算する（乱数はどちらも真ん中）。見込みどうしの差なので、実際の結果とは天候のぶん少しずれる */
const HCFG = { price: ['1 日券', v => nf(v) + ' 円'], night: ['ナイター券', v => nf(v) + ' 円'], wkd: ['平日割引', v => v ? v + ' %引き' : 'なし'], kids: ['子ども・学生割引', v => v + ' %'], park: ['駐車料金', v => v ? nf(v) + ' 円' : '無料'], food: ['食事の価格', v => v + ' %'], lesson: ['レッスン料', v => v + ' %'], lodgeP: ['宿泊料金', v => v + ' %'], hours: ['営業時間', v => v + ' 時間'], staff: ['人員', v => STAFF[v].n], groom: ['圧雪', v => GROOM[v].n], ad: ['広告', v => v ? nf(v) + ' 万円/日' : 'なし'] };
function snapOf(s) { return { lv: Object.assign({}, s.lv), L: s.lifts.map(l => ({ id: l.id, type: l.type, mk: l.mk, age: l.age | 0, spd: l.spd, cons: l.cons ? 1 : 0 })), cfg: Object.assign({}, s.cfg), st: Object.assign({}, s.staff), tc: Object.keys(s.tech || {}).filter(k => s.tech[k]) }; }
function handAdd(s, o) { const id = (s.handN = (s.handN | 0) + 1); s.hands.unshift(Object.assign({ id, d: s.day, se: s.season, n: 0, V: 0, P: 0 }, o)); if (s.hands.length > 48) s.hands.length = 48; }
function handsScan(s) {
  const a = s.snap, b = snapOf(s); s.snap = b; if (!a || a.se !== s.season) { b.se = s.season; if (!a) return; } b.se = s.season;
  ORDER.forEach(id => { const x = a.lv[id] == null ? FAC[id].start : a.lv[id], y = lvOf(s, id); if (y > x) { let c = 0; for (let i = x; i < y; i++) c += FAC[id].cost[i] || 0; handAdd(s, { k: 'lv', x: id, v: x, w: y, c, t: id === 'course' ? 'コースを増設' : `${FAC[id].name}を増強`, sub: FAC[id].names[y] || '' }); } });
  b.L.forEach(l => { const p = a.L.find(q => q.id === l.id); if (l.cons) return;
    if (!p || p.cons && !p.was) { const T = LIFT_TYPES[l.type]; handAdd(s, { k: 'lift', x: l.id, c: liftCost(l.type, l.mk), t: `${T.name}を新設`, sub: `第 ${l.id} 索道` }); }
    else if (p.type !== l.type || p.mk !== l.mk || l.age < p.age) handAdd(s, { k: 'swap', x: l.id, v: { type: p.type, mk: p.mk, age: p.age }, c: Math.round(liftCost(l.type, l.mk) * 0.7), t: `第 ${l.id} 索道を${p.type !== l.type ? LIFT_TYPES[l.type].name + 'に架け替え' : '更新'}`, sub: '' }); });
  Object.keys(HCFG).forEach(k => { if (k === 'price' && s.cfg.auto) return; if (a.cfg[k] === b.cfg[k] || a.cfg[k] == null) return;
    const q = s.hands.find(h => h.k === 'cfg' && h.x === k && h.se === s.season && !h.end); if (q && s.day - q.d <= 3) { q.w = b.cfg[k]; if (q.v === q.w) s.hands.splice(s.hands.indexOf(q), 1); else q.sub = `${HCFG[k][1](q.v)} → ${HCFG[k][1](q.w)}`; return; } if (q) q.end = s.day;
    handAdd(s, { k: 'cfg', x: k, v: a.cfg[k], w: b.cfg[k], c: 0, t: `${HCFG[k][0]}を変更`, sub: `${HCFG[k][1](a.cfg[k])} → ${HCFG[k][1](b.cfg[k])}` }); });
  ROLES.forEach(r => { const x = a.st[r.id] | 0, y = b.st[r.id] | 0; if (y > x) handAdd(s, { k: 'staff', x: r.id, v: x, c: STAFF_COST[y] || 0, t: `${r.name}を${x ? '増員' : '採用'}`, sub: '' }); });
  b.tc.filter(k => !a.tc.includes(k)).forEach(k => { const T = techOf(k); if (T) handAdd(s, { k: 'tech', x: k, c: 0, t: `研究「${T.name}」`, sub: '' }); });
}
function handUndo(h) { return c => { if (h.k === 'lv') c.lv[h.x] = h.v; else if (h.k === 'lift') c.lifts = c.lifts.filter(l => l.id !== h.x); else if (h.k === 'swap') { const l = c.lifts.find(q => q.id === h.x); if (l) Object.assign(l, h.v); } else if (h.k === 'cfg') c.cfg[h.x] = h.v; else if (h.k === 'staff') c.staff[h.x] = h.v; else if (h.k === 'tech') delete c.tech[h.x]; }; }
function handLive(s, h) { if (h.end || h.n >= 121) return false; if (h.k === 'lv') return lvOf(s, h.x) >= h.w; if (h.k === 'lift' || h.k === 'swap') return s.lifts.some(l => l.id === h.x && !l.cons); if (h.k === 'cfg') return s.cfg[h.x] === h.w; return true; }
function litePeek(s, mut) {   // 履歴など計算に要らない重いものを外して見込みを出す
  if (s.phase !== 'season' || !s.forecast || !s.forecast[0]) return null; const keep = Object.assign({}, s, { hist: s.hist.slice(-3), rhist: [], log: [], voices: [], hands: [], reg: {}, chron: [], skyBook: {}, history: s.history.slice(-1), snap: null }); return peekDay(keep, mut);
}
function handsRun(s) {   // その日の計算の前に呼ぶ
  handsScan(s); const L = s.hands.filter(h => handLive(s, h)).slice(0, 8); if (!L.length) return; const b = litePeek(s); if (!b) return;
  L.forEach(h => { const a = litePeek(s, handUndo(h)); if (!a) return; const dV = b.V - a.V, dP = b.profit - a.profit; h.n++; h.V += dV; h.P += dP; h.lV = Math.round(dV); h.lP = Math.round(dP * 10) / 10; });
}
function handVerdict(s, h) {   // 回収の見通し
  if (!h.n) return { t: 'まだ結果が出ていません', c: '' }; const per = h.P / h.n, yr = per * 112;
  if (!h.c) return per > 0.5 ? { t: `1 日あたり +${(Math.round(per * 10) / 10)} 万円`, c: 'up' } : per < -0.5 ? { t: `1 日あたり −${Math.abs(Math.round(per * 10) / 10)} 万円。戻すことも考えて`, c: 'dn' } : { t: '損益はほとんど変わっていません', c: '' };
  if (h.P >= h.c) return { t: '元が取れました', c: 'up' }; if (yr <= 0) return { t: h.k === 'lift' ? 'まだ輸送力が余っていて、利益に効いていません' : '利益にはまだ効いていません（維持費が先行）', c: 'dn' };
  const y = (h.c - Math.max(0, h.P)) / yr; return { t: y > 25 ? '回収は 25 期より先' : y < 1 ? 'あと 1 期以内で回収' : `あと約 ${Math.round(y * 10) / 10} 期で回収`, c: y <= 6 ? 'up' : y <= 14 ? '' : 'dn' };
}
/* 打つ前の見立て：平日と休日、晴れと雪の代表の 4 日で「もし足したら」を計算し、1 シーズンに直す（次の日の天気だけに左右されないように） */
function probeYear(s, mut) {
  if (!s.lifts.length) return null; const mk = (day, w, t) => { const c = Object.assign({}, s, { phase: 'season', day, forecast: [{ w, t }], depth: Math.max(90, s.depth), ndepth: 90, mods: [], buzz: 0, hist: [], rhist: [], log: [], voices: [], hands: [], reg: {}, chron: [], skyBook: {}, history: s.history.slice(-1), snap: null }); const k = JSON.parse(JSON.stringify(c)); if (k.lifts) k.lifts.forEach(l => { if (l.down > 0 || l.cons) { l.down = 0; l.cons = false; } }); return k; };
  let sat = 52, wk = 52; for (let d = 46; d < 60; d++) { const g = dateOf(s, d).getDay(); if (g === 6) sat = d; if (g === 3) wk = d; }
  const W = [[sat, 'fine', -4, 22], [sat, 'snow', -4, 10], [wk, 'fine', -4, 45], [wk, 'snow', -4, 30]]; const o = { V: 0, P: 0, sat: 0, n: 0, ratio: 0 };
  for (const [d, w, t, n] of W) { const r = peekDay(mk(d, w, t), mut); if (!r) return null; o.V += r.V * n; o.P += r.profit * n; o.sat += r.sat * n; o.n += n; o.ratio = Math.max(o.ratio, r.ratio); } o.sat /= o.n; return o;
}
