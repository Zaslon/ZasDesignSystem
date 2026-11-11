---
title: "UIガイドライン：ローカルデザインシステム"
date: 2026-11-11
---

## 位置づけ

デジタル庁デザインシステム（以下 DADS）を基に、作成するソフトの見た目の具体値を定める[ローカルデザインシステム](https://design.digital.go.jp/dads/guidance/local-design-system/)である。値は [tokens.md](tokens.md) に定める。使う部品と独自の部品の定めは [components.md](components.md) に定める。[local-design-studio-v5.0.html](local-design-studio-v5.0.html) は、部品の見本を見ながらトークンの値を調整し、書き出すためのツールである。ツールが表示する独自の部品の見本は、Web の参照実装を兼ねる。部品の定めは components.md にあり、ツールの見本はそれに従う。tokens.md は、ツールの「エクスポート」の「Markdown」で生成し、手で編集しない。ツールの変数との対応表とコントラストの測定値は、「Markdown（付録）」で [tokens-appendix.md](tokens-appendix.md) に生成する。生成の雛形とツールの初期値は [studio/default.md](studio/default.md) である。ツールで変えない部分は default.md を編集し、ツールを生成し直してから書き出す。ツールの構成と更新手順は [studio/README.md](studio/README.md) に記す。

[principles.md](../principles.md) と [rules.md](../rules.md) は UI の振る舞いを定める独自の指針であり、DADS に依存しない。DADS に関する事項と具体値はこのフォルダに書き、指針へ持ち込まない。

参照の向きは次のとおりとする。

| 文書 | 参照先 |
|---|---|
| このフォルダ | DADS、rules.md |
| [implementation/](../implementation/common.md) | rules.md、tokens.md、components.md |
| principles.md、rules.md | DADS を参照しない。rules.md から tokens.md へは役割名とリンクのみ |

## トークンの参照先

対応規則：[rules.md](../rules.md)「色はトークンから選ぶ」

ソフトの色や寸法は、トークンを参照して決める。参照先は次の順とする。

1. そのソフトのリポジトリにあるトークン
2. [tokens.md](tokens.md)

ソフトのリポジトリのトークンは、tokens.md の役割名を引き継ぎ、「維持する骨格」を下回らないようにする。

ソフトから参照するのは役割のトークン（`color-text`、`color-accent-fill` 等）とする。原色の段階（`key-*`、`gray-*` 等）は役割の値を決めるためのもので、ソフトから直接参照しない。ブランド補助色は、tokens.md に定める用途に限って参照する。

次のものは参照先としない。

- [studio/default.md](studio/default.md)：tokens.md の雛形で、書き出し前の値を含む。
- [local-design-studio-v5.0.html](local-design-studio-v5.0.html) の見本と「色の段階」：表示する値は、ブラウザに保存した調整中の状態で変わる。独自の部品の作りの参照実装としては使う。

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

無効表示のコントラストは、[rules.md](../rules.md)「色の決め方」のとおり基準の対象外とする。

## DADS から編集した点

| 項目 | DADS の初期値 | このシステム |
|---|---|---|
| キーカラー | 青 | 生成した tokens.md の値を用いる |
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

使う部品の区分と独自の部品の定めは [components.md](components.md) に記す。DADS のコードと独自拡張の分け方は [studio/README.md](studio/README.md) に記す。

## 出典とライセンス

出典：[デジタル庁デザインシステムウェブサイト](https://design.digital.go.jp/dads/)のコンテンツを加工して作成。本書はデジタル庁が作成したものではない。

| 素材 | ライセンス | 扱い |
|---|---|---|
| DADS デザイントークンの値 | MIT | [LICENSE-design-tokens.txt](LICENSE-design-tokens.txt) を同梱する |
| デジタル庁「デザインシステム コード例（HTML版）」の一部 | MIT | [studio/dads/](studio/dads/) に改変せず同梱し、[ライセンス文](studio/dads/LICENSE)も置く。[local-design-studio-v5.0.html](local-design-studio-v5.0.html) は著作権表示とライセンス全文を画面に表示する |
| Noto Sans JP、Noto Sans Mono、Noto Serif Display、Noto Serif JP | SIL OFL 1.1 | フォントを同梱するソフトは、OFL の全文も同梱する |
| デジタル庁「イラストレーション・アイコン素材」 | [利用規約](icons/LICENSE-dads-assets.txt) | [icons/](icons/README.md) の加工済みの素材を使うソフトは、出典と加工内容を示す。例：「イラストレーション・アイコン素材」（デジタル庁）（https://www.digital.go.jp/policies/servicedesign/designsystem/Illustration_Icons）を元に、色を変更できるよう加工して使用しています。国が作成したように見せない |
| DADS コード例から取り出したアイコン | MIT | 同梱するソフトは、[ライセンス文](icons/LICENSE-dads-code.txt)も同梱する |
| Material Symbols | Apache 2.0 | 同梱するソフトは、[ライセンス文](icons/LICENSE-material-symbols.txt)も同梱する。[icons/](icons/README.md) のファイルは変更箇所を各ファイルの先頭に記してあり、この記述を消さない |

ソフトのアイコンと、そこから取った色は DADS の素材ではない。
