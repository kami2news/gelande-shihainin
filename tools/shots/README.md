# 索道の搬器・山麓の駅の 3D スクリーンショット

型式・メーカーごとに 3D の搬器と山麓の駅（原動所）を撮り、型式ごとの一覧画像にまとめる。

```
npm i three@0.160.0                      # このフォルダで（CDN の代わりに手元の three.js を使う）
sed 's#https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js#http://game.local/three/build/three.module.js#; s#https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/#http://game.local/three/examples/jsm/#' ../../index.html > game.html
python3 -c "…"                            # counts.json（型式ごとのメーカー数）は index.html の LIFT_MAKERS から作る
TYPES=quad,six node shoot.js             # out/ に 型式_メーカー番号_car.png / _stn.png
JOBS=gondola:0,funitel:2 node shoot.js   # 指定した組だけ撮り直す
python3 sheet.py                         # sheets/ に型式ごとの一覧
```

ページは Playwright の route で game.local から配る（サーバーは立てない）。天気は window.__W3 で快晴、時刻は __setDayF で昼にする。
