import { chromium } from '@playwright/test';
import { existsSync } from 'node:fs';

const cached = '/home/angela/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await chromium.launch({ headless: true, ...(existsSync(cached) ? { executablePath: cached } : {}) });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const result = {};

await page.goto('http://localhost:3000/assets');
await page.getByRole('textbox', { name: 'Search assets' }).fill('PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh');
result.exactMintSearch = await page.locator('.asset-row').count() === 1;
await page.locator('.asset-row').first().click();
await page.waitForURL('**/assets/spacex-prestocks-2');
result.rightsGate = await page.getByRole('heading', { name: 'Rights assessment' }).isVisible();
result.evidenceVisible = await page.getByRole('heading', { name: 'Supporting evidence' }).isVisible();

await page.goto('http://localhost:3000/wallet');
await page.getByRole('textbox', { name: 'Solana public wallet address' }).fill('invalid');
await page.getByRole('button', { name: 'Check wallet' }).click();
await page.locator('.form-error').getByText('Invalid Solana wallet address').waitFor();
result.invalidWalletRejected = await page.locator('.form-error').textContent();
await page.getByRole('button', { name: 'Use a verified public address' }).click();
await page.getByRole('button', { name: 'Check wallet' }).click();
await page.getByRole('heading', { name: 'Supported holdings' }).waitFor({ timeout: 45000 });
result.publicWalletHoldingRows = await page.locator('.results .asset-row').count();

await page.goto('http://localhost:3000/monitor');
result.noFalseDeadline = await page.getByText('No deadline or open redemption has been verified.', { exact: false }).isVisible();

const response = await page.request.get('http://localhost:3000/api/v1/assets/PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh');
const json = await response.json();
result.api = { status: response.status(), assetId: json.asset?.id, evidenceCount: json.evidence?.length, marketStatus: json.market?.status ?? 'available', chainSlot: json.blockchain?.slot ?? null };

await page.emulateMedia({ reducedMotion: 'reduce' });
await page.goto('http://localhost:3000/');
result.reducedMotion = await page.locator('.hero-preview').evaluate(el => getComputedStyle(el).animationDuration);

await browser.close();
console.log(JSON.stringify(result, null, 2));
if (!result.exactMintSearch || !result.rightsGate || !result.evidenceVisible || result.invalidWalletRejected !== 'Invalid Solana wallet address' || result.publicWalletHoldingRows < 1 || !result.noFalseDeadline || result.api.status !== 200 || !result.api.chainSlot) process.exitCode = 1;
