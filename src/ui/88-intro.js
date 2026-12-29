/* ================= Ver2 α5：開業の導入（PC の 3D だけ） =================
   夜明け前の山頂からふもとへ降りてくる 12 秒。どのキーでもクリックでも飛ばせる。「動きを減らす」設定の人には出さない */
const IN = { on: false };
function introPlay() {
  if (!DASH_MQ.matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return false; try { if (localStorage.getItem('gelande-3d') === '0' || localStorage.getItem('gelande-intro') === '0') return false; } catch (e) { }
  const app = $('app'), el = $('intro') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'intro' })); const L = LOCS[S.loc] || {}, g = LOCGEO[S.loc] || {}; IN.on = true; IN.S = S; app.classList.add('intro'); document.body.classList.add('intro-on'); el.hidden = false; el.className = 'wait'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '開業の導入');
  el.innerHTML = `<div class="in-t"><small>${esc(L.name || '')}${g.top ? `　標高 ${nf(g.base)}〜${nf(g.top)} m` : ''}</small><b>${esc(S.name)}</b><span>${S.lifts.length} 本のリフトと、ひとつの山から。</span></div><button type="button" class="in-x">飛ばす</button>`;
  const end = () => { if (!IN.on) return; IN.on = false; clearInterval(IN.w); window.removeEventListener('keydown', key, true); if (window.G3PC) G3PC.introStop(); app.classList.remove('intro'); document.body.classList.remove('intro-on'); el.className = 'out'; setTimeout(() => { if (!IN.on) el.hidden = true; }, 700); if (typeof ftDraw === 'function') ftDraw(); }, key = e => { if (e.key === 'Tab') return; e.preventDefault(); e.stopImmediatePropagation(); end(); };
  el.onclick = end; window.addEventListener('keydown', key, true); let n = 0, ok = 0; IN.w = setInterval(() => { if (S !== IN.S) return end(); if (window.G3PC && G3PC.on && G3PC.settled) ok++; if (ok >= 2) { clearInterval(IN.w); if (!G3PC.introStart(12, end)) return end(); el.className = 'go'; } else if (++n > (window.__introWait || 130)) end(); /* 時計でなく回数で数える（組み立てで画面が止まっている間は数えない） */ }, 150);
  return true;
}
