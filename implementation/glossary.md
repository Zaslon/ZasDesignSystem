---
title: "UIガイドライン：用語集（共通）"
date: 2026-11-07
---

全アプリ共通の UI 用語を定める。ソフト固有の語は各ソフト実装ファイルに置く。

対応規則：[rules.md「用語を統一する」](../rules.md#用語を統一する)

## 主要用語

| 用語 | 意味 | アイコン |
|---|---|---|
| 戻る | 直前に表示していた画面へ移動する。 | DADS `arrow_left_line` |
| 進む | 「戻る」で離れた画面へ再び移動する。 | DADS `arrow_right_line` |
| 上へ | 一つ上位の画面へ移動する。 | `subdirectory_arrow_right_rotated` |
| 元に戻す | 直前の編集操作を取り消す。 | Material Symbols `undo` |
| やり直し | 「元に戻す」で取り消した編集を再度実行する。 | Material Symbols `redo` |
| 保存 | ファイルへ書き込む。対象が明らかでない場合は対象を添える。 | Material Symbols `save` |
| 登録 | 編集中エントリを、属するデータへ反映する。ファイルへ書き込まない。 |  |
| キャンセル | 実行中の行為や画面の変更を中止して破棄する。 | DADS `close` |
| ホーム | トップページまたは遷移の中心となる画面。 | DADS `house_line` |

## 通知アイコン

| Semantic | 意味 | アイコン |
|---|---|---|
| `INF` | 情報 | DADS `info` |
| `SUC` | 成功 | DADS `success` |
| `WRN` | 警告 | DADS `warning` |
| `ERR` | エラー | DADS `error` |

色は [../local-design-system/tokens.md](../local-design-system/tokens.md) の通知色トークンに従う。
