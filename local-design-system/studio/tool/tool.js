(() => {
'use strict';

const B = JSON.parse(document.getElementById('bundle').textContent);
const VERSION = B.version;
const FORMAT = 'local-design-studio';
const STORAGE_KEY = `local-design-studio:v${VERSION}`;
const HEX_RE = /^#[0-9A-Fa-f]{6}$/;
const DADS = B.dadsResolved;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const round = (v, step) => { const d = (String(step).split('.')[1] || '').length; return Number(Number(v).toFixed(d)); };
const upper = v => String(v).toUpperCase();
const dadsHex = name => upper(DADS[name]);

/* ---- スキーマ：編集 UI・検証・差分の唯一の定義元 ---- */
const KEY_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200];
const DADS_COLOR_GROUPS = [
  ['キーカラー', '', KEY_STEPS.map(n => [`--color-key-${n}`, `key-${n}`])],
  ['意味色', '', [
    ['--color-semantic-success-1', '成功 1'], ['--color-semantic-success-2', '成功 2'],
    ['--color-semantic-error-1', 'エラー 1'], ['--color-semantic-error-2', 'エラー 2'],
    ['--color-semantic-warning-yellow-1', '警告（黄）1'], ['--color-semantic-warning-yellow-2', '警告（黄）2'],
    ['--color-semantic-warning-orange-1', '警告（橙）1'], ['--color-semantic-warning-orange-2', '警告（橙）2']
  ]]
];
const EXT_COLOR_GROUPS = [
  ['リンク', '調整層で DADS のリンクにも適用します。', [
    ['--sw-color-link', '通常'], ['--sw-color-link-visited', '訪問済み'], ['--sw-color-link-hover', 'ホバー'], ['--sw-color-link-active', '押下']
  ]],
  ['警告ボタン', '', [
    ['--sw-color-destructive', '通常'], ['--sw-color-destructive-hover', 'ホバー'], ['--sw-color-destructive-active', '押下']
  ]],
  ['ステータスバー', '', [
    ['--sw-color-statusbar-background', '背景'], ['--sw-color-statusbar-text', '文字'],
    ['--sw-color-statusbar-highlight', '情報の強調'], ['--sw-color-statusbar-success', '成功の強調'],
    ['--sw-color-statusbar-warning', '警告の強調'], ['--sw-color-statusbar-error', '失敗の強調']
  ]],
  ['ノティフィケーションアイコン', '', [
    ['--sw-color-notification-info', '情報'], ['--sw-color-notification-success', '成功'],
    ['--sw-color-notification-warning', '警告'], ['--sw-color-notification-error', 'エラー']
  ]],
  ['下部アプリ通知（反転面）', '', [
    ['--sw-color-inverse-background', '面'], ['--sw-color-inverse-text', '文字'], ['--sw-color-inverse-action', '操作']
  ]],
  ['本文・読み込み', '', [
    ['--sw-color-search-highlight', '検索で一致した文字'], ['--sw-color-code-background', 'コードの背景'],
    ['--sw-color-skeleton-base', 'スケルトンの地'], ['--sw-color-skeleton-shine', 'スケルトンの光']
  ]]
];
const NUM_GROUPS = [
  ['UI 倍率', '調整層で DADS の部品にも適用します。rem で作られた文字、余白、寸法がそろって比例します。', [
    ['--sw-ui-scale', 'ui-scale', 1, 2, 0.05, '倍']
  ]],
  ['ダークの背景の階調', '段階 0（#181818）と段階 3（gray-800）は固定し、段階 1・2 の明るさ（L*）を 段階 0 の L* +（段階 3 と段階 0 の L* の差）×（段階 ÷ 3）^γ で決めます。', [
    ['--sw-bg-dark-gamma', 'γ', 0.5, 1.5, 0.05, '']
  ]],
  ['角丸', '調整層で DADS の部品にも適用します。', [
    ['--sw-radius-control', 'ボタン・入力欄', 0, 32, 1, 'px'],
    ['--sw-radius-chip', 'チップ', 0, 32, 1, 'px'],
    ['--sw-radius-card', 'カード・ダイアログ', 0, 32, 1, 'px']
  ]]
];
const COLOR_GROUPS = [...DADS_COLOR_GROUPS, ...EXT_COLOR_GROUPS];
const COLOR_NAMES = COLOR_GROUPS.flatMap(g => g[2].map(f => f[0]));
const NUM_SPECS = NUM_GROUPS.flatMap(g => g[2]);
const LABELS = Object.fromEntries([
  ...COLOR_GROUPS.flatMap(g => g[2].map(f => [f[0], `${g[0]}／${f[1]}`])),
  ...NUM_SPECS.map(s => [s[0], s[1]]),
  ['font', '書体'], ['elevation', '影'], ['adjust', '調整層']
]);

/* tokens.md の同名トークンとの対応。Markdown 書き出しで、雛形の表の行を探すために使う。 */
const TOKENS_MD = {
  ...Object.fromEntries([...EXT_COLOR_GROUPS.flatMap(g => g[2]).map(f => f[0]), ...NUM_SPECS.map(s => s[0])].map(name => [name, name.replace('--sw-', '')])),
  '--color-semantic-error-1': 'color-error-text',
  ...Object.fromEntries(KEY_STEPS.map(n => [`--color-key-${n}`, `key-${n}`]))
};

const FONTS = {
  sans: 'system-ui, -apple-system, "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Yu Gothic", Meiryo, sans-serif',
  serif: '"Hiragino Mincho ProN", "Yu Mincho", YuMincho, "BIZ UDMincho", serif'
};

/* ---- 色計算（WCAG 2.x 相対輝度） ---- */
const hexToRgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgbToHex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
const lum = h => hexToRgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
  .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const lstar = y => y > 216 / 24389 ? 116 * Math.cbrt(y) - 16 : y * 24389 / 27;
function grayFromLstar(l) {
  const y = l > 8 ? ((l + 16) / 116) ** 3 : l * 27 / 24389;
  const c = y <= 0.0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - 0.055;
  return rgbToHex([c * 255, c * 255, c * 255]);
}

function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hslToHex(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return rgbToHex([r, g, b].map(v => (v + m) * 255));
}

/* 各段階の明るさを DADS の青に揃える。部品が前提にしている文字との比（白文字×key-900 等）が崩れないようにするため。 */
function generateKeyScale(base) {
  const [h, s] = rgbToHsl(hexToRgb(base));
  const scale = {};
  for (const n of KEY_STEPS) {
    const target = lum(dadsHex(`--color-key-${n}`));
    let lo = 0, hi = 1;
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (lum(hslToHex(h, s, mid)) < target) lo = mid; else hi = mid; }
    scale[`--color-key-${n}`] = hslToHex(h, s, (lo + hi) / 2);
  }
  const nearest = KEY_STEPS.reduce((best, n) => {
    const diff = Math.abs(lum(scale[`--color-key-${n}`]) - lum(base));
    return diff < best[1] ? [n, diff] : best;
  }, [0, Infinity])[0];
  scale[`--color-key-${nearest}`] = upper(base);
  return scale;
}

/* ---- 初期値とプリセット ---- */
const dadsTokenDefaults = () => Object.fromEntries(DADS_COLOR_GROUPS.flatMap(g => g[2]).map(([name]) => [name, dadsHex(name)]));

const makeDads = () => ({
  name: 'DADS 既定', font: 'dads', elevation: 'dads', adjust: false,
  tokens: {
    ...dadsTokenDefaults(),
    '--sw-color-link': dadsHex('--color-primitive-blue-1000'),
    '--sw-color-link-visited': dadsHex('--color-primitive-magenta-900'),
    '--sw-color-link-hover': dadsHex('--color-primitive-blue-900'),
    '--sw-color-link-active': dadsHex('--color-primitive-orange-800'),
    '--sw-color-destructive': dadsHex('--color-primitive-red-900'),
    '--sw-color-destructive-hover': dadsHex('--color-primitive-red-1000'),
    '--sw-color-destructive-active': dadsHex('--color-primitive-red-1200'),
    '--sw-color-statusbar-background': dadsHex('--color-neutral-solid-gray-50'),
    '--sw-color-statusbar-text': dadsHex('--color-neutral-black'),
    '--sw-color-statusbar-highlight': dadsHex('--color-key-100'),
    '--sw-color-statusbar-success': dadsHex('--color-primitive-green-100'),
    '--sw-color-statusbar-warning': dadsHex('--color-primitive-yellow-100'),
    '--sw-color-statusbar-error': dadsHex('--color-primitive-red-100'),
    '--sw-color-notification-info': dadsHex('--color-neutral-solid-gray-600'),
    '--sw-color-notification-success': dadsHex('--color-primitive-green-900'),
    '--sw-color-notification-warning': dadsHex('--color-primitive-yellow-1000'),
    '--sw-color-notification-error': dadsHex('--color-primitive-red-900'),
    '--sw-color-inverse-background': dadsHex('--color-neutral-solid-gray-900'),
    '--sw-color-inverse-text': dadsHex('--color-neutral-white'),
    '--sw-color-inverse-action': dadsHex('--color-key-300'),
    '--sw-color-search-highlight': dadsHex('--color-primitive-cyan-200'),
    '--sw-color-code-background': dadsHex('--color-neutral-solid-gray-50'),
    '--sw-color-skeleton-base': dadsHex('--color-neutral-solid-gray-100'),
    '--sw-color-skeleton-shine': dadsHex('--color-neutral-solid-gray-50'),
    '--sw-ui-scale': 1, '--sw-bg-dark-gamma': 1, '--sw-radius-control': 8, '--sw-radius-chip': 8, '--sw-radius-card': 12
  }
});

/* 初期値のキーカラーは default.md の表から読む。手で写すと、雛形と初期値がずれるため。 */
const templateKey = () => {
  const out = {};
  for (const m of B.tokensTemplate.matchAll(/`key-(\d+)` \| `(#[0-9a-fA-F]{6})`/g)) out[m[1]] = upper(m[2]);
  return out;
};
const LOCAL_KEY = templateKey();
/* アイコンの紫 #561549 を key-1000 に置き、同じ色相で作った段階。key-1000 以外の明るさは DADS の purple に揃え、明るい段階は派手なピンクに寄らないよう彩度を落としてある。 */
const LOCAL_KEY_RED_PURPLE = {
  50: '#FFE6F7', 100: '#FBDAF1', 200: '#EAC2DE', 300: '#D8AACB', 400: '#C590B6', 500: '#B074A0', 600: '#985387',
  700: '#823B72', 800: '#722D63', 900: '#69235A', 1000: '#561549', 1100: '#49013C', 1200: '#320029'
};
const makeLocal = (key = LOCAL_KEY) => {
  const t = makeDads();
  t.name = 'ローカルデザインシステム'; t.adjust = true; t.elevation = 'none';
  for (const n of KEY_STEPS) t.tokens[`--color-key-${n}`] = key[n];
  Object.assign(t.tokens, {
    /* DADS の error-2 は error-1 より暗い赤として、ホバーの背景やドロップエリア内の文字に使われる。error-1 を暗くしたら同じだけずらして明暗の関係を保つ。 */
    '--color-semantic-error-1': dadsHex('--color-primitive-red-900'), '--color-semantic-error-2': dadsHex('--color-primitive-red-1000'),
    '--sw-color-link': key[700], '--sw-color-link-hover': key[600], '--sw-color-link-active': dadsHex('--color-primitive-orange-900'),
    '--sw-color-statusbar-highlight': dadsHex('--color-primitive-cyan-100'), '--sw-color-inverse-action': key[300],
    '--sw-color-notification-info': dadsHex('--color-primitive-cyan-900'),
    '--sw-radius-control': 8, '--sw-radius-chip': 6, '--sw-radius-card': 12
  });
  return t;
};
const fromKeyBase = (base, radius) => {
  const t = makeDads();
  const scale = generateKeyScale(base);
  t.adjust = true;
  Object.assign(t.tokens, scale, {
    '--sw-color-link': scale['--color-key-1000'], '--sw-color-link-hover': scale['--color-key-900'],
    '--sw-color-statusbar-highlight': scale['--color-key-100'], '--sw-color-inverse-action': scale['--color-key-300'],
    '--sw-radius-control': radius[0], '--sw-radius-chip': radius[1], '--sw-radius-card': radius[2]
  });
  return t;
};
const PRESETS = {
  local: () => makeLocal(),
  localRedPurple: () => makeLocal(LOCAL_KEY_RED_PURPLE),
  dads: makeDads,
  navy: () => fromKeyBase('#1B2F5E', [0, 0, 0]),
  green: () => fromKeyBase('#1A6B3C', [24, 16, 24])
};
const BASELINE = makeDads();
const INITIAL = makeLocal();

/* ---- ダーク：tokens.md の「ダーク」の列を、DADS の部品へ当てはめる ----
 * DADS にダークは無く、部品は原色（white、gray-*、key-* 等）を直接参照する。そのため原色の側を入れ替える。
 * 値は編集できず、キーカラーの段階（編集できる）と DADS の原色から決まる。 */
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200];
/* 段階ごとの写し先。tokens.md の枠のボタン（900→300、1000→200、1200→100）、ホバー背景（200→900）、押下背景（300→800）、選択背景（100→1000）に合わせた。塗りは darkFillCss。 */
const DARK_KEY = { 50: 1100, 100: 1000, 200: 900, 300: 800, 400: 700, 500: 600, 600: 500, 700: 400, 800: 400, 900: 300, 1000: 200, 1100: 100, 1200: 100 };
/* 枠と文字は tokens.md（枠 500→536、入力枠 536→500、補足文字 600→300、無効背景 300→700）に合わせた。本文は white。
 * 50 はホバー等の淡い面に使われ、gray-900 では背景の bg-dark-0 と見分けられないため、darkCss で bg-dark-2 に向ける。 */
const DARK_GRAY = { 50: 900, 100: 800, 200: 700, 300: 700, 400: 500, 420: 600, 500: 536, 536: 500, 600: 300, 700: 200, 800: 'white', 900: 'white' };
const mirrorStep = s => STEPS[STEPS.length - 1 - STEPS.indexOf(s)];
/* 黄はフォーカス表示（yellow-300）が全部品で使うため入れ替えない。青はキーカラーに連動する。 */
const DARK_FAMILIES = ['green', 'red', 'orange', 'cyan', 'magenta', 'purple', 'lime', 'light-blue'];

/* tokens.md「背景の階調」。段階 0 と 3 は固定し、間を L* のべき乗で埋める。段階 4 は同じ式を延ばした値で、面には使わず段階 3 の上のホバーにだけ使う。
 * 段階 0 は黒にしない。黒は目が疲れるため。これより明るくすると、key-600 等の塗りと color-surface の比が 3 を下回る。 */
const BG_DARK_0 = '#181818';
function bgDarkScale(t) {
  const top = dadsHex('--color-neutral-solid-gray-800'), g = t.tokens['--sw-bg-dark-gamma'];
  const l0 = lstar(lum(BG_DARK_0)), l3 = lstar(lum(top));
  const at = n => grayFromLstar(l0 + (l3 - l0) * (n / 3) ** g);
  return [BG_DARK_0, at(1), at(2), top, at(4)];
}

/* 情報のアイコンと強調は、ローカル（cyan）と DADS 既定（gray、key）でダークの写し先が違う。それ以外の値はダークの写し先を定めていないため、DADS 既定に倒す。 */
function darkValues(t) {
  const K = n => t.tokens[`--color-key-${n}`];
  const G = s => dadsHex(`--color-neutral-solid-gray-${s}`);
  const P = (family, s) => dadsHex(`--color-primitive-${family}-${s}`);
  const bg = bgDarkScale(t);
  return {
    background: bg[0], text: '#FFFFFF',
    textSecondary: G(300), border: G(536), divider: G(700), selectedBackground: K(1000), inputBorder: G(500), disabledText: G(600),
    scrollbarTrack: G(800), scrollbarThumb: G(400),
    surface: bg[1], surface2: bg[2], surface3: bg[3], hoverBackgrounds: [bg[1], bg[2], bg[3], bg[4]], overlay: DADS['--color-neutral-opacity-gray-700'],
    link: K(300), linkHover: K(200), linkActive: P('orange', 300), linkVisited: P('magenta', 300),
    accentFill: K(600), accentFillHover: K(700), accentFillActive: K(800), onFill: '#FFFFFF', onDisabled: G(300),
    successFill: P('green', 800), warningFill: P('yellow', 900), neutralFill: G(536),
    destructive: P('red', 800), destructiveHover: P('red', 1000), destructiveActive: P('red', 1100),
    destructiveOutline: P('red', 300), destructiveOutlineHover: P('red', 200), destructiveOutlineActive: P('red', 100),
    destructiveOutlineHoverBackground: P('red', 1100), destructiveOutlineActiveBackground: P('red', 1000),
    statusbarBackground: bg[1], statusbarText: '#FFFFFF',
    statusbarHighlight: t.tokens['--sw-color-statusbar-highlight'] === P('cyan', 100) ? P('cyan', 1100) : K(1000), statusbarSuccess: P('green', 1100), statusbarWarning: P('yellow', 1200), statusbarError: P('red', 1100),
    notificationInfo: t.tokens['--sw-color-notification-info'] === P('cyan', 900) ? P('cyan', 300) : G(300), notificationSuccess: P('green', 300), notificationWarning: P('yellow', 300), notificationError: P('red', 300),
    inverseBackground: G(50), inverseText: '#000000', inverseAction: K(700),
    searchHighlight: P('cyan', 1100), codeBackground: bg[1], skeletonBase: G(800), skeletonShine: G(700),
    errorText: P('red', 300), errorHover: P('red', 200), successText: P('green', 300),
    warningYellow: P('yellow', 300), warningOrange: P('orange', 300)
  };
}

function darkCss(t) {
  const d = darkValues(t), lines = ['  color-scheme: dark;', `  --color-neutral-white: ${d.background};`, '  --color-neutral-black: #FFFFFF;'];
  for (const [step, to] of Object.entries(DARK_GRAY)) {
    const value = step === '50' ? d.surface2 : to === 'white' ? '#FFFFFF' : dadsHex(`--color-neutral-solid-gray-${to}`);
    lines.push(`  --color-neutral-solid-gray-${step}: ${value};`);
  }
  for (const step of STEPS) lines.push(`  --color-key-${step}: ${t.tokens[`--color-key-${DARK_KEY[step]}`]};`);
  for (const family of DARK_FAMILIES) {
    for (const step of STEPS) {
      const value = DADS[`--color-primitive-${family}-${mirrorStep(step)}`];
      if (value && DADS[`--color-primitive-${family}-${step}`]) lines.push(`  --color-primitive-${family}-${step}: ${upper(value)};`);
    }
  }
  lines.push(
    `  --color-semantic-error-1: ${d.errorText};`, `  --color-semantic-error-2: ${d.errorHover};`,
    `  --color-semantic-success-2: ${d.successText};`,
    `  --color-semantic-warning-yellow-2: ${d.warningYellow};`, `  --color-semantic-warning-orange-2: ${d.warningOrange};`,
    `  --sw-color-link: ${d.link};`, `  --sw-color-link-hover: ${d.linkHover};`, `  --sw-color-link-active: ${d.linkActive};`, `  --sw-color-link-visited: ${d.linkVisited};`,
    `  --sw-color-destructive: ${d.destructive};`, `  --sw-color-destructive-hover: ${d.destructiveHover};`, `  --sw-color-destructive-active: ${d.destructiveActive};`,
    '  --sw-color-statusbar-background: var(--sw-bg-dark-1);', `  --sw-color-statusbar-text: ${d.statusbarText};`,
    `  --sw-color-statusbar-highlight: ${d.statusbarHighlight};`, `  --sw-color-statusbar-success: ${d.statusbarSuccess};`,
    `  --sw-color-statusbar-warning: ${d.statusbarWarning};`, `  --sw-color-statusbar-error: ${d.statusbarError};`,
    `  --sw-color-notification-info: ${d.notificationInfo};`, `  --sw-color-notification-success: ${d.notificationSuccess};`,
    `  --sw-color-notification-warning: ${d.notificationWarning};`, `  --sw-color-notification-error: ${d.notificationError};`,
    `  --sw-color-inverse-background: ${d.inverseBackground};`, `  --sw-color-inverse-text: ${d.inverseText};`, `  --sw-color-inverse-action: ${d.inverseAction};`,
    '  --sw-color-surface: var(--sw-bg-dark-1);', '  --sw-color-surface-2: var(--sw-bg-dark-2);', '  --sw-color-surface-3: var(--sw-bg-dark-3);',
    `  --sw-color-overlay: ${d.overlay};`,
    `  --sw-color-background: ${d.background};`, `  --sw-color-text: ${d.text};`,
    `  --sw-color-text-secondary: ${d.textSecondary};`, `  --sw-color-border: ${d.border};`, `  --sw-color-divider: ${d.divider};`,
    `  --sw-color-accent: ${d.link};`, `  --sw-color-accent-fill: ${d.accentFill};`, `  --sw-color-on-accent-fill: ${d.onFill};`,
    `  --sw-color-selected-background: ${d.selectedBackground};`, '  --sw-color-hover-background-0: var(--sw-bg-dark-1);', '  --sw-color-hover-background-1: var(--sw-bg-dark-2);',
    '  --sw-color-hover-background-2: var(--sw-bg-dark-3);', '  --sw-color-hover-background-3: var(--sw-bg-dark-4);',
`  --sw-color-input-border: ${d.inputBorder};`,
    `  --sw-color-disabled-text: ${d.disabledText};`, `  --sw-color-error-text: ${d.errorText};`,
    `  --sw-color-scrollbar-track: ${d.scrollbarTrack};`, `  --sw-color-scrollbar-thumb: ${d.scrollbarThumb};`,
    `  --sw-color-search-highlight: ${d.searchHighlight};`, '  --sw-color-code-background: var(--sw-bg-dark-1);',
    `  --sw-color-skeleton-base: ${d.skeletonBase};`, `  --sw-color-skeleton-shine: ${d.skeletonShine};`
  );
  const swappedNames = lines.map(line => line.match(/--[a-z0-9-]+/)?.[0]).filter(Boolean);
  /* DADS は強制カラーで --_* やシステムの色を指定している。後ろのレイヤーで打ち消さないよう、通常の表示に限る。 */
  return `:root {\n${lines.join('\n')}\n}\n@media not (forced-colors: active) {\n${darkFillCss(t, d)}\n${darkFocusCss(t, swappedNames)}\n}`;
}

const declarations = entries => entries.map(([name, value]) => `  ${name}: ${value};`).join('\n');

/* 塗りの上の文字と印は、ライトと同じ白とする。原色の入れ替えが効いたままだと黒になるため、塗りの範囲でだけ原色を定義し直す。
 * color を直接指定しないのは、無効時の DADS の指定を生かすため。
 * DADS の --button-* や --_* は同じ要素で var() を解決するので、部品が差し替えた色相もここの値で解決される。
 * --color-neutral-black は定義し直さない。フォーカスの外枠が参照しており、ダークでは白のままにする。 */
function darkFillCss(t, d) {
  const G = s => dadsHex(`--color-neutral-solid-gray-${s}`);
  const P = (family, s) => dadsHex(`--color-primitive-${family}-${s}`);
  const fills = {
    '--color-neutral-white': d.onFill,
    '--color-neutral-solid-gray-50': d.onDisabled,
    '--color-key-900': d.accentFill, '--color-key-1000': d.accentFillHover, '--color-key-1200': d.accentFillActive,
    '--color-primitive-blue-900': d.accentFill, '--color-primitive-blue-1000': d.accentFillHover, '--color-primitive-blue-1200': d.accentFillActive,
    '--color-semantic-success-2': d.successFill, '--color-primitive-green-1000': P('green', 900), '--color-primitive-green-1200': P('green', 1000),
    '--color-semantic-error-1': d.destructive, '--color-semantic-error-2': d.destructiveHover, '--color-primitive-red-1000': d.destructiveHover, '--color-primitive-red-1200': d.destructiveActive,
    '--color-semantic-warning-yellow-2': d.warningFill,
    '--color-primitive-cyan-900': P('cyan', 900), '--color-primitive-cyan-1000': P('cyan', 1000), '--color-primitive-cyan-1200': P('cyan', 1100),
    '--color-primitive-light-blue-900': P('light-blue', 900), '--color-primitive-light-blue-1000': P('light-blue', 1000),
    '--color-neutral-solid-gray-536': d.neutralFill, '--color-neutral-solid-gray-800': d.neutralFill, '--color-neutral-solid-gray-900': G(600)
  };
  const chipFills = {
    '--color-neutral-white': d.onFill, '--color-neutral-solid-gray-700': d.neutralFill, '--color-primitive-blue-700': d.accentFill,
    '--color-primitive-light-blue-800': P('light-blue', 800), '--color-primitive-cyan-900': P('cyan', 900), '--color-primitive-green-800': d.successFill,
    '--color-primitive-lime-900': P('lime', 900), '--color-primitive-orange-900': P('orange', 900), '--color-primitive-red-900': d.destructive,
    '--color-primitive-magenta-800': P('magenta', 800), '--color-primitive-purple-800': P('purple', 800)
  };
  const controlFills = {
    '--color-key-900': d.accentFill, '--color-key-1100': d.accentFillHover,
    '--color-semantic-error-1': d.destructive, '--color-primitive-red-1000': d.destructiveHover
  };
  /* バナーとコラムは面の色と同じ変数で枠とアイコンを塗るため、アイコンだけでなく部品の単位で値を変える。 */
  const accents = (selector, name, values) => Object.entries(values).map(([kind, value]) => `${selector.replace('%', kind)} {\n  ${name}: ${value};\n}`).join('\n');
  return `.dads-button[data-type="solid-fill"],
.dads-card-example-2__learn-more,
.dads-emergency-banner__button,
.dads-calendar__date[data-selected],
.dads-form-control-label__status,
.sw-badge,
.sw-radio-group__input:checked + .sw-radio-group__label {
${declarations(Object.entries(fills))}
}
.dads-notification-banner[data-type="info-2"] .dads-button[data-type="solid-fill"] {
  --button-active-color: ${G(700)};
}
.dads-chip-label[data-style="filled-2"] {
${declarations(Object.entries(chipFills))}
}
/* 現在のステップの白い輪も --color-neutral-white を参照するため、ここでは定義し直さず文字色を指定する。 */
.dads-step-navigation__step[data-state="reached"] .dads-step-navigation__number {
  --color-neutral-solid-gray-800: ${d.neutralFill};
  color: ${d.onFill};
}
.dads-checkbox__input,
.dads-radio__input,
.dads-switch-on-off__button {
${declarations(Object.entries(controlFills))}
}
/* 未選択の下地も --color-neutral-white を参照するため、印の色だけを指定する。 */
.dads-checkbox__input {
  --_check-color: ${d.onFill};
}
/* key-50 の写し先は暗い紫で、つまみの key-600 との比が 3:1 に届かない。 */
.dads-switch-on-off__button {
  --color-key-50: ${d.background};
}
.dads-switch-on-off__icon {
  --color-neutral-white: ${d.onFill};
}
/* DADS と独自の部品は白抜きを fill="Canvas" で描く。Canvas は color-scheme で解決されるので、SVG をライトにすれば白になる。 */
svg:has([fill="Canvas"]) {
  color-scheme: light;
}
.dads-disclosure__icon {
  --color-key-1000: ${d.accentFill};
}
${accents('.dads-notification-banner[data-type="%"]', '--_base-color', { success: d.successFill, error: d.destructive, warning: d.warningFill, 'info-1': d.accentFill, 'info-2': d.neutralFill })}
${accents('.dads-notification-banner[data-type="%"]', '--_color-chip-color', { success: d.successFill, error: d.destructive, 'info-1': d.accentFill, 'info-2': d.neutralFill })}
.sw-callout {
  --_accent: ${d.accentFill};
}
${accents('.sw-callout[data-kind="%"]', '--_accent', { tip: d.successFill, caution: d.warningFill })}
.sw-status-indicator {
  --_color: ${d.neutralFill};
}
${accents('.sw-status-indicator[data-status="%"]', '--_color', { success: d.successFill, warning: d.warningFill, error: d.destructive, progress: d.accentFill })}
/* 黄は入れ替えないため、DADS のままだとホバーだけ明るい面になる。緑や赤の枠ボタンと同じ明暗に揃える。 */
.dads-notification-banner[data-type="warning"] .dads-button[data-type="outline"] {
${declarations([['--button-hover-color', P('yellow', 200)], ['--button-active-color', P('yellow', 100)], ['--button-outline-hover-bg-color', P('yellow', 1200)], ['--button-outline-active-bg-color', P('yellow', 1100)]])}
}
.sw-button-destructive {
${declarations([
    ['--button-color', d.destructiveOutline], ['--button-hover-color', d.destructiveOutlineHover], ['--button-active-color', d.destructiveOutlineActive],
    ['--button-outline-hover-bg-color', d.destructiveOutlineHoverBackground], ['--button-outline-active-bg-color', d.destructiveOutlineActiveBackground]
  ])}
}
.sw-button-destructive[data-type="solid-fill"] {
${declarations([['--button-color', d.destructive], ['--button-hover-color', d.destructiveHover], ['--button-active-color', d.destructiveActive]])}
}`;
}

/* 黄の背景でフォーカスを示す部品の一覧。手で列挙すると DADS の更新で古くなるため、同梱の CSS から求める。 */
const FOCUS_FILL_SELECTORS = (() => {
  const found = [];
  for (const css of Object.values(B.files)) {
    for (const m of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/background(-color)?:\s*var\(--color-primitive-yellow-300\)/.test(m[2])) continue;
      found.push(...m[1].split(',').map(s => s.trim().replace(/\s+/g, ' ')).filter(s => /:focus-(visible|within)|:has\(:focus-visible\)/.test(s)));
    }
  }
  return [...new Set(found)];
})();

/* 面と基本の役割（--sw-color-surface 等）は設定項目ではないため、ライトの値は state でなく tokens.css にある。 */
const SW_LIGHT_VALUES = Object.fromEntries([...B.files['extension/tokens.css'].replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--sw-[a-z0-9-]+):\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]));

/* 黄の面は入れ替えないため、上に載る文字と子要素のアイコンが明るいままだと読めない。フォーカス中の要素の範囲だけライトの配色に戻す。
 * 親の文字色を継ぐ部品があるため、要素自身の文字は黒に定める。
 * 外枠は他の部品のフォーカスと揃えて白のままにする。状態比較の見本は .is-focus で固定表示するため、同じ指定を当てる。 */
function darkFocusCss(t, swappedNames) {
  const lightValue = name => {
    const value = t.tokens[name] ?? SW_LIGHT_VALUES[name] ?? (DADS[name] && dadsHex(name));
    if (value === undefined) throw new Error(`${name} のライトの値がありません。`);
    return value;
  };
  const light = swappedNames.map(name => [name, lightValue(name)]);
  const blue = KEY_STEPS.map(n => [`--color-primitive-blue-${n}`, t.tokens[`--color-key-${n}`]]);
  const focus = ':is(:focus-visible, .is-focus)';
  const selector = FOCUS_FILL_SELECTORS.map(s => s.replace(/:focus-visible/g, focus)).join(',\n');
  return `${selector} {\n${declarations([...light, ...blue])}\n  color: #000000;\n  outline-color: #FFFFFF;\n}
/* 選択中の日付はフォーカス中も塗りのままなので、文字は白に戻す。 */
.dads-calendar__date[data-selected]${focus} {
  color: #FFFFFF;
}
/* 塗りの範囲で定義し直した値が、戻したライトの値より優先されるため、黄の上では明示する。 */
.dads-disclosure__summary${focus} .dads-disclosure__icon {
  --color-key-1000: ${t.tokens['--color-key-1000']};
}`;
}
const darkStyleText = t => `@layer theme { ${darkCss(t)} }`;

/* ---- CSS の生成 ---- */
const tokenValue = (name, value) => {
  if (name === '--sw-ui-scale' || name === '--sw-bg-dark-gamma') return String(value);
  return typeof value === 'number' ? `calc(${value} / 16 * 1rem)` : value;
};

/* DADS は一部の部品（リンク、情報バナー等）で原色の青を直接参照しているため、青の段階もキーカラーへ向ける。 */
function themeBlocks(t) {
  const dads = [];
  for (const [name] of DADS_COLOR_GROUPS.flatMap(g => g[2])) dads.push(`  ${name}: ${t.tokens[name]};`);
  for (const n of KEY_STEPS) dads.push(`  --color-primitive-blue-${n}: var(--color-key-${n});`);
  if (t.font !== 'dads') dads.push(`  --font-family-sans: ${FONTS[t.font]};`);
  if (t.elevation === 'none') for (let i = 1; i <= 8; i++) dads.push(`  --elevation-${i}: none;`);
  const ext = [...EXT_COLOR_GROUPS.flatMap(g => g[2]).map(f => f[0]), ...NUM_SPECS.map(s => s[0])]
    .map(name => `  ${name}: ${tokenValue(name, t.tokens[name])};`);
  bgDarkScale(t).forEach((hex, n) => ext.push(`  --sw-bg-dark-${n}: ${hex};`));
  return { dads, ext };
}
function themeCss(t) {
  const { dads, ext } = themeBlocks(t);
  return `:root {\n${dads.join('\n')}\n${ext.join('\n')}\n}`;
}
const themeStyleText = t => `@layer theme { ${themeCss(t)} }`;

/* ---- 見本の文書の組み立て ---- */
const LAYER_ORDER = '@layer dads, adjust, ext, theme;';
const FRAME_CSS = 'html{scrollbar-gutter:auto;background:var(--color-neutral-white);color:var(--color-neutral-solid-gray-800)}body{margin:16px}';

function layerStyles(paths, layer) {
  return paths.map(path => `<style data-source="${esc(path)}">@layer ${layer} {\n${B.files[path]}\n}</style>`).join('\n');
}
const moduleSrc = path => `data:text/javascript;charset=utf-8,${encodeURIComponent(B.files[path])}`;

function buildFrameDoc(example, { baseline = false } = {}) {
  const isSpecial = p => p === 'dads/global.css' || p === 'extension/tokens.css' || p === 'extension/adjustments.css';
  const dadsCss = example.css.filter(p => p.startsWith('dads/') && !isSpecial(p));
  const extCss = example.css.filter(p => p.startsWith('extension/') && !isSpecial(p));
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(example.label)}</title>
<style>${LAYER_ORDER}</style>
${layerStyles(['dads/global.css', ...dadsCss], 'dads')}
<style id="__adjust"${baseline || !state.adjust ? ' media="not all"' : ''}>@layer adjust {\n${B.files['extension/adjustments.css']}\n}</style>
${layerStyles(['extension/tokens.css', ...extCss], 'ext')}
<style id="__theme">${baseline ? '' : themeStyleText(state)}</style>
<style id="__dark"${baseline || mode !== 'dark' ? ' media="not all"' : ''}>${baseline ? '' : darkStyleText(state)}</style>
<style>${FRAME_CSS}</style>
${example.js.map(p => `<script type="module" src="${moduleSrc(p)}"><\/script>`).join('\n')}
${example.inline}
</head><body${example.bodyAttrs}>${example.body.replace(/asset:[^\s",]+/g, ref => B.assets[ref.slice('asset:'.length)] ?? ref)}</body></html>`;
}

/* 見本のマークアップに .is-hover 等を付けるだけで、DADS の CSS に書かれた状態の見た目を固定表示する。CSS 本体には手を入れない。 */
function addForcedStates(doc) {
  const convert = sel => sel.replace(/:hover/g, '.is-hover').replace(/:active/g, '.is-active').replace(/:focus-visible/g, '.is-focus').replace(/:visited/g, '.is-visited');
  const walk = (rules, parent) => {
    for (const rule of [...rules]) {
      if (rule.selectorText !== undefined) {
        if (/:(hover|active|focus-visible|visited)/.test(rule.selectorText)) parent.insertRule(`${convert(rule.selectorText)}{${rule.style.cssText}}`, parent.cssRules.length);
      } else if (rule.cssRules) walk(rule.cssRules, rule);
    }
  };
  for (const sheet of doc.styleSheets) if (sheet.ownerNode && sheet.ownerNode.id !== '__theme') walk(sheet.cssRules, sheet);
}

const liveFrames = new Set();

/* appearance: base-select の選択肢は iframe の中に描かれ、外へ出られない。開いてから広げると位置がずれるため、閉じている間も高さを確保する。 */
function pickerBottom(doc) {
  const view = doc.defaultView, rem = parseFloat(view.getComputedStyle(doc.documentElement).fontSize);
  let bottom = 0;
  for (const select of doc.querySelectorAll('select')) {
    if (view.getComputedStyle(select).appearance !== 'base-select') continue;
    const listHeight = (select.options.length * 44 / 16 + 32 / 16) * rem;
    bottom = Math.max(bottom, select.getBoundingClientRect().bottom + listHeight + rem);
  }
  return Math.ceil(bottom);
}

function sizeFrame(frame, minHeight) {
  const doc = frame.contentDocument;
  if (!doc || !doc.body) return;
  const hasModal = doc.querySelector('dialog[open]');
  /* モーダルは iframe の中で開くため、閉じている時の高さのままだと中身が切れる。 */
  const wanted = Math.max(doc.body.offsetHeight + 32, minHeight, hasModal ? 520 : 0, pickerBottom(doc));
  frame.style.height = `${wanted}px`;
  const overflow = doc.documentElement.scrollHeight;
  if (overflow > wanted) frame.style.height = `${overflow}px`;
}

function mountFrame(frame, example, { baseline = false, minHeight = 0, forceStates = false } = {}) {
  frame.addEventListener('load', () => {
    const doc = frame.contentDocument;
    if (!doc) return;
    /* 見本のリンクとフォームで iframe が別のページへ移ると、見本が失われる。 */
    doc.addEventListener('click', e => { if (e.target.closest && e.target.closest('a[href]')) e.preventDefault(); });
    doc.addEventListener('submit', e => e.preventDefault());
    if (forceStates) addForcedStates(doc);
    if (!baseline) liveFrames.add(frame);
    const view = doc.defaultView, resize = () => sizeFrame(frame, minHeight);
    new view.ResizeObserver(resize).observe(doc.body);
    new view.MutationObserver(resize).observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open', 'hidden', 'aria-expanded'] });
    resize();
    /* 画面に入ったあとで状態が変わっていれば、読み込み中の編集も反映する。 */
    if (!baseline) applyThemeTo(frame);
  });
  frame.srcdoc = buildFrameDoc(example, { baseline });
}

function applyThemeTo(frame) {
  const doc = frame.contentDocument;
  if (!doc) return;
  const theme = doc.getElementById('__theme'), adjust = doc.getElementById('__adjust');
  const dark = doc.getElementById('__dark');
  if (theme) theme.textContent = themeStyleText(state);
  if (adjust) adjust.media = state.adjust ? 'all' : 'not all';
  if (dark) { dark.textContent = darkStyleText(state); dark.media = mode === 'dark' ? 'all' : 'not all'; }
}

/* ---- カードの生成 ---- */
const ORIGINS = {
  dads: ['DADS', 'DADS のコードを改変せずに表示します。動作とアクセシビリティは DADS のものです。'],
  pattern: ['組み合わせ', 'DADS の部品を規則に沿って組み合わせた例です。'],
  extension: ['独自拡張', 'DADS に該当が無いソフトウェア向けの部品です。接頭辞は sw- です。']
};

function buildCards() {
  const host = $('#cards');
  /* 狭い画面では #main ではなく文書全体がスクロールする。実際にスクロールする要素を基準にしないと先読みの余白が効かない。 */
  const scrollRoot = getComputedStyle($('#main')).overflowY === 'visible' ? null : $('#main');
  const lazy = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      lazy.unobserve(entry.target);
      entry.target._mount();
    }
  }, { root: scrollRoot, rootMargin: '600px' });

  const cards = [];
  for (const origin of Object.keys(ORIGINS)) {
    const group = document.createElement('section');
    group.className = 'ui-origin-group'; group.dataset.origin = origin;
    group.innerHTML = `<h2 class="ui-origin-group__head"><span class="ui-origin" data-origin="${origin}">${esc(ORIGINS[origin][0])}</span></h2>
      <p class="ui-origin-group__desc">${esc(ORIGINS[origin][1])}</p><div class="ui-grid"></div>`;
    const grid = $('.ui-grid', group);

    for (const card of B.cards.filter(c => c.origin === origin)) {
      const el = document.createElement('article');
      el.className = 'ui-card'; el.dataset.cat = card.cat; el.dataset.origin = card.origin;
      if (card.wide) el.dataset.wide = '';
      const refs = card.refs.map(r => `<a href="${esc(r.href)}" target="_blank" rel="noopener noreferrer">${esc(r.label)}<span aria-hidden="true"> ↗</span><span class="ui-sr">（新しいタブで開く）</span></a>`).join('');
      el.innerHTML = `<header class="ui-card__head"><h3 class="ui-card__title">${esc(card.title)}</h3><span class="ui-cat">${esc(card.cat)}</span></header>
        <ul class="ui-tokens">${card.tokens.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        <p class="ui-ref">${refs}</p>
        ${card.note ? `<p class="ui-note">${esc(card.note)}</p>` : ''}`;
      for (const example of card.examples) {
        const wrap = document.createElement('div');
        wrap.className = 'ui-example';
        wrap.innerHTML = `<p class="ui-example__label">${esc(example.label)}</p><div class="ui-frame-box"><iframe class="ui-frame" title="${esc(`${card.title}：${example.label}`)}"></iframe></div>`;
        const frame = $('iframe', wrap);
        if (card.minHeight) frame.style.height = `${card.minHeight}px`;
        wrap._mount = () => mountFrame(frame, example, { minHeight: card.minHeight, forceStates: card.forceStates });
        lazy.observe(wrap);
        el.appendChild(wrap);
      }
      grid.appendChild(el);
      cards.push({ el, group, text: `${card.title} ${card.cat} ${card.keywords} ${card.tokens.join(' ')} ${card.examples.map(e => e.label).join(' ')}`.toLowerCase() });
    }
    host.appendChild(group);
  }
  return cards;
}

/* ---- 状態別コントラスト ---- */
/* ダークの組み合わせは tokens.md の定めどおりの値で測る。部品ごとの CSS が実際に使う色ではなく、トークンの組み合わせである。 */
function darkContrastRows(t) {
  const d = darkValues(t);
  const K = n => t.tokens[`--color-key-${n}`];
  const P = (family, s) => dadsHex(`--color-primitive-${family}-${s}`);
  const B = d.background, T = d.text;
  const rows = [];
  const add = (g, s, fg, bg, kind, origin = 'dads') => {
    const r = contrast(fg, bg), min = kind === 'text' ? 4.5 : 3;
    rows.push({ origin, g, s, fg, bg, kind, ratio: r, min, pass: r >= min });
  };
  const S = d.surface, Y = P('yellow', 300);
  add('塗りボタン', '通常', d.onFill, d.accentFill, 'text');
  add('塗りボタン', 'ホバー', d.onFill, d.accentFillHover, 'text');
  add('塗りボタン', '押下', d.onFill, d.accentFillActive, 'text');
  add('塗りボタン', '面 × 背景', d.accentFill, B, 'non-text');
  add('塗りボタン', '面 × 面の色', d.accentFill, S, 'non-text');
  for (const [label, fill] of [['成功', d.successFill], ['警告', d.warningFill], ['グレー', d.neutralFill]]) {
    add('塗り', `白 × ${label}`, d.onFill, fill, 'text');
    add('塗り', `${label} × 背景`, fill, B, 'non-text');
    add('塗り', `${label} × 面の色`, fill, S, 'non-text');
  }
  add('フォーカス', '黒の文字 × 黄', '#000000', Y, 'text');
  add('フォーカス', 'key-900 の文字 × 黄', K(900), Y, 'text');
  add('フォーカス', 'リンク × 黄', t.tokens['--sw-color-link'], Y, 'text');
  add('枠ボタン', '通常・文字', K(300), B, 'text');
  add('枠ボタン', '通常・枠', K(300), B, 'non-text');
  add('枠ボタン', 'ホバー', K(200), K(900), 'text');
  add('枠ボタン', '押下', K(100), K(800), 'text');
  add('リンク', '通常', d.link, B, 'text');
  add('リンク', '訪問済み', d.linkVisited, B, 'text');
  add('リンク', 'ホバー', d.linkHover, B, 'text');
  add('リンク', '押下', d.linkActive, B, 'text');
  add('エラー', '文字 × 背景', d.errorText, B, 'text');
  add('エラー', '枠 × 背景', d.errorText, B, 'non-text');
  add('成功', '文字 × 背景', d.successText, B, 'text');
  add('警告', '文字（黄）× 背景', d.warningYellow, B, 'text');
  add('警告', '文字（橙）× 背景', d.warningOrange, B, 'text');
  add('警告ボタン', '通常', T, d.destructive, 'text', 'extension');
  add('警告ボタン', 'ホバー', T, d.destructiveHover, 'text', 'extension');
  add('警告ボタン', '押下', T, d.destructiveActive, 'text', 'extension');
  add('警告ボタン', '面 × 背景', d.destructive, B, 'non-text', 'extension');
  add('警告ボタン', '面 × 面の色', d.destructive, S, 'non-text', 'extension');
  add('警告ボタン（枠）', '通常', d.destructiveOutline, B, 'text', 'extension');
  add('警告ボタン（枠）', 'ホバー', d.destructiveOutlineHover, d.destructiveOutlineHoverBackground, 'text', 'extension');
  add('警告ボタン（枠）', '押下', d.destructiveOutlineActive, d.destructiveOutlineActiveBackground, 'text', 'extension');
  add('選択', '文字 × 選択中の背景', T, K(1000), 'text', 'extension');
  d.hoverBackgrounds.forEach((hover, n) => {
    add('ホバー', `補足文字 × 段階 ${n} の面の上のホバー`, d.textSecondary, hover, 'text', 'extension');
    add('ホバー', `アクセント × 段階 ${n} の面の上のホバー`, d.link, hover, 'text', 'extension');
  });
  add('ステータスバー', '文字 × 背景', d.statusbarText, d.statusbarBackground, 'text', 'extension');
  add('ステータスバー', '文字 × 情報の強調', d.statusbarText, d.statusbarHighlight, 'text', 'extension');
  add('ステータスバー', '文字 × 成功の強調', d.statusbarText, d.statusbarSuccess, 'text', 'extension');
  add('ステータスバー', '文字 × 警告の強調', d.statusbarText, d.statusbarWarning, 'text', 'extension');
  add('ステータスバー', '文字 × 失敗の強調', d.statusbarText, d.statusbarError, 'text', 'extension');
  for (const [label, icon, highlight] of [['情報', d.notificationInfo, d.statusbarHighlight], ['成功', d.notificationSuccess, d.statusbarSuccess], ['警告', d.notificationWarning, d.statusbarWarning], ['エラー', d.notificationError, d.statusbarError]]) {
    add('ノティフィケーションアイコン', `${label} × 背景`, icon, d.statusbarBackground, 'non-text', 'extension');
    add('ノティフィケーションアイコン', `${label} × 強調`, icon, highlight, 'non-text', 'extension');
  }
  add('下部アプリ通知', '文字 × 面', d.inverseText, d.inverseBackground, 'text', 'extension');
  add('下部アプリ通知', '操作 × 面', d.inverseAction, d.inverseBackground, 'text', 'extension');
  add('本文', '文字 × 検索で一致', T, d.searchHighlight, 'text', 'extension');
  add('本文', '文字 × コードの背景', T, d.codeBackground, 'text', 'extension');
  add('バッジ', '文字 × エラー色', d.onFill, d.destructive, 'text', 'extension');
  return rows;
}

function contrastRows(t, dark = false) {
  if (dark) return darkContrastRows(t);
  const v = name => t.tokens[name] !== undefined ? t.tokens[name] : dadsHex(name);
  const W = dadsHex('--color-neutral-white'), K = dadsHex('--color-neutral-black'), Y = dadsHex('--color-primitive-yellow-300');
  const key = n => v(`--color-key-${n}`);
  const link = (sw, dadsName) => t.adjust ? v(sw) : dadsHex(dadsName);
  const rows = [];
  const add = (g, s, fg, bg, kind, origin = 'dads') => {
    const r = contrast(fg, bg), min = kind === 'text' ? 4.5 : 3;
    rows.push({ origin, g, s, fg, bg, kind, ratio: r, min, pass: r >= min });
  };
  add('塗りボタン', '通常', W, key(900), 'text');
  add('塗りボタン', 'ホバー', W, key(1000), 'text');
  add('塗りボタン', '押下', W, key(1200), 'text');
  add('枠ボタン', '通常・文字', key(900), W, 'text');
  add('枠ボタン', '通常・枠', key(900), W, 'non-text');
  add('枠ボタン', 'ホバー', key(1000), key(200), 'text');
  add('枠ボタン', '押下', key(1200), key(300), 'text');
  add('テキストボタン', 'ホバー', key(1000), key(50), 'text');
  add('テキストボタン', '押下', key(1200), key(100), 'text');
  add('フォーカス', '黒枠 × 白', K, W, 'non-text');
  add('フォーカス', '黒枠 × 黄', K, Y, 'non-text');
  add('リンク', '通常', link('--sw-color-link', '--color-primitive-blue-1000'), W, 'text');
  add('リンク', '訪問済み', link('--sw-color-link-visited', '--color-primitive-magenta-900'), W, 'text');
  add('リンク', 'ホバー', link('--sw-color-link-hover', '--color-primitive-blue-900'), W, 'text');
  add('リンク', '押下', link('--sw-color-link-active', '--color-primitive-orange-800'), W, 'text');
  add('エラー', '文字 × 白', v('--color-semantic-error-1'), W, 'text');
  add('エラー', '枠 × 白', v('--color-semantic-error-1'), W, 'non-text');
  add('成功', '文字 × 白', v('--color-semantic-success-2'), W, 'text');
  add('警告', '文字（黄 2）× 白', v('--color-semantic-warning-yellow-2'), W, 'text');
  add('警告', '文字（橙 2）× 白', v('--color-semantic-warning-orange-2'), W, 'text');
  add('警告ボタン', '通常', W, v('--sw-color-destructive'), 'text', 'extension');
  add('警告ボタン', 'ホバー', W, v('--sw-color-destructive-hover'), 'text', 'extension');
  add('警告ボタン', '押下', W, v('--sw-color-destructive-active'), 'text', 'extension');
  add('ステータスバー', '文字 × 背景', v('--sw-color-statusbar-text'), v('--sw-color-statusbar-background'), 'text', 'extension');
  add('ステータスバー', '文字 × 情報の強調', v('--sw-color-statusbar-text'), v('--sw-color-statusbar-highlight'), 'text', 'extension');
  add('ステータスバー', '文字 × 成功の強調', v('--sw-color-statusbar-text'), v('--sw-color-statusbar-success'), 'text', 'extension');
  add('ステータスバー', '文字 × 警告の強調', v('--sw-color-statusbar-text'), v('--sw-color-statusbar-warning'), 'text', 'extension');
  add('ステータスバー', '文字 × 失敗の強調', v('--sw-color-statusbar-text'), v('--sw-color-statusbar-error'), 'text', 'extension');
  add('ノティフィケーションアイコン', '情報 × 背景', v('--sw-color-notification-info'), v('--sw-color-statusbar-background'), 'non-text', 'extension');
  add('ノティフィケーションアイコン', '情報 × 情報の強調', v('--sw-color-notification-info'), v('--sw-color-statusbar-highlight'), 'non-text', 'extension');
  add('ノティフィケーションアイコン', '成功 × 背景', v('--sw-color-notification-success'), v('--sw-color-statusbar-background'), 'non-text', 'extension');
  add('ノティフィケーションアイコン', '成功 × 成功の強調', v('--sw-color-notification-success'), v('--sw-color-statusbar-success'), 'non-text', 'extension');
  add('ノティフィケーションアイコン', '警告 × 背景', v('--sw-color-notification-warning'), v('--sw-color-statusbar-background'), 'non-text', 'extension');
  add('ノティフィケーションアイコン', '警告 × 警告の強調', v('--sw-color-notification-warning'), v('--sw-color-statusbar-warning'), 'non-text', 'extension');
  add('ノティフィケーションアイコン', 'エラー × 背景', v('--sw-color-notification-error'), v('--sw-color-statusbar-background'), 'non-text', 'extension');
  add('ノティフィケーションアイコン', 'エラー × 失敗の強調', v('--sw-color-notification-error'), v('--sw-color-statusbar-error'), 'non-text', 'extension');
  add('下部アプリ通知', '文字 × 面', v('--sw-color-inverse-text'), v('--sw-color-inverse-background'), 'text', 'extension');
  add('下部アプリ通知', '操作 × 面', v('--sw-color-inverse-action'), v('--sw-color-inverse-background'), 'text', 'extension');
  add('下部アプリ通知', 'フォーカスの黄 × 面', Y, v('--sw-color-inverse-background'), 'non-text', 'extension');
  add('ホバー', '補足文字 × ホバーの背景', dadsHex('--color-neutral-solid-gray-600'), dadsHex('--color-neutral-solid-gray-100'), 'text', 'extension');
  add('ホバー', 'アクセント × ホバーの背景', key(700), dadsHex('--color-neutral-solid-gray-100'), 'text', 'extension');
  add('本文', '文字 × 検索で一致', K, v('--sw-color-search-highlight'), 'text', 'extension');
  add('本文', '文字 × コードの背景', dadsHex('--color-neutral-solid-gray-900'), v('--sw-color-code-background'), 'text', 'extension');
  add('バッジ', '文字 × エラー色', W, v('--color-semantic-error-1'), 'text', 'extension');
  return rows;
}

/* ---- 検証：JSON 読込と保存データ復元の両方で使う ---- */
function fromLegacy(src, notes) {
  notes.push('v4.0 以前の形式です。対応する値だけを引き継ぎます（書体サイズ、行高、余白単位、操作高さ、影の数値は DADS の部品に効かないため読み込みません）。');
  const out = {};
  const hex = (name, value) => { if (typeof value === 'string' && HEX_RE.test(value)) out[name] = value.toUpperCase(); };
  const c = src.color || {};
  if (typeof c.primary === 'string' && HEX_RE.test(c.primary)) Object.assign(out, generateKeyScale(c.primary));
  hex('--color-semantic-success-2', c.success); hex('--color-semantic-error-1', c.error); hex('--color-semantic-warning-yellow-2', c.warning);
  hex('--sw-color-inverse-background', c.inverseBg); hex('--sw-color-inverse-text', c.inverseText); hex('--sw-color-inverse-action', c.inverseAction);
  hex('--sw-color-search-highlight', c.highlight);
  const l = src.link || {};
  hex('--sw-color-link', l.normal); hex('--sw-color-link-hover', l.hover); hex('--sw-color-link-active', l.active); hex('--sw-color-link-visited', l.visited);
  const r = src.radius || {};
  if (Number.isFinite(r.button)) out['--sw-radius-control'] = Math.min(32, Math.max(0, r.button));
  if (Number.isFinite(r.card)) out['--sw-radius-card'] = Math.min(32, Math.max(0, r.card));
  return { tokens: out, font: src.font === 'serif' || src.font === 'sans' ? src.font : undefined };
}

function validate(input) {
  const errors = [], notes = [];
  if (input === null || typeof input !== 'object' || Array.isArray(input)) return { errors: ['ルートが JSON オブジェクトではありません。'] };
  if (input.format !== FORMAT) return { errors: [`format は "${FORMAT}" である必要があります。`] };
  if (!input.tokens || typeof input.tokens !== 'object' || Array.isArray(input.tokens)) return { errors: ['tokens オブジェクトがありません。'] };
  const out = makeLocal();
  if (input.version !== undefined && String(input.version) !== VERSION) notes.push(`version ${input.version} のデータです（本ツールは ${VERSION}）。`);

  let src = input.tokens, font = input.font;
  if (src.color && typeof src.color === 'object') { const legacy = fromLegacy(src, notes); src = legacy.tokens; font = legacy.font; }

  if (input.name !== undefined) {
    if (typeof input.name !== 'string' || !input.name.trim()) errors.push('name は空でない文字列にしてください。');
    else if (input.name.length > 60) errors.push('name は60文字以内にしてください。');
    else out.name = input.name;
  }
  if (font !== undefined) { if (font in FONTS || font === 'dads') out.font = font; else errors.push('font は "dads"、"sans"、"serif" のいずれかにしてください。'); }
  if (input.elevation !== undefined) { if (input.elevation === 'dads' || input.elevation === 'none') out.elevation = input.elevation; else errors.push('elevation は "dads" または "none" にしてください。'); }
  if (input.adjust !== undefined) { if (typeof input.adjust === 'boolean') out.adjust = input.adjust; else errors.push('adjust は真偽値にしてください。'); }

  let missing = 0;
  for (const name of COLOR_NAMES) {
    const v = src[name];
    if (v === undefined) { missing++; continue; }
    if (typeof v !== 'string' || !HEX_RE.test(v)) errors.push(`${name}（${LABELS[name]}）: "${String(v)}" は #RRGGBB 形式の HEX ではありません。`);
    else out.tokens[name] = v.toUpperCase();
  }
  for (const [name, label, min, max] of NUM_SPECS) {
    const v = src[name];
    if (v === undefined) { missing++; continue; }
    if (typeof v !== 'number' || !Number.isFinite(v)) errors.push(`${name}（${label}）: 数値ではありません。`);
    else if (v < min || v > max) errors.push(`${name}（${label}）: ${v} は範囲外です（${min}〜${max}）。`);
    else out.tokens[name] = v;
  }
  if (missing) notes.push(`未指定の ${missing} 項目は default.md の値を使用しました。`);
  return errors.length ? { errors } : { value: out, notes };
}

/* ---- 保存：localStorage が使えない環境でも編集・書き出しは継続する ---- */
const storage = (() => {
  try {
    const k = '__lds_probe__'; window.localStorage.setItem(k, '1'); window.localStorage.removeItem(k);
    return { ok: true, get: () => { try { return localStorage.getItem(STORAGE_KEY); } catch { return null; } },
             set: v => { try { localStorage.setItem(STORAGE_KEY, v); return true; } catch { return false; } } };
  } catch { return { ok: false, get: () => null, set: () => false }; }
})();

let state = makeLocal();
/* 見本の表示モード。トークンの値ではないため、保存や書き出しには含めない。 */
let mode = 'light';
let saveTimer = 0;
let themeFrame = 0;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg;
  clearTimeout(toast._t); toast._t = setTimeout(() => { el.textContent = ''; }, 4000);
}
function setStorageStatus(extra) {
  $('#storageStatus').textContent = storage.ok ? `自動保存：有効${extra ? '（' + extra + '）' : ''}` : '自動保存：利用不可（編集・書き出しは可能）';
}

/* ---- 編集 UI の生成 ---- */
const fieldId = name => 'f' + name.replace(/[^a-z0-9]+/g, '-');
const EXT_COLOR_NAMES = EXT_COLOR_GROUPS.flatMap(g => g[2]).map(f => f[0]);

/* 独自拡張の色（リンク、反転面の操作等）は HEX で持つため、キーカラーの段階から作った値でも、段階を変えただけでは追従しない。
 * 変える前の段階と同じ値の項目は、その段階を参照しているとみなして新しい値へ移す。どの段階を参照するかはプリセットで違うため、対応を固定しない。 */
function setKeySteps(next) {
  const before = { ...state.tokens }, moved = [];
  for (const [keyName, value] of Object.entries(next)) {
    const old = before[keyName];
    if (old === value) continue;
    for (const name of EXT_COLOR_NAMES) {
      if (before[name] === old && !moved.includes(name)) { state.tokens[name] = value; moved.push(name); }
    }
    state.tokens[keyName] = value;
  }
  for (const name of moved) {
    const id = fieldId(name), v = state.tokens[name];
    $('#' + id + '-pick').value = v; $('#' + id + '-hex').value = v;
  }
}
const setColor = (name, v) => { if (name.startsWith('--color-key-')) setKeySteps({ [name]: v }); else state.tokens[name] = v; };

function buildEditorGroup(host, groups, isNum) {
  for (const [title, note, fields] of groups) {
    const fs = document.createElement('fieldset'); fs.className = 'ui-group';
    fs.innerHTML = `<legend>${esc(title)}</legend>${note ? `<p class="ui-group__note">${esc(note)}</p>` : ''}`;
    for (const field of fields) {
      const [name, label] = field, id = fieldId(name);
      const row = document.createElement('div');
      if (isNum) {
        const [, , min, max, step, unit] = field;
        row.className = 'ui-num';
        row.innerHTML = `<label for="${id}-num">${esc(label)}（${min}〜${max}${unit}）</label>
          <input type="range" min="${min}" max="${max}" step="${step}" data-name="${name}" id="${id}-rng" aria-label="${esc(label)}（スライダー）">
          <input type="number" class="ui-numin" min="${min}" max="${max}" step="${step}" data-name="${name}" id="${id}-num" aria-describedby="${id}-err">
          <span class="ui-err" id="${id}-err" aria-live="polite"></span>`;
      } else {
        row.className = 'ui-color';
        row.innerHTML = `<label for="${id}-hex">${esc(label)}</label>
          <input type="color" id="${id}-pick" aria-label="${esc(label)}（色を選択）" data-name="${name}">
          <input type="text" class="ui-hex" id="${id}-hex" data-name="${name}" maxlength="7" spellcheck="false" autocomplete="off" aria-describedby="${id}-err">
          <span class="ui-err" id="${id}-err" aria-live="polite"></span>`;
      }
      fs.appendChild(row);
    }
    host.appendChild(fs);
  }
}

function onFieldInput(e) {
  const el = e.target, name = el.dataset.name; if (!name) return;
  const id = fieldId(name), err = $('#' + id + '-err');
  if (el.type === 'color') {
    const v = upper(el.value); setColor(name, v); $('#' + id + '-hex').value = v; err.textContent = ''; update();
  } else if (el.classList.contains('ui-hex')) {
    let v = el.value.trim(); if (/^[0-9A-Fa-f]{6}$/.test(v)) v = '#' + v;
    if (HEX_RE.test(v)) { v = upper(v); setColor(name, v); $('#' + id + '-pick').value = v; err.textContent = ''; el.removeAttribute('aria-invalid'); update(); }
    else { err.textContent = '#RRGGBB 形式（例：#7F6DF2）で入力してください。'; el.setAttribute('aria-invalid', 'true'); }
  } else if (el.type === 'range' || el.type === 'number') {
    const [, , min, max, step] = NUM_SPECS.find(s => s[0] === name);
    const v = Number(el.value);
    if (el.value === '' || !Number.isFinite(v)) { err.textContent = '数値を入力してください。'; el.setAttribute('aria-invalid', 'true'); return; }
    if (v < min || v > max) { err.textContent = `${min}〜${max} の範囲で入力してください。`; el.setAttribute('aria-invalid', 'true'); return; }
    const r = round(v, step); state.tokens[name] = r; err.textContent = ''; el.removeAttribute('aria-invalid');
    $('#' + id + (el.type === 'range' ? '-num' : '-rng')).value = r; update();
  }
}
function onFieldChange(e) {
  const el = e.target;
  if ((el.classList.contains('ui-hex') || el.classList.contains('ui-numin')) && el.getAttribute('aria-invalid') !== 'true') el.value = state.tokens[el.dataset.name];
}

function buildEditor() {
  buildEditorGroup($('#dadsFields'), DADS_COLOR_GROUPS, false);
  buildEditorGroup($('#extFields'), NUM_GROUPS, true);
  buildEditorGroup($('#extFields'), EXT_COLOR_GROUPS, false);
  for (const host of [$('#dadsFields'), $('#extFields')]) {
    host.addEventListener('input', onFieldInput);
    host.addEventListener('change', onFieldChange);
  }
}

function syncEditor() {
  for (const name of COLOR_NAMES) {
    const id = fieldId(name), v = state.tokens[name];
    $('#' + id + '-pick').value = v;
    const hx = $('#' + id + '-hex'); hx.value = v; hx.removeAttribute('aria-invalid');
    $('#' + id + '-err').textContent = '';
  }
  for (const [name] of NUM_SPECS) {
    const id = fieldId(name), v = state.tokens[name];
    $('#' + id + '-rng').value = v;
    const n = $('#' + id + '-num'); n.value = v; n.removeAttribute('aria-invalid');
    $('#' + id + '-err').textContent = '';
  }
  $('#sysName').value = state.name; $('#sysName-err').textContent = '';
  $$('input[name="font"]').forEach(r => { r.checked = r.value === state.font; });
  $$('input[name="elevation"]').forEach(r => { r.checked = r.value === state.elevation; });
  $('#toggleAdjust').checked = state.adjust;
  $('#keyBase').value = state.tokens['--color-key-1000'];
  $('#keyBasePick').value = state.tokens['--color-key-1000'];
  $('#keyBase-err').textContent = '';
}

/* ---- 反映 ---- */
function renderSwatches() {
  const cell = hex => `<td><span class="ui-sw" style="background:${hex}"></span><code>${hex}</code></td><td class="ui-num-cell">${contrast(hex, '#FFFFFF').toFixed(2)}</td><td class="ui-num-cell">${contrast(hex, '#000000').toFixed(2)}</td>`;
  const rows = DADS_COLOR_GROUPS.flatMap(g => g[2]).map(([name, label]) => `<tr><th scope="row">${esc(label)}</th>${cell(state.tokens[name])}</tr>`).join('');
  $('#swatches').innerHTML = `<table class="ui-table"><caption>DADS トークンの現在値と、白・黒に対するコントラスト比</caption><thead><tr><th scope="col">トークン</th><th scope="col">値</th><th scope="col" class="ui-num-cell">対白</th><th scope="col" class="ui-num-cell">対黒</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function renderContrast() {
  const rows = contrastRows(state, mode === 'dark');
  const summary = dark => { const r = contrastRows(state, dark), fails = r.filter(x => !x.pass).length; return `${r.length}項目中 ${fails ? '✕ 不足 ' + fails + '件' : '✓ すべて合格'}`; };
  $('#contrastSummary').textContent = `コントラスト（状態別）：ライト ${summary(false)} ／ ダーク ${summary(true)}`;
  $('#contrastMode').textContent = mode === 'dark' ? '表示中：ダーク' : '表示中：ライト';
  const body = rows.map(r => `<tr><td>${esc(ORIGINS[r.origin][0])}</td><td>${esc(r.g)}</td><td>${esc(r.s)}</td>
    <td><span class="ui-sw" style="background:${r.fg}"></span><code>${r.fg}</code> ／ <span class="ui-sw" style="background:${r.bg}"></span><code>${r.bg}</code></td>
    <td>${r.kind === 'text' ? '文字' : '非テキスト'} ${r.min}:1</td><td class="ui-num-cell"><strong>${r.ratio.toFixed(2)}:1</strong></td>
    <td class="${r.pass ? 'ui-pass' : 'ui-fail'}">${r.pass ? '✓ 合格' : '✕ 不足'}</td></tr>`).join('');
  $('#contrast').innerHTML = `<table class="ui-table"><thead><tr><th scope="col">由来</th><th scope="col">対象</th><th scope="col">状態</th><th scope="col">前景／背景</th><th scope="col">基準</th><th scope="col" class="ui-num-cell">比</th><th scope="col">結果</th></tr></thead><tbody>${body}</tbody></table>`;
}

function diffEntries() {
  const flat = t => ({ font: t.font, elevation: t.elevation, adjust: t.adjust, ...t.tokens });
  const a = flat(BASELINE), b = flat(state);
  return Object.keys(b).filter(k => a[k] !== b[k]).map(k => ({ name: k, from: a[k], to: b[k] }));
}
function renderDiff() {
  const ch = diffEntries();
  $('#diff').innerHTML = ch.length
    ? `<strong>DADS 既定との差分 ${ch.length}件</strong><ul>${ch.map(c => `<li>${esc(c.name)}（${esc(LABELS[c.name] || c.name)}）：${esc(c.from)} → ${esc(c.to)}</li>`).join('')}</ul>`
    : '<strong>DADS 既定との差分 0件</strong>';
}

function update() {
  /* スライダーを動かす間に全 iframe を毎回書き換えないよう、描画ごとに 1 回へまとめる。 */
  cancelAnimationFrame(themeFrame);
  themeFrame = requestAnimationFrame(() => { liveFrames.forEach(applyThemeTo); });
  renderSwatches(); renderContrast(); renderDiff();
  if ($('#dlgExport').open) renderExport();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const ok = storage.set(JSON.stringify(exportObject()));
    if (storage.ok) setStorageStatus(ok ? '' : '保存失敗');
  }, 300);
}

/* ---- エクスポート ---- */
const ATTRIB = `Includes code from ${B.source.repository} (${B.source.tag}, commit ${B.source.commit.slice(0, 7)}), unmodified.`;
const licenseComment = () => `/*\n${ATTRIB}\n\n${B.license.replace(/\*\//g, '* /')}*/`;

function exportObject() {
  return {
    format: FORMAT, version: VERSION, name: state.name, generatedAt: new Date().toISOString(),
    dadsSource: B.source, font: state.font, elevation: state.elevation, adjust: state.adjust, tokens: state.tokens,
    contrast: contrastRows(state).map(r => ({ origin: r.origin, target: r.g, state: r.s, fg: r.fg, bg: r.bg, kind: r.kind, ratio: Number(r.ratio.toFixed(2)), min: r.min, pass: r.pass }))
  };
}

function exportThemeText() {
  const { dads, ext } = themeBlocks(state);
  return `/* ${state.name.replace(/\*\//g, '* /')} — Local Design Studio v${VERSION}\n * 値のみ。DADS の global.css と extension/tokens.css より後に読み込む。 */\n:root {\n  /* DADS のトークン */\n${dads.join('\n')}\n\n  /* 独自拡張のトークン */\n${ext.join('\n')}\n}\n`;
}

function exportExtensionText() {
  const parts = ['extension/tokens.css', ...(state.adjust ? ['extension/adjustments.css'] : []), ...B.extensionComponentCss];
  return parts.map(p => `/* ---- ${p} ---- */\n${B.files[p]}`).join('\n');
}

function exportBundleText() {
  const dadsPaths = Object.keys(B.files).filter(p => p.startsWith('dads/') && p.endsWith('.css')).sort((a, b) => (a === 'dads/global.css' ? -1 : b === 'dads/global.css' ? 1 : a.localeCompare(b)));
  const section = (layer, paths) => paths.map(p => `/* ---- ${p} ---- */\n@layer ${layer} {\n${B.files[p]}\n}`).join('\n\n');
  const extPaths = ['extension/tokens.css', ...B.extensionComponentCss];
  return [licenseComment(), LAYER_ORDER, section('dads', dadsPaths), state.adjust ? section('adjust', ['extension/adjustments.css']) : '', section('ext', extPaths),
    `/* ---- テーマ ---- */\n${themeStyleText(state)}`].filter(Boolean).join('\n\n') + '\n';
}

/* セレクタの一覧を、括弧の中のカンマで切らずに分ける。 */
function splitSelectors(text) {
  const out = []; let depth = 0, start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === ',' && depth === 0) { out.push(text.slice(start, i)); start = i + 1; }
  }
  out.push(text.slice(start));
  return out.map(s => s.trim()).filter(Boolean);
}

/* ダークの規則を、ルートに条件を付けた形へ書き換える。:root はそのまま条件付きのルートにし、他のセレクタはその子孫に限る。 */
function scopeToRoot(css, root) {
  return css.replace(/(^|[{};])(\s*)([^{}@;]+?)\s*\{/g, (all, before, space, selectors) => {
    const scoped = splitSelectors(selectors).map(s => (s.startsWith(':root') ? root + s.slice(':root'.length) : `${root} ${s}`));
    return `${before}${space}${scoped.join(',\n')} {`;
  });
}

/* Web アプリ用。CSS 一式に、OS の設定に従うダークを加える。
 * html の data-theme="light" でダークを止め、data-theme="dark" で OS の設定によらずダークにできる（高コントラストモードで白黒に固定する場合等）。 */
function exportWebText() {
  const css = darkCss(state).replace(/\/\*[\s\S]*?\*\//g, '');
  const followOs = scopeToRoot(css, ':root:not([data-theme="light"])');
  const forced = scopeToRoot(css, ':root[data-theme="dark"]');
  return `${exportBundleText()}
/* ---- ダーク ---- */
@media (prefers-color-scheme: dark) {
@layer theme {
${followOs}
}
}
@layer theme {
${forced}
}
/* data-theme="light" は color-scheme を宣言しないと、OS がダークのときに select の選択肢リスト等のブラウザ描画が暗くなる。 */
@layer theme {
:root[data-theme="light"] {
  color-scheme: light;
}
}
`;
}

/* ダークの値は darkCss の :root の定義から取る。そこで定義し直さないトークンは、ライトと同じ値のまま使われる。 */
function darkTokenMap(t) {
  const bg = bgDarkScale(t), root = darkCss(t).split('\n}')[0];
  const map = {};
  for (const m of root.matchAll(/(--[a-z0-9-]+): ([^;]+);/g)) map[m[1]] = m[2].replace(/var\(--sw-bg-dark-(\d)\)/, (_, n) => bg[n]);
  return map;
}

/* DADS の原色の名前と値。雛形の表のセルを、値に合う原色の名前で書くために使う。 */
const primitiveNames = t => {
  const list = [...KEY_STEPS.map(n => [`key-${n}`, t.tokens[`--color-key-${n}`]]), ...bgDarkScale(t).map((hex, n) => [`bg-dark-${n}`, hex])];
  for (const [k, v] of Object.entries(DADS)) {
    const m = k.match(/^--color-(?:neutral-(white|black)|neutral-solid-(gray-\d+)|primitive-([a-z]+-\d+))$/);
    if (m && HEX_RE.test(v)) list.push([m[1] || m[2] || m[3], upper(v)]);
  }
  return list;
};

/* default.md に値を差し込み、tokens.md の全体を作る。値が雛形の名前と同じなら雛形の書き方を残し、違えば合う原色の名前、無ければ HEX にする。
   対応表とコントラストの表は exportAppendix で別のファイルにする。ソフトの実装で tokens.md を読むときに要らず、量が多いため。 */
function exportMarkdown() {
  const dark = darkTokenMap(state), bg = bgDarkScale(state);
  const prims = primitiveNames(state), byName = Object.fromEntries(prims);
  const cell = (hex, current) => {
    const want = upper(hex), cur = current.match(/^`([a-z0-9-]+)`$/);
    if (cur && byName[cur[1]] === want) return current;
    const hit = prims.find(([, v]) => v === want);
    return hit ? `\`${hit[0]}\`` : `\`${want.toLowerCase()}\``;
  };
  const missing = [];
  let lines = B.tokensTemplate.replace(/^<!--[\s\S]*?-->\n\n?/m, '').split('\n');
  const editRow = (token, edit) => {
    const i = lines.findIndex(l => l.startsWith(`| \`${token}\` |`));
    if (i < 0) { missing.push(token); return; }
    const c = lines[i].split('|').map(x => x.trim());
    edit(c);
    lines[i] = c.join(' | ').trim();
  };
  for (const name of COLOR_NAMES) {
    const token = TOKENS_MD[name];
    if (!token || name.startsWith('--color-key-')) continue;
    editRow(token, c => { c[3] = cell(state.tokens[name], c[3]); c[4] = cell(dark[name] ?? state.tokens[name], c[4]); });
  }
  for (const name of ['--sw-radius-card', '--sw-radius-control', '--sw-radius-chip']) editRow(TOKENS_MD[name], c => { c[3] = String(state.tokens[name]); });
  editRow('bg-dark-gamma', c => { c[2] = `\`${state.tokens['--sw-bg-dark-gamma']}\``; });
  let md = lines.join('\n')
    .replace(/`key-(\d+)` \| `#[0-9a-fA-F]{6}`/g, (_, n) => `\`key-${n}\` | \`${state.tokens[`--color-key-${n}`].toLowerCase()}\``)
    .replace(/^(\| (\d) \| `bg-light-\d` \| `#[0-9a-f]{6}` \| `bg-dark-\d` \| )`#[0-9a-f]{6}`/gm, (_, head, n) => `${head}\`${bg[n].toLowerCase()}\``)
    .replace(/^(\| 4 \| \| \| `bg-dark-4` \| )`#[0-9a-f]{6}`/m, (_, head) => `${head}\`${bg[4].toLowerCase()}\``);
  if (missing.length) return `書き出せません。default.md に次のトークンの行がありません：${missing.join('、')}`;

  md = md.replace(/^date: .*$/m, `date: ${exportDate()}`)
    .replace(/^---\n\n/m, `---\n\n${generatedNote('[studio/default.md](studio/default.md) から')}\n\n`);
  return `${md.replace(/\n+$/, '')}\n`;
}

const exportDate = () => { const now = new Date(), pad = n => String(n).padStart(2, '0'); return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`; };
const generatedNote = from => `このファイルは Local Design Studio v${VERSION} が ${from}生成した（${new Date().toLocaleString('ja-JP')}、基にした DADS：${B.source.tag}、commit ${B.source.commit.slice(0, 7)}）。手で編集しない。`;

function exportAppendix() {
  const rows = contrastRows(state), darkRows = contrastRows(state, true), dark = darkTokenMap(state);
  const tokenRow = name => `| \`${name}\` | ${TOKENS_MD[name] ? `\`${TOKENS_MD[name]}\`` : '（定義なし）'} | \`${state.tokens[name]}\` | \`${dark[name] ?? state.tokens[name]}\` |`;
  const contrastTable = list => `| 由来 | 対象 | 状態 | 前景 | 背景 | 基準 | 比 | 結果 |
|---|---|---|---|---|---|---|---|
${list.map(r => `| ${ORIGINS[r.origin][0]} | ${r.g} | ${r.s} | \`${r.fg}\` | \`${r.bg}\` | ${r.kind === 'text' ? '文字' : '非テキスト'} ${r.min}:1 | ${r.ratio.toFixed(2)}:1 | ${r.pass ? '✓ 合格' : '✕ 不足'} |`).join('\n')}`;
  const dadsNames = DADS_COLOR_GROUPS.flatMap(g => g[2]).map(f => f[0]);
  const extNames = [...NUM_SPECS.map(s => s[0]), ...EXT_COLOR_GROUPS.flatMap(g => g[2]).map(f => f[0])];
  const diff = diffEntries();
  return `---
title: "UIガイドライン：デザイントークン（付録）"
date: ${exportDate()}
---

${generatedNote('[tokens.md](tokens.md) と同じ値から')}

ツールの CSS 変数とトークンの対応、およびツールが測ったコントラスト比である。値を調整するときに使う。ソフトの実装では読まなくてよい。

## DADS のトークン

| CSS 変数 | トークン | ライト | ダーク |
|---|---|---|---|
${dadsNames.map(tokenRow).join('\n')}

書体：${state.font} ／ エレベーション：${state.elevation} ／ 調整層：${state.adjust ? '適用' : '不適用'}

## 独自拡張のトークン

| CSS 変数 | トークン | ライト | ダーク |
|---|---|---|---|
${extNames.map(tokenRow).join('\n')}

## DADS 既定との差分（${diff.length} 件）

${diff.length ? diff.map(c => `- \`${c.name}\`：\`${c.from}\` → \`${c.to}\``).join('\n') : 'なし'}

## コントラスト（状態別・ライト）

${contrastTable(rows)}

## コントラスト（状態別・ダーク）

${contrastTable(darkRows)}

## 出典

${ATTRIB}
https://github.com/${B.source.repository}
`;
}

const EXPORTS = {
  json: { text: () => JSON.stringify(exportObject(), null, 2), file: 'design-system.json', type: 'application/json', hint: '読込で元に戻せます。' },
  theme: { text: exportThemeText, file: 'theme.css', type: 'text/css', hint: 'DADS のコードに触れず、トークンの値だけを差し替える CSS です。' },
  extension: { text: exportExtensionText, file: 'extension.css', type: 'text/css', hint: '独自拡張のトークン、DADS への調整、独自の部品の CSS です。JavaScript と HTML は studio/extension/ を参照してください。' },
  web: { text: exportWebText, file: 'design-system.css', type: 'text/css', hint: 'CSS 一式にダークを加えた、Web アプリで読み込む CSS です。DADS のライセンス文を含みます。使い方は implementation/web.md に記します。' },
  bundle: { text: exportBundleText, file: 'design-system.css', type: 'text/css', hint: 'DADS、調整、独自拡張、テーマを順序付きのカスケードレイヤーにまとめた CSS です。DADS のライセンス文を含みます。' },
  md: { text: exportMarkdown, file: 'tokens.md', type: 'text/markdown', hint: 'default.md に今の値を差し込んだ tokens.md です。local-design-system/ に置きます。付録も書き出し、併せて置きます。' },
  mdAppendix: { text: exportAppendix, file: 'tokens-appendix.md', type: 'text/markdown', hint: 'ツールの変数との対応表とコントラストの表です。tokens.md と併せて local-design-system/ に置きます。' }
};
let expFmt = 'json';
function renderExport() { $('#expText').value = EXPORTS[expFmt].text(); $('#expHint').textContent = EXPORTS[expFmt].hint; }

async function copyText(text, ta) {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  try { ta.focus(); ta.select(); return document.execCommand('copy'); } catch { return false; }
}
function download(text, filename, type) {
  const blob = new Blob([text], { type: `${type};charset=utf-8` }), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---- 読込 ---- */
function tryImport(text) {
  const list = $('#impErrors'), notes = $('#impNotes');
  list.innerHTML = ''; notes.textContent = '';
  let parsed;
  try { parsed = JSON.parse(text); } catch (e) { list.innerHTML = `<li>JSON として解釈できません：${esc(e.message)}</li>`; return; }
  const r = validate(parsed);
  if (r.errors) { list.innerHTML = r.errors.map(x => `<li>${esc(x)}</li>`).join(''); return; }
  state = r.value; syncEditor(); update();
  $('#dlgImport').close();
  toast(['読み込みました。', ...(r.notes || [])].join(' '));
}

/* ---- ダイアログ共通 ---- */
function openModal(dlg, opener) {
  dlg._opener = opener || document.activeElement;
  dlg.showModal();
  const f = dlg.querySelector('[autofocus]'); if (f) f.focus();
}
function bindReturnFocus(dlg) { dlg.addEventListener('close', () => { const o = dlg._opener; if (o && document.contains(o)) o.focus(); }); }

/* ---- 初期化 ---- */
const radioOption = (name, value, label, checked) => `<label class="ui-rg__option"><input class="ui-rg__input" type="radio" name="${name}" value="${esc(value)}"${checked ? ' checked' : ''}><span class="ui-rg__label">${esc(label)}</span></label>`;

function init() {
  buildEditor();
  $('#catOptions').innerHTML = radioOption('cat', 'all', 'すべて', true) + B.categories.map(c => radioOption('cat', c, c, false)).join('');
  $('#licenseText').textContent = B.license;

  const raw = storage.get();
  if (raw) {
    let restored = false;
    try { const r = validate(JSON.parse(raw)); if (r.value) { state = r.value; restored = true; } } catch {}
    if (!restored) toast('保存データが不正なため初期値で開始しました。');
  }
  setStorageStatus();
  syncEditor();

  const cards = buildCards();

  /* 比較：左は DADS 既定で固定する。テーマも調整層も当てないことで、右との差がそのまま独自の変更点になる。 */
  const makeCompareFrame = (host, opts, title) => {
    const frame = document.createElement('iframe');
    frame.className = 'ui-frame'; frame.title = title;
    host.appendChild(frame);
    mountFrame(frame, B.compare, opts);
  };
  makeCompareFrame($('#compareBase'), { baseline: true }, '比較：DADS 既定');
  makeCompareFrame($('#compareCurrent'), {}, '比較：現在値');

  update();

  $('#sysName').addEventListener('input', e => {
    const v = e.target.value;
    if (!v.trim()) { $('#sysName-err').textContent = 'システム名を入力してください。'; return; }
    $('#sysName-err').textContent = ''; state.name = v; update();
  });
  $$('input[name="font"]').forEach(r => r.addEventListener('change', () => { state.font = r.value; update(); }));
  $$('input[name="elevation"]').forEach(r => r.addEventListener('change', () => { state.elevation = r.value; update(); }));
  $('#toggleAdjust').addEventListener('change', e => { state.adjust = e.target.checked; update(); });
  $('#preset').addEventListener('change', e => {
    const key = e.target.value; if (!key) return;
    const name = state.name;
    state = PRESETS[key](); state.name = name; syncEditor(); update();
    toast(`プリセット「${e.target.selectedOptions[0].textContent}」を適用しました。`);
    e.target.value = '';
  });

  /* キーカラーの生成 */
  const syncBase = v => { $('#keyBase').value = v; $('#keyBasePick').value = v; };
  $('#keyBasePick').addEventListener('input', e => { syncBase(upper(e.target.value)); $('#keyBase-err').textContent = ''; });
  $('#keyBase').addEventListener('input', e => { if (HEX_RE.test(e.target.value.trim())) { $('#keyBasePick').value = e.target.value.trim(); $('#keyBase-err').textContent = ''; } });
  $('#keyGenerate').addEventListener('click', () => {
    let v = $('#keyBase').value.trim(); if (/^[0-9A-Fa-f]{6}$/.test(v)) v = '#' + v;
    if (!HEX_RE.test(v)) { $('#keyBase-err').textContent = '#RRGGBB 形式（例：#7F6DF2）で入力してください。'; return; }
    setKeySteps(generateKeyScale(upper(v)));
    syncEditor(); syncBase(upper(v)); update();
    toast('キーカラーの 13 段階を生成しました。');
  });

  /* 検索・絞り込み */
  let cat = 'all', origin = 'all';
  const filter = () => {
    const q = $('#search').value.trim().toLowerCase(); let n = 0;
    const visibleByGroup = new Map();
    for (const c of cards) {
      const show = (cat === 'all' || c.el.dataset.cat === cat) && (origin === 'all' || c.el.dataset.origin === origin) && (!q || q.split(/\s+/).every(w => c.text.includes(w)));
      c.el.hidden = !show; if (show) n++;
      visibleByGroup.set(c.group, (visibleByGroup.get(c.group) || 0) + (show ? 1 : 0));
    }
    visibleByGroup.forEach((count, group) => { group.hidden = !count; });
    $('#emptyMsg').hidden = n > 0;
  };
  $('#search').addEventListener('input', filter);
  $('#catSeg').addEventListener('change', e => { cat = e.target.value; filter(); });
  $('#originSeg').addEventListener('change', e => { origin = e.target.value; filter(); });
  $('#toggleCompare').addEventListener('change', e => { $('#compareSection').hidden = !e.target.checked; });
  /* ダークの値は編集できない。キーカラーの段階と DADS の原色から決まるため、ここでは切り替えだけを行う。 */
  $('#modeSeg').addEventListener('change', e => { mode = e.target.value; liveFrames.forEach(applyThemeTo); renderContrast(); });
  $('#widthSeg').addEventListener('change', e => {
    $$('.ui-frame', $('#cards')).forEach(f => { f.style.width = e.target.value ? `${e.target.value}px` : ''; });
  });

  /* ツール：読込 */
  const imp = $('#dlgImport'); bindReturnFocus(imp);
  $('#btnImport').addEventListener('click', e => {
    $('#impErrors').innerHTML = ''; $('#impNotes').textContent = ''; $('#impText').value = ''; $('#impFile').value = '';
    openModal(imp, e.currentTarget); $('#impFile').focus();
  });
  $('#impCancel').addEventListener('click', () => imp.close());
  $('#impApply').addEventListener('click', () => {
    const t = $('#impText').value.trim();
    if (!t) { $('#impErrors').innerHTML = '<li>JSON を貼り付けるか、ファイルを選択してください。</li>'; return; }
    tryImport(t);
  });
  $('#impFile').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    if (f.size > 1024 * 1024) { $('#impErrors').innerHTML = '<li>ファイルが大きすぎます（1MB まで）。</li>'; return; }
    const rd = new FileReader();
    rd.onload = () => { $('#impText').value = String(rd.result); tryImport(String(rd.result)); };
    rd.onerror = () => { $('#impErrors').innerHTML = '<li>ファイルを読み込めませんでした。</li>'; };
    rd.readAsText(f);
  });

  /* ツール：リセット */
  const rst = $('#dlgReset'); bindReturnFocus(rst);
  $('#btnReset').addEventListener('click', e => { rst.returnValue = ''; openModal(rst, e.currentTarget); });
  rst.addEventListener('close', () => { if (rst.returnValue === 'reset') { state = clone(INITIAL); syncEditor(); update(); toast('初期値に戻しました。'); } });

  /* ツール：エクスポート */
  const exp = $('#dlgExport'); bindReturnFocus(exp);
  $('#btnExport').addEventListener('click', e => { $('#expMsg').textContent = ''; renderExport(); openModal(exp, e.currentTarget); $('#expSeg input:checked').focus(); });
  $('#expSeg').addEventListener('change', e => {
    expFmt = e.target.value; $('#expMsg').textContent = ''; renderExport();
  });
  $('#expClose').addEventListener('click', () => exp.close());
  $('#expCopy').addEventListener('click', async () => {
    const ok = await copyText($('#expText').value, $('#expText'));
    $('#expMsg').textContent = ok ? '✓ コピーしました。' : '✕ コピーできませんでした。テキストを選択して手動でコピーしてください。';
  });
  $('#expDownload').addEventListener('click', () => {
    const x = EXPORTS[expFmt];
    download(x.text(), x.file, x.type);
    $('#expMsg').textContent = `✓ ${x.file} をダウンロードしました。`;
  });
}

init();
})();
