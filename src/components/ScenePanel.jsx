import { useEffect, useRef, useState } from 'react';
import { useSite } from '../i18n/index.jsx';
import './ScenePanel.css';

// One 3D scene on a canvas, with its button. `create` is what draws it: pillarScenes.js on the home
// page, projectScenes.js on the project pages. The scene is built from its sketch the first time it
// comes into view and then plays its story once. The drawing is decorative (the text beside it
// carries the meaning), but its button is a real one, so the story also plays from the keyboard, and
// it says what happened for assistive tech.
const seenKey = (kind) => `scene-${kind}`;

export function ScenePanel({ kind, create, className }) {
  const { t } = useSite();
  const panel = useRef(null);
  const canvas = useRef(null);
  const scene = useRef(null);
  const [said, setSaid] = useState('');
  const [live, setLive] = useState(false);
  const asked = useRef(false);

  useEffect(() => {
    // only a visitor's own press is announced, not the first run
    // (a frame later, so a message that repeats is a change after the empty one and is read again)
    const onEnd = (stage) => asked.current && requestAnimationFrame(() => setSaid(t.scenes[kind].steps?.[stage] ?? t.scenes[kind].done));
    const s = create({ canvas: canvas.current, panel: panel.current, kind, onEnd });
    scene.current = s;
    setLive(true);
    let seen = false;
    try {
      seen = sessionStorage.getItem(seenKey(kind)) === '1';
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
          sessionStorage.setItem(seenKey(kind), '1');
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
  }, [kind, create, t]);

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
