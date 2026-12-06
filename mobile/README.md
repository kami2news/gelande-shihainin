# ゲレンデ支配人 スマホ版（Flutter）

`tools/build` の mobile 版（three.js・フォント同梱、購入するまで 3 シーズン目の冬までの無料版）を、端末内の小さなサーバー（`http://localhost:8317`）から WebView で開く器。画面はすべてゲーム（KG1）が描くので、アプリ側に Material の部品は使っていない。

## 組み立て

```powershell
cd tools/build; npm install; node build.mjs mobile
cd ../../mobile; node scripts/copy_game.mjs
flutter pub get
flutter run                 # 実機・エミュレーターで試す
flutter build appbundle     # Google Play 用
flutter build ipa           # App Store 用（Mac で）
```

GitHub Actions の「mobile」でも Android の APK・AAB を組める（iOS は署名なしで組めるかの確認だけ）。

## しくみ

| 場面 | ゲーム → アプリ | アプリ → ゲーム |
|---|---|---|
| 起動 | — | 読み込む前に `window.GELANDE_EDITION`（購入済みなら `'full'`）と `window.GelandeHost` を入れる |
| 完全版を買う／購入を復元 | `GelandeHost.postMessage('{"t":"buy"}')`・`'{"t":"restore"}'` | 済んだら `window.gelandeUnlock()` |
| 引き継ぎ用ファイルを保存 | `{"t":"saveFile","name":…,"data":…}` | 共有シートで渡す（ファイル・ドライブ・メール） |
| 知らせ | — | `window.gelandeToast('…')`（ゲームのトーストで出す） |
| 戻るボタン | — | 開いている窓を閉じる（Esc と同じ）。何も開いていなければ終了 |

- 完全版は消費しない買い切りアイテム `gelande_full`。購入済みかどうかは端末に覚え、機種変更などは「購入を復元する」で戻す。
- セーブは WebView の localStorage（ポート 8317 を変えると消えるので変えない）。PC 版・Web 版との行き来は「引き継ぎ用ファイル」で。
- アプリの中では他の店（Steam など）に触れない（App Store の審査の決まり）。ゲームは `GelandeHost` があればその表示を出さない。

## 自分でやること

1. **Google Play Console**（登録料 25 ドル・本人確認）：アプリを作り、アプリ内アイテム `gelande_full`（買い切り）を作る。クローズドテストにテスター 12 人以上を 14 日間。リリース用の署名鍵（`android/key.properties`）は作ったら非公開の場所に保管。
2. **Apple Developer Program**（年 99 ドル）：App Store Connect でアプリ（バンドル ID `jp.kami2news.gelande`）と、アプリ内課金「非消耗型」`gelande_full` を作る。有料アプリ契約・税・口座の登録も必要。
3. 値段を決める（例：完全版 600〜800 円）。
