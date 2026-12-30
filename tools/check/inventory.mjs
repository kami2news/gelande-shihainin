// 中身の棚卸し：v96 にあったものが Ver2 に全部残っているかを突き合わせる。1 つでも欠けたら失敗
//   git show main:index.html > /tmp/v96.html && node tools/check/inventory.mjs /tmp/v96.html
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { load } from './engine.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), A = fs.readFileSync(process.argv[2], 'utf8'), B = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), a = load(process.argv[2]), b = load(); let bad = 0, n = 0;
const chk = (t, x, y) => { const m = [...new Set(x)].filter(k => !new Set(y).has(k)); n += new Set(x).size; if (m.length) bad += m.length; console.log(`${m.length ? '✗' : '○'} ${t}：${new Set(x).size} 個${m.length ? '　欠け → ' + m.join(', ') : ''}`); };
const all = (h, re) => [...h.matchAll(re)].map(m => m[1]);
// 1. データ（数値まで同じか）
const flat = (o, p = '') => o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => { if (typeof v === 'function') return [p + k + '()']; try { return flat(v, p + k + '.'); } catch (e) { return []; } }) : [p + '=' + JSON.stringify(o)];
const D = [['立地', 'LOCS'], ['施設', 'FAC'], ['索道の型式', 'LIFT_TYPES'], ['索道メーカー', 'LIFT_MAKERS'], ['研究', 'TECHS'], ['夏の事業', 'GREENS'], ['シナリオ', 'SCENARIOS'], ['大会', 'TOURNS'], ['スポンサー', 'SPONSORS'], ['施策', 'CAMPS'], ['夏の施策', 'GCAMPS'], ['商品開発', 'PRODS'], ['スタッフ', 'ROLES'], ['規模ランク', 'RANK_NAMES'], ['実績', 'ACH'], ['故障の種類', 'FAULTS'], ['レンタルの銘柄', 'RENT_BRANDS'], ['レンタルの品', 'RENT_ITEMS'], ['保険', 'INS'], ['市況', 'TRENDS'], ['山の拡張', 'EXPAND'], ['研修など', 'RPACTS'], ['立地の星', 'LSTARS'], ['施設の組み合わせ', 'SYN'], ['客層', 'SEGS'], ['コースの特色', 'CFEAT'], ['難易度', 'DIFF']];
D.forEach(([t, k]) => chk(t, flat(a[k]), flat(b[k])));
const ev = E => E.EVENTS.flatMap(e => [e.id, ...e.choices.map((c, i) => `${e.id}/${i}/${typeof c.label === 'function' ? 'fn' : c.label}`)]); chk('できごとと選択肢', ev(a), ev(b));
// 2. 画面と操作
chk('画面の部品（id）', all(A, /\bid="([A-Za-z][\w-]*)"/g), all(B, /\bid="([A-Za-z][\w-]*)"/g));
chk('ボタンの働き（data-act）', all(A, /data-act="([\w-]+)"/g), all(B, /data-act="([\w-]+)"/g));
chk('ボタンの処理', all(A, /\ba === '([\w-]+)'/g), all(B, /\ba === '([\w-]+)'/g));
chk('索道の操作', all(A, /data-do="(\w+)"/g), all(B, /data-do="(\w+)"/g)); chk('道具', all(A, /data-tab="(\w+)"/g), all(B, /data-tab="(\w+)"/g));
chk('道具の中の切り替え', all(A, /data-subs="([^"]+)"/g).flatMap(x => x.split('|').map(q => q.split(':')[1])), all(B, /data-subs="([^"]+)"/g).flatMap(x => x.split('|').map(q => q.split(':')[1])));
chk('営業の設定項目', all(A, /\{ grp: 'prm\w+', id: '(\w+)'/g), all(B, /\{ grp: 'prm\w+', id: '(\w+)'/g));
/* α11 で外した描画だけの関数：finishGrade（粒子と四隅の暗さ） */ chk('関数', all(A, /^\s*(?:async )?function (?!finishGrade\()(\w+)\(/gm), all(B, /^\s*(?:async )?function (\w+)\(/gm)); chk('保存の鍵', all(A, /'(gelande-[\w-]+)'/g), all(B, /'(gelande-[\w-]+)'/g));
console.log(bad ? `\n${bad} 個 欠けています` : `\n全部残っています（${n} 個を照合）`); process.exit(bad ? 1 : 0);
