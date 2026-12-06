# 配信用ビルド

`index.html` と `audio/m4a/` から、配信先ごとの版を作る。

```
cd tools/build
npm install
node build.mjs web       # Web 体験版 → dist/web（kami2news/gelande に置く）
node build.mjs desktop   # PC 版（完全版・オフライン）→ dist/desktop（desktop/ の Electron が読む）
node build.mjs mobile    # スマホ版（購入まで体験版・オフライン）→ dist/mobile（mobile/ の Flutter が読む）
node build.mjs all
```

| 版 | `GELANDE_EDITION` | three.js・フォント | 置き場所 |
|---|---|---|---|
| web | `trial`（3 シーズン目の冬まで） | CDN・Google Fonts | kami2news/gelande（GitHub Pages） |
| desktop | `full` | 同梱（`vendor/three`・`fonts`） | Electron（Steam） |
| mobile | `trial` → 購入で `gelandeUnlock()` | 同梱 | Flutter の WebView（App Store・Google Play） |

- 店のリンクは `store.json`（`steam`・`appStore`・`googlePlay`）。空なら体験版の終わりの画面で「準備中」と出る。ストアのページが決まったら書いて web を作り直す。
- 体験版のシーズン数は `index.html` の `TRIAL_SEASONS`。
- 圧縮は html-minifier-terser。ビルドの成果物（`dist/`）はコミットしない。

## 公開版（Web 体験版）の更新

```
node build.mjs web
cp dist/web/index.html ../../../gelande/index.html
rm -rf ../../../gelande/audio && cp -r dist/web/audio ../../../gelande/audio
# gelande で commit・push
```
