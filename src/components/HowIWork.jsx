import { useEffect, useRef, useState } from 'react';
import './HowIWork.css';
import { useSite } from '../i18n/index.jsx';
import { Icon } from './Icon.jsx';
import { Picture } from './Picture.jsx';

/* "How I work on Plater": the plan as four steps on a ruled line, then the same four steps as they
   really went, on a straight track from the start of the project to today. The track is a set of
   tabs: each stop opens what happened, next to a screen from the work. Its columns match the plan's,
   so every stop sits under the step it answers, and picking a step picks its stop. */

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

const two = (i) => String(i + 1).padStart(2, '0');

export function HowIWork({ data }) {
  const { t } = useSite();
  const { steps } = data;
  const last = steps.length - 1;
  // `from` is the stop we came from, so the track fills or empties one stretch after another
  const [{ active, from }, setPlace] = useState({ active: 0, from: 0 });
  const [idealRef, idealState] = useEntrance(0.35);
  const [trackRef, trackState] = useEntrance(0.6);
  const tabs = useRef([]);
  const pick = (i) => setPlace((p) => (p.active === i ? p : { active: i, from: p.active }));

  const onKeyDown = (e) => {
    const to = { ArrowRight: Math.min(active + 1, last), ArrowLeft: Math.max(active - 1, 0), Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to);
    tabs.current[to].focus();
  };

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
              <button type="button" className="hiw-step__btn" aria-pressed={active === i} aria-controls={`hiw-panel-${s.id}`} onClick={() => pick(i)}>
                <span className="hiw-step__n t-mono">{two(i)}</span>
                <span className="hiw-step__title">{s.title}</span>
              </button>
              <p className="hiw-step__body">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="hiw-real" role="group" aria-labelledby="hiw-real-h">
        <h4 className="hiw__h" id="hiw-real-h">
          {data.real.lead} <span className="hiw__h-tail">{data.real.tail}</span>
        </h4>

        <div className="hiw-track" ref={trackRef} data-anim={trackState}>
          <p className="hiw-track__ends">
            <span>{data.start}</span>
            <span data-on={active === last || undefined}>{data.end}</span>
          </p>
          <div className="hiw-tabs" role="tablist" aria-labelledby="hiw-real-h" onKeyDown={onKeyDown}>
            {steps.map((s, i) => (
              <button
                key={s.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`hiw-tab-${s.id}`}
                className="hiw-tab"
                aria-selected={active === i}
                aria-controls={`hiw-panel-${s.id}`}
                tabIndex={active === i ? 0 : -1}
                data-done={i < active || undefined}
                style={{ '--i': i, '--order': i > from ? i - from - 1 : Math.max(0, from - i) }}
                onClick={() => pick(i)}
              >
                <span className="hiw-tab__fill" aria-hidden="true" />
                <span className="hiw-tab__stop" aria-hidden="true" />
                <span className="hiw-tab__n t-mono">{two(i)}</span>
                <span className="hiw-tab__title">{s.real.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* every panel sits in the same cell, so the stage is as tall as the tallest one and nothing
            below it moves when the selection changes */}
        <div className="hiw-stage">
          {steps.map((s, i) => (
            <div key={s.id} className="hiw-panel" role="tabpanel" id={`hiw-panel-${s.id}`} aria-labelledby={`hiw-tab-${s.id}`} tabIndex={0} data-on={active === i || undefined}>
              <div className="hiw-panel__text">
                <p className="hiw-panel__title" aria-hidden="true">
                  {s.real.title}
                </p>
                <p className="hiw-panel__body">{s.real.body}</p>
              </div>
              <div className="hiw-panel__shots" data-count={s.real.shots.length}>
                {s.real.shots.map((shot) => (
                  <figure key={shot.image} className="hiw-shot">
                    <div className="hiw-shot__frame" data-fit={shot.fit}>
                      <Picture
                        name={shot.image}
                        alt={shot.alt}
                        sizes={shot.crop ? '(min-width: 960px) 62vw, 110vw' : '(min-width: 960px) 54vw, 94vw'}
                        style={shot.crop && { '--crop-w': shot.crop[0], '--crop-x': shot.crop[1], '--crop-y': shot.crop[2] }}
                      />
                    </div>
                    <figcaption className="label">{shot.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ))}
          <div className="hiw-nav">
            <button type="button" className="hiw-nav__btn" aria-label={t.previousStep} aria-disabled={active === 0} onClick={() => active > 0 && pick(active - 1)}>
              <Icon name="arrow-left" />
            </button>
            <button type="button" className="hiw-nav__btn" aria-label={t.nextStep} aria-disabled={active === last} onClick={() => active < last && pick(active + 1)}>
              <Icon name="arrow-right" />
            </button>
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
