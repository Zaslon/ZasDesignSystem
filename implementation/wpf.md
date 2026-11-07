---
title: "UIガイドライン：実装（WPF）"
date: 2026-11-07
---

WPF 固有の実装方針。共通事項は [common.md](common.md) に従う。

## 文字列と省略

- `TextWrapping="Wrap"` は、暗黙のスタイルだけでなくキー付きの `TextBlock` スタイルにも明示する。
- `TextTrimming="CharacterEllipsis"` は `TextWrapping="NoWrap"` と組み合わせる。折り返しが有効だと省略記号が出ない。
- 横スクロールは使わず、折り返しと省略で収める。パネル類の `ScrollViewer` では `HorizontalScrollBarVisibility="Disabled"` にする。
- URL やパスの途中省略は、自前で制御する。

## 影と描画

- `DropShadowEffect` は文字を含む要素に付けない。文字がにじむ。
- 影を使う場合は、文字を含まない背景に付けて、文字を前に重ねる。

## ライト・ダーク

- 色・ブラシと、スタイル・テンプレートを別の `ResourceDictionary` に分ける。スタイル内の `StaticResource` は辞書読み込み時に値が結び付くため、配色を差し替えても反映されないことがある。
- ライト・ダークの配色辞書は同じキーを持たせ、起動時に選んだ辞書を外見の辞書より先に読み込む。
- 起動中に配色を切り替える場合は参照に `DynamicResource` を使う。起動時だけ切り替える場合は、その制約を設定欄に示す。
- OS のアプリモードは `HKCU\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize` の `AppsUseLightTheme`（1 はライト）を参照する。
- 暗黙の `TextBlock` スタイルで文字色を固定すると、ボタン内の文字も親の文字色を継がない。親の色を継がせる箇所では空のスタイルを指定し、暗黙のスタイルを外す。

## 視覚効果の抑制

- Windows の「アニメーション効果」は `SystemParameters.ClientAreaAnimation` で読む。
- 抑制時はアニメーションを省略する。

## 元に戻す

- `TextBox` 自身の Ctrl+Z / Ctrl+Y は優先する。
- 入力欄にフォーカスがあるときは、アプリ全体の元に戻すをショートカットで実行しない。入力欄に戻せる履歴がないとき、キーが親まで届いてアプリのデータを戻す場合がある。メニューからの実行は妨げない。

## TabItem とウィンドウキャプチャ

- `TabItem` のカスタムテンプレートでは、見出しの `ContentPresenter` に `ContentSource="Header"` を付ける。省略するとページ内容が見出し枠に描かれ、スクロールや `FlowDocument` の表示に問題が起きることがある。
- OBS 等のウィンドウキャプチャを前提とする場合、別ウィンドウになる `MessageBox`、`ContextMenu`、`ComboBox` のプルダウン、`Popup`、`ToolTip`、ファイルダイアログは配信画面に映らない。確認・通知・メニューなど必要な UI はメインウィンドウ内に描く。
- `WindowStyle="None"` でタイトルバーを隠す場合、未保存状態などタイトルバーに載せていた情報もウィンドウ内に表示する。
