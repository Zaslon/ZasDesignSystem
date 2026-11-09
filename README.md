---
title: "UIガイドライン"
date: 2026-11-09
---

## 位置づけ

本書は、Web サイト、Android、iOS、PC 等のデバイスを問わず優れたアクセシビリティを提供することを目的とする。そのために、作成するソフトの UX に統一感を持たせるための指針を示す。どこまで統一するかは [rules.md「デバイス」](rules.md#デバイス) に従う。

## 構成

抽象度の異なる 5 層に分けて記す。上位の層ほど変更が少なく、下位の層は上位の層に従う。

| 文書 | 内容 | 読む場面 |
|---|---|---|
| [principles.md](principles.md) | 原則（なぜそうするか） | 設計方針の判断、規則の例外判断 |
| [rules.md](rules.md) | 規則（UI がどう振る舞うか。プラットフォーム非依存） | 画面設計、レビュー観点の基準 |
| [implementation/common.md](implementation/common.md) | 共通実装（プラットフォーム共通の実装方針） | 実装方針の定義 |
| [implementation/web.md](implementation/web.md) / [implementation/android.md](implementation/android.md) / [implementation/wpf.md](implementation/wpf.md) | プラットフォーム別実装 | 実装、差分の明確化 |
| [local-design-system/](local-design-system/README.md) | デザイントークン（色、文字、寸法の具体値。デジタル庁デザインシステムが基）と[部品](local-design-system/components.md)（使う部品と独自の部品の定め） | 見た目の設計、値と部品の参照 |

レビュー観点は、これらの層を横断するチェックリストとして [implementation/review-checklist.md](implementation/review-checklist.md) にまとめる。

原則と規則は独自の指針であり、特定のデザインシステムに依存しない。

規則同士が衝突した場合や、規則に当てはまらない場面では、原則に立ち返って判断する。原則同士が衝突した場合は、上位の原則を優先する。

## 使い方

- 企画・設計の開始時: [principles.md](principles.md) と [rules.md](rules.md) を読む
- 画面構成の決定: [rules.md](rules.md) と [implementation/common.md](implementation/common.md) を参照する
- 実装中: [implementation/web.md](implementation/web.md) / [implementation/android.md](implementation/android.md) 等を参照する
- 実装レビュー: [implementation/review-checklist.md](implementation/review-checklist.md) を使う
- 見た目の値を確認したいとき: [local-design-system/](local-design-system/README.md) を参照する
- 部品を選ぶとき: [local-design-system/components.md](local-design-system/components.md) を参照する

## 優先順位と例外判断

判断に迷った場合の優先順位と、例外を設けるときの手続きは [principles.md「優先順位と例外判断」](principles.md#優先順位と例外判断) に従う。

## 品質の確認方法

本ガイドは、単なる記述ではなく、レビュー時に「どこを確認するか」を持つ設計書として使う。設計レビューや実装レビューでは、少なくとも [implementation/review-checklist.md](implementation/review-checklist.md) の項目を確認する。

## 規則の強さ

[rules.md](rules.md) の各規則には、文頭に強さを付ける。

| 表記 | 意味 |
|---|---|
| 必須 | 必ず従う。 |
| 推奨 | 従うことが望ましい。従わない場合は理由を説明できるようにする。 |
| 任意 | 必要に応じて従う。 |

ソフトの区分（編集アプリ・閲覧アプリ・文書サイト）によって強さを変える規則は、[rules.md「適用範囲」](rules.md#適用範囲) に定める。

してはならないことは、「【必須】〜しない。」と書く。「禁止」と否定の文言が重なる二重否定を避けるため。
