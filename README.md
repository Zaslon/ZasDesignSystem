---
title: "UIガイドライン"
date: 2026-11-12
---

## 位置づけ

本書は、Web サイト、Android、Windows 等のデバイスを問わず優れたアクセシビリティを提供することを目的とする。そのために、作成するソフトの UX に統一感を持たせるための指針を示す。どこまで統一するかは [rules.md](rules.md)「デバイス」に従う。iOS と macOS は対象外とする。

## 構成

抽象度の異なる 5 層に分けて記す。上位の層ほど変更が少なく、下位の層は上位の層に従う。

| 文書 | 内容 |
|---|---|
| [principles.md](principles.md) | 原則（なぜそうするか） |
| [rules.md](rules.md) | 規則（UI がどう振る舞うか。実装技術に依存しない） |
| [implementation/common.md](implementation/common.md) | 共通実装（プラットフォーム共通の実装方針） |
| [implementation/web.md](implementation/web.md) / [implementation/android.md](implementation/android.md) / [implementation/wpf.md](implementation/wpf.md) | プラットフォーム別実装。プラットフォームの仕組みに関わる取り決めだけを置き、個別のソフトの定めは各ソフトのリポジトリに置く |
| [design-system/](design-system/README.md) | デザイントークン（色、文字、寸法の具体値）、[キーカラーのトークン集](design-system/key-colors.md)、[部品](design-system/components.md)（使う部品と独自の部品の定め）。見本とトークンの書き出しは Design Studio で行う。部品の多くはデジタル庁デザインシステムのコード例を使う |

レビュー観点は、これらの層を横断するチェックリストとして [implementation/review-checklist.md](implementation/review-checklist.md) にまとめる。

原則と規則は独自の指針であり、特定のデザインシステムに依存しない。

規則同士が衝突した場合、規則に当てはまらない場面、例外を設ける場合は、[principles.md](principles.md)「優先順位と例外判断」に従う。

## 読むもの

場面ごとに、下表の文書だけを読む。AI に読ませる場合も同じとする。

| 場面 | 読むもの |
|---|---|
| 企画・設計の開始 | [principles.md](principles.md)、[rules.md](rules.md)、[key-colors.md](design-system/key-colors.md)（キーカラーを選ぶ） |
| 画面構成の決定 | [rules.md](rules.md)、[implementation/common.md](implementation/common.md)、[components.md](design-system/components.md) |
| 実装 | [rules.md](rules.md)、[implementation/common.md](implementation/common.md)、対象のプラットフォームの実装文書 1 つ、[glossary.md](implementation/glossary.md)、対象のソフトの用語集（ソフトのリポジトリの `docs/glossary.md`）、[tokens.md](design-system/tokens.md)、[components.md](design-system/components.md)。キーカラーが青以外のソフトは [key-colors.md](design-system/key-colors.md) も読む |
| レビュー | [implementation/review-checklist.md](implementation/review-checklist.md)。満たさない項目の基準を [rules.md](rules.md) で確かめる |
| アプリアイコンの作成 | [app-icons/README.md](design-system/app-icons/README.md)、対象のプラットフォームの実装文書の「アプリアイコン」 |
| トークンの値の調整 | [design-system/README.md](design-system/README.md)、[studio/README.md](design-system/studio/README.md) |

次のものは、上表に挙げた場面を除き、読まない。

| 読まないもの | 理由 |
|---|---|
| 対象でないプラットフォームの実装文書、対象でないソフトの用語集 | 作業に関わらない |
| [tokens-appendix.md](design-system/tokens-appendix.md) | ツールの変数との対応表とコントラストの測定値で、値を調整するときにだけ使う |
| [studio/](design-system/studio/README.md)（default.md を含む） | ツールのソースと tokens.md の雛形で、書き出し前の値を含む |
| design-studio.html、web/design-system.css、web/key-colors/ | 生成物で、値は tokens.md と key-colors.md にある。ソフトには写しを置いて読み込むだけとする |
| LICENSE の各ファイル | 素材を同梱するときにだけ、[design-system/README.md](design-system/README.md)「出典とライセンス」に従って写す |

## 規則の強さ

[rules.md](rules.md) の各規則には、文頭に強さを付ける。

| 表記 | 意味 |
|---|---|
| 必須 | 必ず従う。 |
| 推奨 | 従うことが望ましい。従わない場合は理由を説明できるようにする。 |
| 任意 | 必要に応じて従う。 |

ソフトの区分（編集アプリ・閲覧アプリ・文書サイト）によって強さを変える規則は、[rules.md](rules.md)「適用範囲」に定める。

してはならないことは、「【必須】〜しない。」と書く。「禁止」と否定の文言が重なる二重否定を避けるため。

## 用語

本書では、次の語を使い分ける。

| 語 | 意味 |
|---|---|
| ソフト | 本書の対象とする制作物の総称。Web サイトを含む。区分の名前（編集アプリ、閲覧アプリ）と部品の名前（上部アプリ通知、下部アプリ通知）を除き、「アプリ」とは書かない |
| ダイアログ | 画面の上に重ねて出す小さな窓 |
| 確認ダイアログ | ユーザに確認を取るためのダイアログ。モーダルとする |
| モーダル | 回答を得るまで、他の画面の操作を受け付けない状態 |
