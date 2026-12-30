// 公開前の検査：いまの公開版で遊んだセーブが、新しい Web 体験版で続きから開けるか。体験版の終わりで止まるか
// 使い方: node tools/check/trial.cjs <いまの公開版 index.html> [新しい体験版 index.html]
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/npm-tools/node_modules/playwright'); const fs = require('fs'), path = require('path');
const OLD = process.argv[2], NEW = process.argv[3] || path.join(__dirname, '../build/dist/web/index.html'), KEY = 'gelande-shihainin-v2'; let bad = 0; const ok = (c, m) => { console.log((c ? '○ ' : '× ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch();
  for (const [n, w, h, m] of [['PC', 1440, 900, false], ['スマホ', 390, 844, true]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m }), p = await c.newPage(), er = []; let F = OLD; p.on('pageerror', e => er.push(e.message));
    await p.route('**/*', r => r.request().url().endsWith('/index.html') ? r.fulfill({ body: fs.readFileSync(F), contentType: 'text/html; charset=utf-8' }) : r.abort());
    await p.goto('http://game.local/index.html'); await p.waitForTimeout(800); await p.click('#goBtn'); await p.waitForTimeout(800);
    const old = await p.evaluate(() => { const D = __dbgUI, S = D.state(); D.stop(); D.closeModal(); if (S.phase !== 'season') D.startSeason(S); for (let i = 0; i < 25; i++) { D.advanceDay(S); if (S.pendingEvent) D.resolveEvent(S, 0); } D.closeModal(); D.renderAll(); return { day: S.day, cash: Math.round(S.money), name: S.name, season: S.season, json: JSON.stringify(S) }; });
    ok(old.day >= 25 && !er.length, `${n}：いまの公開版で ${old.day} 日目まで遊ぶ ${er.join(' / ')}`); er.length = 0;
    const put = async j => { await p.goto('about:blank'); F = NEW; await p.goto('http://game.local/index.html'); await p.evaluate(([k, j]) => localStorage.setItem(k, j), [KEY, j]); await p.evaluate(([k, j]) => { addEventListener('pagehide', () => localStorage.setItem(k, j)); }, [KEY, j]); await p.reload(); await p.waitForTimeout(1200); };
    await put(old.json); ok(await p.evaluate(() => __dbgUI.edition()) === 'trial', `${n}：体験版になっている`);
    ok(await p.evaluate(() => { const e = document.getElementById('trialNote'); return !e.hidden && e.offsetHeight > 0 && e.textContent.includes('体験版'); }), `${n}：開始画面に体験版の案内が出る`); await p.screenshot({ path: `/tmp/trial_${m ? 'sp' : 'pc'}_1.png` });
    const go = p.locator('#start [data-act="cont"], #contBtn, #start button:has-text("続きから")').first(); await go.click(); await p.waitForTimeout(1200);
    const now = await p.evaluate(() => { const S = __dbgUI.state(); return { day: S.day, cash: Math.round(S.money), name: S.name, season: S.season }; });
    ok(now.day === old.day && now.name === old.name && now.season === old.season, `${n}：セーブの続きから開く（${now.name}・${now.day} 日目・資金 ${old.cash} → ${now.cash}）`);
    await p.evaluate(() => { const D = __dbgUI, S = D.state(); D.stop(); D.closeModal(); for (let i = 0; i < 20; i++) { D.advanceDay(S); if (S.pendingEvent) D.resolveEvent(S, 0); } D.renderAll(); }); ok(!er.length, `${n}：続きを 20 日進めてもエラーなし ${er.join(' / ')}`); ok(await p.evaluate(() => !document.getElementById('app').classList.contains('ft')), `${n}：遊んだあとのセーブに、最初の案内が出ない`); await p.waitForTimeout(500); await p.screenshot({ path: `/tmp/trial_${m ? 'sp' : 'pc'}_2.png` });
    await p.evaluate(() => { const D = __dbgUI, S = D.state(); D.closeModal(); S.season = 3; D.showTrialEnd(); }); await p.waitForTimeout(700);
    ok(await p.evaluate(() => { const s = document.getElementById('sheet'), r = s.getBoundingClientRect(); return s.textContent.includes('体験版はここまで') && r.left >= 0 && r.right <= innerWidth + 1 && r.height > 100; }), `${n}：3 シーズン目の冬のあとに、体験版の終わりの案内が出る`); await p.screenshot({ path: `/tmp/trial_${m ? 'sp' : 'pc'}_3.png` }); ok(!er.length, `${n}：エラーなし ${er.join(' / ')}`); await c.close();
  }
  await b.close(); console.log(bad ? `${bad} 件の失敗` : 'すべて通りました'); process.exit(bad ? 1 : 0);
})();
