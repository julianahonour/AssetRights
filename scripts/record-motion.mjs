import { chromium } from '@playwright/test';
import { existsSync, mkdirSync, renameSync } from 'node:fs';

const browserPath = '/home/angela/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
mkdirSync('artifacts', { recursive: true });
const browser = await chromium.launch({ headless: true, ...(existsSync(browserPath) ? { executablePath: browserPath } : {}) });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: 'artifacts', size: { width: 1440, height: 900 } } });
const page = await context.newPage();
await page.goto(baseUrl, { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
for (const y of [650, 1250, 1950, 2750, 3550]) {
  await page.evaluate(value => window.scrollTo({ top: value, behavior: 'smooth' }), y);
  await page.waitForTimeout(1100);
}
await page.waitForTimeout(800);
const video = page.video();
await context.close();
if (video) renameSync(await video.path(), 'artifacts/internal-motion-verification.webm');
await browser.close();
console.log('Saved internal browser verification to artifacts/internal-motion-verification.webm');
