// Traces the opening's name into outlines, so the 3D name can be drawn with walls that rise and sink.
// It renders the word in the site's own font and spacing at 2400px, follows the edge of the ink at
// half coverage, and writes the points in em to src/content/name-outlines.json.
// Run it when the name, the font, its weight or its width changes, with the preview server running:
//   node scripts/name-outlines.mjs [http://localhost:4173]
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const BASE = process.argv[2] || 'http://localhost:4173';
const NAME = 'Iliya Dinev';
const EM = 2400; // device pixels per em
const TOL = 0.0005; // em: the largest distance a dropped point may lie from the line that replaces it

const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 6400, height: 1500 }, deviceScaleFactor: 2 });
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
const boxes = await page.evaluate(
  async ([name, size]) => {
    document.body.innerHTML = `<div id="w" style="position:absolute;left:100px;top:100px;font:620 ${size}px/1 'Mona Sans Variable';font-stretch:var(--width-text);letter-spacing:-0.03em;white-space:nowrap;color:#000">${name}</div>`;
    document.documentElement.style.background = document.body.style.background = '#fff';
    await document.fonts.load(`620 40px 'Mona Sans Variable'`, name);
    await document.fonts.ready;
    await new Promise((r) => setTimeout(r, 400));
    const text = document.getElementById('w').firstChild;
    return [...name].map((ch, i) => {
      const r = document.createRange();
      r.setStart(text, i);
      r.setEnd(text, i + 1);
      const b = r.getBoundingClientRect();
      return { ch, x0: (b.left - 100) / size, x1: (b.right - 100) / size };
    });
  },
  [NAME, EM / 2]
);
const png = await page.screenshot({ clip: { x: 0, y: 0, width: 6400, height: 1500 } });
await browser.close();

const { data, info } = await sharp(png).greyscale().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;
const ink = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : 255 - data[y * W + x]);
const LEVEL = 127.5;

// Marching squares: every cell edge the outline crosses is a node, joined in order with ink on the left
const next = new Map();
const key = (a) => `${a[0]},${a[1]},${a[2]}`;
for (let y = -1; y < H; y++) {
  for (let x = -1; x < W; x++) {
    const c = [ink(x, y), ink(x + 1, y), ink(x + 1, y + 1), ink(x, y + 1)];
    const on = c.map((v) => v > LEVEL);
    if (on.every(Boolean) || !on.some(Boolean)) continue;
    // edges: 0 top, 1 right, 2 bottom, 3 left, named by the pixel they start at
    const e = [[x, y, 'h'], [x + 1, y, 'v'], [x, y + 1, 'h'], [x, y, 'v']];
    const ins = [];
    const outs = [];
    for (let i = 0; i < 4; i++) {
      const a = on[i];
      const b = on[(i + 1) % 4];
      if (a && !b) outs.push(e[i]);
      if (!a && b) ins.push(e[i]);
    }
    if (outs.length === 1) next.set(key(outs[0]), ins[0]);
    else outs.forEach((o, i) => next.set(key(o), ins[i]));
  }
}
const at = ([x, y, d]) => {
  const a = ink(x, y);
  const b = d === 'h' ? ink(x + 1, y) : ink(x, y + 1);
  const t = (LEVEL - a) / (b - a);
  // pixel centres sit at +0.5; back to em from the word's own corner
  return [((d === 'h' ? x + t : x) + 0.5 - 200) / EM, ((d === 'h' ? y : y + t) + 0.5 - 200) / EM];
};
const loops = [];
while (next.size) {
  const start = next.keys().next().value;
  const pts = [];
  let k = start;
  while (next.has(k)) {
    const n = next.get(k);
    next.delete(k);
    pts.push(at(n));
    k = key(n);
  }
  if (pts.length > 40) loops.push(pts);
}

function simplify(pts) {
  // split the closed loop at two far points, then Douglas-Peucker on each half
  let far = 0;
  let best = -1;
  pts.forEach((p, i) => {
    const d = Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]);
    if (d > best) [best, far] = [d, i];
  });
  const dp = (a) => {
    const [p, q] = [a[0], a[a.length - 1]];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-9;
    let m = 0;
    let mi = 0;
    for (let i = 1; i < a.length - 1; i++) {
      const d = Math.abs((q[0] - p[0]) * (p[1] - a[i][1]) - (p[0] - a[i][0]) * (q[1] - p[1])) / L;
      if (d > m) [m, mi] = [d, i];
    }
    return m <= TOL ? [p, q] : [...dp(a.slice(0, mi + 1)).slice(0, -1), ...dp(a.slice(mi))];
  };
  return [...dp(pts.slice(0, far + 1)).slice(0, -1), ...dp([...pts.slice(far), pts[0]]).slice(0, -1)];
}
const area = (p) => p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0) / 2;

const letters = boxes.filter((b) => b.ch.trim()).map((b) => ({ ch: b.ch, mid: (b.x0 + b.x1) / 2, loops: [] }));
for (const raw of loops) {
  const pts = simplify(raw);
  const xs = pts.map((p) => p[0]);
  const mid = (Math.min(...xs) + Math.max(...xs)) / 2;
  const owner = letters.reduce((a, b) => (Math.abs(b.mid - mid) < Math.abs(a.mid - mid) ? b : a));
  owner.loops.push(pts);
}
const width = boxes[boxes.length - 1].x1;
const out = {
  name: NAME,
  width: +width.toFixed(4),
  letters: letters.map((l) => ({ ch: l.ch, loops: l.loops.sort((a, b) => Math.abs(area(b)) - Math.abs(area(a))).map((p) => p.flatMap(([x, y]) => [+x.toFixed(4), +y.toFixed(4)])) })),
};
writeFileSync('src/content/name-outlines.json', JSON.stringify(out) + '\n');
console.log('width', out.width, out.letters.map((l) => `${l.ch}:${l.loops.map((p) => p.length / 2).join('+')}(${l.loops.map((p) => (area(Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i], p[2 * i + 1]])) > 0 ? '+' : '-')).join('')})`).join(' '));
