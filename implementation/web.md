---
title: "UIガイドライン：実装（Web）"
date: 2026-11-07
---

Web 固有の実装方針。共通事項は [common.md](common.md) に従う。

## 使う素材

- [../local-design-system/web/design-system.css](../local-design-system/web/design-system.css) を基準にする
- [../local-design-system/web/high-contrast.css](../local-design-system/web/high-contrast.css) を高コントラスト用に使う
- 独自部品は [../local-design-system/studio/extension/](../local-design-system/studio/extension/) の見本に合わせ、必要な CSS / JavaScript も同梱する
- アイコンは [../local-design-system/icons/README.md](../local-design-system/icons/README.md) の SVG を使う
- アプリには必要なファイルの写しを置き、直接編集しない。tokens は Local Design Studio の「エクスポート」>「Markdown」で出力し、CSS は [studio/README.md](../local-design-system/studio/README.md) の手順で再生成・出力する。
- CSS は `design-system.css`、`high-contrast.css`、アプリの CSS の順で読み込む。アプリ側では見た目を上書きせず、配置・余白・幅を調整する。
- 同梱するライセンス表示は [../local-design-system/README.md](../local-design-system/README.md) に従う。`design-system.css` 冒頭のライセンス文は削除しない。

## 実装ルール

- アプリの CSS は見た目を上書きせず、配置や間隔だけを調整する。
- DADS 部品はクラス名・`data-*` 属性・読み上げ用要素を省略しない。
- `command` / `commandfor` を使う場合は対応ブラウザを前提にする。ダイアログやドロワーは `showModal()` / `close()` を使う。
- `color-background` を基準にしてテーマ切り替えを行う。
- CSS では原色でなく役割トークン `--sw-color-*` を使う（例：`color-text` は `--sw-color-text`）。

## テーマ

- `data-theme` が無い場合は OS 設定に従い、固定する場合は HTML に `data-theme="light"` または `data-theme="dark"` を付ける。
- `<meta name="color-scheme" content="light dark">` を置く。
- `theme-color` は `color-background` の現在値に同期する。
- Android の PWA では、初回描画前にルート背景と `theme-color` を揃える。初期メタタグで OS のライト・ダーク別の色を指定し、CSS の後・アプリの JavaScript より前に置いたインラインスクリプトで保存済みテーマを反映してから、両方の `theme-color` を現在の `--sw-color-background` に更新する。
- テーマ切り替え時は `data-theme` と OS の `prefers-color-scheme` の変化を監視して `theme-color` を同期する。アプリ設定が OS 設定を上書きする場合、初期メタタグの `media` 判定だけでは切り替え後の値が揃わないため、両方のメタタグを更新する。
- テーマを `localStorage` に保存する場合は、保存値が `light` / `dark` のときだけ適用する。プライベートブラウズ等でストレージにアクセスできない場合も、初期表示や画面操作が失敗しないように扱う。
- `color-background` を変更した場合は、初期 `theme-color` の値も更新する。CSP でインラインスクリプトを制限するときは、そのスクリプトのハッシュ等を許可する。

```html
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#181818" media="(prefers-color-scheme: dark)">
```

## 高コントラスト

- `data-theme="light"` と `data-contrast="high"` を付ける。
- `high-contrast.css` で原色・役割トークンを白黒中心に寄せ、影と動きを抑える。現在は白背景の組を対象とする。
- 高コントラスト時に選択背景を黒にする場合、文字色は反転用トークン `--sw-color-on-accent-fill` にする。
- `forced-colors: active` では DADS 部品の対応を活用する。アプリ独自のアイコンや印は `CanvasText` などのシステム色を使い、必要な要素に限って `forced-color-adjust: none` を指定する。

## 寸法とアイコン

- 寸法は `rem` で指定し、トークンの px 値を使う場合はルート文字サイズを基準に換算する。文字倍率に追従させる寸法も `rem` にする。
- `size-control-*` は `height` で固定せず `min-height` を使う。
- アイコン SVG は文字色で塗れるよう、インライン SVG または CSS `mask` と `currentColor` を使う。オフライン利用では mask の SVG も事前取得する。
- 意味を持つ SVG には `role="img"` とアクセシブルな名前を、装飾アイコンには `aria-hidden="true"` を付ける。

## ステータスバーとダイアログ

- ステータスバーは `.sw-statusbar` を画面下端に固定し、本文に重ならない余白を確保する。iOS では `env(safe-area-inset-bottom)` も加える。
- 上部アプリ通知は `<sw-toast-region>`、下部アプリ通知は `<sw-snackbar-region>` を使い、同時には使わない。
- 確認ダイアログは DADS のモーダルダイアログを使う。ブラウザ標準の `alert()` / `confirm()` / `prompt()` は、文言や配色を統一できないため使わない。

## 注意点

- `theme-color` とルート背景色がズレると、Android のナビゲーションバーが白く浮く。
