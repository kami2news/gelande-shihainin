/* ================= 音（効果音は合成、BGMは埋め込みの曲を BGM エンジンで鳴らす） ================= */
const SND = (() => {
  let ctx = null, unlocked = false;
  const st = (() => { try { const v = JSON.parse(localStorage.getItem('gelande-snd')); if (v) return { sfx: v.sfx !== false, bgm: v.bgm !== false, vol: v.vol == null ? 0.6 : clamp(+v.vol, 0, 1) }; } catch (e) { } return { sfx: true, bgm: true, vol: 0.6 }; })();
  const keep = () => { try { localStorage.setItem('gelande-snd', JSON.stringify(st)); } catch (e) { } };
  const AC = window.AudioContext || window.webkitAudioContext;
  function tone(f, t0, d, o) {
    o = o || {}; const c = ctx, os = c.createOscillator(), g = c.createGain(), v = (o.v == null ? 0.07 : o.v);
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, c.currentTime + t0); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, c.currentTime + t0 + d);
    g.gain.setValueAtTime(0.0001, c.currentTime + t0); g.gain.exponentialRampToValueAtTime(v, c.currentTime + t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + d);
    os.connect(g); g.connect(c.destination); os.start(c.currentTime + t0); os.stop(c.currentTime + t0 + d + 0.05);
  }
  // 物の音：雑音を帯で絞って、鋼板・つまみ・背表紙・紙の音にする
  let NB = null; function hiss(t0, d, f, q, v, to) { const c = ctx; if (!NB) { NB = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = NB.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + t0; s.buffer = NB; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(.02, d * .2)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(g); g.connect(c.destination); s.start(t, Math.random() * .5, d + .05); }
  const SET = {
    relay: () => { hiss(0, .03, 2400, 1.2, .16); tone(170, 0, .06, { type: 'square', v: .05, to: 90 }); hiss(.07, .05, 900, 2, .2); tone(95, .07, .1, { type: 'sine', v: .16, to: 60 }); },
    knob: () => { hiss(0, .016, 3200, 2, .15); tone(240, 0, .02, { type: 'square', v: .04, to: 140 }); hiss(.045, .02, 1700, 2, .1); },
    push: () => { hiss(0, .02, 1500, 1.5, .14); hiss(.09, .025, 2300, 1.5, .1); },
    file: () => { hiss(0, .16, 700, .8, .1, 1900); hiss(.13, .04, 420, 1.2, .16); },
    paper: () => { hiss(0, .2, 3800, .6, .05, 2200); },
    tear: () => { hiss(0, .22, 2600, .7, .08, 5200); },
    tap: () => tone(660, 0, 0.05, { type: 'triangle', v: 0.03 }),
    flap: () => { for (let i = 0; i < 5; i++) tone(1500 - i * 90, i * 0.034, 0.014, { type: 'square', v: 0.016, to: 600 }); },
    stamp: () => { tone(130, 0, 0.13, { type: 'sine', v: 0.26, to: 58 }); tone(340, 0, 0.03, { type: 'square', v: 0.03, to: 120 }); },
    done: () => { tone(310, 0, 0.05, { type: 'square', v: 0.035, to: 190 }); tone(1900, 0, 0.12, { type: 'triangle', v: 0.03 }); tone(310, 0.24, 0.05, { type: 'square', v: 0.035, to: 190 }); tone(1900, 0.24, 0.16, { type: 'triangle', v: 0.03 }); },
    radio: () => { for (let i = 0; i < 9; i++) tone(900 + (i * 733) % 2100, i * 0.011, 0.014, { type: 'sawtooth', v: 0.018 }); tone(1040, 0.13, 0.09, { type: 'sine', v: 0.05 }); },
    chime: () => { [[659, 0], [523, 0.42], [587, 0.84], [392, 1.26]].forEach(([f, t]) => { tone(f, t, 0.75, { type: 'sine', v: 0.07 }); tone(f * 2, t, 0.4, { type: 'sine', v: 0.018 }); }); },
    build: () => { tone(392, 0, 0.1, { type: 'triangle' }); tone(523, 0.09, 0.16, { type: 'triangle' }); },
    coin: () => { tone(880, 0, 0.08, { type: 'square', v: 0.03 }); tone(1175, 0.07, 0.16, { type: 'square', v: 0.03 }); },
    bad: () => tone(220, 0, 0.22, { type: 'sawtooth', v: 0.04, to: 150 }),
    event: () => { tone(784, 0, 0.18); tone(988, 0.16, 0.3); },
    start: () => { tone(392, 0, 0.12, { type: 'triangle' }); tone(523, 0.11, 0.12, { type: 'triangle' }); tone(659, 0.22, 0.12, { type: 'triangle' }); tone(784, 0.33, 0.32, { type: 'triangle' }); },
    end: () => { tone(523, 0, 0.16); tone(659, 0.15, 0.16); tone(784, 0.3, 0.16); tone(1047, 0.45, 0.4); },
    ach: () => { tone(1047, 0, 0.1, { type: 'triangle' }); tone(1568, 0.09, 0.3, { type: 'triangle' }); },
    over: () => { tone(392, 0, 0.25, { type: 'sine', to: 330 }); tone(294, 0.25, 0.3, { type: 'sine', to: 247 }); tone(196, 0.55, 0.6, { type: 'sine', to: 150 }); }
  };
  function play(n) { if (!st.sfx || !AC) return; try { if (!ctx) ctx = new AC(); if (ctx.state === 'suspended') ctx.resume(); if (SET[n]) SET[n](); } catch (e) { } }
  const B = () => window.BGM || null;
  function applyBgm() { const b = B(); if (!b) return; try { b.setVolume(st.vol); b.setMuted(!st.bgm); } catch (e) { } }
  // iPhone はユーザー操作の中でしか音を出せないので、最初のタップ／キーで BGM のロックを解く
  const unlock = () => { if (unlocked) return; const b = B(); if (!b) return; unlocked = true; try { b.unlock(); } catch (e) { } applyBgm(); bgmTick(); };
  document.addEventListener('pointerdown', unlock, { capture: true });
  document.addEventListener('keydown', unlock, { capture: true });
  return {
    play, st, applyBgm, isUnlocked: () => unlocked,
    toggle(k) { st[k] = !st[k]; keep(); if (k === 'bgm') applyBgm(); if (k === 'sfx' && st.sfx) play('tap'); },
    setVol(v) { st.vol = clamp(v, 0, 1); keep(); applyBgm(); }
  };
})();
/* ---------- BGM：いまの場面から流す曲を決める（0.4 秒ごとに見直す。切り替えはエンジンが小節頭で行う） ----------
   タイトル → 開業準備・オフ（plan）→ 通常営業（day、資金が破産ラインに近いほど緊張の層が入る）
   吹雪（storm）・ナイター（night、1 日 30 秒以上の速さのとき）・判断を迫る出来事（event）・再生モード（rescue）
   シーズン終了は好成績／低迷の一回もの → 終わったら plan。閉鎖は closure、再生成功・10 シーズン完走は reborn。 */
/* 曲の切り替え方（雑にならないように）
   ・場面の判定がしばらく続いてから切り替える（出来事は 2.5 秒、ほかは 4 秒）。一度流した曲は最低 12 秒は続ける
   ・吹雪はその日の天気で決め、ナイターは夜が 25 秒以上続くときだけ（速い設定では夜を流さない）
   ・近い曲どうし（通常営業↔吹雪・再生）は重ねて入れ替え、それ以外は今の曲を 2 秒かけて消し、少し間をおいて次の曲を頭から
   ・閉鎖・シーズン終了などの節目は待たずに切り替える */
const BGMS = { want: null, end: null, endKey: '', cur: null, since: 0, cand: null, candT: 0, gap: 0 };
const BGM_NEAR = [['day', 'storm'], ['day', 'rescue'], ['storm', 'rescue']];
function bgmNight() {
  if (!S || lvOf(S, 'lights') <= 0 || typeof SCN === 'undefined' || SCN.hv == null) return false;
  const [h0, h1] = dayWin(); let h = SCN.hv < h0 - 2 ? SCN.hv + 24 : SCN.hv; const nEnd = Math.min(h1, 22.5);
  if (h < 17.5 || h >= nEnd) return false;
  return (nEnd - h) / (h1 - h0) * STEP[speed] >= 25000 || BGMS.cur === 'night';   // 夜が 25 秒以上続くときだけ（流れ始めたら夜の間は続ける）
}
function bgmScene() {
  if (!S || !$('start').hidden) return ['title', 1];
  if (S.phase === 'over') return ['closure', 2];
  if (S.phase === 'end') return [BGMS.end || 'plan', 1];
  if (S.phase === 'pre' || S.phase === 'gend') return ['plan', 1];
  if (S.phase === 'green') return ['green', 1];
  if (S.pendingEvent && modalOpen()) return ['event', 0];
  const base = S.mode === 'rescue' && S.season <= 3 && S.debt > 0 ? 'rescue' : 'day';
  if (curWeather() === 'blizzard' && S.last && S.last.open !== undefined) return ['storm', 0];
  if (bgmNight()) return ['night', 0];
  return [base, 0];
}
// 実際に曲を変える：近い曲は重ねて、遠い曲はいったん消して間をおいてから
function bgmGo(sc, opts) {
  const b = window.BGM; if (!b) return; const from = BGMS.cur; BGMS.cur = sc; BGMS.since = performance.now(); clearTimeout(BGMS.gap);
  if (opts && opts.now) { b.play(sc, opts.play); return; }
  if (!from || BGM_NEAR.some(p => (p[0] === from && p[1] === sc) || (p[1] === from && p[0] === sc))) { b.play(sc, from ? { fade: 3 } : undefined); return; }
  b.stop(2); BGMS.gap = setTimeout(() => { if (BGMS.cur === sc) b.play(sc, { immediate: true, restart: true }); }, 2600);
}
function bgmTick() {
  const b = window.BGM; if (!b || !SND.isUnlocked()) return;
  try {
    if (S && S.phase === 'season') {
      const perDay = S.day > 0 ? S.stats.cost / S.day : 200, room = S.money - dfOf(S).bk;
      b.setMood(clamp(1 - room / Math.max(1, perDay * 30), 0, 1)); // 破産ラインまでの余裕が 1 か月分の費用を切ると緊張が入り始める
      const len = seasonLength(S);
      if (S.forecast && S.forecast.slice(0, 3).some(f => f && f.w === 'blizzard')) b.preload('storm');
      if (S.last && S.last.open && lvOf(S, 'lights') > 0) b.preload('night');
      if (S.day >= len - 5) b.preload(['resultGood', 'resultBad']);
    }
    let [sc, pri] = bgmScene(); const now = performance.now(), ph = S ? S.phase : 'title';
    if (ph !== BGMS.ph) { BGMS.ph = ph; BGMS.phT = now; } if (now - (BGMS.phT || 0) < 1500 && pri < 1) pri = 1;   // 開幕などの区切りの直後は待たずに切り替える
    BGMS.want = sc;
    if (sc === BGMS.cur) { BGMS.cand = null; return; }
    if (pri >= 1) { BGMS.cand = null; bgmGo(sc, pri >= 2 ? { now: true, play: { immediate: true } } : null); return; }   // 節目は待たない
    if (BGMS.cand !== sc) { BGMS.cand = sc; BGMS.candT = now; return; }
    const settle = sc === 'event' ? 2500 : 4000, dwell = BGMS.cur === 'event' || BGMS.cur === 'night' ? 0 : 12000;
    if (now - BGMS.candT >= settle && now - BGMS.since >= dwell) { BGMS.cand = null; bgmGo(sc); }
  } catch (e) { }
}
// シーズン終了の曲：好成績（A・S）か低迷か。再生モードの目標達成と 10 シーズン完走は reborn
function bgmSeasonEnd(r, ten) {
  const b = window.BGM; if (!b || !SND.isUnlocked() || !r) return;
  const key = S.season + '|' + S.phase; if (BGMS.endKey === key) return; BGMS.endKey = key;
  if ((r.scn && r.scn.ok) || ten) { BGMS.end = 'reborn'; BGMS.want = 'reborn'; bgmGo('reborn'); return; }
  const sc = r.rank === 'S' || r.rank === 'A' ? 'resultGood' : 'resultBad';
  BGMS.end = sc; BGMS.want = sc;
  // 結果の曲は一回もの：前の曲を 1.5 秒で消してから頭から。終わったら少し余韻をおいて計画の曲へ
  bgmGo(sc, { now: true, play: { immediate: true, fade: 1.5, onEnd: () => { if (BGMS.end === sc) setTimeout(() => { if (BGMS.end === sc) { BGMS.end = 'plan'; bgmTick(); } }, 2500); } } });
}
setInterval(bgmTick, 400);
document.addEventListener('input', e => { if (e.target && e.target.id === 'bgmVol') { SND.setVol(+e.target.value / 100); const o = $('bgmVolO'); if (o) o.textContent = e.target.value + '%'; } });
const sfx = n => SND.play(n);
function refreshSndBtn() { }
let toastT = 0;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2400); }

/* ---------- 天気アイコン ---------- */
function wxIcon(w, sz) {
  sz = sz || 22;
  const cloud = '<path d="M7 18h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.2 9.2 4.4 4.4 0 0 0 7 18z"/>';
  const sun = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map(a => { const d = a * Math.PI / 180; return `<line x1="${(cx + Math.cos(d) * (r + 2)).toFixed(1)}" y1="${(cy + Math.sin(d) * (r + 2)).toFixed(1)}" x2="${(cx + Math.cos(d) * (r + 4)).toFixed(1)}" y2="${(cy + Math.sin(d) * (r + 4)).toFixed(1)}"/>`; }).join('');
  let inner = '';
  if (w === 'clear') inner = sun(12, 12, 4.5);
  else if (w === 'fine') inner = sun(8, 8, 3) + '<path d="M9 20h9a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 9.4 13.4 3.3 3.3 0 0 0 9 20z"/>';
  else if (w === 'cloudy') inner = cloud;
  else if (w === 'snow') inner = cloud + '<path d="M9 21v.01M13 22v.01M17 21v.01" stroke-width="2.4"/>';
  else if (w === 'blizzard') inner = cloud + '<path d="M3 21h9M8 23.4h11M15 21h5"/>';
  else if (w === 'rain') inner = cloud + '<path d="M9 20.5l-1 2.5M13 20.5l-1 2.5M17 20.5l-1 2.5"/>';
  return `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

