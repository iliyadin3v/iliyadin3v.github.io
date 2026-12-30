import { useRef, useState } from 'react';
import manifest from '../content/images.json';
import { Picture } from './Picture.jsx';
import { Icon } from './Icon.jsx';
import { lockScroll } from './Header.jsx';
import { useSite } from '../i18n/index.jsx';
import './Enlarge.css';

// The sheet shows a desktop screen at about two thirds of its real size, where its text can be read
const WIDTH = 960;

// Phones only: a desktop screenshot shrunk to the width of a phone is too small to read, so the line
// under it opens the picture in a full-screen sheet that scrolls in both directions. `at` (0 to 1) is
// the point across the picture that the sheet opens on.
export function Enlarge({ name, alt, label, at = 0, className = '' }) {
  const { t } = useSite();
  const [open, setOpen] = useState(false);
  const sheet = useRef(null);
  const view = useRef(null);
  const width = Math.min(WIDTH, manifest[name]?.width ?? WIDTH);

  const show = () => {
    setOpen(true);
    lockScroll(true);
    sheet.current.showModal();
    const el = view.current;
    el.scrollTo(at * width - el.clientWidth / 2, 0);
  };
  // Runs for the button, Escape and the phone's own back gesture alike; focus returns by itself
  const closed = () => {
    lockScroll(false);
    setOpen(false);
  };

  return (
    <div className={`enlarge ${className}`}>
      <button type="button" className="enlarge__open" aria-haspopup="dialog" aria-label={`${t.enlarge}: ${label}`} onClick={show}>
        {t.enlarge} <Icon name="plus" size={14} />
      </button>
      <dialog className="enlarge__sheet" ref={sheet} aria-label={label} data-ground="night" onClose={closed}>
        <div className="enlarge__bar">
          <p className="enlarge__label">{label}</p>
          <button type="button" className="enlarge__close" onClick={() => sheet.current.close()}>
            {t.close}
          </button>
        </div>
        <div className="enlarge__view" ref={view} tabIndex={0} role="region" aria-label={t.scrollsBoth}>
          {/* the box is there from the start, so the sheet can open on its point before the file arrives */}
          <div className="enlarge__pic" style={{ width, aspectRatio: `${manifest[name]?.width} / ${manifest[name]?.height}` }}>
            {open ? <Picture name={name} alt={alt} sizes={`${width}px`} priority /> : null}
          </div>
        </div>
      </dialog>
    </div>
  );
}
