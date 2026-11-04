---
title: "UIガイドライン：アイコン素材"
date: 2026-11-04
---

[glossary.md](../../implementation/glossary.md) が割り当てるアイコンのファイルを置く。どれも色を変更でき、ライトとダークで同じファイルを使う。

## ファイル

定義済みのアイコンの一覧（名前、用途、出所）は [icons.json](icons.json) に定める。見た目は、ライトとダークで並べた [index.html](index.html) で確認できる。

[svg/](svg/) が原本で、[android/](android/)、[wpf/](wpf/)、index.html はここから生成する。アイコンを増やす場合は svg/ に置いて icons.json に追記し、このフォルダで `node build.mjs` を実行する。両者が食い違うと生成は失敗する。生成物は直接編集しない。

## 色の付け方

トークンは [tokens.md「アイコン」](../tokens.md#アイコン)に従う。

| 環境 | 使うファイル | 色の指定 |
|---|---|---|
| HTML | `svg/*.svg` | `<svg>` を HTML に直接書き、親要素の CSS の `color` で指定する。`<img>` で読み込むと親の色が届かず、黒になる |
| Android（Compose） | `android/*.xml` を `res/drawable` に置く | `Icon(painterResource(R.drawable.undo), contentDescription, tint = ...)` の `tint` で指定する。省略すると `LocalContentColor` に従う |
| WPF | `wpf/Icons.xaml` を読み込む | `<Path Data="{StaticResource Icon_undo}" Fill="{DynamicResource ...}" Width="24" Height="24"/>` の `Fill` で指定する |

WPF で 24 以外の大きさにする場合は、`Path` の `Stretch` を使わず `Viewbox` で囲む。`Stretch` は図形の外接枠に合わせて拡大するため、アイコンごとに大きさと位置が変わる。

## ライセンス

扱いは [README.md「出典とライセンス」](../README.md#出典とライセンス) に従う。各ファイルの先頭に、元の素材と変更内容を記してある。

| 出所 | ライセンス文 | 元のファイルからの変更 |
|---|---|---|
| DADS イラストレーション・アイコン素材 | [LICENSE-dads-assets.txt](LICENSE-dads-assets.txt) | 塗りを `currentColor` に変更し、描画に影響しないクリップを除去 |
| DADS コード例 | [LICENSE-dads-code.txt](LICENSE-dads-code.txt) | notification-banner から取り出して SVG ファイルにしただけで、形は同じ。`info`、`success`、`warning`、`error` は、2 色の図形を 1 色の切り抜きに変換 |
| Material Symbols | [LICENSE-material-symbols.txt](LICENSE-material-symbols.txt) | 塗りを `currentColor` に変更。`subdirectory_arrow_right_rotated` は左へ 90 度回転 |

Android と WPF のファイルは、上記を各形式に変換したものである。
