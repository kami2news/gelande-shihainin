/* ================= v94 配信の版（体験版と完全版） =================
   Web 版は体験版：TRIAL_SEASONS シーズン目の冬が終わったところで止まり、製品版（Steam・アプリ）へ案内する。
   版は包む側が決める：公開版のビルドは window.GELANDE_EDITION='trial'、PC 版（Electron）は 'full'、
   スマホ版は購入するまで 'trial'（購入・復元できたらアプリが window.gelandeUnlock() を呼ぶ）。指定がなければ完全版。
   セーブは「引き継ぎ用ファイル」（いまのスキー場＋グループの記録＋実績）に書き出し、製品版で読み込めば続きから遊べる。 */
const TRIAL_SEASONS = 3;
const STORE = Object.assign({ steam: '', appStore: '', googlePlay: '' }, window.GELANDE_STORE || {});
let EDITION = window.GELANDE_EDITION === 'trial' ? 'trial' : 'full';
const isTrial = () => EDITION === 'trial';
const trialOver = s => isTrial() && !!s && s.season >= Math.max(TRIAL_SEASONS, (s.scn && s.scn.seasons) || 0);  // お題は最後まで遊べる
// スマホ版のアプリとのやりとり（Flutter の JavaScriptChannel「GelandeHost」）
const appHost = () => (window.GelandeHost && typeof window.GelandeHost.postMessage === 'function') ? window.GelandeHost : null;
window.gelandeToast = m => toast(String(m || ''));  // スマホ版のアプリから知らせを出す
window.gelandeUnlock = () => { const was = isTrial(); EDITION = 'full'; renderTrialNote(); if (was) { if (modalOpen() && sheet.querySelector('[data-trial]')) closeModal(); toast('完全版になりました。続きを遊べます'); } };
function renderTrialNote() {
  const el = $('trialNote'); if (!el) return; el.hidden = !isTrial();
  if (isTrial() && appHost()) { el.innerHTML = `<b>無料版</b>：${TRIAL_SEASONS} シーズン目の冬まで遊べます。続きは完全版（買い切り）で、セーブはそのまま続きから遊べます。`; return; }  // アプリの中では他の店に触れない
  if (isTrial()) el.innerHTML = `<b>体験版</b>：${TRIAL_SEASONS} シーズン目の冬まで遊べます。続きは製品版（${[STORE.steam && 'Steam', (STORE.appStore || STORE.googlePlay) && 'スマホのアプリ'].filter(Boolean).join('・') || 'PC 版・スマホ版を準備中'}）で、セーブを引き継いで遊べます。`;
}
function storeLinks() {
  const L = [['steam', 'PC 版（Steam）'], ['appStore', 'iPhone 版（App Store）'], ['googlePlay', 'Android 版（Google Play）']];
  return L.map(([k, n]) => STORE[k] ? `<a class="btn wide" style="display:flex;align-items:center;justify-content:center;text-decoration:none;margin-top:8px" href="${esc(STORE[k])}" target="_blank" rel="noopener noreferrer">${n}を見る</a>` : `<div class="chk"><span>${n}</span><span class="muted">準備中</span></div>`).join('');
}
function showTrialEnd(info) {
  if (!S) { info = true; }
  const W = appHost() ? { t: '無料版', p: '完全版' } : { t: '体験版', p: '製品版' };
  const h = (S && S.history) || [], vis = h.reduce((a, x) => a + (x.visitors || 0), 0), host = appHost();
  sheet.innerHTML = `<div class="eyebrow">${W.t}</div><h2 data-trial="1">${info ? `${W.t}と${W.p}` : `${W.t}はここまでです`}</h2>
    ${info ? `<p>この${W.t}は ${TRIAL_SEASONS} シーズン目の冬まで遊べます（お題は最後まで）。${W.p}では続きから 10 シーズンの名誉認定、グループ経営、2周目まで遊べます。セーブは引き継げます。</p>` : `<p>${esc(S.name)}の ${S.season} シーズンを遊んでいただき、ありがとうございました。${W.p}では、この続きから 10 シーズンの名誉認定、グループ経営、2周目まで遊べます。</p>`}
    ${info ? '' : `<table class="tbl"><tbody><tr><td>経営したシーズン</td><td>${h.length} シーズン</td></tr><tr><td>累計の来場</td><td>${nf(vis)} 人</td></tr><tr><td>いまの資金</td><td>${fmtM(S.money)}</td></tr><tr><td>この立地の星</td><td>${'★'.repeat(starsOf(S))}${'☆'.repeat(3 - starsOf(S))}</td></tr></tbody></table>`}
    ${host ? `<div class="card"><b>完全版を買う（買い切り）</b><p class="hint" style="margin:6px 0">一度買えば、このアプリでずっと続きを遊べます。広告はありません。</p><button class="btn primary wide" type="button" data-act="trial-buy">完全版を買う</button><button class="btn wide" type="button" data-act="trial-restore" style="margin-top:8px">購入を復元する</button></div>`
      : `<div class="card"><b>続きは製品版で</b><p class="hint" style="margin:6px 0">先に「引き継ぎ用ファイルを保存」しておけば、製品版のメニュー「セーブの書き出し・読み込み」から読み込んで続きを遊べます。</p>${S ? '<button class="btn primary wide" type="button" data-act="io-file">引き継ぎ用ファイルを保存</button>' : ''}${storeLinks()}</div>`}
    ${info ? '' : '<button class="btn wide" type="button" data-act="askRestart">別の立地で最初から遊ぶ</button>'}
    <button class="btn wide" type="button" data-act="close" style="margin-top:8px">閉じる</button>`;
  openModal();
}
/* 引き継ぎ用のまとめ（いまのスキー場・グループ・実績と記録） */
function saveBundle() { return { kind: 'gelande-save', v: 1, at: Date.now(), S, G: loadG(), ach: loadJ(ACHKEY, null), rec: loadJ(RECKEY, null) }; }
function bundleText() { return btoa(unescape(encodeURIComponent(JSON.stringify(saveBundle())))); }
function downloadSave() {
  const d = new Date(), ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const name = `gelande-save-${ymd}.txt`, txt = bundleText();
  if (appHost()) { appHost().postMessage(JSON.stringify({ t: 'saveFile', name, data: txt })); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('引き継ぎ用ファイルを保存しました');
}
function showCredits() {
  sheet.innerHTML = `<div class="eyebrow">クレジット</div><h2>ゲレンデ支配人</h2>
    <p class="muted">スキー場の経営をモデルにしたフィクションです。登場するスキー場名・人物・できごとは架空で、実在の事業者や施設とは関係ありません。数値は実際の経営データを参考に、ゲーム用に簡略化しています。</p>
    <div class="card"><b>意見・ふぐあい報告</b><p class="hint" style="margin:6px 0">遊んでみての感想、わかりにくかった点、バグを教えてください。GitHub のアカウントが必要です。</p><a class="btn wide" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="${FEEDBACK_URL}" target="_blank" rel="noopener noreferrer">意見を書く（新しいタブで開きます）</a></div>
    <div class="card"><b>参考にした資料</b><ul class="how">${[...new Map(Object.values(LOCGEO).flatMap(g => g.src).map(x => [x[1], x])).values()].map(x => `<li><a href="${x[1]}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join('')}<li>SMTRI スキー場レポート（2025 年 3 月）</li><li>Deloitte スノーリゾート分析</li><li>大山観光開発 経営健全化方針（富山市）</li><li>日本駐車場開発 決算説明資料</li><li>国立国会図書館 レファレンス（リフト・圧雪車・造雪機の費用）</li></ul></div>
    <div class="card"><b>書体</b><p class="hint" style="margin:6px 0">Barlow Semi Condensed、Zen Kaku Gothic New（Google Fonts、SIL Open Font License）</p></div>
    <button class="btn wide" type="button" data-act="tutAgain">はじめての案内をもう一度出す</button>
    <button class="btn wide" type="button" data-act="close" style="margin-top:8px">閉じる</button>`;
  openModal();
}
function showSaveIO(msg) {
  const txt = S ? bundleText() : '';
  sheet.innerHTML = `<div class="eyebrow">セーブデータ</div><h2>書き出し・読み込み</h2><p class="hint">機種変更やブラウザの変更、体験版から製品版への引き継ぎに使えます。ファイルに保存するか、文字列をコピーしてメモなどに残してください。グループの記録と実績もいっしょに引き継ぎます。</p>
    ${S ? `<label class="small muted" for="ioOut">いまのデータ</label><textarea id="ioOut" class="io" readonly rows="3">${txt}</textarea><div class="zdb"><button class="btn small" type="button" data-act="io-file">ファイルに保存</button><button class="btn small" type="button" data-act="io-copy">コピー</button></div>` : ''}
    <label class="small muted" for="ioIn" style="margin-top:10px;display:block">読み込む</label><textarea id="ioIn" class="io" rows="3" placeholder="書き出した文字列を貼り付け"></textarea>
    <div class="zdb"><label class="btn small" for="ioFile">ファイルを選ぶ</label><input type="file" id="ioFile" accept=".json,.txt,text/plain,application/json" hidden><button class="btn primary small" type="button" data-act="io-load">読み込む（いまのデータは置き換わります）</button></div>
    ${msg ? `<p class="hint warnt">${esc(msg)}</p>` : ''}<button class="btn wide" type="button" data-act="close" style="margin-top:8px">閉じる</button>`;
  openModal();
  const f = $('ioFile'); if (f) f.addEventListener('change', () => { const r = new FileReader(); r.onload = () => { $('ioIn').value = String(r.result || '').trim(); }; if (f.files[0]) r.readAsText(f.files[0]); });
}
function parseSave(txt) {
  txt = String(txt || '').trim(); if (!txt) throw new Error('empty');
  let o; try { o = JSON.parse(txt); } catch (e) { o = JSON.parse(decodeURIComponent(escape(atob(txt.replace(/\s+/g, ''))))); }
  // v94 引き継ぎ用のまとめ（スキー場＋グループ＋実績）。前の版の「スキー場だけ」の文字列も読める
  const b = o && o.kind === 'gelande-save' ? o : null; if (b) o = b.S;
  if (!(o && o.v === 2 && o.lv && o.phase && o.forecast)) throw new Error('bad'); ensureMgmt(o);
  if (b) { if (b.G && b.G.v === 1) saveG(b.G); if (b.ach) saveJ(ACHKEY, b.ach); if (b.rec) saveJ(RECKEY, b.rec); }
  return o;
}
function offlineCatchUp() {
  if (!S || !S.seen || !(S.phase === 'season' || S.phase === 'green') || S.pendingEvent) return;
  const mins = (Date.now() - S.seen) / 60000, days = Math.min(7, Math.floor(mins / 10)); if (days < 1) return;
  sheet.innerHTML = `<div class="eyebrow">おかえりなさい</div><h2>留守のあいだ、${days} 日分</h2><p>前回から約${Math.round(mins)} 分たっています。留守番として最大${days} 日ぶん、スキー場を営業させますか？（途中でイベントが起きたらそこで止まります）</p>
    <button class="btn primary wide" type="button" data-act="away" data-n="${days}">${days} 日ぶん進める</button><button class="btn wide" type="button" data-act="close">進めない</button>`;
  openModal();
}
function runAway(n) {
  const m0 = S.money; let done = 0, stop = null;
  while (done < n && (S.phase === 'season' || S.phase === 'green') && !S.pendingEvent) { const st = S.phase === 'green' ? advanceGreen(S) : advanceDay(S); done++; if (st !== 'ok') { stop = st; break; } }
  closeModal(); renderAll(); save();
  const d = Math.round(S.money - m0); toast(`留守中に${done} 日進みました（資金 ${d >= 0 ? '+' : ''}${nf(d)} 万円）`);
  if (stop === 'event') showEvent(); else if (stop === 'end') { if (S.phase === 'gend') showGreenEnd(); else showSeasonEnd(); } else if (stop === 'over') showOver();
}

