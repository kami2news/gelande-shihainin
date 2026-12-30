/* ================= Ver2 α4：最初の 10 分 =================
   はじめての人には、道具を 1 つずつ渡す。「開幕 → 今夜の雪を読む → 朝の答え合わせ → 自分で滑る → 値段 → コースを引く」を 1 回ずつ体験してから、残りを全部開く。
   2 回目からの人・セーブのある人・シナリオでは出さない。途中でいつでも飛ばせる。何分かかったかをこの端末にだけ残し、設定から写せる（試遊で困った所を探すため） */
const FT = { on: false, k: '', t0: 0, log: [], pick: false };
const FTK = ['open', 'day', 'sky', 'morn', 'price', 'draw', 'free'], FTU = { open: ['ops'], day: ['ops'], sky: ['ops', 'sky'], morn: ['ops', 'sky'], price: ['ops', 'sky', 'biz'], draw: ['ops', 'sky', 'biz', 'crs'], free: ['ops', 'sky', 'biz', 'crs', 'lift', 'fac', 'rent', 'mgmt', 'log'] };
const FT0 = (() => { try { return !localStorage.getItem(KEY) && !localStorage.getItem('gelande-rec'); } catch (e) { return false; } })();   // 開いたときに、セーブも記録もない人だけ
function ftFirst() { try { const f = localStorage.getItem('gelande-ft'); return f === 'again' || (!f && FT0); } catch (e) { return false; } }
function ftBegin() { if (!S || S.scn || S.season !== 1 || S.phase !== 'pre' || S.mode !== 'normal' || !ftFirst()) return; FT.t0 = Date.now(); FT.log = []; S.depth = Math.max(S.depth, 48); S.ndepth = Math.max(S.ndepth || 0, 48); ftGo('open'); }
function ftGo(k) {
  FT.on = true; FT.k = S.ft = k; FT.pick = false; if (!FT.log.length || FT.log[FT.log.length - 1][0] !== k) FT.log.push([k, Math.round((Date.now() - FT.t0) / 1000)]); try { localStorage.setItem('gelande-ftlog', JSON.stringify(FT.log)); } catch (e) { }
  $('app').classList.add('ft'); document.querySelectorAll('.tabs button[data-tab]').forEach(b => b.classList.toggle('ftu', FTU[k].includes(b.dataset.tab)));
  if (k === 'open' || k === 'day') { tab = 'ops'; syncTabs(); if (bxOn()) bxWin(false); } else if (k === 'sky') { tab = 'sky'; subSel.sky = 'a'; } else if (k === 'morn') { tab = 'sky'; subSel.sky = 'b'; } else if (k === 'price') { tab = 'biz'; subSel.biz = 'a'; } else if (k === 'draw') tab = 'crs';
  if (['sky', 'morn', 'price', 'draw'].includes(k)) { setPlaying(false); syncTabs(); renderTab(); if (bxOn()) bxWin(true); if (ciOn()) { ciOpen('menu'); ciHead(); } } ftDraw(); save();
}
function ftEnd(skip) { FT.log.push([skip ? 'skip:' + FT.k : 'done', Math.round((Date.now() - FT.t0) / 1000)]); FT.on = false; if (S) delete S.ft; try { localStorage.setItem('gelande-ft', '1'); localStorage.setItem('gelande-ftlog', JSON.stringify(FT.log)); } catch (e) { } $('app').classList.remove('ft'); const c = $('coach'); if (c) c.hidden = true; renderAll(); save(); }
function ftNight() {   // 最初の夜は、天気図で違いが読める夜を選ぶ（低気圧か谷が、明け方より前に通り過ぎる夜）
  S.forecast[0] = { w: 'snow', t: -4 }; const k0 = S.sk; for (let i = 0; i < 400; i++) { S.sk = (k0 + i * 7919) % 2147483647; const N = nightOf(S); if (!N || !['tani', 'nangan'].includes(N.b.t)) continue; const q = SHIFTK.map(g => shiftQ(N, g).q), m = q.slice().sort((a, b) => b - a); if (m[0] - m[1] >= 3 && q[0] < m[0]) return; } S.sk = k0;
}
function ftText() {
  const n = S.nres, k = FT.k, d3 = window.G3PC && G3PC.on && DASH_MQ.matches; if (k === 'open') return ['ようこそ、支配人', `${esc(S.name)}は、リフト ${S.lifts.length} 本の小さな山です。初雪がまとまって積もり、もう滑れます。まずは開幕しましょう。`, '開幕する'];
  if (k === 'day') return ['きょうは晴れ。お客さんが滑っています', '仕事の本番は夕方からです。山の雪は、夜につくります。', '夕方まで進める'];
  if (k === 'sky') return ['今夜は雪。いつ圧雪しますか', '仕上げたあとに降ると、きれいな縞が埋まります。天気図の下のつまみを右へ動かし、雪を降らせる「低」が「この山」を通り過ぎる時刻を探して、そのあとの時刻を選びます。', 'この段取りで朝を待つ'];
  if (k === 'morn') { const ok = n && n.g === n.best; return [ok ? '読みどおりです' : 'おしい。次は当てましょう', n ? (ok ? `この夜は「${SHIFT[n.g].n}」が正解でした。雪が良いほど、客足と評判が伸びます。` : `この夜は「${SHIFT[n.best].n}」が合っていました。理由はこの画面に出ています。毎晩、選び直せます。`) : '', d3 ? 'その雪を自分で滑る' : '次へ']; }
  if (k === 'price') return ['値段を決める', '1 日券の値段を動かすと、来場・利益・満足度の線の上で点が動きます。高すぎず安すぎない所を探してください。', 'この値段でいく'];
  if (k === 'draw') return ['あなたのコースを 1 本', `線を引いた場所の向きと風で、雪のたまり方が変わります。工事は約 ${fmtM(FAC.course.cost[lvOf(S, 'course')] || 0)}。手元は ${fmtM(S.money)}なので、線だけ試して、今季はお金を残すのも手です。`, 'コースを引く'];
  return ['ここからは、あなたの山です', '残りの道具がそろいました。最初の冬の目安は 3 つ。', 'シーズンを進める'];
}
function ftDraw() {
  let c = $('coach'); if (!c) { c = document.createElement('aside'); c.id = 'coach'; c.setAttribute('aria-live', 'polite'); document.body.appendChild(c); c.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.fg) { setNP(S, 'g', b.dataset.fg); FT.pick = true; renderSky(); ftDraw(); save(); } else if (b.dataset.fa === 'skip') ftEnd(true); else if (b.dataset.fa === 'next') ftNext(true); else ftNext(); }); }
  if (!FT.on || !S) { c.hidden = true; return; } const T = ftText(), i = FTK.indexOf(FT.k), n0 = S.nres; c.hidden = !!(IN.on || RIDE.on || DRW.on || modalOpen() || !$('start').hidden);
  setHTML(c, `<div class="co-p">${palSVG(FT.k === 'sky' ? 'wow' : FT.k === 'morn' && n0 && n0.g !== n0.best ? 'sad' : 'happy', 76)}</div><div class="co-h"><span class="co-s" aria-hidden="true">${FTK.map((_, k) => `<i class="${k < i ? 'd' : k === i ? 'n' : ''}"></i>`).join('')}</span><span class="sp"></span>${FT.k === 'free' ? '' : '<button type="button" class="co-x" data-fa="skip">案内を飛ばす</button>'}</div><h2>${T[0]}</h2><p>${T[1]}</p>
    ${FT.k === 'sky' ? `<div class="co-g" role="group" aria-label="圧雪の時刻">${SHIFTK.map(g => `<button type="button" data-fg="${g}" aria-pressed="${FT.pick && S.np.g === g}"><b>${SHIFT[g].n}</b><small class="num">${SHIFT[g].tm}</small></button>`).join('')}</div>` : ''}${FT.k === 'free' ? '<ol class="co-l"><li><b>黒字で冬を終える</b>雪の夜を当てるほど近づきます</li><li><b>顔なじみをつくる</b>記録 › 常連に、人の物語がたまります</li><li><b>町民スキー大会を開く</b>営業 › 施策から呼べます</li></ol>' : ''}
    <div class="co-b"><button type="button" class="btn primary" data-fa="go" ${FT.k === 'sky' && !FT.pick ? 'disabled' : ''}>${T[2]}</button>${FT.k === 'morn' && T[2] !== '次へ' ? '<button type="button" class="btn" data-fa="next">滑らずに次へ</button>' : FT.k === 'draw' ? '<button type="button" class="btn" data-fa="next">あとで引く</button>' : ''}</div>`);
}
function ftNext(skipAct) {
  const k = FT.k; if (k === 'open') { const b = $('startBtn'); if (b) b.click(); setPlaying(false); S.forecast[0] = { w: 'fine', t: -3 }; ftAdv(); keepHour(10); ftGo('day'); }
  else if (k === 'day') { speed = 15; keepHour(slowHour() || 10); setPlaying(true); FT.run = 1; const b = $('coach').querySelector('[data-fa="go"]'); if (b) b.disabled = true; }
  else if (k === 'sky') { ftAdv(); speed = 15; keepHour(9.4); ftGo('morn'); }
  else if (k === 'morn') { if (!skipAct && window.G3PC && G3PC.on && DASH_MQ.matches && !rideWhy()) { RIDE.i = Math.max(0, Array.from({ length: nCourses(S) }, (_, i) => i).findIndex(i => courseOpen(S, i))); FT.rd = 1; rideGo(); } else ftGo('price'); }
  else if (k === 'price') ftGo('draw'); else if (k === 'draw') { if (skipAct) ftGo('free'); else { FT.dr = 1; openDraw(null); if (!DRW.on) ftGo('free'); } } else { ftEnd(); speed = 15; setPlaying(true); }
}
function ftAdv() { advanceDay(S); if (S.pendingEvent) S.pendingEvent = null; dayFresh = true; acc = 0; V65.nipDay = S.last ? S.season + ':' + S.last.day : ''; V65.hold = false; renderAll(); save(); }
function ftStep(what) { if (FT.on && FT.k === 'draw' && what === 'draw') { FT.dr = 0; ftGo('free'); } }
setInterval(() => {   // 夕方で止める・滑り終わりや引き終わりを見張る
  if (!S) return; if (FT.on && S.ft !== FT.k && $('start').hidden) { FT.on = false; $('app').classList.remove('ft'); if ($('coach')) $('coach').hidden = true; renderAll(); }   // 別のセーブに切り替わった
  if (!FT.on) { if (S.ft && $('start').hidden && FTK.includes(S.ft) && S.season === 1) { try { FT.log = JSON.parse(localStorage.getItem('gelande-ftlog') || '[]'); } catch (e) { FT.log = []; } FT.t0 = Date.now() - (FT.log.length ? FT.log[FT.log.length - 1][1] : 0) * 1000; ftGo(S.ft === 'day' && S.day > 1 ? 'price' : S.ft); } return; } if (!$('start').hidden) { ftDraw(); return; }
  if (FT.k === 'day' && FT.run && playing) { const h = slowHour(); if (h != null && h >= 17 && h < 24) { FT.run = 0; setPlaying(false); speed = 15; keepHour(17.1); ftNight(); ftGo('sky'); } }
  if (FT.k === 'morn' && FT.rd && !RIDE.on && !modalOpen()) { if (FT.rd === 1) FT.rt = (FT.rt || 0) + 1; if (FT.rt > 14) { FT.rd = 0; FT.rt = 0; ftGo('price'); } } else if (RIDE.on || modalOpen()) FT.rt = 0;
  if (FT.k === 'draw' && FT.dr && !DRW.on) { FT.dr = 0; ftGo(nCourses(S) > 2 || workOf(S, 'course', 'course') ? 'free' : 'draw'); } ftDraw();
}, 250);
/* 設定 › ゲーム：試遊の記録 */
const FTN = { open: '開幕の案内', day: '最初の日中', sky: '天気図と圧雪', morn: '答え合わせ・滑る', price: '値段', draw: 'コースを引く', free: '自由に', done: '案内を終えた' };
function ftLogText() { let L = []; try { L = JSON.parse(localStorage.getItem('gelande-ftlog') || '[]'); } catch (e) { } if (!L.length) return ''; const mm = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; return L.map((x, i) => `${mm(x[1])}　${x[0].startsWith('skip:') ? `「${FTN[x[0].slice(5)]}」で案内を飛ばした` : FTN[x[0]] || x[0]}${L[i + 1] ? `（${L[i + 1][1] - x[1]} 秒）` : ''}`).join('\n'); }
