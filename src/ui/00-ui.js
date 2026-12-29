/* ===== UI: 画面描画・操作・山の眺め ===== */
const KEY = 'gelande-shihainin-v2';
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mkN = n => n <= 3 ? n : n === 4 ? 2 : 3;   // 選ぶ札の列の数（端に余りの罫線が出ないように）
const rngFill = () => document.querySelectorAll('input[type=range]').forEach(e => { const a = +e.min || 0, b = e.max === '' ? 100 : +e.max; e.style.setProperty('--fill', ((e.value - a) / (b - a || 1) * 100).toFixed(1) + '%'); });   // つまみの左側を塗る
document.addEventListener('input', e => { if (e.target && e.target.type === 'range') rngFill(); });
const fmtM = m => { const a = Math.abs(m), sg = m < 0 ? '−' : ''; return a >= 10000 ? sg + (a / 10000).toFixed(2) + ' 億円' : sg + nf(a) + ' 万円'; };
const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const darkMQ = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
function isDark() { const t = document.documentElement.getAttribute('data-theme'); if (t) return t === 'dark'; return !!(darkMQ && darkMQ.matches); }

let S = null, playing = false, speed = 15, tab = 'ops', resume = false, acc = 0;
const STEP = { 300: 300000, 60: 60000, 30: 30000, 15: 15000, 10: 10000, 5: 5000 };  // キー＝1 日あたりの秒数

/* ---------- 保存 ---------- */
function save() { if (S && S.demo) return; try { if (S) S.seen = Date.now(); localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } gSync(); deskPersist(); }
/* v94 PC 版（Electron）：セーブをファイルにも書く（Steam クラウドで同期できるように）。起動時、ブラウザ側が空ならファイルから戻す */
let deskT = 0;
function deskPersist() { const d = window.gelandeDesktop; if (!d || !S) return; clearTimeout(deskT); deskT = setTimeout(() => { try { d.persist(JSON.stringify(saveBundle())); } catch (e) { } }, 1500); }
(function deskRestore() {
  const d = window.gelandeDesktop; if (!d) return;
  try { if (localStorage.getItem(KEY)) return; const t = d.restore(); if (!t) return; const b = JSON.parse(t); if (!b || b.kind !== 'gelande-save' || !b.S) return;
    localStorage.setItem(KEY, JSON.stringify(b.S)); if (b.G) localStorage.setItem('gelande-group', JSON.stringify(b.G)); if (b.ach) localStorage.setItem('gelande-ach', JSON.stringify(b.ach)); if (b.rec) localStorage.setItem('gelande-rec', JSON.stringify(b.rec)); } catch (e) { }
})();
