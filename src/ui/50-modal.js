/* ================= モーダル ================= */
const sheet = $('sheet');
let modalReturn = null;  // 閉じたら開く前の場所へフォーカスを戻す（KG1 R3）
function openModal() { if ($('modal').hidden) modalReturn = document.activeElement; $('modal').hidden = false; $('modal').classList.toggle('desk', !!sheet.querySelector(':scope > .paper, :scope > .rankrow, :scope > [data-act="nextSeason"], :scope > [data-act="restart"]')); rngFill(); sheet.scrollTop = 0; const hd = sheet.querySelector('h1,h2,h3'); if (hd) { hd.id = hd.id || 'sheetTitle'; sheet.setAttribute('aria-labelledby', hd.id); sheet.removeAttribute('aria-label'); } else { sheet.setAttribute('aria-label', 'お知らせ'); sheet.removeAttribute('aria-labelledby'); } const b = sheet.querySelector('button:not(:disabled)'); if (b) b.focus({ preventScroll: true }); }
function closeModal() { $('modal').hidden = true; $('modal').classList.remove('side'); sheet.classList.remove('wide'); const r = modalReturn; modalReturn = null; if (r && r.isConnected && r.offsetParent && r.focus) r.focus({ preventScroll: true }); }
const modalOpen = () => !$('modal').hidden;

function showEvent() {
  const ev = EVENTS.find(e => e.id === S.pendingEvent); if (!ev) { S.pendingEvent = null; return; }
  sfx('radio'); const pl = evPlace(ev.id), go = pl && bxOn() && window.G3PC && G3PC.on; if (go) lookAt(pl);
  sheet.innerHTML = `<div class="rad"><div class="rad-h"><b>無線</b><span>${evWho(ev.id)}より</span><span class="num">${esc(dlabel(dateOf(S, Math.max(0, S.day - 1))))}</span></div><h2>${evT(ev, 'title', S)}</h2><p>${evT(ev, 'text', S)}</p>
    <div class="choices">${ev.choices.map((c, i) => `<button class="choice" type="button" data-act="choice" data-i="${i}" ${c.ok && !c.ok(S) ? 'disabled' : ''}><b>${c.label}</b><span>${evNote(c.note)}${c.ok && !c.ok(S) ? '（資金不足）' : ''}</span></button>`).join('')}</div></div>`; if (bxOn()) $('modal').classList.add('side');
  openModal();
}
/* ---------- 実績と記録（ブラウザに保存） ---------- */
const ACHKEY = 'gelande-ach', RECKEY = 'gelande-rec';
function loadJ(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
function saveJ(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function checkAch() { if (!S) return []; const have = loadJ(ACHKEY, {}), got = newAch(S, have); got.forEach(a => { have[a.id] = Date.now(); }); if (got.length) saveJ(ACHKEY, have); return got; }
function addRecord(kind) {
  if (!S || S.recDone === kind + S.season) return; S.recDone = kind + S.season;
  const L = LOCS[S.loc], rec = loadJ(RECKEY, []); rec.unshift({ name: S.name, loc: L ? L.name : '', diff: dfOf(S).n, seasons: S.history.length, money: Math.round(S.money), title: careerTitle(S), kind, at: Date.now() });
  saveJ(RECKEY, rec.slice(0, 20));
}
function achHtml(got) { return got.length ? `<div class="card"><b>実績を解除しました</b>${got.map(a => `<div class="chk"><span>${esc(a.n)}</span><span class="ok">${esc(a.d)}</span></div>`).join('')}</div>` : ''; }
function showAch() {
  const have = loadJ(ACHKEY, {}), rec = loadJ(RECKEY, []);
  sheet.innerHTML = `<div class="eyebrow">実績と記録</div><h2>これまでの歩み</h2>
    <div>${ACH.map(a => `<div class="chk"><span>${have[a.id] ? '' : '？ '}${esc(have[a.id] ? a.n : '未解除')}</span><span class="${have[a.id] ? 'ok' : 'ng'}">${esc(a.d)}</span></div>`).join('')}</div>
    <p class="hint">解除 ${Object.keys(have).filter(k => ACH.some(a => a.id === k)).length} / ${ACH.length}</p>
    <h2 style="font-size:16px;margin-top:6px">経営の記録</h2>
    ${rec.length ? `<table class="tbl"><tbody>${rec.map(r => `<tr><td>${esc(r.name)}（${esc(r.loc)}・${esc(r.diff)}）<br><span class="small muted">${r.kind === 'over' ? '閉鎖' : '10 シーズン達成'} ・ ${esc(r.title)}</span></td><td>${r.seasons} シーズン<br><span class="small muted">資金 ${fmtM(r.money)}</span></td></tr>`).join('')}</tbody></table>` : '<p class="hint">まだ記録がありません。10 シーズン続けるか、閉鎖になると残ります。</p>'}
    <button class="btn wide" type="button" data-act="close">閉じる</button>`;
  openModal();
}
function showSeasonEnd() {
  const got = checkAch(); sfx(got && got.length ? 'ach' : 'end'); let endExtra = surveyHtml() + achHtml(got), ten = false;
  if (S.history.length >= 10 && !(S.tenShown)) { S.tenShown = true; ten = true; addRecord('ten'); endExtra += `<div class="card"><b>10 シーズンを走り切りました</b><div class="rankrow"><div class="rank" style="font-size:22px">${esc(careerTitle(S))}</div></div><p class="hint">累計の来場 ${nf(S.history.reduce((a, h) => a + (h.visitors || 0), 0))} 人、資金 ${fmtM(S.money)}。このまま経営を続けることもできます。</p></div>`; }
  if (trialOver(S)) endExtra = `<div class="card"><b>体験版の最後のシーズンでした</b><p class="hint" style="margin-top:6px">体験版は ${TRIAL_SEASONS} シーズン目の冬までです。次へ進むと、製品版への引き継ぎ方をご案内します。</p></div>` + endExtra;
  bgmSeasonEnd(S.result, ten);
  const r = S.result, msg = { S: '文句なしの大成功です。', A: '目標をすべて達成しました。', B: 'あと一歩。次のシーズンに期待。', C: '苦しいシーズンでした。', D: '立て直しが必要です。' }[r.rank];
  sheet.innerHTML = `<div class="eyebrow">第 ${r.season} シーズン 終了</div><h2>${esc(S.name)}の成績</h2>
    <div class="rankrow"><div class="rank" aria-label="評価 ${r.rank}">${r.rank}</div><div><b>${msg}</b><div class="hint">目標 ${r.met} / 3 を達成 ・ 開発ポイント +${r.rpGain || 0}</div></div></div>
    ${S.chron.length ? chronPage(S.chron[S.chron.length - 1], true) + '<button class="btn small" type="button" data-act="postcard">この冬を絵はがきにする</button>' : ''}
    <div>${r.goals.map(g => `<div class="chk"><span>${g.label}</span><span class="${g.ok ? 'ok' : 'ng'}">${g.id === 'profit' ? fmtM(g.now) + ' / ' + fmtM(g.target) : g.id === 'rep' ? Math.round(g.now) + ' / ' + g.target : nf(g.now) + ' / ' + nf(g.target)} ${g.ok ? '達成' : '未達'}</span></div>`).join('')}</div>
    <table class="tbl"><tbody>
      <tr><td>売上</td><td>${fmtM(r.revenue)}</td></tr><tr><td>営業費用</td><td>${fmtM(r.cost)}</td></tr>
      ${r.passSold ? `<tr><td>シーズン券 ${nf(r.passSold)} 枚（前売り）</td><td>${fmtM(r.passRev)}</td></tr>` : ''}
      <tr><td>客単価${r.spendUp ? '（前季比+10%）' : ''}</td><td>${nf(r.spend)} 円${r.prevSpend ? ' / 前季 ' + nf(r.prevSpend) + ' 円' : ''}</td></tr>
      ${r.reserveAdd ? `<tr><td>更新積立へ</td><td>${fmtM(r.reserveAdd)}</td></tr>` : ''}
      ${r.green && (r.green.inc || r.green.upk) ? `<tr><td>通年事業の収益（夏）</td><td>${fmtM(r.green.inc - r.green.upk)}</td></tr>` : ''}
      <tr><td>借入の利息（金利${((r.rate || 0.08) * 100).toFixed(0)}%）</td><td>${fmtM(r.interest)}</td></tr><tr><td>オフシーズンの維持費</td><td>${fmtM(r.offcost)}</td></tr>${r.tax ? `<tr><td>法人税など</td><td>${fmtM(r.tax)}</td></tr>` : ''}
      <tr class="tot"><td>最終利益</td><td class="${r.profit >= 0 ? 'pos' : 'neg'}">${fmtM(r.profit)}</td></tr>
      <tr><td>延べ来場者</td><td>${nf(r.visitors)} 人</td></tr><tr><td>最高の日</td><td>${nf(r.best)} 人（${esc(r.bestDay || '—')}）</td></tr>
      <tr><td>休業日数</td><td>${r.closed} 日</td></tr><tr><td>現在の資金</td><td>${fmtM(r.money)}</td></tr></tbody></table>
    ${r.sc ? `<p class="hint"><b>シナリオ「${esc(r.sc.name)}」第 ${r.sc.season}/${r.sc.seasons} シーズン</b><br>${r.sc.checks.map(c => (c.ok ? '達成' : '未達') + '：' + esc(c.label) + '（' + esc(String(c.now)) + '）').join('<br>')}${r.sc.final ? (r.sc.ok ? '<br><b>シナリオクリア！</b> このまま経営を続けられます。' : '<br>今回は未達成。続けて挑戦できます。') : ''}</p>` : ''}
    ${r.scn ? `<p class="hint"><b>再生の目標</b>：第 3 シーズンまでに借入を 0に（いま ${nf(r.scn.debt)} 万円）${r.scn.ok ? ' → 達成！' : r.scn.season >= 3 ? ' → 未達成' : ''}</p>` : ''}
    ${r.stars && r.stars.length ? `<div class="card"><b>星を獲得 ${'★'.repeat(r.stars.length)}</b><p class="hint" style="margin-top:6px">${r.stars.map(esc).join('、')}（この立地の星 ${r.starN} / 3）。開発ポイント +${3 * r.stars.length}。</p></div>` : ''}
    ${S.honorNew ? (S.honorNew = false, `<div class="card"><b>名誉認定</b><p class="hint" style="margin-top:6px">10 シーズンの経営と、この立地の星 3つを達成しました。メニューの「経営」→「グループ」から 2周目を始められます。</p></div>`) : ''}
    ${endExtra}
    ${hasGreen(S) ? `<button class="btn primary wide" type="button" data-act="toGreen">グリーンシーズンへ（7/1〜10/31）</button><button class="btn wide" type="button" data-act="nextSeason">夏は営業せず次の準備へ</button>` : `<button class="btn primary wide" type="button" data-act="nextSeason">オフシーズンの準備へ</button>`}`;
  openModal();
}
function showGreenEnd() {
  const r = S.greenResult || { rev: 0, cost: 0, profit: 0, visitors: 0, per: {}, ty: 0, best: 0, money: S.money };
  sheet.innerHTML = `<div class="eyebrow">第 ${S.season} 期 グリーンシーズン 終了</div><h2>夏の営業の成績</h2>
    <table class="tbl"><tbody>${GREENS.filter(g => r.per[g.id]).map(g => `<tr><td>${g.name}</td><td>${fmtM(r.per[g.id].rev - r.per[g.id].cost)}（来場 ${nf(Math.round(r.per[g.id].v))} 人）</td></tr>`).join('')}
      <tr><td>売上</td><td>${fmtM(r.rev)}</td></tr><tr><td>費用</td><td>${fmtM(r.cost)}</td></tr>
      <tr class="tot"><td>夏の収益</td><td class="${r.profit >= 0 ? 'pos' : 'neg'}">${fmtM(r.profit)}</td></tr>
      <tr><td>延べ来場者</td><td>${nf(r.visitors)} 人</td></tr><tr><td>台風で休業</td><td>${r.ty} 日</td></tr><tr><td>現在の資金</td><td>${fmtM(r.money)}</td></tr></tbody></table>
    <button class="btn primary wide" type="button" data-act="nextSeason">冬の準備へ</button>`;
  openModal();
}
function showOver() {
  const got = checkAch(); addRecord('over'); sfx('over');
  sheet.innerHTML = `<div class="eyebrow">閉鎖</div><h2>資金がつきて、営業を続けられなくなりました</h2><p class="muted">${esc(S.name)}は第 ${S.season} シーズンで幕を閉じます（${esc(careerTitle(S))}）。</p>
    <div class="card"><b>振り返り</b>${postMortem(S).map(x => `<p class="hint" style="margin-top:6px">${esc(x)}</p>`).join('')}</div>
    ${achHtml(got)}
    <button class="btn primary wide" type="button" data-act="restart">最初からやり直す</button>
    <button class="btn wide" type="button" data-act="ach">実績と記録を見る</button>`;
  openModal();
}
function showMenu(confirm) {
  sheet.innerHTML = `<div class="eyebrow">メニュー</div><h2>あそびかた</h2>
    <ul class="how"><li>12/1から 3/31までの 121 日が 1 シーズン。1 日ずつ自動で進み、黄色い丸いボタンでいつでも止められます。</li>
    <li>「山」で運行状況・索道・コース、「店」で施設・レンタル・夏の事業を扱います。左上の空を押すと天気図が開きます。「営業」で料金・営業時間・広告や施策を、「経営」で目標・研究・契約・資金を扱います。「記録」には朝の日報・収支・グラフ・お客様の声があります。</li>
    <li>リフトが足りないと行列ができて満足度が落ち、評判が下がります。空いている日は入場料を下げて集客を。</li>
    <li>積雪が 20 cm未満になると休業。造雪機は氷点下の日だけ働きます。暖気や雨には要注意。</li>
    <li>コースは「山」→「コース」で育てます。切り開いただけのコースは積雪 60 cm まで開けられません。雪のない時期に整地（30 cm で開く）、造雪配管（造雪機と合わせて 20 cm）と進めましょう。特色を付けると好む客層が増えます。</li>
    <li>資金が破産ライン（ふつう：−1,500 万円）を下回ると閉鎖。苦しいときは借入も手です。難易度は開始時に選びます。</li>
    <li>冬のあとは、通年事業があれば「グリーンシーズン」（7/1〜10/31）を営業できます。</li>
    <li>研究は基本・経営の路線（どちらか 1つ）・上級の 3段。余った開発ポイントは研修やキャンペーンに使えます。3 シーズン目からは暖冬続き・近くのスキー場の開業などの市況が数年続き、最適な設定が変わります。</li>
    <li>規模が大きくなったら「経営」→「ランク・星・拡張」で山を広げられます。立地ごとの星を集めると「グループ」で別の立地も経営でき、10 シーズン＋星 3つで名誉認定、2周目に挑めます。利益には法人税などがかかります。</li></ul>
    ${confirm ? `<p><b>いまのスキー場のデータは消えます。本当にやり直しますか？</b></p><button class="btn primary wide" type="button" data-act="restart">はい、最初からやり直す</button>` : `<button class="btn wide" type="button" data-act="askRestart">最初からやり直す</button>`}
    <button class="btn wide" type="button" data-set="open">設定（画面・音・操作・セーブ枠）</button>
    <button class="btn wide" type="button" data-act="ach">実績と記録</button>
    <div class="zdb"><button class="btn small" type="button" data-act="snd-sfx" aria-pressed="${SND.st.sfx}">効果音：${SND.st.sfx ? '入' : '切'}</button><button class="btn small" type="button" data-act="snd-bgm" aria-pressed="${SND.st.bgm}">BGM：${SND.st.bgm ? '入' : '切'}</button><button class="btn small" type="button" data-act="nippo-menu" aria-pressed="${nippoOn()}">朝の日報：${nippoOn() ? '入' : '切'}</button></div>
    <div class="prm"><div class="prm-h"><label for="bgmVol">BGMの音量</label><output class="num" id="bgmVolO">${Math.round(SND.st.vol * 100)}%</output></div><input type="range" id="bgmVol" min="0" max="100" step="5" value="${Math.round(SND.st.vol * 100)}"></div>
    ${isTrial() ? `<button class="btn wide" type="button" data-act="trial-info">${appHost() ? '完全版について' : '体験版と製品版について'}</button>` : ''}
    <button class="btn wide" type="button" data-act="credits">クレジットと意見・ふぐあい報告</button>
    <button class="btn wide" type="button" data-act="saveio">セーブの書き出し・読み込み</button>
    <button class="btn wide" type="button" data-act="close">閉じる</button>`;
  openModal();
}
const FEEDBACK_URL = 'https://github.com/kami2news/gelande/issues';
