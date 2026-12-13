import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const base = process.env.BASE_URL || 'http://localhost:3000';
mkdirSync('artifacts', { recursive: true });
const browser = await chromium.launch({ headless: true });
const failures = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('pageerror', error => failures.push(`desktop page error: ${error.message}`));
await page.goto(base, { waitUntil: 'networkidle' });
const h1 = await page.locator('h1').innerText();
if (!h1.includes('Know what you buy') || !h1.includes('Understand what you own')) failures.push('hero purpose missing');
const position = selector => page.locator(selector).evaluate(element => getComputedStyle(element).transform);
const signalBefore = await position('.signal-track');
const evidenceBefore = await position('.evidence-track');
await page.waitForTimeout(900);
if (signalBefore === await position('.signal-track')) failures.push('principle marquee did not move');
if (evidenceBefore === await position('.evidence-track')) failures.push('evidence carousel did not move');
await page.getByRole('button', { name: /SpaceX PreStocks/ }).click();
if (!(await page.locator('.graph-inspector').innerText()).includes('SPACEX')) failures.push('identity graph selection did not update');
const journey = page.locator('.journey-section');
const box = await journey.boundingBox();
if (!box) failures.push('journey absent');
else {
  const stages = [];
  for (const fraction of [0.08, 0.38, 0.7, 0.93]) {
    await page.evaluate(y => window.scrollTo(0, y), box.y + (box.height - 900) * fraction);
    await page.waitForTimeout(400);
    stages.push(await page.locator('.journey-readout h3').innerText());
  }
  if (new Set(stages).size < 3) failures.push(`scroll stages did not transform: ${stages.join(', ')}`);
}
await page.screenshot({ path: 'artifacts/frontend-desktop-home.png', fullPage: true });
await page.close();

for (const width of [360,390,768,1280,1440,1920]) {
  const p = await browser.newPage({ viewport: { width, height: 900 } });
  p.on('pageerror', error => failures.push(`${width}px page error: ${error.message}`));
  await p.goto(base, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(250);
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  if (overflow) failures.push(`${width}px horizontal overflow`);
  if (width === 390) {
    await p.locator('.mobile-menu summary').click();
    if (!(await p.getByRole('navigation', { name: 'Mobile navigation' }).isVisible())) failures.push('mobile menu did not open');
    await p.screenshot({ path: 'artifacts/frontend-mobile-home.png', fullPage: true });
  }
  await p.close();
}
const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
await reduced.goto(base, { waitUntil: 'domcontentloaded' });
const animation = await reduced.locator('.evidence-track').evaluate(element => getComputedStyle(element).animationName);
if (animation !== 'none') failures.push('reduced motion carousel still animates');
await reduced.close();
await browser.close();
console.log(JSON.stringify({ widths: [360,390,768,1280,1440,1920], marqueeMoved: !failures.some(x => x.includes('marquee')), carouselMoved: !failures.some(x => x.includes('carousel did not')), failures }, null, 2));
if (failures.length) process.exitCode = 1;
