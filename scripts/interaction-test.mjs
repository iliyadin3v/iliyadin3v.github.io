// Drives the interactive parts with keyboard, mouse and touch, and reports what changed.
// Usage: node scripts/interaction-test.mjs [baseUrl]
import { chromium } from 'playwright-core';

const BASE = process.argv[2] || 'http://localhost:5173';
const OUT = '.impeccable/review';
const browser = await chromium.launch({ channel: 'msedge' });
const results = [];
const ok = (name, pass, detail = '') => results.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`);

// ---------- Home, desktop ----------
{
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
  const nb = await page.locator('.nb__scene').boundingBox();
  ok('the 3D name sits in the middle of the stage', Math.abs(nb.x + nb.width / 2 - 720) < 60, String(Math.round(nb.x + nb.width / 2)));
  const nbRunning = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target?.closest?.('.nb')).length);
  ok('the 3D name moves', (await nbRunning()) >= 3, String(await nbRunning()));
  const lede = await page.locator('.hero__lede').boundingBox();
  const cta = await page.locator('.hero .btn--accent').boundingBox();
  ok('lede and main action are in the first screen', lede.y + lede.height <= 900 && cta.y + cta.height <= 900, `${Math.round(cta.y + cta.height)}`);
  await page.evaluate(() => window.scrollTo(0, document.getElementById('work').offsetTop));
  await page.waitForTimeout(500);
  await page.click('.hero__email');
  await page.waitForTimeout(2200);
  ok('hero "Email me" glides to the contact section', Math.abs((await page.evaluate(() => document.getElementById('contact').getBoundingClientRect().top)) - 76) < 40 || (await page.evaluate(() => Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2)));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  ok('the 3D name pauses off screen', (await page.getAttribute('.hero', 'data-still')) !== null && (await nbRunning()) === 0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);

  // What I do: three decorative 3D scenes, animating while on screen and paused off it
  ok('pillar scenes: three, all decorative', (await page.locator('.pillar__art .ik[aria-hidden="true"]').count()) === 3);
  const ikRunning = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target?.closest?.('.ik')).length);
  await page.evaluate(() => document.getElementById('practice').scrollIntoView());
  // the scenes hold still while the page is scrolling and resume once it settles
  await page.waitForFunction(() => !document.documentElement.classList.contains('lenis-scrolling'), null, { timeout: 4000 }).catch(() => {});
  await page.waitForTimeout(400);
  ok('pillar scenes animate on screen', (await ikRunning()) >= 6, String(await ikRunning()));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  ok('pillar scenes pause off screen', (await page.getAttribute('.pillars', 'data-still')) !== null && (await ikRunning()) === 0);
  const titles = await page.evaluate(() => [...document.querySelectorAll('.pillar__title')].map((t) => Math.round(t.getBoundingClientRect().top)));
  ok('pillar titles line up', new Set(titles).size === 1, titles.join(','));

  // How I work on Plater: the plan, then the real line. A step and its knot are one selection.
  // A fresh load, because the hero's glide above has already passed the section and played it.
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  ok('how I work sits inside the Plater feature, after the old order scene is gone', (await page.locator('#work-plater .hiw').count()) === 1 && (await page.locator('#order, .scene').count()) === 0);
  ok('plan: four steps, each a toggle', (await page.locator('.hiw-step__btn[aria-pressed]').count()) === 4);
  const toY = (sel, o = 0.1) => page.evaluate(([q, k]) => window.scrollTo({ top: document.querySelector(q).getBoundingClientRect().top + scrollY - innerHeight * k, behavior: 'instant' }), [sel, o]);
  await toY('.hiw-ideal', 0.2);
  await page.waitForTimeout(300);
  ok('plan: the rule is being drawn on arrival', (await page.getAttribute('.hiw-ideal', 'data-anim')) === 'play');
  await toY('.hiw-real');
  await page.waitForTimeout(900);
  const drawing = await page.evaluate(() => {
    const segs = [...document.querySelectorAll('.hiw-line__svg--wide .hiw-seg')];
    return segs.filter((p) => parseFloat(getComputedStyle(p).strokeDashoffset) > 0.01).length;
  });
  ok('real line: the pen is still drawing a second in', drawing > 0, `${drawing} parts left`);
  await page.waitForTimeout(3200);
  ok('real line: drawn in full, the first knot lit and its note shown', (await page.evaluate(() => [...document.querySelectorAll('.hiw-line__svg--wide .hiw-seg')].every((p) => parseFloat(getComputedStyle(p).strokeDashoffset) < 0.01))) && (await page.getAttribute('.hiw-pin >> nth=0', 'aria-pressed')) === 'true' && (await page.textContent('.hiw-note__live')).includes('Six problems'));
  const pin3 = await page.locator('.hiw-pin >> nth=2').boundingBox();
  await page.mouse.click(pin3.x + pin3.width / 2, pin3.y + pin3.height / 2);
  await page.waitForTimeout(400);
  ok('knot 3: its loop lights up, step 03 lights up, its note shows', (await page.locator('.hiw-line__svg--wide .hiw-seg[data-on]').count()) === 1 && (await page.locator('.hiw-step[data-on]').count()) === 1 && (await page.textContent('.hiw-step[data-on] .hiw-step__title')) === 'Design the system' && (await page.textContent('.hiw-note__live')).includes('Not what I proposed') && (await page.getAttribute('.hiw-note__live', 'aria-live')) === 'polite');
  const below = await page.evaluate(() => document.querySelector('.hiw-words').getBoundingClientRect().top);
  await page.evaluate(() => document.querySelectorAll('.hiw-step__btn')[0].click());
  await page.waitForTimeout(400);
  ok('step 01 selects knot 1, and nothing below the note moves', (await page.getAttribute('.hiw-pin >> nth=0', 'aria-pressed')) === 'true' && Math.abs((await page.evaluate(() => document.querySelector('.hiw-words').getBoundingClientRect().top)) - below) < 1);
  await page.evaluate(() => document.querySelectorAll('.hiw-step__btn')[0].click());
  await page.waitForTimeout(300);
  ok('pressing the selected step again clears it', (await page.locator('.hiw-pin[aria-pressed="true"]').count()) === 0 && (await page.textContent('.hiw-note__live')).includes('Select a knot'));
  await page.locator('.hiw-pin >> nth=1').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  ok('knots work from the keyboard', (await page.getAttribute('.hiw-pin >> nth=1', 'aria-pressed')) === 'true');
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

  // Selected work: the Bulgarian shot is captioned in English, the feature says what its case holds,
  // and More work runs newest first with every row a link
  ok('the Plater shot is captioned in English', (await page.textContent('.wk-shot--main figcaption')).includes('Restaurant management system'));
  ok('the Plater feature says what is in its case study', (await page.locator('.wk-feature .wk-inside').count()) === 1);
  const years = await page.evaluate(() => [...document.querySelectorAll('#more .more__year')].map((e) => parseInt(e.textContent.replace(/\D/g, ''), 10)));
  ok('More work runs newest first', years.every((y, i) => i === 0 || y <= years[i - 1]), years.join(' '));
  ok('every More work row is a link', (await page.locator('#more li').count()) === (await page.locator('#more li a.more__row').count()));

  // The bar: Contact is the one outlined link, and the name takes you back to the top without a reload
  const boxed = await page.evaluate(() => [...document.querySelectorAll('.site-header nav .nav__link')].map((a) => { const cs = getComputedStyle(a); return [a.dataset.nav, cs.borderTopWidth, parseFloat(cs.borderTopLeftRadius)]; }));
  ok('Contact is the one outlined link in the bar', boxed.every(([id, bw, r]) => (id === 'contact' ? bw === '1px' && r > 0 && r <= 10 : bw === '0px')), JSON.stringify(boxed));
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
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  ok('3D name sits above the words on phones and the action is in the first screen', (await page.locator('.nb__scene').boundingBox()).y < (await page.locator('.hero__lede').boundingBox()).y && (await page.locator('.hero .btn--accent').boundingBox()).y < 844);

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
  await page.evaluate(() => window.scrollTo(0, document.querySelector('.hiw-real').getBoundingClientRect().top + scrollY));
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

  // How I work on phones: the plan as a vertical rule, the line in its phone proportions, knots tappable
  ok('phones: the plan stacks into one column', await page.evaluate(() => { const b = [...document.querySelectorAll('.hiw-step')].map((e) => e.getBoundingClientRect()); return b.every((r, i) => i === 0 || r.top > b[i - 1].bottom); }));
  ok('phones: the phone drawing shows, the wide one does not', (await page.isVisible('.hiw-line__svg--narrow')) && !(await page.isVisible('.hiw-line__svg--wide')));
  await page.evaluate(() => window.scrollTo({ top: document.querySelector('.hiw-real').getBoundingClientRect().top + scrollY - 60, behavior: 'instant' }));
  await page.waitForTimeout(3600);
  const pins = await page.evaluate(() => [...document.querySelectorAll('.hiw-pin')].map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }));
  const apart = pins.every((p, i) => i === 0 || Math.hypot(p[0] - pins[i - 1][0], p[1] - pins[i - 1][1]) >= 44);
  ok('phones: knots are at least 44px apart', apart, pins.map((p) => p.map(Math.round).join(':')).join(' '));
  await page.touchscreen.tap(pins[3][0], pins[3][1]);
  await page.waitForTimeout(400);
  ok('phones: tapping knot 4 shows its note', (await page.getAttribute('.hiw-pin >> nth=3', 'aria-pressed')) === 'true' && (await page.textContent('.hiw-note__live')).includes('Every two weeks'));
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

// ---------- Phone menu in a narrow desktop window (mouse wheel, smooth scrolling on) ----------
{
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
{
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
{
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

// ---------- Vault and Aura case studies ----------
{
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
  // Aura's decision lens on a portrait screen
  await page.locator('.lens').scrollIntoViewIfNeeded();
  await page.click('.lens__btn >> nth=3');
  await page.waitForTimeout(400);
  ok('aura: lens decision 4 opens with a leader line', (await page.getAttribute('.lens__btn >> nth=3', 'aria-expanded')) === 'true' && (await page.locator('.lens__line path').count()) === 1);
  ok('aura: lens has no audit-finding links', (await page.locator('.lens__ref').count()) === 0);
  ok('no page errors (vault, aura)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// ---------- English only: old Bulgarian links land on the English pages ----------
{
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
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo({ top: document.querySelector('.hiw-real').getBoundingClientRect().top + scrollY - 100, behavior: 'instant' }));
  await page.waitForTimeout(900);
  ok('reduced motion: the real line is drawn at once and the first knot is lit', (await page.getAttribute('.hiw-real', 'data-anim')) === 'done' && (await page.getAttribute('.hiw-pin >> nth=0', 'aria-pressed')) === 'true');
  ok('reduced motion: pillar scenes hold still', (await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target?.closest?.('.ik')).length)) === 0);
  ok('reduced motion: 3D name holds still', (await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target?.closest?.('.nb')).length)) === 0);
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
