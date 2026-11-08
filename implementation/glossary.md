---
title: "UIガイドライン：用語集（共通）"
date: 2026-11-04
---

全アプリ共通で、UI に表示する用語を定める。ソフト固有の用語は、ソフトごとに別ファイルとして implementation/ に置く（例：[zasdict.md](zasdict.md)）。

対応規則：[rules.md「用語を統一する」](../rules.md#用語を統一する)

アイコン欄は、アイコンの出所と名前を示す。ファイルと色の付け方は [icons/README.md](../local-design-system/icons/README.md) に従う。

| 用語 | 意味 | アイコン |
|---|---|---|
| 戻る | 直前に表示していた画面へ移動する。 | DADS `arrow_left_line`。軸のある矢印を採用する場合は Material Symbols `arrow_back` |
| 進む | 「戻る」で離れた画面へ再び移動する。 | DADS `arrow_right_line`。軸のある矢印を採用する場合は Material Symbols `arrow_forward` |
| 上へ | 一つ上位の画面へ移動する。 | Material Symbols `subdirectory_arrow_right` を左へ 90 度回転した `subdirectory_arrow_right_rotated` |
| 元に戻す | 直前の編集操作を取り消す。 | Material Symbols `undo` |
| やり直し | 「元に戻す」で取り消した編集操作を再び行う。 | Material Symbols `redo` |
| 保存 | 編集内容をファイルに書き込む。ファイルへの書き込み以外には使わない。書き込み先が文脈から明らかでない場合は、「辞書を保存」のように対象を添える。 | Material Symbols `save` |
| 登録 | 編集中のエントリ（単語、例文等）の内容を、それが属するデータ（辞書等）に反映する。ファイルへは書き込まない。 | |
| キャンセル | 今開いている画面による変更や、実行しようとしている行為、実行中の処理を中止して破棄する。 | DADS コード例の閉じるアイコン `close` |
| ホーム | トップページ、あるいは遷移の中心となるページのこと。アプリケーションごとに定める。 | DADS `house_line` |
| ライトモードにする | 画面を明るい配色に切り替える。今がダークモードのときに出す。 | Material Symbols `light_mode` |
| ダークモードにする | 画面を暗い配色に切り替える。今がライトモードのときに出す。 | Material Symbols `dark_mode` |

## ノティフィケーションアイコン

対応規則：[rules.md「色だけで情報を表さない」](../rules.md#色だけで情報を表さない)

SSIP コードの Semantic ごとに、メッセージに添えるアイコンを定める。読み上げ用の名前は「意味」欄の語とする。色は [tokens.md「ノティフィケーションアイコン」](../local-design-system/tokens.md#ノティフィケーションアイコン) に従う。

| Semantic | 意味 | アイコン |
|---|---|---|
| `INF` | 情報 | DADS コード例 `info` |
| `SUC` | 成功 | DADS コード例 `success` |
| `WRN` | 警告 | DADS コード例 `warning` |
| `ERR` | エラー | DADS コード例 `error` |