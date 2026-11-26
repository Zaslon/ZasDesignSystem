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
| 独自に定義する | 検索ボックス | DADS の部品は選択欄と入力欄の横並びが縮まず、狭い幅で親からはみ出す（[rules.md](../rules.md)「子要素を親要素からはみ出させない」）。見た目は DADS に合わせ、狭い幅では 2 行に積む |

## 独自の部品

「未定」は、そのプラットフォームの作り方をまだ定めていないことを示す。Web 以外で使う場合は、作り方を実装文書に加えてから使う。

| 部品 | 用途 | Web の見本 | Android | WPF |
|---|---|---|---|---|
| 「ラジオグループ」 | 選択肢から 1 つを選ぶ。横一列はスイッチの代わり | [radio-group](studio/extension/components/radio-group/radio-group.html) | [android.md](../implementation/android.md)「ラジオグループ」 | [wpf.md](../implementation/wpf.md)「ラジオグループ」 |
| 検索ボックス | 検索対象の選択と語の入力。狭い幅では縦に積む | [search-box](studio/extension/components/search-box/search-box.html) | 未定 | 未定 |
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
