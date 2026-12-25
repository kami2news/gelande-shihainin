/* ================= 経営（研究・客層・スポンサー・大会・通年事業・昇格条件） ================= */
const TECHS = [
  { id: 'ai', name: '気象予測システム', rp: 2, cost: 200, desc: '天気予報が外れなくなる' },
  { id: 'gun', name: '低温造雪ノズル', rp: 3, cost: 600, desc: '氷点下 1 ℃でも造雪でき、電気代−20%' },
  { id: 'safe', name: 'パトロール増員・安全教育', rp: 2, cost: 300, desc: 'コース内事故の確率が 6 割減る' },
  { id: 'maint', name: '予防保全プログラム', rp: 3, cost: 500, desc: '索道の故障が 25%減る' },
  { id: 'eco', name: '省エネ運営', rp: 3, cost: 700, desc: '施設・索道の維持費−7%' },
  { id: 'web', name: 'ネット予約・変動料金', rp: 3, cost: 400, desc: '集客+5%、入場料収入+4%' },
  { id: 'lang', name: '多言語対応・インバウンド窓口', rp: 2, cost: 250, desc: '海外客層の来場が増える' },
  { id: 'fam', name: 'ファミリー向け施策', rp: 2, cost: 300, desc: 'ファミリー層の来場が増える' },
  { id: 'cable', name: '高速索道の許認可', rp: 4, cost: 1500, desc: '「ゴンドラ」を新設できるようになる' },
  { id: 'cable2', name: '大型索道の許認可', rp: 6, cost: 3000, desc: '「大型ゴンドラ」「ロープウェイ」を新設できる', need: 'cable' },
  { id: 'green', name: '通年観光計画', rp: 3, cost: 500, desc: 'グリーンシーズンの事業が始められる' },
  // 経営路線：同じ組の研究はどちらか 1つしか選べない（規模ランク「地域のスキー場」以上）
  { id: 'lux', ex: 'line', rank: 1, name: '高級リゾート路線', rp: 5, cost: 3000, desc: '値上げしても客が減りにくい（料金への反応 −25%）。宿泊・温泉の単価 +15%。集客 −3%' },
  { id: 'mass', ex: 'line', rank: 1, name: '大衆・ファミリー路線', rp: 5, cost: 2000, desc: '集客 +8%、子ども割引の効果 1.5倍、食事の利用 +10%。料金への反応 +10%' },
  { id: 'powder', ex: 'snow', rank: 1, name: 'パウダー保全エリア', rp: 4, cost: 1500, desc: '20 cm以上の新雪の日は満足度 +6。圧雪の燃料費 −20%' },
  { id: 'factory', ex: 'snow', rank: 1, need: 'gun', name: '高温対応の造雪設備', rp: 6, cost: 6000, desc: '気温+2 ℃まで造雪でき、造雪量 +25%。暖冬の年に強い' },
  { id: 'nfest', ex: 'night', rank: 1, name: 'ナイターイベント（花火・ライトアップ）', rp: 4, cost: 1200, desc: 'ナイターの来場 +25%' },
  { id: 'dawn', ex: 'night', rank: 1, name: '早朝営業（ファーストトラック）', rp: 4, cost: 800, desc: '営業時間の集客効果 +6%、晴れの日は評判が少しずつ上がる' },
  { id: 'passplus', ex: 'sales', rank: 1, name: 'シーズン券の提携販売', rp: 4, cost: 900, desc: 'シーズン券の販売枚数 +40%' },
  { id: 'dyn2', ex: 'sales', rank: 1, need: 'web', name: '変動料金の高度化', rp: 5, cost: 1500, desc: '混む日は割増・空く日は割引を自動で。入場料収入 +6%' },
  // 上級（規模ランク「県内の中堅」以上、共通券は「県内有数」）
  { id: 'auto', rank: 2, need: 'maint', name: '索道の自動運転・遠隔監視', rp: 7, cost: 5000, desc: 'リフト故障 −30%、人件費 −5%' },
  { id: 'intl', rank: 2, need: 'lang', name: '海外への直販・旅行会社網', rp: 6, cost: 3000, desc: '外国客の多い立地ほど集客が伸びる（最大 +20%）' },
  { id: 'yearround', rank: 2, need: 'green', name: '通年リゾート化', rp: 6, cost: 4000, desc: '夏の事業の収益 +25%' },
  { id: 'pass2', rank: 3, name: '地域共通リフト券', rp: 8, cost: 4000, desc: '集客 +6%、地域の市場の上限 +15%（エリア拡張済みなら +30%）' }
];
const TECH_EX = { line: '経営路線', snow: '雪づくり', night: '夜と朝', sales: '売り方' };
// 研究による集客の倍率（路線・海外直販・共通券・季節キャンペーン）
function techDem(s) { return (techOn(s, 'mass') ? 1.08 : 1) * (techOn(s, 'lux') ? 0.97 : 1) * (techOn(s, 'intl') ? 1 + 0.2 * locp(LOCS[s.loc], 'inb') : 1) * (techOn(s, 'pass2') ? 1.06 : 1) * (rpOn(s, 'promo') ? 1.05 : 1); }
function buzzF(s) { return 1 + 0.15 * (s.buzz || 0); }
/* ---------- 立地ごとの星（その土地らしい 3つの目標。1 シーズンで届いたら星。初めての星で開発ポイント+3） ---------- */
const SMET = {
  visitors: { n: '延べ来場', u: '人', v: (s, r) => r.visitors }, profit: { n: '1 シーズンの最終利益', u: '万円', v: (s, r) => r.profit }, rep: { n: 'シーズン終了時の評判', u: '', v: s => s.rep },
  nightV: { n: 'ナイターの延べ来場', u: '人' }, guests: { n: '宿泊者（延べ）', u: '人' }, shop: { n: 'ショップ・物販の売上', u: '万円' }, onsen: { n: '温泉・スパの売上', u: '万円' },
  school: { n: 'スクールの売上', u: '万円' }, rental: { n: 'レンタルの売上', u: '万円' }, open: { n: '営業できた日数', u: '日' }, maxV: { n: '1 日の最多来場', u: '人' }
};
const LSTARS = {
  hokkaido:   [['guests', 8000, '世界のパウダー客を泊める'], ['shop', 2500, '外国客にご当地の品を'], ['profit', 24000, '国際リゾートの稼ぎ']],
  hk_furano:  [['rep', 72, '乾いた雪で名を上げる'], ['visitors', 90000, '極寒でも人を呼ぶ'], ['profit', 21000, '北の名門の稼ぎ']],
  hk_sapporo: [['nightV', 10000, '仕事帰りのナイター'], ['maxV', 2500, '市民のゲレンデ'], ['profit', 27000, '都市型の稼ぎ']],
  nagano:     [['onsen', 1500, '滑って温泉'], ['guests', 12000, '外湯めぐりの宿'], ['profit', 18000, '温泉スキー場の稼ぎ']],
  ng_hakuba:  [['rep', 75, '北アルプスの名声'], ['guests', 15000, '世界から泊まりに来る'], ['profit', 27000, '山岳リゾートの稼ぎ']],
  ng_shiga:   [['visitors', 85000, '広い山域を満たす'], ['rental', 14000, '手ぶらで山へ'], ['profit', 26000, '高原の稼ぎ']],
  ng_karui:   [['open', 117, '雪が少なくても開ける'], ['shop', 2000, '買い物ついでのスキー'], ['profit', 21000, '都会のゲレンデの稼ぎ']],
  niigata:    [['maxV', 2000, '新幹線で日帰り客'], ['visitors', 110000, '首都圏の雪国'], ['profit', 22000, '駅前ゲレンデの稼ぎ']],
  ni_myoko:   [['rep', 72, '豪雪のパウダー'], ['rental', 13000, '山の道具屋'], ['profit', 24000, '妙高の稼ぎ']],
  ni_tsunan:  [['school', 2500, '家族の初めての雪'], ['visitors', 80000, '小さな山に人の輪'], ['profit', 6000, '家族のゲレンデの稼ぎ']],
  yg_zao:     [['nightV', 6000, '樹氷のライトアップ'], ['guests', 10000, '温泉と樹氷の宿'], ['profit', 24000, '蔵王の稼ぎ']]
};
function starDefs(s) { return LSTARS[s.loc] || LSTARS.nagano; }
function starVal(s, k, r) { const m = SMET[k], a = (s.stats && s.stats.acc) || {}; return (m.v ? m.v(s, r || {}) : a[k]) || 0; }
function starsOf(s) { return (s.starOk || []).filter(Boolean).length; }
function evalStars(s, r) {
  if (!s.starOk) s.starOk = [false, false, false]; const got = [];
  starDefs(s).forEach(([k, th, lb], i) => { if (!s.starOk[i] && th > 0 && starVal(s, k, r) >= th) { s.starOk[i] = true; got.push(lb); s.rp += 3; addRep(s, 1); log(s, `星を獲得：「${lb}」（${SMET[k].n} ${nf(th)}${SMET[k].u}）。開発ポイント+3。`, 'good'); } });
  return got;
}
/* ---------- 開発ポイントの使い道（毎シーズン 1 回ずつ使える） ---------- */
const RPACTS = [
  { id: 'train', name: 'スタッフ研修', rp: 2, desc: 'このシーズン、満足度 +3、事故 −20%' },
  { id: 'promo', name: '季節キャンペーンの企画', rp: 2, desc: 'このシーズン、集客 +5%' },
  { id: 'life', name: '索道の長寿命化工事', rp: 3, cost: s => s.lifts.length * 300, desc: 'すべてのリフトの経過年数 −3 年（大規模改修と更新を先に延ばす）' }
];
function rpOn(s, id) { return !!(s.rpUse && s.rpUse[id] === s.season); }
function runRpAct(s, id) {
  ensureMgmt(s); const a = RPACTS.find(x => x.id === id); if (!a) return { ok: false, msg: '不明な施策です' };
  if (rpOn(s, id)) return { ok: false, msg: 'このシーズンは実施済みです' };
  const c = a.cost ? a.cost(s) : 0; if (s.rp < a.rp) return { ok: false, msg: '開発ポイントが足りません' }; if (s.money < c) return { ok: false, msg: '資金が足りません' };
  s.rp -= a.rp; s.money -= c; if (c) s.stats.capex += c; s.rpUse[id] = s.season;
  if (id === 'life') s.lifts.forEach(l => { l.age = Math.max(0, (l.age | 0) - 3); });
  log(s, `${a.name}を実施（${a.desc}）。`, 'build'); return { ok: true, msg: `${a.name}を実施しました` };
}
/* ---------- 山の拡張：隣の尾根・山頂連結・広域化 ----------
   買ったエリアのコースとリフトが加わる（輸送力・集客・地域の市場の上限が広がる）。維持費もかかる。工事は開幕前に。 */
const EXPAND = [
  { name: '第 2 エリア：隣の尾根を買収', cost: 18000, up: 18, cap: 900, dem: 1.04, mkt: 1.18, rank: 2, desc: '隣の尾根のコースとリフトを買い取る。輸送力 +900 人/日、集客 +4%、地域の市場の上限 +18%' },
  { name: '第 3 エリア：山頂連結ゴンドラ', cost: 40000, up: 32, cap: 1600, dem: 1.06, mkt: 1.2, rank: 3, tech: 'cable', rep: 3, desc: '山頂どうしをゴンドラでつなぎ、2つの山を滑り回れるようにする。輸送力 +1,600 人/日、集客 +6%、市場の上限 +20%、評判 +3' },
  { name: '第 4 エリア：広域リゾート化', cost: 80000, up: 50, cap: 2400, dem: 1.07, mkt: 1.25, rank: 4, stars: 2, desc: '周りの山を含めた一大リゾートに。輸送力 +2,400 人/日、集客 +7%、市場の上限 +25%' }
];
function expF(s, k) { let f = 1; for (let i = 0; i < (s.exp | 0); i++) f *= EXPAND[i][k] || 1; return f; }
function expCap(s, storm) { let c = 0; for (let i = 0; i < (s.exp | 0); i++) c += EXPAND[i].cap; return c * (s.cfg.hours / 7) * (storm ? 0.6 : 1); }
function expMiss(s) {
  const i = s.exp | 0, e = EXPAND[i]; if (!e) return ['すべて拡張済み']; const m = [];
  if (rankInfo(s).i < e.rank) m.push(`規模ランク「${RANK_NAMES[e.rank]}」`);
  if (e.tech && !techOn(s, e.tech)) m.push(`研究「${techOf(e.tech).name}」`);
  if (e.stars && starsOf(s) < e.stars) m.push(`この立地の星${e.stars}つ`);
  return m;
}
function buyExpand(s) {
  ensureMgmt(s); const i = s.exp | 0, e = EXPAND[i]; if (!e) return { ok: false, msg: 'これ以上は拡張できません' };
  if (s.phase === 'season' || s.phase === 'green') return { ok: false, msg: '工事は開幕前の準備期間にできます' };
  const m = expMiss(s); if (m.length) return { ok: false, msg: '条件：' + m.join('・') };
  if (s.money < e.cost) return { ok: false, msg: '資金が足りません' };
  s.money -= e.cost; s.stats.capex += e.cost; s.exp = i + 1; if (e.rep) addRep(s, e.rep);
  log(s, `山の拡張：${e.name}。${e.desc}`, 'build'); return { ok: true, msg: `${e.name}が完成しました` };
}
const LIFT_REQ = { gondola: 'cable', funitel: 'cable2', gondola10: 'cable2', ropeway: 'cable2' };
function techOn(s, id) { return !!(s.tech && s.tech[id]); }
function techOf(id) { return TECHS.find(t => t.id === id); }
/* ---------- 設備投資の規模 ----------
   実在のスキー場では、リフト 1 基の建設費が 1〜2 億円（採算ラインは年間索道収入 2,500 万円前後）、大規模更新は 10 億円規模。
   小さな営業所の年間売上（2〜3 億円）に比べて設備投資が桁違いに重い。ゲーム内の工事費を実態に近づけるための倍率。 */
const CAPEX = { fac: 2.5, lift: 5 };
Object.keys(FAC).forEach(id => { if (Array.isArray(FAC[id].cost)) FAC[id].cost = FAC[id].cost.map(v => Math.round(v * CAPEX.fac)); });
Object.keys(LIFT_TYPES).forEach(k => { LIFT_TYPES[k].cost = Math.round(LIFT_TYPES[k].cost * CAPEX.lift); });
function ensureMgmt(s) {
  const dc = defaultCfg(); if (s.cfg) Object.keys(dc).forEach(k => { if (s.cfg[k] == null) s.cfg[k] = dc[k]; });
  if (s.lv) cdevInit(s); migrateMk(s);
  if (!s.diff) s.diff = 'normal';
  if (s.rp == null) s.rp = s.season > 1 ? 3 : 3;
  if (!s.tech) s.tech = {};
  if (!s.mkt) s.mkt = { f: 1, t: '', n: '' };
  if (!s.fb) s.fb = {};
  if (!s.spons) s.spons = [];
  if (!s.green) s.green = {};
  if (!s.tourn) s.tourn = {};
  if (!s.gopen) s.gopen = {};
  if (!s.rhist) s.rhist = [];
  if (s.terr == null) s.terr = 0;
  if (s.yrT == null) { s.yrT = 0; s.yrW = 1; }
  if (s.stats && s.stats.m0v !== 2) {
    if (s.season === 1 && !s.scn && LOCS[s.loc]) { const dm = dfOf(s).money, M0 = LOCS[s.loc].money; s.stats.m0 = Math.round(s.mode === 'rescue' ? M0 * 0.45 * dm : M0 * dm); }
    s.stats.m0v = 2;
  }
  if (s.stats && s.stats.m0 == null) s.stats.m0 = Math.round(s.money - (s.stats.revenue - s.stats.cost) + (s.stats.capex || 0) - (s.stats.loan || 0));
  if (!s.sponsPaid) s.sponsPaid = (s.spons || []).slice();
  if (!s.gpx) s.gpx = {};
  if (!s.gmods) s.gmods = [];
  if (!s.gcool) s.gcool = {};
  if (!s.ghist) s.ghist = [];
  if (!s.works) s.works = [];
  if (!s.staff) s.staff = {};
  if (!s.ins) s.ins = {};
  if (!s.prod) s.prod = { done: {}, dev: null };
  if (!s.scnData) s.scnData = { closed: 0 };
  if (!s.courses) s.courses = [];
  if (s.rankMax == null) s.rankMax = 0;
  if (!s.trends) s.trends = [];
  if (!s.rpUse) s.rpUse = {};
  if (s.exp == null) s.exp = 0;
  if (!s.stars) s.stars = 0;
  if (!s.gen) s.gen = 1;
  v2Ensure(s);
  return s;
}
function buyTech(s, id) {
  const t = techOf(id); ensureMgmt(s);
  if (!t) return { ok: false, msg: '不明な研究です' };
  if (s.tech[id]) return { ok: false, msg: '研究済みです' };
  if (t.need && !s.tech[t.need]) return { ok: false, msg: `先に「${techOf(t.need).name}」が必要です` };
  if (t.ex && TECHS.some(x => x.ex === t.ex && x.id !== id && s.tech[x.id])) return { ok: false, msg: `「${TECH_EX[t.ex]}」はどちらか 1つしか選べません` };
  if (t.rank && rankInfo(s).i < t.rank) return { ok: false, msg: `規模ランク「${RANK_NAMES[t.rank]}」が必要です` };
  if (s.rp < t.rp) return { ok: false, msg: '開発ポイントが足りません' };
  if (s.money < t.cost) return { ok: false, msg: '資金が足りません' };
  s.rp -= t.rp; s.money -= t.cost; s.stats.capex += t.cost; s.tech[id] = true;
  log(s, `研究完了：${t.name}（${t.desc}）`, 'build');
  return { ok: true, msg: `${t.name}を導入しました` };
}

/* --- 客層 --- */
const SEGS = [
  { id: 'family', name: 'ファミリー' },
  { id: 'youth', name: '若者・ボーダー' },
  { id: 'core', name: '上級者・競技' },
  { id: 'inb', name: '海外客' }
];
function segMix(s) {
  const L = LOCS[s.loc], c = s.cfg, inb = locp(L, 'inb'), lv = id => lvOf(s, id);
  const inbS = clamp(0.06 + 0.22 * inb, 0.05, 0.4), fam = 0.34, youth = 0.26;
  const core = Math.max(0.1, 1 - inbS - fam - youth);
  const sh = { family: fam, youth, core, inb: inbS };
  const kd = c.kids / 100, carp = s.lifts.filter(l => l.type === 'carpet').length;
  const fast = s.lifts.filter(l => ['quad', 'six', 'gondola', 'funitel', 'gondola10', 'ropeway'].includes(l.type)).length;
  const cg = courseGrades(s), nCo = cg.g + cg.r + cg.k, cgF = nCo ? 0.04 * Math.min(3, cg.g) - (cg.g ? 0 : 0.05) : 0, cgY = 0.02 * Math.min(3, cg.k + cg.r), cgC = nCo ? 0.035 * Math.min(3, cg.k) - (cg.k ? 0 : 0.04) : 0;
  const aff = {
    family: 0.9 + 0.02 * lv('school') + 0.015 * lv('restaurant') + 0.01 * lv('lodge') + 0.04 * kd + 0.015 * Math.min(2, carp) + (techOn(s, 'fam') ? 0.08 : 0) + cgF,
    youth: 0.9 + 0.02 * lv('lights') + 0.012 * lv('course') + 0.012 * lv('rental') + 0.012 * lv('shop') + 0.012 * lv('onsen') + 0.02 * Math.min(3, Math.round(s.rep / 25)) + cgY,
    core: 0.9 + 0.025 * lv('course') + 0.02 * lv('groomer') + 0.01 * lv('snowgun') + 0.015 * Math.min(4, fast) + 0.002 * (s.rep - 30) + cgC,
    inb: 0.9 + 0.02 * lv('lodge') + 0.02 * lv('onsen') + 0.015 * lv('shop') + 0.01 * lv('restaurant') + (techOn(s, 'lang') ? 0.1 : 0) + 0.002 * (s.rep - 30)
  };
  { const cs = cdevStats(s); ['fam', 'mogul', 'park', 'powder'].forEach(f => { const k = Math.min(2, cs.f[f]); if (k) Object.entries(CFEAT[f].aff).forEach(([g, v]) => { aff[g] += v * k; }); }); }  // v66 コースの特色
  Object.keys(aff).forEach(k => { aff[k] = clamp(aff[k], 0.8, 1.35); });
  const mult = clamp(SEGS.reduce((a, g) => a + sh[g.id] * aff[g.id], 0), 0.85, 1.3);
  return { sh, aff, mult };
}

/* --- 規模ランクの昇格条件 --- */
const RANK_NAMES = ['ローカルゲレンデ', '地域のスキー場', '県内の中堅スキー場', '県内有数のスキー場', '全国区の大型スキー場', '国内屈指のリゾート', '世界級の山岳リゾート'];
const RANK_SCORE = [0, 20, 34, 50, 68, 86, 104];
const RANK_REQ = [
  null, { rep: 0 }, { rep: 30 }, { rep: 42 }, { rep: 52, tech: 'cable' }, { rep: 62, tech: 'cable2' }, { rep: 72, tech: 'cable2', seasons: 6 }
];
function rankCheck(s, i) {
  const q = RANK_REQ[i], miss = [];
  if (!q) return miss;
  if (q.rep && s.rep < q.rep) miss.push(`評判${q.rep}以上（いま${Math.round(s.rep)}）`);
  if (q.tech && !techOn(s, q.tech)) miss.push(`研究「${techOf(q.tech).name}」`);
  if (q.seasons && s.season < q.seasons) miss.push(`第 ${q.seasons} シーズン以降`);
  return miss;
}
function rankInfo(s) {
  const lvSum = ORDER.reduce((a, id) => a + lvOf(s, id), 0), cap = liftCap(s, false);
  const sc = lvSum + cap / 400;
  let i = 0; RANK_SCORE.forEach((t, k) => { if (sc >= t) i = k; });
  let held = null;
  while (i > 0) { const m = rankCheck(s, i); if (!m.length) break; held = { want: i, miss: m }; i--; }
  const nx = i + 1 < RANK_SCORE.length ? i + 1 : null;
  let next = null;
  if (nx != null) { const m = rankCheck(s, nx); next = { i: nx, name: RANK_NAMES[nx], score: RANK_SCORE[nx], miss: m, scoreOk: sc >= RANK_SCORE[nx] }; }
  return { i, name: RANK_NAMES[i], score: Math.round(sc), next: nx != null ? RANK_SCORE[nx] : null, held, nx: next };
}
function checkRankUp(s) {
  ensureMgmt(s);
  const r = rankInfo(s);
  if (r.i > s.rankMax) {
    s.rankMax = r.i; s.rp += 2; addRep(s, 1);
    log(s, `規模ランクが「${r.name}」に昇格！ 開発ポイント+2、評判+1。`, 'good');
    return r;
  }
  return null;
}

/* --- スポンサー --- */
const SPONSORS = [
  { id: 'bank', name: 'ましろ信用金庫', kind: '地元金融', rep: 25, rank: 0, up: 120, daily: 3, perV: 0, note: '冠スポンサー。地域密着の安定収入。' },
  { id: 'drink', name: 'オロナビーンC', kind: '飲料メーカー', rep: 35, rank: 1, up: 200, daily: 2, perV: 0.004, note: '来場者に比例して協賛金。食堂の売上は変わらない。' },
  { id: 'car', name: 'ズバル', kind: '自動車', rep: 45, rank: 2, up: 400, daily: 8, perV: 0, note: '駐車場に試乗車を並べる契約。高額だが評判が下がると解約される。' },
  { id: 'tel', name: 'ドコメモバイル', kind: '通信', rep: 50, rank: 2, up: 300, daily: 3, perV: 0.008, note: 'ゲレンデ全域のWi-Fi整備。来場者が多いほど増える。' },
  { id: 'gear', name: 'モンベール', kind: 'アウトドア', rep: 55, rank: 3, up: 600, daily: 10, perV: 0.004, note: '店舗の物販とセット。ショップLv2以上が条件。', shop: 2 },
  { id: 'air', name: 'ANE航空', kind: '航空・旅行', rep: 65, rank: 4, up: 1200, daily: 22, perV: 0.006, note: '海外向けの共同キャンペーン。多言語対応の研究が条件。', tech: 'lang' }
];
const MAX_SPONS = 3;
function sponsorOf(id) { return SPONSORS.find(x => x.id === id); }
function sponsorMiss(s, p) {
  const m = [];
  if (s.rep < p.rep) m.push(`評判${p.rep}以上`);
  if (rankInfo(s).i < p.rank) m.push(`規模「${RANK_NAMES[p.rank]}」以上`);
  if (p.shop && lvOf(s, 'shop') < p.shop) m.push(`ショップLv${p.shop}`);
  if (p.tech && !techOn(s, p.tech)) m.push(`研究「${techOf(p.tech).name}」`);
  return m;
}
function signSponsor(s, id) {
  ensureMgmt(s);
  const p = sponsorOf(id);
  if (!p) return { ok: false, msg: '不明な契約です' };
  if (s.spons.includes(id)) return { ok: false, msg: '契約中です' };
  if (s.spons.length >= MAX_SPONS) return { ok: false, msg: `契約は同時に${MAX_SPONS}社までです` };
  const m = sponsorMiss(s, p);
  if (m.length) return { ok: false, msg: '条件を満たしていません' };
  if (!s.sponsPaid) s.sponsPaid = [];
  s.spons.push(id);
  if (s.sponsPaid.includes(id)) { log(s, `${p.name}と再契約（契約金は今シーズン支給済みのため無し）。`, 'info'); return { ok: true, msg: `${p.name}と再契約しました（契約金は支給済み）` }; }
  s.sponsPaid.push(id); addMoney(s, p.up);
  log(s, `${p.name}と今シーズンのスポンサー契約（契約金${nf(p.up)} 万円）。`, 'good');
  return { ok: true, msg: `${p.name}と契約しました（契約金${nf(p.up)} 万円）` };
}
function cancelSponsor(s, id) {
  const p = sponsorOf(id); if (!p) return { ok: false, msg: '' };
  s.spons = s.spons.filter(x => x !== id); addRep(s, -2);
  log(s, `${p.name}との契約を打ち切った（評判−2）。`, 'warn');
  return { ok: true, msg: `${p.name}との契約を終了しました` };
}
function sponsorDaily(s, V, open) {
  if (!open || !s.spons) return 0;
  return s.spons.reduce((a, id) => { const p = sponsorOf(id); return p ? a + p.daily + V * p.perV : a; }, 0);
}
function sponsorCheck(s) {
  if (!s.spons) return;
  s.spons.slice().forEach(id => {
    const p = sponsorOf(id);
    if (p && s.rep < p.rep - 8) { s.spons = s.spons.filter(x => x !== id); log(s, `評判の低下で${p.name}が契約を解除した。`, 'bad'); }
  });
}

/* --- 大会 --- */
const TOURNS = [
  { id: 'local', name: '地元スキー大会', cost: 120, course: 2, rep: 25, days: 2, dem: 1.2, gain: 1, desc: '2 日間 集客+20%、評判+1' },
  { id: 'junior', name: '全国ジュニア大会', cost: 450, course: 4, rep: 45, days: 3, dem: 1.3, gain: 2, desc: '3 日間 集客+30%、評判+2' },
  { id: 'cup', name: '国際スノーボード大会', cost: 1200, course: 5, rep: 58, days: 3, dem: 1.5, gain: 3, tk: 1.1, desc: '3 日間 集客+50%、入場料+10%、評判+3' },
  { id: 'wc', name: 'ワールドカップ', cost: 3500, course: 7, rep: 72, days: 4, dem: 1.8, gain: 6, tk: 1.2, desc: '4 日間 集客+80%、入場料+20%、評判+6' }
];
function tournMiss(s, t) {
  const m = [];
  if (lvOf(s, 'course') < t.course) m.push(`コースLv${t.course}`);
  if (s.rep < t.rep) m.push(`評判${t.rep}以上`);
  return m;
}
function runTourn(s, id) {
  ensureMgmt(s);
  const t = TOURNS.find(x => x.id === id);
  if (!t) return { ok: false, msg: '' };
  if (s.phase !== 'season') return { ok: false, msg: '開幕後に開催できます' };
  if (s.tourn[id] === s.season) return { ok: false, msg: '今シーズンは開催済みです' };
  if (tournMiss(s, t).length) return { ok: false, msg: '条件を満たしていません' };
  if (s.money < t.cost) return { ok: false, msg: '資金が足りません' };
  addMoney(s, -t.cost); s.tourn[id] = s.season;
  addMod(s, { kind: 'demand', val: t.dem, days: t.days, label: t.name });
  if (t.tk) addMod(s, { kind: 'ticket', val: t.tk, days: t.days, label: t.name });
  addRep(s, t.gain);
  log(s, `${t.name}を開催！`, 'good');
  return { ok: true, msg: `${t.name}を開催しました` };
}

/* --- 通年事業（グリーンシーズン） --- */
const GREENS = [
  { id: 'terrace', name: '山頂テラス・カフェ', unit: 0.3, cost: 2000, inc: 1800, upk: 350, cap: true, desc: '絶景を商品化。夏の観光客が索道の輸送力に比例して来る', need: s => s.lifts.some(l => ['gondola', 'funitel', 'gondola10', 'ropeway'].includes(l.type)), needTxt: 'ゴンドラかロープウェイ' },
  { id: 'camp', name: 'オートキャンプ場', unit: 1.2, cost: 800, inc: 450, upk: 120, desc: '夏の宿泊・飲食。宿泊棟(Lv1以上)が必要', need: s => lvOf(s, 'lodge') >= 1, needTxt: '宿泊施設Lv1以上' },
  { id: 'mtb', name: 'マウンテンバイクパーク', unit: 0.6, cost: 1500, inc: 900, upk: 260, desc: 'ゲレンデを夏に開放。コースLv3以上', need: s => lvOf(s, 'course') >= 3, needTxt: 'コースLv3以上' },
  { id: 'view', name: '夏山ゴンドラ観光', unit: 0.3, cost: 1800, inc: 1500, upk: 420, desc: 'ゴンドラ・ロープウェイで高原散策', need: s => s.lifts.some(l => ['gondola', 'funitel', 'gondola10', 'ropeway'].includes(l.type)), needTxt: 'ゴンドラかロープウェイ' },
  { id: 'fes', name: '夏フェス', unit: 1.0, event: true, cost: 2500, inc: 2600, upk: 800, desc: '大規模な音楽イベント。評判が高いほど集客', need: s => s.rep >= 55, needTxt: '評判 55以上' }
];
function buyGreen(s, id) {
  ensureMgmt(s);
  const g = GREENS.find(x => x.id === id);
  if (!g) return { ok: false, msg: '' };
  if (!s.tech.green) return { ok: false, msg: '研究「通年観光計画」が必要です' };
  if (s.green[id]) return { ok: false, msg: '開業済みです' };
  if (!g.need(s)) return { ok: false, msg: `条件：${g.needTxt}` };
  if (s.money < g.cost) return { ok: false, msg: '資金が足りません' };
  s.money -= g.cost; s.stats.capex += g.cost; s.green[id] = true;
  log(s, `${g.name}を開業（${nf(g.cost)} 万円）。`, 'build');
  return { ok: true, msg: `${g.name}を開業しました` };
}
function greenYear(s) {
  let inc = 0, upk = 0;
  if (!s.green) return { inc, upk };
  GREENS.forEach(g => { if (s.green[g.id]) { inc += g.inc * (techOn(s, 'yearround') ? 1.25 : 1) * (g.cap ? clamp(liftCap(s, false) / 3000, 0.5, 3) : 1) * (0.6 + s.rep / 120) * (0.9 + 0.1 * locp(LOCS[s.loc], 'inb') + 0.1 * Math.min(1, lvOf(s, 'lodge') / 3)); upk += g.upk; } });
  return { inc: Math.round(inc), upk };
}
function seasonRP(s, met, rank) { return 3 + met * 2 + (rank === 'S' ? 2 : 0); }


