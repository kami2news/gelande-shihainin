// tools/build/dist/mobile（node build.mjs mobile の成果物）を assets/game に写す
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(HERE, '../../tools/build/dist/mobile');
const dst = path.resolve(HERE, '../assets/game');
if (!fs.existsSync(path.join(src, 'index.html'))) { console.error('先に tools/build で `node build.mjs mobile` を実行してください'); process.exit(1); }
fs.rmSync(dst, { recursive: true, force: true });
fs.cpSync(src, dst, { recursive: true });
// pubspec.yaml の assets に載っていないフォルダがあれば知らせる（Flutter はフォルダの中の下の階層までは拾わない）
const pub = fs.readFileSync(path.resolve(HERE, '../pubspec.yaml'), 'utf8');
const miss = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (!e.isDirectory()) continue; const p = path.join(d, e.name); const rel = path.relative(path.resolve(HERE, '..'), p).split(path.sep).join('/') + '/'; if (fs.readdirSync(p).some(f => fs.statSync(path.join(p, f)).isFile()) && !pub.includes(rel)) miss.push(rel); walk(p); } })(dst);
console.log('ゲームを assets/game に写しました' + (miss.length ? '\npubspec.yaml に足してください：\n' + miss.map(m => '    - ' + m).join('\n') : ''));
