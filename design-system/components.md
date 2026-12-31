---
title: "UIガイドライン：部品"
date: 2026-11-13
---

## 位置づけ

このシステムで使う部品と、DADS に無い独自の部品の定めである。プラットフォームによらない。

| 定めること | 場所 |
|---|---|
| どの部品を使うか、独自の部品の目的と振る舞い | この文書 |
| 色、寸法等の値 | [tokens.md](tokens.md) |
| Web の見本（参照実装） | DADS の部品は [studio/dads/](studio/dads/)、独自の部品は [studio/extension/components/](studio/extension/components/)。[Design Studio](design-studio.html) で一覧できる |
| プラットフォームごとの作り方 | [implementation/](../implementation/common.md) の各文書 |

独自の部品の見た目は Web の見本に揃える。Android と WPF でこの文書の振る舞いを満たせない場合は、満たせない点と代わりの方法を各実装文書に書く。

## 区分

DADS の部品は、ここに無いものもそのまま使う。HTML で作る場合は [DADS のコード例](https://design.digital.go.jp/dads/html/)を改変せずに使い、独自に実装しない。スクリーンリーダーへの対応などが織り込まれているためである。値は tokens.md のものに差し替える。WPF や Android では DADS のコンポーネントを見た目の参考とし、tokens.md の値で作る。

| 区分 | 対象 | 理由 |
|---|---|---|
| 選ばない | スイッチ | rules.md がスライドトグルを禁止している。代わりに「ラジオグループ」か、縦に並べたラジオボタンを使う |
| 独自に定義する | ステータスバー、固定配置ボタン | rules.md が求めており、DADS の一覧に無い |
| DADS の部品を使う | ハンバーガーメニューボタン、ドロワー | 定めは [tokens.md](tokens.md)「ハンバーガーメニューとドロワー」。DADS が影で示す縁には枠線を加え、影は `elevation-overlay` に置き換える。44 のアイコンボタンは 48 の操作範囲に編集する |
| DADS の部品を使う | 水平メニュー | 定めは [tokens.md](tokens.md)「水平メニュー」 |
| DADS の部品を使う | メニューリスト | 定めは [tokens.md](tokens.md)「メニューリスト」。`regular` の高さ 44 は 48 の操作範囲に編集する |
| 独自に定義する | ラジオグループ | スイッチの代わり。選択肢を横につなげた形で、状態を選択肢の言葉で示す |
| DADS の部品を使う | テーブル | 数値の列の揃え方と合計の行を加える。定めは「表」 |
| 独自に定義する | グラフ | DADS に該当する部品が無い。定めは「グラフ」 |
| 独自に定義する | 検索ボックス | DADS の部品は選択欄と入力欄の横並びが縮まず、狭い幅で親からはみ出す（[rules.md](../rules.md)「子要素を親要素からはみ出させない」）。見た目は DADS に合わせ、狭い幅では 2 行に積む |

## 独自の部品

「未定」は、そのプラットフォームの作り方をまだ定めていないことを示す。Web 以外で使う場合は、作り方を実装文書に加えてから使う。

| 部品 | 用途 | Web の見本 | Android | WPF |
|---|---|---|---|---|
| 「ラジオグループ」 | 選択肢から 1 つを選ぶ。横一列はスイッチの代わり | [radio-group](studio/extension/components/radio-group/radio-group.html) | [android.md](../implementation/android.md)「ラジオグループ」 | [wpf.md](../implementation/wpf.md)「ラジオグループ」 |
| 検索ボックス | 検索対象の選択と語の入力。狭い幅では縦に積む | [search-box](studio/extension/components/search-box/search-box.html) | 未定 | 未定 |
| 「グラフ」 | 割合、推移、大小を図で見せる | [donut](studio/extension/components/chart/donut.html)、[line](studio/extension/components/chart/line.html)、[bar](studio/extension/components/chart/bar.html)、[bar-break](studio/extension/components/chart/bar-break.html) | 未定 | 未定 |
| 数値の表 | 金額、割合等の表（「表」） | [numeric-table](studio/extension/components/numeric-table/numeric-table.html) | 未定 | 未定 |
| ステータスバー | 現在の状態と通知（[rules.md](../rules.md)「ステータスバーで現在の状態を示す」、[common.md](../implementation/common.md)「ステータスバー」） | [statusbar](studio/extension/components/statusbar/statusbar.html) | 下部アプリ通知で代える（[android.md](../implementation/android.md)「ステータスバー」） | 使う（[wpf.md](../implementation/wpf.md)「ステータスバー」） |
| 下部アプリ通知 | 縦に狭い画面でステータスバーの代わり | [snackbar](studio/extension/components/transient/snackbar.html) | [android.md](../implementation/android.md)「ステータスバー」 | 使わない |
| 上部アプリ通知 | ボタンの要る通知。ステータスバーと組み合わせる | [toast](studio/extension/components/transient/toast.html) | 使わない | [wpf.md](../implementation/wpf.md)「上部アプリ通知」 |
| 固定配置ボタン | 画面で最も典型的な操作 | 無し | [android.md](../implementation/android.md)「固定配置ボタン」 | 未定 |
| 状態インジケーター | 稼働中、同期中等の状態 | [status-indicator](studio/extension/components/status-indicator/status-indicator.html) | 未定 | [wpf.md](../implementation/wpf.md)「状態インジケーター」 |
| バッジ | 件数、未読 | [badge](studio/extension/components/badge/badge.html) | 未定 | 未定 |
| スケルトン | 読み込み中の場所取り | [skeleton](studio/extension/components/skeleton/skeleton.html) | 未定 | 未定 |
| 空の状態 | 次にすることを示す（[rules.md](../rules.md)「空の画面では次にすることを示す」） | [empty-state](studio/extension/components/empty-state/empty-state.html) | 未定 | [wpf.md](../implementation/wpf.md)「空の状態」 |
| ボタンの配置 | 主操作とキャンセルの並び（[rules.md](../rules.md)「ボタンは戻る側を左、進む側を右に並べる」） | [actions](studio/extension/components/actions/actions.html) | 未定 | [wpf.md](../implementation/wpf.md)「ボタンの並び」 |
| 警告ボタン | 破壊的な操作 | [destructive-button](studio/extension/components/destructive-button/destructive-button.html) | 未定 | [wpf.md](../implementation/wpf.md)「警告ボタン」 |
| タグ、本文のインライン要素、記事のメタ情報、コードブロック、コラム、前後の記事 | 文書サイトの記事 | [tag](studio/extension/components/tag/tag.html) ほか | 使わない | 使わない |

## ラジオグループ

対応規則：[rules.md](../rules.md)「ボタンには押した結果を書く」

選択肢を横につなげ、選択中のものを塗りで示すラジオボタンである。スイッチと同じ場所に置け、どちらの状態かを選択肢の言葉で示す。

### 使う場面

- 【推奨】スイッチを置きたくなる設定（例：自動保存［する｜しない］）や、2〜3 個の短い選択肢から選ぶ設定に使う。
- 狭い画面で横一列に収まらない場合や、選択肢が多い、文言が長い場合は、縦一列とする。
- 選択肢ごとに説明を添える場合は、縦に並べたラジオボタンとする。規則はどちらでも満たす。

### 形

- 選択肢を 1 つの枠（`color-border`、角の丸み `radius-control`）に収め、選択肢の間に同じ色の線を引く。
- 選択中の選択肢に接する外枠と区切り線は、選択中の背景と同じ色にする。塗りの輪郭を枠の線で欠けさせないため。
- 横一列と縦一列の 2 つの形がある。
- 横一列：見出しを左に置く。縦に並べた複数のグループでは、選択肢の左端を揃える。狭い幅では、選択肢が行の残りを等分する。収まらなければ見出しの下へ折り返す。
- 縦一列：見出しを上に置き、選択肢を幅いっぱいに積む。文字は左に寄せる。角の丸みは一番上と一番下の選択肢の外側にだけ付ける。
- 高さはマウス操作で `size-control-sm`、タッチ操作で `size-control-md` とする。

### 状態

| 状態 | 背景 | 文字 |
|---|---|---|
| 選択していない | `color-button` | `color-text` |
| ホバー | `color-button-hover` | `color-button-text-hover`、下線（WPF を除く） |
| 押下 | `color-button-active` | `color-button-text-active`、下線（WPF を除く） |
| 選択中 | `color-accent-fill` | `color-on-accent-fill` |
| 無効 | `color-button` | `color-disabled-text` |
| 選択中かつ無効 | `color-disabled` | `color-on-disabled` |

- 選択中のものは押しても変わらないため、ホバーと押下の変化を付けない。
- 選択中に印（チェック等）を加えない。印の分だけ文字が動く（[rules.md](../rules.md)「状態や文言の変化で表示位置を動かさない」）。
- 高コントラストモードでは、選択中を図と地の反転で示す（[tokens.md](tokens.md)「高コントラストモード」）。

### 操作と読み上げ

- 支援技術には、見出しを名前とするラジオボタンのまとまりとして伝える。
- Tab ではグループに 1 回だけ止まり、選択中の選択肢にフォーカスを置く。
- 矢印キーでは、フォーカスと選択を同時に次の選択肢へ移す。標準のラジオボタンと同じ動きである。無効の選択肢は飛ばす。
- 選択肢のどこを押しても選べるようにする（[rules.md](../rules.md)「操作要素を小さくしない」）。
- フォーカスの枠が隣の選択肢に隠れないよう、フォーカス中の選択肢を前面に出す。

## グラフ

対応規則：[rules.md](../rules.md)「色だけで情報を表さない」

### 種類の選び方

| 見せたいこと | 種類 |
|---|---|
| 全体に占める割合 | 円グラフ。中央を空けた輪とし、8 項目までとする |
| 時間に沿った動き | 折れ線グラフ。系列は 4 本程度までとする |
| 期間ごとの量、その中の 1 つ | 縦の棒グラフ |
| 項目ごとの大小と順位 | 横の棒グラフ。大きい順に並べる |
| 期間ごとの量と、その内訳の動き | 積み上げ棒グラフ |

- 【必須】単位や桁の違う 2 つの量を、左右 2 本の軸で 1 つのグラフに重ねない。グラフを分ける。
- 【必須】棒グラフの軸は 0 から始める。
- 【必須】棒グラフ（縦、横、積み上げ）で一部の棒だけが飛び出し、ほかの棒を比べられなくなる場合は、飛び出した棒の途中を省略する。
  - 軸の目盛りは、残りの棒に合わせる。飛び出した棒だけを、軸の端より先へ伸ばす。
  - 軸の端より先に、棒を横切る 2 本の波線を入れ、波線の間を置いた面の色で抜く。省略していない棒には入れない。
  - 省略した棒には、必ず値を書く。長さから値を読めないため。
  - 省略するのは、残りの最大の 2 倍を超える棒とし、本数は全体の 3 分の 1 までとする。それより多い場合は飛び出しではないので、省略せずに全体を見せる。
- 折れ線グラフは途中を省略しない。傾きが実際と変わるため。飛び出した系列は、グラフを分ける。

### 系列の色

- 【必須】系列の色は [tokens.md](tokens.md)「グラフ」の `color-data-*` から選ぶ。8 つ目以降の系列は、色を増やさず「その他」にまとめる。
- 【必須】「その他」「それ以外」のように残りをまとめた系列は、必ず `color-data-other`（グレー）とする。ほかの系列にグレーを使わない。
- 【必須】色は系列そのものに割り当てる。並び順、順位、表示中の数で決めない。
  - 同じデータを別の種類のグラフや表で見せるときは、同じ系列を同じ色とする。
  - 一部の系列を非表示にしたとき、絞り込んだとき、期間を変えたときも、残りの系列の色を変えない。空いた色を詰めない。
  - 1 つのソフトの中では、画面が違っても同じ系列を同じ色とする。
- 【必須】系列を色だけで分けない。名前を図形のそばに書き、折れ線では線の先の印の形も系列ごとに変える。隣り合う塗りの間には、置いた面の色で 2 のすき間を空ける。
- 系列が 1 つのグラフは `color-accent-fill` とする。今の期間だけを目立たせる場合は、ほかの期間を `color-border` とする。この場合のグレーは系列を表さない。
- 比べるための基準（元本、前年等）は `color-text-secondary` の点線、平均や上限は `color-text` の破線とする。

### 名前と数値

- 【推奨】凡例を置かず、名前と値を図形のそばに書く。色を見比べて凡例と行き来する必要が無くなる。

| 種類 | 書く場所 |
|---|---|
| 円グラフ | 扇の外側に名前、その下に割合を大きく書く。中央に時期、題、合計を置く |
| 折れ線グラフ | 線の先に名前と今の値 |
| 縦の棒グラフ | 目立たせる棒と、省略した棒の上に値。ほかの棒には書かない |
| 横の棒グラフ | 軸の左に名前、棒の先に値 |
| 積み上げ棒グラフ | 最後の棒の右に名前、棒の上に合計 |

- 【必須】文字は `color-text` か `color-text-secondary` とし、系列の色にしない。
- 数値は太字で大きく、単位は小さくする。
- 名前どうしが重なる場合は上下に離し、図形から離れたものは引き出し線（`color-border`）でつなぐ。
- 軸の線は 0 を `color-border`、ほかを `color-divider` とする。目盛りは切りのよい数とし、単位は軸の上に 1 度だけ書く。
- 【必須】同じ数値を表でも見られるようにする。支援技術には、グラフを 1 つの図として要点の文で伝え、値は表で伝える。
- 狭い幅や大きい倍率で名前と値を重ねずに置けない場合は、グラフを隠して表を開く。

## 表

数値を含む表の定めである。部品は DADS のテーブルを使う。

- 【必須】数値の列は、見出しも含めて右に揃え、等幅の数字とする。小数の桁数は列の中で揃える。桁の位置で大小を比べられるようにするため。
- 文字の列は左に揃える。
- 単位は見出しに「金額（円）」のように書き、セルでは繰り返さない。列の中で単位が混ざる場合と、割合の `%` はセルに書く。
- 負の数は `−`（U+2212）を付ける。増減の列では、正の数にも `+` を付ける。
- 【必須】0 と、値が無いことを書き分ける。0 は `0`、値が無い、または計算できない場合は `—` とし、空欄にしない。
- 合計の行は最後に置き、上に `color-text` の太さ 2 の線を引き、太字とする。
- グラフと並べる場合は、項目名の左に系列の色の印を付ける。
- 狭い幅で収まらない場合は、行と列を見比べる表は表の中だけを横スクロールさせ、1 行ずつ読む一覧は 1 行を縦に積む。横スクロールさせる表は、キーボードでもスクロールできるようにする。
