// tools/build/dist/desktop（node build.mjs desktop の成果物）を app/ に写す
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(HERE, '../../tools/build/dist/desktop');
const dst = path.resolve(HERE, '../app');
if (!fs.existsSync(path.join(src, 'index.html'))) { console.error('先に tools/build で `node build.mjs desktop` を実行してください'); process.exit(1); }
fs.rmSync(dst, { recursive: true, force: true });
fs.cpSync(src, dst, { recursive: true });
console.log('ゲームを app/ に写しました');
