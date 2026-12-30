// Takes the finished pictures of the three "What I do" scenes and of the seven project scenes for
// browsers without scripts and writes them to public/scenes/. Needs the preview server; run it again when a scene changes.
//   node scripts/scene-stills.mjs [http://localhost:4173]
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const base = process.argv[2] || 'http://localhost:4173';
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.locator('.pillars').scrollIntoViewIfNeeded();
await page.waitForTimeout(600);
mkdirSync('public/scenes', { recursive: true });
for (const kind of ['product', 'systems', 'brand']) {
  const url = await page.evaluate((k) => document.querySelector(`.pillar--${k} .ps__canvas`).toDataURL('image/webp', 0.82), kind);
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(`public/scenes/${kind}.webp`, bytes);
  console.log(kind, `${(bytes.length / 1024).toFixed(1)} KB`);
}
for (const kind of ['plater', 'triptryst', 'aura', 'vault', 'nike', 'amazon', 'luscious']) {
  await page.goto(`${base}/work/${kind}/`, { waitUntil: 'networkidle' });
  await page.locator('.cs-scene').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const url = await page.evaluate(() => document.querySelector('.cs-scene .ps__canvas').toDataURL('image/webp', 0.82));
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(`public/scenes/${kind}.webp`, bytes);
  console.log(kind, `${(bytes.length / 1024).toFixed(1)} KB`);
}
await browser.close();
