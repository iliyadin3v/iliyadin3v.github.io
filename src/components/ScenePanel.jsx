import { useEffect, useRef, useState } from 'react';
import { useSite } from '../i18n/index.jsx';
import './ScenePanel.css';

const seenKey = (id) => `scene-${id}`;

// Runs a scene on a canvas: built from its sketch the first time its panel comes into view, after
// which it plays its story once; on a return visit it stands finished. `id` is what the visit
// remembers it by, `onEnd` hears where each story ended, `onReady` that it can be asked to play.
export function useScene({ id, kind, create, panel, canvas, onEnd, onReady }) {
  const scene = useRef(null);
  const calls = useRef({});
  calls.current = { onEnd, onReady };
  useEffect(() => {
    const s = create({ canvas: canvas.current, panel: panel.current, kind, onEnd: (stage) => calls.current.onEnd?.(stage) });
    scene.current = s;
    calls.current.onReady?.();
    let seen = false;
    try {
      seen = sessionStorage.getItem(seenKey(id)) === '1';
    } catch {
      /* private windows may refuse storage; play it */
    }
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries.at(-1); // fast scrolling can deliver several at once: the latest counts
        // each scene runs only while it is on screen itself: on phones the section is several screens tall
        s.setLive(e.isIntersecting);
        if (!e.isIntersecting || (!seen && e.intersectionRatio < 0.45)) return;
        s.begin(seen);
        try {
          sessionStorage.setItem(seenKey(id), '1');
        } catch {
          /* as above */
        }
      },
      { threshold: [0, 0.45] },
    );
    io.observe(panel.current);
    return () => {
      io.disconnect();
      scene.current = null;
      s.destroy();
    };
  }, [id, kind, create, panel, canvas]);
  return scene;
}

// One scene with its button. `create` is what draws it: pillarScenes.js on the home page,
// projectScenes.js on the project pages. The drawing is decorative (the text beside it carries the
// meaning), but its button is a real one, so the story also plays from the keyboard, and it says
// what happened for assistive tech.
export function ScenePanel({ kind, create, className }) {
  const { t } = useSite();
  const panel = useRef(null);
  const canvas = useRef(null);
  const [said, setSaid] = useState('');
  const [live, setLive] = useState(false);
  const asked = useRef(false);
  const scene = useScene({
    id: kind,
    kind,
    create,
    panel,
    canvas,
    // only a visitor's own press is announced, not the first run
    // (a frame later, so a message that repeats is a change after the empty one and is read again)
    onEnd: (stage) => asked.current && requestAnimationFrame(() => setSaid(t.scenes[kind].steps?.[stage] ?? t.scenes[kind].done)),
    onReady: () => setLive(true),
  });

  return (
    <div className={className} ref={panel}>
      <div className="ps" aria-hidden="true">
        <canvas className="ps__canvas" ref={canvas} />
        <noscript>
          <img className="ps__still" src={`${import.meta.env.BASE_URL}scenes/${kind}.webp`} alt="" />
        </noscript>
      </div>
      <button
        className="ps-play"
        type="button"
        data-live={live || undefined}
        onClick={() => {
          asked.current = true;
          setSaid('');
          scene.current?.play();
        }}
      >
        {t.scenes[kind].play}
      </button>
      <span className="visually-hidden" role="status">
        {said}
      </span>
    </div>
  );
}
