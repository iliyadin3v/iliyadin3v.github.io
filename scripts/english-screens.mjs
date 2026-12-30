// The phone screens and the map on plater.bg/en still carry some Bulgarian (table names, customer
// names, the currency, street names). This sets those labels in English, in the app's own font, size,
// weight, colour and position, and touches nothing else.
// In:  assets-src/plater-live-en/screens/*-780.webp and zones-light.webp, saved from plater.bg
// Out: assets-src/plater-live-en/screens/en/*.png, which scripts/capture-plater.mjs shows in the page
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const DIR = 'assets-src/plater-live-en/screens/';
const INTER = 'Inter';
const SEGOE = 'Segoe UI';

// rect: [x, y, width, height] around the old label. align: which edge of the old label stays put.
// probe: unchanged text in the same style, to measure size and weight from (the app's Bulgarian letter
// shapes differ from the font's default ones, so some old labels cannot be measured themselves).
const table = (n, x, y, w = 128) => ({ rect: [x, y, w, 44], from: `Маса ${n}`, to: `Table ${n}` });
const lev = (amount, x, y, w, digits) => ({ rect: [x, y, w, 32], from: `${amount} лв.`, to: `${amount} lv.`, align: 'right', sizes: [24, 24], weights: [400], probe: { rect: [digits, y + 2, 70, 28], from: amount } });
const levOnly = (x, y) => ({ rect: [x, y, 38, 32], from: 'лв.', to: 'lv.', font: SEGOE, strength: 0.75 });
const screens = {
  'mob-tables-en': [table(1, 92, 160), table(2, 470, 160), table(3, 92, 412), table(4, 470, 412), table(5, 92, 788), table(6, 470, 788)],
  'mob-queue-en': [table(4, 60, 243, 144)],
  'mob-kitchen-en': [
    { rect: [44, 394, 226, 36], from: 'Виктория Илиева', to: 'Viktoria Ilieva', kind: 'name', sizes: [24, 24], weights: [400] },
    { rect: [44, 894, 226, 36], from: 'Георги Димитров', to: 'Georgi Dimitrov', kind: 'name', sizes: [24, 24], weights: [400] },
    { rect: [758, 274, 22, 32], from: 'Маса 4', to: 'Table 4', kind: 'cut', cut: true, weights: [600, 700] },
  ],
  'tour-menu-en': [lev('25.23', 310, 776, 114, 314), lev('35.01', 243, 1108, 112, 247), lev('36.97', 246, 1470, 113, 249)],
  'tour-item-en': [lev('25.23', 628, 808, 114, 631), { rect: [150, 1596, 484, 44], from: 'Add to Order — 12.90 € / 25.23 лв.', to: 'Add to Order — 12.90 € / 25.23 lv.', align: 'center', sizes: [28, 28], weights: [600, 700], probe: { rect: [150, 1598, 172, 36], from: 'Add to Order' } }],
  'hero-online-orders-en': [levOnly(539, 488), levOnly(539, 756), levOnly(308, 1138), levOnly(320, 1258), levOnly(320, 1378),
    // half hidden under the Place Order button: taken out, the amount stays
    { rect: [676, 1665, 42, 20], from: 'лв.', to: '', kind: 'hidden', font: SEGOE }],
};

// The Bulgarian half of each street name on the map; the Latin half next to it stays.
const streets = [
  [[733, 43.7], [759.2, 30], [763.7, 37], [735.8, 50.3]],
  [[70, 266.7], [88.3, 229.2], [98, 235], [78.700, 271.700]],
  [[80, 282.500], [117.500, 217.500], [129.700, 223.300], [90.800, 289.200]],
  [[95.300, 697.500], [119.200, 644.200], [125.300, 647], [104.700, 703.700]],
  [[542, 637], [588, 605.300], [592.500, 610.800], [549.200, 644.200]],
  [[1226, 594], [1314, 594], [1314, 605.500], [1226, 605.500]],
  [[440.300, 906.700], [460.800, 841.700], [469.500, 844.200], [449.200, 913]],
  [[651.700, 854.200], [661.700, 854.200], [664.700, 910.800], [655, 911.700]],
];

const lum = (d, i) => 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
const read = async (src) => {
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { d: data, w: info.width, h: info.height };
};
const save = (img, file) => sharp(img.d, { raw: { width: img.w, height: img.h, channels: 3 } }).png().toFile(file);

// Paints the rect with the colours just outside its left and right edges; returns what was there as
// ink (0 to 1 per pixel) and the colour of the lettering.
function lift(img, [x, y, w, h]) {
  const { d, w: W } = img;
  const ink = new Float32Array(w * h);
  const edge = (X, Y) => [0, 1, 2].map((c) => { let s = 0; for (let k = -2; k <= 2; k++) s += d[((Y + k) * W + X) * 3 + c]; return s / 5; });
  const bg = [];
  for (let j = 0; j < h; j++) {
    const L = edge(x - 1, y + j);
    const R = x + w < W ? edge(x + w, y + j) : L;
    for (let i = 0; i < w; i++) bg.push([0, 1, 2].map((c) => L[c] + ((R[c] - L[c]) * i) / w));
  }
  const diffs = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = ((y + j) * W + x + i) * 3, b = bg[j * w + i];
    const v = Math.hypot(d[k] - b[0], d[k + 1] - b[1], d[k + 2] - b[2]);
    ink[j * w + i] = v;
    diffs.push([v, k]);
  }
  diffs.sort((a, b) => b[0] - a[0]);
  const top = diffs.slice(0, Math.max(6, Math.round(diffs.length * 0.012)));
  const colour = [0, 1, 2].map((c) => Math.round(top.reduce((s, [, k]) => s + d[k + c], 0) / top.length));
  const max = top[Math.floor(top.length / 2)][0];
  for (let i = 0; i < ink.length; i++) ink[i] = Math.min(1, ink[i] / max);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = ((y + j) * W + x + i) * 3;
    for (let c = 0; c < 3; c++) d[k + c] = Math.round(bg[j * w + i][c]);
  }
  return { ink, colour };
}

function box(ink, w, h) {
  let l = w, t = h, r = -1, b = -1, mass = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v = ink[j * w + i];
    if (v < 0.12) continue;
    mass += v;
    if (v < 0.35) continue;
    l = Math.min(l, i); r = Math.max(r, i); t = Math.min(t, j); b = Math.max(b, j);
  }
  return { l, t, r: r + 1, b: b + 1, w: r + 1 - l, h: b + 1 - t, mass };
}

const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 900, height: 200 } });
await page.setContent('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=block"><canvas id="c" width="700" height="120"></canvas>', { waitUntil: 'networkidle' });
await page.evaluate(() => Promise.all([400, 500, 600, 700].flatMap((w) => [document.fonts.load(`${w} 30px Inter`, 'Table'), document.fonts.load(`${w} 30px Inter`, 'Маса')])));

// In the page: draws a line of text at (20, 80) and measures it; finds the font whose Bulgarian
// matches the old labels of a group best; returns the new label as coverage, 0 to 255.
await page.evaluate(`window.box = ${box.toString()}`);
await page.evaluate(() => {
  const g = document.getElementById('c').getContext('2d', { willReadFrequently: true });
  window.draw = (text, font) => {
    g.canvas.lang = /[А-я]/.test(text) ? 'bg' : 'en';
    g.fillStyle = '#000'; g.fillRect(0, 0, 700, 120);
    g.font = font; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
    g.fillText(text, 20, 80);
    const d = g.getImageData(0, 0, 700, 120).data, o = new Float32Array(700 * 120);
    for (let i = 0; i < o.length; i++) o[i] = d[i * 4] / 255;
    return o;
  };
  window.match = (items, family, weights, [least, most]) => {
    let best = null;
    for (const weight of weights) for (let size = least; size <= most; size += 0.5) {
      const font = `${weight} ${size}px "${family}"`;
      const boxes = items.map((it) => box(draw(it.cut ? 'М' : it.say, font), 700, 120));
      const miss = items.reduce((sum, { seen: old, cut }, i) => {
        const b = boxes[i];
        return sum + (cut ? Math.abs(b.h - old.h) + (weight === 700 ? 0 : 0.1) : Math.abs(b.w - old.w) / old.w + Math.abs(b.h - old.h) / old.h + 0.5 * Math.abs(b.mass - old.mass) / old.mass);
      }, 0) / items.length;
      if (!best || miss < best.miss) best = { miss, font, boxes: items.map((it, i) => (it.probe ? box(draw(it.from.replace(/\s*лв\.$/, ''), font), 700, 120) : boxes[i])) };
    }
    return best;
  };
});

await mkdir(`${DIR}en`, { recursive: true });
for (const [name, labels] of Object.entries(screens)) {
  const img = await read(`${DIR}${name}-780.webp`);
  const found = labels.map((label) => {
    const probe = label.probe && box(lift({ ...img, d: Buffer.from(img.d) }, label.probe.rect).ink, label.probe.rect[2], label.probe.rect[3]);
    const { ink, colour } = lift(img, label.rect);
    const old = box(ink, label.rect[2], label.rect[3]);
    return { ...label, colour, old, seen: probe || old, say: label.probe?.from || label.from };
  });
  // labels of one kind (table names, prices) share one size and weight
  const kinds = Map.groupBy(found, (l) => l.kind || l.from.replace(/[\d.]+/g, '#'));
  for (const group of kinds.values()) {
    const best = await page.evaluate(([items, family, weights, sizes]) => match(items, family, weights, sizes), [group, group[0].font || INTER, group[0].weights || [400, 500, 600, 700], group[0].sizes || [20, 40]]);
    for (const [i, label] of group.entries()) {
    const { old, colour, rect: [x, y] } = label;
    const b0 = best.boxes[i];
    const { next, n } = await page.evaluate(([t, f]) => { const o = draw(t, f); return { next: Array.from(o, (v) => Math.round(v * 255)), n: box(o, 700, 120) }; }, [label.to, best.font]);
    // the baseline and the kept edge line up with the old label
    let sx = x + old.l - b0.l;
    if (label.align === 'right') sx = x + old.r - n.r;
    if (label.align === 'center') sx = Math.round(x + (old.l + old.r) / 2 - (n.l + n.r) / 2);
    const sy = y + old.t - b0.t;
    for (let j = 0; j < 120; j++) for (let i = 0; i < 700; i++) {
      const a = (next[j * 700 + i] / 255) * (label.strength || 1), X = sx + i, Y = sy + j;
      if (!a || X < 0 || Y < 0 || X >= img.w || Y >= img.h) continue;
      const k = (Y * img.w + X) * 3;
      for (let c = 0; c < 3; c++) img.d[k + c] = Math.round(img.d[k + c] + (colour[c] - img.d[k + c]) * a);
    }
    console.log(name, `${label.from} -> ${label.to}`, best.font, `rgb(${colour})`, 'miss', best.miss.toFixed(3));
    }
  }
  await save(img, `${DIR}en/${name}.png`);
}
await browser.close();

// The map: letters are darker than the ground around them, so only those pixels are filled in again.
{
  const img = await read(`${DIR}zones-light.webp`);
  const { d, w: W, h: H } = img;
  const inside = (P, x, y) => { let s = false; for (let i = 0, j = 3; i < 4; j = i++) { const [a, b] = P[i], [c, e] = P[j]; if (b > y !== e > y && x < ((c - a) * (y - b)) / (e - b) + a) s = !s; } return s; };
  for (const street of streets) {
    // corners: start, end on one side, then end, start on the other; widened by 1.5px, 3px at the start
    const [a, b, c, e] = street, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const side = Math.sign((c[0] - b[0]) * -u[1] + (c[1] - b[1]) * u[0]);
    const v = [-u[1] * side * 1.5, u[0] * side * 1.5];
    const P = [[a[0] - 3 * u[0] - v[0], a[1] - 3 * u[1] - v[1]], [b[0] - v[0], b[1] - v[1]], [c[0] + v[0], c[1] + v[1]], [e[0] - 3 * u[0] + v[0], e[1] - 3 * u[1] + v[1]]];
    const x0 = Math.floor(Math.min(...P.map((p) => p[0]))) - 1, x1 = Math.ceil(Math.max(...P.map((p) => p[0]))) + 1;
    const y0 = Math.floor(Math.min(...P.map((p) => p[1]))) - 1, y1 = Math.ceil(Math.max(...P.map((p) => p[1]))) + 1;
    const hole = new Set();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inside(P, x + 0.5, y + 0.5)) continue;
      const near = [];
      for (let v = -7; v <= 7; v++) for (let u = -7; u <= 7; u++) if (x + u >= 0 && y + v >= 0 && x + u < W && y + v < H) near.push(lum(d, ((y + v) * W + x + u) * 3));
      near.sort((a, b) => a - b);
      if (lum(d, (y * W + x) * 3) < near[Math.floor(near.length * 0.6)] - 3) for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) if (inside(P, x + u + 0.5, y + v + 0.5)) hole.add((y + v) * W + x + u);
    }
    // lines next to the word (a river, a border) must not bleed into the filled ground
    const dark = (p) => { const x = p % W, y = (p - x) / W, near = []; for (let v = -7; v <= 7; v++) for (let u = -7; u <= 7; u++) if (x + u >= 0 && y + v >= 0 && x + u < W && y + v < H) near.push(lum(d, ((y + v) * W + x + u) * 3)); near.sort((a, b) => a - b); return lum(d, p * 3) < near[Math.floor(near.length * 0.6)] - 4; };
    const line = new Map();
    for (const p of hole) for (const q of [p - 1, p + 1, p - W, p + W]) if (!hole.has(q) && !line.has(q)) line.set(q, dark(q));
    const val = new Map([...hole].map((p) => [p, [236, 236, 236]]));
    for (let k = 0; k < 220; k++) for (const p of hole) {
      const s = [0, 0, 0];
      let m = 0;
      for (const q of [p - 1, p + 1, p - W, p + W]) { if (line.get(q)) continue; m++; const c = val.get(q); for (let i = 0; i < 3; i++) s[i] += c ? c[i] : d[q * 3 + i]; }
      if (m) val.set(p, s.map((v) => v / m));
    }
    for (const [p, c] of val) for (let i = 0; i < 3; i++) d[p * 3 + i] = Math.round(c[i]);
  }
  await save(img, `${DIR}en/zones-light.png`);
}
