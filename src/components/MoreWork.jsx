import { useRef } from 'react';
import { Icon } from './Icon.jsx';
import { useScene } from './ScenePanel.jsx';
import { createRowScene } from './rowScenes.js';
import { useSite } from '../i18n/index.jsx';

// One project as a row. The whole row is the link, and its scene listens to the whole row: pointing
// anywhere on it, or reaching it with the keyboard, plays the scene.
function Row({ it }) {
  const { t } = useSite();
  const row = useRef(null);
  const canvas = useRef(null);
  const scene = useScene({ id: `row-${it.scene}`, kind: it.scene, create: createRowScene, panel: row, canvas });
  const play = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || scene.current?.play();
  return (
    <li>
      <a
        className="more__row"
        href={it.href}
        ref={row}
        onPointerEnter={(e) => e.pointerType === 'mouse' && play()}
        onFocus={(e) => e.currentTarget.matches(':focus-visible') && play()}
      >
        <span className="more__pic" aria-hidden="true">
          <canvas ref={canvas} />
          <noscript>
            <img src={`${import.meta.env.BASE_URL}scenes/row-${it.scene}.webp`} alt="" />
          </noscript>
        </span>
        <span className="more__name">{it.name}</span>
        <span className="more__type">
          {it.type}, <span>{it.status.toLowerCase()}</span>
        </span>
        <span className="more__year t-mono">
          <span className="visually-hidden">{t.published}</span>
          {it.year}
        </span>
        <span className="more__go">
          <Icon name="arrow-right" />
        </span>
      </a>
    </li>
  );
}

export function MoreWork({ archive }) {
  const { t } = useSite();
  return (
    <section className="more" id="more" aria-labelledby="more-h">
      <h3 className="more__title t-h3" id="more-h">
        {t.moreWork}
      </h3>
      <div className="more__list">
        <p className="more__row more__row--head label" aria-hidden="true">
          <span>{t.moreHead[0]}</span>
          <span>{t.moreHead[1]}</span>
          <span>{t.moreHead[2]}</span>
          <span />
        </p>
        <ul>
          {archive.map((it) => (
            <Row key={it.name} it={it} />
          ))}
        </ul>
      </div>
    </section>
  );
}
