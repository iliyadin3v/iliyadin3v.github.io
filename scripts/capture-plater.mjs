// Captures the live plater.bg redesign as source imagery for the case study.
// Uses the locally installed Microsoft Edge through playwright-core (no browser download).
// Viewport captures (what a visitor actually sees) at each section, stepping through tall ones.
// Output: assets-src/plater-live-en/*.png  (sources; scripts/images.mjs optimizes them)
// The English site still shows some Bulgarian inside its phone screens and on the map. Run
// scripts/english-screens.mjs first: its fully English versions are shown in the page instead.
// `node scripts/capture-plater.mjs bg` captures the Bulgarian site into assets-src/plater-live instead.
import { chromium } from 'playwright-core';
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';

const BG = process.argv[2] === 'bg';
const OUT = path.resolve(BG ? 'assets-src/plater-live' : 'assets-src/plater-live-en');
const URL = BG ? 'https://plater.bg/' : 'https://plater.bg/en';
const LOCALE = BG ? 'bg-BG' : 'en-GB';

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge' });

const EN = path.join(OUT, 'screens', 'en');
const english = BG ? [] : (await readdir(EN).catch(() => [])).filter((f) => f.endsWith('.png'));
let shown = new Set();

async function prepare(page) {
  for (const file of english) {
    const name = file.replace('.png', '');
    await page.route(new RegExp(`/${name}(-\\d+)?\\.(avif|webp)$`), (route) => { shown.add(name); return route.fulfill({ path: path.join(EN, file), contentType: 'image/png' }); });
  }
  await page.goto(URL, { waitUntil: 'networkidle' });
  // Decline non-essential cookies so the banner is not in the captures.
  const decline = page.getByRole('button', { name: /Отказ|Decline|Reject/i }).first();
  if (await decline.isVisible().catch(() => false)) await decline.click();
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.6;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 160));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1500);
}

async function shoot(page, name) {
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
}

// Desktop 1440x960, 2x
async function desktop() {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 2, locale: LOCALE });
  const page = await ctx.newPage();
  await prepare(page);
  // Hero: three frames so a frame without a card mid-transition can be chosen.
  for (let i = 0; i < 3; i++) { await shoot(page, `d-hero-${i}`); await page.waitForTimeout(1400); }
  const secs = await page.evaluate(() =>
    [...document.querySelectorAll('section')].map((s, i) => {
      const r = s.getBoundingClientRect();
      return { i, id: s.id || `s${i}`, top: Math.round(r.top + scrollY), height: Math.round(r.height) };
    }).filter((s) => s.height > 120 && s.top > 300)
  );
  for (const s of secs) {
    const steps = Math.max(1, Math.ceil((s.height - 200) / 860));
    for (let k = 0; k < steps; k++) {
      await page.evaluate((y) => window.scrollTo(0, y), s.top - 72 + k * 860);
      await shoot(page, `d-${String(s.i).padStart(2, '0')}-${s.id}-${k}`);
    }
  }
  await ctx.close();
}

// Mobile 390x844, 3x
async function mobile() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: LOCALE });
  const page = await ctx.newPage();
  await prepare(page);
  await shoot(page, 'm-hero');
  await ctx.close();
}

await Promise.all([desktop(), mobile()]);
await browser.close();
console.log('captured to', OUT, '| English screens shown:', [...shown].join(', ') || 'none');
