(CFG)=>{const OUT=[];const E=window.__E;
let seed=1;function mul(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
window.__RNG=mul;
if(CFG.over){for(const k in CFG.over)Object.assign(E.DIFF[k],CFG.over[k]);}

const PRI = ['snowgun', 'groomer', 'rental', 'restaurant', 'parking', 'course', 'lodge', 'lights', 'school', 'shop', 'onsen'];
function pickEv(s) { const ev = E.EVENTS.find(e => e.id === s.pendingEvent); if (!ev) { s.pendingEvent = null; return; } let i = ev.choices.findIndex(c => !c.ok || c.ok(s)); if (i < 0) i = ev.choices.length - 1; try { E.resolveEvent(s, i); } catch (e) { s.pendingEvent = null; } }
function prep(s, pol) {
  if (pol === 'lift') { if (!['hard', 'real'].includes(s.diff)) s.cfg.auto = 1; if (s.season === 1) s.cfg.price = CFG.price || 6500;
    for (const ty of ['quad', 'pair']) { const c = E.liftCost(ty, 0); if (s.money - c > 2500) { let r; try { r = E.buildLift(s, ty, 0); } catch (e) { r = null; } if (r && r.ok) break; } }
    for (const id of ['course', 'snowgun', 'groomer']) { const F = E.FAC[id], l = E.lvOf(s, id); if (l >= E.fmax(s, id)) continue; const c = F.cost[l]; if (c != null && s.money - c > 3000) try { E.build(s, id); } catch (e) { } }
    return; }
  if (pol === 'smart') { if (!['hard', 'real'].includes(s.diff)) s.cfg.auto = 1;
    const L = ['snowgun', 'groomer', 'course', 'rental', 'restaurant', 'parking', 'lights', 'lodge', 'school', 'shop', 'onsen']; let n = 0;
    for (const id of L) { if (n >= 2) break; const F = E.FAC[id], l = E.lvOf(s, id); if (l >= E.fmax(s, id)) continue; const c = F.cost[l]; if (c == null || s.money - c < 4000) continue; let r; try { r = E.build(s, id); } catch (e) { r = null; } if (r && r.ok) n++; }
    for (const ty of ['quad', 'pair']) { const c = E.liftCost(ty, 0); if (s.money - c > 4000) { let r; try { r = E.buildLift(s, ty, 0); } catch (e) { r = null; } if (r && r.ok) break; } }
    s.lifts.forEach(l => { if ((l.age | 0) >= 28 && s.money > E.renewCost(s, l) + 4000) try { E.renewLift(s, l.id); } catch (e) { } });
    if (s.debt > 0 && s.money > 8000) E.repay(s, Math.min(s.debt, s.money - 8000)); return; }
  if (pol === 'idle') return;
  const df = E.DIFF[s.diff]; try { if (!['hard', 'real'].includes(s.diff)) s.cfg.auto = 1; } catch (e) { }
  const buf = 2500;
  for (let g = 0; g < 8; g++) { let did = false; for (const id of PRI) { const F = E.FAC[id], l = E.lvOf(s, id); if (l >= E.fmax(s, id)) continue; const c = F.cost[l]; if (c == null || s.money - c < buf) continue; let r; try { r = E.build(s, id); } catch (e) { r = { ok: false }; } if (r && r.ok) { did = true; break; } } if (!did) break; }
  s.lifts.forEach(l => { if ((l.age | 0) >= 26 && s.money > E.renewCost(s, l) + buf) try { E.renewLift(s, l.id); } catch (e) { } });
  if (s.money > 2 * buf && s.debt > 0) E.repay(s, Math.min(s.debt, s.money - 2 * buf));
}
function rescue(s, pol) { if (pol === 'idle') return; if ((pol === 'smart' || pol === 'lift') && s.money > E.DIFF[s.diff].bk + 800) return; const df = E.DIFF[s.diff]; if (s.money < df.bk + 1500) { const r = E.loan(s, 2000); } }
function run(diff, loc, pol, sd, seasons = 6) {
  seed = sd * 7919 + loc.length * 31 + diff.length; const s = E.newState(loc, 'T', 'normal', diff); const out = [];
  for (let n = 0; n < seasons; n++) {
    prep(s, pol); E.startSeason(s);
    let r = 'ok', guard = 0;
    while (r !== 'end' && r !== 'over' && guard++ < 400) { r = E.advanceDay(s); if (r === 'event') pickEv(s); rescue(s, pol); }
    const h = s.history[s.history.length - 1];
    out.push({ g: s.result && s.result.goals ? s.result.goals.map(x => x.ok ? 1 : 0) : [0,0,0], rank: h ? h.rank : '-', profit: h ? h.profit : 0, money: s.money, rep: Math.round(s.rep), vis: s.stats.visitors });
    if (r === 'over' || s.phase === 'over') { out.over = n + 1; break; }
    E.nextSeason(s);
  }
  return out;
}
const diffs = (CFG.diffs), locs = Object.keys(E.LOCS), pols = (CFG.pols), seeds = CFG.seeds;
for (const pol of pols) for (const diff of diffs) {
  let negN = 0, gok = [0, 0, 0], gn = 0, over = 0, runs = 0, rk = { S: 0, A: 0, B: 0, C: 0, D: 0 }, prof = [0, 0, 0, 0, 0, 0], pn = [0, 0, 0, 0, 0, 0], money6 = [], first = [];
  for (const loc of locs) for (let sd = 1; sd <= seeds; sd++) { const o = run(diff, loc, pol, sd); runs++; if (o.over) { over++; if (CFG.trace) OUT.push('  破産 '+diff+' '+loc+' seed'+sd+' 期'+o.over+' 資金推移 '+o.map(x=>Math.round(x.money)+'('+x.profit+')').join(' ')); } o.forEach((x, i) => { if (x.profit < 0) negN = (negN||0) + 1; x.g.forEach((v, j) => gok[j] += v); gn++; rk[x.rank] = (rk[x.rank] || 0) + 1; prof[i] += x.profit; pn[i]++; }); if (!o.over) money6.push(o[o.length - 1].money); first.push(o[0].rank); }
  const tot = Object.values(rk).reduce((a, b) => a + b, 0), pct = k => Math.round(rk[k] / tot * 100);
  money6.sort((a, b) => a - b);
  OUT.push(`${pol.padEnd(4)} ${diff.padEnd(6)} 破産 ${String(Math.round(over / runs * 100)).padStart(3)}%  ランク S${pct('S')} A${pct('A')} B${pct('B')} C${pct('C')} D${pct('D')}  1期目 ${['S','A','B','C','D'].map(k=>k+first.filter(x=>x===k).length).join(' ')}  利益(万) ${prof.map((p, i) => pn[i] ? Math.round(p / pn[i]) : '-').join('/')}  6期後資金 中央 ${money6.length ? Math.round(money6[money6.length >> 1]) : '-'}  赤字期 ${Math.round(negN/gn*100)}%  達成率 利益${Math.round(gok[0]/gn*100)}% 評判${Math.round(gok[1]/gn*100)}% 来場${Math.round(gok[2]/gn*100)}%`);
}

return OUT.join('\n');}