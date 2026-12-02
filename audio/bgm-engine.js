/*!
 * ゲレンデ支配人 BGM エンジン v1.0
 * - 依存なし（Web Audio API のみ）。iPhone Safari / PC ブラウザ対応。
 * - 音源は window.BGM_DATA（bgm-data.js、base64 の m4a）から読む。オフラインで動く。
 *
 * 使い方（詳しくは 実装ガイド.md）
 *   BGM.unlock();                 // 最初のタップ／クリックの処理の中で 1 回呼ぶ（iPhone の制約）
 *   BGM.play('title');            // 場面の曲へ。今の曲の次の小節頭で切り替わる
 *   BGM.setMood(0.7);             // 通常営業（day）の緊張度 0〜1。資金の苦しさに連動させる
 *   BGM.setVolume(0.8); BGM.setMuted(true);
 *
 * 変更履歴
 *   v1.0  最初の版
 */
(function (global) {
  'use strict';

  // ---------------------------------------------------------------- 曲の定義（構成表.md と同じ）
  var SONGS = {
    title:      { file: '01_title',         bpm: 100, bars: 16, bpb: 4, loop: true  },
    day:        { layers: { base: '02_day_stem_base', fun: '02_day_stem_fun', tension: '02_day_stem_tension' },
                                            bpm: 92,  bars: 32, bpb: 4, loop: true  },
    plan:       { file: '03_plan',          bpm: 60,  bars: 24, bpb: 3, loop: true  },
    storm:      { file: '04_storm',         bpm: 56,  bars: 16, bpb: 4, loop: true  },
    night:      { file: '05_night',         bpm: 80,  bars: 16, bpb: 4, loop: true  },
    event:      { file: '06_event',         bpm: 112, bars: 8,  bpb: 4, loop: true  },
    resultGood: { file: '07_result_major',  bpm: 88,  bars: 16, bpb: 4, loop: false },
    resultBad:  { file: '07b_result_minor', bpm: 72,  bars: 16, bpb: 4, loop: false },
    green:      { file: '08_green',         bpm: 104, bars: 24, bpb: 4, loop: true  },
    rescue:     { file: '09_rescue',        bpm: 100, bars: 24, bpb: 4, loop: true  },
    closure:    { file: '10a_closure',      bpm: 48,  bars: 16, bpb: 4, loop: true  },
    reborn:     { file: '10b_reborn',       bpm: 84,  bars: 16, bpb: 4, loop: true  }
  };
  // テンポが大きく違う組み合わせはクロスフェードでつなぐ（構成表：02 と 04）
  var CROSSFADE_PAIRS = [['day', 'storm']];

  var DEFAULT_FADE_OUT = 1.0;   // 通常の切り替え：前の曲の残響を 1 秒で消す
  var CROSSFADE_TIME = 2.0;     // 02↔04 のクロスフェード時間
  var MOOD_TIME = 1.5;          // 緊張度が変わるときのなめらかさ（秒）
  var AAC_PRIMING = 2112;       // AAC エンコーダが先頭に入れる無音（44.1kHz 時のサンプル数）
  var LOOP_PAD = 0.5;           // ループ曲の前後に付けた「のりしろ」秒数（make_handoff.py と同じ値）

  var ctx = null, master = null;
  var volume = 1, muted = false, mood = 0;
  var cache = {};               // file -> Promise<AudioBuffer>
  var cur = null;               // 再生中の曲
  var reqId = 0;
  var listeners = {};

  function emit(type, detail) {
    (listeners[type] || []).forEach(function (fn) { try { fn(detail); } catch (e) { console.error(e); } });
  }

  // ---------------------------------------------------------------- AudioContext とロック解除
  function ensureCtx() {
    if (ctx) return ctx;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) throw new Error('この端末は Web Audio に対応していません');
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : volume;
    master.connect(ctx.destination);
    // 画面を離れたら止め、戻ったら再開する
    document.addEventListener('visibilitychange', function () {
      if (!ctx) return;
      if (document.hidden) ctx.suspend(); else if (!pausedByUser) ctx.resume();
    });
    return ctx;
  }

  var unlockBound = false;
  function unlock() {
    ensureCtx();
    if (ctx.state === 'suspended' && !pausedByUser) ctx.resume();
    // iPhone は「ユーザー操作の中で」再開しないと音が出ないため、念のため次の操作でも再開を試みる
    if (!unlockBound) {
      unlockBound = true;
      var h = function () { if (ctx && ctx.state === 'suspended' && !pausedByUser && !document.hidden) ctx.resume(); };
      ['pointerdown', 'touchend', 'keydown'].forEach(function (ev) { document.addEventListener(ev, h, true); });
    }
  }

  // ---------------------------------------------------------------- 読み込み（必要な曲だけデコード）
  function b64ToArrayBuffer(b64) {
    var bin = atob(b64), n = bin.length, u8 = new Uint8Array(n);
    for (var i = 0; i < n; i++) u8[i] = bin.charCodeAt(i);
    return u8.buffer;
  }

  function decode(file) {
    if (cache[file]) return cache[file];
    var data = global.BGM_DATA && global.BGM_DATA[file];
    if (!data) return Promise.reject(new Error('BGM_DATA に ' + file + ' がありません'));
    var song = songOfFile(file);
    var p = new Promise(function (resolve, reject) {
      // 古い Safari 向けにコールバック形式で呼ぶ
      ctx.decodeAudioData(b64ToArrayBuffer(data), resolve, reject);
    }).then(function (buf) {
      if (song.loop) smoothSeam(buf, song.bars * song.bpb * 60 / song.bpm);
      return buf;
    });
    cache[file] = p;
    p.catch(function () { delete cache[file]; });
    return p;
  }

  function filesOf(scene) {
    var s = SONGS[scene];
    return s.layers ? [s.layers.base, s.layers.fun, s.layers.tension] : [s.file];
  }

  // 使わなくなった曲のデコード結果を捨てる（iPhone のメモリ対策）。通常営業は常に残す。
  var keepExtra = {};
  function prune() {
    var keep = {};
    filesOf('day').forEach(function (f) { keep[f] = 1; });
    if (cur) filesOf(cur.scene).forEach(function (f) { keep[f] = 1; });
    Object.keys(keepExtra).forEach(function (f) { keep[f] = 1; });
    Object.keys(cache).forEach(function (f) { if (!keep[f]) delete cache[f]; });
  }

  function songOfFile(file) {
    for (var k in SONGS) {
      var s = SONGS[k];
      if (s.file === file) return s;
      if (s.layers) for (var l in s.layers) if (s.layers[l] === file) return s;
    }
    return { loop: false };
  }

  // ループ曲のループ開始位置（秒）＝ のりしろ ＋（ブラウザが残していれば）AAC の先頭無音
  function leadOf(buffer, loopLen) {
    var sr = buffer.sampleRate;
    var extra = buffer.length - Math.round((loopLen + 2 * LOOP_PAD) * sr);
    var priming = Math.round(AAC_PRIMING * sr / 44100);
    return LOOP_PAD + (extra >= priming - 2 ? priming / sr : 0);
  }

  // ループの継ぎ目をなめらかにする。
  // 後ろののりしろ（ループの末尾から途切れずに続いている「ループの頭」）から、本来のループの頭へ
  // 約 23ms かけて混ぜ替える。圧縮の誤差で末尾と頭がわずかに食い違っても段差が出ない。
  function smoothSeam(buffer, loopLen) {
    if (buffer.__bgmSmoothed) return;
    var sr = buffer.sampleRate;
    var a = Math.round(leadOf(buffer, loopLen) * sr);
    var b = a + Math.round(loopLen * sr);
    var n = Math.min(Math.round(0.023 * sr), buffer.length - b);
    for (var c = 0; c < buffer.numberOfChannels; c++) {
      var x = buffer.getChannelData(c);
      for (var i = 0; i < n; i++) {
        var w = i / n;
        x[a + i] = x[b + i] * (1 - w) + x[a + i] * w;
      }
    }
    buffer.__bgmSmoothed = true;
  }

  // ---------------------------------------------------------------- 再生
  function layerGain(name) {
    if (name === 'tension') return mood;
    if (name === 'fun') return 1 - 0.65 * mood;   // 苦しい時期は楽しさの層を少し引く
    return 1;
  }

  function startVoice(scene, buffers, when, fadeIn, opts) {
    var song = SONGS[scene];
    var loopLen = song.bars * song.bpb * 60 / song.bpm;
    var bus = ctx.createGain();
    bus.connect(master);
    if (fadeIn > 0.05) {
      bus.gain.setValueAtTime(0, when);
      bus.gain.linearRampToValueAtTime(1, when + fadeIn);
    }
    var names = song.layers ? ['base', 'fun', 'tension'] : ['main'];
    var voice = { scene: scene, song: song, bus: bus, nodes: [], t0: when, loopLen: loopLen,
                  barSec: song.bpb * 60 / song.bpm, beatSec: 60 / song.bpm, stopped: false };
    buffers.forEach(function (buf, i) {
      var src = ctx.createBufferSource();
      src.buffer = buf;
      var g = ctx.createGain();
      g.gain.value = layerGain(names[i]);
      src.connect(g); g.connect(bus);
      var offset = 0;
      if (song.loop) {
        offset = leadOf(buf, loopLen);
        src.loop = true;
        src.loopStart = offset;
        src.loopEnd = offset + loopLen;
      }
      src.start(when, offset);
      voice.nodes.push({ name: names[i], src: src, gain: g });
    });
    if (!song.loop) {
      voice.nodes[0].src.onended = function () {
        if (cur === voice) { cur = null; emit('end', { scene: scene }); if (opts.onEnd) opts.onEnd(scene); }
      };
    }
    return voice;
  }

  function stopVoice(v, when, fade) {
    if (!v || v.stopped) return;
    v.stopped = true;
    var g = v.bus.gain;
    g.cancelScheduledValues(when);
    g.setTargetAtTime(0, when, Math.max(0.01, fade / 4));
    v.nodes.forEach(function (n) {
      n.src.onended = null;
      try { n.src.stop(when + fade + 0.3); } catch (e) { /* 既に止まっている */ }
    });
    setTimeout(function () { try { v.bus.disconnect(); } catch (e) {} },
               Math.max(0, (when + fade + 0.5 - ctx.currentTime) * 1000));
  }

  // 今の曲の、t 以降で最初の小節頭
  function nextBar(v, t) {
    if (t <= v.t0) return v.t0;
    var n = Math.ceil((t - v.t0) / v.barSec - 1e-6);
    return v.t0 + n * v.barSec;
  }

  function isCrossfade(a, b) {
    return CROSSFADE_PAIRS.some(function (p) { return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); });
  }

  /**
   * 場面の曲を流す。
   * opts.immediate  true なら小節頭を待たずにすぐ切り替える
   * opts.fade       フェード秒数を指定する（省略時は通常 1 秒、02↔04 は 2 秒のクロスフェード）
   * opts.restart    同じ曲でも頭から流し直す
   * opts.onEnd      一回ものの曲（resultGood / resultBad）が終わったときに呼ばれる
   */
  function play(scene, opts) {
    opts = opts || {};
    if (!SONGS[scene]) return Promise.reject(new Error('未知の場面: ' + scene));
    ensureCtx();
    if (cur && cur.scene === scene && !opts.restart) return Promise.resolve();
    var req = ++reqId;
    return Promise.all(filesOf(scene).map(decode)).then(function (buffers) {
      if (req !== reqId) return;                         // 後から別の曲が指定された
      var now = ctx.currentTime, lead = 0.08;
      var when = now + lead;
      if (cur && cur.song.loop && !opts.immediate) when = nextBar(cur, now + lead);
      var xf = cur && isCrossfade(cur.scene, scene);
      var fade = opts.fade != null ? opts.fade : (xf ? CROSSFADE_TIME : DEFAULT_FADE_OUT);
      var prev = cur;
      if (prev) stopVoice(prev, when, fade);
      cur = startVoice(scene, buffers, when, xf ? fade : 0, opts);
      emit('change', { scene: scene, from: prev ? prev.scene : null, at: when, crossfade: !!xf });
      setTimeout(prune, Math.max(0, (when + fade + 1 - ctx.currentTime) * 1000));
    });
  }

  function stop(fade) {
    reqId++;
    if (!ctx || !cur) return;
    stopVoice(cur, ctx.currentTime + 0.02, fade == null ? DEFAULT_FADE_OUT : fade);
    var s = cur.scene; cur = null;
    emit('change', { scene: null, from: s });
  }

  // 先に読み込んでおく（場面が変わりそうなときに呼ぶと切り替えが速い）
  function preload(scenes) {
    ensureCtx();
    [].concat(scenes).forEach(function (sc) {
      filesOf(sc).forEach(function (f) { keepExtra[f] = 1; decode(f); });
    });
  }

  // 通常営業（day）の緊張度。0 = 平常、1 = 破産寸前。曲の途中でもなめらかに変わる。
  function setMood(x) {
    mood = Math.max(0, Math.min(1, +x || 0));
    if (!ctx || !cur || !cur.song.layers) return;
    var t = ctx.currentTime;
    cur.nodes.forEach(function (n) {
      n.gain.gain.cancelScheduledValues(t);
      n.gain.gain.setTargetAtTime(layerGain(n.name), t, MOOD_TIME / 3);
    });
  }

  function applyMaster() {
    if (!ctx) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.05);
  }
  function setVolume(v) { volume = Math.max(0, Math.min(1, +v)); applyMaster(); }
  function setMuted(m) { muted = !!m; applyMaster(); }

  var pausedByUser = false;
  function pause() { pausedByUser = true; if (ctx) ctx.suspend(); }
  function resume() { pausedByUser = false; if (ctx && !document.hidden) ctx.resume(); }

  // 再生位置（小節・拍は 1 始まり）
  function getState() {
    if (!ctx || !cur) return { scene: null, mood: mood, ctxState: ctx ? ctx.state : 'none' };
    var e = ctx.currentTime - cur.t0;
    if (e < 0) return { scene: cur.scene, bar: 0, beat: 0, mood: mood, ctxState: ctx.state };
    var pos = cur.song.loop ? e % cur.loopLen : e;
    return { scene: cur.scene, bar: Math.floor(pos / cur.barSec) + 1,
             beat: Math.floor((pos % cur.barSec) / cur.beatSec) + 1,
             seconds: pos, mood: mood, ctxState: ctx.state };
  }

  function on(type, fn) { (listeners[type] = listeners[type] || []).push(fn); }

  global.BGM = {
    SONGS: SONGS, unlock: unlock, play: play, stop: stop, preload: preload,
    setMood: setMood, setVolume: setVolume, setMuted: setMuted,
    pause: pause, resume: resume, getState: getState, on: on,
    _debug: { leadOf: leadOf, smoothSeam: smoothSeam, decode: decode, ctx: function () { return ctx; } }
  };
})(window);
