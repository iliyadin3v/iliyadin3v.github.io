import { useEffect, useRef, useState } from 'react';
import './HowIWork.css';

/* "How I work on Plater": the plan as four straight steps on a ruled line, then the same work as it
   really went, drawn as one line that knots once per step. A step and its knot are one selection:
   pick either and both light up, and the note under the line says what actually happened.

   The line is built here, not drawn in a tool: each knot is an ellipse the pen goes round once,
   entering low on the left and crossing its own stroke on the way out, and the points are joined
   with a Catmull-Rom spline. Wide screens and phones get their own proportions (phones need
   bigger knots on a shorter line), from the same recipe. */

const WIDE = {
  w: 1280,
  y: 150,
  lead: [[4, 150], [90, 151], [168, 149]],
  knots: [
    { cx: 318, rx: 58, ry: 52, up: true, tilt: -10 },
    { cx: 590, rx: 42, ry: 36, up: false, tilt: 8, before: [[470, 146]] },
    { cx: 960, rx: 40, ry: 56, up: true, tilt: 12, pre: false, before: [[702, 142], [742, 166], [778, 206], [812, 222], [848, 210], [880, 190]] },
    { cx: 1106, rx: 33, ry: 28, up: true, tilt: -6, before: [[1034, 150]] },
  ],
  tail: [[1200, 150], [1238, 150], [1276, 150]],
};

const NARROW = {
  w: 400,
  y: 120,
  lead: [[3, 120]],
  knots: [
    { cx: 66, rx: 34, ry: 36, up: true, tilt: -8, post: false },
    { cx: 168, rx: 30, ry: 30, up: false, tilt: 8, pre: false, post: false },
    { cx: 262, rx: 26, ry: 40, up: true, tilt: 10, pre: false },
    { cx: 345, rx: 22, ry: 22, up: true, tilt: -6, pre: false },
  ],
  tail: [[397, 120]],
};

// One knot, the way a pen writes a cursive loop: from the line it dips a little, rises into the
// ellipse, goes up its right side, over the top and down its left, then leaves heading down and to
// the right, crossing its own way in, and settles back on the line. `up: false` mirrors it below
// the line; `tilt` leans the ellipse so no two knots look stamped.
function knotPoints({ cx, rx, ry, up, tilt = 0, pre = true, post = true }, y) {
  const cy = y - 0.95 * ry;
  const t = (tilt * Math.PI) / 180;
  const lean = ([x, yy]) => [cx + (x - cx) * Math.cos(t) - (yy - cy) * Math.sin(t), cy + (x - cx) * Math.sin(t) + (yy - cy) * Math.cos(t)];
  const flip = ([x, yy]) => (up ? [x, yy] : [x, 2 * y - yy]);
  const pts = [];
  if (pre) pts.push([cx - 1.5 * rx, y]);
  pts.push([cx - 0.72 * rx, y + 0.62 * ry]);
  for (let deg = 60; deg >= -240; deg -= 30) {
    const a = (deg * Math.PI) / 180;
    pts.push(lean([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]));
  }
  pts.push([cx + 0.72 * rx, y + 0.62 * ry]);
  if (post) pts.push([cx + 1.5 * rx, y]);
  return { pts: pts.map(flip), center: flip([cx, cy]) };
}

const f = (n) => Math.round(n * 10) / 10;

function cubicLength(p0, c1, c2, p3) {
  let len = 0;
  let prev = p0;
  for (let i = 1; i <= 10; i++) {
    const t = i / 10;
    const u = 1 - t;
    const x = u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0];
    const yy = u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1];
    len += Math.hypot(x - prev[0], yy - prev[1]);
    prev = [x, yy];
  }
  return len;
}

// Points in order, tagged by part: 'lead', a knot index, a connector before a knot, or 'tail'. The
// spline runs through every point; each part becomes its own path so a knot can light up alone.
function buildLine(spec) {
  const pts = [];
  const part = [];
  const push = (list, tag) => list.forEach((p) => (pts.push(p), part.push(tag)));
  push(spec.lead, 'lead');
  const centers = [];
  spec.knots.forEach((k, i) => {
    if (k.before) push(k.before, 'lead');
    const { pts: kp, center } = knotPoints(k, spec.y);
    push(kp, i);
    centers.push(center);
  });
  push(spec.tail, 'tail');

  // Uniform Catmull-Rom to cubic Bézier, one curve per pair of points. A curve belongs to a knot only
  // when both its ends do, so each knot path starts where the pen leaves the line and ends where it
  // rejoins it; everything between knots is connector, and the last stretch is the tail.
  const at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const parts = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    const tag = part[i] === part[i + 1] ? part[i] : part[i + 1] === 'tail' ? 'tail' : 'lead';
    const last = parts[parts.length - 1];
    const seg = `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
    const len = cubicLength(p1, c1, c2, p2);
    if (last && last.tag === tag) {
      last.d += seg;
      last.len += len;
    } else parts.push({ tag, d: `M${f(p1[0])} ${f(p1[1])}${seg}`, len });
  }
  // Timing for the draw: each part takes its share of the whole stroke, at one steady pen speed.
  const total = parts.reduce((s, p) => s + p.len, 0);
  let run = 0;
  for (const p of parts) {
    p.start = run / total;
    p.share = p.len / total;
    run += p.len;
  }
  const knotAt = spec.knots.map((_, i) => {
    const p = parts.find((q) => q.tag === i);
    return p.start + p.share * 0.55;
  });
  // The box hugs the drawing: from just above the highest loop to just below the lowest.
  const ys = pts.map((p) => p[1]);
  const top = Math.floor(Math.min(...ys) - 14);
  const h = Math.ceil(Math.max(...ys) + 14) - top;
  return { ...spec, parts, centers, knotAt, top, h };
}

const LINES = { wide: buildLine(WIDE), narrow: buildLine(NARROW) };
const DRAW_MS = 2600;

// Plays the entrance once, when the block is well on screen. Server markup and reduced motion show
// the finished state; the entrance is armed only after hydration, for a block still below the fold.
function useEntrance(threshold) {
  const ref = useRef(null);
  const [state, setState] = useState('done');
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setState('ready');
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setState('play');
        io.disconnect();
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, state];
}

function Line({ line, which, active }) {
  return (
    <svg className={`hiw-line__svg hiw-line__svg--${which}`} viewBox={`0 ${line.top} ${line.w} ${line.h}`} aria-hidden="true" focusable="false">
      {line.parts.map((p, i) => (
        <path
          key={i}
          className="hiw-seg"
          d={p.d}
          pathLength="1"
          data-tail={p.tag === 'tail' || undefined}
          data-on={typeof p.tag === 'number' && p.tag === active ? true : undefined}
          style={{ '--d': `${Math.round(p.start * DRAW_MS)}ms`, '--t': `${Math.max(1, Math.round(p.share * DRAW_MS))}ms` }}
        />
      ))}
      <circle className="hiw-line__start" cx={line.lead[0][0] + 3} cy={line.y} r={line.w > 600 ? 5 : 4.5} />
      <circle
        className="hiw-line__end"
        cx={line.tail[line.tail.length - 1][0] - 4}
        cy={line.y}
        r={line.w > 600 ? 6 : 5.5}
        style={{ '--d': `${DRAW_MS}ms` }}
      />
    </svg>
  );
}

export function HowIWork({ data }) {
  const [active, setActive] = useState(null);
  const [touched, setTouched] = useState(false);
  const [idealRef, idealState] = useEntrance(0.35);
  const [realRef, realState] = useEntrance(0.45);
  const pick = (i) => {
    setTouched(true);
    setActive((a) => (a === i ? null : i));
  };

  // Once the pen has finished, the first knot lights up and its note appears, so the line shows
  // what a knot does before anyone has to guess. Only until the visitor picks one themselves; the
  // note is announced to screen readers only for their own choices.
  const armed = useRef(realState);
  armed.current = realState;
  const touchedRef = useRef(false);
  touchedRef.current = touched;
  useEffect(() => {
    const el = realRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    let timer;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const wait = armed.current === 'done' ? 400 : DRAW_MS + 350;
        timer = setTimeout(() => !touchedRef.current && setActive((a) => (a === null ? 0 : a)), wait);
      },
      { threshold: 0.45 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [realRef]);
  const steps = data.steps;
  const note = active === null ? null : steps[active];

  return (
    <section className="hiw" aria-labelledby="hiw-ideal-h">
      <div className="hiw-ideal" ref={idealRef} data-anim={idealState}>
        <h4 className="hiw__h" id="hiw-ideal-h">
          {data.ideal.lead} <span className="hiw__h-tail">{data.ideal.tail}</span>
        </h4>
        <ol className="hiw-steps">
          {steps.map((s, i) => (
            <li key={s.id} className="hiw-step" data-on={active === i || undefined} style={{ '--i': i }}>
              <span className="hiw-step__node" aria-hidden="true" />
              <button type="button" className="hiw-step__btn" aria-pressed={active === i} aria-controls="hiw-note" onClick={() => pick(i)}>
                <span className="hiw-step__n t-mono">{String(i + 1).padStart(2, '0')}</span>
                <span className="hiw-step__title">{s.title}</span>
              </button>
              <p className="hiw-step__body">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="hiw-real" ref={realRef} data-anim={realState} aria-labelledby="hiw-real-h" role="group">
        <h4 className="hiw__h" id="hiw-real-h">
          {data.real.lead} <span className="hiw__h-tail">{data.real.tail}</span>
        </h4>
        <div
          className="hiw-line"
          style={{
            '--draw': `${DRAW_MS}ms`,
            '--wbase': `${((LINES.wide.y - LINES.wide.top) / LINES.wide.h) * 100}%`,
          }}
        >
          <div className="hiw-line__box">
            <Line line={LINES.wide} which="wide" active={active} />
            <Line line={LINES.narrow} which="narrow" active={active} />
            {steps.map((s, i) => {
              const w = LINES.wide;
              const n = LINES.narrow;
              return (
                <button
                  key={s.id}
                  type="button"
                  className="hiw-pin"
                  aria-pressed={active === i}
                  aria-controls="hiw-note"
                  aria-label={`${s.title}: ${s.knot.title}`}
                  onClick={() => pick(i)}
                  style={{
                    '--wx': `${(w.centers[i][0] / w.w) * 100}%`,
                    '--wy': `${((w.centers[i][1] - w.top) / w.h) * 100}%`,
                    '--nx': `${(n.centers[i][0] / n.w) * 100}%`,
                    '--ny': `${((n.centers[i][1] - n.top) / n.h) * 100}%`,
                    '--wd': `${Math.round(w.knotAt[i] * DRAW_MS)}ms`,
                    '--nd': `${Math.round(n.knotAt[i] * DRAW_MS)}ms`,
                  }}
                >
                  <span className="t-mono" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
            <p className="hiw-line__ends" aria-hidden="true">
              <span>{data.start}</span>
              <span className="hiw-line__end-label">{data.end}</span>
            </p>
          </div>
        </div>

        {/* the note sits under its knot on wide screens */}
        <div
          className="hiw-note"
          id="hiw-note"
          style={{ '--wx': active === null ? '0%' : `${(LINES.wide.centers[active][0] / LINES.wide.w) * 100}%` }}
        >
          {/* every note sits in the same cell, invisibly, so the box is as tall as the longest one and
              nothing below it moves when the selection changes */}
          <div className="hiw-note__sizer" aria-hidden="true">
            <p className="hiw-note__hint">{data.hint}</p>
            {steps.map((s, i) => (
              <div key={s.id} className="hiw-note__card">
                <p className="hiw-note__step">
                  <span className="t-mono">{String(i + 1).padStart(2, '0')}</span> {s.title}
                </p>
                <p className="hiw-note__title">{s.knot.title}</p>
                <p className="hiw-note__body">{s.knot.body}</p>
              </div>
            ))}
          </div>
          <div className="hiw-note__live" aria-live={touched ? 'polite' : 'off'}>
            {note ? (
              <div className="hiw-note__card" key={note.id}>
                <p className="hiw-note__step">
                  <span className="t-mono">{String(active + 1).padStart(2, '0')}</span> {note.title}
                </p>
                <p className="hiw-note__title">{note.knot.title}</p>
                <p className="hiw-note__body">{note.knot.body}</p>
              </div>
            ) : (
              <p className="hiw-note__hint">{data.hint}</p>
            )}
          </div>
        </div>

        <div className="hiw-words">
          <p className="hiw-words__story">{data.story}</p>
          <p className="hiw-words__stance">
            {data.stance.text}{' '}
            <a href="#contact" className="hiw-words__link">
              {data.stance.link}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
