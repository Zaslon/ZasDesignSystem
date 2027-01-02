---
title: "UIガイドライン：実装（Web）"
date: 2026-11-11
---

Web のソフト（HTML、CSS、JavaScript）固有の実装上の取り決めを記す。プラットフォームに依存しない事項は [common.md](common.md) に従う。

## 読み込むファイル

| ファイル | 内容 | 出所 |
|---|---|---|
| [design-system.css](../design-system/web/design-system.css) | DADS の部品、調整層、独自の部品、テーマ（ライト・ダーク） | Design Studio の書き出し「Web 用」 |
| [key-colors/](../design-system/web/key-colors/) の CSS 1 つ | 青以外のキーカラーの値。青のソフトでは読み込まない | [studio/key-colors.mjs](../design-system/studio/key-colors.mjs) の生成物 |
| [high-contrast.css](../design-system/web/high-contrast.css) | 高コントラストモード | 手書き |
| `studio/extension/components/*/*.js` | 独自の部品の JavaScript（上部アプリ通知、下部アプリ通知等） | [studio/extension/](../design-system/studio/extension/) |
| `icons/svg/*.svg` | アイコン | [icons/](../design-system/icons/README.md) |

ソフトには写しを置き、直接編集しない。値を変える場合は、Design Studio で調整して tokens.md を書き出し直したうえで、写し直す。design-system.css は、Design Studio を `node build.mjs` で生成し直したうえで、「書き出し」の「Web 用」で作る。

読み込みの順は design-system.css、key-colors/ の CSS、high-contrast.css、ソフトの CSS とする。design-system.css はカスケードレイヤー（`dads`、`adjust`、`ext`、`theme`）に入っているため、レイヤーに入れないソフトの CSS がどの値よりも優先される。

同梱するライセンス文と出典の表示は [README.md](../design-system/README.md)「出典とライセンス」に従う。design-system.css は DADS のライセンス文を先頭に含むので、消さない。

## 部品

対応：[components.md](../design-system/components.md)

- DADS にある部品は、[DADS のコード例](../design-system/studio/dads/)のマークアップをそのまま使う。クラス名、`data-*` 属性、読み上げ用の要素を省かない。アイコンだけは「アイコン」のとおり差し替える。
- DADS のコード例の `command` / `commandfor` 属性は、ポリフィルを読み込まずに使えないブラウザがある。ダイアログとドロワーは `showModal()` と `close()` を JavaScript から呼んで開閉する。
- 独自の部品は [studio/extension/components/](../design-system/studio/extension/components/) の見本のマークアップに従う。
- ソフトの CSS は、部品の見た目を上書きしない。配置（余白、並び、幅）だけを書く。例外は「他のサービスのブランドカラー」に記す。

## 主要な移動先

対応規則：[rules.md](../rules.md)「主要な移動先は画面の大きさによらず同じ項目と順とする」

- 幅が `breakpoint-split` 以上の画面では、主要な移動先を画面上部の[tokens.md](../design-system/tokens.md)「水平メニュー」に並べる。
- 幅の狭い画面では、同じ項目を同じ順で、ハンバーガーメニューボタンで開く[ドロワー](../design-system/tokens.md)「ハンバーガーメニューとドロワー」に収める。画面の回転等で幅が変わった場合も、それに合わせて切り替える。
- 幅が `breakpoint-split` 以上でも、水平メニューが 1 行に収まらない場合はドロワーにする。収まるかは、メニューの `scrollWidth` と `clientWidth` を比べて判定する。項目の中で文字が折り返すと、はみ出さずに収まったように見え、判定が効かない。項目には `white-space: nowrap` を付ける。
- どちらにするかは、最初の描画の前に決める（「最初の描画」）。
- ライト・ダークモードの切り替えは、水平メニューとドロワーの末尾に、アイコンだけのボタンとして置く（[rules.md](../rules.md)「常用しない操作は目立たせない」）。水平メニューでは `dads-horizontal-menu__item-inner`、ドロワーでは `dads-menu-list__item` を `<button>` に付けて、移動先の項目と形をそろえる。読み上げ用の文言は `dads-u-visually-hidden` で残す。JavaScript で切り替えるため、動かない環境では出さない。

## 最初の描画

対応規則：[rules.md](../rules.md)「状態や文言の変化で表示位置を動かさない」

`type="module"` や `defer` のスクリプトは、画面が一度描かれた後に動くことがある。見た目や位置を変える処理をそこに置くと、変える前の画面が一瞬見える。通信が遅いほど長く見え、開発中の環境では気づきにくい。

- 最初の画面の見た目を決める処理（テーマ、水平メニューとドロワーの切り替え等）は、外部ファイルにせず、HTML に埋め込んだスクリプトで行う。CSS だけで決められるものは CSS で決める。
- 埋め込む場所は、処理が使う要素の直後とする。水平メニューの判定は `<header>` の直後に置く。
- 要素とスクリプトの間で描かれることもあるため、判定が済むまで水平メニューを `visibility: hidden` にする。`display: none` では幅を測れない。スクリプトが動かない環境で隠れたままにならないよう、`@media (scripting: enabled)` の中に書く。
- スクリプトで後から描くもの（グラフ等）は、描く前から高さを確保する。確保しないと、描いたときに下の内容が動く。
- Content Security Policy で `script-src` を絞っている場合は、埋め込んだスクリプトのハッシュをすべて許可に加える。

確かめるときは、スクリプトの応答を数百ミリ秒遅らせて読み込む。

## 表示の切り替え

対応規則：[rules.md](../rules.md)「状態や文言の変化で表示位置を動かさない」

期間や分け方の選択、絞り込み、ページ送り等、同じ画面の中で表示を切り替える操作では、画面全体を読み込み直さず、変わる部分だけを差し替える。読み込み直すと、応答を待つ間と描き直す間に画面が消える。扱うデータが増えるほど、消えている時間が長くなる。

- サーバーで HTML を作るソフトでは、変わる部分だけの HTML を返せるようにし、画面全体と同じテンプレートから作る。別に作ると、読み込み直したときと内容が食い違う。
- 応答を待つ間は、前の内容を表示したままにし、`aria-busy="true"` を付ける。画面を隠さない。0.5 秒を超えたら、ステータスバーに「読み込み中」を表示する。
- 差し替える部分に登録や削除のボタンがある場合は、待つ間 `inert` にする。選び直す前の内容のまま登録されるのを防ぐ。
- 待つ間に別の選択をした場合は、前の要求を中止し、最後の選択に合わせる。前の要求で変わるはずだった部分も、まとめて読み込む。
- 差し替えた後も、操作した要素を画面の同じ高さに置き、フォーカスと、開いていた項目の開閉を引き継ぐ。スクリプトで後から描くもの（グラフ等）は、描き終えるまで前の高さを確保する。
- URL は、読み込み直しても同じ表示になるよう `history.replaceState` で書き換える。履歴は増やさず、「戻る」で前の画面に戻れるようにする。
- 読み込めなかった場合は、選択肢を表示中の内容に合わせて戻し、上部アプリ通知で知らせる。
- スクリプトが動かない環境では、同じフォームの送信で画面全体を読み込む。

確かめるときは、応答を 1 秒ほど遅らせた場合と、失敗させた場合も試す。

## 書体

[tokens.md](../design-system/tokens.md)「書体」の Noto フォントを Web フォントとして読み込む。OS によって標準の日本語書体が異なり、指定しないと字形と文字の幅が OS ごとに変わる。

## 色

対応規則：[rules.md](../rules.md)「配色」

ソフトの CSS は、原色（`--color-primitive-*`、`--color-key-*` 等）ではなく、役割のトークン `--sw-color-*` を参照する。名前は tokens.md の役割名に `--sw-` を前置したもの（`color-text` は `--sw-color-text`）である。例外は「他のサービスのブランドカラー」に限る。

ソフトのリポジトリにトークンがある場合は、その値を `--sw-color-*` の上書きとして design-system.css より後に読み込む。ソフトの CSS は、その場合も `--sw-color-*` を参照する。

ホバーの背景は `--sw-color-hover-background` を参照する。値は置いた面の段階で変わる（[tokens.md](../design-system/tokens.md)「ボタン・入力欄」）。段階 0〜3 の面の上の値は `--sw-color-hover-background-0`〜`-3` にあり、面を塗る要素が、その段階の値を `--sw-color-hover-background` に代入する。CSS 変数は子に継がれるため、中の部品は面の段階を知らなくてよい。DADS のドロワーとダイアログ、上部アプリ通知は design-system.css が代入する。ソフトが `--sw-color-surface` 等で面を塗る場合は、ソフトの CSS で代入する。

```css
.panel {
  background-color: var(--sw-color-surface);
  --sw-color-hover-background: var(--sw-color-hover-background-1);
}
```

ダークは OS の設定に従う。html の属性で次のとおり切り替えられる。

| 属性 | 表示 |
|---|---|
| なし | OS の設定に従う |
| `data-theme="light"` | 常にライト |
| `data-theme="dark"` | 常にダーク |

`<meta name="color-scheme" content="light dark">` を置き、`theme-color` は `color-background` の値（ライト `#ffffff`、ダーク `#181818`）とする。

### Android のナビゲーションバー

Android の Chrome、Firefox 等では、PWA のナビゲーションバー（ジェスチャーバー）の色が `theme-color` とルートの背景色で決まる。`theme-color` がライトの値のまま、またはソフトの設定と OS の設定が食い違うと、ダークで画面下端が白く浮く。次の 3 つで防ぐ（Outline の [PR #13599](https://github.com/outline/outline/pull/13599) と同じ方式）。

1. **初期のメタタグ**：`theme-color` をライト用・ダーク用の 2 つとし、`media` で出し分ける。HTML の属性は CSS 変数を参照できないため、値は `color-background` を直接書く。スクリプトが動いた後は 2 と 3 がトークンの値で上書きする。
2. **起動前のインラインスクリプト**：`<head>` の、design-system.css の直後かつソフトの JavaScript より前に置く。CSS の後に置くのは、トークンを読めるようにするため（スタイルシートの後のスクリプトは、その読み込みを待ってから動く）。localStorage に保存したテーマ（`light` / `dark`）があれば `data-theme` を付け、描画前に両方の `theme-color` とルートの背景色を `--sw-color-background` で確定させる。`media` はソフトの設定を知らないため、両方を同じ値に書き換える。
3. **切り替え時の同期**：`data-theme` の変化を `MutationObserver` で、OS の設定の変化を `matchMedia` で受け、`theme-color` を `--sw-color-background` の現在の値に書き換える。ルートの背景色は `var()` で指定してあるため、書き換えずに追従する。

```html
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#181818" media="(prefers-color-scheme: dark)">
<link rel="stylesheet" href="design-system.css">
<link rel="stylesheet" href="high-contrast.css">
<script>
  (function () {
    var root = document.documentElement;
    var theme;
    // プライベートブラウズ等では localStorage へのアクセス自体が例外を投げる
    try { theme = localStorage.getItem("sw-theme"); } catch (e) {}
    if (theme === "light" || theme === "dark") root.setAttribute("data-theme", theme);
    root.style.backgroundColor = "var(--sw-color-background)";
    var color = getComputedStyle(root).getPropertyValue("--sw-color-background").trim();
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute("content", color);
  })();
</script>
```

```js
const STORAGE_KEY = "sw-theme";
const root = document.documentElement;

function syncThemeColor() {
  const color = getComputedStyle(root).getPropertyValue("--sw-color-background").trim();
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", color));
}

/** @param {"light" | "dark" | "system"} theme */
export function setTheme(theme) {
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
  try {
    if (theme === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, theme);
  } catch {}
}

// setTheme 以外から data-theme や data-contrast を書き換えても追従させる
new MutationObserver(syncThemeColor).observe(root, {
  attributes: true,
  attributeFilter: ["data-theme", "data-contrast"],
});
// 両方のメタタグを同じ値にしているため、OS の設定の変化は media では反映されない
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncThemeColor);
syncThemeColor();
```

- tokens.md の `color-background` を変えたら、メタタグの初期値も直す。スクリプトの経路はトークンを読むため直さなくてよい。
- インラインスクリプトは外部ファイルにしない。読み込みを待つ間に一度 OS の設定で描かれ、ナビゲーションバーの色も食い違う。
- Content Security Policy で `script-src` を絞っている場合、インラインスクリプトのハッシュを許可に加える。加えないと黙って実行されず、白浮きが戻る。

### 他のサービスのブランドカラー

対応規則：[rules.md](../rules.md)「他のサービスを示すものはそのサービスの色とする」

- ブランドカラーは tokens.md に無いため、ソフトの CSS に値を直接書く。値は各サービスのブランドガイドラインから取り、他の用途に流用しない。
- ボタンに使う場合は、ボタンの差し替え口（`--button-color`、`--button-hover-color`、`--button-active-color`、`--button-outline-hover-bg-color`、`--button-outline-active-bg-color`）に渡す。`color` や `border-color` を直接上書きすると、ホバーや押下の状態ごとに DADS の指定に負ける。
- ブランドカラーが黒のロゴ（X 等）は `--sw-color-text` を渡す。ダークで白の版になる。
- 強制カラーでは OS の配色に従わせるため、`@media not (forced-colors: active)` の中に書く。
- リンクのコピー等、ソフト自身の操作のボタンには付けない。

例：共有ボタン。見出し「このページを共有」の下に、アイコンだけの枠のボタン（`data-type="outline"`）を並べ、`aria-label` に「X で共有」等を書く（[rules.md](../rules.md)「見出しで示した行為を項目ごとに繰り返さない」）。各項目の `li` に `share-<サービス名>` を付ける。

```css
@media not (forced-colors: active) {
  .share-buttons :is(.share-x, .share-facebook, .share-line) .dads-button {
    --button-color: var(--_brand);
    --button-hover-color: var(--_brand);
    --button-active-color: var(--_brand);
    --button-outline-hover-bg-color: color-mix(in srgb, var(--_brand) 12%, transparent);
    --button-outline-active-bg-color: color-mix(in srgb, var(--_brand) 24%, transparent);
  }
  .share-x        { --_brand: var(--sw-color-text); } /* 黒のロゴ。ダークでは白 */
  .share-facebook { --_brand: #0866FF; }
  .share-line     { --_brand: #06C755; }
}
```

## 高コントラストモード

対応規則：[rules.md](../rules.md)「高コントラストモード」

html に `data-theme="light"` と `data-contrast="high"` を付ける。high-contrast.css が原色と役割のトークンを白と黒に寄せ、影と動きを止める。現在は地を白とする組のみを用意している。

選択中の項目は、`--sw-color-selected-background`（高コントラストモードでは黒）を背景にする場合、文字を `--sw-color-on-accent-fill` にして反転させる。

OS の強制カラーモード（`forced-colors: active`）では、DADS の部品が自ら対応する。ソフトで描くアイコンや印は、`forced-color-adjust: none` と `CanvasText` で塗る。

## 寸法と文字の倍率

対応規則：[rules.md](../rules.md)「文字の倍率を備え、拡大しても破綻させない」、[rules.md](../rules.md)「表示の設定を備える」

- 文字の倍率はソフト内に設ける。ブラウザの拡大機能は、ユーザが知らない場合があり、端末によっては使えない。文書サイトに限り、ブラウザの拡大機能で代えてよい。
- 寸法は rem で書く。px の値は `calc(16 / 16 * 1rem)` のように 16 で割る。
- UI 倍率は html の `--sw-ui-scale`（0.75〜2.0）で変える。調整層がルートの文字サイズに掛けるため、rem で書いた文字、余白、寸法がそろって比例する。
- 文字の大きさ（`font-scale`）と密度は、design-system.css に用意していない。DADS の部品は文字の大きさを rem で書いており、ルートの文字サイズを変えると余白も一緒に変わるため、文字だけを変えられない。Web では [rules.md](../rules.md)「表示の設定を備える」は任意である。
- `size-control-*` は `min-height` で指定し、`height` で固定しない。

## 角の形

対応：[tokens.md](../design-system/tokens.md)「角の丸み」

- design-system.css の調整層が、全要素と `::before`、`::after` に `corner-shape: squircle` を指定する。丸めていない角には効かないため、ソフトの CSS では `border-radius` だけを書けば超楕円になる。`squircle` は `superellipse(2)` と同じで、tokens.md の超楕円に当たる。
- 円（`radius-circle`、`50%`）で丸める要素には、ソフトの CSS で `corner-shape: round` を指定する。指定しないと角の取れた四角になる。DADS の部品の円は調整層で戻してある。
- `corner-shape` に対応しないブラウザは指定を無視し、同じ `border-radius` の円弧で描く。これを代わりの表示とし、`@supports` で分けない。
- `clip-path` や `mask` で超楕円を模さない。枠線、`box-shadow`、フォーカス表示（`outline`）まで切り抜かれる。

## 画面の端（PWA）

ホーム画面に追加した PWA（`display: standalone`）では、Android も iOS も、ページがナビゲーションバー（ジェスチャーバー）やステータスバー、切り欠きの裏まで描画されることがある。そのままだと画面の下端に置いた要素がバーの裏に潜る。

- viewport のメタタグに `viewport-fit=cover` を付ける。付けないと `env(safe-area-inset-*)` が常に 0 になり、余白を足しても効かない。

  ```html
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  ```

- 画面の端に接する要素は、その辺の `env(safe-area-inset-*)` を内側の余白に足す。背景色をバーの裏まで伸ばすため、外側の余白ではなく `padding` に足す。下端のステータスバーは `padding-bottom: env(safe-area-inset-bottom)` とする。上端と左右は、画面全体を包む要素に `padding-top`、`padding-left`、`padding-right` で足す。
- 画面いっぱいの高さは、`html, body { height: 100%; }` とし、画面全体を包む要素も `height: 100%` で親から受け取る。下端に固定する要素は `position: fixed; bottom: 0` で置く。どちらも `vh`・`dvh`・`svh`・`lvh` を使わない。
  - `100vh` はモバイルブラウザのアドレスバーを含む高さになり、下端の要素が隠れる。
  - `100dvh` は、Android の Chrome の PWA で起動直後の画面の高さのまま更新されないことがある。画面より数十 px 高くなり、下端の要素が画面外に押し出される。画面を回転させるまで直らず、スタイルを再計算させても直らない。後から作った要素では正しい値になるため、開発者ツールで単位の値を測っても気づきにくい。
  - `%` は、表示を組み立てるたびに親の高さから計算されるので、この問題を受けない。

  ```css
  html, body { height: 100%; margin: 0; }
  .app { display: flex; flex-direction: column; height: 100%; }
  ```

- 確かめるときは、PWA を完全に終了してから起動し直し、回転させずに見る。回転やウィンドウサイズの変更で一度でも計算し直すと、上の不具合は見えなくなる。

## アイコン

対応：[tokens.md](../design-system/tokens.md)「アイコン」

- 使うアイコンだけに絞って読み込む。全ての軸を含む Material Symbols のフォントは重い。
- DADS のコード例のマークアップに含まれるアイコンの `<svg>` は、同じ意味の Material Symbols のものに差し替える。ほかのクラス名や属性は変えない。

アイコンの SVG は、文字色で塗るため `<img>` で読み込まない。次のどちらかとする。

- `<svg>` を HTML に直接書く。
- SVG ファイルを CSS の `mask` に指定し、`background-color: currentcolor` で塗る。オフラインで使うソフトでは、ファイルを先に取っておく対象に含める。

意味を持つアイコンには `role="img"` と `aria-label` を付け、飾りのアイコンには `aria-hidden="true"` を付ける。

## アプリアイコン

対応：[app-icons/](../design-system/app-icons/README.md)

```html
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
```

- マニフェストの `icons` には、`purpose: "any"` の 192 と 512、`purpose: "maskable"` の 512 を並べる。`"any maskable"` と 1 つの画像に両方を書かない。切り抜かない場所で、背景の四角がそのまま出る。

## ステータスバーと通知

対応規則：[common.md](common.md)「ステータスバー」

- ステータスバーは `.sw-statusbar` を `position: fixed` で画面の下端に置き、本文の下に高さ分の余白を取る。PWA で端末のバーの裏に潜らないよう、「画面の端（PWA）」に従って `env(safe-area-inset-bottom)` を足す。
- 上部アプリ通知は `<sw-toast-region>`、下部アプリ通知は `<sw-snackbar-region>`（transient.js）を使う。どちらか一方だけを使う。
- 確認ダイアログは DADS のモーダルダイアログで作る。ブラウザの `alert()`、`confirm()`、`prompt()` は使わない。ボタンの文言を変えられず、ソフトの配色にも従わない。
- 確認ダイアログの見出しには `tabindex="-1"` と `autofocus` を付ける（[confirm-dialogs.html](../design-system/studio/extension/patterns/confirm-dialogs.html)）。`showModal()` は、`autofocus` の付いた要素が無いと最初のボタンにフォーカスを置く（[rules.md](../rules.md)「確認ダイアログの初期フォーカスをボタンに置かない」）。

## グラフ

対応規則：[components.md](../design-system/components.md)「グラフ」「表」

- `chart.js` は、`data-js-chart`（`donut`、`line`、`column`、`bar`、`stack`）を付けた `.sw-chart` の中の表を読んでグラフを描く。グラフ用の値を別に持たせず、表を唯一の出どころとする。
- 系列は、表の見出し（円と横の棒では行）の `data-series` に `1`〜`7` か `other` を書いて決める。番号はソフトの側で系列ごとに固定し、描くたびに数え直さない。
- 系列を非表示にするには、表の見出しとセルに `hidden` を付ける。番号は変えない。表を書き換えた後は `mount()` が返す `redraw()` を呼ぶ。
- 飛び出した棒の省略は `chart.js` が値から判断する。表には実際の値をそのまま書く。
- 面の上に置くときは、ソフトの CSS で `.sw-chart` の `--_surface` に面の色を代入する。塗りのすき間と印の縁に使う。
- 数値のセルと見出しには `.sw-numeric`、合計の行には `.sw-numeric-total` を付ける。

## 文書サイト

対応規則：[rules.md](../rules.md)「文書」

- 題名：ページの題名は `<h1>` とし、1 ページに 1 つとする。`<title>` は「ページの題名 | サイト名」とする。
- 言語：`<html>` に `lang` を付ける。本文と違う言語の箇所には、その要素に `lang` を付ける。
- 本文へ移るリンク：`<body>` の先頭に、本文（`<main>`）へ移るリンクを置く。フォーカスした時だけ表示してよい。
- 区切り：`<header>`、`<nav>`、`<main>`、`<aside>`、`<footer>` で示す。同じ種類が複数ある場合と `<aside>` には、`aria-label` で名前を付ける。
- 現在のページ：メニューや一覧の該当する項目に `aria-current="page"` を付ける。
- 新規タブ：`target="_blank"` には `rel="noopener noreferrer"` を付ける。アイコンだけのリンクでは、`aria-label` の末尾に「（新規タブで開きます）」を加える。
- ファイルへのリンク：サイト内のファイルで、ブラウザが中身をそのまま表示する形式（JSON、テキスト等）には `download` 属性を付ける。
- 画像：`alt` を必ず書き、読み上げの対象から外す画像は `alt=""` とする。`width` と `height` を付けて領域を確保し、画面外の画像は `loading="lazy"` とする。
- 日付：`<time datetime="…">` で示す。
- スクリプトでだけ動く操作要素：HTML では `hidden` を付けておき、スクリプトが動いた時に外す。
- 幅の広い表：表を包む要素の中だけで横にスクロールさせる。はみ出した時だけ `tabindex="0"` を付け、キーボードでスクロールできるようにする（[rules.md](../rules.md)「長い文字列は折り返すか省略する」）。
