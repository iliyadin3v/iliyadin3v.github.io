import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSite } from '../i18n/index.jsx';
import { createNameScene } from './nameScene.js';
import './NameBuilt.css';

// The opening's object: the name standing as solid letters on a drafting grid. nameScene.js draws it
// on a canvas and brings it to life; the switch on the grid is a real button, so it also works from
// the keyboard. The page's h1 carries the name for assistive tech.
//
// Without scripts the same name is there as a still: real type on an axonometric plane, its walls one
// stack of fine text-shadows. Each step is offset along the in-plane direction that projects straight
// down on screen at this angle (dx = -0.5774·dy, and 1.2839em of dy per em of depth).
const DEPTH = 0.21;
const STEPS = 120;
const band = (t) => (t <= 0.2 ? 'var(--nb-wall-1)' : t <= 0.82 ? 'var(--nb-wall-2)' : 'var(--nb-wall-3)');
const WALLS = Array.from({ length: STEPS }, (_, i) => {
  const t = (i + 1) / STEPS;
  return `${(-0.7413 * DEPTH * t).toFixed(4)}em ${(1.2839 * DEPTH * t).toFixed(4)}em ${band(t)}`;
}).join(',');

// the page is prerendered, where layout effects only warn
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function NameBuilt({ name, still }) {
  const { t } = useSite();
  const root = useRef(null);
  const canvas = useRef(null);
  const button = useRef(null);
  const scene = useRef(null);
  const [built, setBuilt] = useState(true);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const s = createNameScene({ canvas: canvas.current, root: root.current, hero: root.current.closest('.hero'), button: button.current, onMode: setBuilt });
    scene.current = s;
    setLive(true);
    return () => {
      scene.current = null;
      s.destroy();
    };
  }, []);
  useEffect(() => scene.current?.setLive(!still), [still]);
  // the label just changed length, so the button is centred on its switch again
  useIsoLayoutEffect(() => scene.current?.place(), [built]);

  return (
    <>
      <div className="nb" ref={root} aria-hidden="true" data-live={live || undefined} data-mode={built ? 'built' : 'sketch'} style={{ '--nb-depth': `${DEPTH}em` }}>
        <div className="nb__still">
          <div className="nb__floor" />
          <span className="nb__cast">{name}</span>
          <span className="nb__face" style={{ textShadow: WALLS }}>
            {name}
          </span>
        </div>
        <canvas className="nb__canvas" ref={canvas} />
      </div>
      <button className="nb-switch" type="button" ref={button} data-live={live || undefined} onClick={() => scene.current?.toggle()}>
        <span className="nb-switch__hit" aria-hidden="true" />
        <span className="nb-switch__label">{built ? t.nameSketch : t.nameBuild}</span>
      </button>
    </>
  );
}
