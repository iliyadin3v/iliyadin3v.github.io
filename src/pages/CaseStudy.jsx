import { useEffect, useRef, useState } from 'react';
import { Header } from '../components/Header.jsx';
import { Contact } from '../components/Sections.jsx';
import { Picture, ratio } from '../components/Picture.jsx';
import manifest from '../content/images.json';

const ratioNum = (name) => (manifest[name] ? manifest[name].width / manifest[name].height : 1);
import { Icon } from '../components/Icon.jsx';
import { CompareStates } from '../components/CompareStates.jsx';
import { DecisionLens } from '../components/DecisionLens.jsx';
import { OrderDemo } from '../components/OrderDemo.jsx';
import { Enlarge } from '../components/Enlarge.jsx';
import { ProjectScene } from '../components/ProjectScene.jsx';
import { useActiveSection } from '../lib/hooks.js';
import { useSite } from '../i18n/index.jsx';
import './CaseStudy.css';

// Reusable case-study layout. Content comes from a data file (see src/content/plater.js);
// each section's `type` picks its renderer.

function Paras({ items, className = '' }) {
  return items.map((p) => (
    <p key={p} className={className}>
      {p}
    </p>
  ));
}

// Wide pictures scroll sideways on phones. `start` (0 to 1) is where the first view begins, for
// pictures whose left side is empty.
function SideScroll({ label, start = 0, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (start && el.scrollWidth > el.clientWidth) el.scrollLeft = start * el.scrollWidth;
  }, [start]);
  return (
    <div className="cs-scroll" ref={ref} tabIndex={0} role="region" aria-label={label}>
      {children}
    </div>
  );
}

function TextMedia({ s }) {
  const { t } = useSite();
  return (
    <>
      <div className="cs-cols">
        <div className="cs-prose">
          <Paras items={s.body} />
        </div>
      </div>
      <div className="cs-media-pair" data-count={s.media.length}>
        {s.media.map((md) =>
          s.media.length === 1 ? (
            <figure key={md.image} className="cs-figure" data-tall={ratioNum(md.image) < 1.4 || undefined}>
              <SideScroll label={`${md.caption} ${t.scrollsSideways}`} start={md.start}>
                <div className="cs-shot" style={{ aspectRatio: ratio(md.image) }}>
                  <Picture name={md.image} alt={md.alt} sizes="(min-width: 1200px) 78vw, (min-width: 641px) 94vw, 960px" />
                </div>
              </SideScroll>
              <p className="cs-scroll__hint" aria-hidden="true">
                {t.scrollHint} <Icon name="arrow-right" size={14} />
              </p>
              <figcaption>{md.caption}</figcaption>
            </figure>
          ) : (
            <figure key={md.image}>
              <div className="cs-shot" style={{ aspectRatio: ratio(md.image) }}>
                <Picture name={md.image} alt={md.alt} sizes="(min-width: 1200px) 34vw, 94vw" />
              </div>
              {md.enlarge != null ? <Enlarge name={md.image} alt={md.alt} label={md.caption} at={md.enlarge} /> : null}
              <figcaption>{md.caption}</figcaption>
            </figure>
          )
        )}
      </div>
    </>
  );
}

function Problem({ s }) {
  const block = (b) => (
    <div className="cs-col-block">
      <h3 className="cs-h4">{b.heading}</h3>
      {b.body ? <p>{b.body}</p> : null}
      {b.items ? (
        <ul className="cs-ticks">
          {b.items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
  return (
    <>
      <div className="cs-prose cs-prose--lede">
        <Paras items={s.body} />
      </div>
      <div className="cs-three">
        {block(s.users)}
        {block(s.goals)}
        {block(s.constraints)}
      </div>
    </>
  );
}

function Findings({ s }) {
  const { t } = useSite();
  return (
    <>
      <p className="cs-prose cs-intro">{s.intro}</p>
      <ol className="findings">
        {s.findings.map((f) => (
          <li key={f.n} className="finding" id={`finding-${f.n}`}>
            <span className="finding__n" aria-hidden="true">
              {f.n}
            </span>
            <div className="finding__main">
              <h3 className="finding__title">
                <span className="visually-hidden">
                  {t.finding} {f.n}:{' '}
                </span>
                {f.title}
              </h3>
              <dl className="finding__dl">
                <div>
                  <dt>{t.observed}</dt>
                  <dd>{f.observed}</dd>
                </div>
                <div>
                  <dt>{t.cost}</dt>
                  <dd>{f.cost}</dd>
                </div>
                <div className="finding__fix">
                  <dt>{t.fix}</dt>
                  <dd>{f.fix}</dd>
                </div>
              </dl>
              <p className="finding__principle label">
                {t.heuristic}: {f.principle}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

function Gallery({ s }) {
  return (
    <>
      <p className="cs-prose cs-intro">{s.intro}</p>
      <div className="gallery">
        {s.items.map((it, i) => (
          <figure key={it.image} className={`gallery__item gallery__item--${i % 2 ? 'b' : 'a'}`}>
            <div className="cs-shot" style={{ aspectRatio: ratio(it.image) }}>
              <Picture name={it.image} alt={it.alt} sizes="(min-width: 1200px) 58vw, 94vw" />
            </div>
            {it.enlarge != null ? <Enlarge name={it.image} alt={it.alt} label={it.title} at={it.enlarge} /> : null}
            <figcaption>
              <h3 className="cs-h4">{it.title}</h3>
              <p>{it.body}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      {s.demo ? <OrderDemo /> : null}
    </>
  );
}

function Outcomes({ s }) {
  const { t } = useSite();
  return (
    <>
      <p className="cs-prose cs-intro">{s.intro}</p>
      <div className="outcomes">
        <table className="outcomes__table">
          <caption className="visually-hidden">{t.outcomesCaption}</caption>
          <thead>
            <tr>
              {t.outcomesHead.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {s.rows.map((r) => (
              <tr key={r.n}>
                <td className="t-mono">
                  <a href={`#finding-${r.n}`}>{r.n}</a>
                </td>
                <th scope="row">{r.area}</th>
                <td>
                  <span className="outcome-status" data-kind={r.kind}>
                    <span className="outcome-status__mark" aria-hidden="true" />
                    {r.status}
                  </span>
                </td>
                <td>{r.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="outcomes__foot">
        <a className="link-arrow" href={s.evidence.href} rel="noopener">
          {s.evidence.label} <Icon name="external" />
        </a>
        {/* Content still to be supplied (placeholder: true) stays off the page */}
        {s.metrics && !s.metrics.placeholder ? (
          <p className="outcomes__metrics">
            <span>{s.metrics.text}</span>
          </p>
        ) : null}
      </div>
    </>
  );
}

function Learning({ s }) {
  const { t } = useSite();
  return (
    <div className="learning">
      <div className="learning__limits">
        <h3 className="cs-h4">{t.limits}</h3>
        <ul className="cs-ticks">
          {s.limits.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </div>
      <div className="learning__lessons">
        <h3 className="cs-h4">{t.lessons}</h3>
        <dl className="lessons">
          {s.lessons.map((l) => (
            <div key={l.title}>
              <dt>{l.title}</dt>
              <dd>{l.body}</dd>
            </div>
          ))}
        </dl>
      </div>
      {s.next && !s.next.placeholder ? (
        <div className="learning__next">
          <h3 className="cs-h4">{s.next.heading}</h3>
          <ul className="cs-ticks">
            {s.next.items.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

// Three columns, one row each: a problem, its answer and where it lives, or a measure before and after.
// Rows with an `n` are numbered.
function Pairs({ s }) {
  const { t } = useSite();
  const numbered = s.rows[0].n != null;
  return (
    <>
      <p className="cs-prose cs-intro">{s.intro}</p>
      <div className="outcomes">
        <table className={`outcomes__table pairs__table${numbered ? '' : ' pairs__table--plain'}`}>
          <caption className="visually-hidden">{s.caption}</caption>
          <thead>
            <tr>
              {numbered ? (
                <th scope="col">
                  <span className="visually-hidden">{t.number}</span>
                </th>
              ) : null}
              {s.columns.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {s.rows.map((r) => (
              <tr key={r.problem}>
                {numbered ? <td className="t-mono pairs__n">{r.n}</td> : null}
                <th scope="row">{r.problem}</th>
                <td data-label={s.columns[1]}>{r.answer}</td>
                <td className="pairs__where" data-label={s.columns[2]}>
                  {r.where}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

// A wide image (a flow, a row of phones) with its prose above and optional notes or a callout below.
function FigureSection({ s }) {
  const { t } = useSite();
  return (
    <>
      {s.body ? (
        <div className="cs-prose cs-figure__prose">
          <Paras items={s.body} />
        </div>
      ) : null}
      <figure className="cs-figure">
        <SideScroll label={`${s.figCaption || s.heading} ${t.scrollsSideways}`} start={s.start}>
          <div className="cs-shot cs-shot--night" style={{ aspectRatio: ratio(s.image) }}>
            <Picture name={s.image} alt={s.alt} sizes="(min-width: 1520px) 1160px, (min-width: 1200px) 78vw, (min-width: 641px) 94vw, 960px" />
          </div>
        </SideScroll>
        <p className="cs-scroll__hint" aria-hidden="true">
          {t.scrollHint} <Icon name="arrow-right" size={14} />
        </p>
        {s.figCaption ? <figcaption>{s.figCaption}</figcaption> : null}
      </figure>
      {s.notes ? (
        <dl className="cs-notes">
          {s.notes.map((n) => (
            <div key={n.title}>
              <dt>{n.title}</dt>
              <dd>{n.body}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {s.callout ? (
        <aside className="cs-callout" aria-label={s.callout.heading}>
          <h3 className="cs-h4">{s.callout.heading}</h3>
          <p>{s.callout.body}</p>
        </aside>
      ) : null}
    </>
  );
}

// A row of single phone screens, each with a short title and note.
function Screens({ s }) {
  const { t } = useSite();
  return (
    <>
      {s.intro ? <p className="cs-prose cs-intro">{s.intro}</p> : null}
      <ul className="cs-screens" data-count={s.items.length} tabIndex={0} aria-label={t.screensCount(s.heading, s.items.length)}>
        {s.items.map((it) => (
          <li key={it.image}>
            <figure>
              <div className="cs-phone" style={{ aspectRatio: ratio(s.items[0].image) }}>
                <Picture name={it.image} alt={it.alt} sizes="(min-width: 1200px) 18vw, (min-width: 641px) 30vw, 72vw" />
              </div>
              <figcaption>
                <span className="cs-screens__title">{it.title}</span> {it.body}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </>
  );
}

// The project's own identity: type specimen, palette, values and the mark in use.
function System({ s }) {
  const { t } = useSite();
  return (
    <>
      <p className="cs-prose cs-intro">{s.intro}</p>
      <div className={`cs-system${ratioNum(s.specimen.image) > 3 ? ' cs-system--wide' : ''}`}>
        <figure className="cs-system__type">
          <div className="cs-shot" style={{ aspectRatio: ratio(s.specimen.image) }}>
            <Picture name={s.specimen.image} alt={s.specimen.alt} sizes="(min-width: 1200px) 50vw, 94vw" />
          </div>
          {s.specimen.enlarge != null ? <Enlarge name={s.specimen.image} alt={s.specimen.alt} label={s.typeface.name} at={s.specimen.enlarge} /> : null}
          <figcaption>
            <span className="cs-screens__title">{s.typeface.name}.</span> {s.typeface.note}
          </figcaption>
        </figure>
        <div className="cs-system__side">
          <div className="cs-system__group">
            <h3 className="cs-h4">{t.colour}</h3>
            <ul className="cs-swatches">
              {s.colors.map((c) => (
                <li key={c.hex}>
                  <span className="cs-swatches__chip" style={{ background: c.hex }} aria-hidden="true" />
                  <span className="cs-swatches__hex">{c.hex}</span>
                  {c.name ? <span className="cs-swatches__name">{c.name}</span> : null}
                </li>
              ))}
            </ul>
          </div>
          {s.values ? (
            <div className="cs-system__group">
              <h3 className="cs-h4">{s.values.heading}</h3>
              <ul className="cs-values">
                {s.values.items.map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
      {s.media ? (
        <div className="cs-media-pair cs-media-pair--even">
          {s.media.map((md) => (
            <figure key={md.image}>
              <div className={`cs-shot${md.fit === 'contain' ? ' cs-shot--contain' : ''}`} style={{ aspectRatio: '4 / 3' }}>
                <Picture name={md.image} alt={md.alt} sizes="(min-width: 1200px) 34vw, 94vw" />
              </div>
              <figcaption>{md.caption}</figcaption>
            </figure>
          ))}
        </div>
      ) : null}
    </>
  );
}

const RENDER = {
  pairs: Pairs,
  figure: FigureSection,
  screens: Screens,
  system: System,
  'text-media': TextMedia,
  problem: Problem,
  findings: Findings,
  compare: ({ s }) => (
    <>
      <p className="cs-prose cs-intro">{s.intro}</p>
      <CompareStates section={s} />
    </>
  ),
  lens: ({ s }) => (
    <>
      <p className="cs-prose cs-intro">{s.intro}</p>
      <DecisionLens section={s} />
    </>
  ),
  gallery: Gallery,
  outcomes: Outcomes,
  learning: Learning,
};

export function CaseStudy({ slug }) {
  const { content, t } = useSite();
  const study = content[slug];
  const ids = study.sections.map((s) => s.id);
  const active = useActiveSection(ids, { rootMargin: '-30% 0px -60% 0px' });
  const activeIndex = active ? ids.indexOf(active) : -1;
  // Below the last section nothing is current, but everything has been read: keep the marks. An
  // empty marker after it is watched in an area reaching from far above the page to the 30% line, so a jump
  // straight to the bottom counts too.
  const endRef = useRef(null);
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setFinished(e.isIntersecting), { rootMargin: '100000px 0px -70% 0px' });
    io.observe(endRef.current);
    return () => io.disconnect();
  }, []);
  // Each section drives the line under its own row in the list (CaseStudy.css, "reading track").
  const track = (i) => `--read-${i}`;

  return (
    <>
      <Header page="case" />
      <main id="main" className="cs">
        <header className="cs-hero" data-ground="night">
          <div className="page">
            <a className="cs-back link-arrow" href="/#work">
              <Icon name="arrow-left" /> {t.allWork}
            </a>
            <div className="cs-hero__grid">
              <h1 className={`cs-title${study.title.includes(' ') ? ' cs-title--long' : ''}`}>{study.title}</h1>
              <p className="cs-lede">{study.lede}</p>
            </div>
            <dl className="cs-meta">
              {study.meta.map((d) => (
                <div key={d.term}>
                  <dt>{d.term}</dt>
                  <dd>
                    {d.href ? (
                      <span className="status" data-live={d.live === false ? undefined : true}>
                        <span className="status__mark" aria-hidden="true" />
                        {d.detail}
                        {d.href ? (
                          <>
                            {', '}
                            <a href={d.href} rel="noopener">
                              {d.linkLabel}
                            </a>
                          </>
                        ) : null}
                      </span>
                    ) : (
                      d.detail
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="page cs-hero__figure">
            <div className="cs-hero__shot" style={{ aspectRatio: ratio(study.hero.image), viewTransitionName: study.hero.viewTransition }}>
              <Picture name={study.hero.image} alt={study.hero.alt} sizes="(min-width: 1520px) 1408px, 94vw" priority />
            </div>
            {study.hero.enlarge != null ? <Enlarge name={study.hero.image} alt={study.hero.alt} label={study.hero.caption} at={study.hero.enlarge} /> : null}
            <figcaption className="t-small t-muted">{study.hero.caption}</figcaption>
          </figure>
        </header>

        <div data-ground="paper">
        <div className="page cs-body" style={{ '--tracks': ids.map((_, i) => track(i)).join(', ') }}>
          <nav className="cs-toc" aria-label={t.onThisPage}>
            <div className="cs-toc__box">
              <p className="label cs-toc__head">{t.onThisPage}</p>
              <ol>
                {study.sections.map((s, i) => {
                  const served = finished || activeIndex > i;
                  return (
                    <li key={s.id} data-served={served || undefined} style={{ '--track': track(i) }}>
                      <a href={`#${s.id}`} aria-current={active === s.id ? 'location' : undefined}>
                        <span className="cs-toc__n t-mono" aria-hidden="true">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="cs-toc__name">{s.nav}</span>
                        {served ? <span className="visually-hidden">{t.read}</span> : null}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
          </nav>

          <div className="cs-sections">
            {study.sections.map((s, i) => {
              const R = RENDER[s.type];
              return (
                <section key={s.id} id={s.id} className={`cs-section cs-section--${s.type}`} style={{ '--track': track(i) }} aria-labelledby={`${s.id}-h`}>
                  <h2 className="t-h2 cs-section__h" id={`${s.id}-h`}>
                    {s.heading}
                  </h2>
                  {s.scene ? <ProjectScene kind={s.scene} /> : null}
                  {R ? <R s={s} /> : null}
                </section>
              );
            })}

            <div ref={endRef} aria-hidden="true" />
            <a className="cs-next" href={study.next.href} {...(study.next.external ? { rel: 'noopener' } : {})}>
              <span className="cs-next__label">{study.next.label}</span>
              <span className="cs-next__detail">{study.next.detail}</span>
              <Icon name={study.next.external ? 'external' : 'arrow-right'} size={20} />
            </a>
          </div>
        </div>
        </div>
      </main>
      <Contact elsewhere={slug !== 'plater'} />
    </>
  );
}
