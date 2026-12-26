// 開始画面の検査：3D を使う設定でも、うしろの絵がぼけないか。背の低い画面でも難易度を選べるか
// 使い方: node tools/check/start.cjs [index.html]（playwright が要る。場所は PLAYWRIGHT で変えられる）
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/npm-tools/node_modules/playwright'); const fs = require('fs'), path = require('path');
const F = process.argv[2] || path.join(__dirname, '../../index.html'); let bad = 0; const ok = (c, m) => { console.log((c ? '○ ' : '× ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch();
  for (const [w, h, m] of [[1680, 1052], [1440, 900], [1440, 780], [1280, 720], [390, 844, true]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: !!m, hasTouch: !!m }), p = await c.newPage(); await p.route('**/*', r => r.request().url().endsWith('/index.html') ? r.fulfill({ body: fs.readFileSync(F), contentType: 'text/html; charset=utf-8' }) : r.abort());
    await p.goto('http://game.local/index.html'); await p.waitForTimeout(700); const W = () => p.evaluate(() => document.getElementById('scene').width);
    await p.evaluate(() => document.getElementById('app').classList.add('g3d')); await p.waitForTimeout(900); const a = await W(); ok(a >= 300, `${w}×${h} 3D の設定で、開始画面の絵の土台が ${a} px`);
    if (!m) ok(await p.evaluate(() => document.getElementById('diffs').getBoundingClientRect().bottom <= document.querySelector('.st-head').getBoundingClientRect().bottom), `${w}×${h} 難易度のボタンが見える`);
    await p.click('#goBtn'); await p.waitForTimeout(900); await p.evaluate(() => document.getElementById('app').classList.add('g3d')); await p.waitForTimeout(900); const z = await W(); ok(z <= 40, `${w}×${h} はじめた後は 2D の土台が休む（${z} px）`); await c.close();
  }
  await b.close(); console.log(bad ? `${bad} 件の失敗` : 'すべて通りました'); process.exit(bad ? 1 : 0);
})();
