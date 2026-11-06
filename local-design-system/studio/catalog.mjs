// 何をどの順で見本にするかだけを定める。部品の中身はここに書かない。

export const VERSION = '5.0';

export const DADS_SOURCE = {
  repository: 'digital-go-jp/design-system-example-components-html',
  tag: 'v20261021',
  commit: 'caa50d731cf515cfa5eae0093121f11ac5299235',
  commitDate: '2026-10-21',
  storybookIndex: 'https://design.digital.go.jp/dads/html/index.json',
};

export const CATEGORIES = ['操作', '入力', '情報表示', 'ナビゲーション', '記事', '状態表示', 'Web 向け'];

// dir は src/components/ 配下、examples は拡張子なしのファイル名。
// カルーセルは画像が大きいため見本にしない。
export const DADS_CARDS = [
  { dir: 'button', title: 'ボタン', cat: '操作', spec: 'button', wide: true, examples: ['all-buttons-using-button', 'with-icon', 'disabled'] },
  { dir: 'modal-dialog', title: 'モーダルダイアログ', cat: '操作', spec: 'modal-dialog', examples: ['playground'], minHeight: 180 },
  { dir: 'progress-indicator', title: 'プログレスインジケーター', cat: '操作', spec: 'progress-indicator', examples: ['spinner-loop', 'linear-loop', 'linear-fill'], keywords: 'スピナー プログレスバー 処理待ち' },
  { dir: 'menu-list-box', title: 'メニューリストボックス', cat: '操作', spec: 'menu-list-box', examples: ['playground'], minHeight: 320 },

  { dir: 'input-text', title: 'インプットテキスト', cat: '入力', spec: 'input-text', examples: ['with-form-control-label', 'errored', 'disabled', 'readonly'] },
  { dir: 'textarea', title: 'テキストエリア', cat: '入力', spec: 'textarea', examples: ['with-form-control-label', 'with-counter', 'errored'] },
  { dir: 'select', title: 'セレクトボックス', cat: '入力', spec: 'select', examples: ['with-form-control-label', 'error', 'disabled'] },
  { dir: 'checkbox', title: 'チェックボックス', cat: '入力', spec: 'checkbox', examples: ['stacked', 'errored', 'indeterminate'] },
  { dir: 'radio', title: 'ラジオボタン', cat: '入力', spec: 'radio', examples: ['stacked', 'errored'] },
  { dir: 'switch', title: 'スイッチ', cat: '入力', spec: 'switch', examples: ['playground-on-off', 'with-form-control-label-on-off'],
    note: 'rules.md がスライドトグルを禁止しているため、このシステムでは選ばない。代わりにラジオグループを使う。比較のために表示する。' },
  { dir: 'date-picker', title: '日付ピッカー', cat: '入力', spec: 'date-picker', examples: ['with-form-control-label'] },
  { dir: 'calendar', title: 'カレンダー', cat: '入力', spec: 'date-picker', examples: ['playground'] },
  { dir: 'file-upload', title: 'ファイルアップロード／ドロップエリア', cat: '入力', spec: 'file-upload', examples: ['playground'], keywords: 'ドラッグ ドロップ' },
  { dir: 'search-box', title: '検索ボックス', cat: '入力', spec: 'search-box', examples: ['playground'] },
  { dir: 'form-control-label', title: 'フォームコントロールラベル', cat: '入力', examples: ['single', 'multiple'] },

  { dir: 'notification-banner', title: 'ノティフィケーションバナー', cat: '情報表示', spec: 'notification-banner', wide: true, examples: ['success', 'warning', 'error', 'info-1', 'info-2'], keywords: '通知' },
  { dir: 'chip-label', title: 'チップラベル', cat: '情報表示', spec: 'chip-label', examples: ['with-icon', 'without-icon', 'custom-color'] },
  { dir: 'card', title: 'カード', cat: '情報表示', spec: 'card', wide: true, examples: ['example-2', 'example-4', 'example-5', 'example-6'] },
  { dir: 'table', title: 'テーブル／データテーブル', cat: '情報表示', spec: 'table', wide: true, examples: ['with-caption', 'stripe-table', 'sortable-header', 'selectable-table'] },
  { dir: 'accordion', title: 'アコーディオン', cat: '情報表示', spec: 'accordion', examples: ['stacked'] },
  { dir: 'disclosure', title: 'ディスクロージャー', cat: '情報表示', spec: 'disclosure', examples: ['playground'] },
  { dir: 'resource-list', title: 'リソースリスト', cat: '情報表示', spec: 'resource-list', examples: ['selectable-with-inline-interaction', 'plain'] },
  { dir: 'divider', title: 'ディバイダー', cat: '情報表示', spec: 'divider', examples: ['all-dividers'] },

  { dir: 'tab', title: 'タブ', cat: 'ナビゲーション', spec: 'tab', examples: ['basic-aria', 'basic'] },
  { dir: 'breadcrumb', title: 'パンくずナビゲーション', cat: 'ナビゲーション', spec: 'breadcrumb', examples: ['plain'] },
  { dir: 'page-navigation', title: 'ページナビゲーション', cat: 'ナビゲーション', spec: 'page-navigation', examples: ['outlined-button', 'text-button'] },
  { dir: 'step-navigation', title: 'ステップナビゲーション', cat: 'ナビゲーション', spec: 'step-navigation', wide: true, examples: ['playground', 'number-only'] },
  { dir: 'menu-list', title: 'メニューリスト', cat: 'ナビゲーション', spec: 'menu-list', examples: ['playground', 'has-children'] },
  { dir: 'link', title: 'リンク', cat: 'ナビゲーション', foundation: 'link-text', examples: ['playground', 'new-tab'] },
  { dir: 'drawer', title: 'ドロワー', cat: 'ナビゲーション', spec: 'drawer', examples: ['left'], minHeight: 180 },

  { dir: 'heading', title: '見出し', cat: '記事', spec: 'heading', examples: ['playground', 'with-chip', 'with-rule', 'with-shoulder'] },
  { dir: 'toc', title: '目次', cat: '記事', spec: 'toc', examples: ['nested'] },
  { dir: 'blockquote', title: '引用ブロック', cat: '記事', spec: 'blockquote', examples: ['multiple-paragraphs', 'with-list'] },
  { dir: 'list', title: '箇条書きリスト', cat: '記事', spec: 'list', examples: ['bullet', 'numbered', 'nested'] },
  { dir: 'description-list', title: '説明リスト', cat: '記事', spec: 'description-list', examples: ['without-marker', 'bullet'] },
  { dir: 'image', title: '画像', cat: '記事', spec: 'image', examples: ['playground'] },

  { dir: 'horizontal-menu', title: '水平メニュー', cat: 'Web 向け', spec: 'horizontal-menu', examples: ['playground'], minHeight: 200 },
  { dir: 'utility-link', title: 'ユーティリティーリンク', cat: 'Web 向け', spec: 'utility-link', examples: ['multiple'] },
  { dir: 'hamburger-menu-button', title: 'ハンバーガーメニューボタン', cat: 'Web 向け', spec: 'hamburger-menu-button', examples: ['text-button', 'icon-button'] },
  { dir: 'language-selector', title: 'ランゲージセレクター', cat: 'Web 向け', spec: 'language-selector', examples: ['playground'], minHeight: 320 },
  { dir: 'emergency-banner', title: '緊急時バナー', cat: 'Web 向け', spec: 'emergency-banner', examples: ['playground'] },
];

// DADS の部品だけで組み、独自の CSS を増やさない見本。extension/patterns/ 配下。
export const PATTERN_CARDS = [
  { file: 'button-states', title: 'ボタンの状態比較', cat: '操作', wide: true, forceStates: true, refs: ['button'], keywords: 'ホバー 押下 フォーカス' },
  { file: 'link-states', title: 'リンクの状態比較', cat: 'ナビゲーション', forceStates: true, refs: ['link'], keywords: 'ホバー 押下 訪問済み フォーカス' },
  { file: 'confirm-dialogs', title: '確認・エラーのダイアログ', cat: '操作', wide: true, minHeight: 200, refs: ['modal-dialog', 'button'], keywords: '削除 保存 ポップアップ' },
  { file: 'busy-dialog', title: '操作を止める処理待ち', cat: '操作', minHeight: 200, refs: ['modal-dialog', 'progress-indicator'], keywords: 'スピナー プログレスバー キャンセル' },
];

// DADS に該当が無いソフトウェア向けの部品。extension/components/<dir>/<file>.html。
export const EXTENSION_CARDS = [
  { dir: 'radio-group', file: 'radio-group', title: 'ラジオグループ', cat: '入力', wide: true, keywords: 'スイッチ トグル セグメント 切り替え 二択',
    note: 'スイッチの代わりに使う。どちらの状態かを、つまみの位置ではなく選択肢の言葉で示す。' },
  { dir: 'search-box', file: 'search-box', title: '検索ボックス（独自）', cat: '入力', wide: true, keywords: '検索 絞り込み フィルタ',
    note: 'DADS の検索ボックスの代わりに使う。狭い幅では選択欄と入力欄を縦に積み、はみ出さない。' },
  { dir: 'statusbar', file: 'statusbar', title: 'ステータスバー', cat: '状態表示', wide: true, keywords: '保存状態 処理中 通知' },
  { dir: 'transient', file: 'snackbar', title: '下部アプリ通知', cat: '状態表示', minHeight: 360, keywords: 'スナックバー 元に戻す 取り消し 通知',
    note: 'ステータスバーの代わりに、縦に狭い画面で使う。上部アプリ通知とは併用しない。' },
  { dir: 'transient', file: 'toast', title: '上部アプリ通知', cat: '状態表示', minHeight: 360, keywords: 'トースト 通知 閉じる 元に戻す',
    note: 'ステータスバーと組み合わせて使う。下部アプリ通知とは併用しない。最大 3 件で、超えたら古いものから消える。' },
  { dir: 'status-indicator', file: 'status-indicator', title: '状態インジケーター', cat: '状態表示', keywords: '稼働中 同期中 停止' },
  { dir: 'badge', file: 'badge', title: 'バッジ', cat: '状態表示', keywords: '件数 未読' },
  { dir: 'skeleton', file: 'skeleton', title: 'スケルトン', cat: '状態表示', keywords: '読み込み' },
  { dir: 'empty-state', file: 'empty-state', title: '空の状態', cat: '状態表示', keywords: 'データなし 次にすること' },
  { dir: 'actions', file: 'actions', title: 'ボタンの配置', cat: '操作', wide: true, keywords: '主操作 キャンセル 縦積み 並び順' },
  { dir: 'destructive-button', file: 'destructive-button', title: '警告ボタン', cat: '操作', keywords: '削除 破壊的' },
  { dir: 'tag', file: 'tag', title: 'タグ', cat: '記事' },
  { dir: 'inline-text', file: 'inline-text', title: '本文のインライン要素', cat: '記事', keywords: 'mark code kbd 注釈 略語' },
  { dir: 'article-meta', file: 'article-meta', title: '記事のメタ情報', cat: '記事', keywords: '公開日 著者' },
  { dir: 'code-block', file: 'code-block', title: 'コードブロック', cat: '記事', keywords: 'pre コピー' },
  { dir: 'callout', file: 'callout', title: 'コラム', cat: '記事', keywords: 'メモ ヒント 注意' },
  { dir: 'article-nav', file: 'article-nav', title: '前後の記事', cat: '記事', keywords: '前の記事 次の記事' },
];
