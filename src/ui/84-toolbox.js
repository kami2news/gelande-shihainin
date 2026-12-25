/* ===== v72 道具箱（KG1 G24）：PC は情景を全面に、道具の窓と選んだものの窓を情景の上に浮かせる ===== */
const BX_MQ = window.matchMedia('(min-width: 1100px)');
function bxOn() { return BX_MQ.matches && !ciOn(); }
let winClosed = false; try { winClosed = localStorage.getItem('gelande-win') === '0'; } catch (e) { }
const IB_HOME = $('itemBox').parentNode;
const WINW = { sky: 820, fac: 820, lift: 820, crs: 560, rent: 560, mgmt: 560, log: 640, biz: 440 };   // Ver2 道具ごとの窓の幅
function bxHead() { const gt = TGROUP[tab] || tab, b = document.querySelector(`.tabs button[data-tab="${gt}"]`); if (!b) return; $('app').style.setProperty('--ww', (WINW[gt] || 400) + 'px'); const ic = b.querySelector('.ic'); setHTML($('wIc'), ic ? ic.innerHTML : ''); $('wT').textContent = (b.querySelector('.tl') || b).textContent.trim(); }
function bxWin(open) { if (open != null) { winClosed = !open; try { localStorage.setItem('gelande-win', open ? '1' : '0'); } catch (e) { } } $('app').classList.toggle('wclosed', bxOn() && winClosed); bxHead(); }
function bxApply() {
  const on = bxOn(), ib = $('itemBox'), sw = document.querySelector('.scene-wrap'); $('app').classList.toggle('bx', on);
  if (on && ib.parentNode !== sw) sw.appendChild(ib); else if (!on && ib.parentNode !== IB_HOME) IB_HOME.insertBefore(ib, IB_HOME.firstChild);
  ib.style.left = ib.style.top = ''; bxWin(); bxNews(); bxPlace(); fit();
}
// 選んだものの窓を、その物の横（右に入らなければ左）へ。3D の眺めのときは右上に寄せる
function bxPlace() {
  const ib = $('itemBox'); if (!bxOn() || !ITEM || ib.hidden) return; const sw = ib.parentNode, W0 = sw.clientWidth, H0 = sw.clientHeight, bw = ib.offsetWidth, bh = ib.offsetHeight;
  let x = W0 - bw - 14, y = 14; const tf = cv._tf, xy = !$('app').classList.contains('g3d') && tf ? ciItemXY(ITEM) : null;
  if (xy) { const k = cv.clientWidth / cv.width, px = (xy[0] * tf.sc + tf.ox) * k, py = (xy[1] * tf.sc + tf.oy) * k; x = px + 40 + bw < W0 - 8 ? px + 40 : px - 40 - bw; y = py - 70; }
  x = Math.max(8, Math.min(W0 - bw - 8, x)); y = Math.max(8, Math.min(H0 - bh - 8, y)); ib.style.left = Math.round(x) + 'px'; ib.style.top = Math.round(y) + 'px';
}
// いま決めることを情景の右下に札で。押せるものはその場で
function bxNews() {
  const el = $('bxNews'); if (!el) return; const ok = bxOn() && S && (S.phase === 'season' || S.phase === 'green' || S.phase === 'pre'), it = ok ? decideItems() : [];
  if (!it.length) { el.hidden = true; el.innerHTML = ''; return; } el.hidden = false;
  setHTML(el, it.slice(0, 3).map(x => `<article class="bxs ${x.tc || ''}"><button type="button" class="bxs-t" data-bxo="1"><small>${esc(x.tag)}</small><b>${esc(x.title)}</b></button>${x.b ? `<button class="btn small${x.pri ? ' primary' : ''}" type="button" data-dec="${x.a}" ${x.dis ? 'disabled' : ''}>${esc(x.b)}</button>` : ''}</article>`).join('')
    + (it.length > 3 ? `<button type="button" class="bxs-more" data-bxo="1">ほか ${it.length - 3} 件を見る</button>` : ''));
}
$('bxNews').addEventListener('click', e => { if (!S) return; if (e.target.closest('[data-bxo]')) { tab = 'ops'; syncTabs(); renderTab(); bxWin(true); return; } decClick(e); });
$('wX').addEventListener('click', () => bxWin(false));
$('itemBox').addEventListener('pointerdown', e => { if (bxOn()) e.stopPropagation(); });
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || !bxOn() || !S || modalOpen() || !$('start').hidden) return; if (ITEM) { ITEM = null; renderItemBox(); } else if (!winClosed) bxWin(false); });
BX_MQ.addEventListener ? BX_MQ.addEventListener('change', bxApply) : BX_MQ.addListener(bxApply);
CI_MQ.addEventListener ? CI_MQ.addEventListener('change', bxApply) : CI_MQ.addListener(bxApply);
setInterval(bxPlace, 300);
// スマホ：知らせの数は「現場」の道具に
{ const ob = document.querySelector('.tabs button[data-tab="ops"]'); if (ob) ob.appendChild($('ciBdg')); }
$('goBtn').addEventListener('click', newGame);
$('impBtn').addEventListener('click', () => showSaveIO());
$('bState').addEventListener('click', () => { if (!S || !(S.works || []).length) return; tab = 'fac'; syncTabs(); renderTab(); });
$('contBtn').addEventListener('click', () => {
  const o = loadSave(); if (!o) return; S = o; ORDER.forEach(id => { if (S.lv[id] == null) S.lv[id] = FAC[id].start; }); skiers = []; $('start').hidden = true; tab = 'ops'; syncTabs(); renderAll();
  if (S.pendingEvent) showEvent(); else if (S.phase === 'end') showSeasonEnd(); else if (S.phase === 'gend') showGreenEnd(); else if (S.phase === 'over') showOver(); else offlineCatchUp();
});
document.addEventListener('keydown', e => { if (e.code === 'Space' && S && (S.phase === 'season' || S.phase === 'green') && !modalOpen() && $('start').hidden && !/INPUT|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); setPlaying(!playing); } });

