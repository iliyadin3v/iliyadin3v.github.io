// The opening's drawing: the name as solid letters on a drafting grid, drawn on one canvas from the
// font's own outlines (src/content/name-outlines.json, traced by scripts/name-outlines.mjs).
//
// There is no perspective, so everything stays simple: a point on the board lands on screen through
// one 2D matrix, and height is a plain shift upwards. A letter's wall is therefore its lower edges
// swept straight down, which stays crisp at any height and any small turn of the board.
//
// What it does: sketches the name and builds it (once per visit), lets letters sink like keys under
// the pointer, sends the block to a clicked letter, turns with the pointer, folds back into a sketch
// on request, and sinks into the grid as the page scrolls. It draws only when something changed.
import data from '../content/name-outlines.json';

const DEPTH = 0.21; // em: how tall the letters stand
const PAD = 0.44; // em: board around the word
const RAD = Math.PI / 180;
const BUILT = { rx: 56, scale: 1 };
const SKETCH = { rx: 48, scale: 0.88 };
const RZ = -30;
const GUIDES = [0.155, 0.335, 0.885]; // cap height, x-height, baseline, measured in Mona Sans
const BLOCK = 0.09; // em
const SWITCH = { x: 3.62, y: 1.14, w: 0.36, d: 0.12, h: 0.045, knob: 0.12, knobH: 0.1 };

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const outQuart = (t) => 1 - (1 - t) ** 4;

// ---------- Letters ----------
const inside = (loops, x, y) => {
  let n = false;
  for (const p of loops)
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
      if (p[i + 1] > y !== p[j + 1] > y && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) n = !n;
  return n;
};
// The points a designer would see as anchors: sharp corners, or the four extremes of a round shape
const anchors = (p) => {
  const n = p.length / 2;
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i + n - 1) % n;
    const b = (i + 1) % n;
    const t = Math.atan2(p[2 * i + 1] - p[2 * a + 1], p[2 * i] - p[2 * a]);
    const u = Math.atan2(p[2 * b + 1] - p[2 * i + 1], p[2 * b] - p[2 * i]);
    if (Math.abs(Math.atan2(Math.sin(u - t), Math.cos(u - t))) > 0.6) out.push([p[2 * i], p[2 * i + 1]]);
  }
  if (out.length > 2) return out;
  const pts = Array.from({ length: n }, (_, i) => [p[2 * i], p[2 * i + 1]]);
  return [[0, 1], [0, -1], [1, 1], [1, -1]].map(([k, s]) => pts.reduce((m, q) => (q[k] * s > m[k] * s ? q : m)));
};
// Where the block lands: the 0.09em square that sits fully on ink, closest to a preferred spot. Never
// the top of the I or the l, where it reads as the dot of an i
const WISH = [[0.093, 0.62], [0.335, 0.5], [0.572, 0.178], [1.12, 0.36], [1.69, 0.36], [2.12, 0.165], [2.826, 0.178], [3.4, 0.7], [3.62, 0.36], [4.12, 0.345]];
const landing = (loops, [wx, wy]) => {
  let best = [wx, wy];
  let d = Infinity;
  for (let x = wx - 0.4; x < wx + 0.4; x += 0.01)
    for (let y = 0.15; y < 0.8; y += 0.01) {
      const e = (x - wx) ** 2 + (y - wy) ** 2;
      if (e >= d) continue;
      let ok = true;
      for (let i = 0; ok && i <= 3; i++) for (let j = 0; ok && j <= 3; j++) ok = inside(loops, x + (BLOCK * i) / 3, y + (BLOCK * j) / 3);
      if (ok) [best, d] = [[x, y], e];
    }
  return best;
};

export function createNameScene({ canvas, root, hero, button, onMode }) {
  const ctx = canvas.getContext('2d');
  const shade = document.createElement('canvas');
  const sctx = shade.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const touch = window.matchMedia('(hover: none)');

  const letters = data.letters.map((l, i) => {
    const xs = l.loops.flatMap((p) => p.filter((_, k) => k % 2 === 0));
    const ys = l.loops.flatMap((p) => p.filter((_, k) => k % 2 === 1));
    return {
      loops: l.loops,
      dots: l.loops.flatMap(anchors),
      box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      stop: landing(l.loops, WISH[i]),
      scr: l.loops.map((p) => new Float32Array(p.length)),
      line: 0, // how much of the outline is drawn
      fill: spring(0, 14, 1),
      rise: spring(0, 10.5, 1),
      press: spring(0, 24, 0.78),
      up: false, // whether it should be standing
      tap: 0, // held down until this moment after a click or tap
      h: 0,
      f: 0,
    };
  });
  const view = { rx: spring(BUILT.rx, 7, 1), rz: spring(RZ, 7, 1), scale: spring(1, 7, 1), lx: spring(0, 7, 1), knob: spring(1, 16, 0.9), lit: spring(0, 18, 1) };
  const springs = [...Object.values(view), ...letters.flatMap((l) => [l.fill, l.rise, l.press])];

  let W = 0;
  let H = 0;
  let em = 100;
  let dpr = 1;
  let cap = 2; // most device pixels per CSS pixel; drops on a device that can't keep up
  let slow = 0;
  let ox = 0; // canvas offset inside the stage
  let oy = 0;
  let lift = 0; // how far the canvas centre sits below the stage centre
  let heroH = 1;
  let grid = 0; // how much of the grid is drawn
  let built = true;
  let pose = BUILT; // where the board is heading
  let turn = 0; // whether it follows the pointer yet
  const ptr = { x: 0, y: 0 };
  let clock = 0;
  let last = 0;
  let raf = 0;
  let live = true;
  let dirty = true;
  let intro = null; // seconds into the build, while it plays
  let queue = [];
  let hover = -1;
  let held = -1;
  let exit = 0;
  let colors = {};
  const block = { at: 0, from: null, to: null, t: 0, dur: 0, arc: 0, wait: 0.9, dir: 1, want: -1, drop: 0, land: 1, x: 0, y: 0, z: 0 };

  function spring(x, w, zeta) {
    return { x, v: 0, to: x, w, zeta };
  }
  const step = (s, dt) => {
    s.v += (s.w * s.w * (s.to - s.x) - 2 * s.zeta * s.w * s.v) * dt;
    s.x += s.v * dt;
  };
  const busy = (s) => Math.abs(s.v) > 0.002 || Math.abs(s.to - s.x) > 0.0005;
  const snap = (s) => {
    s.x = s.to;
    s.v = 0;
  };
  const after = (t, run) => queue.push({ t: clock + t, run });

  // ---------- Projection ----------
  const m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, k: 1 };
  const aim = (rx, rz, scale, into = m) => {
    const S = em * scale;
    const cz = Math.cos(rz * RAD);
    const sz = Math.sin(rz * RAD);
    const cx = Math.cos(rx * RAD);
    into.a = cz * S;
    into.b = sz * cx * S;
    into.c = -sz * S;
    into.d = cz * cx * S;
    into.k = Math.sin(rx * RAD) * S;
    into.e = W / 2 - (data.width / 2) * into.a - 0.5 * into.c;
    into.f = H / 2 - lift - (data.width / 2) * into.b - 0.5 * into.d;
    return into;
  };
  const X = (x, y, q = m) => q.a * x + q.c * y + q.e;
  const Y = (x, y, z = 0, q = m) => q.b * x + q.d * y + q.f - z * q.k;
  // from screen back to the board, at a given height
  const back = (sx, sy, z) => {
    const u = sx - m.e;
    const v = sy - m.f + z * m.k;
    const det = m.a * m.d - m.b * m.c;
    return [(m.d * u - m.c * v) / det, (m.a * v - m.b * u) / det];
  };

  // ---------- Drawing ----------
  const poly = (pts) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  };

  // One stroke per line: a single straight line takes the graphics card's fast path, where one path
  // holding the whole grid costs several times more on large screens
  const rule = (xa, ya, xb, yb, z) => {
    ctx.beginPath();
    ctx.moveTo(X(xa, ya), Y(xa, ya, z));
    ctx.lineTo(X(xb, yb), Y(xb, yb, z));
    ctx.stroke();
  };

  function drawBoard() {
    const [x0, y0, x1, y1] = [-PAD, -PAD, data.width + PAD, 1 + PAD];
    const z = -DEPTH;
    const g = outQuart(grid);
    poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => [X(x, y), Y(x, y, z)]));
    ctx.globalAlpha = g;
    ctx.fillStyle = colors.floor;
    ctx.fill();
    ctx.lineWidth = 1;
    const run = (strong) => {
      for (let i = 0; x0 + i * 0.24 <= x1 + 0.001; i++) {
        if ((i % 4 === 0) !== strong) continue;
        const x = x0 + i * 0.24;
        const p = outQuart(clamp(grid * 1.7 - (0.7 * (x - x0)) / (x1 - x0)));
        if (p <= 0) continue;
        rule(x, y0, x, y0 + (y1 - y0) * p, z);
      }
      for (let i = 0; y0 + i * 0.24 <= y1 + 0.001; i++) {
        if ((i % 4 === 0) !== strong) continue;
        const y = y0 + i * 0.24;
        rule(x0, y, x0 + (x1 - x0) * g, y, z);
      }
    };
    ctx.globalAlpha = 1;
    ctx.strokeStyle = colors.fine;
    run(false);
    ctx.strokeStyle = colors.line;
    run(true);
    // the board's far edges, which rarely fall on a grid line
    ctx.globalAlpha = g;
    rule(x1, y0, x1, y1, z);
    rule(x0, y1, x1, y1, z);
    ctx.globalAlpha = 1;
  }

  // Light from the upper left, blurred on a small canvas and scaled up: a tight shadow at the foot
  // and a long one that grows with the letter and swings a little as the board turns
  const Q = 5;
  function drawShadows() {
    if (!letters.some((l) => l.h > 0.004)) return;
    const w = Math.ceil(W / Q);
    const h = Math.ceil(H / Q);
    if (shade.width !== w || shade.height !== h) [shade.width, shade.height] = [w, h];
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.clearRect(0, 0, w, h);
    const far = 4 * w;
    for (const [dx, dy, blur, alpha] of [[0.012, 0.04, 0.03, 0.6], [0.03 + view.lx.x * 0.05, 0.15, 0.09, 0.55]]) {
      sctx.shadowBlur = (blur * em * 2) / Q;
      sctx.shadowOffsetX = far;
      sctx.fillStyle = '#000';
      // standing letters share one shadow; a rising or sinking one has its own, as strong as it is tall
      const part = (list, strength) => {
      sctx.shadowColor = `rgb(0 0 0 / ${alpha * strength})`;
      sctx.beginPath();
      for (const l of list) {
        const s = l.h;
        for (const p of l.loops) {
          for (let i = 0; i < p.length; i += 2) {
            const x = p[i] + dx * s;
            const y = p[i + 1] + dy * s;
            const sx = X(x, y) / Q - far;
            const sy = Y(x, y, -DEPTH) / Q;
            if (i) sctx.lineTo(sx, sy);
            else sctx.moveTo(sx, sy);
          }
          sctx.closePath();
        }
      }
      sctx.fill();
      };
      part(letters.filter((l) => l.h >= 0.6), 1);
      for (const l of letters) if (l.h > 0.004 && l.h < 0.6) part([l], l.h / 0.6);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(shade, 0, 0, w * Q, h * Q);
  }

  function drawGuides(alpha) {
    if (alpha <= 0.01) return;
    ctx.globalAlpha = alpha * 0.55;
    ctx.strokeStyle = colors.edge;
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    const x1 = -PAD + (data.width + 2 * PAD) * outQuart(grid);
    for (const y of GUIDES) rule(-PAD, y, x1, y, -DEPTH);
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  function trace(l) {
    ctx.beginPath();
    for (const s of l.scr) {
      ctx.moveTo(s[0], s[1]);
      for (let i = 2; i < s.length; i += 2) ctx.lineTo(s[i], s[i + 1]);
      ctx.closePath();
    }
  }

  function drawLetter(l) {
    const z = -DEPTH + DEPTH * l.h;
    l.loops.forEach((p, n) => {
      const s = l.scr[n];
      for (let i = 0; i < p.length; i += 2) {
        s[i] = X(p[i], p[i + 1]);
        s[i + 1] = Y(p[i], p[i + 1], z);
      }
    });
    const tall = DEPTH * l.h * m.k;
    if (l.f > 0.004) {
      // a letter with walls is solid at any point of its fade: the board's colour goes under each
      // layer, so nothing behind it shows through
      const paint = (color) => {
        if (tall > 0.3 && l.f < 0.995) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = colors.floor;
          ctx.fill();
        }
        ctx.globalAlpha = clamp(l.f);
        ctx.fillStyle = color;
        ctx.fill();
      };
      if (tall > 0.3) {
        // the darker foot, the violet wall and the light rim, each drawn over the last
        for (const [part, color] of [[1, colors.wall3], [0.82, colors.wall2], [0.2, colors.wall1]]) {
          const dy = tall * part;
          ctx.beginPath();
          for (const s of l.scr) {
            // runs of edges with ink above them; their sweep is the visible wall
            const n = s.length / 2;
            let from = 0;
            while (from < n && s[2 * ((from + 1) % n)] < s[2 * from]) from++;
            for (let i = 0; i < n; ) {
              const a = (from + i) % n;
              if (s[2 * ((a + 1) % n)] >= s[2 * a]) {
                i++;
                continue;
              }
              let len = 0;
              while (len < n && s[2 * ((a + len + 1) % n)] < s[2 * ((a + len) % n)]) len++;
              ctx.moveTo(s[2 * a], s[2 * a + 1] - 0.8);
              for (let k = 1; k <= len; k++) ctx.lineTo(s[2 * ((a + k) % n)], s[2 * ((a + k) % n) + 1] - 0.8);
              for (let k = len; k >= 0; k--) ctx.lineTo(s[2 * ((a + k) % n)], s[2 * ((a + k) % n) + 1] + dy);
              ctx.closePath();
              i += len;
            }
          }
          paint(color);
        }
      }
      trace(l);
      paint(colors.face);
    }
    const pen = 1 - l.f;
    if (pen > 0.01 && l.line > 0) {
      ctx.globalAlpha = clamp(pen);
      ctx.strokeStyle = colors.edge;
      ctx.lineWidth = Math.max(1.25, em * 0.007);
      ctx.lineJoin = 'round';
      if (l.line >= 1) {
        trace(l);
        ctx.stroke();
      } else {
        for (const s of l.scr) {
          let len = 0;
          for (let i = 0; i < s.length; i += 2) len += Math.hypot(s[(i + 2) % s.length] - s[i], s[(i + 3) % s.length] - s[i + 1]);
          ctx.setLineDash([len * outQuart(l.line), len]);
          ctx.beginPath();
          ctx.moveTo(s[0], s[1]);
          for (let i = 2; i < s.length; i += 2) ctx.lineTo(s[i], s[i + 1]);
          ctx.closePath();
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }
      const r = Math.max(1.5, em * 0.011);
      ctx.fillStyle = colors.floor;
      ctx.lineWidth = 1;
      ctx.globalAlpha = clamp(pen) * smooth(clamp((l.line - 0.6) / 0.4));
      for (const [x, y] of l.dots) {
        const [sx, sy] = [X(x, y), Y(x, y, z)];
        ctx.fillRect(sx - r, sy - r, 2 * r, 2 * r);
        ctx.strokeRect(sx - r, sy - r, 2 * r, 2 * r);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawBox(x, y, z, w, d, h, tone, alpha = 1) {
    const p = (px, py, pz) => [X(px, py), Y(px, py, pz)];
    ctx.lineWidth = 1;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = tone.edge;
    for (const [fill, pts] of [
      [tone.w, [p(x, y, z), p(x, y + d, z), p(x, y + d, z + h), p(x, y, z + h)]],
      [tone.s, [p(x, y + d, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x, y + d, z + h)]],
      [tone.top, [p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)]],
    ]) {
      poly(pts);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    aim(view.rx.x, view.rz.x, view.scale.x);
    drawBoard();
    drawGuides(1 - letters.reduce((s, l) => s + l.f, 0) / letters.length);
    drawShadows();
    // right to left: the letter on the left stands in front
    for (let i = letters.length - 1; i >= 0; i--) drawLetter(letters[i]);
    const seen = smooth(clamp((grid - 0.7) / 0.3));
    if (seen > 0) {
      const s = SWITCH;
      const k = view.knob.x;
      drawBox(s.x, s.y, -DEPTH, s.w, s.d, s.h, colors.glass, seen * (0.75 + 0.25 * view.lit.x));
      drawBox(s.x + 0.005 + (s.w - s.knob - 0.01) * k, s.y, -DEPTH, s.knob, s.d, s.knobH, colors.solid, seen);
    }
    if (block.drop > 0) {
      const q = block.land;
      const w = BLOCK * (2 - q);
      drawBox(block.x + (BLOCK - w) / 2, block.y + (BLOCK - w) / 2, block.z, w, w, BLOCK * q, colors.solid, clamp(block.drop * 3) * (1 - smooth(clamp((exit - 0.75) / 0.25))));
    }
  }

  // ---------- The block ----------
  const top = (i) => -DEPTH + DEPTH * letters[i].h;
  const hopTo = (i) => {
    const a = letters[block.at].stop;
    const b = letters[i].stop;
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    Object.assign(block, { from: block.at, to: i, t: 0, dur: 0.34 + Math.min(0.34, dist * 0.16), arc: 0.1 + Math.min(0.42, dist * 0.2) });
  };
  function moveBlock(dt) {
    if (block.drop < 1) {
      if (block.drop > 0) {
        block.drop = Math.min(1, block.drop + dt / 0.38);
        if (block.drop === 1) land(block.at);
      }
      const s = letters[block.at].stop;
      block.x = s[0];
      block.y = s[1];
      block.z = top(block.at) + 0.55 * (1 - block.drop ** 2);
      return block.drop > 0;
    }
    if (block.to !== null) {
      block.t = Math.min(1, block.t + dt / block.dur);
      const t = block.t;
      const a = letters[block.from].stop;
      const b = letters[block.to].stop;
      block.x = a[0] + (b[0] - a[0]) * t;
      block.y = a[1] + (b[1] - a[1]) * t;
      block.z = top(block.from) * (1 - t) + top(block.to) * t + block.arc * 4 * t * (1 - t);
      block.land = 1 + 0.1 * Math.sin(Math.PI * t);
      if (t === 1) {
        block.at = block.to;
        block.to = null;
        land(block.at);
      }
      return true;
    }
    const s = letters[block.at].stop;
    [block.x, block.y, block.z] = [s[0], s[1], top(block.at)];
    const was = block.land;
    block.land += (1 - block.land) * Math.min(1, dt * 14);
    if (exit >= 0.3) block.want = -1;
    if (built && !intro && exit < 0.3) {
      if (block.want >= 0) {
        const w = block.want;
        block.want = -1;
        if (w !== block.at) hopTo(w);
        else letters[w].press.v += 9;
        block.wait = 1.4;
      } else if (exit < 0.05 && (block.wait -= dt) <= 0) {
        // on its own it walks the name, there and back
        if (block.at >= 6) block.dir = -1;
        if (block.at <= 0) block.dir = 1;
        hopTo(block.at > 6 ? 6 : block.at + block.dir);
        block.wait = 0.55;
      }
    }
    return Math.abs(block.land - was) > 0.0005;
  }
  const land = (i) => {
    block.land = 0.7;
    letters[i].press.v += 7;
  };

  // ---------- Time ----------
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    clock += dt;
    let moving = dirty;
    dirty = false;

    while (queue.length && queue.some((q) => q.t <= clock)) {
      const due = queue.filter((q) => q.t <= clock);
      queue = queue.filter((q) => q.t > clock);
      due.forEach((q) => q.run());
      moving = true;
    }
    if (intro !== null) {
      intro += dt;
      moving = true;
      grid = clamp(intro / 0.65);
      letters.forEach((l, i) => (l.line = clamp((intro - 0.1 - i * 0.04) / 0.5)));
      if (intro > 1.2) intro = null;
    }

    const y = window.scrollY;
    const e = reduce.matches ? 0 : clamp((y / heroH - 0.05) / 0.4);
    if (e !== exit) [exit, moving] = [e, true];

    view.rx.to = pose.rx - ptr.y * 2.4 * turn;
    view.rz.to = RZ + ptr.x * 2.6 * turn;
    view.lx.to = -ptr.x * turn;
    if (touch.matches && !reduce.matches && built && intro === null) {
      // no pointer to follow: a slow nod instead
      view.rx.to += 1.2 * Math.sin((clock * 2 * Math.PI) / 14);
      moving = true;
    }

    letters.forEach((l, i) => {
      // up: fill, then rise. Down: sink, then fade, and quicker, since it is on the way out
      l.rise.to = l.up && l.fill.x > 0.9 ? 1 : 0;
      l.fill.to = l.up || l.rise.x > 0.25 ? 1 : 0;
      l.rise.w = l.up ? 11.5 : 17;
      l.fill.w = l.up ? 24 : 17;
      l.press.to = !built || reduce.matches ? 0 : i === held || clock < l.tap ? 0.6 : i === hover ? 0.34 : 0;
    });
    const n = Math.max(1, Math.ceil(dt / 0.004));
    for (const s of springs) {
      if (!busy(s)) {
        snap(s);
        continue;
      }
      moving = true;
      for (let i = 0; i < n; i++) step(s, dt / n);
    }
    letters.forEach((l, i) => {
      // the right end of the board is the first to reach the header, so it folds first
      const out = clamp(exit * 1.45 - (letters.length - 1 - i) * 0.05);
      l.h = Math.max(0, l.rise.x * (1 - clamp(l.press.x, -0.12, 0.85)) * (1 - smooth(clamp(out / 0.8))));
      l.f = clamp(l.fill.x) * (1 - smooth(clamp((out - 0.7) / 0.3)));
    });
    if (reduce.matches) {
      const s = letters[block.at].stop;
      Object.assign(block, { x: s[0], y: s[1], z: top(block.at), drop: 1, land: 1 });
    } else if (moveBlock(dt)) moving = true;

    if (moving) draw();
    // when slow frames keep outnumbering good ones, draw fewer pixels from here on
    slow = clamp(slow + (moving && dt > 0.024 ? 1 : -1), 0, 40);
    // (phones stop at 1.5: a battery saver's 30 frames a second is not a slow phone)
    if (slow === 40 && cap > (touch.matches ? 1.5 : 1)) {
      slow = 0;
      cap = cap > 1.5 ? 1.5 : 1;
      measure();
    }
    wake();
  }
  const wake = () => {
    if (!raf && live && !document.hidden && !reduce.matches) raf = requestAnimationFrame(tick);
  };
  // Reduced motion: no loop at all, just the finished state, redrawn when it changes
  const settle = () => {
    queue.splice(0).forEach((q) => q.run());
    intro = null;
    grid = 1;
    letters.forEach((l) => {
      l.line = 1;
      l.fill.to = l.rise.to = l.up ? 1 : 0;
    });
    springs.forEach(snap);
    letters.forEach((l) => {
      l.press.x = l.press.to = 0;
      l.h = l.rise.x;
      l.f = l.fill.x;
    });
    exit = 0;
    const s = letters[block.at].stop;
    Object.assign(block, { x: s[0], y: s[1], z: top(block.at), drop: 1, land: 1, to: null });
    draw();
  };

  // ---------- Modes ----------
  const aimView = () => {
    pose = built ? BUILT : SKETCH;
    turn = 1;
    view.rx.to = pose.rx;
    view.scale.to = pose.scale;
    view.knob.to = built ? 1 : 0;
  };
  function setMode(next) {
    built = next;
    queue = [];
    if (block.drop === 0) block.drop = 0.001; // pressed before the block had arrived
    // a letter on the move turns round at once; only letters at rest wait their turn
    letters.forEach((l, i) => {
      const turnTo = () => (l.up = next);
      if (busy(l.rise) || busy(l.fill)) turnTo();
      else after(next ? i * 0.04 : (letters.length - 1 - i) * 0.02, turnTo);
    });
    aimView();
    onMode(built);
    dirty = true;
    if (reduce.matches) settle();
    else wake();
  }
  // The real button covers the drawn switch, with its label just outside the board. It is placed for
  // the pose at rest, so it never slides away from the pointer.
  function place() {
    const at = built ? BUILT : SKETCH;
    const q = aim(at.rx, RZ, at.scale, {});
    const s = SWITCH;
    const cx = X(s.x + s.w / 2, s.y + s.d / 2, q);
    const topY = Y(s.x + s.w, s.y, -DEPTH + s.knobH, q);
    const half = button.offsetWidth / 2;
    const edge = (sx) => {
      // height of the board's near edge at a screen x
      const x = (sx - q.e - q.c * (1 + PAD)) / q.a;
      return Y(x, 1 + PAD, -DEPTH, q);
    };
    const label = edge(cx - half + 8) + 4;
    const y = Math.min(topY - 8, label - 34);
    button.style.setProperty('--pad', `${Math.max(34, label - y)}px`);
    const left = Math.round(clamp(cx + ox - half, 8, W - 2 * half - 8));
    button.style.setProperty('--hit-x', `${cx + ox - left}px`);
    button.style.setProperty('--hit-w', `${Math.max(44, X(s.x + s.w, s.y, q) - X(s.x, s.y + s.d, q) + 12)}px`);
    button.style.transform = `translate(${left}px, ${Math.round(y + oy)}px)`;
  }

  // ---------- Pointer ----------
  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top, r];
  };
  const hit = (sx, sy) => {
    // whole letter boxes, on the face and then half way down the wall, against the standing height,
    // so a letter that sinks stays under the pointer
    for (const z of [0, -DEPTH * 0.5, -DEPTH]) {
      const [x, y] = back(sx, sy, z);
      const i = letters.findIndex(({ box }) => x >= box[0] - 0.01 && x <= box[2] + 0.01 && y >= box[1] - 0.02 && y <= box[3] + 0.02);
      if (i >= 0) return i;
    }
    return -1;
  };
  const ready = () => built && intro === null && exit < 0.3;
  const onMove = (e) => {
    if (e.pointerType === 'touch' || reduce.matches) return;
    const [x, y, r] = pos(e);
    const nx = clamp((x / r.width) * 2 - 1, -1, 1);
    const ny = clamp((y / r.height) * 2 - 1, -1, 1);
    [ptr.x, ptr.y] = [nx, ny];
    const free = !e.target.closest?.('a, button');
    hover = ready() && free ? hit(x, y) : -1;
    hero.style.cursor = hover >= 0 ? 'pointer' : '';
    if (held >= 0 && hover !== held) held = -1;
  };
  const onLeave = () => {
    hover = held = -1;
    hero.style.cursor = '';
    ptr.x = ptr.y = 0;
  };
  const onDown = (e) => {
    if (e.pointerType !== 'touch') held = hover;
  };
  const onUp = () => (held = -1);
  const onClick = (e) => {
    if (reduce.matches || !ready() || e.target.closest('a, button')) return;
    const [x, y] = pos(e);
    const i = hit(x, y);
    if (i < 0) return;
    letters[i].tap = clock + 0.18;
    block.want = i;
  };
  const lit = (on) => () => {
    view.lit.to = on ? 1 : 0;
    if (reduce.matches) settle();
  };
  const [litOn, litOff] = [lit(true), lit(false)];

  // ---------- Size and life ----------
  function measure() {
    const cs = getComputedStyle(root);
    const v = (n) => cs.getPropertyValue(n).trim();
    em = parseFloat(cs.fontSize);
    const stage = root.getBoundingClientRect();
    const r = canvas.getBoundingClientRect();
    [W, H] = [r.width, r.height];
    [ox, oy] = [r.left - stage.left, r.top - stage.top];
    // the word is centred on the stage; the canvas reaches past it, unevenly
    lift = r.top + r.height / 2 - (stage.top + stage.height / 2);
    heroH = hero.offsetHeight;
    dpr = Math.min(cap, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    colors = {
      floor: v('--night-2'), face: v('--on-night'), line: v('--nb-line'), fine: v('--nb-line-fine'), edge: v('--nb-edge'),
      wall1: v('--nb-wall-1'), wall2: v('--nb-wall-2'), wall3: v('--nb-wall-3'),
      glass: { edge: v('--nb-edge'), top: v('--nb-glass-top'), s: v('--nb-glass-s'), w: v('--nb-glass-w') },
      solid: { edge: v('--nb-solid-edge'), top: v('--accent-on-night'), s: v('--nb-solid-s'), w: v('--nb-solid-w') },
    };
    dirty = true;
    place();
    if (reduce.matches) settle();
    else wake();
  }
  const ro = new ResizeObserver(measure);
  const onReduce = () => {
    last = performance.now();
    measure();
  };
  const onVisible = () => {
    last = performance.now();
    wake();
  };

  // First visit: sketch, then build. After that (and for reduced motion) the name is simply there.
  let seen = true;
  try {
    seen = sessionStorage.getItem('name-built') === '1';
    sessionStorage.setItem('name-built', '1');
  } catch {
    /* private windows may refuse storage; play it */
    seen = false;
  }
  last = performance.now();
  if (seen || reduce.matches || window.scrollY > 200) {
    grid = 1;
    turn = 1;
    letters.forEach((l) => {
      l.line = 1;
      l.up = true;
      l.fill.x = l.fill.to = l.rise.x = l.rise.to = 1;
    });
    block.drop = 1;
  } else {
    intro = 0;
    pose = SKETCH;
    view.rx.x = view.rx.to = SKETCH.rx;
    view.scale.x = view.scale.to = SKETCH.scale;
    letters.forEach((l, i) => after(0.62 + i * 0.042, () => (l.up = true)));
    after(0.62, aimView);
    after(1.45, () => (block.drop = 0.001));
  }
  ro.observe(root);
  measure();
  hero.addEventListener('pointermove', onMove);
  hero.addEventListener('pointerleave', onLeave);
  hero.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  hero.addEventListener('click', onClick);
  button.addEventListener('pointerenter', litOn);
  button.addEventListener('pointerleave', litOff);
  document.addEventListener('visibilitychange', onVisible);
  reduce.addEventListener('change', onReduce);

  return {
    toggle: () => setMode(!built),
    place,
    setLive(on) {
      live = on;
      if (on) {
        last = performance.now();
        wake();
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      hero.style.cursor = '';
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      hero.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      hero.removeEventListener('click', onClick);
      button.removeEventListener('pointerenter', litOn);
      button.removeEventListener('pointerleave', litOff);
      document.removeEventListener('visibilitychange', onVisible);
      reduce.removeEventListener('change', onReduce);
    },
  };
}
