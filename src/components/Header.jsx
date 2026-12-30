import { useLayoutEffect, useEffect, useRef, useState } from 'react';
import { useActiveSection, useScrolled } from '../lib/hooks.js';
import { useSite } from '../i18n/index.jsx';
import { Icon } from './Icon.jsx';
import './Header.css';

const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const NAV = ['work', 'about', 'contact'];
// Contact is the one action in the bar: it gets a thin outline instead of the sliding bar.
const BOXED = 'contact';

// The line under the current link. It is as wide as the list and clipped to a left and a right edge,
// so drawing in, drawing out and sliding are all the same move: the two edges travel (Header.css
// times them). Closed means both edges meet, on the side the line will next come from.
function useNavLine(listRef, barRef, active) {
  const line = useRef({ l: 0, r: 0 });
  useIsoLayout(() => {
    const set = (l, r, move) => {
      const bar = barRef.current;
      if (move) bar.dataset.move = move;
      bar.style.clipPath = `inset(0 calc(100% - ${r}px) 0 ${l}px)`;
      line.current = { l, r };
    };
    const place = (animate) => {
      const bar = barRef.current;
      const { l, r } = line.current;
      const closed = l === r;
      const el = active === BOXED ? null : listRef.current.querySelector(`[data-nav="${active}"]`);
      // Contact lights its own outline, so the line leaves towards it; at the top of the page it leaves left
      if (!el) return closed ? undefined : active === BOXED ? set(r, r, 'out') : set(l, l, 'out');
      const left = el.offsetLeft;
      const right = left + el.offsetWidth;
      if (!right || (left === l && right === r)) return undefined;
      if (closed) {
        // start at the near edge of the link, without travelling there
        const from = l > left ? right : left;
        bar.style.transition = 'none';
        set(from, from);
        bar.getBoundingClientRect();
        bar.style.transition = '';
      }
      return set(left, right, animate ? (closed ? 'in' : 'slide') : undefined);
    };
    place(true);
    const settle = () => place(false);
    window.addEventListener('resize', settle);
    document.fonts?.ready.then(settle);
    return () => window.removeEventListener('resize', settle);
  }, [active]);
}

// Which ground (night pass or paper) sits under the header right now.
function useGroundUnderHeader(initial) {
  const [ground, setGround] = useState(initial);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    // A one-pixel line just under the header: the browser reports which grounds cross it, so
    // nothing is measured on the main thread while the page scrolls.
    const sections = [...document.querySelectorAll('[data-ground]')].filter((s) => !s.closest('.site-header'));
    const crossing = new Map();
    let io = null;
    const observe = () => {
      io?.disconnect();
      const top = document.querySelector('.site-header')?.offsetHeight || 60;
      const bottom = Math.max(0, window.innerHeight - top - 1);
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => crossing.set(e.target, e.isIntersecting));
          // the first in document order is the outermost section on the line, as before
          const hit = sections.find((s) => crossing.get(s));
          if (hit) setGround(hit.getAttribute('data-ground'));
        },
        { rootMargin: `-${top}px 0px -${bottom}px 0px` }
      );
      sections.forEach((s) => io.observe(s));
    };
    observe();
    window.addEventListener('resize', observe);
    return () => {
      io?.disconnect();
      window.removeEventListener('resize', observe);
    };
  }, []);
  return ground;
}

// Lock the page under the phone menu and under an enlarged picture. Only the root element is locked: locking body as well makes
// body the sticky header's scroll container and sends the header (and its Close button) back to the
// top of the page. Smooth scrolling pauses too, so the wheel cannot move the page behind the menu.
export function lockScroll(on) {
  document.documentElement.classList.toggle('menu-open', on);
  window.dispatchEvent(new CustomEvent('site:scroll-lock', { detail: on }));
}

const NAME = [...'Iliya Dinev'];

// The name in the bar, in the opening's materials. Header.css raises the letters under a pointer and
// sinks the one beneath it; this adds where the movement starts, and the wave a press sends out.
function Wordmark({ label, onClick }) {
  const letters = useRef([]);
  const nearest = (x) => {
    const mid = (el) => {
      const r = el.getBoundingClientRect();
      return Math.abs(r.left + r.width / 2 - x);
    };
    return letters.current.reduce((best, el, i, all) => (mid(el) < mid(all[best]) ? i : best), 0);
  };
  const spreadFrom = (i) => letters.current.forEach((el, k) => el.style.setProperty('--d', Math.abs(k - i)));
  const wave = (i) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    letters.current.forEach((el, k) => {
      const face = el.firstChild;
      // a second press starts from wherever the letter is
      const from = getComputedStyle(face).getPropertyValue('--up') || '0px';
      face.getAnimations().forEach((a) => a.id === 'wave' && a.cancel());
      face.animate([{ '--up': from, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' }, { '--up': '7px', offset: 0.36, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }, {}], {
        id: 'wave',
        duration: 440,
        delay: Math.abs(k - i) * 26,
        fill: 'backwards',
      });
    });
  };
  return (
    <a
      className="wordmark"
      href="/"
      aria-label={label}
      onPointerEnter={(e) => {
        if (e.pointerType === 'touch') return;
        spreadFrom(nearest(e.clientX));
        // raised only once each letter knows its delay (:hover would start them all at once)
        e.currentTarget.dataset.on = '';
      }}
      onPointerLeave={(e) => delete e.currentTarget.dataset.on}
      onClick={(e) => {
        // from the keyboard there is no pointer position: the wave starts at the first letter
        wave(e.detail ? nearest(e.clientX) : 0);
        onClick?.();
      }}
    >
      <span className="wordmark__name" aria-hidden="true">
        {NAME.map((c, i) => (
          <span key={i} className="wordmark__key" ref={(el) => el && (letters.current[i] = el)}>
            <span className="wordmark__face">{c}</span>
          </span>
        ))}
      </span>
    </a>
  );
}

export function Header({ page = 'home' }) {
  const { content, t } = useSite();
  const { person } = content;
  const scrolled = useScrolled();
  const ground = useGroundUnderHeader('night');
  const sectionActive = useActiveSection(page === 'home' ? NAV : ['contact']);
  // Case studies sit under Work (or Contact once it is reached); the 404 belongs to no section.
  const active = page === 'home' ? sectionActive : page === 'case' ? (sectionActive === 'contact' ? 'contact' : 'work') : null;
  const listRef = useRef(null);
  const barRef = useRef(null);
  useNavLine(listRef, barRef, active);

  const href = (id) => (page === 'home' ? `#${id}` : `/#${id}`);

  // Phones: the links live in a full-screen menu opened from the header. It closes on a link,
  // on Escape and when the screen grows past the phone layout; the page underneath does not scroll.
  const [open, setOpen] = useState(false);
  // A menu link unlocks the page before the smooth-scroll click handler starts its glide.
  const closeMenu = () => {
    lockScroll(false);
    setOpen(false);
  };
  const menuBtnRef = useRef(null);
  const sheetRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    sheetRef.current?.querySelector('a')?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    const wide = window.matchMedia('(min-width: 641px)');
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
      lockScroll(false);
    };
  }, [open]);

  return (
    <header className="site-header" data-scrolled={scrolled || undefined} data-under={ground}>
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <div className="page site-header__row">
        {/* On the home page the name glides back to the top instead of reloading (smooth-scroll.js). */}
        <Wordmark label={t.home} onClick={open ? closeMenu : undefined} />
        <nav aria-label={t.navLabel}>
          <ul className="nav" ref={listRef}>
            {NAV.map((id) => (
              <li key={id}>
                <a
                  className={id === BOXED ? 'nav__link nav__boxed' : 'nav__link'}
                  data-nav={id}
                  href={href(id)}
                  aria-current={active === id ? (page === 'home' ? 'location' : 'page') : undefined}
                >
                  {t.nav[id]}
                </a>
              </li>
            ))}
            <li ref={barRef} aria-hidden="true" className="nav__bar" />
          </ul>
        </nav>
        <button
          ref={menuBtnRef}
          type="button"
          className="nav__link nav__boxed menu-btn"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="menu-btn__icon" aria-hidden="true" data-open={open || undefined}>
            <i />
            <i />
          </span>
          {open ? t.close : t.menu}
        </button>
      </div>
      {open ? (
        <div className="menu-sheet" id="site-menu" ref={sheetRef} data-lenis-prevent>
          <nav aria-label={t.navLabel}>
            <ul className="menu-sheet__list">
              {NAV.map((id, i) => (
                <li key={id} style={{ '--i': i }}>
                  <a
                    className="menu-sheet__link"
                    href={href(id)}
                    aria-current={active === id ? (page === 'home' ? 'location' : 'page') : undefined}
                    onClick={closeMenu}
                  >
                    {t.nav[id]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="menu-sheet__contact" style={{ '--i': NAV.length }}>
            <a className="menu-sheet__email" href={`mailto:${person.email}`}>
              {person.email}
            </a>
            <ul className="menu-sheet__out">
              {person.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} rel="noopener">
                    {l.label} <Icon name="external" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </header>
  );
}
