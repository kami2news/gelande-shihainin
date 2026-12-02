# BGM

ゲームの BGM は `index.html` の最後に埋め込んである（曲データ → 再生エンジンの順）。このフォルダーは試聴と確認用。

| ファイル | 中身 |
|---|---|
| `demo.html` | 試聴・動作確認ページ。場面の切り替え、緊張度、音量を試せる。「自己診断」でループの継ぎ目を検査できる |
| `bgm-data.js` | 全曲の音源（AAC 80kbps を base64 で埋め込み）。`index.html` に入っているものと同じ |
| `bgm-engine.js` | 再生エンジン。`index.html` に入っているものと同じ |

公開ページ: https://kami2news.github.io/gelande-shihainin/audio/demo.html （iPhone ではマナーモードを切ってから）

## ゲームの中での鳴らし分け

| 場面 | 曲 |
|---|---|
| 開始画面 | `title` |
| 開業準備・オフシーズン・シーズン終了後 | `plan` |
| 通常営業 | `day`（資金が破産ラインに近づくほど、ピアノの刻みが入って明るい層が引く） |
| 吹雪の日 | `storm` |
| ナイター（照明あり・1日30秒以上の速さのとき） | `night` |
| 判断を迫る出来事 | `event` |
| 再生モード（借入を返し終えるまで） | `rescue` |
| グリーンシーズン | `green` |
| シーズン終了（評価 A・S／それ以外） | `resultGood` / `resultBad`（一回だけ流して `plan` へ） |
| 再生の目標達成・10シーズン完走 | `reborn` |
| 閉鎖 | `closure` |

曲を作り直したときは、元のフォルダーで `make_handoff.py` を実行して `bgm-data.js` を作り直し、`index.html` の埋め込み部分とこのフォルダーの両方を差し替える。
