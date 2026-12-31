---
title: "UIガイドライン：Design Studio のソース"
date: 2026-11-11
---

[design-studio.html](../design-studio.html) を生成するソースである。生成物を直接編集せず、ここを編集して生成し直す。

```
node build.mjs
```

## 分離の考え方

DADS のコードと独自拡張を、フォルダ、接頭辞、カスケードレイヤーの 3 つで分ける。後ろのレイヤーほど優先される。

| 順 | 層 | 場所 | 接頭辞 | 書けること |
|---|---|---|---|---|
| 1 | DADS | [dads/](dads/) | `dads-` | 取得した原本のみ。編集しない |
| 2 | 調整 | [extension/adjustments.css](extension/adjustments.css) | `.dads-*` を指定する | DADS の部品で変数になっていない値の上書き |
| 3 | 独自拡張 | [extension/tokens.css](extension/tokens.css)、[extension/components/](extension/components/) | `sw-`、`--sw-` | DADS に該当が無い部品とそのトークン |
| 4 | テーマ | ツールが生成する | なし | CSS 変数の値のみ |

[extension/patterns/](extension/patterns/) は DADS の部品と独自の部品を組み合わせた見本で、CSS を持たない。

### 変更先の決め方

1. DADS のトークンの値を変えれば済む場合は、テーマで変える。部品の CSS に触れずに済むため、最初に検討する。
2. 値が変数になっていない場合は、`adjustments.css` で上書きする。理由をコメントに書く。
3. DADS に該当する部品が無い場合は、`extension/components/` に部品を作る。
4. DADS に部品があるなら、独自に作り直さない。ただし DADS の部品のままでは rules.md を満たせず、調整層でも直せない場合は、見た目を DADS に合わせて作り直し、[components.md](../components.md)「区分」の表に理由を書く。

### 独自の部品の作り方

DADS と同じ形に揃える。

- `extension/components/<名前>/` に CSS、必要なら JavaScript、見本の HTML を置く。
- 見本の HTML は、単体で開ける完全な文書とする。
- クラス名は `sw-block__element[data-modifier="value"]` とする。
- 寸法は `calc(16 / 16 * 1rem)` の形で書く。`ui-scale` に比例させるため。
- JavaScript に言語依存の文字列を持たせず、文言は HTML に書く。

追加したら [catalog.mjs](catalog.mjs) に登録し、[components.md](../components.md)「独自の部品」の表に加える。部品の目的と振る舞いは components.md に書き、見本はそれに従わせる。

## 生成時の検査

`build.mjs` は次を検査し、違反があれば生成しない。

| 検査 | 防ぐこと |
|---|---|
| `dads/` のハッシュが `SOURCE.json` と一致し、余分なファイルが無い | DADS のコードの直接編集 |
| `adjustments.css` の全セレクタが DADS の部品を指す。例外は `html` と、全要素に `corner-shape: squircle` だけを指定する規則 | 調整層への部品の追加 |
| DADS で `50%` や `9999` で丸めた要素を、`adjustments.css` が `corner-shape: round` に戻している | 円が超楕円で角の取れた四角になること。DADS を更新して円が現れたら、戻す規則に加える |
| `extension/components/` が `.dads-*` を指定しない | 独自の部品からの DADS の上書き |
| `tokens.css` が `.dads-*` に指定するのは `--sw-*` の代入だけ | トークンの置き場からの DADS の上書き。面の段階で値が変わるトークンを、面を塗る部品に渡すためにだけ使う |
| 独自拡張が定義する変数は `--sw-*`、`--_*`、ボタンの差し替え口のみ | DADS のトークンの書き換え |
| 独自拡張が参照する変数がすべて定義されている | 名前の誤りと DADS 更新時の参照切れ |
| `extension/patterns/` に CSS が無い | パターンへの部品の混入 |
| DADS の見本のアイコンが [catalog.mjs](catalog.mjs) の `DADS_ICON_SWAPS` のどれか 1 つに当たる | 差し替え先の無いアイコンの見落とし。DADS を更新して新しいアイコンが現れたら、表に加える |
| 独自拡張の見本の HTML にある図形が Material Symbols の枠（`viewBox="0 -960 960 960"`）の中にある。グラフは JavaScript が描くため、対象にならない | Material Symbols 以外のアイコンの混入 |

## 見本の表示

見本は 1 つずつ別の文書として iframe に読み込む。DADS の見本には `id` の重複や文書全体を前提にしたスクリプトがあり、1 つの文書に混ぜると動かないためである。ツール自身の CSS も見本に届かない。

見本に組み込むとき、次の 3 点だけ原本から除く。いずれも `dads/` のファイルには残っている。

| 除くもの | 理由 |
|---|---|
| Google Fonts の読み込み | ツールを通信なしで動かすため。Noto Sans JP が無い環境では代替の書体で表示する |
| `invokers-polyfill` の読み込み | 同上。`command` 属性に対応しないブラウザではダイアログの見本が開かない |
| 読み込み時に `showModal()` を呼ぶスクリプト | カード内でフォーカスを奪うため |

DADS の見本のアイコンは、[tokens.md](../tokens.md)「アイコン」のとおり、組み込むときに [icons/svg/](../icons/README.md) の同じ意味の Material Symbols に差し替える。対応は [catalog.mjs](catalog.mjs) の `DADS_ICON_SWAPS` に定める。`<svg>` のクラス名、大きさ、読み上げ用の属性は残し、図形だけを入れ替える。プログレスインジケーターの図は、アイコンではないため差し替えない。独自拡張は、差し替えずに初めから Material Symbols で書く。

見本の画像は、同じ画像を何度も使うため、`build.mjs` が本体に 1 つだけ持ち、見本には `asset:<パス>` と書く。`tool.js` が表示時に画像へ差し替える。カルーセルは、画像が大きいため見本にしていない。

## ダークの表示

左カラムの「表示モード」で、見本をライトとダークに切り替える。DADS にダークは無く、部品は原色を直接参照するため、ダークでは原色の側を入れ替える。入れ替えは見本の文書へ、テーマの後ろに追加するスタイルとして入る。

| 入れ替える対象 | 写し先 |
|---|---|
| `white`、`black` | `white` を `bg-dark-0`、`black` を白にする |
| `gray-*` | tokens.md のダークの列（枠 500→536、補足文字 600→300 等）に合わせる。淡い面に使う 50 は `bg-dark-2` とする。本文は白 |
| `key-*` | tokens.md のボタン等に合わせる（900→300、1000→200、1200→100、ホバー背景 200→900 等） |
| 緑・赤・橙・シアン等 | 段階を反転する。黄は、調整層を外したときのフォーカス表示（`yellow-300`）が全部品で使うため入れ替えない |
| 独自拡張のトークン | tokens.md のダークの値をそのまま使う |
| 文字や印を載せる塗り（ボタン、チェック、スイッチ、選択日、チップ、バッジ等） | その部品の範囲でだけ `white` を白に戻し、塗りの原色を白で読める段階へ向ける |
| 黄の背景でフォーカスを示す部品（調整層を外したときだけ） | フォーカス中の要素の範囲だけライトの配色に戻す。対象は同梱の CSS から求める |
| 警告ボタン（枠） | tokens.md の `color-destructive-outline-*` を `--button-*` に当てる |

ダークの値は編集できない。キーカラーの段階と DADS の原色から決まる。コントラストの表は、表示モードに合わせてライトとダークを切り替える。

実装は [tool/tool.js](tool/tool.js) の `darkValues`、`darkCss`、`darkFillCss`、`darkFocusCss` と `darkContrastRows` にある。default.md のダークの列を変えたら、ここも変える。

## DADS の更新

1. [catalog.mjs](catalog.mjs) の `DADS_SOURCE` のタグとコミットを変える。
2. `node sync-dads.mjs` で `dads/` を取得し直す。
3. `node build.mjs` の検査結果に従って `extension/` を直す。

`adjustments.css` のセレクタは DADS のクラス名に依存する。検査はクラス名の変更を検出しないため、更新後はツールの「調整層」を切り替えて見た目を確かめる。

## キーカラーのトークン集

[key-colors.md](../key-colors.md) と [web/key-colors/](../web/key-colors/) は、[key-colors.mjs](key-colors.mjs) の生成物である。

```
node key-colors.mjs
```

[web/design-system.css](../web/design-system.css) からキーカラーに由来する値を抜き出して作るため、design-system.css を書き出し直したら、これも生成し直す。コントラスト比と、意味色との差が下限に届かない色があれば、生成しない。色を足す場合は `SETS` に加える。

## tokens.md との対応

| ツール | tokens.md |
|---|---|
| `--color-key-*` | `key-*` |
| `--sw-color-*`、`--sw-bg-*`、`--sw-radius-*`、`--sw-ui-scale` | `--sw-` を除いた同名のトークン |
| `--color-semantic-error-1` | `color-error-text` |

エクスポートの「Markdown」は、[default.md](default.md) に今の値を差し込んで tokens.md の全体を作る。「Markdown（付録）」は、対応表とコントラストの表を tokens-appendix.md として作る。ソフトの実装で読む tokens.md を小さく保つため、分けている。値を変えたら両方を書き出す。差し込むのは、上の表のトークンの行の値と、キーカラーと背景の階調の表である。default.md は生成時に本体へ取り込むため、default.md を変えたら生成し直す。

ツールの初期値は、キーカラーを default.md の表から読み、それ以外を [tool/tool.js](tool/tool.js) の `makeDefault` に default.md から写している。default.md のキーカラー以外の値を変えたら、`makeDefault` も変える。書体と影はツールで切り替えず、Noto Sans JP と「影を使わない」に固定している。
