// [data-js-chart] の中の表を読み、グラフを描く。値の出どころを表だけにし、グラフと表の食い違いを防ぐ。
// 系列の色は表の data-series で決まる。並べ替えや非表示（hidden）で、残りの系列の色は変わらない。

const el = (name, attrs = {}, ...children) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined) node.setAttribute(k, v);
  node.append(...children);
  return node;
};
const text = (x, y, content, attrs = {}) => el('text', { x, y, class: 'sw-chart__text', ...attrs }, ...[content].flat());
const number = (value, unit) => [el('tspan', { class: 'sw-chart__number' }, value), el('tspan', { class: 'sw-chart__unit' }, unit)];
const toNumber = (s) => Number(s.replace(/[−–]/g, '-').replace(/[^\d.-]/g, ''));
const digits = (s) => s.match(/[−-]?[\d,.]+/)?.[0] ?? '';
const sum = (list) => list.reduce((a, b) => a + b, 0);

function read(root) {
  const table = root.querySelector('table');
  const cells = (row) => [...row.cells].filter((c) => !c.hidden);
  const rows = [...table.tBodies[0].rows].filter((r) => !r.hidden).map((r) => {
    const [name, ...values] = cells(r).map((c) => c.textContent.trim());
    return { name, values, series: r.dataset.series };
  });
  const columns = cells(table.tHead.rows[0]).slice(1).map((c) => ({ name: c.textContent.trim(), series: c.dataset.series }));
  const foot = table.tFoot?.rows[0];
  return { rows, columns, foot: foot && cells(foot).map((c) => c.textContent.trim()), unit: root.dataset.unit ?? '' };
}

/** 重なる文字を上下へ均等に離す。items の y を書き換える */
function spread(items, gap, lo, hi) {
  items.sort((a, b) => a.y - b.y);
  for (let n = 0; n < 300; n++) {
    for (let i = 1; i < items.length; i++) {
      const over = gap - (items[i].y - items[i - 1].y);
      if (over > 0) { items[i - 1].y -= over / 2; items[i].y += over / 2; }
    }
    for (const it of items) it.y = Math.min(hi, Math.max(lo, it.y));
  }
}

/** 印の形も系列ごとに決める。色を見分けられなくても、線の先でどの系列か分かる */
function mark(series, x, y, r) {
  const at = (points) => `M${points.map(([a, b]) => `${x + a * r} ${y + b * r}`).join('L')}Z`;
  const shapes = {
    2: [[-5, -5], [5, -5], [5, 5], [-5, 5]],
    3: [[0, -7], [6.5, 5], [-6.5, 5]],
    4: [[0, -7], [7, 0], [0, 7], [-7, 0]],
    5: [[0, 7], [6.5, -5], [-6.5, -5]],
    6: [[-2, -7], [2, -7], [2, -2], [7, -2], [7, 2], [2, 2], [2, 7], [-2, 7], [-2, 2], [-7, 2], [-7, -2], [-2, -2]],
    7: [[-6, -3.5], [0, -7], [6, -3.5], [6, 3.5], [0, 7], [-6, 3.5]],
  };
  const common = { class: 'sw-chart__mark', 'data-series': series };
  return shapes[series] ? el('path', { d: at(shapes[series]), ...common }) : el('circle', { cx: x, cy: y, r: 5.5 * r, ...common });
}

const svg = (w, h) => el('svg', { class: 'sw-chart__svg', width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true' });

function donut({ rows, unit }, w, r, root) {
  const values = rows.map((d) => toNumber(d.values[0]));
  const total = sum(values);
  const narrow = w < 460 * r;
  const size = (narrow ? 24 : 32) * r;
  const outer = Math.min(140 * r, (w - (narrow ? 176 : 230) * r) / 2);
  const inner = outer * 0.76;
  const pad = (narrow ? 92 : 76) * r;
  const [cx, h] = [w / 2, 2 * (outer + pad)];
  const cy = h / 2;
  const out = svg(w, h);
  const at = (radius, t) => [cx + radius * Math.sin(t), cy - radius * Math.cos(t)];
  const sides = [[], []];
  let from = 0;
  rows.forEach((d, i) => {
    const to = from + (values[i] / total) * 2 * Math.PI;
    const mid = (from + to) / 2;
    // 隣の扇との間に、置いた面の色のすき間を空ける
    const cut = (radius) => Math.min(r / radius, (to - from) / 3);
    const [a, b] = [cut(outer), cut(inner)];
    const large = +(to - from > Math.PI);
    out.append(el('path', {
      class: 'sw-chart__fill', 'data-series': d.series,
      d: `M${at(outer, from + a)}A${outer} ${outer} 0 ${large} 1 ${at(outer, to - a)}L${at(inner, to - b)}A${inner} ${inner} 0 ${large} 0 ${at(inner, from + b)}Z`,
    }));
    const y = at(outer + (narrow ? 26 : 34) * r, mid)[1];
    sides[+(mid > Math.PI)].push({ d, share: (values[i] / total) * 100, mid, y, wanted: y });
    from = to;
  });
  const box = size + (narrow ? 22 : 28) * r;
  sides.forEach((list, side) => {
    const dir = side ? -1 : 1;
    spread(list, box, box / 2, h - box / 2);
    for (const it of list) {
      const near = Math.max(0, Math.abs(it.y - cy) - box / 2 + 6 * r);
      const clear = outer + 14 * r;
      const x = cx + dir * Math.max(Math.sqrt(Math.max(0, clear ** 2 - near ** 2)), Math.abs(clear * Math.sin(it.mid)) * 0.9, 6 * r);
      const width = Math.max(it.d.name.length * 14 * r, size * 1.7);
      const top = it.y - box / 2;
      if (Math.abs(it.wanted - it.y) > 14 * r) out.append(el('path', { class: 'sw-chart__leader', d: `M${at(outer + 3 * r, it.mid)}L${x - dir * 2 * r} ${top + 10 * r}` }));
      out.append(
        text(x + (dir * width) / 2, top + 14 * r, it.d.name, { 'text-anchor': 'middle' }),
        text(x + (dir * width) / 2, top + 16 * r + size, number(it.share < 0.5 ? '1未満' : Math.round(it.share), '%'), { 'text-anchor': 'middle', 'data-size': narrow ? 'md' : 'lg' }),
      );
    }
  });
  // 名前が片側に寄ると上下が大きく空くため、描いたところだけを残す
  const tops = sides.flat().map((it) => it.y - box / 2);
  const above = Math.min(cy - outer, ...tops) - 4 * r;
  const height = Math.max(cy + outer, ...tops.map((t) => t + box)) + 4 * r - above;
  out.setAttribute('height', height);
  out.setAttribute('viewBox', `0 ${above} ${w} ${height}`);
  const { period = '', title = '' } = root.dataset;
  const shown = total.toLocaleString();
  const low = (narrow ? 26 : 36) * r;
  // 桁の多い合計は、輪に重ならないよう小さくする
  const fits = (shown.length * (narrow ? 11 : 14) + unit.length * 14) * r < 2 * Math.sqrt(inner ** 2 - low ** 2);
  out.append(
    text(cx, cy - (narrow ? 22 : 30) * r, period, { 'text-anchor': 'middle', 'data-quiet': '' }),
    text(cx, cy, title, { 'text-anchor': 'middle', 'data-strong': '' }),
    text(cx, cy + low, number(shown, unit), { 'text-anchor': 'middle', 'data-size': fits ? (narrow ? undefined : 'md') : narrow ? 'sm' : undefined }),
  );
  return out;
}

/** 目盛りの上端と間隔。0 から始め、切りのよい数で 3〜5 本にする */
function scale(max) {
  const power = 10 ** Math.floor(Math.log10(max));
  const step = [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5].map((n) => n * power).find((n) => max / n <= 5);
  return { step, top: Math.ceil(max / step) * step };
}

// 軸の端から先に、飛び出した棒を伸ばす長さ
const BEYOND = 48;

/** 飛び出した値を除いた最大値。除くのは残りの最大の 2 倍を超える値だけで、できるだけ少なくし、全体の 3 分の 1 までとする。無ければ、すべての値の最大 */
function limit(values, least = 0) {
  const sorted = [...values].sort((a, b) => b - a);
  for (let k = 1; k <= Math.floor(sorted.length / 3); k++) {
    const rest = Math.max(sorted[k], least);
    if (rest > 0 && sorted[k - 1] > rest * 2) return rest;
  }
  return Math.max(sorted[0], least);
}

/** 軸の端より上に空ける高さ。省略した棒があれば、伸ばす分と、段をずらして書く値の分を足す */
const headroom = (cuts) => (cuts ? BEYOND + 32 + (cuts > 1 ? 22 * Math.min(cuts, 3) : 0) : 30);

/** 省略の波線。(x, y) を中心に棒を横切り、棒の途中を置いた面の色で切り離す */
function wave(x, y, width, r, upright) {
  const half = width / 2 + 6 * r;
  const curve = (dy) => `${-half} ${dy}q${half / 2} ${-7 * r} ${half} 0t${half} 0`;
  const gap = 3 * r;
  return el('g', { transform: `translate(${x} ${y})${upright ? ' rotate(90)' : ''}` },
    el('path', { class: 'sw-chart__break', d: `M${curve(-gap)}L${half} ${gap}q${-half / 2} ${7 * r} ${-half} 0t${-half} 0Z` }),
    el('path', { class: 'sw-chart__wave', d: `M${curve(-gap)}M${curve(gap)}` }));
}

/** 省略した棒の値は、軸から読めないので必ず書く。隣と重なるときは上の段にずらす */
function cutLabels(out, items, r) {
  const ends = [];
  for (const it of items) {
    const width = it.shown.length * 11 * r;
    let level = 0;
    while (ends[level] > it.x - width / 2) level++;
    ends[level] = it.x + width / 2 + 4 * r;
    out.append(text(it.x, it.y - (8 + 22 * level) * r, number(it.shown, ''), { 'text-anchor': 'middle', 'data-halo': '' }));
  }
}

function frame(data, w, h, r, max, right, slots, cuts = 0) {
  const out = svg(w, h);
  const { step, top } = scale(max);
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const names = ticks.map((v) => v.toLocaleString());
  const left = (Math.max(...names.map((n) => n.length)) * 8.5 + 12) * r;
  const [head, foot] = [headroom(cuts) * r, 30 * r];
  // 軸の端を超える値は、その棒の合計（peak）が BEYOND の長さに収まるよう縮めて置く
  const y = (v, peak) => (v > top ? head - (BEYOND * r * (Math.min(v, peak) - top)) / (peak - top) : head + (h - head - foot) * (1 - v / top));
  const count = data.rows.length;
  const x = slots ? (i) => left + ((w - left - right) * (i + 0.5)) / count : (i) => left + 8 * r + ((w - left - right - 8 * r) * i) / Math.max(1, count - 1);
  out.append(text(0, head - 18 * r, data.unit, { 'data-quiet': '' }));
  ticks.forEach((v, i) => out.append(
    el('line', { class: v ? 'sw-chart__grid' : 'sw-chart__axis', x1: left, x2: w - right, y1: y(v), y2: y(v) }),
    text(left - 8 * r, y(v) + 5 * r, names[i], { 'text-anchor': 'end', 'data-quiet': '', 'data-tick': '' }),
  ));
  const wide = Math.max(...data.rows.map((d) => d.name.length)) * 14 * r;
  const every = Math.max(1, Math.ceil(wide / ((w - left - right) / count)));
  data.rows.forEach((d, i) => {
    const last = i === count - 1;
    if ((count - 1 - i) % every === 0) out.append(text(x(i), h - 8 * r, d.name, { 'text-anchor': 'middle', [last ? 'data-strong' : 'data-quiet']: '' }));
  });
  return { out, x, y, left, top, breakAt: head - 15 * r };
}

function line(data, w, r) {
  const { rows, columns, unit } = data;
  const h = 320 * r;
  const lines = columns.map((c, k) => ({ ...c, values: rows.map((d) => toNumber(d.values[k])), shown: digits(rows.at(-1).values[k]) }));
  const right = (Math.max(...lines.map((l) => Math.max(l.name.length * 14, l.shown.length * 12 + unit.length * 14))) + 26) * r;
  const { out, x, y } = frame(data, w, h, r, Math.max(...lines.flatMap((l) => l.values)), right);
  const end = x(rows.length - 1);
  const labels = lines.map((l) => {
    out.append(el('path', { class: 'sw-chart__line', 'data-series': l.series, d: l.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('') }));
    return { ...l, y: y(l.values.at(-1)), at: y(l.values.at(-1)) };
  });
  for (const l of labels) if (l.series !== 'base') out.append(mark(l.series, end, l.at, r));
  spread(labels, 44 * r, 22 * r, h - 40 * r);
  for (const l of labels) {
    const quiet = l.series === 'base' ? '' : undefined;
    if (Math.abs(l.y - l.at) > 4 * r) out.append(el('path', { class: 'sw-chart__leader', d: `M${end + 10 * r} ${l.at}L${end + 18 * r} ${l.y}` }));
    out.append(text(end + 22 * r, l.y - 5 * r, l.name, { 'data-quiet': quiet }), text(end + 22 * r, l.y + 15 * r, number(l.shown, unit), { 'data-quiet': quiet }));
  }
  return out;
}

const cap = (x, y, w, h, r) => {
  const c = Math.min(4 * r, h);
  return `M${x} ${y + h}V${y + c}q0 ${-c} ${c} ${-c}H${x + w - c}q${c} 0 ${c} ${c}V${y + h}Z`;
};

function column(data, w, r) {
  const { rows, foot, unit } = data;
  const values = rows.map((d) => toNumber(d.values[0]));
  const right = foot ? 64 * r : 8 * r;
  const max = limit(values, foot ? toNumber(foot[1]) : 0);
  const cuts = values.filter((v) => v > max * 2).length;
  const h = (300 - 30 + headroom(cuts)) * r;
  const { out, x, y, left, top, breakAt } = frame(data, w, h, r, max * 1.1, right, true, cuts);
  const width = Math.min(24 * r, (x(1) - x(0)) * 0.62);
  values.forEach((v, i) => out.append(el('path', { class: 'sw-chart__fill', 'data-series': i === values.length - 1 ? 'total' : 'past', d: cap(x(i) - width / 2, y(v, v), width, y(0) - y(v, v), r) })));
  values.forEach((v, i) => { if (v > top) out.append(wave(x(i), breakAt, width, r)); });
  if (foot) {
    const at = y(toNumber(foot[1]));
    out.append(
      el('line', { class: 'sw-chart__reference', x1: left, x2: w - right, y1: at, y2: at }),
      text(w - right + 6 * r, at - 4 * r, foot[0]),
      text(w - right + 6 * r, at + 16 * r, number(digits(foot[1]), '')),
    );
  }
  const [end, final] = [values.length - 1, values.at(-1)];
  const cut = values.flatMap((v, i) => (v > top && i < end ? [{ x: x(i), y: y(v, v), shown: digits(rows[i].values[0]) }] : []));
  // 最後の棒の値は左へ伸びるため、省略した棒の値と重なるときは、その上の段に書く
  const over = final > top && cut.some((c) => x(end) - c.x < 110 * r) ? 22 * r * Math.min(cuts, 3) : 0;
  cutLabels(out, cut, r);
  out.append(text(x(end) + width / 2, y(final, final) - 8 * r - over, number(digits(rows.at(-1).values[0]), unit), { 'text-anchor': 'end', 'data-size': 'md', 'data-halo': '' }));
  return out;
}

function bar({ rows, unit }, w, r) {
  const values = rows.map((d) => toNumber(d.values[0]));
  const max = limit(values);
  const row = 40 * r;
  const out = svg(w, row * rows.length);
  const left = (Math.max(...rows.map((d) => d.name.length)) * 14 + 12) * r;
  const right = (Math.max(...rows.map((d) => digits(d.values[0]).length)) * 11 + unit.length * 14 + 12) * r;
  out.append(el('line', { class: 'sw-chart__axis', x1: left, x2: left, y1: 0, y2: row * rows.length }));
  const room = w - left - right;
  const full = Math.max(...values) > max ? room - BEYOND * r : room;
  rows.forEach((d, i) => {
    const cy = row * (i + 0.5);
    const length = values[i] > max ? room : Math.max(2 * r, (full * values[i]) / max);
    const c = Math.min(4 * r, length);
    out.append(
      text(left - 10 * r, cy + 5 * r, d.name, { 'text-anchor': 'end' }),
      el('path', { class: 'sw-chart__fill', 'data-series': d.series, d: `M${left} ${cy - 10 * r}h${length - c}q${c} 0 ${c} ${c}v${20 * r - 2 * c}q0 ${c} ${-c} ${c}H${left}Z` }),
      text(left + length + 8 * r, cy + 6 * r, number(digits(d.values[0]), unit)),
    );
    if (values[i] > max) out.append(wave(left + full + 18 * r, cy, 20 * r, r, true));
  });
  return out;
}

function stack(data, w, r) {
  const { rows, columns, unit } = data;
  const totals = rows.map((d) => sum(d.values.map(toNumber)));
  const right = (Math.max(...columns.map((c) => c.name.length)) * 14 + 22) * r;
  const max = limit(totals);
  const cuts = totals.filter((v) => v > max * 2).length;
  const h = (340 - 30 + headroom(cuts)) * r;
  const { out, x, y, top: axisTop, breakAt } = frame(data, w, h, r, max * 1.1, right, true, cuts);
  const cut = [];
  const width = Math.min(40 * r, (x(1) - x(0)) * 0.62);
  const last = rows.length - 1;
  const labels = [];
  rows.forEach((d, i) => {
    let below = 0;
    d.values.map(toNumber).forEach((v, k) => {
      const [top, bottom] = [y(below + v, totals[i]), y(below, totals[i])];
      const height = Math.max(r, bottom - top - 2 * r);
      const x0 = x(i) - width / 2;
      const common = { class: 'sw-chart__fill', 'data-series': columns[k].series };
      out.append(k === columns.length - 1 ? el('path', { ...common, d: cap(x0, top, width, height, r) }) : el('rect', { ...common, x: x0, y: top, width, height }));
      if (i === last) labels.push({ name: columns[k].name, y: top + height / 2, at: top + height / 2 });
      below += v;
    });
    const total = totals[i].toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    // 右には項目名が並ぶため、最後の合計は棒の右端で揃える
    const peak = y(below, below);
    if (below > axisTop) out.append(wave(x(i), breakAt, width, r));
    if (i === last) out.append(text(x(i) + width / 2, peak - 8 * r, number(total, unit), { 'text-anchor': 'end' }));
    else if (below > axisTop) cut.push({ x: x(i), y: peak, shown: total });
    else if (x(1) - x(0) >= 72 * r) out.append(text(x(i), peak - 8 * r, total, { 'text-anchor': 'middle' }));
  });
  cutLabels(out, cut, r);
  spread(labels, 19 * r, 12 * r, h - 34 * r);
  const edge = x(last) + width / 2;
  for (const l of labels) out.append(el('path', { class: 'sw-chart__leader', d: `M${edge + 2 * r} ${l.at}L${edge + 12 * r} ${l.y}` }), text(edge + 15 * r, l.y + 5 * r, l.name));
  return out;
}

const KINDS = { donut, line, column, bar, stack };

// これより狭いと、名前と値を重ねずに置けない
const MIN_WIDTH = 280;

export function mount(root) {
  const plot = root.querySelector('.sw-chart__plot');
  const details = root.querySelector('details');
  let last = '';
  const draw = (force) => {
    const w = root.clientWidth;
    const r = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
    if (!w || (!force && last === `${w} ${r}`)) return;
    last = `${w} ${r}`;
    const narrow = w < MIN_WIDTH * r;
    if (narrow && !plot.hidden && details) details.open = true;
    plot.hidden = narrow;
    if (narrow) return;
    plot.replaceChildren(KINDS[root.dataset.jsChart](read(root), w, r, root));
  };
  new ResizeObserver(() => draw(false)).observe(root);
  return { redraw: () => draw(true) };
}

document.querySelectorAll('[data-js-chart]').forEach(mount);
