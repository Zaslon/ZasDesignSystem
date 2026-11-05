# ローカルデザインシステム

Local Design Studio v5.0 で生成（2026/11/6 0:29:47）。基にした DADS：v20261021（commit caa50d7）。

## DADS のトークン

| CSS 変数 | tokens.md | 値 |
|---|---|---|
| `--color-key-50` | `key-50` | `#EBEBFC` |
| `--color-key-100` | `key-100` | `#E0E1FF` |
| `--color-key-200` | `key-200` | `#C9C9FF` |
| `--color-key-300` | `key-300` | `#B3B0FF` |
| `--color-key-400` | `key-400` | `#9C93FF` |
| `--color-key-500` | `key-500` | `#8474F8` |
| `--color-key-600` | `key-600` | `#6A56D7` |
| `--color-key-700` | `key-700` | `#573DBE` |
| `--color-key-800` | `key-800` | `#4A2DAD` |
| `--color-key-900` | `key-900` | `#4321A3` |
| `--color-key-1000` | `key-1000` | `#380C91` |
| `--color-key-1100` | `key-1100` | `#29056F` |
| `--color-key-1200` | `key-1200` | `#1A024E` |
| `--color-semantic-success-1` | （tokens.md に未定義） | `#259D63` |
| `--color-semantic-success-2` | （tokens.md に未定義） | `#197A4B` |
| `--color-semantic-error-1` | `color-error-text` | `#CE0000` |
| `--color-semantic-error-2` | （tokens.md に未定義） | `#A90000` |
| `--color-semantic-warning-yellow-1` | （tokens.md に未定義） | `#B78F00` |
| `--color-semantic-warning-yellow-2` | （tokens.md に未定義） | `#927200` |
| `--color-semantic-warning-orange-1` | （tokens.md に未定義） | `#FB5B01` |
| `--color-semantic-warning-orange-2` | （tokens.md に未定義） | `#C74700` |

書体：dads ／ エレベーション：none ／ 調整層：適用

## 独自拡張のトークン

| CSS 変数 | tokens.md | 値 |
|---|---|---|
| `--sw-ui-scale` | `ui-scale` | `1` |
| `--sw-bg-dark-gamma` | `bg-dark-gamma` | `0.8` |
| `--sw-radius-control` | `radius-control` | `8` |
| `--sw-radius-chip` | `radius-chip` | `6` |
| `--sw-radius-card` | `radius-card` | `12` |
| `--sw-color-link` | `color-link` | `#573DBE` |
| `--sw-color-link-visited` | `color-link-visited` | `#8B008B` |
| `--sw-color-link-hover` | `color-link-hover` | `#6A56D7` |
| `--sw-color-link-active` | `color-link-active` | `#AC3E00` |
| `--sw-color-destructive` | `color-destructive` | `#CE0000` |
| `--sw-color-destructive-hover` | `color-destructive-hover` | `#A90000` |
| `--sw-color-destructive-active` | `color-destructive-active` | `#620000` |
| `--sw-color-statusbar-background` | `color-statusbar-background` | `#F2F2F2` |
| `--sw-color-statusbar-text` | `color-statusbar-text` | `#000000` |
| `--sw-color-statusbar-highlight` | `color-statusbar-highlight` | `#E0E1FF` |
| `--sw-color-statusbar-success` | `color-statusbar-success` | `#C2E5D1` |
| `--sw-color-statusbar-warning` | `color-statusbar-warning` | `#FFF0B3` |
| `--sw-color-statusbar-error` | `color-statusbar-error` | `#FFDADA` |
| `--sw-color-notification-info` | `color-notification-info` | `#666666` |
| `--sw-color-notification-success` | `color-notification-success` | `#115A36` |
| `--sw-color-notification-warning` | `color-notification-warning` | `#806300` |
| `--sw-color-notification-error` | `color-notification-error` | `#CE0000` |
| `--sw-color-inverse-background` | `color-inverse-background` | `#1A1A1A` |
| `--sw-color-inverse-text` | `color-inverse-text` | `#FFFFFF` |
| `--sw-color-inverse-action` | `color-inverse-action` | `#B3B0FF` |
| `--sw-color-search-highlight` | `color-search-highlight` | `#99F2FF` |
| `--sw-color-code-background` | `color-code-background` | `#F2F2F2` |
| `--sw-color-skeleton-base` | `color-skeleton-base` | `#E6E6E6` |
| `--sw-color-skeleton-shine` | `color-skeleton-shine` | `#F2F2F2` |

## DADS 既定との差分（23 件）

- `elevation`：`dads` → `none`
- `adjust`：`false` → `true`
- `--color-key-50`：`#E8F1FE` → `#EBEBFC`
- `--color-key-100`：`#D9E6FF` → `#E0E1FF`
- `--color-key-200`：`#C5D7FB` → `#C9C9FF`
- `--color-key-300`：`#9DB7F9` → `#B3B0FF`
- `--color-key-400`：`#7096F8` → `#9C93FF`
- `--color-key-500`：`#4979F5` → `#8474F8`
- `--color-key-600`：`#3460FB` → `#6A56D7`
- `--color-key-700`：`#264AF4` → `#573DBE`
- `--color-key-800`：`#0031D8` → `#4A2DAD`
- `--color-key-900`：`#0017C1` → `#4321A3`
- `--color-key-1000`：`#00118F` → `#380C91`
- `--color-key-1100`：`#000071` → `#29056F`
- `--color-key-1200`：`#000060` → `#1A024E`
- `--color-semantic-error-1`：`#EC0000` → `#CE0000`
- `--color-semantic-error-2`：`#CE0000` → `#A90000`
- `--sw-color-link`：`#00118F` → `#573DBE`
- `--sw-color-link-hover`：`#0017C1` → `#6A56D7`
- `--sw-color-link-active`：`#C74700` → `#AC3E00`
- `--sw-color-statusbar-highlight`：`#D9E6FF` → `#E0E1FF`
- `--sw-color-inverse-action`：`#9DB7F9` → `#B3B0FF`
- `--sw-radius-chip`：`8` → `6`

## コントラスト（状態別）

| 由来 | 対象 | 状態 | 前景 | 背景 | 基準 | 比 | 結果 |
|---|---|---|---|---|---|---|---|
| DADS | 塗りボタン | 通常 | `#FFFFFF` | `#4321A3` | 文字 4.5:1 | 10.58:1 | ✓ 合格 |
| DADS | 塗りボタン | ホバー | `#FFFFFF` | `#380C91` | 文字 4.5:1 | 12.89:1 | ✓ 合格 |
| DADS | 塗りボタン | 押下 | `#FFFFFF` | `#1A024E` | 文字 4.5:1 | 18.06:1 | ✓ 合格 |
| DADS | 枠ボタン | 通常・文字 | `#4321A3` | `#FFFFFF` | 文字 4.5:1 | 10.58:1 | ✓ 合格 |
| DADS | 枠ボタン | 通常・枠 | `#4321A3` | `#FFFFFF` | 非テキスト 3:1 | 10.58:1 | ✓ 合格 |
| DADS | 枠ボタン | ホバー | `#380C91` | `#C9C9FF` | 文字 4.5:1 | 8.15:1 | ✓ 合格 |
| DADS | 枠ボタン | 押下 | `#1A024E` | `#B3B0FF` | 文字 4.5:1 | 9.09:1 | ✓ 合格 |
| DADS | テキストボタン | ホバー | `#380C91` | `#EBEBFC` | 文字 4.5:1 | 10.94:1 | ✓ 合格 |
| DADS | テキストボタン | 押下 | `#1A024E` | `#E0E1FF` | 文字 4.5:1 | 14.09:1 | ✓ 合格 |
| DADS | フォーカス | 黒枠 × 白 | `#000000` | `#FFFFFF` | 非テキスト 3:1 | 21.00:1 | ✓ 合格 |
| DADS | フォーカス | 黒枠 × 黄 | `#000000` | `#FFD43D` | 非テキスト 3:1 | 14.74:1 | ✓ 合格 |
| DADS | リンク | 通常 | `#573DBE` | `#FFFFFF` | 文字 4.5:1 | 7.46:1 | ✓ 合格 |
| DADS | リンク | 訪問済み | `#8B008B` | `#FFFFFF` | 文字 4.5:1 | 8.50:1 | ✓ 合格 |
| DADS | リンク | ホバー | `#6A56D7` | `#FFFFFF` | 文字 4.5:1 | 5.35:1 | ✓ 合格 |
| DADS | リンク | 押下 | `#AC3E00` | `#FFFFFF` | 文字 4.5:1 | 6.10:1 | ✓ 合格 |
| DADS | エラー | 文字 × 白 | `#CE0000` | `#FFFFFF` | 文字 4.5:1 | 5.79:1 | ✓ 合格 |
| DADS | エラー | 枠 × 白 | `#CE0000` | `#FFFFFF` | 非テキスト 3:1 | 5.79:1 | ✓ 合格 |
| DADS | 成功 | 文字 × 白 | `#197A4B` | `#FFFFFF` | 文字 4.5:1 | 5.35:1 | ✓ 合格 |
| DADS | 警告 | 文字（黄 2）× 白 | `#927200` | `#FFFFFF` | 文字 4.5:1 | 4.54:1 | ✓ 合格 |
| DADS | 警告 | 文字（橙 2）× 白 | `#C74700` | `#FFFFFF` | 文字 4.5:1 | 4.85:1 | ✓ 合格 |
| 独自拡張 | 警告ボタン | 通常 | `#FFFFFF` | `#CE0000` | 文字 4.5:1 | 5.79:1 | ✓ 合格 |
| 独自拡張 | 警告ボタン | ホバー | `#FFFFFF` | `#A90000` | 文字 4.5:1 | 7.82:1 | ✓ 合格 |
| 独自拡張 | 警告ボタン | 押下 | `#FFFFFF` | `#620000` | 文字 4.5:1 | 13.82:1 | ✓ 合格 |
| 独自拡張 | ステータスバー | 文字 × 背景 | `#000000` | `#F2F2F2` | 文字 4.5:1 | 18.76:1 | ✓ 合格 |
| 独自拡張 | ステータスバー | 文字 × 情報の強調 | `#000000` | `#E0E1FF` | 文字 4.5:1 | 16.38:1 | ✓ 合格 |
| 独自拡張 | ステータスバー | 文字 × 成功の強調 | `#000000` | `#C2E5D1` | 文字 4.5:1 | 15.42:1 | ✓ 合格 |
| 独自拡張 | ステータスバー | 文字 × 警告の強調 | `#000000` | `#FFF0B3` | 文字 4.5:1 | 18.37:1 | ✓ 合格 |
| 独自拡張 | ステータスバー | 文字 × 失敗の強調 | `#000000` | `#FFDADA` | 文字 4.5:1 | 16.29:1 | ✓ 合格 |
| 独自拡張 | ノティフィケーションアイコン | 情報 × 背景 | `#666666` | `#F2F2F2` | 非テキスト 3:1 | 5.13:1 | ✓ 合格 |
| 独自拡張 | ノティフィケーションアイコン | 情報 × 情報の強調 | `#666666` | `#E0E1FF` | 非テキスト 3:1 | 4.48:1 | ✓ 合格 |
| 独自拡張 | ノティフィケーションアイコン | 成功 × 背景 | `#115A36` | `#F2F2F2` | 非テキスト 3:1 | 7.39:1 | ✓ 合格 |
| 独自拡張 | ノティフィケーションアイコン | 成功 × 成功の強調 | `#115A36` | `#C2E5D1` | 非テキスト 3:1 | 6.07:1 | ✓ 合格 |
| 独自拡張 | ノティフィケーションアイコン | 警告 × 背景 | `#806300` | `#F2F2F2` | 非テキスト 3:1 | 5.07:1 | ✓ 合格 |
| 独自拡張 | ノティフィケーションアイコン | 警告 × 警告の強調 | `#806300` | `#FFF0B3` | 非テキスト 3:1 | 4.96:1 | ✓ 合格 |
| 独自拡張 | ノティフィケーションアイコン | エラー × 背景 | `#CE0000` | `#F2F2F2` | 非テキスト 3:1 | 5.18:1 | ✓ 合格 |
| 独自拡張 | ノティフィケーションアイコン | エラー × 失敗の強調 | `#CE0000` | `#FFDADA` | 非テキスト 3:1 | 4.50:1 | ✓ 合格 |
| 独自拡張 | 下部アプリ通知 | 文字 × 面 | `#FFFFFF` | `#1A1A1A` | 文字 4.5:1 | 17.40:1 | ✓ 合格 |
| 独自拡張 | 下部アプリ通知 | 操作 × 面 | `#B3B0FF` | `#1A1A1A` | 文字 4.5:1 | 8.76:1 | ✓ 合格 |
| 独自拡張 | 下部アプリ通知 | フォーカスの黄 × 面 | `#FFD43D` | `#1A1A1A` | 非テキスト 3:1 | 12.21:1 | ✓ 合格 |
| 独自拡張 | 本文 | 文字 × 検索で一致 | `#000000` | `#99F2FF` | 文字 4.5:1 | 16.50:1 | ✓ 合格 |
| 独自拡張 | 本文 | 文字 × コードの背景 | `#1A1A1A` | `#F2F2F2` | 文字 4.5:1 | 15.55:1 | ✓ 合格 |
| 独自拡張 | バッジ | 文字 × エラー色 | `#FFFFFF` | `#CE0000` | 文字 4.5:1 | 5.79:1 | ✓ 合格 |

## 出典

Includes code from digital-go-jp/design-system-example-components-html (v20261021, commit caa50d7), unmodified.
https://github.com/digital-go-jp/design-system-example-components-html
