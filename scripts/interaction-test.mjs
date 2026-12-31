// Drives the interactive parts with keyboard, mouse and touch, and reports what changed.
// Usage: node scripts/interaction-test.mjs [baseUrl] [parts]
// Parts, comma separated, so a run can be split: home, phone, menu, email, case, scenes-1, scenes-2,
// others, english, still, touch.
// Without them, everything runs.
import { chromium } from 'playwright-core';

const BASE = process.argv[2] || 'http://localhost:5173';
const OUT = '.impeccable/review';
const PARTS = process.argv[3]?.split(',');
const part = (name) => !PARTS || PARTS.includes(name);
const browser = await chromium.launch({ channel: 'msedge' });
const results = [];
const ok = (name, pass, detail = '') => results.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`);

// ---------- Home, desktop ----------
if (part('home')) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);

  await page.keyboard.press('Tab');
  ok('skip link is first tab stop', (await page.evaluate(() => document.activeElement.className)) === 'skip-link');

  ok('header has no clock and no language switch', (await page.locator('.site-header time, .nav-clock, .lang-btn').count()) === 0);
  ok('English only: no Bulgarian alternate pages linked', (await page.locator('link[hreflang], a[hreflang]').count()) === 0 && (await page.getAttribute('link[rel=canonical]', 'href')) === 'https://iliyadin3v.github.io/');

  // Hero: the name built in 3D. One h1 for assistive tech, the build hidden from it, animated,
  // centred on the stage, and paused off screen
  ok('one h1 names the page', (await page.locator('h1').count()) === 1 && (await page.textContent('h1')).trim() === 'Iliya Dinev');
  ok('the 3D name is decorative', (await page.locator('.hero .nb[aria-hidden="true"]').count()) === 1);
  // What the canvas shows: how much of it is letter face (warm white) and wall (violet), where the
  // faces are, and a fingerprint that changes with every drawn difference
  const nb = () =>
    page.evaluate(() => {
      const c = document.querySelector('.nb__canvas');
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let [face, wall, x0, x1, print] = [0, 0, c.width, 0, 0];
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 200) continue;
        print = (print * 31 + d[i] + d[i + 1] + d[i + 2]) | 0;
        const x = (i / 4) % c.width;
        if (d[i] > 225 && d[i + 1] > 225 && d[i + 2] > 215) [face, x0, x1] = [face + 1, Math.min(x0, x), Math.max(x1, x)];
        else if (d[i + 2] > 180 && d[i] > 110 && d[i] < 150 && d[i + 1] < 115) wall++;
      }
      return { face, wall, mid: ((x0 + x1) / 2) * (c.clientWidth / c.width), print };
    });
  const early = await nb();
  await page.waitForTimeout(2400);
  const up = await nb();
  ok('the name is built from a sketch: walls stand once it settles', up.face > 20000 && up.wall > 20000 && early.print !== up.print, `wall ${early.wall} then ${up.wall}`);
  ok('the 3D name sits in the middle of the stage', Math.abs(up.mid - 720) < 40, String(Math.round(up.mid)));
  await page.waitForTimeout(1300);
  ok('the block keeps walking the name', (await nb()).print !== up.print);
  // Pressing a letter sinks it: less wall on show while the pointer is down on the D
  await page.mouse.move(700, 430);
  await page.mouse.down();
  await page.waitForTimeout(450);
  const pressed = await nb();
  await page.mouse.up();
  ok('a letter sinks under the pointer', pressed.wall < up.wall * 0.97, `${up.wall} to ${pressed.wall}`);
  ok('the pointer shows a letter can be pressed', (await page.evaluate(() => getComputedStyle(document.querySelector('.hero')).cursor)) === 'pointer');
  // The switch works from the keyboard and says what it will do
  ok('the switch offers the sketch', (await page.textContent('.nb-switch')) === 'Show the sketch');
  await page.focus('.nb-switch');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1700);
  const drawn = await nb();
  ok('the switch folds the name into a sketch', drawn.face < 500 && (await page.textContent('.nb-switch')) === 'Build it again', `face ${drawn.face}`);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1700);
  ok('and builds it again', (await nb()).wall > 20000);
  await page.mouse.move(720, 860);
  // Scrolling away sinks the letters into the grid; coming back raises them
  await page.evaluate(() => window.scrollTo({ top: 420, behavior: 'instant' }));
  await page.waitForTimeout(500);
  const sunk = await nb();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(500);
  ok('the letters sink as the page scrolls and stand again on the way back', sunk.wall < 1500 && (await nb()).wall > 20000, `wall ${sunk.wall}`);
  const lede = await page.locator('.hero__lede').boundingBox();
  const cta = await page.locator('.hero .btn--accent').boundingBox();
  ok('lede and main action are in the first screen', lede.y + lede.height <= 900 && cta.y + cta.height <= 900, `${Math.round(cta.y + cta.height)}`);
  await page.evaluate(() => window.scrollTo(0, document.getElementById('work').offsetTop));
  await page.waitForTimeout(500);
  await page.click('.hero__email');
  await page.waitForTimeout(2200);
  ok('hero "Email me" glides to the contact section', Math.abs((await page.evaluate(() => document.getElementById('contact').getBoundingClientRect().top)) - 76) < 40 || (await page.evaluate(() => Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2)));
  // checked at rest at Contact: on the way back up the name may already be on screen again
  await page.waitForFunction(() => !document.documentElement.classList.contains('lenis-scrolling'), null, { timeout: 4000 }).catch(() => {});
  const parked = await nb();
  await page.waitForTimeout(1200);
  ok('the 3D name pauses off screen', (await page.getAttribute('.hero', 'data-still')) !== null && (await nb()).print === parked.print);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(500);

  // Pressing the switch while the name is still being built must not lose the block
  {
    const fresh = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await fresh.newPage();
    await p.goto(BASE + '/', { waitUntil: 'load' });
    await p.waitForSelector('.nb-switch[data-live]');
    await p.waitForTimeout(700);
    await p.evaluate(() => document.querySelector('.nb-switch').click());
    await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('.nb-switch').click());
    await p.waitForTimeout(2200);
    const shot = () => p.evaluate(() => document.querySelector('.nb__canvas').toDataURL());
    const a = await shot();
    await p.waitForTimeout(1300);
    ok('the block arrives even if the switch is pressed during the build', a !== (await shot()));
    await fresh.close();
  }

  // On phones the section is several screens tall: a scene that has scrolled away stops on its own
  {
    const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const p = await phone.newPage();
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    const to = (sel) => p.evaluate((q) => window.scrollTo({ top: document.querySelector(q).getBoundingClientRect().top + scrollY - 80, behavior: 'instant' }), sel);
    const pic = () => p.evaluate(() => document.querySelector('.pillar--product .ps__canvas').toDataURL());
    await to('.pillar--product');
    await p.waitForTimeout(2600);
    await to('.pillar--brand');
    await p.waitForTimeout(300);
    const left = await pic();
    await p.waitForTimeout(900);
    const stopped = left === (await pic());
    await to('.pillar--product');
    await p.waitForTimeout(900);
    ok('scenes: on phones each one stops when it leaves the screen, and goes on when it returns', stopped && left !== (await pic()));
    await phone.close();
  }

  // What I do: three decorative scenes, each built when it comes into view, played once, then still
  ok('scenes: three, all decorative', (await page.locator('.pillar__art .ps[aria-hidden="true"]').count()) === 3);
  const art = (k) => page.evaluate((id) => document.querySelector(`.pillar--${id} .ps__canvas`).toDataURL(), k);
  const allArt = async () => [await art('product'), await art('systems'), await art('brand')];
  await page.evaluate(() => window.scrollTo({ top: document.querySelector('.pillars__grid').getBoundingClientRect().top + scrollY - 100, behavior: 'instant' }));
  await page.waitForTimeout(700);
  const sketched = await allArt();
  await page.waitForTimeout(8300);
  const builtArt = await allArt();
  ok('scenes: each is built from its sketch', sketched.every((v, i) => v !== builtArt[i]));
  await page.waitForTimeout(900);
  const rested = await allArt();
  ok('scenes: they rest once the story is told', rested.every((v, i) => v === builtArt[i]));
  const said = (k) => page.textContent(`.pillar--${k} [role="status"]`);
  ok('scenes: the first run is not announced', (await said('product')) === '' && (await said('brand')) === '');
  await page.focus('.pillar--product .ps-play');
  await page.keyboard.press('Enter');
  await page.click('.pillar--systems .ps-play');
  await page.click('.pillar--brand .ps-play');
  await page.mouse.move(720, 890);
  await page.waitForTimeout(1300);
  ok('scenes: the button changes the colour of the components', (await art('systems')) !== rested[1] && (await said('systems')).length > 0);
  const midway = await art('product');
  ok('scenes: the order is on its way', midway !== rested[0] && (await said('product')) === '');
  await page.waitForTimeout(3600);
  ok('scenes: the order arrives and is announced', (await said('product')).includes('waiter') && (await art('product')) !== midway);
  ok('scenes: the post is published and announced', (await said('brand')).includes('post') && (await art('brand')) !== rested[2]);
  // A colour key on the canvas takes a press as well
  const sys = await page.locator('.pillar--systems .ps').boundingBox();
  const before = await art('systems');
  await page.mouse.move(sys.x + sys.width * 0.12, sys.y + sys.height * 0.33);
  await page.waitForTimeout(300);
  ok('scenes: a key shows it can be pressed', (await page.evaluate(() => document.querySelector('.pillar--systems .pillar__art').style.cursor)) === 'pointer');
  await page.mouse.down();
  await page.mouse.up();
  await page.mouse.move(720, 890);
  await page.waitForTimeout(1500);
  ok('scenes: pressing a key recolours the board', (await art('systems')) !== before);
  // The sign's letters rock when pressed, their openings included
  const sign = await page.locator('.pillar--brand .ps').boundingBox();
  await page.mouse.move(sign.x + sign.width * 0.24, sign.y + sign.height * 0.45);
  await page.waitForTimeout(100);
  ok('scenes: a letter of the sign can be pressed', (await page.evaluate(() => document.querySelector('.pillar--brand .pillar__art').style.cursor)) === 'pointer');
  await page.mouse.move(720, 890);
  // Quick, repeated and late presses must not jam a story
  await page.evaluate(async () => { const b = document.querySelector('.pillar--brand .ps-play'); for (let i = 0; i < 60; i++) { b.click(); await new Promise((r) => setTimeout(r, 40)); } });
  await page.waitForTimeout(1600);
  await page.click('.pillar--brand .ps-play');
  const cleared = await said('brand');
  await page.waitForTimeout(1300);
  ok('scenes: publishing still works after sixty quick presses', cleared === '' && (await said('brand')).includes('post'));
  await page.click('.pillar--product .ps-play');
  await page.waitForTimeout(3720);
  await page.click('.pillar--product .ps-play');
  await page.waitForTimeout(500);
  const restarted = await said('product');
  await page.waitForTimeout(4000);
  ok('scenes: an order restarted at the last moment starts over', restarted === '' && (await said('product')).includes('waiter'), restarted);
  await page.click('.pillar--product .ps-play');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(600);
  const away = await art('product');
  await page.waitForTimeout(700);
  ok('scenes: they stop off screen', (await page.getAttribute('.pillars', 'data-still')) !== null && (await art('product')) === away);
  const titles = await page.evaluate(() => [...document.querySelectorAll('.pillar__title')].map((t) => Math.round(t.getBoundingClientRect().top)));
  ok('pillar titles line up', new Set(titles).size === 1, titles.join(','));

  // How I work on Plater: the plan, then the track. A step and its stop are one selection.
  // A fresh load, because the hero's glide above has already passed the section and played it.
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  ok('how I work sits inside the Plater feature, after the old order scene is gone', (await page.locator('#work-plater .hiw').count()) === 1 && (await page.locator('#order, .scene').count()) === 0);
  ok('plan: four steps, each a toggle', (await page.locator('.hiw-step__btn[aria-pressed]').count()) === 4);
  const toY = (sel, o = 0.1) => page.evaluate(([q, k]) => window.scrollTo({ top: document.querySelector(q).getBoundingClientRect().top + scrollY - innerHeight * k, behavior: 'instant' }), [sel, o]);
  await toY('.hiw-ideal', 0.2);
  await page.waitForTimeout(300);
  ok('plan: the rule is being drawn on arrival', (await page.getAttribute('.hiw-ideal', 'data-anim')) === 'play');
  await toY('.hiw-track', 0.3);
  await page.waitForTimeout(150);
  ok('track: the line is being laid on arrival', (await page.getAttribute('.hiw-track', 'data-anim')) === 'play' && (await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.hiw-tabs'), '::before').transform).a)) < 1);
  await page.waitForTimeout(1900);
  // The selected tab, the open panel, the lit plan step and how far the track is filled, read together
  const place = () => page.evaluate(() => ({
    tab: [...document.querySelectorAll('.hiw-tab')].findIndex((e) => e.getAttribute('aria-selected') === 'true'),
    panels: [...document.querySelectorAll('.hiw-panel')].flatMap((e, i) => (getComputedStyle(e).visibility === 'visible' ? [i] : [])).join(),
    step: [...document.querySelectorAll('.hiw-step')].flatMap((e, i) => (e.hasAttribute('data-on') ? [i] : [])).join(),
    filled: [...document.querySelectorAll('.hiw-tab__fill')].filter((e) => new DOMMatrix(getComputedStyle(e).transform).a > 0.99).length,
    focus: document.activeElement.id,
    below: document.querySelector('.hiw-words').getBoundingClientRect().top + scrollY,
    arrows: document.querySelector('.hiw-nav').getBoundingClientRect().top + scrollY,
  }));
  const at = (p, i) => p.tab === i && p.panels === String(i) && p.step === String(i) && p.filled === i + 1;
  const p0 = await place();
  ok('track: starts on stop 1 with its panel open and its stretch filled', at(p0, 0), JSON.stringify(p0));
  ok('track: straight, every stop on one line and under its plan step', await page.evaluate(() => { const mid = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top + r.height / 2]; }; const s = [...document.querySelectorAll('.hiw-tab')].map(mid); const p = [...document.querySelectorAll('.hiw-step')].map(mid); return s.length === 4 && s.every((x, i) => Math.abs(x[1] - s[0][1]) < 1 && Math.abs(x[0] - p[i][0]) < 1); }));
  const stop3 = await page.locator('.hiw-tab >> nth=2').boundingBox();
  await page.mouse.click(stop3.x + 60, stop3.y + 12);
  await page.waitForTimeout(900);
  const p2 = await place();
  ok('stop 3, clicked on the line itself: panel, plan step and track all follow', at(p2, 2) && (await page.textContent('.hiw-panel[data-on]')).includes('What shipped'), JSON.stringify(p2));
  ok('stop 3 shows the proposed and the shipped form, both loaded', await page.evaluate(() => { const i = [...document.querySelectorAll('.hiw-panel[data-on] img')]; return i.length === 2 && i.every((e) => e.complete && e.naturalWidth > 0 && e.alt); }));
  await page.evaluate(() => document.querySelectorAll('.hiw-step__btn')[1].click());
  await page.waitForTimeout(900);
  const p1 = await place();
  ok('plan step 02 opens stop 2, and the arrows and the text below stay put', at(p1, 1) && Math.abs(p1.below - p2.below) < 1 && Math.abs(p1.arrows - p2.arrows) < 1, JSON.stringify(p1));
  await page.locator('.hiw-tab >> nth=1').focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(900);
  const p3 = await place();
  ok('arrow keys walk the track and stop at the end, focus with them', at(p3, 3) && p3.focus === 'hiw-tab-check', JSON.stringify(p3));
  await page.keyboard.press('Home');
  await page.waitForTimeout(900);
  ok('Home goes back to stop 1 and the track empties behind it', at(await place(), 0));
  const [prev, next] = [page.locator('.hiw-nav__btn >> nth=0'), page.locator('.hiw-nav__btn >> nth=1')];
  const atStart = await prev.getAttribute('aria-disabled');
  for (let i = 0; i < 3; i++) await next.click();
  await page.waitForTimeout(900);
  ok('next walks to the last stop, and each arrow is off at its end', atStart === 'true' && at(await place(), 3) && (await next.getAttribute('aria-disabled')) === 'true' && (await prev.getAttribute('aria-disabled')) === 'false');
  ok("closing line links to contact", (await page.getAttribute('.hiw-words__link', 'href')) === '#contact');


  // Header ground follows the section beneath
  await page.evaluate(() => window.scrollTo(0, document.getElementById('about').offsetTop + 200));
  await page.waitForTimeout(1200);
  ok('header turns paper over the menu/about', (await page.getAttribute('.site-header', 'data-under')) === 'paper');
  await page.evaluate(() => window.scrollTo(0, document.querySelector('.hiw').getBoundingClientRect().top + scrollY + 200));
  await page.waitForTimeout(500);
  ok('header turns night again over the work', (await page.getAttribute('.site-header', 'data-under')) === 'night');

  await page.click('.copy-btn');
  await page.waitForTimeout(200);
  ok('copy button copies and says so', (await page.textContent('.copy-btn')).includes('Copied'));

  // Selected work: the shot says it is the English version of the site, the feature says what its case holds,
  // and More work runs newest first with every row a link
  ok('the Plater shot says it is the English site', (await page.textContent('.wk-shot--main figcaption')).includes('English version of plater.bg'));
  ok('the Plater feature says what is in its case study', (await page.locator('.wk-feature .wk-inside').count()) === 1);
  const years = await page.evaluate(() => [...document.querySelectorAll('#more .more__year')].map((e) => parseInt(e.textContent.replace(/\D/g, ''), 10)));
  ok('More work runs newest first', years.every((y, i) => i === 0 || y <= years[i - 1]), years.join(' '));
  ok('every More work row has a picture and opens its own page', (await page.evaluate(() => [...document.querySelectorAll('#more li a.more__row')].map((a) => a.getAttribute('href') + a.querySelectorAll('.more__pic canvas').length).join(' '))) === '/work/nike/1 /work/amazon/1 /work/triptryst/1 /work/luscious/1');
  ok('every More work row is a link', (await page.locator('#more li').count()) === (await page.locator('#more li a.more__row').count()));

  // More work: each row's scene is built on first view, plays when any part of the row is pointed at or
  // focused, and leaves something changed. With reduced motion it stands finished and stays as it is.
  await Promise.all(
    [false, true].map(async (still) => {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 }, reducedMotion: still ? 'reduce' : 'no-preference' });
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      const shot = (k) => p.evaluate((n) => document.querySelector(`#more a[href$="/${n}/"] canvas`).toDataURL(), k);
      const kinds = ['nike', 'amazon', 'triptryst', 'luscious'];
      await p.goto(BASE + '/', { waitUntil: 'networkidle' });
      if (!still) await p.evaluate((ks) => ks.forEach((k) => sessionStorage.setItem(`scene-row-${k}`, '1')), kinds).then(() => p.reload({ waitUntil: 'networkidle' }));
      await p.locator('#more').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await p.waitForTimeout(700);
      const moved = [];
      for (const k of kinds) {
        const before = await shot(k);
        await p.hover(`#more a[href$="/${k}/"] .more__type`);
        await p.waitForTimeout(450);
        moved.push((await shot(k)) !== before);
      }
      if (still) ok('More work: with reduced motion the scenes stand finished and do not move', moved.every((m) => !m), moved.join(' '));
      else {
        ok('More work: pointing anywhere on a row plays its scene', moved.every(Boolean), moved.join(' '));
        await p.mouse.move(5, 5);
        await p.waitForTimeout(3200);
        const [rest, later] = [await shot('nike'), (await p.waitForTimeout(300), await shot('nike'))];
        ok('More work: a scene comes to rest after its story', rest === later);
        await p.locator('#more a[href$="/nike/"]').focus();
        await p.keyboard.press('Tab');
        await p.keyboard.press('Shift+Tab');
        await p.waitForTimeout(400);
        ok('More work: the keyboard plays it too', (await shot('nike')) !== later);
        await p.click('#more a[href$="/nike/"] .more__pic');
        await p.waitForURL('**/work/nike/');
        ok('More work: pressing the picture opens the project', p.url().endsWith('/work/nike/'));
      }
      ok(`More work scenes${still ? ', still' : ''}: no page errors`, errors.length === 0, errors.join(' | '));
      await ctx.close();
    }),
  );

  // The bar: Contact is the one outlined link, and the name takes you back to the top without a reload
  const boxed = await page.evaluate(() => [...document.querySelectorAll('.site-header nav .nav__link')].map((a) => { const cs = getComputedStyle(a); return [a.dataset.nav, cs.borderTopWidth, parseFloat(cs.borderTopLeftRadius)]; }));
  ok('Contact is the one outlined link in the bar', boxed.every(([id, bw, r]) => (id === 'contact' ? bw === '1px' && r > 0 && r <= 10 : bw === '0px')), JSON.stringify(boxed));

  // The line under the current link draws in, slides across, and leaves when Contact takes over
  const line = async (id, move) => {
    await page.evaluate((id) => window.scrollTo({ top: id ? document.getElementById(id).getBoundingClientRect().top + scrollY - (id === 'contact' ? 100 : 0) : 0, behavior: 'instant' }), id);
    const seen = await page.waitForFunction(([id, move]) => {
      const bar = document.querySelector('.nav__bar');
      const link = document.querySelector(`.nav [data-nav="${id}"]`);
      const moving = bar.getAnimations().some((a) => a.transitionProperty === 'clip-path');
      return bar.dataset.move === move && moving && (move === 'out' || bar.style.clipPath.includes(`100% - ${link.offsetLeft + link.offsetWidth}px`));
    }, [id, move], { timeout: 3000 }).then(() => true, () => false);
    await page.waitForTimeout(650);
    return seen;
  };
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(700);
  ok('the menu line draws in under Work', await line('work', 'in'));
  ok('the menu line slides to About', await line('about', 'slide'));
  ok('the menu line leaves when Contact takes over', await line('contact', 'out'));
  ok('the menu line draws in again on the way back', await line('about', 'in'));
  // The name in the bar: letters rise from the cursor outwards, the one under it sinks, a press sends a wave
  {
    const ups = () => page.evaluate(() => [...document.querySelectorAll('.wordmark__face')].map((e) => parseFloat(getComputedStyle(e).getPropertyValue('--up'))));
    const box = await page.locator('.wordmark').boundingBox();
    await page.mouse.move(box.x + 6, box.y + box.height / 2);
    await page.waitForTimeout(600);
    const over = await ups();
    ok('header name: the letters rise and the one under the cursor sinks', over.filter((v) => v === 1).length === 1 && over.filter((v) => v === 3).length === over.length - 1, over.join());
    await page.mouse.down();
    await page.waitForTimeout(200);
    ok('header name: a press lays the letters flat', (await ups()).every((v) => v === 0));
    await page.mouse.up();
    const waved = await page.waitForFunction(() => [...document.querySelectorAll('.wordmark__face')].some((e) => parseFloat(getComputedStyle(e).getPropertyValue('--up')) > 4), null, { timeout: 1500 }).then(() => true, () => false);
    ok('header name: the press sends a wave through them', waved);
    await page.mouse.move(700, 600);
    await page.waitForTimeout(900);
    ok('header name: it lies flat again when the cursor leaves', (await ups()).every((v) => v === 0));
    ok('header name: it is still one link with one name', (await page.locator('.wordmark').getAttribute('aria-label')).length > 0 && (await page.locator('.wordmark__name[aria-hidden="true"]').count()) === 1);
  }
  await page.evaluate(() => { window.__samePage = true; window.scrollTo({ top: document.getElementById('about').offsetTop, behavior: 'instant' }); });
  await page.waitForTimeout(400);
  await page.click('.wordmark');
  await page.waitForTimeout(2100);
  ok('the name glides back to the top without reloading', await page.evaluate(() => window.__samePage === true && scrollY < 2 && location.pathname === '/'));
  await page.goto(BASE + '/?utm_source=test', { waitUntil: 'networkidle' });
  await page.evaluate(() => { window.__samePage = true; window.scrollTo({ top: document.getElementById('about').offsetTop, behavior: 'instant' }); });
  await page.waitForTimeout(400);
  await page.click('.wordmark');
  await page.waitForTimeout(2100);
  ok('the name glides to the top even with tracking parameters in the address', await page.evaluate(() => window.__samePage === true && scrollY < 2));

  ok('no page errors (home)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// ---------- Home, mobile touch ----------
if (part('phone')) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  ok('3D name sits above the words on phones and the action is in the first screen', (await page.locator('.nb-switch').boundingBox()).y < (await page.locator('.hero__lede').boundingBox()).y && (await page.locator('.hero .btn--accent').boundingBox()).y < 844);

  // Phone header: the name and Menu; the inline links live in the menu sheet
  ok('inline nav hidden on phones', !(await page.isVisible('.site-header__row nav')));
  await page.click('.menu-btn');
  await page.waitForSelector('#site-menu');
  ok('menu opens with the three links and no CV', (await page.locator('#site-menu .menu-sheet__link').count()) === 3 && (await page.locator('#site-menu a[download]').count()) === 0 && (await page.getAttribute('.menu-btn', 'aria-expanded')) === 'true');
  ok('menu links are at least 56px tall', (await page.locator('#site-menu .menu-sheet__link').first().boundingBox()).height >= 56);
  ok('menu ends with the email and the three profiles', (await page.locator('#site-menu .menu-sheet__email[href^="mailto:"]').count()) === 1 && (await page.locator('#site-menu .menu-sheet__out a').count()) === 3);
  ok('one rule above the menu links', (await page.evaluate(() => getComputedStyle(document.querySelector('.menu-sheet__list')).borderTopWidth)) === '0px');
  const delays = await page.evaluate(() => [...document.querySelectorAll('.menu-sheet__list li, .menu-sheet__contact')].map((e) => parseFloat(getComputedStyle(e).animationDelay)));
  ok('menu links arrive one after another', delays.every((d, i) => i === 0 || d > delays[i - 1]), delays.join(' '));
  ok('the profiles fit on one row at 390px', new Set(await page.evaluate(() => [...document.querySelectorAll('.menu-sheet__out a')].map((a) => Math.round(a.getBoundingClientRect().top)))).size === 1);
  ok('page under the menu does not scroll', await page.evaluate(() => document.documentElement.classList.contains('menu-open')));
  await page.keyboard.press('Escape');
  ok('Escape closes the menu and returns focus', (await page.locator('#site-menu').count()) === 0 && (await page.evaluate(() => document.activeElement?.classList.contains('menu-btn'))));
  await page.click('.menu-btn');
  await page.click('#site-menu .menu-sheet__link[href="#contact"]');
  await page.waitForTimeout(2200);
  ok('menu link closes the menu and reaches its section', (await page.locator('#site-menu').count()) === 0 && (await page.evaluate(() => Math.abs(document.querySelector('#contact').getBoundingClientRect().top) < 140 || innerHeight + scrollY >= document.documentElement.scrollHeight - 2)));

  // Opened deep in the page (in the Plater feature) the header and Close stay on screen, closing
  // leaves the page where it was, and a menu link still glides to its section. Real taps, because
  // Playwright's click scrolls sticky elements into view on its own.
  const tapMenu = async () => {
    const r = await page.locator('.menu-btn').boundingBox();
    await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  };
  await page.evaluate(() => window.scrollTo({ top: document.querySelector('.hiw-real').getBoundingClientRect().top + scrollY, behavior: 'instant' }));
  await page.waitForTimeout(700);
  const y0 = await page.evaluate(() => scrollY);
  await tapMenu();
  await page.waitForSelector('#site-menu');
  ok('menu opened mid-page keeps the header and Close on screen', Math.abs((await page.locator('.menu-btn').boundingBox()).y) < 60);
  await tapMenu();
  await page.waitForTimeout(400);
  ok('closing the menu mid-page leaves the page where it was', (await page.locator('#site-menu').count()) === 0 && Math.abs((await page.evaluate(() => scrollY)) - y0) < 2);
  await tapMenu();
  await page.waitForSelector('#site-menu');
  const aboutLink = await page.locator('#site-menu .menu-sheet__link[href="#about"]').boundingBox();
  await page.touchscreen.tap(aboutLink.x + 40, aboutLink.y + aboutLink.height / 2);
  await page.waitForTimeout(2200);
  ok('menu link from mid-page glides to its section', (await page.locator('#site-menu').count()) === 0 && Math.abs(await page.evaluate(() => document.querySelector('#about').getBoundingClientRect().top)) < 140);

  // How I work on phones: the plan as a vertical rule, the track with numbers only, its title in the panel
  ok('phones: the plan stacks into one column', await page.evaluate(() => { const b = [...document.querySelectorAll('.hiw-step')].map((e) => e.getBoundingClientRect()); return b.every((r, i) => i === 0 || r.top > b[i - 1].bottom); }));
  await page.evaluate(() => window.scrollTo({ top: document.querySelector('.hiw-real').getBoundingClientRect().top + scrollY - 60, behavior: 'instant' }));
  await page.waitForTimeout(1900);
  const stops = await page.evaluate(() => [...document.querySelectorAll('.hiw-tab')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }));
  ok('phones: four stops in a row, each at least 44px to tap', stops.length === 4 && stops.every((r) => r[1] === stops[0][1] && r[2] >= 44 && r[3] >= 44), stops.join(' '));
  await page.touchscreen.tap(stops[3][0] + 24, stops[3][1] + 20);
  await page.waitForTimeout(700);
  ok('phones: tapping stop 4 opens it, with its title in the panel', (await page.getAttribute('.hiw-tab >> nth=3', 'aria-selected')) === 'true' && (await page.isVisible('.hiw-panel[data-on] .hiw-panel__title')) && (await page.textContent('.hiw-panel[data-on]')).includes('Every two weeks'));
  ok('no sideways overflow on phones', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  ok('phones: each project detail sits on one row beside its label', await page.evaluate(() => [...document.querySelectorAll('.wk-meta > div')].every((d) => { const t = d.querySelector('dt').getBoundingClientRect(); const v = d.querySelector('dd').getBoundingClientRect(); return Math.abs(t.top - v.top) < 6 && v.left > t.right; })));
  ok('phones: no project status breaks onto two lines', await page.evaluate(() => [...document.querySelectorAll('.wk-meta .status')].every((e) => e.getBoundingClientRect().height < 30)));
  const small = await page.evaluate(() =>
    [...document.querySelectorAll('a, button')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        const inline = getComputedStyle(el).display === 'inline';
        // a pin's target reaches past its drawn circle (its ::after); measure that instead
        const after = getComputedStyle(el, '::after');
        const reach = after.content !== 'none' && after.position === 'absolute' ? -2 * parseFloat(after.top) : 0;
        return r.width > 0 && r.height > 0 && r.height + reach < 32 && !inline && !el.classList.contains('skip-link');
      })
      .map((el) => (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24) + ':' + Math.round(el.getBoundingClientRect().height))
  );
  ok('block-level touch targets at least 32px', small.length === 0, small.slice(0, 6).join(', '));
  ok('no page errors (mobile)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// ---------- Case pages on a phone: enlarged pictures and tap areas ----------
if (part('touch')) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await Promise.all(
    ['plater', 'vault', 'aura', 'nike', 'amazon', 'triptryst', 'luscious'].map(async (kind) => {
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(`${BASE}/work/${kind}/`, { waitUntil: 'networkidle' });
      // Grow a cross from the middle of each control for as long as a touch there still reaches it
      const small = await page.evaluate(() => {
        const out = [];
        for (const el of document.querySelectorAll('main a, main button, .menu-btn, .contact__address')) {
          if (!el.getClientRects().length || el.closest('dialog')) continue;
          el.scrollIntoView({ block: 'center', behavior: 'instant' });
          const r = el.getBoundingClientRect();
          const x = r.x + r.width / 2;
          const y = r.y + r.height / 2;
          const reach = (dy) => { let n = 0; for (let h; n < 30 && (h = document.elementFromPoint(x, y + dy * (n + 1))) && (h === el || el.contains(h)); ) n++; return n; };
          const tall = reach(-1) + reach(1) + 1;
          // two pins may stand closer together than two fingers; the list beside them is the full-size way in
          if (tall < 43 && !el.matches('.lens__pin')) out.push(`${(el.textContent || el.getAttribute('aria-label')).trim().slice(0, 24)}:${tall}`);
        }
        return out;
      });
      ok(`${kind} on a phone: every control has a 44px tap area`, small.length === 0, small.slice(0, 6).join(', '));
      const lines = page.locator('.enlarge__open');
      if (kind === 'aura') ok('aura: its phone screens are readable as they are, so nothing asks to be enlarged', (await lines.count()) === 0);
      else {
        const line = lines.first();
        await line.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        const y0 = await page.evaluate(() => scrollY);
        await line.tap();
        await page.waitForFunction(() => document.querySelector('dialog[open] img')?.naturalWidth > 0);
        const seen = await page.evaluate(() => { const v = document.querySelector('dialog[open] .enlarge__view'); return { pic: v.querySelector('img').getBoundingClientRect().width, scrolls: v.scrollWidth > v.clientWidth, locked: ['hidden', 'clip'].includes(getComputedStyle(document.documentElement).overflowY) }; });
        ok(`${kind} on a phone: a picture enlarges to a readable width, over a still page`, seen.pic >= 900 && seen.scrolls && seen.locked, JSON.stringify(seen));
        if (kind === 'plater') await page.keyboard.press('Escape');
        else await page.locator('dialog[open] .enlarge__close').tap();
        await page.waitForFunction(() => !document.querySelector('dialog[open]') && !document.documentElement.classList.contains('menu-open'));
        ok(`${kind} on a phone: closing returns to the same place and the same line`, Math.abs((await page.evaluate(() => scrollY)) - y0) < 2 && (await line.evaluate((el) => el === document.activeElement)));
      }
      ok(`${kind} on a phone: no sideways overflow, no page errors`, (await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)) && errors.length === 0, errors.join(' | '));
      await page.close();
    })
  );
  await ctx.close();
  const wide = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await wide.goto(BASE + '/work/plater/', { waitUntil: 'networkidle' });
  ok('wide screens show the pictures large already, without the enlarge line', await wide.evaluate(() => [...document.querySelectorAll('.enlarge')].every((e) => e.getClientRects().length === 0)));
  await wide.close();
}

// ---------- Phone menu in a narrow desktop window (mouse wheel, smooth scrolling on) ----------
if (part('menu')) {
  const ctx = await browser.newContext({ viewport: { width: 600, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, 3000));
  await page.waitForTimeout(500);
  const btn = await page.locator('.menu-btn').boundingBox();
  await page.mouse.click(btn.x + btn.width / 2, btn.y + btn.height / 2);
  await page.waitForSelector('#site-menu');
  await page.waitForTimeout(300);
  const y0 = await page.evaluate(() => scrollY);
  await page.mouse.move(100, 30);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(700);
  const y1 = await page.evaluate(() => scrollY);
  ok('wheel does not move the page behind the open menu', Math.abs(y1 - y0) < 2, `${y0} -> ${y1}`);
  await page.keyboard.press('Escape');
  await page.mouse.move(300, 400);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(900);
  ok('wheel scrolls again once the menu closes', (await page.evaluate(() => scrollY)) > y0 + 100);
  await ctx.close();
}

// ---------- Contact: the email bar ----------
if (part('email')) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  const submit = () => page.evaluate(() => document.querySelector('.compose button[type=submit]').click());
  ok('CV download lives in the contact section only', (await page.locator('.site-header a[download]').count()) === 0 && (await page.locator('.contact a[download]').count()) === 1);
  ok('email bar has a labelled message field', (await page.locator('label[for="compose-msg"]').count()) === 1 && (await page.getAttribute('.compose', 'action')) === 'mailto:iliyailiyadinev@gmail.com');
  await submit();
  await page.waitForTimeout(150);
  ok('email bar: an empty send asks for a message and focuses the field', (await page.textContent('#compose-hint')).includes('Write a message first') && (await page.evaluate(() => document.activeElement?.id)) === 'compose-msg');
  await page.fill('#compose-msg', 'Hello & welcome\nSecond line');
  const gmail = new URL(await page.getAttribute('.compose a.btn', 'href'));
  ok('email bar: Gmail link carries the address, subject and message', gmail.searchParams.get('to') === 'iliyailiyadinev@gmail.com' && gmail.searchParams.get('su') === 'Message from your portfolio site' && gmail.searchParams.get('body') === 'Hello & welcome\r\nSecond line');
  await submit();
  await page.waitForTimeout(200);
  ok('email bar: Send says the email app should open and names the fallback', (await page.textContent('#compose-hint')).includes('Gmail'));
  await ctx.close();
}

// ---------- Case study ----------
if (part('case')) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE + '/work/plater/', { waitUntil: 'networkidle' });

  const alt = () => page.getAttribute('.compare__img img', 'alt');
  const a0 = await alt();
  await page.click('.compare__state >> text=Before');
  await page.waitForTimeout(400);
  ok('compare: Before shows the old screen', (await alt()).startsWith('Before') && a0 !== (await alt()));
  await page.locator('.lens').scrollIntoViewIfNeeded();
  await page.click('.lens__btn >> nth=2');
  await page.waitForTimeout(400);
  ok('lens: decision 3 expands, pin lit, leader drawn', (await page.getAttribute('.lens__btn >> nth=2', 'aria-expanded')) === 'true' && (await page.locator('.lens__line path').count()) === 1);
  await page.evaluate(() => document.getElementById('outcome').scrollIntoView());
  await page.waitForTimeout(900);
  const served = await page.locator('.cs-toc li[data-served]').count();
  ok('order-ticket TOC strikes off read sections', served >= 5, `${served} struck`);
  await page.locator('.cs-toc').screenshot({ path: `${OUT}/i-toc.png` });

  // The reading track: the line under the current row fills with the scroll, and the marks survive the end
  const readTo = async (n, part) => {
    await page.evaluate(([n, part]) => { const r = document.querySelectorAll('.cs-section')[n].getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY - innerHeight * 0.3 + r.height * part, behavior: 'instant' }); }, [n, part]);
    await page.waitForTimeout(700);
    return page.evaluate(() => [...document.querySelectorAll('.cs-toc li')].map((li) => ({ fill: new DOMMatrix(getComputedStyle(li.querySelector('a'), '::before').transform).a, read: li.hasAttribute('data-served') })));
  };
  const mid = await readTo(3, 0.5);
  ok('reading track: half a section fills half its line', Math.abs(mid[3].fill - 0.5) < 0.03 && mid[2].fill === 1 && mid[2].read && mid[4].fill === 0, mid.map((r) => r.fill.toFixed(2)).join(' '));
  const end = await readTo(mid.length - 1, 1.15);
  ok('reading track: every section stays marked past the end', end.every((r) => r.read && r.fill === 1));
  const back = await readTo(1, 0.25);
  ok('reading track: scrolling back undoes it', back[0].read && !back[1].read && Math.abs(back[1].fill - 0.25) < 0.03 && back[2].fill === 0, back.map((r) => r.fill.toFixed(2)).join(' '));
  await page.locator('.demo').scrollIntoViewIfNeeded();
  await page.click('.demo-btn--primary');
  await page.waitForTimeout(300);
  await page.click('.demo-col--new .demo-btn');
  await page.waitForTimeout(300);
  await page.click('.demo-col--cooking .demo-btn');
  await page.waitForTimeout(300);
  ok('case: order demo reaches the waiter', (await page.locator('.demo-alert').count()) === 1);
  const placeholderText = await page.evaluate(() => /placeholder:/i.test(document.querySelector('main').innerText));
  ok('case: no placeholder content on the page', !placeholderText && (await page.locator('main .placeholder').count()) === 0);
  ok('no page errors (case)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// The scene on each project page: built from its sketch, one story per press, then still
for (const [group, KINDS] of [['scenes-1', ['plater', 'triptryst', 'aura', 'vault']], ['scenes-2', ['nike', 'amazon', 'luscious']]]) {
  if (!part(group)) continue;
  const open = async (kind, options) => {
    const c = await browser.newContext(options);
    const p = await c.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(`${BASE}/work/${kind}/`, { waitUntil: 'networkidle' });
    const to = (y) => p.evaluate((off) => window.scrollTo({ top: off === null ? 0 : document.querySelector('.cs-scene').getBoundingClientRect().top + scrollY - off, behavior: 'instant' }), y);
    const pic = () => p.evaluate(() => document.querySelector('.cs-scene .ps__canvas').toDataURL());
    const said = () => p.textContent('.cs-scene [role="status"]');
    const press = () => p.evaluate(() => document.querySelector('.cs-scene .ps-play').click());
    return { c, p, errors, to, pic, said, press };
  };
  const full = async (kind) => {
    const { c, p, errors, to, pic, said, press } = await open(kind, { viewport: { width: 1440, height: 900 } });
    await to(120);
    await p.waitForTimeout(500);
    const sketch = await pic();
    await p.waitForTimeout(6600);
    const done = await pic();
    await p.waitForTimeout(700);
    ok(`${kind} scene: built from its sketch, tells its story, then rests`, sketch !== done && done === (await pic()) && (await said()) === '');
    await p.focus('.cs-scene .ps-play');
    await p.keyboard.press('Enter');
    await p.waitForTimeout(1200);
    const midway = await pic();
    const early = await said();
    await p.waitForTimeout(4300);
    const second = await pic();
    ok(`${kind} scene: a press tells it again, leaves a change and says what happened`, midway !== done && early === '' && second !== done && (await said()).length > 20, await said());
    // quick presses in the middle of a story must not jam it
    await p.evaluate(async () => { const b = document.querySelector('.cs-scene .ps-play'); for (let i = 0; i < 40; i++) { b.click(); await new Promise((r) => setTimeout(r, 35)); } });
    await p.waitForTimeout(4600);
    await press();
    const cleared = await said();
    await p.waitForTimeout(5300);
    const third = await pic();
    await p.waitForTimeout(500);
    ok(`${kind} scene: still works after forty quick presses`, cleared === '' && (await said()).length > 20 && third === (await pic()));
    // the drawing itself takes a press: find a part under the pointer
    const box = await p.locator('.cs-scene .ps').boundingBox();
    let hit = null;
    for (let i = 0; i < 160 && !hit; i++) {
      const [x, y] = [box.x + box.width * (0.14 + 0.045 * (i % 16)), box.y + box.height * (0.12 + 0.075 * Math.floor(i / 16))];
      await p.mouse.move(x, y);
      await p.waitForTimeout(20);
      if (await p.evaluate(() => document.querySelector('.cs-scene__panel').style.cursor === 'pointer')) hit = [x, y];
    }
    const before = await pic();
    if (hit) await p.mouse.click(...hit);
    await p.waitForTimeout(250);
    ok(`${kind} scene: a part of the drawing can be pressed`, hit !== null && before !== (await pic()));
    await press();
    await to(null);
    await p.waitForTimeout(500);
    const away = await pic();
    await p.waitForTimeout(600);
    ok(`${kind} scene: stops off screen, no errors`, away === (await pic()) && errors.length === 0, errors.join(' | '));
    await c.close();
  };
  const quiet = async (kind) => {
    const { c, p, errors, to, pic, said, press } = await open(kind, { viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await to(80);
    await p.waitForTimeout(500);
    const states = [await pic()];
    await p.waitForTimeout(600);
    const still = states[0] === (await pic());
    for (let i = 0; i < 2; i++) {
      await press();
      await p.waitForTimeout(150);
      states.push(await pic());
    }
    const told = (await said()).length > 20;
    ok(`${kind} scene: on a phone with reduced motion it stands finished and each press shows the next state`, still && told && states[0] !== states[1] && states[1] !== states[2] && errors.length === 0, errors.join(' | '));
    ok(`${kind} scene: fits a phone and has its still and its caption`, await p.evaluate((k) => document.documentElement.scrollWidth <= innerWidth && document.querySelector('.cs-scene noscript').textContent.includes(`scenes/${k}.webp`) && document.querySelector('.cs-scene figcaption').textContent.length > 20 && (() => { const b = document.querySelector('.cs-scene .ps-play'); const r = b.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top - 3) === b && document.elementFromPoint(r.left + r.width / 2, r.bottom + 3) === b; })(), kind));
    if (kind === 'plater') {
      // the caption invites a press on a table: that holds without movement too
      const box = await p.locator('.cs-scene .ps').boundingBox();
      let hit = null;
      for (let i = 0; i < 160 && !hit; i++) {
        const [x, y] = [box.x + box.width * (0.14 + 0.045 * (i % 16)), box.y + box.height * (0.12 + 0.075 * Math.floor(i / 16))];
        await p.mouse.move(x, y);
        if (await p.evaluate(() => document.querySelector('.cs-scene__panel').style.cursor === 'pointer')) hit = [x, y];
      }
      const before = await pic();
      if (hit) await p.mouse.click(...hit);
      await p.waitForTimeout(150);
      ok('plater scene: with reduced motion the drawing can be pressed too', hit !== null && before !== (await pic()));
    }
    await c.close();
  };
  await Promise.all(KINDS.map(full));
  await Promise.all(KINDS.map(quiet));
}

// ---------- Vault and Aura case studies ----------
if (part('others')) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  // The home cards link to the new pages, not to Behance
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  ok('home: Vault card opens its case study', (await page.getAttribute('#work-vault .wk-link', 'href')) === '/work/vault/');
  ok('home: Aura card opens its case study', (await page.getAttribute('#work-aura .wk-link', 'href')) === '/work/aura/');

  for (const slug of ['vault', 'aura']) {
    await page.goto(`${BASE}/work/${slug}/`, { waitUntil: 'networkidle' });
    const h1 = (await page.textContent('h1')).trim();
    const sections = await page.locator('.cs-section').count();
    const empty = await page.evaluate(() => [...document.querySelectorAll('.cs-section')].filter((s) => s.children.length < 2).map((s) => s.id));
    ok(`${slug}: page renders every section`, h1.toLowerCase() === slug && sections >= 8 && empty.length === 0, `${sections} sections${empty.length ? ', empty: ' + empty.join(',') : ''}`);
    ok(`${slug}: status is not marked live`, (await page.locator('.cs-meta .status[data-live]').count()) === 0);
    ok(`${slug}: Behance stays linked`, (await page.locator('.cs-meta a[href*="behance.net"]').count()) === 1);
  }
  // The four pages behind More work: every section renders, the status is honest, the lens works
  for (const [slug, title, lens] of [['nike', 'Nike checkout', true], ['amazon', 'Amazon support', false], ['triptryst', 'TripTryst', true], ['luscious', 'Luscious', true]]) {
    await page.goto(`${BASE}/work/${slug}/`, { waitUntil: 'networkidle' });
    const empty = await page.evaluate(() => [...document.querySelectorAll('.cs-section')].filter((s) => s.children.length < 2).map((s) => s.id));
    const n = await page.locator('.cs-section').count();
    ok(`${slug}: page renders every section`, (await page.textContent('h1')).trim() === title && n >= 6 && empty.length === 0, `${n} sections`);
    ok(`${slug}: status is not marked live and Behance is linked`, (await page.locator('.cs-meta .status[data-live]').count()) === 0 && (await page.locator('.cs-meta a[href*="behance.net"]').count()) === 1);
    if (lens) {
      await page.locator('.lens').scrollIntoViewIfNeeded();
      await page.click('.lens__btn >> nth=3');
      await page.waitForTimeout(400);
      ok(`${slug}: lens decision 4 opens with a leader line`, (await page.getAttribute('.lens__btn >> nth=3', 'aria-expanded')) === 'true' && (await page.locator('.lens__line path').count()) === 1);
    }
  }
  await page.goto(`${BASE}/work/nike/`);
  ok('nike: no result figures, the goal is called a goal', !/32\s?%|22\s?%|20\s?%/.test(await page.textContent('main')) && (await page.textContent('#problem')).includes('not a result'));
  // The case studies lead into each other and end back at Plater
  const chain = [];
  for (let at = '/work/plater/'; !chain.includes(at) && chain.length < 9; ) {
    chain.push(at);
    await page.goto(BASE + at);
    at = await page.getAttribute('.cs-next', 'href');
  }
  ok('the case studies link through all seven and back', chain.length === 7, chain.join(' '));
  await page.goto(`${BASE}/work/aura/`, { waitUntil: 'networkidle' });
  // Aura's decision lens on a portrait screen
  await page.locator('.lens').scrollIntoViewIfNeeded();
  await page.click('.lens__btn >> nth=3');
  await page.waitForTimeout(400);
  ok('aura: lens decision 4 opens with a leader line', (await page.getAttribute('.lens__btn >> nth=3', 'aria-expanded')) === 'true' && (await page.locator('.lens__line path').count()) === 1);
  ok('aura: lens has no audit-finding links', (await page.locator('.lens__ref').count()) === 0);
  ok('no page errors (case studies)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// ---------- English only: old Bulgarian links land on the English pages ----------
if (part('english')) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  ok('EN home: skills listed', (await page.textContent('#about')).includes('A/B testing, heatmaps, SEO'));
  for (const [from, to] of [['/bg/', '/'], ['/bg/work/plater/', '/work/plater/'], ['/bg/work/vault/', '/work/vault/'], ['/bg/work/aura/', '/work/aura/']]) {
    await page.goto(BASE + from, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    ok(`old link ${from} opens the English page`, new URL(page.url()).pathname === to && (await page.getAttribute('html', 'lang')) === 'en');
  }
  await page.goto(BASE + '/bg/#contact', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  ok('old link keeps its section', page.url().endsWith('/#contact'));
  await ctx.close();
}

// ---------- Reduced motion ----------
if (part('still')) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo({ top: document.querySelector('.hiw-real').getBoundingClientRect().top + scrollY - 100, behavior: 'instant' }));
  await page.waitForTimeout(900);
  await page.evaluate(() => document.querySelectorAll('.hiw-tab')[2].click());
  await page.waitForTimeout(60);
  ok('reduced motion: the track is laid from the start, and a stop opens at once', (await page.getAttribute('.hiw-track', 'data-anim')) === 'done' && (await page.evaluate(() => { const p = document.querySelector('.hiw-panel[data-on]'); return p.id === 'hiw-panel-system' && p.querySelector('.hiw-panel__shots').getAnimations().length === 0 && getComputedStyle(p.querySelector('.hiw-panel__text')).opacity === '1' && [...document.querySelectorAll('.hiw-tab__fill')].filter((e) => new DOMMatrix(getComputedStyle(e).transform).a === 1).length === 3; })));
  ok('reduced motion: the menu line appears without moving', (await page.evaluate(() => getComputedStyle(document.querySelector('.nav__bar')).transitionDuration)) === '0s');
  {
    await page.evaluate(() => window.scrollTo({ top: document.querySelector('.pillars__grid').getBoundingClientRect().top + scrollY - 100, behavior: 'instant' }));
    await page.waitForTimeout(400);
    const pic = () => page.evaluate(() => [...document.querySelectorAll('.ps__canvas')].map((c) => c.toDataURL()));
    const s1 = await pic();
    await page.mouse.move(300, 300);
    await page.waitForTimeout(900);
    const s2 = await pic();
    ok('reduced motion: the scenes stand finished and hold still', s1.every((v, i) => v === s2[i]));
    await page.click('.pillar--product .ps-play');
    await page.waitForTimeout(60);
    ok('reduced motion: a press takes the order one step, at once', (await pic())[0] !== s2[0] && (await page.textContent('.pillar--product [role="status"]')) === 'The order is ready.');
    await page.hover('.wordmark');
    await page.waitForTimeout(400);
    ok('reduced motion: the header name changes colour and stays still', await page.evaluate(() => getComputedStyle(document.querySelector('.wordmark__face')).getPropertyValue('--up').trim() === '0px' && getComputedStyle(document.querySelector('.wordmark__name')).color !== getComputedStyle(document.querySelector('.site-header')).color));
  }
  const canvasNow = () => page.evaluate(() => { const c = document.querySelector('.nb__canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let [print, wall] = [0, 0]; for (let i = 0; i < d.length; i += 4) { print = (print * 31 + d[i] + d[i + 1] * 3 + d[i + 3]) | 0; if (d[i + 2] > 180 && d[i] > 110 && d[i] < 150 && d[i + 1] < 115) wall++; } return { print, wall }; });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(200);
  const picture = () => page.evaluate(() => document.querySelector('.nb__canvas').toDataURL());
  const n1 = await picture();
  await page.mouse.move(700, 430);
  await page.waitForTimeout(1500);
  const n2 = await picture();
  const stands = (await canvasNow()).wall;
  ok('reduced motion: the 3D name stands finished and holds still', stands > 20000 && n1 === n2, `wall ${stands}`);
  await page.click('.nb-switch');
  await page.waitForTimeout(100);
  ok('reduced motion: the switch still shows the sketch, at once', (await canvasNow()).wall < 1500);
  ok('reduced motion: no scroll smoothing on the page', (await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)) === 'auto');
  await page.click('.wordmark');
  await page.waitForTimeout(150);
  ok('reduced motion: the name jumps straight to the top', await page.evaluate(() => scrollY < 2 && location.pathname === '/'));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  await page.click('.menu-btn');
  await page.waitForSelector('#site-menu');
  ok('reduced motion: the phone menu appears without movement', (await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.target?.closest?.('#site-menu')).length)) === 0);
  ok('no page errors (reduced motion)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

console.log(results.join('\n'));
await browser.close();
