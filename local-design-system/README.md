---
title: "UIガイドライン：ローカルデザインシステム"
date: 2026-11-04
---

## 位置づけ

デジタル庁デザインシステム（以下 DADS）を基に、作成するソフトの見た目の具体値を定める[ローカルデザインシステム](https://design.digital.go.jp/dads/guidance/local-design-system/)である。値は [tokens.md](tokens.md) に定める。[local-design-studio-v5.0.html](local-design-studio-v5.0.html) は、部品の見本を見ながらトークンの値を調整するためのツールである。初期値は tokens.md の値とし、調整した値は tokens.md へ手で反映する。ツールの値の対応表とコントラストの表は、ツールの「エクスポート」の「Markdown」で書き出し、[sw-tokens.md](sw-tokens.md) として置く。sw-tokens.md は手で編集しない。ツールの構成と更新手順は [studio/README.md](studio/README.md) に記す。

[principles.md](../principles.md) と [rules.md](../rules.md) は UI の振る舞いを定める独自の指針であり、DADS に依存しない。DADS に関する事項と具体値はこのフォルダに書き、指針へ持ち込まない。

参照の向きは次のとおりとする。

| 文書 | 参照先 |
|---|---|
| このフォルダ | DADS、rules.md |
| [implementation/](../implementation/common.md) | rules.md、tokens.md |
| principles.md、rules.md | DADS を参照しない。rules.md から tokens.md へは役割名とリンクのみ |

## 基にする版

| 対象 | 版 |
|---|---|
| DADS サイト | β版 v2.18.2 |
| `@digital-go-jp/design-tokens` | 2.1.0 |
| [DADS コード例（HTML版）](https://design.digital.go.jp/dads/html/) | v20261021（commit `caa50d7`） |

## 維持する骨格

次の項目は DADS がアクセシビリティの骨格として維持を求めている。値を編集する場合も、下回らないようにする。

- 文字と背景のコントラスト比は 4.5:1 以上、文字以外の要素は 3:1 以上とする。
- 意味色の色相と意味の結び付きを変えない（成功は緑、エラーは赤、警告は黄・橙）。
- 本文と UI の文字は 16px 以上を基準とし、読み物の本文の行高は文字サイズの 1.5 倍以上とする。
- 操作要素のターゲットサイズを確保する。
- フォーカス表示を変更しない。
- 強制カラーモードでも要素の境界と状態を判別できるようにする。
- レイアウトはリキッドとし、見た目の並びと読み上げ順をできるだけ一致させる。

無効表示のコントラストは、[rules.md「色の決め方」](../rules.md#色の決め方)のとおり基準の対象外とする。

## DADS から編集した点

| 項目 | DADS の初期値 | このシステム |
|---|---|---|
| キーカラー | 青 | ZasDict for Windows の青紫から作った独自の段階 |
| リンク文字 | 青 | キーカラー。リンクは下線で示すため、色相を増やさない |
| リンクの押下、エラーの色 | `orange-800`、`red-800` | `orange-900`、`red-900`。`color-surface` の上でも 4.5:1 を確保する |
| ダークモード | 定義なし | 独自に定義する。背景は黒ではなくグレー（`#181818`）とする |
| 影 | elevation 1〜8 | 原則使わず、面の明暗と枠線で表す。重なる要素（上部アプリ通知、下部アプリ通知、ドロワー）にだけ `elevation-overlay` を許可する |
| エレベーション | 影の段階 | 面の段階 0〜3 とし、ダークで背景を段階ごとに明るくする（`color-surface`〜`color-surface-3`）。影とは結び付けない |
| 角丸 | 5 段階の目安 | 部品ごとに 12 / 8 / 6。長丸は使わない |
| 書体 | Noto Sans JP、Noto Sans Mono | ディスプレイ書体に Noto Serif Display と Noto Serif JP を追加する |
| 余白 | 8px 基準の考え方のみ | 段階を定める |
| 動き | 定めなし | 所要時間を定める |

## コンポーネント

コンポーネントの詳細な仕様は定めない。HTML で作る場合は [DADS のコード例](https://design.digital.go.jp/dads/html/)を改変せずに使い、独自に実装しない。スクリーンリーダーへの対応などが織り込まれているためである。値は [tokens.md](tokens.md) のものに差し替える。WPF や Android では DADS のコンポーネントを見た目の参考とし、tokens.md の値で作る。

| 区分 | 対象 | 理由 |
|---|---|---|
| 選ばない | スイッチ | rules.md がスライドトグルを禁止している |
| 独自に定義する | ステータスバー、固定配置ボタン | rules.md が求めており、DADS の一覧に無い |
| DADS の部品を使う | ハンバーガーメニューボタン、ドロワー | 定めは [tokens.md「ハンバーガーメニューとドロワー」](tokens.md#ハンバーガーメニューとドロワー)。DADS が影で示す縁には枠線を加え、影は `elevation-overlay` に置き換える。44 のアイコンボタンは 48 の操作範囲に編集する |
| DADS の部品を使う | 水平メニュー | 定めは [tokens.md「水平メニュー」](tokens.md#水平メニュー) |
| DADS の部品を使う | メニューリスト | 定めは [tokens.md「メニューリスト」](tokens.md#メニューリスト)。`regular` の高さ 44 は 48 の操作範囲に編集する |
| 独自に定義する | ラジオグループ | スイッチの代わり。ネイティブのラジオを横につなげた形で、状態を選択肢の言葉で示す |
| 独自に定義する | 検索ボックス | DADS の部品は選択欄と入力欄の横並びが縮まず、狭い幅で親からはみ出す（[rules.md「子要素を親要素からはみ出させない」](../rules.md#子要素を親要素からはみ出させない)）。見た目は DADS に合わせ、狭い幅では 2 行に積む |

DADS のコードと独自拡張の分け方は [studio/README.md](studio/README.md) に記す。

## 出典とライセンス

出典：[デジタル庁デザインシステムウェブサイト](https://design.digital.go.jp/dads/)のコンテンツを加工して作成。本書はデジタル庁が作成したものではない。

| 素材 | ライセンス | 扱い |
|---|---|---|
| DADS デザイントークンの値 | MIT | [LICENSE-design-tokens.txt](LICENSE-design-tokens.txt) を同梱する |
| デジタル庁「デザインシステム コード例（HTML版）」の一部 | MIT | [studio/dads/](studio/dads/) に改変せず同梱し、[ライセンス文](studio/dads/LICENSE)も置く。[local-design-studio-v5.0.html](local-design-studio-v5.0.html) は著作権表示とライセンス全文を画面に表示する |
| Noto Sans JP、Noto Sans Mono、Noto Serif Display、Noto Serif JP | SIL OFL 1.1 | フォントを同梱するアプリは、OFL の全文も同梱する |
| デジタル庁「イラストレーション・アイコン素材」 | [利用規約](icons/LICENSE-dads-assets.txt) | [icons/](icons/README.md) の加工済みの素材を使うアプリは、出典と加工内容を示す。例：「イラストレーション・アイコン素材」（デジタル庁）（https://www.digital.go.jp/policies/servicedesign/designsystem/Illustration_Icons）を元に、色を変更できるよう加工して使用しています。国が作成したように見せない |
| DADS コード例から取り出したアイコン | MIT | 同梱するアプリは、[ライセンス文](icons/LICENSE-dads-code.txt)も同梱する |
| Material Symbols | Apache 2.0 | 同梱するアプリは、[ライセンス文](icons/LICENSE-material-symbols.txt)も同梱する。[icons/](icons/README.md) のファイルは変更箇所を各ファイルの先頭に記してあり、この記述を消さない |

アプリのアイコンと、そこから取った色は DADS の素材ではない。
