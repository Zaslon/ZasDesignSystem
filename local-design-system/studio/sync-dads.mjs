// catalog.mjs が必要とする DADS のファイルを、固定したコミットから dads/ へ取得する。
// build.mjs が SOURCE.json のハッシュと照合するため、dads/ を手で編集するとビルドが失敗する。

import { createHash } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DADS_CARDS, DADS_SOURCE } from './catalog.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'dads');
const rawBase = `https://raw.githubusercontent.com/${DADS_SOURCE.repository}/${DADS_SOURCE.commit}/`;

async function download(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} の取得に失敗しました（HTTP ${res.status}）`);
  return Buffer.from(await res.arrayBuffer());
}

// 見本が読み込むファイルを HTML から辿る。リポジトリ外の参照（フォント、ポリフィル）は取得しない。
function localReferences(html) {
  const refs = [];
  for (const m of html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)) refs.push(m[1]);
  for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) refs.push(m[1]);
  for (const m of html.matchAll(/<(?:img|source)\b[^>]*?\bsrc="([^"]+)"/g)) refs.push(m[1]);
  for (const m of html.matchAll(/\bsrcset="([^"]+)"/g)) {
    refs.push(...m[1].split(',').map((part) => part.trim().split(/\s+/)[0]));
  }
  return refs.filter((ref) => !/^(https?:|data:)/.test(ref));
}

const files = new Map();

async function fetchRepoFile(repoPath) {
  if (files.has(repoPath)) return files.get(repoPath);
  const body = await download(rawBase + repoPath);
  files.set(repoPath, body);
  return body;
}

await fetchRepoFile('LICENSE');
await fetchRepoFile('src/global.css');

for (const card of DADS_CARDS) {
  for (const example of card.examples) {
    const repoPath = `src/components/${card.dir}/${example}.html`;
    const html = (await fetchRepoFile(repoPath)).toString('utf8');
    for (const ref of localReferences(html)) {
      await fetchRepoFile(posix.normalize(posix.join(posix.dirname(repoPath), ref)));
    }
  }
}

// 各コンポーネントの Storybook ページの ID は索引でしか確定できない（表記に全角記号が混じる）。
const index = JSON.parse((await download(DADS_SOURCE.storybookIndex)).toString('utf8'));
const storybook = {};
for (const entry of Object.values(index.entries)) {
  const m = entry.type === 'docs' && entry.importPath?.match(/^\.\/src\/components\/([^/]+)\//);
  if (m) storybook[m[1]] = entry.id;
}

await rm(outDir, { recursive: true, force: true });
const hashes = {};
for (const [repoPath, body] of [...files].sort(([a], [b]) => a.localeCompare(b))) {
  const localPath = repoPath.replace(/^src\//, '');
  const target = join(outDir, localPath);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, body);
  hashes[localPath] = createHash('sha256').update(body).digest('hex');
}

await writeFile(
  join(outDir, 'SOURCE.json'),
  `${JSON.stringify({ ...DADS_SOURCE, license: 'MIT', storybook, files: hashes }, null, 2)}\n`,
);
console.log(`dads/ に ${files.size} ファイルを取得しました（${DADS_SOURCE.tag}）。`);
