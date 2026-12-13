import { chromium } from '@playwright/test';
import { existsSync } from 'node:fs';

const cached = '/home/angela/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await chromium.launch({ headless: true, ...(existsSync(cached) ? { executablePath: cached } : {}) });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const baseUrl = process.env.BASE_URL || 'http://localhost:3001';
await page.goto(baseUrl + '/wallet');
await page.getByRole('button', { name: 'Use a verified public address' }).click();
await page.getByRole('button', { name: 'Check wallet' }).click();
await page.getByRole('status').getByText('CoinGecko market data is unavailable', { exact: false }).waitFor({ timeout: 45000 });
const response = await page.request.get(baseUrl + '/api/v1/wallet/shakRDxyKwaBbduqZTZt8Q4etTALbDLnAANStv9TLH3');
const wallet = await response.json();
const result = { httpStatus: response.status(), marketCoverage: wallet.marketCoverage, supportedHoldings: wallet.holdings?.length, allValuesNull: wallet.holdings?.every(holding => holding.priceUsd === null && holding.referenceValueUsd === null), tesseraState: wallet.holdings?.find(holding => holding.assetId === 'openai-tessera-pre-ipo')?.entitlement.state, mobileOverflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) };
await browser.close();
console.log(JSON.stringify(result, null, 2));
if (result.httpStatus !== 200 || result.marketCoverage !== 'unavailable' || result.supportedHoldings < 1 || !result.allValuesNull || result.tesseraState !== 'conditions_unresolved' || result.mobileOverflow) process.exitCode = 1;
