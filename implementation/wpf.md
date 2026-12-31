---
title: "UIガイドライン：実装（WPF）"
date: 2026-11-13
---

WPF 固有の実装上の取り決めを記す。プラットフォームに依存しない事項は [common.md](common.md) に従う。

## 文字の折り返しと省略

対応規則：[rules.md](../rules.md)「長い文字列は折り返すか省略する」

- 暗黙の `TextBlock` スタイルで `TextWrapping="Wrap"` を指定していても、明示的に `Style` を指定した `TextBlock` には効かない。キー付きのスタイル側でも `TextWrapping="Wrap"` を宣言し直す。宣言しないと長い文の末尾が切れる。
- `TextTrimming="CharacterEllipsis"` は `TextWrapping="NoWrap"` と組み合わせて書く。折り返しが有効なままだと省略記号が出ない。
- 横のはみ出しは折り返しと省略で吸収し、パネル類の `ScrollViewer` は `HorizontalScrollBarVisibility="Disabled"` とする。`DataGrid` や、コード、ログを表示する欄のように、規則が横スクロールを許す要素は、その要素の中で `Auto` とする。
- URL やパスの途中省略は標準機能に無いため、自前で実装する。

## メニューバー

対応規則：[rules.md](../rules.md)「パソコンのソフトにはメニューバーを設ける」

- `Menu` をメインウィンドウの最上段に置く。`Menu` は既定で Alt と F10 でメニューバーへ移り、Tab の移動先にも入らない。
- アクセスキーは `Header="ファイル(_F)"` のように、括弧の中の文字の前に `_` を書く。
- ショートカットは、`Command` に `InputGestures` を持つコマンドを結び付けると項目の右端に表示される。`InputGestureText` は表示するだけで、キーを結び付けない。キーは `InputBindings` か、コマンドの `InputGestures` で別に結び付ける。
- メニューの一覧は `Popup` で別のウィンドウに描かれる。「ウィンドウキャプチャで配信するソフト」では、メインウィンドウ内の層に描く。

## 主要な移動先

対応規則：[rules.md](../rules.md)「主要な移動先は画面の大きさによらず同じ項目と順とする」

- 主要な移動先は、メニューバーの下に置く `TabControl` のタブとして並べる。Windows のソフトで画面を切り替える場所として見慣れた形であり、水平メニューの見た目はリンクの並びに見える。
- ハンバーガーメニューボタンとドロワーは使わない。ウィンドウの最小幅を、全てのタブが 1 行に収まる幅とする。

## 書体

[tokens.md](../design-system/tokens.md)「書体」の Noto フォントは同梱しなくてよい。

- 本文と UI の書体の既定は `SystemFonts.MessageFontFamily` とする。日本語の Windows では Yu Gothic UI で、OS の他の画面と揃う。ユーザは「表示の設定」で変えられる。
- 文字スタイルの大きさ、行高、太さと、最小の文字の大きさは [tokens.md](../design-system/tokens.md)「文字スタイル」に従う。
- 同梱する場合は、[README.md](../design-system/README.md)「出典とライセンス」のとおり OFL の全文も同梱する。

## アイコン

対応：[tokens.md](../design-system/tokens.md)「アイコン」

- SVG を `Path` に変換して使う。[icons/](../design-system/icons/README.md) の `wpf/Icons.xaml` を読み込む。
- フォントを埋め込んでもよい。WPF は可変フォントの軸を指定できないため、FILL と wght を固定した静的なフォントを、FILL の 0 と 1 の 2 つ埋め込む。

## アプリアイコン

対応：[app-icons/](../design-system/app-icons/README.md)

- `.csproj` の `ApplicationIcon` に `.ico` を指定する。エクスプローラーとスタートメニューは、実行ファイルに埋め込んだこのアイコンを表示する。
- タイトルバーとタスクバーには `Window` の `Icon` が使われ、指定しなければ実行ファイルのアイコンになる。同じアイコンを出す場合は指定しない。

## 表示の設定

対応規則：[rules.md](../rules.md)「表示の設定を備える」、[rules.md](../rules.md)「文字の倍率を備え、拡大しても破綻させない」

値と掛け方は [tokens.md](../design-system/tokens.md)「表示の設定」に従う。Windows の「テキストのサイズ」の設定は WPF の文字に反映されない。ディスプレイの拡大縮小（DPI）は全体を拡大するが、文字だけを大きくする手段にならない。そのため、どちらもソフト内に設ける。

- UI 倍率：ウィンドウの中身の根の要素に、`LayoutTransform` として `ScaleTransform` を掛ける。`RenderTransform` ではレイアウトが倍率を知らず、拡大した中身がウィンドウからはみ出す。ウィンドウの `MinWidth` と `MinHeight` にも倍率を掛ける。
- `Popup`、`ContextMenu`、`ToolTip`、`ComboBox` のプルダウン、別の `Window` は根の要素とは別の視覚ツリーのため、根の `LayoutTransform` が届かない。それぞれの暗黙のスタイルで同じ `ScaleTransform` を掛ける。
- 文字の大きさと密度：文字スタイルの大きさと行高を `double` のリソースとし、`DynamicResource` で参照する。設定を変えたら、トークンのサイズに `font-scale` を掛けた値と、密度の表の行高でリソースを差し替える。`StaticResource` で参照すると、起動後の差し替えが届かない。
- 密度の余白：`Padding` と `Margin` に数値を直に書かず、密度で詰めた `Thickness` を返すマークアップ拡張やバインディングで書く。値は標準の密度のものを書き、密度を変えたら開いている画面にも届くようにする。`MinHeight` と `MinWidth` は詰めない。
- 行高は `TextBlock.LineHeight` に、倍率ではなく大きさ × 行高の値（DIP）で渡し、`LineStackingStrategy="BlockLineHeight"` とする。既定の `MaxHeight` では、行高を書体の値より小さくできない。
- 書体：一覧は `Fonts.SystemFontFamilies` から作り、`GlyphTypeface` の `CharacterToGlyphMap` に「あ」を持つ書体だけを出す。選んだ書体は `"選んだ書体, Yu Gothic UI"` のように既定の書体を後ろに並べて指定し、無い字形を既定の書体で表示する。
- 設定は `Properties.Settings` 等、ソフトの設定と同じ場所に保存し、次回の起動時に根の要素を表示する前に適用する。

## 影

`DropShadowEffect` などの `Effect` は、文字を含む要素に付けない。要素がビットマップ化され、文字がにじむ。

影を許可した要素（上部アプリ通知、ドロワー）では、文字を含まない背景だけの `Border` に `DropShadowEffect` を付け、その手前に文字を含む要素を重ねる。

対応：[tokens.md](../design-system/tokens.md)「奥行き」

## 角の形

対応：[tokens.md](../design-system/tokens.md)「角の丸み」

- `Border` の `CornerRadius` は円弧で描くため、`radius-card`、`radius-control`、`radius-chip` を使う部品（カード、ダイアログ、ボタン、入力欄、ラジオグループの外枠、チップ等）には使わない。各角を超楕円で描く輪郭を `StreamGeometry` で作り、背景と枠を描く `Decorator` を用意して、部品のテンプレートの `Border` と置き換える。
- 枠は、幅、高さ、角の値をそれぞれ枠の太さの半分だけ縮めた輪郭に描く。そのままの輪郭に描くと、枠の外側の半分が要素の外にはみ出す。
- 子の内容を輪郭で切り抜く場合は、同じ輪郭を `Clip` に渡す。
- `FocusVisualStyle` の枠も、要素から離す距離を角の値に足した超楕円で描く。

## ライト・ダークの切り替え

対応規則：[rules.md](../rules.md)「全要素に配色標準を適用する」

- 配色（色とブラシ）と外見（スタイル・テンプレート）は別の `ResourceDictionary` に分ける。外見の辞書の中に色を書くと、同じ辞書の中の `StaticResource` はビルド時に結び付き、差し替えが届かない。
- キーカラーが青以外のソフトは、配色の辞書の値を [key-colors.md](../design-system/key-colors.md) から取る。
- 配色の辞書はライト用・ダーク用で同じキーを持たせ、起動時に選んだ方を、外見の辞書より先にコードで読み込む。`App.xaml` で配色と外見を並べて読み込むと、外見を読み込んだ時点で先の配色に結び付き、後から配色を差し替えてもスタイルに届かない。
- 配色を起動中に切り替えるには、参照をすべて `DynamicResource` にする必要がある。起動時だけ切り替える場合は、その旨を設定欄に書く（[rules.md](../rules.md)「再起動が必要な設定はその旨を示す」）。
- OS のアプリモードは、レジストリ `HKCU\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize` の `AppsUseLightTheme`（1 がライト）で読む。
- 暗黙の `TextBlock` スタイルで文字色を指定すると、ボタン等の中に置いた `TextBlock` もその色に固定され、親（ボタン）の文字色を継がない。ダークでは本文色が白のため警告ボタンの白文字と見分けが付かず、ライトにして初めて気づく。親の文字色を継がせる `TextBlock` には、空のスタイルを明示して暗黙のスタイルを外す。
- 一覧の項目（`ListBoxItem` 等）のテンプレートでも、`ContentPresenter.Resources` で暗黙の `TextBlock` スタイルを外し、項目の文字色を継がせる。`DisplayMemberPath` や文字列の項目が作る `TextBlock` にも暗黙のスタイルが当たり、選択中の文字色が届かない。ライトとダークでは選択中の背景が淡く気づかないが、高コントラストモードでは選択中の背景が図になり、図の上に図の文字が載って読めなくなる。
- 入力欄の標準の右クリックメニューは「入力欄の標準の右クリックメニュー」のとおり、別に配色を当てる。

## 入力欄の標準の右クリックメニュー

対応規則：[rules.md](../rules.md)「全要素に配色標準を適用する」

`TextBox` 等（`TextBoxBase`）は、`ContextMenu` を指定しなくても、右クリックで切り取り・コピー・貼り付けと IME の再変換候補のメニューを自分で開く。

- このメニューと項目は、`ContextMenu`、`MenuItem` の非公開の派生型である。型で当てる暗黙のスタイルは派生型に届かないため、ソフトの `ContextMenu` / `MenuItem` の暗黙のスタイルは当たらない。
- 既定のままだと、面はシステムの明るい色になる。一方、項目の文字にはソフトの暗黙の `TextBlock` スタイルの文字色が当たる。ダーク配色では白地に白い字になり、読めなくなる。
- 対処として、メニュー、項目、区切り線のスタイルをキー付きで用意する。`EventManager.RegisterClassHandler` で `ContextMenu` の `Loaded` と `Opened` を受け、`PlacementTarget` が `TextBoxBase` で `Style` が未設定のメニューだけに、コードでスタイルを当てる。`Loaded` は初回の描画より前に来るため、既定の見た目が一瞬出ない。区切り線のスタイルのキーは `MenuItem.SeparatorStyleKey` とする。
- 項目のテンプレートでは、暗黙の `TextBlock` スタイルを `Foreground` を持たないスタイルに差し替える。差し替えないと、無効の項目の文字が無効の文字色にならない。
- 別の視覚ツリーのため、UI 倍率（「表示の設定」）はメニューのスタイルで掛け直す。
- メニューは `Popup` として別のウィンドウに描かれる。「ウィンドウキャプチャで配信するソフト」では、`ContextMenu` を使っていなくても、このメニューは配信に映らない。

## ホバーの背景

対応：[tokens.md](../design-system/tokens.md)「ボタン・入力欄」の `color-hover-background`

ホバーの背景は置いた面の段階で値が変わる。部品のスタイルは面の段階を知らずに済むよう、次のように面の側から値を渡す。

- 配色の辞書に、段階 0 の面の上の値をブラシとして置き、それ以外の段階の値を `Color` として置く。
- 部品のスタイルとテンプレートは、ホバーの背景を `DynamicResource` で引く。`DynamicResource` は要素から親へ順にリソースを探すため、近くの面が置いた値が使われる。`StaticResource` は外見の辞書を読み込んだ時点で段階 0 の値に決まり、面ごとに変わらない。
- 面を塗る `Border` のスタイルは、`Style.Resources` に同じキーのブラシを置き、色をその段階の `Color` から `StaticResource` で引く。ビューで面を塗る `Border` にも、このスタイルを付ける。
- `Style.Resources` に `<StaticResource x:Key="…" ResourceKey="…" />` を置いて別のキーへ転送する書き方は使わない。要素が 1 つだと辞書ではなく値として扱われ、`ResourceDictionary` で包むとキーが無いとして読み込みに失敗する。

```xml
<!-- 配色の辞書（Dark.xaml） -->
<SolidColorBrush x:Key="RowHover" Color="#212121" />   <!-- 段階 0 の面の上（bg-dark-1） -->
<Color x:Key="RowHoverOnPanelColor">#2A2A2A</Color>   <!-- 段階 1 の面の上（bg-dark-2） -->

<!-- 外見の辞書（Theme.xaml） -->
<Style x:Key="PanelSurface" TargetType="Border">
    <Style.Resources>
        <SolidColorBrush x:Key="RowHover" Color="{StaticResource RowHoverOnPanelColor}" />
    </Style.Resources>
    <Setter Property="Background" Value="{StaticResource Panel}" />
</Style>
```

## フォーカス表示

対応規則：[rules.md](../rules.md)「フォーカスをはっきり示す」

[tokens.md](../design-system/tokens.md)「フォーカス表示」の太さ 4 の枠に代えて、次のとおりとする。

- クリックで選んだ要素にはフォーカス表示を出さず、Tab や矢印キーで移動したときだけ出す。`FocusVisualStyle` はキーボードでフォーカスが移ったときだけ描かれるため、フォーカス表示は `FocusVisualStyle` で付ける。
- `FocusVisualStyle` は、`color-accent`、太さ 2 の枠を要素から 2 離して描く。既定は点線の枠のため、各部品の暗黙のスタイルで指定する。
- テンプレートの `IsFocused` や `IsKeyboardFocused` のトリガーでフォーカス表示を描かない。クリックで選んだときも描かれる。

入力欄（`TextBox`、`PasswordBox`）は例外とし、次のとおりとする。

- フォーカス中の枠を `color-accent`、太さ 2 にする。入力先を示すため、クリックで選んだときも同じとする。`IsKeyboardFocused` のトリガーで変える。`FocusVisualStyle` は `{x:Null}` とし、枠を二重に描かない。
- エラー中は枠の色を `color-error-text` のままとし、太さだけ 2 にする。`Validation.HasError` のトリガーは、フォーカスのトリガーより後に書く。両方が成り立つときは後のトリガーが勝つ。標準の `Validation.ErrorTemplate` は外側に赤枠を重ねるため、`{x:Null}` とする。
- 標準のテンプレートは、`IsKeyboardFocused` で枠を固定の青に変える。テンプレートのトリガーはスタイルのトリガーより優先されるため、テンプレートを置き換える。
- 枠を 1 から 2 に太くすると、中の文字が 1 ずれる。同じトリガーで `Padding` を 1 ずつ減らす。

## 視覚効果を減らす設定

対応規則：[rules.md](../rules.md)「OS の視覚効果を減らす設定に従う」

Windows の「アニメーション効果」は `SystemParameters.ClientAreaAnimation` で読む（オフで `false`）。

## ステータスバー

対応規則：[rules.md](../rules.md)「ステータスバーで現在の状態を示す」

- ステータスバーを使い、下部アプリ通知は使わない。表示は [common.md](common.md)「ステータスバー」に従う。

## 元に戻す

対応規則：[rules.md](../rules.md)「操作を取り消せるようにする」

- `TextBox` は自分の Ctrl+Z / Ctrl+Y を持つ。戻せる履歴が無いときはキーが親まで届くため、ウィンドウで受けたキーをそのままソフトの「元に戻す」に回すと、入力中に意図せずデータが戻る。編集可能な入力欄にフォーカスがある間は、ショートカットからはソフトの「元に戻す」を実行しない（メニューからは実行できる）。

## 確認ダイアログ

対応規則：[rules.md](../rules.md)「確認ダイアログの初期フォーカスをボタンに置かない」

- `MessageBox` は使わない。ボタンの文言を変えられず、既定のボタンにフォーカスが置かれる。独自の `Window` を `ShowDialog()` で開く。
- 見出しの `TextBlock` に `Focusable="True"` と `KeyboardNavigation.IsTabStop="False"` を付け、ウィンドウの `FocusManager.FocusedElement` に指定する。
- 「キャンセル」側のボタンに `IsCancel="True"` を付け、Esc で閉じられるようにする。
- `IsDefault` を付けると、フォーカスの位置によらず Enter でそのボタンが実行される。付ける場合は、取り消せない操作を実行しない側のボタンに限る（[rules.md](../rules.md)「確認ダイアログの初期フォーカスをボタンに置かない」）。

## ボタンの並び

対応規則：[rules.md](../rules.md)「ボタンは戻る側を左、進む側を右に並べる」

- Tab の移動順は、見た目の位置ではなく XAML に書いた順になる。`DockPanel` で `DockPanel.Dock="Right"` の要素を先に書くと、右端にあるのに最初に選ばれる。並びは XAML の記述順を見た目の左から右と一致させ、端に寄せる要素は `Grid` の列で置く。

## TabItem のテンプレート

`TabItem` のカスタムテンプレートでは、見出し用の `ContentPresenter` に必ず `ContentSource="Header"` を付ける。省略すると、ページ本体が見出し枠に描かれる。その結果、内側の `ScrollViewer` がスクロールできなくなるうえ、`FlowDocument` を含む場合はプロセスが落ちる（`try`/`catch` で捕捉できない）。

高コントラストモードでは、選択していないタブにも枠を付ける。ライトとダークでは、タブ列の下の地とページの面の色の差で区切りが見える。高コントラストモードでは両方とも地になり、選択していないタブが文字だけになって、タブと分からなくなる（[rules.md](../rules.md)「高コントラストモード」の、要素の境界を枠線で示す定め）。枠の色を配色の辞書のキーとし、ライトとダークでは透明にする。

タブの間隔を `TabItem` の右の正の `Margin` で取らない。`TabPanel` は `Margin` を除いた大きさでタブを並べるため、右の `Margin` は間隔にならず、その分だけタブの右端が削られて右の枠が消える。間隔はテンプレートの中の要素の `Margin` で取る。負の `Margin`（下を `-1` にしてページの上枠に重ねる等）は、そのまま重なりとして効く。

## ウィンドウキャプチャで配信するソフト

OBS 等のウィンドウキャプチャは対象ウィンドウ（HWND）だけを取り込むため、別ウィンドウとして生成される UI は配信に映らない。配信を前提とするソフトでは次に従う。

- `MessageBox`、`ContextMenu`、`ComboBox` のプルダウン、`Popup` は使わない。確認ダイアログ、上部アプリ通知、メニューはメインウィンドウ内の層に描く。
- 入力欄の標準の右クリックメニューも映らない（「入力欄の標準の右クリックメニュー」）。
- `ToolTip` も映らない（[rules.md](../rules.md)「ツールチップだけに情報を持たせない」）。
- `WindowStyle="None"` で標準の枠を消すと、タイトルバーに出していた情報（未保存の印等）はウィンドウ内に描かれない。必要な情報はウィンドウ内に描く。
- ファイルダイアログは OS のウィンドウのため映らない。

## ラジオグループ

定め：[components.md](../design-system/components.md)「ラジオグループ」

WPF には該当する標準の部品が無いため、`RadioButton` のテンプレートを置き換えて作る。

- 選択肢は同じ `GroupName` の `RadioButton` とし、`UniformGrid Rows="1"` 等で横に並べる。読み上げでは標準のラジオボタンとして伝わる。見出しの `TextBlock` を並びの容器の `AutomationProperties.LabeledBy` に指定する。
- 既定では選択肢ごとに Tab で止まる。`IsChecked` が真の選択肢だけ `IsTabStop` を真にするトリガーをスタイルに書き、Tab では選択中の選択肢にだけ止まるようにする。
- 矢印キーは並びの容器の `PreviewKeyDown` で受け、次の有効な選択肢に `Focus()` と `IsChecked = true` を行う。`IsTabStop` が偽の選択肢を矢印キーの方向移動に任せると、移動先として扱われるかが保証されないため、自前で移す。
- 外枠（`color-border`、`radius-control`）は「角の形」の `Decorator` で描き、子の背景を切り抜かない。両端の選択肢の背景には、外枠の角の値から枠の太さを引いた超楕円の角を、外側の角にだけ付ける。
- 選択中の選択肢に接する外枠と区切り線は、外枠や隣の選択肢が描くため、選択肢のテンプレートに枠だけの「選択中の縁」を重ねて覆う。縁の色は `Background` を `TemplateBinding` で受け、無効や高コントラストの塗りにも揃える。縁は選択肢の中身の領域から枠の太さだけ外へ広げ（負の `Margin`）、両端の外側の角だけ外枠と同じ値にする。隣の操作を奪わないよう `IsHitTestVisible` を偽にし、選択中の間は `Panel.ZIndex` を上げて隣の区切り線より前に出す。
- ホバーと押下は `IsMouseOver` / `IsPressed` のトリガーで、`IsChecked` が偽の間だけ変える。選択中の印（標準の丸）はテンプレートに描かない。
- フォーカス表示は「フォーカス表示」のとおり `FocusVisualStyle` で付ける。枠が隣の選択肢に隠れないよう、`IsKeyboardFocused` の間は `Panel.ZIndex` を選択中より上げる。
- `SystemParameters.HighContrast` が真の間は、選択中を `SystemColors.HighlightBrush` / `HighlightTextBrush` で塗る。
- 高さは `size-control-sm` とする。
- 縦一列は `UniformGrid Columns="1"` 等で縦に積み、区切り線を上の辺に、角の丸みを一番上と一番下の選択肢の外側に付ける。文字は左に寄せる。

## 上部アプリ通知

定め：[common.md](common.md)「ステータスバー」、[tokens.md](../design-system/tokens.md)「上部アプリ通知」。見た目は Web の見本 [toast](../design-system/studio/extension/components/transient/toast.html) に揃える。

- メインウィンドウの根の `Grid` の最前面に、右上に寄せた `ItemsControl` を重ねて置く。`Popup` や別の `Window` にしない。別の視覚ツリーになり、UI 倍率が届かず、ウィンドウを動かしても付いてこない。通知の無い間は `ItemsControl` が操作を奪わないよう、項目の無い領域は `IsHitTestVisible="False"` とし、項目だけが受ける。
- 位置はメニューバーとタブの下端から `space-16`、右端から `space-16` とする。ステータスバーに重ねない。幅は 400 とし、ウィンドウが狭い場合は左右の余白を除いた幅まで縮める。
- 項目は `Grid` の 3 列（アイコン 24、本文、閉じるボタン）とする。左端に `color-notification-*` の太さ 6 の帯、残りの 3 辺に `color-border` の枠を引き、角は丸めない。面は `color-surface-2` とし、ホバーの背景は「ホバーの背景」のとおり段階 2 の値を面から渡す。
- 影は「影」のとおり、文字を含まない背景の `Border` に `DropShadowEffect` を付け、その手前に本文を重ねる。`elevation-overlay` の 2 つの影は `DropShadowEffect` を 2 枚の `Border` に分けて付ける。
- アイコンは [glossary.md](glossary.md)「ノティフィケーションアイコン」のものを `color-notification-*` で塗る。題名は太字、本文は通常の太さとし、どちらも `TextWrapping="Wrap"` とする。
- 操作のボタン（「Box に接続し直す」等）は、本文の下に下線付きの `color-link` の文字のボタンとして置く。閉じるボタンは `close` のアイコンのボタンとし、`AutomationProperties.Name` を「通知を閉じる」とする。操作範囲は 44 とする。
- 積み方：新しいものを下に足し、最大 3 件とする。超えたら古いものから消す。
- 消し方：`T` は表示から一定時間で消す。ポインターが載っている間とキーボードのフォーカスがある間は時間を止め、離れたら残りの時間から再開する。`A` は時間では消さない。
- 出現と消失は、`duration-normal` で上から 8 下りながら現れ、上へ 8 上がりながら消える（[rules.md](../rules.md)「オーバーレイ要素は出てきた方向に消す」）。「視覚効果を減らす設定」が有効な間は、アニメーション無しで出し入れする。
- フォーカス：出したときにフォーカスを移さない。通知を閉じたときにフォーカスが通知の中にあった場合は、通知を出す前にフォーカスがあった要素へ戻す。Tab の移動順では、ウィンドウの中身の後に置く。
- Esc：フォーカスが通知の中にあるときは、その通知を閉じる。ダイアログ等の手前のものが無く、フォーカスが通知の外にあるときは、最も新しい通知を閉じる（[rules.md](../rules.md)「Esc で手前のものから閉じる」）。
- 読み上げ：項目の根に `AutomationProperties.LiveSetting` を設け、`ERR` は `Assertive`、それ以外は `Polite` とする。出したときに `AutomationPeer.RaiseAutomationEvent(AutomationEvents.LiveRegionChanged)` を呼ぶ。
- 高コントラストモードでは、帯を図の色とし、影を付けない。

## 空の状態

定め：[rules.md](../rules.md)「空の画面では次にすることを示す」。見た目は Web の見本 [empty-state](../design-system/studio/extension/components/empty-state/empty-state.html) に揃える。

- 一覧や詳細の領域の中に置く `Border` とし、枠を `color-border`、太さ 2 の破線で描き、角を `radius-card` の超楕円にする。`Border` と `Rectangle` は超楕円を描けないため、背面に「角の形」と同じ輪郭の `Path` を重ね、`StrokeDashArray` で破線にする。
- 中身は縦に中央揃えで、アイコン（48）、見出し（太字）、本文、ボタンの順に並べる。間は `space-16` とする。文字は `color-text`、アイコンは `color-text-secondary` とし、文字は中央揃えで折り返す。
- ボタンは、次にすることの操作（「薬を追加」等）がある場合だけ置き、主ボタンの見た目とする。
- 一覧の `ListBox` 等が空のときは、`ListBox` を隠してこの部品に置き換えるのではなく、`ListBox` のテンプレートの中で項目が 0 件のときに重ねて出す。Tab の移動順と読み上げの位置が変わらない。
- 見出しの `TextBlock` を `AutomationProperties.HeadingLevel` の見出しとし、読み上げで空である理由から読まれるようにする。

## 警告ボタン

定め：[rules.md](../rules.md)「確認ダイアログのボタンには行為を書く」、[tokens.md](../design-system/tokens.md)「ボタン・入力欄」の `color-destructive*`。

- 主ボタン・枠のボタンのスタイルを `BasedOn` で継ぎ、色だけを差し替える。塗りの版は `color-destructive` / `-hover` / `-active` と文字 `color-on-destructive`、枠の版は `color-destructive-outline*` とする。形・大きさ・フォーカス表示は継いだスタイルのままとする。
- 塗りの版は、確認ダイアログで破壊的な操作を確定するボタン（「削除する」等）に使う。画面に置く破壊的な操作（詳細の「薬を削除」等）は枠の版とする。画面上で塗りの赤が並ぶと、主操作より目立つため。
- ボタンの中の `TextBlock` は、「ライト・ダークの切り替え」のとおり暗黙のスタイルを外し、ボタンの文字色を継がせる。
- 高コントラストモードでは、通常のボタンと同じく図と地で示す。色だけで警告を示さないよう、文言に行為（「削除する」）を書く。

## 状態インジケーター

定め：[rules.md](../rules.md)「色だけで情報を表さない」。見た目は Web の見本 [status-indicator](../design-system/studio/extension/components/status-indicator/status-indicator.html) に揃える。

- アイコン（24）と文字（太字）を横に並べた `StackPanel` とし、間は `space-8` とする。状態は文字で必ず示し、アイコンの形と色は補助とする。
- アイコンと色は次のとおりとする。アイコンは見本の SVG を `Path` に写し、穴の部分は置いた面の色で塗る。

| 状態 | アイコン | 色 |
|---|---|---|
| 成功（同期済み、稼働中） | 塗りの丸にチェック | `color-notification-success` |
| 処理中（同期中） | 破線の丸 | `color-accent` |
| 警告 | 三角に感嘆符 | `color-notification-warning` |
| エラー | 八角形に × | `color-notification-error` |
| 中立（停止、未接続） | 塗りの丸に一時停止 | `color-neutral-fill` |

- 処理中の破線の丸は回さない。回る動きはスピナーと紛れ、進捗があるように見える。
- ステータスバーの常設欄に置く場合は、[common.md](common.md)「ステータスバー」の常設欄（`P`）の表示として使う。操作できる要素にしない（[rules.md](../rules.md)「ステータスバーで現在の状態を示す」）。
- 状態が変わったときは、文字を読み上げに伝える（`LiveSetting="Polite"`）。
