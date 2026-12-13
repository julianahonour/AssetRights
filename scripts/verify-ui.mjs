import { chromium } from '@playwright/test';
import { existsSync, mkdirSync } from 'node:fs';

const localBrowser = '/home/angela/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
const browser = await chromium.launch({ headless: true, ...(existsSync(localBrowser) ? { executablePath: localBrowser } : {}) });
const results = [];
mkdirSync('artifacts', { recursive: true });
for (const viewport of [{ name: 'desktop', width: 1440, height: 900 }, { name: 'tablet', width: 768, height: 1024 }, { name: 'mobile', width: 390, height: 844 }, { name: 'small-mobile', width: 375, height: 812 }]) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const route of ['/', '/assets', '/compare', '/wallet', '/monitor', '/evidence', '/developers', '/assets/spacex-prestocks-2']) {
    const response = await page.goto(baseUrl + route, { waitUntil: 'networkidle', timeout: 45000 });
    const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    const overflowElements = horizontalOverflow ? await page.evaluate(() => [...document.querySelectorAll('*')].filter(el => el.getBoundingClientRect().right > innerWidth + 1).slice(0, 8).map(el => `${el.tagName}.${el.className}: ${Math.round(el.getBoundingClientRect().right)}`)) : [];
    results.push({ viewport: viewport.name, route, status: response?.status(), horizontalOverflow, overflowElements, title: await page.title() });
    const screenshotName = ({ '/': 'home', '/assets/spacex-prestocks-2': 'assessment', '/monitor': 'monitor', '/evidence': 'evidence', '/developers': 'developers' })[route];
    if (screenshotName && (viewport.name === 'desktop' || viewport.name === 'mobile')) await page.screenshot({ path: `artifacts/${viewport.name}-${screenshotName}.png`, fullPage: true });
  }
  results.push({ viewport: viewport.name, pageErrors: errors });
  await page.close();
}
await browser.close();
const failures = results.filter(result => result.horizontalOverflow || (result.status !== undefined && result.status !== 200) || result.pageErrors?.length);
console.log(JSON.stringify({ checkedRoutes: results.filter(result => result.route).length, viewports: ['desktop', 'tablet', 'mobile', 'small-mobile'], failures }, null, 2));
if (failures.length) process.exitCode = 1;
