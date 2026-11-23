---
title: "UIガイドライン：アイコン素材"
date: 2026-11-11
---

[glossary.md](../../implementation/glossary.md) が割り当てるアイコンのファイルを置く。どれも色を変更でき、ライトとダークで同じファイルを使う。

## ファイル

定義済みのアイコンの一覧（名前、用途）は [icons.json](icons.json) に定める。見た目は、ライトとダークで並べた [index.html](index.html) で確認できる。

どれも [Material Symbols](https://fonts.google.com/icons) Rounded の wght 400、GRAD 0、opsz 24 で、FILL 0 を `名前.svg`、FILL 1 を `名前_fill.svg` とする。どの形式も同じ名前で対になる（Android は `名前_fill.xml`、WPF は `Icon_名前_fill`）。

[svg/](svg/) が原本で、[android/](android/)、[wpf/](wpf/)、index.html はここから生成する。アイコンを増やす場合は FILL 0 と FILL 1 の 2 つを svg/ に置いて icons.json に追記し、このフォルダで `node build.mjs` を実行する。両者が食い違うと生成は失敗する。生成物は直接編集しない。

## 色の付け方

トークンは [tokens.md](../tokens.md)「アイコン」に従う。

| 環境 | 使うファイル | 色の指定 |
|---|---|---|
| HTML | `svg/*.svg` | `<svg>` を HTML に直接書き、親要素の CSS の `color` で指定する。`<img>` で読み込むと親の色が届かず、黒になる |
| Android（Compose） | `android/*.xml` を `res/drawable` に置く | `Icon(painterResource(R.drawable.undo), contentDescription, tint = ...)` の `tint` で指定する。省略すると `LocalContentColor` に従う |
| WPF | `wpf/Icons.xaml` を読み込む | `<Path Data="{StaticResource Icon_undo}" Fill="{DynamicResource ...}" Width="24" Height="24"/>` の `Fill` で指定する |

WPF で 24 以外の大きさにする場合は、`Path` の `Stretch` を使わず `Viewbox` で囲む。`Stretch` は図形の外接枠に合わせて拡大するため、アイコンごとに大きさと位置が変わる。

## ライセンス

扱いは [README.md](../README.md)「出典とライセンス」に従う。ライセンス文は [LICENSE-material-symbols.txt](LICENSE-material-symbols.txt)。元のファイルからの変更は、塗りを `currentColor` にしたことと、`subdirectory_arrow_right_rotated` を左へ 90 度回転したことだけで、各ファイルの先頭にも記してある。Android と WPF のファイルは、svg/ を各形式に変換したものである。
