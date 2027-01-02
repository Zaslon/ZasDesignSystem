// 青以外のキーカラーのトークン集を作り、検査に合格したものだけを書き出す。
// 出力：../key-colors.md と ../web/key-colors/<id>.css
//
// CSS は ../web/design-system.css のテーマの層から、キーカラーに由来する値だけを抜き出して作る。
// 色の値で照合するため、キーカラーの段階と同じ値を別の意味で使うトークンを足すと、それも差し替わる。

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const at = (path) => resolve(root, '..', path);
const dadsCss = await readFile(resolve(root, 'dads/global.css'), 'utf8');
const webCss = await readFile(at('web/design-system.css'), 'utf8');

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200];
const primitive = (name) => {
  const hit = dadsCss.match(new RegExp(`--color-primitive-${name}: (#[0-9a-fA-F]{6});`));
  if (!hit) throw new Error(`DADS の原色に ${name} がありません。`);
  return hit[1].toUpperCase();
};

/* overrides の値は [ライト, ダーク] で、DADS の原色の名前。情報の色と訪問済みリンクは、キーカラーと紛れる組だけを替える。 */
const INFO_LIGHT_BLUE = {
  'color-notification-info': ['light-blue-900', 'light-blue-300'],
  'color-statusbar-highlight': ['light-blue-100', 'light-blue-1100'],
};
const SETS = [
  { id: 'teal', name: '青緑', hue: 200, overrides: INFO_LIGHT_BLUE },
  { id: 'azure', name: '空色', hue: 246, overrides: {} },
  { id: 'violet', name: '紫', hue: 300, overrides: {} },
  { id: 'berry', name: '赤紫', hue: 340, overrides: { ...INFO_LIGHT_BLUE, 'color-notification-info': ['light-blue-900', 'light-blue-200'], 'color-link-visited': ['purple-900', 'purple-300'] } },
];
const DEFAULT_ROLES = {
  'color-notification-info': ['cyan-900', 'cyan-300'],
  'color-statusbar-highlight': ['cyan-100', 'cyan-1100'],
  'color-link-visited': ['magenta-900', 'magenta-300'],
};

/* ---- 色計算 ---- */
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const linear = (hex) => [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
const toHex = (rgb) => `#${rgb.map((c) => Math.round(toGamma(Math.min(1, Math.max(0, c))) * 255).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const contrast = (a, b) => {
  const [x, y] = [luminance(linear(a)), luminance(linear(b))];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
function toOklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function fromOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
const inGamut = (rgb) => rgb.every((c) => c >= -1e-4 && c <= 1.0001);
function bisect(lo, hi, goesUp) {
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (goesUp(mid)) lo = mid; else hi = mid; }
  return lo;
}

/* tokens.md「キーカラー」の作り方。輝度を DADS の purple に揃えるため、役割の割り当てとコントラスト比が色相によらず保たれる。 */
function keyScale(hue) {
  const rad = (hue * Math.PI) / 180;
  const colorAt = (chroma, target) => {
    const lab = (L) => fromOklab([L, chroma * Math.cos(rad), chroma * Math.sin(rad)]);
    return lab(bisect(0, 1, (L) => luminance(lab(L)) < target));
  };
  return Object.fromEntries(STEPS.map((step) => {
    const ref = linear(primitive(`purple-${step}`));
    const [, a, b] = toOklab(ref);
    const target = luminance(ref);
    let chroma = Math.min(Math.hypot(a, b), 0.19);
    if (!inGamut(colorAt(chroma, target))) chroma = bisect(0, chroma, (c) => inGamut(colorAt(c, target)));
    return [step, toHex(colorAt(chroma, target))];
  }));
}

/* 色覚の変換は Machado, Oliveira, Fernandes（2009）の、最も強い場合の行列。リニア RGB に掛ける。 */
const VISION = {
  '一般': [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  '1 型': [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  '2 型': [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  '3 型': [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
function distance(a, b, vision) {
  const see = (hex) => toOklab(VISION[vision].map((row) => Math.min(1, Math.max(0, row.reduce((sum, v, i) => sum + v * linear(hex)[i], 0)))));
  const [x, y] = [see(a), see(b)];
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

/* ---- 検査 ---- */
const errors = [];
const BG = { light: ['#FFFFFF', '#F2F2F2'], dark: ['#181818', '#212121', '#2A2A2A', '#333333'] };
const WHITE = '#FFFFFF', BLACK = '#000000';

function checkContrast(set, key, role) {
  const rows = [
    ...[900, 1000, 1200].map((n) => [`ライトの塗り key-${n} の白文字`, WHITE, key[n], 4.5]),
    ...[600, 700, 800].map((n) => [`ダークの塗り key-${n} の白文字`, WHITE, key[n], 4.5]),
    ...BG.dark.slice(0, 2).map((bg) => [`ダークの塗り × ${bg}`, key[600], bg, 3]),
    ...[...BG.light, '#E6E6E6', key[100]].map((bg) => [`ライトのアクセント × ${bg}`, key[700], bg, 4.5]),
    ...[...BG.dark, '#3D3D3D', key[1000]].map((bg) => [`ダークのアクセント × ${bg}`, key[300], bg, 4.5]),
    ['ライトのリンクのホバー', key[600], WHITE, 4.5], ['ダークのリンクのホバー', key[200], BG.dark[0], 4.5],
    ['ライトの枠ボタンのホバー', key[1000], key[200], 4.5], ['ライトの枠ボタンの押下', key[1200], key[300], 4.5],
    ['ダークの枠ボタンのホバー', key[200], key[900], 4.5], ['ダークの枠ボタンの押下', key[100], key[800], 4.5],
    ['ライトの選択中の文字', BLACK, key[100], 4.5], ['ダークの選択中の文字', WHITE, key[1000], 4.5],
    ['下部アプリ通知の操作（ライト）', key[300], '#1A1A1A', 4.5], ['下部アプリ通知の操作（ダーク）', key[700], '#F2F2F2', 4.5],
    ['訪問済みリンク（ライト）', role('color-link-visited', 0), WHITE, 4.5], ['訪問済みリンク（ダーク）', role('color-link-visited', 1), BG.dark[0], 4.5],
    ['情報の強調の文字（ライト）', BLACK, role('color-statusbar-highlight', 0), 4.5], ['情報の強調の文字（ダーク）', WHITE, role('color-statusbar-highlight', 1), 4.5],
    ...[BG.light[1], role('color-statusbar-highlight', 0)].map((bg) => ['情報のアイコン（ライト）', role('color-notification-info', 0), bg, 3]),
    ...[BG.dark[1], role('color-statusbar-highlight', 1)].map((bg) => ['情報のアイコン（ダーク）', role('color-notification-info', 1), bg, 3]),
  ];
  for (const [label, fg, bg, min] of rows) {
    const ratio = contrast(fg, bg);
    if (ratio < min) errors.push(`${set.name}：${label}（${fg} × ${bg}）のコントラスト比が ${ratio.toFixed(2)} で、${min} に届きません。`);
  }
}

/* 下限は [1 型と 2 型を含む, 3 型]。エラーと警告は押し違いにつながるため、グラフの系列と同じ 8 とする。
 * 成功と情報は、アイコンと文言を必ず併記する（rules.md「色だけで情報を表さない」）ため、下限を緩める。 */
const FLOORS = { 'エラー・警告ボタン': 8, '警告': 8, '成功': 6, '情報': 6 };
function measure(key, role) {
  const pairs = {
    'エラー・警告ボタン': [[key[700], 'red-900'], [key[900], 'red-900'], [key[300], 'red-300'], [key[600], 'red-800']],
    '警告': [[key[700], 'yellow-1000'], [key[900], 'yellow-900'], [key[300], 'yellow-300'], [key[600], 'yellow-900']],
    '成功': [[key[700], 'green-900'], [key[900], 'green-800'], [key[300], 'green-300'], [key[600], 'green-800']],
    '情報': [[key[700], role('color-notification-info', 0)], [key[300], role('color-notification-info', 1)]],
  };
  return Object.fromEntries(Object.entries(pairs).map(([label, list]) => [label, Object.fromEntries(
    Object.keys(VISION).map((vision) => [vision, Math.min(...list.map(([a, b]) => distance(a, b.startsWith('#') ? b : primitive(b), vision)))]),
  )]));
}

/* ---- CSS ---- */
const themeStart = webCss.indexOf('/* ---- テーマ ---- */');
if (themeStart < 0) throw new Error('web/design-system.css に「テーマ」の区切りがありません。');
const themeCss = webCss.slice(themeStart).replace(/\/\*[\s\S]*?\*\//g, '');
const blue = Object.fromEntries(STEPS.map((n) => [n, themeCss.match(new RegExp(`--color-key-${n}: (#[0-9a-fA-F]{6});`))[1].toUpperCase()]));
const stepOf = Object.fromEntries(STEPS.map((n) => [blue[n], n]));

function parse(css) {
  const top = { children: [] }, stack = [top];
  let text = '';
  for (const c of css) {
    if (c === '{') { const node = { head: text.trim(), children: [] }; stack.at(-1).children.push(node); stack.push(node); text = ''; }
    else if (c === '}') { if (text.trim()) stack.at(-1).children.push({ decl: text.trim() }); stack.pop(); text = ''; }
    else if (c === ';') { if (text.trim()) stack.at(-1).children.push({ decl: text.trim() }); text = ''; }
    else text += c;
  }
  if (stack.length !== 1) throw new Error('web/design-system.css の括弧が対応していません。');
  return top.children;
}
const themeTree = parse(themeCss);

function overrideCss(set, key) {
  const swap = (decl) => {
    const [, name, value] = decl.match(/^([\w-]+)\s*:\s*([\s\S]+)$/);
    const token = name.replace(/^--sw-/, '');
    if (set.overrides[token]) {
      const [light, dark] = DEFAULT_ROLES[token].map(primitive);
      if (value.toUpperCase() !== light && value.toUpperCase() !== dark) throw new Error(`web/design-system.css の ${name} が想定と異なります：${value}`);
      return `${name}: ${primitive(set.overrides[token][value.toUpperCase() === light ? 0 : 1])};`;
    }
    const step = stepOf[value.toUpperCase()];
    return step ? `${name}: ${key[step]};` : null;
  };
  const print = (nodes, indent) => nodes.flatMap((node) => {
    if (node.decl) { const line = swap(node.decl); return line ? [indent + line] : []; }
    const inner = print(node.children, `${indent}  `);
    return inner.length ? [`${indent}${node.head.replace(/\s*\n\s*/g, `\n${indent}`)} {`, ...inner, `${indent}}`] : [];
  });
  return `/*
 * キーカラー「${set.name}」。studio/key-colors.mjs の生成物で、手で編集しない。
 * design-system.css の後、high-contrast.css の前に読み込む。
 */
${print(themeTree, '').join('\n')}
`;
}

/* ---- 書き出し ---- */
if (JSON.stringify(keyScale(268.04)) !== JSON.stringify(blue)) errors.push('青の段階を計算で再現できません。tokens.md の作り方か、web/design-system.css のキーカラーが変わっています。');

const results = SETS.map((set) => {
  const key = keyScale(set.hue);
  const role = (token, mode) => primitive((set.overrides[token] ?? DEFAULT_ROLES[token])[mode]);
  checkContrast(set, key, role);
  const distances = measure(key, role);
  for (const [label, floor] of Object.entries(FLOORS)) {
    for (const vision of ['一般', '1 型', '2 型']) {
      if (distances[label][vision] < floor) errors.push(`${set.name}：${label}との色の差が ${vision}で ${distances[label][vision].toFixed(1)} で、${floor} に届きません。`);
    }
  }
  return { set, key, distances };
});

if (errors.length) {
  console.error(`検査に合格しません（${errors.length} 件）:\n${errors.map((e) => `- ${e}`).join('\n')}`);
  process.exit(1);
}

const code = (text) => `\`${text}\``;
const setSection = ({ set, key }) => {
  const rows = Array.from({ length: 7 }, (_, i) => {
    const [a, b] = [STEPS[i], STEPS[i + 7]];
    return `| ${code(`key-${a}`)} | ${code(key[a].toLowerCase())} | ${b ? `${code(`key-${b}`)} | ${code(key[b].toLowerCase())}` : '|'} |`;
  });
  const overrides = Object.entries(set.overrides).map(([token, [light, dark]]) => `| ${code(token)} | ${code(light)} ${code(primitive(light).toLowerCase())} | ${code(dark)} ${code(primitive(dark).toLowerCase())} |`);
  return `### ${set.name}（${set.id}）

色相（OKLCH）は ${set.hue}。Web は [web/key-colors/${set.id}.css](web/key-colors/${set.id}.css) を使う。

| トークン | 値 | トークン | 値 |
|---|---|---|---|
${rows.join('\n')}

${overrides.length ? `次の役割も合わせて差し替える。

| トークン | ライト | ダーク |
|---|---|---|
${overrides.join('\n')}` : '役割の差し替えは無い。'}
`;
};
const blueRole = (token, mode) => primitive(DEFAULT_ROLES[token][mode]);
const distanceRows = [{ set: { name: '青（既定）' }, distances: measure(blue, blueRole) }, ...results].map(({ set, distances }) => (
  `| ${set.name} | ${Object.keys(FLOORS).map((label) => `${Math.min(...['一般', '1 型', '2 型'].map((v) => distances[label][v])).toFixed(1)} / ${distances[label]['3 型'].toFixed(1)}`).join(' | ')} |`
));

const now = new Date(), pad = (n) => String(n).padStart(2, '0');
const markdown = `---
title: "UIガイドライン：キーカラーのトークン集"
date: ${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}
---

このファイルは [studio/key-colors.mjs](studio/key-colors.mjs) が生成した。手で編集しない。

[tokens.md](tokens.md) のキーカラー（青）と入れ替えて使うトークン集である。どの色にするかは [rules.md](../rules.md)「キーカラーをソフトごとに選ぶ」に従って決める。ここに無いトークンは tokens.md の値のままとし、役割の割り当ても変えない。

## 使い方

- Web：\`web/key-colors/\` の CSS を 1 つ選び、design-system.css の後、high-contrast.css の前に読み込む。
- Android、WPF：tokens.md の \`key-*\` を下の値に読み替え、差し替える役割があればその値も使う。

## トークン集

${results.map(setSection).join('\n')}
情報の色を替えるのは、青緑ではシアンがキーカラーと同じ色に、赤紫では 2 型の色覚でシアンがキーカラーと同じ灰色に見えるため。赤紫で訪問済みのリンクを替えるのは、赤紫のままでは未訪問と見分けられないため。

## 値の決め方

段階の作り方は tokens.md「キーカラー」と同じで、色相だけを変える。各段階の輝度が青と同じため、コントラスト比もほぼ同じになる。

キーカラーと意味色の差を、一般の色覚と、1 型・2 型・3 型の色覚（最も強い場合）に変換した色で測る。値は OKLab の距離の 100 倍で、文字（\`key-700\`、\`key-300\`）と塗り（\`key-900\`、\`key-600\`）の、ライトとダークを通した最小値である。左が一般・1 型・2 型、右が 3 型。

| キーカラー | ${Object.entries(FLOORS).map(([label, floor]) => `${label}（${floor} 以上）`).join(' | ')} |
|---|${Object.keys(FLOORS).map(() => '---').join('|')}|
${distanceRows.join('\n')}

- 下限は一般・1 型・2 型に適用する。3 型は人数がごく少なく、下限を課すと青も外れるため、値を示すだけとする。
- 成功と情報の下限を低くするのは、アイコンと文言を併記するため（[rules.md](../rules.md)「色だけで情報を表さない」）。
- 青緑は 1 型・2 型、赤紫は 2 型の色覚で灰色に近く見える。意味色とは見分けられるが、色の印象は伝わらない。1 型・2 型の色覚でも色みを残したい場合は、青、空色、紫から選ぶ。
- 赤、橙、茶、黄、緑は用意しない。1 型・2 型の色覚でエラーの赤と見分けにくく、緑は成功、黄と橙は警告の色とも重なるため。
- 無彩色は用意しない。ダークで主ボタンがグレーの塗りと、選択中の文字が補足説明と同じ色になるため。
`;

await mkdir(at('web/key-colors'), { recursive: true });
for (const { set, key } of results) await writeFile(at(`web/key-colors/${set.id}.css`), overrideCss(set, key));
await writeFile(at('key-colors.md'), markdown);
console.log(`検査に合格し、key-colors.md と web/key-colors/ の ${results.length} 件を生成しました。`);
