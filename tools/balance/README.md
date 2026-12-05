# 難易度のバランス確認

立地 11 か所 × 乱数 3 通り × 6 シーズンを、2 通りの遊び方で自動で回して、破産率・ランク・利益・目標の達成率を出す。

- `idle`：何もしない（できごとは最初に選べる答えを選ぶ）
- `lift`：資金に余裕があれば索道（クワッド→ペア）・コース・造雪・圧雪を足す。料金おまかせが使える難易度では使う
- `smart`・`play`：施設を順に増やす（比較用）

```
python3 mks.py          # index.html から計測用の _s.html を作る（エンジンを window.__E に出す）
node runsim.js          # 既定：DIFFS=easy,normal,hard,real POLS=idle,play SEEDS=3
POLS=idle,lift SEEDS=3 node runsim.js
OVER='{"normal":{"sK":2.2}}' node runsim.js   # 難易度の値を試しに変えて回す
```

Playwright（Chromium）が要る。_s.html はコミットしない。

## 投資の回収を見る

```
python3 mks.py
DIFF=normal node runroi.js                       # 施設を 1 段・索道を足したとき、4 シーズン平均で営業利益がどれだけ変わり何期で回収できるか
LOCS=ng_karui,niigata ONLY=snowgun node runroi.js
NOAUTO=1 ONLY=pair node runroi.js               # 料金おまかせを切って比べる
```

投資した側としない側で天気の乱数をそろえてから比べる（v86 から。前は工事費の超過判定で乱数がずれ、1 立地の結果が ±1,500 万円ぶれていた）。

## 雪と月ごとの客足を見る

```
GL=0,1,3 node runsnow.js                 # 造雪機の段ごとに、休業日・雪の薄い日・初営業日・来場・暖冬の年の利益
LOCS=nagano,niigata GL=1 node runmon.js  # 12〜3 月の来場の割合と、12/1・12/15・12/31・1/30 の積雪
```

## 先に施設を足してから回収を見る

```
PRE=course,course,course ONLY=groomer node runroi.js   # コースを 5 本にしてから、圧雪車を 1 台足したときの回収
```

## 何が客足を止めているか・売上の内訳

```
PRE=quad node util.js      # 需要／輸送力、索道・駐車場で頭打ちになった日の割合
PRE=quad node rev.js       # 売上と費用の内訳（客 1 人あたり）
ONLY=onsen2,rental_st node runroi.js   # 温泉を Lv2 まで（有料の湯）／レンタルを増強して在庫も足す
```
