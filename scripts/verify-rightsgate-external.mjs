import { chromium } from '@playwright/test';
import { existsSync } from 'node:fs';

const cached = '/home/angela/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await chromium.launch({ headless: true, ...(existsSync(cached) ? { executablePath: cached } : {}) });
const baseUrl = process.env.BASE_URL || 'http://localhost:3001';
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const mint = 'PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh';

await page.goto(baseUrl + '/rightsgate-integration-example.html');
const gate = page.locator('asset-rights-gate');
await gate.getByRole('heading', { name: 'SpaceX PreStocks' }).waitFor({ timeout: 30000 });
const playground = {
  selectedMint: await page.locator('#mint').inputValue(),
  sourceLinks: await gate.getByText('Inspect 3 sources', { exact: false }).count(),
  noTrade: await page.getByText('disabled in this example', { exact: false }).count(),
  mobileOverflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
};
await page.locator('#mint').fill('11111111111111111111111111111111');
await page.getByRole('button', { name: 'Inspect disclosure' }).click();
await gate.getByText('Rights assessment unavailable').waitFor();
const unsupported = await gate.getByText('This exact mint is not currently supported', { exact: false }).count();

const external = await browser.newPage({ viewport: { width: 390, height: 844 } });
await external.goto('http://localhost:3188');
await external.setContent(`<asset-rights-gate mint="${mint}"></asset-rights-gate>`);
await external.addScriptTag({ url: baseUrl + '/rightsgate-widget.js' });
const externalGate = external.locator('asset-rights-gate');
await externalGate.getByRole('heading', { name: 'SpaceX PreStocks' }).waitFor({ timeout: 30000 });
const externalResult = {
  origin: await external.evaluate(() => location.origin),
  mintVisible: await externalGate.getByText(mint, { exact: false }).count(),
  restrictionVisible: await externalGate.getByText('Restrictions:', { exact: false }).count(),
  noDeadline: await externalGate.getByText('No verified deadline.').count()
};
await browser.close();
const result = { playground, unsupported, external: externalResult };
console.log(JSON.stringify(result, null, 2));
if (playground.selectedMint !== mint || playground.sourceLinks !== 1 || playground.noTrade !== 1 || playground.mobileOverflow || unsupported !== 1 || externalResult.origin !== 'http://localhost:3188' || externalResult.mintVisible !== 1 || externalResult.restrictionVisible !== 1 || externalResult.noDeadline !== 1) process.exitCode = 1;
