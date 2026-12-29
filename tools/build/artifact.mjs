// claude.ai の試作ページ用に書き出す：node tools/build/artifact.mjs 出力先.html
// - 冒頭の長いコメント（版の記録）は外す。<head> が先頭から約 20 KB より後ろにあると、claude.ai の枠がページのスクリプトを全部止める（2026-12-29、α3 で発生）
// - BGM は同じ場所の audio/*.mp3 を読む
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = process.argv[2]; if (!out) { console.error('出力先を指定してください'); process.exit(1); }
let t = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'); t = t.slice(t.indexOf('<!doctype html>'));
const i = t.indexOf('<!--'), h = t.indexOf('<html'); if (i >= 0 && i < h) t = t.slice(0, i) + t.slice(t.indexOf('-->', i) + 3).trimStart();
const rep = (a, b) => { if (!t.includes(a)) throw new Error('見つかりません: ' + a); t = t.replace(a, b); };
rep("(global.BGM_BASE || 'audio/m4a/') + file + '.m4a'", "'audio/' + file + '.mp3'");
const desc = 'スキー場を経営するシミュレーションゲームの試作版。天気図を読んで夜の圧雪の時刻を決め、翌朝に答え合わせをする。仕込んだ雪を自分で滑って確かめられる。索道・コース・施設・料金を決めて 121 日のシーズンを進める。2D と 3D のゲレンデが見える。タイクーン、経営ゲーム。';
t = t.replace(/<title>.*?<\/title>/, `<title>ゲレンデ支配人 Ver2</title>\n<meta name="claude:search" content="${desc}">`);
const at = Buffer.byteLength(t.slice(0, t.indexOf('<head'))); if (at > 8000) throw new Error('<head> が後ろすぎます: ' + at);
fs.writeFileSync(out, t); console.log(path.basename(out), Math.round(Buffer.byteLength(t) / 1024) + ' KB');
