// 次の案の 1 枚。本体（src/）には触らず、組み上がった index.html に上から重ねて撮る
const {chromium}=require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');
const rp=(t,a,b)=>{if(!t.includes(a))throw new Error('なし '+a.slice(0,50));return t.replace(a,()=>b)};
let SRC=fs.readFileSync('/home/claude/gelande-shihainin/index.html','utf8');
SRC=rp(SRC,"function drawCloud(c, x, y, s, kind) {",`function drawCloud(c, x, y, s, kind) { const u = s * 1.1, C = kind === 'rain' ? ['#a9b7c4','#8fa0b0'] : kind === 'blizzard' ? ['#dfe7ee','#c3d0dc'] : ['#ffffff','#e3eef8']; const g = c.createLinearGradient(0, y - 18 * u, 0, y + 8 * u); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); c.save(); c.globalAlpha = kind === 'snow' ? .7 : .94; c.fillStyle = g; c.beginPath(); c.moveTo(x - 26 * u, y + 7 * u); c.bezierCurveTo(x - 38 * u, y + 7 * u, x - 38 * u, y - 5 * u, x - 25 * u, y - 5 * u); c.bezierCurveTo(x - 22 * u, y - 16 * u, x - 6 * u, y - 20 * u, x + 1 * u, y - 10 * u); c.bezierCurveTo(x + 8 * u, y - 17 * u, x + 21 * u, y - 12 * u, x + 21 * u, y - 3 * u); c.bezierCurveTo(x + 34 * u, y - 5 * u, x + 36 * u, y + 7 * u, x + 25 * u, y + 7 * u); c.closePath(); c.fill(); c.restore(); return;`);
SRC=rp(SRC,"fine: ['#7fb5e6', '#dcebf6'], cloudy: ['#a3b2bf', '#d6dde3'], snow: ['#b2bdc7', '#dfe5ea']","fine: ['#5ba7e8', '#e2f1fc'], cloudy: ['#8fb0ca', '#e2ecf4'], snow: ['#8bb0ce', '#e6f0f8']");
SRC=rp(SRC,"c.fillStyle = gg2; c.fillRect(-PAD, -400, W + 2 * PAD, H + 600); }","c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = gg2; c.fillRect(-PAD, -400, W + 2 * PAD, H + 600); c.fillRect(-PAD, -400, W + 2 * PAD, H + 600); c.restore(); }");
SRC=rp(SRC,"else if (nightT > 0) { c.fillStyle = `rgba(12,20,50,${(0.52 * nightT).toFixed(2)})`; c.fillRect(-PAD, -400, W + 2 * PAD, H + 600); }","else if (nightT > 0) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(58,92,158,${(0.92 * nightT).toFixed(2)})`; c.fillRect(-PAD, -400, W + 2 * PAD, H + 600); c.restore(); }");
SRC=rp(SRC,"x: i * 140 + 30, y: 22 + (i % 3) * 20","x: [440, 575, 205, 310, 505, 640][i], y: [22, 34, 30, 14, 12, 58][i]");

// 描き直し：関数を差し替え、drawScene の中は文字列で直す
const ART=fs.readFileSync('/home/claude/work/nx/art.js','utf8');
SRC=rp(SRC,"function paintTree(g, t, o) {","function paintTree(g, t, o) { return paintTree0(g, t, o); }\nfunction paintTree0(g, t, o) {");
SRC=rp(SRC,"function paintBackdrop(g, o) {","function paintBackdrop(g, o) { return paintBackdrop0(g, o); }\nfunction paintBackdrop0(g, o) {");
SRC=rp(SRC,"/* ================= 起動 ================= */","/* ================= 起動 ================= */\n"+ART+"\n");
// コース：陰は右下に青く、道は白く
SRC=rp(SRC,"line(p, 0.8, 0.6); g.strokeStyle = o.summer ? 'rgba(20,50,20,.22)' : 'rgba(30,60,80,.24)'; g.lineWidth = lw + 5; g.stroke(); line(p, 0.4, 0.3); g.strokeStyle = o.summer ? 'rgba(20,50,20,.14)' : 'rgba(40,70,95,.18)'; g.lineWidth = lw + 2; g.stroke();","line(p, 1.3, 0.8); g.strokeStyle = o.summer ? 'rgba(20,50,20,.22)' : 'rgba(118,164,216,.42)'; g.lineWidth = lw + 1.6; g.stroke();");
SRC=rp(SRC,"g.strokeStyle = o.summer ? 'rgba(40,90,40,.12)' : 'rgba(110,145,180,.16)'","g.strokeStyle = o.summer ? 'rgba(40,90,40,.12)' : 'rgba(150,190,232,.16)'");
SRC=rp(SRC,"if (tr() < 0.35) return;","if (tr() < (o.summer ? 0.35 : 0.58)) return;");
SRC=rp(SRC,"c.strokeStyle = `rgba(190,210,228,${(0.15 + 0.5 * (1 - wearC(i))).toFixed(2)})`; c.lineWidth = 0.7;","c.strokeStyle = `rgba(176,206,236,${(0.10 + 0.35 * (1 - wearC(i))).toFixed(2)})`; c.lineWidth = 0.5;");
SRC=rp(SRC,"c.fillStyle = 'rgba(120,146,168,.55)'; c.beginPath(); c.ellipse(q[0] + o, q[1], 1.5, 0.8","c.fillStyle = 'rgba(140,180,224,.30)'; c.beginPath(); c.ellipse(q[0] + o, q[1], 1.5, 0.7");
// 索道：ふつうに動いているときは色の帯を出さない
SRC=rp(SRC,"c.globalAlpha = stk === 'stop' ? 0.28 : 0.42;","c.globalAlpha = stk === 'run' ? 0 : stk === 'stop' ? 0.28 : 0.42;");
SRC=rp(SRC,"'rgba(28,38,48,.85)'","'rgba(31,63,102,.80)'");
// 稜線の楕円の雪煙はやめる
SRC=rp(SRC,"if (sA > 0.3 && w !== 'blizzard') for (let k = 0; k < 14; k++)","if (0) for (let k = 0; k < 14; k++)");
// コースを少し広く、縁の木は減らす
SRC=rp(SRC,"gradeOf(i) === 'k' ? 8 : 10)","gradeOf(i) === 'k' ? 10.5 : 13)");
SRC=rp(SRC,"(o.summer ? 0.35 : 0.58)","(o.summer ? 0.35 : 0.74)");
// ナイター：夜の色を別の板に塗り、照明の届くコースと建物のまわりだけ抜いてから掛ける
{ const a=SRC.indexOf("else if (nightT > 0) { c.save();"),z=SRC.indexOf("\n",a);if(a<0)throw new Error('夜');
SRC=SRC.slice(0,a)+`else if (nightT > 0) { const n = window.__nv || (window.__nv = document.createElement('canvas')); if (n.width !== el.width || n.height !== el.height) { n.width = el.width; n.height = el.height; } const q = n.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, n.width, n.height); q.fillStyle = 'rgba(48,80,148,' + (0.95 * nightT).toFixed(2) + ')'; q.fillRect(0, 0, n.width, n.height);
    if (S.lv.lights > 0) { q.setTransform(sc, 0, 0, sc, ox, oy); q.save(); q.beginPath(); q.rect(-PAD, -50, W + 2 * PAD, GROUND + 52); q.clip(); q.globalCompositeOperation = 'destination-out'; q.lineJoin = q.lineCap = 'round'; for (let i = 0; i < Math.min(nC, S.lv.lights + 2); i++) { const p = CPs[i]; [[18, .07], [11, .10], [5, .16], [0, .34]].forEach(([w3, a]) => { q.strokeStyle = 'rgba(0,0,0,' + a + ')'; q.lineWidth = CLW[i] + w3; q.beginPath(); p.forEach((v, j) => j ? q.lineTo(v[0], v[1]) : q.moveTo(v[0], v[1])); q.stroke(); }); } q.restore();
      q.globalCompositeOperation = 'destination-out'; [[400, 60], [310, 40], [500, 36], [580, 32], [660, 34]].forEach(([x, r]) => { const h = q.createRadialGradient(x, 280, 2, x, 280, r); h.addColorStop(0, 'rgba(0,0,0,.42)'); h.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = h; q.fillRect(x - r, 280 - r, r * 2, r * 2); }); }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.drawImage(n, 0, 0); c.restore(); }`+SRC.slice(z); }
// 昼の照明は点けない
SRC=rp(SRC,"c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(q[0] + 7, q[1] - 4, 1.3, 0, 7); c.fill();","if (dark || nightT > 0.3) { c.fillStyle = '#fff0b8'; c.beginPath(); c.arc(q[0] + 7, q[1] - 4, 1.3, 0, 7); c.fill(); }");
SRC=rp(SRC,"if (lvH >= 3) { const lw = 34 + lvH * 8","if (summer && lvH >= 3) { const lw = 34 + lvH * 8");
// ふもと
SRC=rp(SRC,"gg.addColorStop(0, '#f3f8fc'); gg.addColorStop(1, '#c8dae7');","gg.addColorStop(0, '#f4f9fe'); gg.addColorStop(1, '#dce9f6');");
SRC=rp(SRC,"c.fillStyle = 'rgba(52,86,108,.25)'; c.fillRect(-PAD, GROUND, W + 2 * PAD, 1);","if (summer) { c.fillStyle = 'rgba(52,86,108,.25)'; c.fillRect(-PAD, GROUND, W + 2 * PAD, 1); }");
SRC=rp(SRC,"sg.addColorStop(0, 'rgba(96,130,160,.30)'); sg.addColorStop(1, 'rgba(96,130,160,0)');","sg.addColorStop(0, 'rgba(150,190,232,.34)'); sg.addColorStop(1, 'rgba(150,190,232,0)');");
SRC=rp(SRC,"for (let k = 0; k < 22; k++) { const dx = -PAD + ((k * 193 + 57)","for (let k = 0; k < 9; k++) { const dx = -PAD + ((k * 193 + 57)");
SRC=rp(SRC,"c.strokeStyle = 'rgba(150,180,205,.32)'; c.lineWidth = 0.35;","c.strokeStyle = 'rgba(0,0,0,0)'; c.lineWidth = 0.35;");
SRC=rp(SRC,"c.strokeStyle = 'rgba(140,170,198,.35)'; c.lineWidth = 0.4;","c.strokeStyle = 'rgba(0,0,0,0)'; c.lineWidth = 0.4;");
SRC=rp(SRC,"ag.addColorStop(0, 'rgba(118,130,144,.62)'); ag.addColorStop(1, 'rgba(100,114,130,.52)');","ag.addColorStop(0, '#c3d4e6'); ag.addColorStop(1, '#b4c8de');");
SRC=rp(SRC,"if (!summer) { c.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 26; k++) { const px = lx + 4","if (0) { c.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 26; k++) { const px = lx + 4");
// 建物：正面と陰の 2 色、屋根に厚い雪、窓は少なく大きく
SRC=rp(SRC,"const bld = (x, w2, h2, body, roof, win, floors) => {",`const PALB = { '#a06c45': '#c08552', '#c0553f': '#cf5747', '#3b7ea8': '#2f6ea6', '#7a8f5a': '#e0a93f', '#d7c9ad': '#efe3cd', '#8d969e': '#8ba3bb' };
  const bld = (x, w2, h2, body, roof, win, floors) => { if (!summer) { const l = x - w2 / 2, r = x + w2 / 2, top = fy - h2, pk = Math.max(6, w2 * 0.24), bc = RGB(PALB[body] || body), dk = MIXC(bc, [40, 78, 132], 0.34), sx = l + w2 * 0.74, sn = 2.2 + 1.6 * sA, fl = floors || 1;
    c.fillStyle = 'rgba(96,146,206,.28)'; c.beginPath(); c.moveTo(l + 2, fy); c.lineTo(r, fy); c.lineTo(r + 7 + h2 * 0.3, fy + 2.6); c.lineTo(l + 9, fy + 2.6); c.fill();
    c.fillStyle = RGBS(bc); c.fillRect(l, top - 0.5, sx - l, h2 + 0.5); c.fillStyle = RGBS(dk); c.fillRect(sx, top - 0.5, r - sx, h2 + 0.5); c.fillStyle = RGBS(bc); c.beginPath(); c.moveTo(l, top); c.lineTo(l + (sx - l) / 2, top - pk); c.lineTo(sx, top); c.fill();
    if (win) { const n = Math.max(1, Math.round((sx - l) / 11)), gw = (sx - l) / n, fh = (h2 - 7) / fl; for (let f = 0; f < fl; f++) for (let i = 0; i < n; i++) { const wx = l + gw * i + gw / 2 - 2.3, wy = top + 2.6 + f * fh, wh = Math.min(4.6, fh - 2.6); c.fillStyle = lit ? '#ffd97a' : '#fff3d2'; c.fillRect(wx, wy, 4.6, wh); c.fillStyle = lit ? 'rgba(255,170,70,.35)' : 'rgba(110,160,214,.45)'; c.fillRect(wx, wy + wh * 0.55, 4.6, wh * 0.45); } const m = Math.max(1, Math.round((r - sx) / 9)); for (let f = 0; f < fl; f++) for (let i = 0; i < m; i++) { c.fillStyle = lit ? '#f3b95c' : 'rgba(214,232,248,.75)'; c.fillRect(sx + (r - sx) / m * (i + .5) - 1.4, top + 2.6 + f * fh, 2.8, Math.min(4.6, fh - 2.6)); }
      if (w2 > 22) { c.fillStyle = RGBS(MIXC(bc, [30, 40, 70], 0.6)); c.fillRect(l + (sx - l) / 2 - 2.2, fy - 6, 4.4, 6); } }
    // 屋根：左の妻面の両側と、右へ流れる大きな面
    const ax = l + (sx - l) / 2, ay = top - pk; c.lineJoin = 'round'; c.beginPath(); c.moveTo(ax, ay - sn); c.lineTo(r - (sx - l) * 0.22, ay - sn); c.quadraticCurveTo(r + 1, ay - sn, r + 3, top - sn * 0.3); c.quadraticCurveTo(r + 3.6, top + 1.4, r + 1.6, top + 1.2); c.lineTo(sx + 2.4, top + 1.2); c.closePath(); const q = c.createLinearGradient(0, ay, 0, top); q.addColorStop(0, '#f1f7fd'); q.addColorStop(1, '#cfe2f5'); c.fillStyle = q; c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = sn; c.lineCap = 'round'; c.beginPath(); c.moveTo(l - 2.2, top + 0.3); c.lineTo(ax, ay - sn * 0.35); c.lineTo(sx + 2.2, top + 0.3); c.stroke();
    c.fillStyle = '#f6fbff'; c.beginPath(); c.ellipse(x - 1, fy + 0.3, w2 * 0.6, 1.7, 0, 0, 7); c.fill(); return; }`);

const OLD=fs.readFileSync('/home/claude/gelande-shihainin/index.html','utf8');
SRC=rp(SRC,"if (w === 'clear' || w === 'fine') {\n    const sg","if ((w === 'clear' || w === 'fine') && !(nightT > .2)) {\n    const sg");SRC=SRC.split("`rgba(255,246,214,${(0.9 * m).toFixed(2)})`").join("'rgba(0,0,0,0)'");
const CSS=`
.scene-wrap::after,.scene-wrap::before{display:none!important}
#desk,#goalC,#bxNews,.badge,.zbtn,#ciGoal,.ci-hud,.ci-news,.toast,.scene-msg,#plate,.ci-menu{display:none!important}
#nx{position:fixed;inset:0;z-index:20;pointer-events:none;font-family:"Zen Kaku Gothic New",sans-serif;font-weight:500;color:#10304a;font-feature-settings:"palt";font-variant-numeric:tabular-nums}
#nx *{box-sizing:border-box} #nx button{font:inherit;color:inherit;border:0;background:none;padding:0;pointer-events:auto;cursor:pointer}
#nx.x-lt .x-sky,#nx.x-lt .x-goal{color:#fff}
.x-sky{position:absolute;left:32px;top:24px;text-align:left;line-height:1.35} .x-sky b{display:block;font-size:44px;font-weight:700;line-height:1.05;letter-spacing:-.01em} .x-sky span{font-size:16px} .x-sky .d{font-weight:700}
.x-goal{position:absolute;right:32px;top:28px;text-align:right;font-size:16px;line-height:1.5} .x-goal b{font-weight:700;font-size:20px;display:block}
.x-bank{position:absolute;left:0;right:0;bottom:0;height:var(--bh)} .x-bank>svg{position:absolute;left:0;top:0;width:100%;height:100%}
.x-row{position:absolute;left:32px;right:32px;bottom:18px;height:64px;display:flex;align-items:center;justify-content:space-between}
.x-nums{display:flex;gap:36px;align-items:flex-end} .x-nums div{line-height:1.2} .x-nums small{display:block;font-size:14px;font-weight:500;color:#456178} .x-nums b{font-size:30px;font-weight:700;letter-spacing:-.01em} .x-nums b i{font-style:normal;font-size:16px;font-weight:500;margin-left:2px} .x-nums em{font-style:normal;font-size:14px;color:#1c7350;font-weight:700;margin-left:8px}
.x-tools{display:flex;gap:8px} .x-tools button{width:76px;height:60px;display:grid;justify-items:center;align-content:center;gap:4px;font-size:15px!important;font-weight:700!important;border-radius:10px} .x-tools svg{width:26px;height:26px;stroke:#10304a;stroke-width:1.8;fill:none;stroke-linecap:round;stroke-linejoin:round}
.x-run{display:flex;align-items:center;gap:18px} .x-sp{display:flex} .x-sp button{width:44px;height:44px;font-size:16px!important;color:#456178!important} .x-sp button.on{color:#10304a!important;font-weight:900!important;font-size:19px!important} .x-play{width:68px;height:68px;border-radius:50%!important;background:#ffc629!important;display:grid;place-items:center} .x-play svg{width:28px;height:28px;fill:#10304a} .x-nxt{font-weight:700!important;font-size:16px!important;height:44px}
.x-ask{position:absolute;right:32px;bottom:calc(var(--bh) + 8px);width:340px;background:#fff;border-radius:12px;padding:16px 18px 18px;pointer-events:auto} .x-ask p{margin:0 0 2px;font-size:18px;font-weight:700;line-height:1.45} .x-ask span{font-size:14.5px;line-height:1.55;color:#456178;display:block;margin-bottom:12px} .x-ask .x-go{background:#10304a!important;color:#fff!important;border-radius:8px;height:44px;padding:0 18px!important;font-weight:700!important;font-size:15px!important} .x-ask .x-lt{margin-left:16px;font-size:14.5px!important;color:#456178!important}
@media(max-width:599px){.x-sky{left:18px;top:16px} .x-sky b{font-size:36px} .x-sky span{font-size:14.5px} .x-goal{right:18px;top:20px;font-size:14px} .x-goal b{font-size:16px}
 .x-row{left:18px;right:18px;bottom:20px;height:auto;flex-direction:column;align-items:stretch;gap:12px} .x-nums{justify-content:space-between;gap:0} .x-nums b{font-size:25px} .x-nums small{font-size:13px} .x-run{order:2;justify-content:space-between;gap:0} .x-sp button{width:42px} .x-play{width:60px;height:60px} .x-nxt{order:3} .x-tools{order:3;gap:0;justify-content:space-between;margin:0 -6px} .x-tools button{width:62px;height:56px;font-size:13.5px!important}
 .x-ask{left:14px;right:14px;width:auto;padding:14px 16px 16px} .x-ask p{font-size:17px}}
`;
const I={yama:'<path d="M3 19l6-10 4 6 3-4 5 8z"/>',mise:'<path d="M4 20V10l8-6 8 6v10zM10 20v-6h4v6"/>',ei:'<path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4zM14 7v10"/>',kei:'<path d="M4 19h16M7 16V9M12 16V5M17 16v-4"/>',ki:'<path d="M6 3.500h12v17H6zM9 8.500h6M9 12.500h6"/>'};
const HTML=(q,m,W)=>{const y=m?30:34;return `<button class="x-sky" aria-label="空：天気図を見る"><span class="d">${q.date}</span><b>${q.clock}</b><span>${q.wx}　${q.t} ℃<br>積雪 ${q.sn} cm</span></button><div class="x-goal">つぎの目標<b>${q.goal}</b></div>
${q.ask?`<div class="x-ask"><p>${q.ask[0]}</p><span>${q.ask[1]}</span><button class="x-go">${q.ask[2]}</button><button class="x-lt">あとで</button></div>`:''}
<div class="x-bank"><svg viewBox="0 0 1000 200" preserveAspectRatio="none"><defs><linearGradient id="sn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${q.lt?'#c9d8ea':'#fff'}"/><stop offset=".5" stop-color="${q.lt?'#d9e4f1':'#fbfdff'}"/><stop offset="1" stop-color="${q.lt?'#c3d3e6':'#e6eff8'}"/></linearGradient></defs><path d="${m?'M0 22C200 6 380 4 560 14S880 24 1000 12V200H0z':'M0 46C120 18 230 8 380 24S640 58 780 36 930 8 1000 20V200H0z'}" fill="#9fbfdc" opacity=".35" transform="translate(0,-9)"/><path d="${m?'M0 22C200 6 380 4 560 14S880 24 1000 12V200H0z':'M0 46C120 18 230 8 380 24S640 58 780 36 930 8 1000 20V200H0z'}" fill="url(#sn)"/></svg>
<div class="x-row"><div class="x-nums"><div><small>資金</small><b>${q.money}<i>万円</i></b>${m?'':`<em>${q.dm}</em>`}</div><div><small>きょうの来場</small><b>${q.v}<i>人</i></b></div></div>
<div class="x-tools">${[['yama','山'],['mise','店'],['ei','営業'],['kei','経営'],['ki','記録']].map(([k,t])=>`<button><svg viewBox="0 0 24 24">${I[k]}</svg>${t}</button>`).join('')}</div>
<div class="x-run"><div class="x-sp">${['×1','×5','×20','×60'].map((t,i)=>`<button class="${i===2?'on':''}">${t}</button>`).join('')}</div>${m?'<button class="x-play" aria-label="再生"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></button><button class="x-nxt">翌朝へ</button>':'<button class="x-nxt">翌朝へ</button><button class="x-play" aria-label="再生"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></button>'}</div></div></div>`};
(async()=>{const b=await chromium.launch();
for(const [k,W,H,wx,ask,hour] of [['opc',1528,784,'fine'],['osp',390,844,'fine'],['pc',1528,784,'fine',1],['pc2',1528,784,'snow',0],['pcn',1528,784,'fine',0,20.5],['spn',390,844,'fine',0,20.5],['sp',390,844,'fine',1],['sp2',390,844,'snow',0]]){const m=W<600,old=k[0]==='o';
const c=await b.newContext({viewport:{width:W,height:H},colorScheme:'light',isMobile:m,hasTouch:m,deviceScaleFactor:m?2:1,reducedMotion:'reduce'});const p=await c.newPage();p.on('pageerror',e=>console.log('エラー',e.message));
await p.addInitScript(()=>{let s=20261231;Math.random=()=>(s=s*16807%2147483647)/2147483647;localStorage.setItem('gelande-3d','0');localStorage.setItem('gelande-ft','1');localStorage.setItem('gelande-tutdone','1');localStorage.setItem('gelande-intro','0');localStorage.setItem('gelande-win','0')});
await p.route('**/*',r=>{const u=r.request().url();if(u.endsWith('/index.html'))return r.fulfill({body:(old?OLD:SRC).replace("window.dispatchEvent(new Event('g3-ready'));","window.__T={ev:x=>eval(x)};window.dispatchEvent(new Event('g3-ready'));"),contentType:'text/html; charset=utf-8'});return r.abort()});
await p.goto('http://game.local/index.html');await p.waitForTimeout(800);const E=x=>p.evaluate(q=>window.__T.ev(q),x);await p.click('#goBtn');await p.waitForTimeout(400);
await E(`S.money=26000;S.rep=62;Object.assign(S.lv,{course:4,lodge:3,restaurant:2,rental:2,shop:2,onsen:1,school:1,groomer:2,lights:1,snowgun:2});S.cdev=null;ensureMgmt(S);startSeason(S);while(S.day<45||(S.last.w!=='${wx}'&&S.day<110)){advanceDay(S);if(S.pendingEvent)resolveEvent(S,0)}S.depth=150;S.lifts.forEach(l=>{l.down=0});closeModal();setPlaying(false);renderAll()`);
if(old){await E('FUN.q=[];FUN.cur&&(FUN.cur.t=0)');await p.addStyleTag({content:'.toast{display:none!important}'});await p.waitForTimeout(900);await p.screenshot({path:`/home/claude/work/ai/nx_${k}.png`});await c.close();continue}
await E(`regAssign=()=>[]`).catch(e=>console.log('名札',e.message.slice(0,80)));if(hour)await E(`(()=>{const[a,z]=dayWin();dayF=(${hour}-a)/(z-a);acc=dayF*STEP[speed]})()`);await p.waitForTimeout(700);
const q=JSON.parse(await E(`JSON.stringify({date:$('hdDate').textContent.replace(/(\\d+)\\/(\\d+)\\((.)\\)/,'$1月$2日 $3曜日'),clock:$('hdClock').textContent,wx:WX[lastWx().w].n,t:String(Math.round(lastWx().t)).replace('-','−'),sn:Math.round(S.depth),money:nf(Math.round(S.money)),dm:(S.last.profit>=0?'+':'−')+nf(Math.abs(Math.round(S.last.profit))),v:$('mVis').textContent.replace(/[^\\d,]/g,'')||'0',goal:(g=>g.t)(funGoals(S)[0])})`));q.lt=!!hour;
if(ask)q.ask=['第1ペアリフトの待ちが 18 分','運転を速めると、運べる人が 2 割増えます。','運転を速める'];
await p.addStyleTag({content:CSS+`html{--dkh:${m?168:78}px!important}`});await p.evaluate(([h,m,lt])=>{const d=document.createElement('div');d.id='nx';d.style.setProperty('--bh',(m?248:128)+'px');if(lt)d.className='x-lt';d.innerHTML=h;document.body.appendChild(d);window.dispatchEvent(new Event('resize'))},[HTML(q,m,W),m,q.lt]);
await E("fit()");await p.waitForTimeout(900);await p.screenshot({path:`/home/claude/work/ai/nx_${k}.png`});console.log(k,q.clock,q.wx,q.goal);await c.close()}
await b.close()})()
