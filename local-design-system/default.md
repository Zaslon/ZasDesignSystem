---
title: "UIガイドライン：デザイントークン"
date: 2026-11-05
---

ローカルデザインシステムの具体値を定める。位置づけと、値を編集するときに下回ってはならない骨格は [README.md](README.md) に記す。

値は px で記す。WPF では DIP、Android では寸法を dp、文字サイズを sp に読み替える。

## 原色

### キーカラー

アイコンの紫 `#561549` を `key-1000` に置き、同じ色相で段階を作る。`key-1000` 以外の段階の明るさは DADS の `purple` の同じ段階に揃えてあるため、コントラストの性質も近い。明るい段階は、派手なピンクに寄らないよう彩度を落としてある。

| トークン | 値 | トークン | 値 |
|---|---|---|---|
| `key-50` | `#ffe6f7` | `key-700` | `#823b72` |
| `key-100` | `#fbdaf1` | `key-800` | `#722d63` |
| `key-200` | `#eac2de` | `key-900` | `#69235a` |
| `key-300` | `#d8aacb` | `key-1000` | `#561549` |
| `key-400` | `#c590b6` | `key-1100` | `#49013c` |
| `key-500` | `#b074a0` | `key-1200` | `#320029` |
| `key-600` | `#985387` | | |

### キーカラーの例：青紫

キーカラーを差し替える場合の例。採用している値ではない。ZasDict for Windows が使っていた青みの紫（`#7F6DF2`）の色相（OKLCH で 285°）で作った段階である。

| トークン | 値 | トークン | 値 |
|---|---|---|---|
| `key-50` | `#ebebfc` | `key-700` | `#573dbe` |
| `key-100` | `#e0e1ff` | `key-800` | `#4a2dad` |
| `key-200` | `#c9c9ff` | `key-900` | `#4321a3` |
| `key-300` | `#b3b0ff` | `key-1000` | `#380c91` |
| `key-400` | `#9c93ff` | `key-1100` | `#29056f` |
| `key-500` | `#8474f8` | `key-1200` | `#1a024e` |
| `key-600` | `#6a56d7` | | |

作り方は次のとおり。別の色相で段階を作る場合も同じ手順とする。

- 各段階の相対輝度を DADS の `purple` の同じ段階に揃える。上の `key-*` も同じ輝度のため、「色の役割」の割り当てと「余裕の少ない組み合わせ」の比は、値を差し替えてもそのまま成り立つ。
- 色相は全段階で同じとする。CIE L\*C\*h で揃えると、青紫は暗い段階ほど青へずれるため、OKLCH で揃える。
- 彩度（OKLCH の C）は DADS の `purple` の同じ段階の値とし、0.19 を上限とする。上限を超えると、暗い段階が元の色より派手になる。

使う場合は `key-*` の値だけを入れ替え、役割の割り当ては変えない。元の色に近い段階は、`#a18cf7` が `key-400`、`#7f6df2` が `key-500` に当たる。ただし、ダークの文字のアクセント（`color-accent`）は `key-300`、塗り（`color-accent-fill`）は `key-600` となり、元の色よりそれぞれ明るく、暗くなる。元の色のままでは、`key-400` の塗りは白文字との比が 2.61、`key-500` の塗りは 3.60 で、4.5:1 に届かないため。Local Design Studio のプリセット「ローカル・青紫」で見た目を確かめられる。

### ブランド補助色

| トークン | 値 | 用途 |
|---|---|---|
| `brand-crimson` | `#a40321` | アイコン、起動画面などの装飾 |
| `brand-gold` | `#fcb92c` | アイコン、起動画面などの装飾 |

装飾以外には使わない。`brand-crimson` は `red-1000` とほぼ同じ明るさの赤でエラーと区別できず、`brand-gold` はフォーカス表示の `yellow-300` と紛れる。

### DADS の原色

| トークン | 値 | トークン | 値 |
|---|---|---|---|
| `white` | `#ffffff` | `red-100` | `#ffdada` |
| `black` | `#000000` | `red-300` | `#ff9696` |
| `gray-50` | `#f2f2f2` | `red-800` | `#ec0000` |
| `gray-100` | `#e6e6e6` | `red-900` | `#ce0000` |
| `gray-300` | `#b3b3b3` | `red-1000` | `#a90000` |
| `gray-400` | `#999999` | `red-1100` | `#850000` |
| `gray-500` | `#7f7f7f` | `red-1200` | `#620000` |
| `gray-536` | `#767676` | `yellow-100` | `#fff0b3` |
| `gray-600` | `#666666` | `yellow-300` | `#ffd43d` |
| `gray-700` | `#4d4d4d` | `yellow-1000` | `#806300` |
| `gray-800` | `#333333` | `yellow-1200` | `#604b00` |
| `gray-900` | `#1a1a1a` | `green-100` | `#c2e5d1` |
| | | `green-300` | `#71c598` |
| | | `green-900` | `#115a36` |
| | | `green-1100` | `#08351f` |
| | | `cyan-200` | `#99f2ff` |
| | | `cyan-1100` | `#004c59` |
| | | `magenta-300` | `#ff8eff` |
| | | `magenta-900` | `#8b008b` |
| | | `orange-300` | `#ffa66d` |
| | | `orange-900` | `#ac3e00` |

### 背景の階調

画面の背景と、重なる面の背景に使う階調。DADS の無彩色は `white`、`black`、`gray-50`〜`gray-900` だけで、`black-100` のような黒寄りの段階は無い。`gray-900` と `gray-800` の間にも段階が無い。そのため背景用の階調を独自に定める。段階の番号は「面の段階（エレベーション）」の段階と同じ。

| 段階 | ライト | 値 | ダーク | 値 |
|---|---|---|---|---|
| 0 | `bg-light-0` | `#ffffff` | `bg-dark-0` | `#181818` |
| 1 | `bg-light-1` | `#f2f2f2` | `bg-dark-1` | `#212121` |
| 2 | `bg-light-2` | `#f2f2f2` | `bg-dark-2` | `#2a2a2a` |
| 3 | `bg-light-3` | `#f2f2f2` | `bg-dark-3` | `#333333` |

ライトは段階 1〜3 を同じ値（`gray-50` と同じ）とする。白の背景の上では、段階ごとに暗くしなくても枠線と影で前後が分かるため。

ダークの段階 0 と 3 は固定し、段階 1 と 2 は `bg-dark-gamma` から計算する。段階 n の明るさ（CIE L\*）を、段階 0 の L\* +（段階 3 の L\* − 段階 0 の L\*）×（n ÷ 3）^γ とする。

段階 0 は `black` にせず、グレーとする。真っ黒の背景に白の文字を載せると明暗差が大きすぎ、目が疲れるため。`#181818` より明るくすると、ダークの `color-accent-fill` と `color-success-fill` の `color-surface` との比が 3 を下回る。段階 3 は `gray-800` と同じ値とする。

| トークン | 値 | 範囲 |
|---|---|---|
| `bg-dark-gamma` | `1` | 0.5〜1.5 |

γ を小さくすると段階 1 が明るくなり、段階 1 と 2 の差が縮む。γ を大きくすると段階 1 が黒に近づき、上の段階ほど差が開く。γ を変えたら「余裕の少ない組み合わせ」を検算し直す。1 より小さくすると、`color-accent-fill` と `color-success-fill` の `color-surface` との比が 3 を下回る。

## 色の役割

対応規則：[rules.md「配色」](../rules.md#配色)

コントラスト比の基準は [README.md「維持する骨格」](README.md#維持する骨格) に従う。

ホバー系のトークンは、タッチ操作では使われない。ホバー時の色だけに意味を持たせないこと。

### 基本

| トークン | 役割 | ライト | ダーク |
|---|---|---|---|
| `color-background` | 画面の背景 | `bg-light-0` | `bg-dark-0` |
| `color-surface` | 段階 1 の面（パネル等）の背景 | `bg-light-1` | `bg-dark-1` |
| `color-surface-2` | 段階 2 の面（上部アプリ通知、ドロワー）の背景 | `bg-light-2` | `bg-dark-2` |
| `color-surface-3` | 段階 3 の面（ダイアログ）の背景 | `bg-light-3` | `bg-dark-3` |
| `color-overlay` | モーダル表示中の背面を覆う色 | `black` 50% | `black` 70% |
| `color-text` | 本文の文字 | `black` | `white` |
| `color-text-secondary` | 補足説明の文字 | `gray-600` | `gray-300` |
| `color-border` | 区切り線・枠線 | `gray-500` | `gray-536` |
| `color-accent` | 文字・枠に使うアクセント（選択中の文字、スピナー等） | `key-700` | `key-300` |
| `color-accent-fill` | 塗りに使うアクセント（主ボタン、チェック・ラジオのオン、プログレスバー、固定配置ボタン） | `key-900` | `key-600` |
| `color-accent-fill-hover` | `color-accent-fill` のホバー時 | `key-1000` | `key-700` |
| `color-accent-fill-active` | `color-accent-fill` の押下時 | `key-1200` | `key-800` |
| `color-on-accent-fill` | `color-accent-fill` の上の文字と印 | `white` | `white` |
| `color-success-fill` | 成功の塗り（白抜きのアイコン等） | `green-800` | `green-800` |
| `color-warning-fill` | 警告の塗り（白抜きのアイコン等） | `yellow-900` | `yellow-900` |
| `color-neutral-fill` | グレーの塗り（白抜きのアイコン、状態のラベル等） | `gray-536` | `gray-536` |
| `color-link` | リンク文字 | `key-700` | `key-300` |
| `color-link-hover` | リンク文字のホバー時 | `key-600` | `key-200` |
| `color-link-active` | リンク文字の押下時 | `orange-900` | `orange-300` |
| `color-link-visited` | 訪問済みのリンク文字 | `magenta-900` | `magenta-300` |
| `color-error-text` | 入力欄の検証メッセージ等、失敗を示す文字 | `red-900` | `red-300` |

`color-accent` と `color-accent-fill` を分けるのは、ライトの `key-900` が暗く、文字として使うと本文の黒と見分けにくいため。塗りには `key-900`、文字には色相の分かる `key-700` を使う。

`color-link-active` のライトは DADS の `orange-800` ではなく `orange-900` とし、`color-error-text` のライトは DADS の `red-800` ではなく `red-900` とする。DADS の値は `color-surface` との比が 4.5 に届かない。

塗りの上の文字と印は、ライトとダークのどちらも `white` とする。ボタンの文字、チェックの印、白抜きのアイコン、チップ、バッジ、選択中の日付が該当する。

- ダークの `color-accent-fill` の `key-600` は、白で 4.5:1 を確保できる最も明るい段階である。`color-surface` との比は 3.01 で、DADS がキーカラーと背景に求める 4.5:1 には届かない。白で両方を満たす段階は無いため、文字以外の基準である 3:1 を満たす値とする。
- 意味色の塗りは、ライトと同じ値で両方の基準を満たすため、ダークでも変えない。
- ダークの `color-destructive` は `red-800` とする。ライトの `red-900` は `color-surface` との比が 2.78 で 3 に届かない。`red-800` の白との比は 4.60 である。
- `color-notification-*` はこの定めの対象外とする。図形に穴を開けて背景を見せるアイコンで、穴の色は置く面で決まる。暗い塗りにすると、ステータスバーの強調の色の上で 3:1 に届かない。
- 下部アプリ通知の面は反転面であり、塗りとして扱わない（[下部アプリ通知](#下部アプリ通知コード読み込み)）。

### ボタン・入力欄

| トークン | 役割 | ライト | ダーク |
|---|---|---|---|
| `color-button` | ボタン背景 | `white` | `bg-dark-0` |
| `color-button-text` | ボタン文字 | `key-900` | `key-300` |
| `color-button-border` | ボタン枠 | `key-900` | `key-300` |
| `color-button-hover` | ボタンのホバー時の背景 | `key-200` | `key-900` |
| `color-button-active` | ボタンの押下時の背景 | `key-300` | `key-800` |
| `color-button-text-hover` | ボタンのホバー時の文字と枠 | `key-1000` | `key-200` |
| `color-button-text-active` | ボタンの押下時の文字と枠 | `key-1200` | `key-100` |
| `color-input-background` | テキスト入力欄の背景 | `white` | `bg-dark-0` |
| `color-input-border` | テキスト入力欄の枠 | `gray-536` | `gray-500` |
| `color-disabled` | 無効要素の背景 | `gray-300` | `gray-700` |
| `color-on-disabled` | `color-disabled` の上の文字 | `gray-50` | `gray-300` |
| `color-disabled-text` | 背景を塗らない無効要素の文字 | `gray-300` | `gray-600` |
| `color-destructive` | 警告ボタン背景 | `red-900` | `red-800` |
| `color-destructive-hover` | 警告ボタンのホバー時の背景 | `red-1000` | `red-1000` |
| `color-destructive-active` | 警告ボタンの押下時の背景 | `red-1200` | `red-1100` |
| `color-on-destructive` | 警告ボタン文字 | `white` | `white` |
| `color-destructive-outline` | 枠の警告ボタンの文字と枠 | `red-900` | `red-300` |
| `color-destructive-outline-hover` | 枠の警告ボタンのホバー時の文字と枠 | `red-1000` | `red-200` |
| `color-destructive-outline-active` | 枠の警告ボタンの押下時の文字と枠 | `red-1200` | `red-100` |
| `color-destructive-outline-hover-background` | 枠の警告ボタンのホバー時の背景 | `red-200` | `red-1100` |
| `color-destructive-outline-active-background` | 枠の警告ボタンの押下時の背景 | `red-300` | `red-1000` |
| `color-destructive-on-red` | 赤背景上の警告ボタン背景 | `yellow-300` | `yellow-300` |
| `color-on-destructive-on-red` | 赤背景上の警告ボタン文字 | `black` | `black` |

ホバー・押下は DADS に合わせる。DADS にホバー用のトークンは無く、部品ごとの CSS に色相の段階で値が書かれている。ボタンの段階は通常時の値によらず同じで、通常時が `red-800` でも `key-900` でも、ホバーは 1000、押下は 1200 とする。

| 対象 | ホバー | 押下 |
|---|---|---|
| 塗りのボタン | 背景を 1000、ラベルに下線 | 背景を 1200、ラベルに下線 |
| 枠のボタン | 文字と枠を 1000、背景を 200、ラベルに下線 | 文字と枠を 1200、背景を 300、ラベルに下線 |
| テキストのボタン | 文字を 1000、背景を 50、下線を太く | 文字を 1200、背景を 100 |
| 入力欄 | 枠を `black`。エラー時は `red-1000` | |
| アコーディオン、閉じるボタン等 | 背景を `gray-50` | |
| リンク | 文字を一段明るく、下線を太く | `color-link-active` |

ダークは DADS に定義が無いため、独自に定める。

- 塗りのボタンはライトと同じ白文字とし、ホバーと押下で背景を暗くする。明るくすると文字との比が下がるため。
- `color-destructive-active` のダークを `red-1200` としないのは、`color-surface` との比が 1.16 まで下がり、押している間にボタンの形が見えにくくなるため。
- 枠のボタンは暗い背景に明るい文字を載せるので、ホバーと押下で文字を明るくする。

トークン名を `warning` としないのは、DADS の警告は黄・橙で、赤はエラーを表すため。rules.md の「警告ボタン」はこのトークンで塗る。

`color-on-disabled`（比 1.87）と `color-disabled-text`（比 2.10）は DADS の値のままとする。

### 選択・検索・ドラッグ

| トークン | 役割 | ライト | ダーク |
|---|---|---|---|
| `color-selected-background` | 一覧で選択中の項目の背景 | `key-100` | `key-1000` |
| `color-search-highlight` | 検索で一致した文字の背景 | `cyan-200` | `cyan-1100` |
| `color-drop-target` | ドラッグで離した場合に入る場所の着色 | `key-200` | `key-900` |

### スクロールバー・ステータスバー

| トークン | 役割 | ライト | ダーク |
|---|---|---|---|
| `color-scrollbar-track` | スクロールバーの溝 | `gray-100` | `gray-800` |
| `color-scrollbar-thumb` | スクロールバーのつまみ | `gray-536` | `gray-400` |
| `color-statusbar-background` | ステータスバーの背景 | `gray-50` | `bg-dark-1` |
| `color-statusbar-text` | ステータスバーの文字 | `black` | `white` |
| `color-statusbar-highlight` | Semantic が `INF` の通知を強調する色 | `key-100` | `key-1000` |
| `color-statusbar-success` | Semantic が `SUC` の通知を強調する色 | `green-100` | `green-1100` |
| `color-statusbar-warning` | Semantic が `WRN` の通知を強調する色 | `yellow-100` | `yellow-1200` |
| `color-statusbar-error` | Semantic が `ERR` の通知を強調する色 | `red-100` | `red-1100` |

強調の色は、`color-statusbar-text` を載せたまま読める明るさとする。強調している間も通知の文字を読むため。

### ノティフィケーションアイコン

対応規則：[rules.md「色だけで情報を表さない」](../rules.md#色だけで情報を表さない)

| トークン | 役割 | ライト | ダーク |
|---|---|---|---|
| `color-notification-info` | `INF` のアイコン | `gray-600` | `gray-300` |
| `color-notification-success` | `SUC` のアイコン | `green-900` | `green-300` |
| `color-notification-warning` | `WRN` のアイコン | `yellow-1000` | `yellow-300` |
| `color-notification-error` | `ERR` のアイコン | `red-900` | `red-300` |

`color-background`、`color-statusbar-background`、ステータスバーの強調の色のいずれの上でも 3:1 以上となる。`color-notification-warning` のライトを DADS の警告の色 `yellow-900` としないのは、`color-statusbar-background` や強調の色の上で文字と同じ 4.5:1 に届かず、より暗い段階の方が余裕があるため。下部アプリ通知の反転面では 3:1 に届かない組み合わせがあるため使わず、`color-inverse-text` とする。

### 上部アプリ通知

対応規則：[rules.md「ステータスバーで現在の状態を示す」](../rules.md#ステータスバーで現在の状態を示す)

専用のトークンは持たない。面は `color-surface-2`、文字は `color-text`、枠は `color-border`、左端の帯とアイコンは `color-notification-*`、影は `elevation-overlay` とする。

### 下部アプリ通知・コード・読み込み

| トークン | 役割 | ライト | ダーク |
|---|---|---|---|
| `color-inverse-background` | 下部アプリ通知の面 | `gray-900` | `gray-50` |
| `color-inverse-text` | 下部アプリ通知の文字 | `white` | `black` |
| `color-inverse-action` | 下部アプリ通知の操作ボタンの文字 | `key-300` | `key-700` |
| `color-code-background` | コードの背景 | `gray-50` | `bg-dark-1` |
| `color-skeleton-base` | 読み込み中の表示の地 | `gray-100` | `gray-800` |
| `color-skeleton-shine` | 読み込み中の表示の光 | `gray-50` | `gray-700` |

### 余裕の少ない組み合わせ

次の組み合わせは基準に近い。周辺の値を変えるときは検算し直す。ダークの `color-surface` の比は `bg-dark-gamma` が 1 のときの値。

| 組み合わせ | テーマ | 比 | 基準 |
|---|---|---|---|
| `color-accent-fill` / `color-surface` | ダーク | 3.01 | 3 |
| `color-success-fill` / `color-surface` | ダーク | 3.01 | 3 |
| `color-destructive` / `color-surface` | ダーク | 3.50 | 3 |
| `color-border` / `color-surface` | ダーク | 3.55 | 3 |
| `color-neutral-fill` / `color-surface` | ダーク | 3.55 | 3 |
| `color-warning-fill` / `color-surface` | ダーク | 3.55 | 3 |
| `color-on-accent-fill` / `color-destructive` | ダーク | 4.60 | 4.5 |
| `color-on-accent-fill` / `color-warning-fill` | 両方 | 4.54 | 4.5 |
| `color-on-accent-fill` / `color-neutral-fill` | 両方 | 4.54 | 4.5 |
| `color-text-secondary` / `color-surface` | ライト | 5.13 | 4.5 |
| `color-on-accent-fill` / `color-accent-fill` | ダーク | 5.35 | 4.5 |
| `color-accent-fill-hover` / `color-surface` | ダーク | 2.16 | 3 |
| `color-accent-fill-active` / `color-surface` | ダーク | 1.74 | 3 |
| `color-destructive-hover` / `color-surface` | ダーク | 2.06 | 3 |
| `color-destructive-active` / `color-surface` | ダーク | 1.53 | 3 |

ダークのホバーと押下の背景は `color-surface` との比が基準を下回るが、ポインターを載せている間と押している間だけの表示であり、文字との比は 7.45 以上ある。

`color-surface-2` と `color-surface-3` の上では、塗りと枠線の比が 3:1 を下回る。塗りの値は面の段階によらず変えない。塗りの上の文字との比は 4.5:1 以上あり、ボタン等の形は文字の位置とあわせて読み取れるため。文字の比はどの段階でも 4.5:1 以上ある。

| 組み合わせ | `color-surface-2` | `color-surface-3` |
|---|---|---|
| `color-accent-fill` | 2.68 | 2.36 |
| `color-success-fill` | 2.68 | 2.36 |
| `color-destructive` | 3.12 | 2.75 |
| `color-border` | 3.16 | 2.78 |
| `color-neutral-fill` | 3.16 | 2.78 |
| `color-warning-fill` | 3.16 | 2.79 |
| `color-text-secondary` | 6.85 | 6.03 |

## 高コントラストモード

対応規則：[rules.md「高コントラストモード」](../rules.md#高コントラストモード)

地を白、図を黒とする組と、地を黒、図を白とする組を用意する。OS の設定に従う場合は、OS が指定する色を使う。

| 役割 | 値 |
|---|---|
| 背景、面、入力欄、ボタン | 地 |
| 文字、補足説明、枠線、アクセント、リンク、塗り | 図 |
| 塗りの上の文字 | 地 |
| 無効要素 | `gray-536` |
| 背面を覆う色 | 使わない |
| ホバー | 枠線を太くする |
| 押下、選択中、検索で一致した文字 | 図と地を反転する |
| ドラッグで離した場合に入る場所 | 破線の枠で示す |
| ステータスバーの強調 | 行わない。Interruption が 3 の通知と、Semantic が `ERR` の通知は図と地を反転する |
| ノティフィケーションアイコン | 図。反転した通知の上では地 |

## フォーカス表示

DADS の表示をそのまま使い、テーマや高コントラストモードで変更しない。

| トークン | 値 |
|---|---|
| `color-focus-inner` | `yellow-300`、太さ 2 |
| `color-focus-outer` | `black`、太さ 4、要素から 2 離す |

黒の背景では外側の黒が溶け、白の背景では内側の黄が溶けるが、どの背景でもどちらかが見える。背景を塗らないボタンは、加えて背景を `yellow-300` にする。

`yellow-300` の面の上の文字とアイコンは、ダークでもライトと同じ色とする。ダークの文字色は明るく、`yellow-300` の上では読めない。

## 文字

### 書体

| トークン | 書体 | 用途 |
|---|---|---|
| `font-sans` | Noto Sans JP | 本文、UI |
| `font-display` | Noto Serif Display、Noto Serif JP | `text-display` のみ |
| `font-mono` | Noto Sans Mono | コード、固定幅が必要な値 |

Noto Serif Display には日本語の字形が無いため、日本語の文字は Noto Serif JP で表示する。指定の順は Noto Serif Display を先にする。逆にすると、Noto Serif JP が持つラテン文字が優先され、Noto Serif Display が使われない。

### 文字スタイル

| トークン | DADS のスタイル | サイズ | 行高 | 字間 | 太さ | 用途 |
|---|---|---|---|---|---|---|
| `text-display` | Dsp-48 | 48 | 1.4 | 0 | 400 | アプリ名、起動画面 |
| `text-heading-1` | Std-28B | 28 | 1.5 | 1% | 700 | 画面の見出し |
| `text-heading-2` | Std-20B | 20 | 1.5 | 2% | 700 | 区画の見出し |
| `text-heading-3` | Std-18B | 18 | 1.6 | 2% | 700 | 小見出し |
| `text-body` | Std-16N-170 | 16 | 1.7 | 2% | 400 | 文章 |
| `text-dense` | Dns-16N-130 | 16 | 1.3 | 0 | 400 | 複数行にわたる一覧の項目 |
| `text-oneline` | Oln-16N-100 | 16 | 1.0 | 2% | 400 | ボタン、ステータスバー、1 行の項目 |
| `text-mono` | Mono-16N-150 | 16 | 1.5 | 0 | 400 | コード |
| `text-small` | Dns-14N-130 | 14 | 1.3 | 0 | 400 | 領域が足りない場合に限る |

14 未満は使わない。

### 文字の倍率

対応規則：[rules.md「文字の倍率を備え、拡大しても破綻させない」](../rules.md#文字の倍率を備え拡大しても破綻させない)

`ui-scale` は 1.0〜2.0 とし、文字スタイルのサイズに掛ける。余白、寸法、角丸、`breakpoint-split`、`breakpoint-short` に掛けるかは任意とする。

掛けない寸法も、文字が大きくなったときに中身に合わせて伸びるようにする。

- `size-control-*` と `size-target-*` は最小の高さとして扱い、文字が大きくなれば高さを伸ばす。
- アイコンは `size-icon-small` を文字に添える場合に限り、文字サイズに合わせて拡大する。単独のアイコンボタンは `size-icon` のままでよい。
- 文字に添える装飾（未保存の印、チップ等）は、文字との位置関係が崩れないよう、文字の行の中で縦位置を揃える。

Android では、dp で指定した寸法は `ui-scale` にも OS の文字サイズの設定にも追従しない。高さを dp で固定せず、最小の高さとして指定する。

## 余白

基準は 8 とする。関連が強い要素ほど小さい値を使う（[rules.md「関連する要素を近づける」](../rules.md#関連する要素を近づける)）。

| トークン | 値 | 用途 |
|---|---|---|
| `space-4` | 4 | 部品の内側（アイコンと文字の間等） |
| `space-8` | 8 | 項目と説明、関連する要素の間 |
| `space-16` | 16 | 部品の内側の余白、項目同士の間 |
| `space-24` | 24 | 項目のまとまり同士の間 |
| `space-32` | 32 | 区画同士の間 |
| `space-64` | 64 | 性質の異なる大きな区画の間 |

## 角の丸み

| トークン | 対象 | 値 |
|---|---|---|
| `radius-card` | カード・ダイアログ | 12 |
| `radius-control` | ボタン・入力欄 | 8 |
| `radius-chip` | チップ・タグ・バッジ | 6 |
| `radius-circle` | 固定配置ボタン | 高さの 50% |

長丸（横長の要素で高さの半分を丸める形）は使わない。文字数の少ないチップがほぼ真円になり、隣の部品と形が揃わない。`radius-circle` は正方形の固定配置ボタンにのみ使う。

## 奥行き

影やぼかしを使わず、奥行きは面の明暗と枠線で表す。影は画面キャプチャや E-ink 端末で崩れやすく、プラットフォームによっては文字がにじむ。

ただし、他の要素の上に重なり、重なっていることが見えると使いやすくなる要素には、影を許可する。対象は上部アプリ通知、下部アプリ通知、ドロワーに限る。

| トークン | 値 | 用途 |
|---|---|---|
| `elevation-overlay` | `0 4 16 3 rgba(0,0,0,0.1)` と `0 1 6 0 rgba(0,0,0,0.3)` の 2 つを重ねる（DADS の `elevation-3`）。ライトとダークで同じ | 上部アプリ通知、下部アプリ通知、ドロワーの影 |

影を付けても枠線は省かない。影は重なりを補う表示であり、面の境界は枠線が担う。ダークは背景が暗く影が見えにくいため、枠線で示す。高コントラストモードでは影を使わない（[rules.md「高コントラストモード」](../rules.md#高コントラストモード)）。

### 面の段階（エレベーション）

重なる面は段階を持ち、手前の段階ほどダークで背景を明るくする。ダークは背景が暗く影が見えにくく、面どうしの前後が分かりにくいため。ライトは段階によらず同じ値とし、前後は枠線と、許可した要素の影で示す。

| 段階 | 背景 | 対象 |
|---|---|---|
| 0 | `color-background` | 画面の背景 |
| 1 | `color-surface` | パネル、カード、ステータスバー、コード等、画面に置く面 |
| 2 | `color-surface-2` | 上部アプリ通知、ドロワー |
| 3 | `color-surface-3` | ダイアログ |

段階を変えるのは背景だけとする。文字、塗り、枠線の色は段階によらず同じとする。下部アプリ通知は反転面（`color-inverse-background`）のため、段階の対象外とする。段階は影の有無と結び付けない。影を付けてよい要素は上に定めたものに限る。

各段階の値は「背景の階調」に定める。

重なりの順は、奥から段階 0〜2、`color-overlay`、段階 3 とする。隣り合う段階の明暗差はライトで 1.12（段階 0 と 1）、ダークで 1.10〜1.14 しかない。面の境界には必ず `color-border` を引く。

## 寸法

| トークン | 値 | 用途 |
|---|---|---|
| `size-control-lg` | 56 | 画面の主要な操作 |
| `size-control-md` | 48 | タッチ操作の標準 |
| `size-control-sm` | 36 | マウス操作の標準 |
| `size-control-xs` | 28 | 領域が足りない場合に限る |
| `size-target-touch` | 48 | タッチ操作を想定する要素の最小の操作範囲 |
| `size-target-pointer` | 28 | マウス操作のみを想定する要素の最小の操作範囲 |
| `size-icon` | 24 | アイコン |
| `size-icon-small` | 16 | 文字に添えるアイコン |
| `size-scrollbar` | 12 | スクロールバーの幅 |
| `size-border` | 1 | 枠線の太さ |
| `size-drawer` | 288 | ドロワーの幅。画面の幅がこれより狭い場合は画面の幅に収める |

## ハンバーガーメニューとドロワー

いつも並べておけない操作や移動先の一覧を、ハンバーガーメニューボタンで開くドロワーに収める。幅の狭い画面では、[水平メニュー](#水平メニュー)の項目もここに収める。どちらも DADS に部品があり、見た目は Local Design Studio で確かめられる。

| 部品 | 定め |
|---|---|
| ハンバーガーメニューボタン | 三本線のアイコンを持つ。押すとドロワーを開く。ボタンの色は `color-text`、ホバーの背景は `gray-50`（[ボタンの表](#ボタン入力欄)の「閉じるボタン等」と同じ） |
| 形 | マウス操作が中心の画面は、アイコンに英語の「MENU」の文字を添える（[rules.md「画像に埋め込む文字列は英語にする」](../rules.md#画像に埋め込む文字列は英語にする)）。タッチ操作の画面は、アイコンのみとし、操作範囲を `size-target-touch` 以上にする。アイコンのみの場合も、読み上げ用の名前は DADS のリソースに合わせて「Menu」とする |
| ドロワー | 画面の端から開くモーダルとする。幅は `size-drawer`。コンテンツはずらさず、その上にドロワーを重ねる。背面は `color-overlay` で覆い、ドロワーの外を押すか Esc で閉じる。内側にも「閉じる」ボタンを置く |
| 開く側 | ハンバーガーメニューボタンを置いた側から開く（左に置けば左、右に置けば右） |
| ドロワーの面 | 段階 2 の面（`color-surface-2`）とし、枠線（`size-border`）と影（`elevation-overlay`）で示す |

固定配置ボタンは非表示にせず、背面の幕とドロワーの後ろに置く。ドロワーが開いている間、背面の操作を禁止する（[rules.md「確認ポップアップはモーダルとする」](../rules.md#確認ポップアップはモーダルとする)と同じ）。

## アコーディオン

開閉できる要素は、DADS のアコーディオン（`dads-accordion`）を使う。見出しの左に丸囲みの矢印を置き、閉じている間は下向き、開いている間は上向きにする。背景色は [ボタン・入力欄](#ボタン入力欄) の「アコーディオン、閉じるボタン等」に従う。

## 水平メニュー

横に広い画面で、トップメニューに当たる主要な移動先を画面の上部に横一列に並べる。DADS に部品があり、見た目は Local Design Studio で確かめられる。

対応規則：[rules.md「主要な移動先は画面幅に合わせて並べ方を変える」](../rules.md#主要な移動先は画面幅に合わせて並べ方を変える)

| 部品 | 定め |
|---|---|
| 項目 | 移動先へのリンクとする。押すと画面を移動し、その場で何かを実行する操作は置かない |
| 並べ方 | 1 行に収める。折り返したり横にスクロールさせたりしない |
| 切り替え | 幅が `breakpoint-split` 未満の場合と、項目が 1 行に収まらない場合は、水平メニューを消し、[ハンバーガーメニューとドロワー](#ハンバーガーメニューとドロワー)に切り替える。ドロワーには同じ項目を同じ順で[メニューリスト](#メニューリスト)として並べる |
| 現在地 | 表示中の画面に当たる項目は、文字を `key-1000`、下端に太さ 4 の `key-900` の線を引く。線の有無でも区別できるため、色だけに頼らない。読み上げ用に現在地であることを持たせる（HTML では `aria-current`） これ以外の印（端の帯、線、点等）を足さない。|
| ホバー | 背景を `gray-50` とし、下端に太さ 2 の線を引く |
| 子を持つ項目 | 押すと子の一覧を開閉し、末尾の矢印の向きで開閉の状態を示す |

## メニューリスト

移動先や操作の項目を縦に並べる。ドロワーの中身や、画面の端に並べておく一覧に使う。DADS に部品があり、見た目は Local Design Studio で確かめられる。

| 部品 | 定め |
|---|---|
| 項目 | 移動先はリンク、操作はボタンとする。項目の文言は [rules.md「ボタンには押した結果を書く」](../rules.md#ボタンには押した結果を書く)に従う |
| 種類 | 角を丸めた `standard` を基本とする。面の端まで塗る `box` は、ドロワー等の面いっぱいに並べる場合に限る |
| 大きさ | タッチ操作の画面は `regular` とし、高さを `size-target-touch` 以上にする（DADS の 44 を 48 に編集する）。マウス操作が中心の画面は `small`（`size-control-sm`）としてよい |
| アイコン | 先頭のアイコンは `size-icon`、末尾のアイコンは `size-icon-small` とする。新しいタブで開く項目は、文言の後ろにその旨のアイコンと読み上げ用の名前を付ける |
| 階層 | 子を持つ項目は押すと子の一覧を開閉し、末尾の矢印の向きで開閉の状態を示す。子は字下げで示す |
| 現在地 | 表示中の画面に当たる項目は、背景を `color-selected-background` とし、文字を太字にする。色だけで示さない（[rules.md「色だけで情報を表さない」](../rules.md#色だけで情報を表さない)）。読み上げ用に現在地であることを持たせる（HTML では `aria-current="page"`）。これ以外の印（端の帯、線、点等）を足さない。 |
| ホバー | 背景を `gray-50` とし、文言に下線を引く |
| 着色 | 項目の背景か文字を単色で塗る。カラーチップは使わない（[rules.md「メニューの項目の着色は単色とする」](../rules.md#メニューの項目の着色は単色とする)） |

## アイコン

新しいアイコンは次の順に探し、最初に見つかったものを使う。用語ごとの割り当ては [glossary.md](../implementation/glossary.md) に定める。ファイルは [icons/](icons/README.md) に置く。

| 順 | 出所 | 使う形 |
|---|---|---|
| 1 | DADS の[イラストレーション・アイコン素材](https://www.digital.go.jp/policies/servicedesign/designsystem/Illustration_Icons) | 名前が `_line` で終わる SVG |
| 2 | [DADS コード例](https://design.digital.go.jp/dads/html/)に含まれる SVG | そのままの形。閉じるアイコンとノティフィケーションアイコンは [notification-banner](studio/dads/components/notification-banner/error.html) のものを使う |
| 3 | [Material Symbols](https://fonts.google.com/icons) | Outlined、Fill 0、Weight 300、Grade 0、Optical size 24。線の太さが DADS の `_line` に近い |

- ISO、IEC の図記号は使わない。アプリへの組み込みに別途の許諾が必要になる場合がある。
- 色は固定せず、置く場所の文字色のトークン（`color-text`、`color-button-text`、`color-on-disabled` 等）に従わせる。ノティフィケーションアイコンは [`color-notification-*`](#ノティフィケーションアイコン) に従わせる。ライトとダークで同じファイルを使う。
- ライセンス上の扱いは [README.md「出典とライセンス」](README.md#出典とライセンス) に従う。

## 動き

| トークン | 値 | 用途 |
|---|---|---|
| `duration-fast` | 100ms | ホバー・押下の変化 |
| `duration-normal` | 200ms | 位置の滑らかな変化、下部アプリ通知と上部アプリ通知の出現と消失 |
| `duration-status-highlight` | 1000ms | ステータスバーの強調が通常の背景色へ戻るまで |

変化の終わりに向かって減速させる。OS の「視覚効果を減らす」設定が有効な場合の扱いは [common.md「ステータスバー」](../implementation/common.md#ステータスバー) に記す。

## 画面の大きさ

| トークン | 値 | 用途 |
|---|---|---|
| `breakpoint-split` | 768 | これ以上の幅で一覧と詳細を並べ、主要な移動先を水平メニューに並べる |
| `breakpoint-short` | 480 | ステータスバーを下部アプリ通知にする場合、これ未満の高さで切り替える |

対応規則：[rules.md「想定する画面」](../rules.md#想定する画面)
