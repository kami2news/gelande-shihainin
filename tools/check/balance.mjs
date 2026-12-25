// 難易度の計測を Node で（ブラウザ不要）。FILE=古い index.html を渡すと比べられる
//   node tools/check/balance.mjs [古い index.html]   SEEDS=3 POLS=idle,lift DIFFS=easy,normal,hard,real NP=fuke|yoi|ake|crew|best
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { load } from './engine.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), E = load(process.argv[2]), NP = process.env.NP;
const w = { __E: E, get __RNG() { return null; }, set __RNG(f) { E.setR(f); } };
if (NP && !process.argv[2]) { const a0 = E.advanceDay; E.advanceDay = s => { if (NP === 'best') { const N = E.nightOf(s); s.np.g = N ? E.bestShift(N) : 'fuke'; } else s.np.g = NP; return a0(s); }; }
const CFG = { diffs: (process.env.DIFFS || 'easy,normal,hard,real').split(','), pols: (process.env.POLS || 'idle,lift').split(','), seeds: +(process.env.SEEDS || 3) };
console.log(new Function('window', 'return (' + fs.readFileSync(path.join(HERE, '../balance/simcore.js'), 'utf8').trim().replace(/;$/, '') + ')')(w)(CFG));
