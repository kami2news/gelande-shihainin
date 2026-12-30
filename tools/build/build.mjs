// ゲレンデ支配人 配信用ビルド
//   node build.mjs web      … Web 体験版（公開リポジトリ kami2news/gelande に置くもの）→ dist/web
//   node build.mjs desktop  … PC 版（Electron に入れる完全版。three.js とフォントを同梱）→ dist/desktop
//   node build.mjs mobile   … スマホ版（Flutter に入れる。購入まで体験版）→ dist/mobile
//   node build.mjs all      … 3 つとも
// 入力はリポジトリの index.html と audio/m4a。店のリンクは store.json。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { minify } from 'html-minifier-terser';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const DIST = path.join(HERE, 'dist');
const NM = path.join(HERE, 'node_modules');
const STORE = JSON.parse(fs.readFileSync(path.join(HERE, 'store.json'), 'utf8'));

const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.160.0/';
const FONT_LINKS = /<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>\s*<link href="https:\/\/fonts\.googleapis\.com\/css2[^"]*" rel="stylesheet">/;
// ゲームが使う three.js のアドオン（index.html の import から）と、それらが読むもの
const THREE_DIRS = ['examples/jsm/controls', 'examples/jsm/math', 'examples/jsm/objects', 'examples/jsm/postprocessing', 'examples/jsm/shaders', 'examples/jsm/utils'];
const FONTS = [['zen-kaku-gothic-new', [400, 500, 700, 900]], ['barlow-semi-condensed', [500, 600, 700]], ['biz-udpgothic', [400, 700]], ['biz-udgothic', [400, 700]], ['klee-one', [600]], ['yusei-magic', [400]], ['dotgothic16', [400]]];

const TARGETS = {
  web: { edition: 'trial', offline: false },
  desktop: { edition: 'full', offline: true },
  mobile: { edition: 'trial', offline: true },
};

function rmrf(p) { fs.rmSync(p, { recursive: true, force: true }); }
function copyDir(a, b, filter = () => true) {
  fs.mkdirSync(b, { recursive: true });
  for (const e of fs.readdirSync(a, { withFileTypes: true })) {
    const s = path.join(a, e.name), d = path.join(b, e.name);
    if (e.isDirectory()) copyDir(s, d, filter); else if (filter(s)) fs.copyFileSync(s, d);
  }
}

function inject(html, edition) {
  // スマホ版はアプリが購入済みなら先に 'full' を入れておくので、上書きしない
  const cfg = `<script>window.GELANDE_EDITION=window.GELANDE_EDITION||${JSON.stringify(edition)};window.GELANDE_STORE=${JSON.stringify(STORE)};</script>`;
  // importmap より前に置く（ゲームの本体より先に決まっているように）
  const i = html.indexOf('<script type="importmap">');
  if (i < 0) throw new Error('importmap が見つかりません');
  return html.slice(0, i) + cfg + '\n' + html.slice(i);
}

function offline(html) {
  if (!html.includes(THREE_CDN)) throw new Error('three.js の CDN の URL が見つかりません');
  html = html.split(THREE_CDN).join('./vendor/three/');
  if (!FONT_LINKS.test(html)) throw new Error('Google Fonts の link が見つかりません');
  html = html.replace(FONT_LINKS, '<link rel="stylesheet" href="./fonts/fonts.css">');
  if (/https:\/\/(cdn\.jsdelivr|fonts\.g)/.test(html)) throw new Error('外部の読み込みが残っています');
  return html;
}

function copyThree(out) {
  const src = path.join(NM, 'three');
  const dst = path.join(out, 'vendor/three');
  fs.mkdirSync(path.join(dst, 'build'), { recursive: true });
  fs.copyFileSync(path.join(src, 'build/three.module.js'), path.join(dst, 'build/three.module.js'));
  for (const d of THREE_DIRS) copyDir(path.join(src, d), path.join(dst, d), f => f.endsWith('.js'));
  fs.copyFileSync(path.join(src, 'LICENSE'), path.join(dst, 'LICENSE'));
}

function copyFonts(out) {
  const dst = path.join(out, 'fonts');
  fs.mkdirSync(path.join(dst, 'files'), { recursive: true });
  let css = '/* Zen Kaku Gothic New・Barlow Semi Condensed・BIZ UDP/UD ゴシック・クレー One・油性マジック・DotGothic16（SIL Open Font License 1.1、@fontsource より） */\n';
  for (const [name, weights] of FONTS) {
    const base = path.join(NM, '@fontsource', name);
    for (const w of weights) {
      let c = fs.readFileSync(path.join(base, `${w}.css`), 'utf8');
      // woff2 だけ使う（どの Chromium・WebView でも読める）
      c = c.replace(/,\s*url\([^)]*\.woff\) format\('woff'\)/g, '');
      for (const m of c.matchAll(/url\(\.\/files\/([^)]+\.woff2)\)/g)) fs.copyFileSync(path.join(base, 'files', m[1]), path.join(dst, 'files', m[1]));
      css += c + '\n';
    }
    fs.copyFileSync(path.join(base, 'LICENSE'), path.join(dst, `LICENSE-${name}.txt`));
  }
  fs.writeFileSync(path.join(dst, 'fonts.css'), css);
}

async function build(name) {
  const t = TARGETS[name]; if (!t) throw new Error('不明なビルド：' + name);
  const out = path.join(DIST, name); rmrf(out); fs.mkdirSync(out, { recursive: true });
  let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  html = inject(html, t.edition);
  if (t.offline) html = offline(html);
  const min = await minify(html, {
    collapseWhitespace: true, conservativeCollapse: true, removeComments: true,
    minifyCSS: true, minifyJS: { module: false, compress: { passes: 1 }, mangle: true }, processScripts: ['importmap'],
  });
  fs.writeFileSync(path.join(out, 'index.html'), min);
  copyDir(path.join(ROOT, 'audio/m4a'), path.join(out, 'audio/m4a'), f => f.endsWith('.m4a'));
  if (t.offline) { copyThree(out); copyFonts(out); }
  const size = fs.statSync(path.join(out, 'index.html')).size;
  console.log(`${name}: ${t.edition} / index.html ${(size / 1024).toFixed(0)} KB → ${path.relative(ROOT, out)}`);
}

const arg = process.argv[2] || 'all';
for (const n of arg === 'all' ? Object.keys(TARGETS) : [arg]) await build(n);
