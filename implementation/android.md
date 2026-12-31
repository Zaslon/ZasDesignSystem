---
title: "UIガイドライン：実装（Android）"
date: 2026-11-11
---

Android 固有の実装上の取り決めを記す。プラットフォームに依存しない事項は [common.md](common.md) に従う。

## 必須としない規定

次の規定は、スマートフォンでは OS の仕組みが同じ目的を果たすか、操作の前提が合わないため、Android では必須としない。各項に書いた代わりの方法で、規定の目的を満たす。画面幅が `breakpoint-split` 以上の端末（タブレット等）でも同じとする。

### フォーカス表示

[tokens.md](../design-system/tokens.md)「フォーカス表示」の太さ 4 の枠に代えて、次のとおりとする。フォーカス表示を付けること自体は、[rules.md](../rules.md)「フォーカスをはっきり示す」のとおり必須である。

- TalkBack は選択中の要素に自前の枠を描くため、ソフト側の表示は要らない。
- 入力欄は、フォーカス中の枠を `color-accent`、太さ 2 にする。入力先を示すため、タッチで選んだときも同じとする。エラー中は枠の色を `color-error-text` のままとし、太さだけ 2 にする。`OutlinedTextField` と `TextField` は標準でフォーカス時とエラー時に枠が 1 から 2 に太くなるため、色だけを `OutlinedTextFieldDefaults.colors` 等で指定する。指定しないと、フォーカス時の枠は `primary`（`color-accent-fill`）になる。
- 外付けキーボードや方向キーで操作する場合のために、Material の部品が持つ標準のフォーカス表示（状態レイヤー）を残す。独自に描いた部品には状態レイヤーが付かないため、`Modifier.indication` 等で付ける。`indication = null` を指定したり、`LocalRippleConfiguration` に `null` を渡したりすると、押した時の波紋と一緒にフォーカス表示も消える。波紋を止めたい場合も、フォーカス時の表示は別に付ける。
- 状態レイヤーは淡く、高コントラストモードや E-ink の画面では見分けにくい。これらの配色では、フォーカス中の要素に `color-border` 以上のコントラストの枠線を付ける。
- 枠線は部品ごとに付けず、画面の根で `Modifier.onFocusedBoundsChanged` を使い、フォーカス中の要素の位置に描いてよい。`AlertDialog` と `DropdownMenu` は別のウィンドウに描かれ根の枠が届かないため、それぞれの `modifier` にも同じものを付ける。ポップアップを開いている間も背後のウィンドウのフォーカスは残るため、根の枠は `LocalWindowInfo.current.isWindowFocused` が偽の間は描かない。

## 書体

[tokens.md](../design-system/tokens.md)「書体」の Noto フォントは同梱しなくてよい。

- 本文と UI は端末の標準書体（`FontFamily.Default`）、等幅が必要な値は `FontFamily.Monospace` とする。多くの端末の標準の日本語書体は Noto Sans CJK（Noto Sans JP と同じ字形）で、同梱してもソフトが数 MB 以上大きくなるだけである。メーカー独自の書体や、ユーザが選んだ書体を使う端末では、その書体に従う方が OS の他の画面と揃う。
- 文字スタイルの大きさ、行高、太さと、最小の文字の大きさは [tokens.md](../design-system/tokens.md)「文字スタイル」に従う。
- 書体によって文字の幅が変わる。[rules.md](../rules.md)「子要素を親要素からはみ出させない」は、Noto 以外の書体の端末でも確かめる。
- 同梱する場合は、[README.md](../design-system/README.md)「出典とライセンス」のとおり OFL の全文も同梱する。

## アイコン

対応：[tokens.md](../design-system/tokens.md)「アイコン」

- 必要なアイコンだけを Vector Drawable として取り込む。[icons/](../design-system/icons/README.md) の `android/*.xml` を `res/drawable` に置く。
- FILL の 0 と 1 は別のファイルとして取り込み、状態に合わせて切り替える。Vector Drawable は軸を持たない。

## アプリアイコン

対応：[app-icons/](../design-system/app-icons/README.md)

- アダプティブアイコンとして、`res/mipmap-anydpi-v26/ic_launcher.xml` の `<adaptive-icon>` に `<background>`、`<foreground>`、`<monochrome>` の 3 つを指定する。`<monochrome>` を省くと、テーマアイコンを選んだ端末で、元の色のまま他のアイコンから浮く。
- 各層は Vector Drawable とし、`viewportWidth` と `viewportHeight` を 108 にする。原画は 18 から 90 の範囲に置く。
- `minSdk` が 26 未満の場合は、`res/mipmap-*dpi/ic_launcher.png` も置く。アイコン背景の形で切り抜いた画像とする。

## 主要な移動先

対応規則：[rules.md](../rules.md)「主要な移動先は画面の大きさによらず同じ項目と順とする」

- 主要な移動先は上部バーに置く。アイコンで並べきれないものは、上部バー右端の「その他のオプション」メニュー（⋮）に文言付きで収める。Android のユーザが慣れた置き場所であり、移動先が数個のソフトでは水平メニューにするほどの項目が無い。
- ドロワーを使う場合は `ModalNavigationDrawer` で作り、[tokens.md](../design-system/tokens.md)「ハンバーガーメニューとドロワー」に従う。

## 配色

[tokens.md](../design-system/tokens.md)「色の役割」を、Material の `colorScheme` に次のとおり割り当てる。キーカラーが青以外のソフトは、値を [key-colors.md](../design-system/key-colors.md) に読み替える。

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
| `outlineVariant` | `color-divider` |

## 文字の倍率

対応規則：[rules.md](../rules.md)「文字の倍率を備え、拡大しても破綻させない」

- 倍率は OS の文字サイズの設定で代えてよい。文字を sp で指定すると OS の設定に従う。OS の設定が 200% に届かない Android 13 以前を対象とする場合は、ソフト内にも倍率を設ける。
- Material3 の `TopAppBar` の高さ（既定 64dp）は最小値ではなく固定値で、タイトルの中身が高くなっても伸びない。タイトルに 2 行（ファイル名と件数等）を置くと、文字を大きくしたとき下の行が潰れる。
- 2 行以上を置く場合は、`expandedHeight`（Material3 1.3.0 以降）に、各行の `lineHeight` を `LocalDensity` で dp に換算した和と上下の余白を渡す。`TopAppBarDefaults.TopAppBarExpandedHeight` を下限とする。`CenterAlignedTopAppBar` も同じ。`MediumTopAppBar` / `LargeTopAppBar` は `collapsedHeight` も同様に扱う。
- sp から dp への換算は `Density.toDp()` で行う。Android 14 以降の非線形の文字拡大は大きい文字ほど倍率が下がるため、`fontScale` を dp に掛けて求めると値がずれる。
- 端末ごとに文字サイズの段階や既定値が違い、画面幅でタイトルの省略のされ方も変わる。1 台で収まっても他の端末で潰れることがあるため、スマートフォンとタブレットの両方で、文字サイズを最大にして確かめる。

## 戻る

対応規則：[rules.md](../rules.md)「「戻る」「進む」と「上へ」を区別する」

- 上部バー（アプリバー）左端のボタンは「戻る」とし、OS の戻る操作と同じく直前の画面へ移動する。Android 公式の指針でも、ソフト内では両者は同じ動作とされている。
- 遷移の中心の画面（ホーム）へ一度で移動させたい場合は、「戻る」の動作を変えず、上部バーにホームボタンを別に置く。
- 入力内容の破棄を伴う画面では、破棄されるものがある間は「戻る」を「キャンセル」の表示に変える。OS の戻る操作も `BackHandler` で受け、「キャンセル」と同じく確認する（[rules.md](../rules.md)「破棄を伴う操作を「戻る」と同じ見た目にしない」）。

## ステータスバー

対応規則：[rules.md](../rules.md)「ステータスバーで現在の状態を示す」

- 縦に狭い画面のステータスバーは、下部アプリ通知とし、Material の Snackbar で実装する。どの画面でも通知が見えるよう、全画面の `Scaffold` に同じ `SnackbarHostState` を渡す。
- 表示は [common.md](common.md)「ステータスバー」の SSIP コードとの対応に従う。Semantic と Interruption は `SnackbarVisuals` を実装したクラスで持たせ、`SnackbarHost` の中で `Snackbar` にアイコンと色を与える。`showSnackbar` の文字列だけでは渡せない。
- 強調する失敗の通知は、`errorContainer` / `onErrorContainer` で色を変える。成功と警告に対応する `colorScheme` は無いため、`color-statusbar-success` / `-warning` を直接使う。
- R の表示（処理中等）は、`SnackbarDuration.Indefinite` で出し、解決したら取り下げる。
- 「元に戻す」等のボタン付きの通知は、標準では押すまで消えず、後の通知が出られなくなる。`SnackbarDuration.Long` を指定して消す。
- Persistence が A のメッセージは Snackbar で出さない。画面内のバナーか `AlertDialog` で示す。
- 上部アプリ通知は使わない。Android の標準 API である `Toast` は、下部アプリ通知（Snackbar）との併用になるうえ、ボタンを置けないため使わない。
- Snackbar の影は Material の標準のままでよい（[tokens.md](../design-system/tokens.md)「奥行き」が許可している）。
- 固定配置ボタンがある画面では、Snackbar を固定配置ボタンの上に出し、幅は画面いっぱいに使う。`Scaffold` の `snackbarHost` には渡さず、本文の上に重ねた `SnackbarHost` を下端に揃え、下側に固定配置ボタンの高さと余白の分の `padding` を付ける。
- Snackbar は横へのスワイプで消せるようにする。Material の `Snackbar` はスワイプに対応しないため、`SwipeToDismissBox` で包み、消したら `SnackbarData.dismiss()` を呼ぶ。TalkBack ではスワイプが別の操作に割り当てられているため、`semantics { dismiss { ... } }` で同じ動作を支援技術にも渡す。

## 確認ダイアログ

対応規則：[rules.md](../rules.md)「確認ダイアログの初期フォーカスをボタンに置かない」

- `AlertDialog` で作る。開いたときに `FocusRequester` でボタンへフォーカスを移さない。
- `title` の `Text` に `Modifier.semantics { heading() }` を付け、確認文の見出しとして支援技術に伝える。
- 「キャンセル」側は `dismissButton`、実行側は `confirmButton` に置く。`AlertDialog` は `dismissButton` を先に並べるため、キーボードでフォーカスがボタンへ入る場合も、先に「キャンセル」側に入る。
- `onDismissRequest`（OS の戻る操作、ダイアログの外側のタップ）は「キャンセル」と同じ動作とする。

## 固定配置ボタン

固定配置ボタンは、画面の上に浮かび、画面をスクロールしても位置の変わらない丸いボタンを指す（Material Design の FAB に当たる）。

- 【推奨】同時に 1 つだけ表示する。画面の右下に置き、アクセントカラー（塗り用）で塗る。
- 【必須】その画面で最も望まれる典型的な操作を割り当てる。例えば辞書ソフトの単語の一覧では「単語を追加」、例文の一覧では「例文を追加」とする。
- 【必須】一覧と詳細を横に並べる広い画面でも、画面全体で 1 つとする。
- 【任意】操作が使えない間は、無効表示にするか隠す。一時的に操作不能なら「操作不可の要素も隠さず、状態を示す」（[rules.md](../rules.md)「操作不可の要素も隠さず、状態を示す」）に従い無効表示が望ましい。その画面では不要な機能（例：設定画面内の通常画面の機能）に割り当てられているなら非表示でよい。

- `FloatingActionButton` で実装する。
- 色は `colorScheme.primary` / `onPrimary` とする。`FloatingActionButton` の既定（`primaryContainer`）は淡く、他のボタンに紛れる。
- `FloatingActionButton` には `enabled` が無い。無効表示にする間は、色を `color-disabled` / `color-on-disabled` にし、押しても何もせず、`semantics { disabled() }` を付ける。`focusProperties { canFocus = false }` も付ける。付けないと Tab で選択できてしまう。

## 角の形

対応：[tokens.md](../design-system/tokens.md)「角の丸み」

- `radius-card`、`radius-control`、`radius-chip` の形は、`CornerBasedShape` を継承し、各角を超楕円で描く Shape として作る。`RoundedCornerShape` は円弧で描く。
- `CornerBasedShape` を継承すると、角ごとの値、右から左へ書く言語での左右の入れ替え、`copy()` が標準の Shape と同じに扱える。`SegmentedButtonDefaults.itemShape` の `baseShape` にも渡せる。
- 値が 0 の角は直角に描く。輪郭は角ごとに 24 点程度の折れ線で描いてよい。
- `Button`、`OutlinedTextField` 等の Material の部品には、`shape` 引数で渡す。部品の既定の形はテーマの `Shapes` から取らないものがあり、テーマに入れるだけでは揃わない。

## チェックボックス

対応規則：[rules.md](../rules.md)「操作要素を小さくしない」

- 項目名や説明文を押しても切り替わるよう、行全体に `Modifier.toggleable(role = Role.Checkbox)` を付け、`Checkbox` 自体の `onCheckedChange` は `null` にする。

## ラジオグループ

定め：[components.md](../design-system/components.md)「ラジオグループ」

- `SingleChoiceSegmentedButtonRow` と `SegmentedButton` で作る。各選択肢がラジオボタンとして読み上げられ、まとまりも伝わる。
- 形は `SegmentedButtonDefaults.itemShape(index, count, baseShape = …)` とし、`baseShape` に「角の形」の Shape（`radius-control`）を渡す。既定の `baseShape` は両端が長丸になる（[tokens.md](../design-system/tokens.md)「角の丸み」が禁止している）。
- `icon = {}` を渡し、選択中のチェックの印を出さない。既定では選んだ選択肢に印が加わり、文字が横に動く。
- 色は `SegmentedButtonDefaults.colors` で、選択中を `color-accent-fill` / `color-on-accent-fill`、選択していないものを `color-button` / `color-text`、枠を `color-border`、選択中の枠（`activeBorderColor`）を `color-accent-fill`、無効を components.md の表の値とする。選択中かつ無効の枠（`disabledActiveBorderColor`）は `color-disabled` とする。
- 外付けキーボードの矢印キーでは、Compose の標準どおりフォーカスだけが移り、Enter で選ぶ。TalkBack もスワイプで移ってダブルタップで選ぶ。Android ではフォーカスと選択を分けるのが標準のため、components.md の「フォーカスと選択を同時に移す」には合わせない。
- 高さは `size-control-md` とする。スマートフォンでは見出しを上の行に置き、行の幅いっぱいに選択肢を並べる。
- 選択肢の文言は省略せず折り返す。折り返しても収まらない数や長さの選択肢は、縦一列とする。
- 縦一列は Material に該当する部品が無いため、`Column` に `Modifier.selectableGroup()` を付け、各行に `Modifier.selectable(role = Role.RadioButton)` を付けて作る。枠、区切り線、色は横一列と同じとし、選択中の行に接する枠と区切り線は塗りと同じ色にする。角の丸みは一番上と一番下の行の外側にだけ付ける。`selectable` は標準の状態レイヤーを付けるため、フォーカス表示を別に描かなくてよい。
