// svg/ を原本として、android/ と wpf/ を生成する。icons フォルダで node build.mjs を実行する。
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const SIZE = 24;

const icons = readdirSync(join(root, 'svg'))
  .filter((file) => file.endsWith('.svg'))
  .sort()
  .map((file) => {
    const text = readFileSync(join(root, 'svg', file), 'utf8');
    const [minX, minY, width, height] = text.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    return {
      name: basename(file, '.svg'),
      comment: text.match(/<!-- (.*?) -->/)[1],
      minX, minY, width, height,
      d: text.match(/\sd="([^"]+)"/)[1],
      evenOdd: /fill-rule="evenodd"/.test(text),
    };
  });

rmSync(join(root, 'android'), { recursive: true, force: true });
rmSync(join(root, 'wpf'), { recursive: true, force: true });
mkdirSync(join(root, 'android'));
mkdirSync(join(root, 'wpf'));

for (const icon of icons) {
  // VectorDrawable のビューポートは原点から始まるため、負の座標を持つ viewBox は group で平行移動する。
  // fillColor の黒は仮の値で、Icon の tint や ImageView の app:tint が描画時に上書きする。
  const fillType = icon.evenOdd ? '\n        android:fillType="evenOdd"' : '';
  writeFileSync(join(root, 'android', `${icon.name}.xml`), `<?xml version="1.0" encoding="utf-8"?>
<!-- ${icon.comment} -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="${SIZE}dp"
    android:height="${SIZE}dp"
    android:viewportWidth="${icon.width}"
    android:viewportHeight="${icon.height}">
  <group android:translateX="${-icon.minX}" android:translateY="${-icon.minY}">
    <path
        android:fillColor="#FF000000"${fillType}
        android:pathData="${icon.d}"/>
  </group>
</vector>
`);
}

// SVG の既定は Nonzero だが、PathGeometry の既定は EvenOdd なので、常に明示する。
const geometries = icons.map((icon) => {
  const scale = SIZE / icon.width;
  const key = `Icon_${icon.name}`;
  return `  <!-- ${icon.comment} -->
  <PathGeometry x:Key="${key}" FillRule="${icon.evenOdd ? 'EvenOdd' : 'Nonzero'}" Transform="${scale},0,0,${scale},${-icon.minX * scale},${-icon.minY * scale}" Figures="${icon.d}"/>`;
}).join('\n');

writeFileSync(join(root, 'wpf', 'Icons.xaml'), `<ResourceDictionary xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
                    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">
${geometries}
</ResourceDictionary>
`);

// 一覧の定義（icons.json）と svg/ が食い違ったまま配布されないよう、ここで止める。
const catalog = JSON.parse(readFileSync(join(root, 'icons.json'), 'utf8'));
const defined = new Set(catalog.map((entry) => entry.name));
const present = new Set(icons.map((icon) => icon.name));
const mismatch = [
  ...[...present].filter((name) => !defined.has(name)).map((name) => `icons.json に無い: ${name}`),
  ...[...defined].filter((name) => !present.has(name)).map((name) => `svg/ に無い: ${name}`),
];
if (mismatch.length) {
  console.error(mismatch.join('\n'));
  process.exit(1);
}

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const cards = catalog.map((entry) => {
  const svg = readFileSync(join(root, 'svg', `${entry.name}.svg`), 'utf8').replace(/<!--.*?-->\s*/s, '');
  return `<tr>
  <td class="light">${svg}</td>
  <td class="dark">${svg}</td>
  <td><code>${entry.name}</code></td>
  <td>${escapeHtml(entry.term)}</td>
  <td>${escapeHtml(entry.source)}</td>
  <td><a href="svg/${entry.name}.svg">svg</a> <a href="android/${entry.name}.xml">android</a> <code>Icon_${entry.name}</code></td>
</tr>`;
}).join('\n');

// 色は currentColor のため、セルの color だけでライトとダークの見え方を確かめられる。
writeFileSync(join(root, 'index.html'), `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>定義済みアイコン一覧</title>
<style>
  body { font: 16px/1.5 sans-serif; margin: 16px; color: #000; background: #fff; }
  table { border-collapse: collapse; }
  th, td { border: 1px solid #767676; padding: 8px 12px; text-align: left; vertical-align: middle; }
  td svg { width: 32px; height: 32px; display: block; }
  td.light { background: #fff; color: #000; }
  td.dark { background: #000; color: #fff; }
</style>
</head>
<body>
<h1>定義済みアイコン一覧</h1>
<p>このファイルは build.mjs が生成する。直接編集しない。定義は icons.json、使い方は <a href="README.md">README.md</a>。</p>
<table>
<thead><tr><th>ライト</th><th>ダーク</th><th>名前</th><th>用途</th><th>出所</th><th>ファイル・WPF のキー</th></tr></thead>
<tbody>
${cards}
</tbody>
</table>
</body>
</html>
`);

console.log(`${icons.length} 個のアイコンから android/、wpf/、index.html を生成しました。`);
