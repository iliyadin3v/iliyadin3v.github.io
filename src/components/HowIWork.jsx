import { useEffect, useRef, useState } from 'react';
import './HowIWork.css';
import { buildLine } from './hiwLine.js';

/* "How I work on Plater": the plan as four straight steps on a ruled line, then the same work as it
   really went, drawn as one line that loops once per step. A step and its loop are one selection:
   pick either and both light up, and the note under the line says what actually happened.

   The line is one continuous curve (see hiwLine.js), so it bends without a corner anywhere. Each
   knot is set by where it sits (c), how much of the line it takes (half), how far the pen swings
   back (back: about 0.6 of half on wide screens, rounder still on phones), how high it climbs (h),
   which side of the line it falls on (up) and how far it leans. Wide screens and phones get their
   own proportions: phones need bigger loops on a shorter line, so each pin has room inside its loop
   down to a 320px screen. */

const WIDE = {
  w: 1280,
  y: 150,
  from: 6,
  to: 1274,
  drift: 5,
  waves: [{ c: 750, half: 80, h: 30 }],
  knots: [
    { c: 290, half: 100, back: 62, h: 118, up: true, lean: 0.1 },
    { c: 560, half: 95, back: 59, h: 104, up: false, lean: -0.12 },
    { c: 930, half: 92, back: 57, h: 128, up: true, lean: -0.14 },
    { c: 1115, half: 88, back: 55, h: 100, up: true, lean: 0.12 },
  ],
};

const NARROW = {
  w: 400,
  y: 120,
  from: 4,
  to: 396,
  drift: 2,
  waves: [],
  knots: [
    { c: 60, half: 46, back: 38, h: 70, up: true, lean: 0.08 },
    { c: 153, half: 46, back: 38, h: 64, up: false, lean: -0.08 },
    { c: 246, half: 46, back: 38, h: 76, up: true, lean: -0.1 },
    { c: 339, half: 45, back: 37, h: 66, up: true, lean: 0.08 },
  ],
};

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
      <circle className="hiw-line__start" cx={line.start[0]} cy={line.start[1]} r={line.w > 600 ? 5 : 4.5} />
      <circle
        className="hiw-line__end"
        cx={line.end[0]}
        cy={line.end[1]}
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
