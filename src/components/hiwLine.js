/* The "real world" line in How I work, built as one continuous curve rather than a spline through
   picked points, so it bends without a single corner.

   The pen moves along the baseline at a steady pace. Inside each knot's stretch it also swings
   forward, back and forward again while it rises and falls, and where the back swing outruns the
   pace the line crosses itself: a cursive loop. Every swing and rise is shaped so its slope and its
   bend are zero where it starts and ends, which is what lets the loops grow out of the line and
   settle back into it with no visible joint. A long, low drift keeps the line from looking ruled.

   The curve is then written as cubic Béziers whose handles follow its exact direction, split until
   each one sits within a fraction of a unit of the true curve. */

const TAU = Math.PI * 2;

// Rises from 0 to 1 and back over one turn, flat (no slope, no bend) at both ends.
const rise = (th) => Math.sin(th / 2) ** 4;
// Forward, back, forward again over one turn, also flat at both ends; zero at the middle.
const swing = (th) => Math.sin(th) * (1 - Math.cos(th));

export function point(spec, s) {
  let x = s;
  let y = spec.y;
  const span = spec.to - spec.from;
  // the drift: two slow waves, faded out at both ends so the line starts and ends on its baseline
  const fade = Math.sin((Math.PI * (s - spec.from)) / span) ** 2;
  y += fade * spec.drift * (Math.sin((TAU * s) / spec.w * 1.3 + 0.6) + 0.6 * Math.sin((TAU * s) / spec.w * 2.9 + 2.1));
  for (const v of spec.waves || []) {
    const u = (s - (v.c - v.half)) / (2 * v.half);
    if (u > 0 && u < 1) y += v.h * rise(TAU * u);
  }
  for (const k of spec.knots) {
    const u = (s - (k.c - k.half)) / (2 * k.half);
    if (u <= 0 || u >= 1) continue;
    const th = TAU * u;
    const dy = (k.up ? -1 : 1) * k.h * rise(th);
    x += k.back * swing(th) - (k.lean || 0) * dy;
    y += dy;
  }
  return [x, y];
}

const tangent = (spec, s) => {
  const e = 1e-3;
  const a = point(spec, s - e);
  const b = point(spec, s + e);
  return [(b[0] - a[0]) / (2 * e), (b[1] - a[1]) / (2 * e)];
};

const bez = (p0, c1, c2, p3, t) => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * p0[i] + 3 * u * u * t * c1[i] + 3 * u * t * t * c2[i] + t * t * t * p3[i]);
};

// Hermite segments between s0 and s1, split until each stays within `tol` of the curve.
function segments(spec, s0, s1, tol, out) {
  const p0 = point(spec, s0);
  const p3 = point(spec, s1);
  const d0 = tangent(spec, s0);
  const d1 = tangent(spec, s1);
  const k = (s1 - s0) / 3;
  const c1 = [p0[0] + d0[0] * k, p0[1] + d0[1] * k];
  const c2 = [p3[0] - d1[0] * k, p3[1] - d1[1] * k];
  let err = 0;
  for (const t of [0.25, 0.5, 0.75]) {
    const a = bez(p0, c1, c2, p3, t);
    const b = point(spec, s0 + (s1 - s0) * t);
    err = Math.max(err, Math.hypot(a[0] - b[0], a[1] - b[1]));
  }
  if (err > tol && s1 - s0 > 0.5) {
    const m = (s0 + s1) / 2;
    segments(spec, s0, m, tol, out);
    segments(spec, m, s1, tol, out);
  } else out.push({ p0, c1, c2, p3 });
}

const f = (n) => Math.round(n * 10) / 10;
const pathOf = (segs) => `M${f(segs[0].p0[0])} ${f(segs[0].p0[1])}` + segs.map(({ c1, c2, p3 }) => `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p3[0])} ${f(p3[1])}`).join('');

function lengthOf(spec, s0, s1) {
  let len = 0;
  let prev = point(spec, s0);
  const n = Math.max(8, Math.ceil((s1 - s0) * 2));
  for (let i = 1; i <= n; i++) {
    const p = point(spec, s0 + ((s1 - s0) * i) / n);
    len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    prev = p;
  }
  return len;
}

// The open middle of a knot, between the two strokes where it crosses itself: its centre is where
// the pin sits, and `room` is how far that centre is from the nearest stroke.
function eye(spec, k) {
  const n = 600;
  const s0 = k.c - k.half;
  const pts = Array.from({ length: n + 1 }, (_, i) => point(spec, s0 + (2 * k.half * i) / n));
  const cross = (a, b, c, d) => {
    const den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
    if (Math.abs(den) < 1e-9) return null;
    const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den;
    const u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den;
    return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])] : null;
  };
  let hit = null;
  for (let i = 0; i < n / 2 && !hit; i++) {
    for (let j = n - 1; j > n / 2 && !hit; j--) {
      const p = cross(pts[i], pts[i + 1], pts[j], pts[j + 1]);
      if (p) hit = { i, j, p };
    }
  }
  if (!hit) throw new Error(`knot at ${k.c} does not cross itself`);
  const poly = [hit.p, ...pts.slice(hit.i + 1, hit.j + 1)];
  let a = 0;
  let cx = 0;
  let cy = 0;
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const w = p[0] * q[1] - q[0] * p[1];
    a += w;
    cx += (p[0] + q[0]) * w;
    cy += (p[1] + q[1]) * w;
  });
  const center = [cx / (3 * a), cy / (3 * a)];
  const room = Math.min(...poly.map((p) => Math.hypot(p[0] - center[0], p[1] - center[1])));
  return { center, room };
}

// Parts in drawing order, each its own path so a knot can light up alone: the lead and the
// connectors between knots, each knot from where it leaves the line to where it rejoins it, and
// the last stretch after the final knot.
export function buildLine(spec, tol = 0.15) {
  const cuts = [{ s: spec.from, tag: 'lead' }];
  spec.knots.forEach((k, i) => {
    cuts.push({ s: k.c - k.half, tag: i });
    cuts.push({ s: k.c + k.half, tag: i === spec.knots.length - 1 ? 'tail' : 'lead' });
  });
  const parts = cuts.map((c, i) => {
    const s1 = i + 1 < cuts.length ? cuts[i + 1].s : spec.to;
    const segs = [];
    // the coarse first pass keeps the split points even; the tolerance does the rest
    const steps = Math.max(1, Math.ceil((s1 - c.s) / 24));
    for (let j = 0; j < steps; j++) segments(spec, c.s + ((s1 - c.s) * j) / steps, c.s + ((s1 - c.s) * (j + 1)) / steps, tol, segs);
    return { tag: c.tag, d: pathOf(segs), len: lengthOf(spec, c.s, s1) };
  });
  const total = parts.reduce((sum, p) => sum + p.len, 0);
  let run = 0;
  for (const p of parts) {
    p.start = run / total;
    p.share = p.len / total;
    run += p.len;
  }
  const knotAt = spec.knots.map((_, i) => {
    const p = parts.find((q) => q.tag === i);
    return p.start + p.share * 0.5;
  });
  const eyes = spec.knots.map((k) => eye(spec, k));
  // the box hugs the drawing, with room for the stroke and the end dots
  let minY = Infinity;
  let maxY = -Infinity;
  for (let s = spec.from; s <= spec.to; s += 0.5) {
    const [, y] = point(spec, s);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const top = Math.floor(minY - 12);
  const h = Math.ceil(maxY + 12) - top;
  return {
    w: spec.w,
    y: spec.y,
    parts,
    knotAt,
    centers: eyes.map((e) => e.center),
    room: eyes.map((e) => e.room),
    start: point(spec, spec.from),
    end: point(spec, spec.to),
    top,
    h,
  };
}
