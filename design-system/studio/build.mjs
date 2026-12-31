// 分離の規則を検査してから、見本とツールを 1 つの HTML にまとめる。
// 1 ファイルにするのは file:// で開いたときに CSS の読み取りとモジュールの読み込みが制限されるため。

import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, posix, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, DADS_CARDS, DADS_ICON_SWAPS, DADS_SCRIPT_ICON_SWAPS, EXTENSION_CARDS, PATTERN_CARDS, VERSION } from './catalog.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const outFile = resolve(root, '..', 'design-studio.html');
const toKey = (absPath) => relative(root, absPath).split(sep).join('/');

const textCache = new Map();
async function readText(key) {
  if (!textCache.has(key)) textCache.set(key, await readFile(join(root, key), 'utf8'));
  return textCache.get(key);
}

async function walk(dir) {
  const entries = await readdir(join(root, dir), { withFileTypes: true });
  const nested = await Promise.all(entries.map((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`])));
  return nested.flat();
}

const errors = [];

/* ---- 検査 1：dads/ は原本のまま ---- */
const source = JSON.parse(await readText('dads/SOURCE.json'));
for (const [path, expected] of Object.entries(source.files)) {
  const actual = createHash('sha256').update(await readFile(join(root, 'dads', path))).digest('hex');
  if (actual !== expected) errors.push(`dads/${path} が原本と異なります。変更は extension/ に書いてください。`);
}
const unknownInDads = (await walk('dads')).filter((p) => p !== 'dads/SOURCE.json' && !source.files[p.slice('dads/'.length)]);
for (const p of unknownInDads) errors.push(`${p} は原本にありません。独自のファイルは extension/ に置いてください。`);

/* ---- 検査 2：独自拡張は DADS の部品に触らない ---- */
const globalCss = await readText('dads/global.css');
const dadsDeclared = new Set([...globalCss.matchAll(/^\s*(--[a-z0-9-]+):/gm)].map((m) => m[1]));
const swTokens = await readText('extension/tokens.css');
const swDeclared = new Set([...swTokens.matchAll(/^\s*(--sw-[a-z0-9-]+):/gm)].map((m) => m[1]));
// .dads-button がノティフィケーションバナー向けに公開している差し替え口。
const buttonHooks = /^--button-(color|hover-color|active-color|outline-hover-bg-color|outline-active-bg-color)$/;

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const extensionFiles = await walk('extension');
for (const key of extensionFiles.filter((p) => p.endsWith('.css'))) {
  const css = stripComments(await readText(key));
  const isAdjustment = key === 'extension/adjustments.css';

  for (const m of css.matchAll(/(--[a-zA-Z0-9-_]+)\s*:/g)) {
    const name = m[1];
    if (!(name.startsWith('--sw-') && key === 'extension/tokens.css') && !name.startsWith('--_') && !buttonHooks.test(name)) {
      errors.push(`${key}: ${name} は定義できません（--sw-* は tokens.css のみ、部品内は --_*）。`);
    }
  }
  for (const m of css.matchAll(/var\((--[a-zA-Z0-9-_]+)/g)) {
    const name = m[1];
    if (!name.startsWith('--_') && !dadsDeclared.has(name) && !swDeclared.has(name)) errors.push(`${key}: ${name} はどこにも定義されていません。`);
  }

  if (isAdjustment) {
    for (const m of css.matchAll(/([^{}]+)\{(?=([^{}]*))/g)) {
      const selector = m[1].trim();
      if (selector.startsWith('@') || selector === 'html') continue;
      // 角の形は部品ではなく全体の規則のため、全要素への指定を許す。ほかの宣言は混ぜさせない。
      if (selector.replace(/\s+/g, '') === '*,::before,::after' && m[2].trim() === 'corner-shape: squircle;') continue;
      for (const part of selector.split(',')) {
        // フォーカス表示も全体の規則のため、部品を指さない指定を許す。
        if (part.trim() === ':focus-visible') continue;
        if (!/\.dads-|:where\(a\)/.test(part)) errors.push(`${key}: 「${part.trim()}」は DADS の部品を指していません。新しい部品は components/ に置いてください。`);
      }
    }
  } else if (key === 'extension/tokens.css') {
    // 面の段階で値が変わるトークン（color-hover-background）は、面を塗る DADS の部品に代入する。DADS の指定は変えないため許す。
    for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/\.dads-/.test(m[1])) continue;
      const others = m[2].split(';').map((d) => d.trim()).filter((d) => d && !d.startsWith('--sw-'));
      if (others.length) errors.push(`${key}: 「${m[1].trim()}」で ${others.join('、')} を指定しています。tokens.css から DADS の部品に指定できるのは --sw-* の代入だけです。`);
    }
  } else if (/\.dads-/.test(css)) {
    errors.push(`${key}: .dads-* を指定しています。DADS の部品の上書きは adjustments.css にだけ書けます。`);
  }
}
/* ---- 検査：DADS の円と長丸は、調整層が全体に指定する超楕円から戻す ---- */
{
  const adjust = stripComments(await readText('extension/adjustments.css'));
  const roundSelectors = new Set(
    [...adjust.matchAll(/([^{}]+)\{[^{}]*corner-shape:\s*round/g)].flatMap((m) => m[1].split(',').map((s) => s.trim())),
  );
  for (const key of (await walk('dads')).filter((p) => p.endsWith('.css'))) {
    for (const m of stripComments(await readText(key)).matchAll(/([^{}]+)\{[^{}]*border-radius:\s*(?:50%|51%|calc\(9999\b)/g)) {
      for (const part of m[1].split(',')) {
        // 状態や親の条件を除いた、形を持つ要素のクラス名で照合する。
        const cls = part.match(/\.dads-[\w-]+(?=[^.]*$)/)?.[0];
        const pseudo = part.match(/(::(?:before|after))\s*$/)?.[1] ?? '';
        if (cls && !roundSelectors.has(cls + pseudo)) errors.push(`${key}: 「${part.trim()}」は円です。adjustments.css で ${cls + pseudo} を corner-shape: round に戻してください。`);
      }
    }
  }
}

/* ---- 検査：DADS の黄のフォーカス表示は、調整層が 1 色の枠に置き換える ---- */
{
  const adjust = stripComments(await readText('extension/adjustments.css'));
  const focusParts = [...adjust.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap((m) => m[1].split(',').map((s) => [s.trim(), m[2]]));
  const covered = (part, declaration) => {
    const target = part.trim().split(/[\s>+~]+(?![^(]*\))/).at(-1), cls = target.match(/\.dads-[\w-]+/)?.[0] ?? part.match(/\.dads-[\w-]+/)[0];
    return focusParts.some(([selector, body]) => body.includes(declaration) && /:focus/.test(selector) && new RegExp(`${cls.replace('.', '\\.')}(?![\\w-])`).test(selector));
  };
  for (const key of (await walk('dads/components')).filter((p) => p.endsWith('.css'))) {
    for (const m of stripComments(await readText(key)).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/yellow-300/.test(m[2])) continue;
      for (const part of m[1].split(',').map((s) => s.trim()).filter((s) => /:focus/.test(s))) {
        if (/background(-color)?:\s*var\(--color-primitive-yellow-300\)/.test(m[2]) && !covered(part, 'background-color: transparent')) {
          errors.push(`${key}: 「${part}」はフォーカス中の背景が黄です。adjustments.css で通常の背景に戻してください。`);
        }
        // :focus-visible の要素自身に付く枠は、adjustments.css の全体への指定が届く。
        if (/outline:|box-shadow:/.test(m[2]) && !/:focus-visible$/.test(part) && !covered(part, 'var(--sw-color-focus)')) {
          errors.push(`${key}: 「${part}」のフォーカスの枠が黄と黒のままです。adjustments.css で --sw-color-focus にしてください。`);
        }
      }
    }
  }
  for (const key of extensionFiles.filter((p) => p.startsWith('extension/components/') && p.endsWith('.css'))) {
    for (const m of stripComments(await readText(key)).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (/:focus/.test(m[1]) && /yellow-300|outline:[^;]*--color-neutral-black/.test(m[2])) errors.push(`${key}: 「${m[1].trim()}」のフォーカスの枠は --sw-color-focus で描いてください。`);
    }
  }
}

for (const key of extensionFiles.filter((p) => p.startsWith('extension/patterns/') && p.endsWith('.css'))) {
  errors.push(`${key}: パターンは独自の CSS を持てません。必要なら components/ に部品を作ってください。`);
}

/* ---- 見本の読み取り ---- */
// 同じ画像を見本の中で何度も使うため、本体には 1 つだけ持ち、見本には asset:<パス> の印を書く。tool.js が表示時に差し替える。
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const assets = {};
async function dataUri(key) {
  if (!assets[key]) {
    const mime = MIME[posix.extname(key)];
    if (!mime) throw new Error(`未対応の画像形式です: ${key}`);
    assets[key] = `data:${mime};base64,${(await readFile(join(root, key))).toString('base64')}`;
  }
  return `asset:${key}`;
}

const usedCss = new Set();
const usedJs = new Set();

/* ---- アイコン：DADS の見本のアイコンを ../icons/svg/ の Material Symbols に差し替える。dads/ は原本のまま残す ---- */
const MATERIAL_VIEWBOX = '0 -960 960 960';
const iconDir = resolve(root, '..', 'icons', 'svg');
const iconPaths = new Map();
async function iconPath(name) {
  if (!iconPaths.has(name)) iconPaths.set(name, (await readFile(join(iconDir, `${name}.svg`), 'utf8')).match(/\sd="([^"]+)"/)[1]);
  return iconPaths.get(name);
}
const isProgress = (attrs) => /class="[^"]*dads-progress-indicator__/.test(attrs);

async function swapIcons(key, body) {
  let out = '', last = 0;
  for (const m of body.matchAll(/<svg\b([^>]*)>[\s\S]*?<\/svg>/g)) {
    out += body.slice(last, m.index);
    last = m.index + m[0].length;
    const attrs = m[1];
    if (isProgress(attrs)) { out += m[0]; continue; }
    const hits = DADS_ICON_SWAPS.filter((s) => m[0].includes(s.find));
    if (hits.length !== 1) {
      errors.push(`${key}: catalog.mjs の DADS_ICON_SWAPS で差し替え先が決まりません（${hits.length} 件該当）：${m[0].replace(/\s+/g, ' ').slice(0, 100)}`);
      out += m[0];
      continue;
    }
    const { icon, size } = hits[0];
    let viewBox = MATERIAL_VIEWBOX;
    if (size) {
      const span = 960 * Number(attrs.match(/\swidth="(\d+)"/)[1]) / size, pad = (span - 960) / 2;
      viewBox = `${-pad} ${-960 - pad} ${span} ${span}`;
    }
    const kept = attrs.replace(/\s(?:viewBox|viewbox|fill|stroke|stroke-width)="[^"]*"/g, '');
    out += `<svg${kept} viewBox="${viewBox}" fill="currentcolor"><path d="${await iconPath(icon)}"/></svg>`;
  }
  return out + body.slice(last);
}

/* 図形をスクリプトから書き込む見本がある。<svg> だけを差し替えると、状態が変わったときに DADS の図形へ戻る。 */
async function swapScriptIcons(key, script) {
  const left = DADS_SCRIPT_ICON_SWAPS.reduce((rest, { path }) => rest.replaceAll(path, ''), script).match(/['"`]M[0-9.]+[ ,LlHhVvCcZz-][^'"`]{8,}['"`]/);
  if (left) errors.push(`${key}: スクリプトに DADS の図形が残っています。catalog.mjs の DADS_SCRIPT_ICON_SWAPS に加えてください：${left[0].slice(0, 60)}`);
  for (const { path, icon } of DADS_SCRIPT_ICON_SWAPS) script = script.replaceAll(path, await iconPath(icon));
  return script;
}

/* 独自の見本は差し替えずに書く。図形を描く要素は、Material Symbols の枠を持つ svg か symbol の中に置く。グラフは chart.js が描くため、見本の HTML に図形は現れない。 */
function checkMaterialIcons(key, body) {
  for (const m of body.matchAll(/<(?:path|circle|rect|line|polyline|polygon|ellipse)\b/g)) {
    const before = body.slice(0, m.index);
    const open = [...before.matchAll(/<(svg|symbol)\b([^>]*)>/g)].at(-1);
    if (open && (isProgress(open[2]) || open[2].includes(`viewBox="${MATERIAL_VIEWBOX}"`))) continue;
    errors.push(`${key}: Material Symbols でないアイコンがあります。../icons/svg/ のものを使ってください。`);
    return;
  }
}

async function readExample(key, { stripAutoOpen = false, swap = false } = {}) {
  const text = await readText(key);
  const base = posix.dirname(key);
  const resolveRef = (ref) => posix.normalize(posix.join(base, ref));
  const head = text.match(/<head>([\s\S]*?)<\/head>/)?.[1] ?? '';
  let body = text.match(/<body([^>]*)>([\s\S]*)<\/body>/)?.[2] ?? '';
  const bodyAttrs = text.match(/<body([^>]*)>/)?.[1] ?? '';

  const css = [...head.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((ref) => !/^https?:/.test(ref))
    .map(resolveRef);

  const js = [];
  const inline = [];
  const collectScripts = (source) => source.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/g, (_, attrs, code) => {
    const src = attrs.match(/\bsrc="([^"]+)"/)?.[1];
    // 外部のポリフィルは読み込まない。ツールは通信なしで動かす。
    if (src) { if (!/^https?:/.test(src)) js.push(resolveRef(src)); return ''; }
    // DADS の見本には単体で開いたときにダイアログを自動で開くものがあり、カード内ではフォーカスを奪ってしまう。
    if (stripAutoOpen && /^\s*window\[[^\]]+\]\.showModal\(\);\s*$/.test(code)) return '';
    inline.push(`<script${attrs}>${code}</script>`);
    return '';
  });
  collectScripts(head);
  body = collectScripts(body);
  if (swap) {
    body = await swapIcons(key, body);
    for (const [i, script] of inline.entries()) inline[i] = await swapScriptIcons(key, script);
  } else checkMaterialIcons(key, body);

  for (const m of [...body.matchAll(/\bsrc="([^"]+)"/g)]) {
    if (/^(https?:|data:)/.test(m[1])) continue;
    body = body.replaceAll(`src="${m[1]}"`, `src="${await dataUri(resolveRef(m[1]))}"`);
  }
  for (const m of [...body.matchAll(/\bsrcset="([^"]+)"/g)]) {
    const parts = await Promise.all(m[1].split(',').map(async (part) => {
      const [ref, descriptor] = part.trim().split(/\s+/);
      return `${await dataUri(resolveRef(ref))}${descriptor ? ` ${descriptor}` : ''}`;
    }));
    body = body.replaceAll(`srcset="${m[1]}"`, `srcset="${parts.join(', ')}"`);
  }

  for (const path of css) {
    usedCss.add(path);
    if (!/^(dads|extension)\//.test(path)) errors.push(`${key}: ${path} は dads/ と extension/ の外にあります。`);
  }
  for (const path of js) usedJs.add(path);

  const rawTitle = text.match(/<title>(.*?)<\/title>/)?.[1] ?? '';
  return { source: key, label: rawTitle.split('｜')[0], css, js, inline: inline.join('\n'), bodyAttrs, body };
}

// カードが実際に参照する編集可能トークンを CSS から求める。手で列挙すると部品の更新で古くなる。
async function usedTokens(examples) {
  const names = new Set();
  for (const example of examples) {
    for (const path of example.css) {
      if (path === 'dads/global.css' || path === 'extension/tokens.css' || path === 'extension/adjustments.css') continue;
      const css = await readText(path);
      for (const m of css.matchAll(/var\((--(?:color-key|color-semantic|elevation|font-family|sw)-[a-z0-9-]*)/g)) {
        names.add(m[1].replace(/^--color-key-\d+$/, '--color-key-*').replace(/^--elevation-\d+$/, '--elevation-*'));
      }
    }
  }
  return [...names].sort();
}

const cards = [];

for (const card of DADS_CARDS) {
  const examples = await Promise.all(card.examples.map((name) => readExample(`dads/components/${card.dir}/${name}.html`, { stripAutoOpen: true, swap: true })));
  const storybookId = source.storybook[card.dir];
  if (!storybookId) errors.push(`${card.dir}: Storybook のページが索引にありません。`);
  cards.push({
    id: `dads-${card.dir}`,
    origin: 'dads',
    title: card.title,
    cat: card.cat,
    note: card.note,
    wide: card.wide ?? false,
    keywords: card.keywords ?? '',
    minHeight: card.minHeight ?? 0,
    tokens: await usedTokens(examples),
    refs: [
      { label: 'HTML 実装例', href: `https://design.digital.go.jp/dads/html/?path=/docs/${encodeURIComponent(storybookId)}` },
      card.spec && { label: '仕様', href: `https://design.digital.go.jp/dads/components/${card.spec}/` },
      card.foundation && { label: '仕様', href: `https://design.digital.go.jp/dads/foundations/${card.foundation}/` },
    ].filter(Boolean),
    examples,
  });
}

for (const card of PATTERN_CARDS) {
  const examples = [await readExample(`extension/patterns/${card.file}.html`)];
  cards.push({
    id: `pattern-${card.file}`,
    origin: 'pattern',
    title: card.title,
    cat: card.cat,
    wide: card.wide ?? false,
    keywords: card.keywords ?? '',
    minHeight: card.minHeight ?? 0,
    forceStates: card.forceStates ?? false,
    tokens: await usedTokens(examples),
    refs: card.refs.map((dir) => ({
      label: DADS_CARDS.find((c) => c.dir === dir).title,
      href: `https://design.digital.go.jp/dads/html/?path=/docs/${encodeURIComponent(source.storybook[dir])}`,
    })),
    examples,
  });
}

for (const card of EXTENSION_CARDS) {
  const examples = [await readExample(`extension/components/${card.dir}/${card.file}.html`)];
  cards.push({
    id: `ext-${card.file}`,
    origin: 'extension',
    title: card.title,
    cat: card.cat,
    note: card.note,
    wide: card.wide ?? false,
    keywords: card.keywords ?? '',
    minHeight: card.minHeight ?? 0,
    tokens: await usedTokens(examples),
    refs: [],
    examples,
  });
}

/* ---- 検査 3：見本が参照するファイルが揃っており、外部から読み込まない ---- */
for (const card of cards) {
  if (!CATEGORIES.includes(card.cat)) errors.push(`${card.id}: カテゴリ「${card.cat}」は CATEGORIES にありません。`);
  for (const example of card.examples) {
    for (const path of [...example.css, ...example.js]) {
      if (!textCache.has(path)) {
        try { await readText(path); } catch { errors.push(`${example.source}: ${path} がありません。`); }
      }
    }
    if (/\bhttps?:\/\/[^"]+\.(?:css|js)"/.test(example.inline)) errors.push(`${example.source}: 外部のファイルを読み込んでいます。`);
  }
}

if (errors.length) {
  console.error(`分離の規則に反しています（${errors.length} 件）:\n${errors.map((e) => `- ${e}`).join('\n')}`);
  process.exit(1);
}

/* ---- DADS 既定値の解決 ---- */
const dadsValues = {};
for (const m of globalCss.matchAll(/^\s*(--[a-z0-9-]+):\s*([\s\S]*?);/gm)) dadsValues[m[1]] = m[2].replace(/\s+/g, ' ').trim();
const resolveValue = (value) => {
  const ref = value.match(/^var\((--[a-z0-9-]+)\)$/);
  return ref ? resolveValue(dadsValues[ref[1]]) : value;
};
const dadsResolved = Object.fromEntries(Object.entries(dadsValues).map(([k, v]) => [k, resolveValue(v)]));

/* ---- 束ねる ---- */
const files = {};
for (const path of new Set([...usedCss, ...usedJs, 'dads/global.css', 'extension/tokens.css', 'extension/adjustments.css'])) {
  files[path] = await readText(path);
}
const extensionComponentCss = extensionFiles.filter((p) => p.startsWith('extension/components/') && p.endsWith('.css')).sort();
for (const path of extensionComponentCss) files[path] = await readText(path);

const bundle = {
  version: VERSION,
  source: { repository: source.repository, tag: source.tag, commit: source.commit, commitDate: source.commitDate },
  license: await readText('dads/LICENSE'),
  categories: CATEGORIES,
  dadsResolved,
  assets,
  extensionComponentCss,
  files,
  cards,
  tokensTemplate: await readText('default.md'),
};

const fill = (template, values) => template.replace(/\/\*__([A-Z_]+)__\*\//g, (_, name) => values[name]);
const html = fill(await readText('tool/shell.html'), {
  VERSION,
  UI_CSS: await readText('tool/ui.css'),
  TOOL_JS: await readText('tool/tool.js'),
  // <script> 内の JSON に </script> が現れないよう、< をすべて逃がす。
  BUNDLE: JSON.stringify(bundle).replace(/</g, '\\u003c'),
  COMMIT: source.commit,
  COMMIT_DATE: source.commitDate,
  TAG: source.tag,
});
await writeFile(outFile, html);

console.log(`検査に合格し、${toKey(outFile)} を生成しました（${Math.round(html.length / 1024)} KB、カード ${cards.length} 枚）。`);
