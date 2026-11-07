---
title: "UIガイドライン：実装（Android）"
date: 2026-11-07
---

Android 固有の実装方針。共通事項は [common.md](common.md) に従う。

## 配色

Material の `colorScheme` に、共通トークンを割り当てる。

| `colorScheme` | トークン |
|---|---|
| `primary` / `onPrimary` | `color-accent-fill` / `color-on-accent-fill` |
| `error` / `onError` | `color-destructive` / `color-on-destructive` |
| `errorContainer` / `onErrorContainer` | `color-statusbar-error` / `color-statusbar-text` |
| `background` / `onBackground` | `color-background` / `color-text` |
| `surface` / `onSurface` | `color-surface` / `color-text` |
| `surfaceContainerLow` | `color-surface-2`（ドロワー） |
| `surfaceContainerHigh` | `color-surface-3`（`AlertDialog`） |
| `outline` | `color-border` |

## 戻るとキャンセル

- アプリバー左端の戻るは OS の戻る操作と同じ動作にする。
- 画面遷移の中心へ戻るときは、戻る動作は変えず、ホームへ戻る操作を別に置く。
- 破棄を伴う画面では、「戻る」を「キャンセル」に見せる。OS の戻る操作も確認を入れる。

## 通知

- 縦に狭い画面では Snackbar を使う。画面遷移後も通知が見えるよう、画面間で同じ `SnackbarHostState` を共有する。
- SSIP の Semantic と Interruption は通知の見た目に渡し、Snackbar のアイコンと色を切り替える。`showSnackbar` の文字列だけではこの情報を渡せないため、`SnackbarVisuals` を実装した型などで保持する。
- 強調する失敗には `errorContainer` / `onErrorContainer` を使い、成功・警告には `color-statusbar-success` / `color-statusbar-warning` を使う。
- `R` は `SnackbarDuration.Indefinite`、ボタン付き通知は `Long` で表示する。
- `A` は Snackbar では出さず、画面内バナーまたは `AlertDialog` で出す。
- `Toast` は使わない。Snackbar と通知が二重になり、操作ボタンも付けられない。
- Snackbar の影は Material 標準を使ってよい。

## 固定配置ボタン

- 画面右下に 1 つだけ置く。
- 画面で最も典型的な操作を割り当てる（例：一覧で項目を追加する）。一覧と詳細を並べる場合も画面全体で 1 つとする。
- 操作不能時は無効表示にし、Tab でも選択できないようにする。
- 実装は `FloatingActionButton`。色は `colorScheme.primary` / `onPrimary` とする。
- `FloatingActionButton` に `enabled` がない場合、無効状態ではクリック処理を行わず、`semantics { disabled() }` と `focusProperties { canFocus = false }` を設定する。

## チェックボックス

- 項目名や説明文を押しても切り替わるようにする。
- 行全体に `Modifier.toggleable(role = Role.Checkbox)` を付け、`Checkbox` 自体の `onCheckedChange` は `null` にする。
