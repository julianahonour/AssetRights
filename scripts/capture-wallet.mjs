import { chromium } from '@playwright/test';
import { existsSync } from 'node:fs';

const cached = '/home/angela/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await chromium.launch({ headless: true, ...(existsSync(cached) ? { executablePath: cached } : {}) });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
await page.goto((process.env.BASE_URL || 'http://localhost:3000') + '/wallet');
await page.getByRole('button', { name: 'Use a verified public address' }).click();
await page.getByRole('button', { name: 'Check wallet' }).click();
await page.getByRole('heading', { name: 'Entitlement status for these holdings' }).waitFor({ timeout: 45000 });
await page.screenshot({ path: 'docs/screenshots/desktop-wallet.png', fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: 'docs/screenshots/mobile-wallet.png', fullPage: true });
await browser.close();
