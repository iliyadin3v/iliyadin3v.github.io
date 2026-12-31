// Shared drawing for the small 3D scenes in "What I do" (pillarScenes.js): solids on a drafting
// grid, drawn on one canvas in the opening's plane and materials. No perspective, so a point on the
// floor lands on screen through one 2D matrix, height is a shift upwards, and a wall is an outline's
// own edges swept along one screen vector.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t) => t * t * (3 - 2 * t);
export const outQuart = (t) => 1 - (1 - t) ** 4;
const RAD = Math.PI / 180;
export const BUILT = { rx: 56, scale: 1 };
export const SKETCH = { rx: 49, scale: 0.94 };
export const RZ = -30;
// Light from the upper left: how far a point's shadow falls per em of its height
const LIGHT = [0.18, 0.6];

// ---------- Springs ----------
export const spring = (x, w, zeta = 1) => ({ x, v: 0, to: x, w, zeta });
export const busy = (s) => Math.abs(s.v) > 0.002 || Math.abs(s.to - s.x) > 0.0005;
export const settle = (s) => {
  s.x = s.to;
  s.v = 0;
};
export const step = (s, dt) => {
  if (!busy(s)) {
    settle(s);
    return false;
  }
  const n = Math.max(1, Math.ceil(dt / 0.004));
  for (let i = 0, d = dt / n; i < n; i++) {
    s.v += (s.w * s.w * (s.to - s.x) - 2 * s.zeta * s.w * s.v) * d;
    s.x += s.v * d;
  }
  return true;
};

// ---------- Outlines, in em, all wound the same way ----------
export const rect = (x, y, w, d, r = 0) => {
  if (!r) return [x, y, x + w, y, x + w, y + d, x, y + d];
  const p = [];
  for (const [cx, cy, a] of [[x + w - r, y + r, -90], [x + w - r, y + d - r, 0], [x + r, y + d - r, 90], [x + r, y + r, 180]])
    for (let i = 0; i <= 6; i++) p.push(cx + r * Math.cos((a + i * 15) * RAD), cy + r * Math.sin((a + i * 15) * RAD));
  return p;
};
export const disc = (cx, cy, r) => Array.from({ length: 28 }, (_, i) => [cx + r * Math.cos((i * Math.PI) / 14), cy + r * Math.sin((i * Math.PI) / 14)]).flat();

// A running track: a box with fully round ends
export const oval = (x, y, w, d) => {
  const r = d / 2;
  const end = (cx, from) => Array.from({ length: 15 }, (_, i) => [cx + r * Math.cos((from + (i * 180) / 14) * RAD), y + r + r * Math.sin((from + (i * 180) / 14) * RAD)]).flat();
  return [...end(x + w - r, -90), ...end(x + r, 90)];
};
// An island: an ellipse with an uneven coast
export const coast = (cx, cy, rx, ry, seed = 0) =>
  Array.from({ length: 48 }, (_, i) => {
    const a = (i * Math.PI) / 24;
    const k = 1 + 0.06 * Math.sin(3 * a + seed) + 0.035 * Math.sin(5 * a + 2.1 * seed + 1);
    return [cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)];
  }).flat();
// A smooth outline through a few points
export const curve = (pts, n = 5) =>
  pts.flatMap((_, i) => {
    const at = (k) => pts[(i + k + pts.length) % pts.length];
    const [a, b, c, d] = [at(-1), at(0), at(1), at(2)];
    return Array.from({ length: n }, (_, j) => {
      const t = j / n;
      return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3));
    }).flat();
  });

// ---------- Tones ----------
// A solid's colours from one lightness and chroma, banded like the letters of the name: a light rim,
// a wall and a darker foot under the face
export const tone = (l, c, hue) => {
  const k = (f, m) => `oklch(${Math.round(l * f * 1000) / 10}% ${Math.min(0.16, l * f * 0.36, c * m + 0.02).toFixed(3)} ${hue})`;
  return { face: `oklch(${l * 100}% ${c} ${hue})`, walls: [k(0.9, 1.2), k(0.7, 1.45), k(0.52, 1.35)] };
};

// ---------- Parts ----------
// Short names for the parts most scenes share
export const shop = ({ solid, C, T }) => ({
  slab: (x, y, w, d, h, r, tone, more) => solid({ p: rect(x, y, w, d, r), h, tone, ...more }),
  puck: (cx, cy, r, h, tone, more) => solid({ p: disc(cx, cy, r), h, tone, ...more }),
  // an outline standing up: its front is at y, it reaches back by its depth
  board: (y, deep, up3, tone, more) => solid({ up3, y, deep, h: Math.max(...up3.filter((_, i) => i % 2)), tone, ...more }),
  screen: (x, y, w, d, marks, more) => solid({ p: rect(x, y, w, d, 0.12), h: 0.15, tone: T.screen, edge: C.hair, marks, ...more }),
  line: (x, y, w, d = 0.07, alpha = 0.5) => ({ p: rect(x, y, w, d, d / 2), fill: C.ink, alpha }),
  dark: (x, y, w, d = 0.08) => ({ p: rect(x, y, w, d, d / 2), fill: C.night, alpha: 0.8 }),
});
// A mark that is on by degrees: { on: 0 } drives its strength
export const lamp = (p, fill, o, k = 1) => ({ p, fill, get alpha() { return o.on * k; } });

// ---------- Painter ----------
export function createPainter(canvas) {
  const ctx = canvas.getContext('2d');
  const shade = document.createElement('canvas');
  const sctx = shade.getContext('2d');
  const m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, k: 1 };
  const P = { ctx, m, W: 0, H: 0, dpr: 1, em: 100, mid: [0, 0], at: [0, 0], colors: {} };

  P.aim = (rx, rz, scale) => {
    const S = P.em * scale;
    const [cz, sz, cx] = [Math.cos(rz * RAD), Math.sin(rz * RAD), Math.cos(rx * RAD)];
    m.a = cz * S;
    m.b = sz * cx * S;
    m.c = -sz * S;
    m.d = cz * cx * S;
    m.k = Math.sin(rx * RAD) * S;
    m.e = P.at[0] - P.mid[0] * m.a - P.mid[1] * m.c;
    m.f = P.at[1] - P.mid[0] * m.b - P.mid[1] * m.d;
  };
  const X = (P.X = (x, y) => m.a * x + m.c * y + m.e);
  const Y = (P.Y = (x, y, z = 0) => m.b * x + m.d * y + m.f - z * m.k);
  P.back = (sx, sy, z) => {
    const [u, v, det] = [sx - m.e, sy - m.f + z * m.k, m.a * m.d - m.b * m.c];
    return [(m.d * u - m.c * v) / det, (m.a * v - m.b * u) / det];
  };
  // Fit the scene: the corner points it must show, inside the space left by the margins
  P.fit = (points, [top, right, bottom, left], cap) => {
    P.em = 1;
    P.mid = [0, 0];
    P.at = [0, 0];
    P.aim(BUILT.rx, RZ, 1);
    const xs = points.map(([x, y]) => X(x, y));
    const ys = points.map(([x, y, z]) => Y(x, y, z));
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const em = Math.min((P.W - left - right) / (x1 - x0), (P.H - top - bottom) / (y1 - y0), cap);
    // the floor point under the middle of the picture is the point the board turns about
    P.mid = P.back((x0 + x1) / 2, (y0 + y1) / 2, 0);
    P.em = em;
    P.at = [left + (P.W - left - right) / 2, top + (P.H - top - bottom) / 2];
  };
  P.size = (W, H, dpr) => {
    Object.assign(P, { W, H, dpr });
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  };
  P.clear = () => {
    ctx.setTransform(P.dpr, 0, 0, P.dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = P.colors.floor;
    ctx.fillRect(0, 0, P.W, P.H);
  };

  const path = (s, close = true) => {
    ctx.beginPath();
    ctx.moveTo(s[0], s[1]);
    for (let i = 2; i < s.length; i += 2) ctx.lineTo(s[i], s[i + 1]);
    if (close) ctx.closePath();
  };
  P.map = (p, z, dx = 0, dy = 0) => {
    const s = new Array(p.length);
    for (let i = 0; i < p.length; i += 2) {
      s[i] = X(p[i] + dx, p[i + 1] + dy);
      s[i + 1] = Y(p[i] + dx, p[i + 1] + dy, z);
    }
    return s;
  };

  // The grid runs past the panel on every side. One stroke per line: single straight lines take the
  // graphics card's fast path.
  P.grid = (g) => {
    const corners = [[0, 0], [P.W, 0], [P.W, P.H], [0, P.H]].map(([x, y]) => P.back(x, y, 0));
    const lo = (k) => Math.floor(Math.min(...corners.map((c) => c[k])) * 4) - 1;
    const hi = (k) => Math.ceil(Math.max(...corners.map((c) => c[k])) * 4) + 1;
    const [x0, x1, y0, y1] = [lo(0), hi(0), lo(1), hi(1)];
    ctx.lineWidth = 1;
    ctx.globalAlpha = 1;
    const rule = (xa, ya, xb, yb) => {
      ctx.beginPath();
      ctx.moveTo(X(xa, ya), Y(xa, ya));
      ctx.lineTo(X(xb, yb), Y(xb, yb));
      ctx.stroke();
    };
    for (const strong of [false, true]) {
      ctx.strokeStyle = strong ? P.colors.line : P.colors.fine;
      for (let i = x0; i <= x1; i++) {
        if ((i % 4 === 0) !== strong) continue;
        const p = outQuart(clamp(g * 1.6 - (0.6 * (i - x0)) / (x1 - x0)));
        if (p > 0) rule(i / 4, y0 / 4, i / 4, (y0 + (y1 - y0) * p) / 4);
      }
      for (let i = y0; i <= y1; i++) {
        if ((i % 4 === 0) !== strong) continue;
        const p = outQuart(clamp(g * 1.6 - (0.6 * (i - y0)) / (y1 - y0)));
        if (p > 0) rule(x0 / 4, i / 4, (x0 + (x1 - x0) * p) / 4, i / 4);
      }
    }
  };

  // Shadows on the floor, blurred on a small canvas. Each shape is an outline and the screen vector
  // its height throws it along; quads are wound one way so the pieces never cancel out.
  const Q = 4;
  P.fall = (z) => {
    const [x, y] = [LIGHT[0] * z, LIGHT[1] * z];
    return [m.a * x + m.c * y, m.b * x + m.d * y];
  };
  P.shadows = (list) => {
    if (!list.length) return;
    const [w, h] = [Math.ceil(P.W / Q), Math.ceil(P.H / Q)];
    if (shade.width !== w || shade.height !== h) [shade.width, shade.height] = [w, h];
    sctx.clearRect(0, 0, w, h);
    const far = 4 * w;
    sctx.shadowOffsetX = far;
    sctx.shadowBlur = (0.07 * P.em * 2) / Q;
    sctx.fillStyle = '#000';
    const area = (q) => q.reduce((t, [x, y], i) => t + x * q[(i + 1) % q.length][1] - q[(i + 1) % q.length][0] * y, 0);
    const add = (q) => {
      (area(q) < 0 ? [...q].reverse() : q).forEach(([x, y], i) => sctx[i ? 'lineTo' : 'moveTo'](x / Q - far, y / Q));
      sctx.closePath();
    };
    for (const { s, d, alpha } of list) {
      sctx.shadowColor = `rgb(0 0 0 / ${0.62 * alpha})`;
      sctx.beginPath();
      const pts = [];
      for (let i = 0; i < s.length; i += 2) pts.push([s[i], s[i + 1]]);
      add(pts);
      add(pts.map(([x, y]) => [x + d[0], y + d[1]]));
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        add([p, q, [q[0] + d[0], q[1] + d[1]], [p[0] + d[0], p[1] + d[1]]]);
      });
      sctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(shade, 0, 0, w * Q, h * Q);
  };

  // The shadow one part throws on another, kept inside that part's face
  P.cast = (face, s, d, alpha) => {
    ctx.save();
    path(face);
    ctx.clip();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    const n = s.length;
    const add = (q) => {
      let area = 0;
      for (let i = 0; i < q.length; i += 2) area += q[i] * q[(i + 3) % q.length] - q[(i + 2) % q.length] * q[i + 1];
      const m = q.length / 2;
      for (let i = 0; i < m; i++) {
        const k = 2 * (area < 0 ? m - 1 - i : i);
        ctx[i ? 'lineTo' : 'moveTo'](q[k], q[k + 1]);
      }
      ctx.closePath();
    };
    add(s);
    add(s.map((v, i) => v + d[i % 2]));
    for (let i = 0; i < n; i += 2) {
      const [x, y, u, v] = [s[i], s[i + 1], s[(i + 2) % n], s[(i + 3) % n]];
      add([x, y, u, v, u + d[0], v + d[1], x + d[0], y + d[1]]);
    }
    ctx.fill();
    ctx.restore();
  };

  // One solid from its face on screen (s) and the vector that leads from the face to its foot (d)
  const paint = (color, alpha, under) => {
    if (under && alpha < 0.995) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = under;
      ctx.fill();
    }
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fill();
  };
  const sweep = (s, dx, dy) => {
    const n = s.length / 2;
    let area = 0;
    for (let i = 0; i < n; i++) area += s[2 * i] * s[2 * ((i + 1) % n) + 1] - s[2 * ((i + 1) % n)] * s[2 * i + 1];
    const seen = (i) => ((s[2 * ((i + 1) % n)] - s[2 * i]) * dy - (s[2 * ((i + 1) % n) + 1] - s[2 * i + 1]) * dx) * Math.sign(area) < 0;
    const len = Math.hypot(dx, dy) || 1;
    const [ox, oy] = [(-0.7 * dx) / len, (-0.7 * dy) / len]; // tuck the wall under the face
    ctx.beginPath();
    let from = 0;
    while (from < n && seen(from)) from++;
    for (let i = 0; i < n; ) {
      const a = (from + i) % n;
      if (!seen(a)) {
        i++;
        continue;
      }
      let run = 0;
      while (run < n && seen((a + run) % n)) run++;
      const at = (k) => 2 * ((a + k) % n);
      ctx.moveTo(s[at(0)] + ox, s[at(0) + 1] + oy);
      for (let k = 1; k <= run; k++) ctx.lineTo(s[at(k)] + ox, s[at(k) + 1] + oy);
      for (let k = run; k >= 0; k--) ctx.lineTo(s[at(k)] + dx, s[at(k) + 1] + dy);
      ctx.closePath();
      i += run;
    }
  };
  // tones: [{ tone, mix }] painted over one another, so a colour can cross into the next
  P.solid = (s, [dx, dy], tones, { fill = 1, line = 1, edge, under, anchors } = {}) => {
    const tall = Math.hypot(dx, dy);
    if (fill > 0.004) {
      for (const [part, band] of tall > 0.3 ? [[1, 2], [0.82, 1], [0.2, 0]] : []) {
        sweep(s, dx * part, dy * part);
        tones.forEach(({ tone: t, mix }, i) => mix > 0 && paint(t.walls[band], fill * mix, i ? null : under));
      }
      path(s);
      tones.forEach(({ tone: t, mix }, i) => mix > 0 && paint(t.face, fill * mix, i || tall <= 0.3 ? null : under));
      if (edge) {
        ctx.globalAlpha = fill;
        ctx.strokeStyle = edge;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    const pen = 1 - fill;
    if (pen > 0.01 && line > 0) {
      ctx.globalAlpha = pen;
      ctx.strokeStyle = P.colors.edge;
      ctx.lineWidth = Math.max(1, P.em * 0.012);
      ctx.lineJoin = 'round';
      if (line < 1) {
        let len = 0;
        for (let i = 0; i < s.length; i += 2) len += Math.hypot(s[(i + 2) % s.length] - s[i], s[(i + 3) % s.length] - s[i + 1]);
        ctx.setLineDash([len * outQuart(line), len]);
      }
      path(s);
      ctx.stroke();
      ctx.setLineDash([]);
      if (anchors) {
        const r = Math.max(1.5, P.em * 0.02);
        ctx.globalAlpha = pen * smooth(clamp((line - 0.6) / 0.4));
        ctx.fillStyle = P.colors.floor;
        ctx.lineWidth = 1;
        for (const i of anchors) {
          ctx.fillRect(s[2 * i] - r, s[2 * i + 1] - r, 2 * r, 2 * r);
          ctx.strokeRect(s[2 * i] - r, s[2 * i + 1] - r, 2 * r, 2 * r);
        }
      }
    }
    ctx.globalAlpha = 1;
  };
  // A flat mark printed on a face
  P.mark = (s, { fill, stroke, alpha = 1 }) => {
    if (alpha <= 0.01) return;
    path(s);
    ctx.globalAlpha = alpha;
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  P.dashes = (lines, alpha) => {
    if (alpha <= 0.01) return;
    ctx.globalAlpha = alpha * 0.55;
    ctx.strokeStyle = P.colors.edge;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    for (const [xa, ya, xb, yb] of lines) {
      ctx.beginPath();
      ctx.moveTo(X(xa, ya), Y(xa, ya));
      ctx.lineTo(X(xb, yb), Y(xb, yb));
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  };
  return P;
}
