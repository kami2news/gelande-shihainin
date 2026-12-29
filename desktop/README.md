# ゲレンデ支配人 PC 版（Electron・Steam 向け）

`tools/build` で作った完全版（three.js とフォントを同梱、ネットなしで動く）を Electron で包む。

## 組み立て

```
cd tools/build && npm install && node build.mjs desktop
cd ../../desktop && npm install
npm start            # 試しに起動
npm run dist:win     # Windows（release/win-unpacked）
npm run dist:mac     # Mac（release/mac-universal、Intel と Apple シリコンの両方）
```

Windows と Mac の両方は GitHub Actions の「desktop」で組み立てられる（Actions → desktop → Run workflow、または `v` で始まるタグを push）。成果物 `gelande-windows`・`gelande-mac` をダウンロードして Steam に上げる。

## 中身

- ゲームは `app://game/` から配る（`main.js`）。外へのリンクはふだんのブラウザで開く。
- F11・Alt+Enter で全画面。窓の大きさと位置は次の起動で戻る。
- セーブはゲーム内の保存に加えて、次のファイルにも書く（ゲームが `window.gelandeDesktop.persist` を呼ぶ）。ゲーム内の保存が空なら起動時にここから戻す。
  - Windows：`%APPDATA%\gelande-shihainin\save\gelande-save.json`
  - Mac：`~/Library/Application Support/gelande-shihainin/save/gelande-save.json`
- 手で残すセーブ枠と、シーズン初めの自動の控えは、同じフォルダの `slots.json`。
- 写真は「ピクチャ/ゲレンデ支配人」に JPEG で残す。
- 「文字と画面の大きさ」は、PC 用の並びが崩れないように窓の幅と高さで上限をかける。
- ゲームに渡す機能は `preload.js` にある分だけ（決まった名前のファイル・写真・画面の大きさ）。
- Web 体験版で書き出した「引き継ぎ用ファイル」は、メニュー「セーブの書き出し・読み込み」から読み込める。

## Steamworks の設定（登録が済んだら）

| 項目 | 値 |
|---|---|
| デポ | Windows 用（OS：Windows 64 ビット）と Mac 用（OS：macOS）の 2 つ |
| 起動オプション（Windows） | 実行ファイル `Gelande.exe` |
| 起動オプション（Mac） | 実行ファイル `ゲレンデ支配人.app` |
| Steam クラウド（Auto-Cloud） | ルート `WinAppDataRoaming`・サブディレクトリ `gelande-shihainin/save`・パターン `*.json`。Mac はルートの上書きで `MacAppSupport` → `gelande-shihainin/save` |
| 容量の目安 | 1 MB・ファイル 4 個 |

上げ方は SteamPipe（`steamcmd` の `run_app_build`）。`steam/` の雛形の app id・depot id を、登録後に決まった番号に書き換えて使う。

## まだのこと

- Mac の公証（Apple Developer Program の登録後。いまは ad-hoc 署名で、Steam から入れれば起動できる）
- Steam の実績・オーバーレイ（steamworks.js を入れる。進捗表 No.60、発売後でもよい）
