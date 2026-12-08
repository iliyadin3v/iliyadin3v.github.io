import { useLayoutEffect, useEffect, useRef, useState } from 'react';
import { m } from 'motion/react';
import { useActiveSection, useScrolled } from '../lib/hooks.js';
import { useSite } from '../i18n/index.jsx';
import { Icon } from './Icon.jsx';
import './Header.css';

const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const NAV = ['work', 'about', 'contact'];
// Contact is the one action in the bar: it gets a thin outline instead of the sliding bar.
const BOXED = 'contact';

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

// Lock the page under the phone menu. Only the root element is locked: locking body as well makes
// body the sticky header's scroll container and sends the header (and its Close button) back to the
// top of the page. Smooth scrolling pauses too, so the wheel cannot move the page behind the menu.
function lockScroll(on) {
  document.documentElement.classList.toggle('menu-open', on);
  window.dispatchEvent(new CustomEvent('site:scroll-lock', { detail: on }));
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
  const [bar, setBar] = useState(null);

  // Measure the active link so the pencil bar can slide between links. On the outlined Contact the
  // bar fades out where it is; the outline turns lavender instead.
  useIsoLayout(() => {
    const measure = () => {
      const list = listRef.current;
      const el = list?.querySelector(`[data-nav="${active}"]`);
      if (!list || !el) return setBar(null);
      if (active === BOXED) return setBar((b) => (b ? { ...b, off: true } : null));
      const a = list.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      setBar({ x: b.left - a.left, w: b.width });
    };
    measure();
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener('resize', measure);
  }, [active]);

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
        <a className="wordmark" href="/" aria-label={t.home} onClick={open ? closeMenu : undefined}>
          <span className="wordmark__name">Iliya Dinev</span>
        </a>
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
            {bar ? (
              <m.li
                aria-hidden="true"
                className="nav__bar"
                initial={false}
                animate={{ x: bar.x, width: bar.w, opacity: bar.off ? 0 : 1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 30, mass: 0.8 }}
              />
            ) : null}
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
