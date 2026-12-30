// src/ の部品を並べて index.html を組み立てる（並び順は src/parts.json）
//   node tools/build/assemble.mjs          … index.html を書き出す
//   node tools/build/assemble.mjs --check  … index.html が src/ と一致しているかだけ見る
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), SRC = path.join(ROOT, 'src');
const out = JSON.parse(fs.readFileSync(path.join(SRC, 'parts.json'), 'utf8')).map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('')
  // src/assets/desk の画像と書体は desk:名前 で書いておき、ここで埋め込む（1 か所につき 1 回だけ書く）
  .replace(/desk:([\w-]+\.(webp|woff2))/g, (_, f, x) => `data:${x === 'webp' ? 'image/webp' : 'font/woff2'};base64,` + fs.readFileSync(path.join(SRC, 'assets/desk', f)).toString('base64'));
const dst = path.join(ROOT, 'index.html');
if (process.argv.includes('--check')) { const ok = fs.readFileSync(dst, 'utf8') === out; console.log(ok ? '一致' : '不一致：src/ を直したら node tools/build/assemble.mjs を実行'); process.exit(ok ? 0 : 1); }
fs.writeFileSync(dst, out); console.log(`index.html ${(out.length / 1024).toFixed(0)} KB`);
