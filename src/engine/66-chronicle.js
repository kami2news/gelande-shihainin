/* ================= Ver2：山の年史と、1 日・1 季の締め ================= */
function v2Pre(s) { v2Ensure(s); racePre(s); if (V2F.hands) try { handsRun(s); } catch (e) { } }
function v2Day(s, r) {
  skyAfter(s, r); regDay(s, r); bondDay(s, r); s.raceToday = raceDay(s, r);
  const y = s.yr || (s.yr = { se: s.season }); if (y.se !== s.season) { s.yr = { se: s.season }; return v2Day2(s, r, s.yr); } v2Day2(s, r, y);
}
function v2Day2(s, r, y) {
  if (r.snowfall > (y.sn || 0)) { y.sn = Math.round(r.snowfall); y.snD = r.label; y.snT = s.nres ? s.nres.t : ''; }
  if (r.temp < (y.tm == null ? 99 : y.tm)) { y.tm = r.temp; y.tmD = r.label; }
  if (r.open && r.V > (y.v || 0)) { y.v = r.V; y.vD = r.label; }
  y.dp = Math.max(y.dp || 0, Math.round(s.depth)); if (s.nres && s.nres.day === r.day) { y.nq = (y.nq || 0) + s.nres.dq; if (s.nres.dq >= 4) y.ng = (y.ng | 0) + 1; }
  if (r.open && y.op == null) y.op = r.label;
}
function v2Season(s) {   // 季の終わりに、年史の 1 ページを書く
  v2Ensure(s); const r = s.result, y = s.yr || {}, bt = []; REGS.forEach(x => { const g = s.reg[x.id]; ((g && g.lg) || []).filter(q => q.se === s.season).forEach(q => bt.push({ id: x.id, n: x.n, t: x.st[q.i].t, x: x.st[q.i].x, d: q.d })); }); BONDS.forEach(b => { const q = s.bond && s.bond[b.id]; ((q && q.lg) || []).filter(x => x.se === s.season).forEach(x => bt.push({ id: b.a, id2: b.b, n: b.t, t: b.st[x.i].t, x: b.st[x.i].x, d: x.d })); }); bt.sort((a, b) => a.d - b.d); const rc = (s.raceLog || []).find(x => x.se === s.season);
  const hb = s.hands.filter(h => h.se === s.season && h.n > 5).sort((a, b) => b.P - a.P)[0], c = s.skyS;
  const title = r.rank === 'S' ? '会心の冬' : (s.yrT || 0) >= 1 ? '雪を待った冬' : y.sn >= 45 ? '大雪の冬' : (s.yrT || 0) <= -1 ? '寒さの厳しい冬' : r.profit < 0 ? 'こらえた冬' : bt.length >= 5 ? '人の集まった冬' : r.rank === 'A' ? '実りの冬' : '続いていく冬';
  s.chron.push({ se: s.season, y: s.startYear, title, rank: r.rank, V: r.visitors, P: r.profit, rep: Math.round(s.rep), sn: y.sn || 0, snD: y.snD || '', snT: y.snT || '', tm: y.tm, tmD: y.tmD, v: y.v, vD: y.vD, dp: y.dp, op: y.op, ng: y.ng | 0, bt: bt.slice(0, 8), hb: hb && hb.P > 0 ? { t: hb.t, sub: hb.sub, P: Math.round(hb.P), V: Math.round(hb.V) } : null, cn: c.n - (s.skyC0 ? s.skyC0.n : 0), ch: c.hit - (s.skyC0 ? s.skyC0.hit : 0), L: s.lifts.length, C: nCourses(s), rc: rc ? { n: RACES.find(x => x.id === rc.id).n, g: rc.g, v: rc.v, nm: rc.nm } : null });
  s.skyC0 = { n: c.n, hit: c.hit }; if (s.chron.length > 60) s.chron.shift();
}
function v2NewSeason(s) { s.pack = null; s.hoar = 0; s.wetTop = 0; s.skyLast = null; s.nres = null; s.regToday = null; s.yr = null; }
