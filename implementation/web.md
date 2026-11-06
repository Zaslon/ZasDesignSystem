---
title: "UIガイドライン：実装（Web）"
date: 2026-11-05
---

Web アプリ（HTML、CSS、JavaScript）固有の実装上の取り決めを記す。プラットフォームに依存しない事項は [common.md](common.md) に従う。

## 読み込むファイル

| ファイル | 内容 | 出所 |
|---|---|---|
| [design-system.css](../local-design-system/web/design-system.css) | DADS の部品、調整層、独自の部品、テーマ（ライト・ダーク） | Local Design Studio の書き出し「Web 用」 |
| [high-contrast.css](../local-design-system/web/high-contrast.css) | 高コントラストモード | 手書き |
| `studio/extension/components/*/*.js` | 独自の部品の JavaScript（上部アプリ通知、下部アプリ通知等） | [studio/extension/](../local-design-system/studio/extension/) |
| `icons/svg/*.svg` | アイコン | [icons/](../local-design-system/icons/README.md) |

アプリには写しを置き、直接編集しない。値を変える場合は、tokens.md と Local Design Studio を直してから書き出し直し、写し直す。design-system.css は、Local Design Studio を `node build.mjs` で生成し直したうえで、「書き出し」の「Web 用」で作る。

読み込みの順は design-system.css、high-contrast.css、アプリの CSS とする。design-system.css はカスケードレイヤー（`dads`、`adjust`、`ext`、`theme`）に入っているため、レイヤーに入れないアプリの CSS がどの値よりも優先される。

同梱するライセンス文と出典の表示は [README.md「出典とライセンス」](../local-design-system/README.md#出典とライセンス) に従う。design-system.css は DADS のライセンス文を先頭に含むので、消さない。

## 部品

対応規則：[README.md「コンポーネント」](../local-design-system/README.md#コンポーネント)

- DADS にある部品は、[DADS のコード例](../local-design-system/studio/dads/)のマークアップをそのまま使う。クラス名、`data-*` 属性、読み上げ用の要素を省かない。
- DADS のコード例の `command` / `commandfor` 属性は、ポリフィルを読み込まずに使えないブラウザがある。ダイアログとドロワーは `showModal()` と `close()` を JavaScript から呼んで開閉する。
- 独自の部品は [studio/extension/components/](../local-design-system/studio/extension/components/) の見本のマークアップに従う。
- アプリの CSS は、部品の見た目を上書きしない。配置（余白、並び、幅）だけを書く。

## 色

対応規則：[rules.md「配色」](../rules.md#配色)

アプリの CSS は、原色（`--color-primitive-*`、`--color-key-*` 等）ではなく、役割のトークン `--sw-color-*` を参照する。名前は tokens.md の役割名に `--sw-` を前置したもの（`color-text` は `--sw-color-text`）である。

ダークは OS の設定に従う。html の属性で次のとおり切り替えられる。

| 属性 | 表示 |
|---|---|
| なし | OS の設定に従う |
| `data-theme="light"` | 常にライト |
| `data-theme="dark"` | 常にダーク |

`<meta name="color-scheme" content="light dark">` を置き、`theme-color` は `color-background` の値（ライト `#ffffff`、ダーク `#181818`）とする。

スクロールバーは `scrollbar-color: var(--sw-color-scrollbar-thumb) var(--sw-color-scrollbar-track)` で色を付ける。

## 高コントラストモード

対応規則：[rules.md「高コントラストモード」](../rules.md#高コントラストモード)

html に `data-theme="light"` と `data-contrast="high"` を付ける。high-contrast.css が原色と役割のトークンを白と黒に寄せ、影と動きを止める。現在は地を白とする組のみを用意している。

選択中の項目は、`--sw-color-selected-background`（高コントラストモードでは黒）を背景にする場合、文字を `--sw-color-on-accent-fill` にして反転させる。

OS の強制カラーモード（`forced-colors: active`）では、DADS の部品が自ら対応する。アプリで描くアイコンや印は、`forced-color-adjust: none` と `CanvasText` で塗る。

## 寸法と文字の倍率

対応規則：[rules.md「文字の倍率を備え、拡大しても破綻させない」](../rules.md#文字の倍率を備え拡大しても破綻させない)

- 寸法は rem で書く。px の値は `calc(16 / 16 * 1rem)` のように 16 で割る。
- 文字の倍率は html の `--sw-ui-scale`（1.0〜2.0）で変える。調整層がルートの文字サイズに掛けるため、rem で書いた余白と寸法も比例する。
- `size-control-*` は `min-height` で指定し、`height` で固定しない。

## アイコン

アイコンの SVG は、文字色で塗るため `<img>` で読み込まない。次のどちらかとする。

- `<svg>` を HTML に直接書く。
- SVG ファイルを CSS の `mask` に指定し、`background-color: currentcolor` で塗る。オフラインで使うアプリでは、ファイルを先に取っておく対象に含める。

意味を持つアイコンには `role="img"` と `aria-label` を付け、飾りのアイコンには `aria-hidden="true"` を付ける。

## ステータスバーと通知

対応規則：[common.md「ステータスバー」](common.md#ステータスバー)

- ステータスバーは `.sw-statusbar` を `position: fixed` で画面の下端に置き、本文の下に高さ分の余白を取る。iOS では `env(safe-area-inset-bottom)` を足す。
- 上部アプリ通知は `<sw-toast-region>`、下部アプリ通知は `<sw-snackbar-region>`（transient.js）を使う。どちらか一方だけを使う。
- 確認ポップアップは DADS のモーダルダイアログで作る。ブラウザの `alert()`、`confirm()`、`prompt()` は使わない。ボタンの文言を変えられず、アプリの配色にも従わない。
