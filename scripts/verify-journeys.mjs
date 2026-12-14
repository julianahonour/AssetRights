import { chromium } from '@playwright/test';
import { existsSync } from 'node:fs';

const cached = '/home/angela/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
const browser = await chromium.launch({ headless: true, ...(existsSync(cached) ? { executablePath: cached } : {}) });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' });
const result = {};

await page.goto(baseUrl + '/');
await page.keyboard.press('Tab');
result.skipLinkVisible = await page.getByRole('link', { name: 'Skip to main content' }).evaluate(element => element.getBoundingClientRect().top >= 0 && document.activeElement === element);
await page.keyboard.press('Enter');
await page.waitForURL(url => url.hash === '#main-content');
result.skipLinkTargetsMain = await page.evaluate(() => location.hash === '#main-content' && document.activeElement?.id === 'main-content');

await page.goto(baseUrl + '/assets');
await page.getByRole('searchbox', { name: 'Search name, symbol, issuer or exact mint' }).fill('PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh');
await page.getByRole('button', { name: 'Explore assets' }).click();
result.exactMintSearch = await page.locator('.asset-row').count() === 1;
await page.locator('.asset-row').first().getByRole('link').click();
await page.waitForURL('**/assets/spacex-prestocks-2');
result.rightsGate = await page.getByRole('heading', { name: 'Rights assessment' }).isVisible();
result.evidenceVisible = await page.getByRole('heading', { name: 'Supporting evidence' }).isVisible();
await page.getByRole('button', { name: 'Add to watchlist' }).click();
await page.getByRole('button', { name: 'Remove from watchlist' }).waitFor({ timeout: 15000 });
result.watchlistToggle = await page.getByRole('button', { name: 'Remove from watchlist' }).isVisible();
await page.goto(baseUrl + '/compare');
result.comparisonMarket = await page.getByRole('row', { name: /CoinGecko reference price/ }).isVisible();
result.comparisonCaveat = await page.getByText('No arbitrage, premium, or discount is inferred.', { exact: false }).isVisible();
await page.goto(baseUrl + '/assets/tessera-spacex-tokenized-share');
result.tesseraMintVerified = await page.getByText('Issuer mint verified', { exact: true }).isVisible();
await page.goto(baseUrl + '/assets/openai-tessera-pre-ipo');
result.openaiDoesNotLinkSpaceXMonitor = await page.getByRole('link', { name: 'Inspect condition trace' }).count() === 0;

await page.goto(baseUrl + '/wallet');
await page.getByRole('textbox', { name: 'Solana public wallet address' }).fill('invalid');
await page.getByRole('button', { name: 'Check wallet' }).click();
await page.locator('.form-error').getByText('Invalid Solana wallet address').waitFor();
result.invalidWalletRejected = await page.locator('.form-error').textContent();
await page.getByRole('button', { name: 'Use a verified public address' }).click();
await page.getByRole('button', { name: 'Check wallet' }).click();
await page.getByRole('heading', { name: 'Supported holdings' }).waitFor({ timeout: 45000 });
result.publicWalletHoldingRows = await page.locator('.results .card').first().locator('.asset-row').count();
result.walletExposureGroups = await page.getByRole('heading', { name: 'Exposure by underlying' }).isVisible() && await page.getByRole('heading', { name: 'Exposure by issuer' }).isVisible();
result.walletCoverageVisible = await page.getByText('CoinGecko reported-page retrieval:', { exact: false }).isVisible();
result.walletEntitlementVisible = await page.getByRole('heading', { name: 'Entitlement status for these holdings' }).isVisible() && await page.getByText('Reviewed entitlement rule').isVisible() && await page.getByText('No verified deadline').first().isVisible();
result.walletEvidenceAssetSpecific = await page.locator('.wallet-entitlement-row').first().getByRole('link', { name: 'Inspect asset evidence' }).getAttribute('href') === '/assets/openai-tessera-pre-ipo';
await page.setViewportSize({ width: 390, height: 844 });
result.mobileWalletOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
result.mobileWalletRows = await page.locator('.results .card').first().locator('.asset-row').count();
result.mobileWalletMarketVisible = await page.locator('.wallet-holding-row>span:nth-child(3)').first().isVisible();
result.mobileWalletDeadlineVisible = await page.locator('.wallet-entitlement-row>span:nth-child(3)').first().isVisible();
await page.setViewportSize({ width: 1280, height: 800 });

await page.goto(baseUrl + '/monitor');
result.noFalseDeadline = await page.getByText('No deadline or open redemption has been verified.', { exact: false }).isVisible();
result.latestIssuerSource = await page.getByRole('link', { name: 'Read Tessera source' }).first().getAttribute('href');
result.reviewedTimelineEvents = await page.locator('.timeline-event').count();
result.assessmentHistoryVisible = await page.getByRole('heading', { name: 'Assessment history' }).isVisible();
await page.getByRole('link', { name: 'SpaceX PreStocks' }).waitFor({ timeout: 15000 });
result.watchlistPersists = await page.getByRole('heading', { name: 'Watchlist and monitoring' }).isVisible() && await page.getByRole('link', { name: 'SpaceX PreStocks' }).isVisible();

await page.goto(baseUrl + '/evidence');
result.evidenceTraceVisible = await page.getByRole('heading', { name: 'From document to finding' }).isVisible() && await page.getByRole('link', { name: 'Download assessment versions' }).isVisible();

const response = await page.request.get(baseUrl + '/api/v1/assets/PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh');
const json = await response.json();
result.api = { status: response.status(), assetId: json.asset?.id, evidenceCount: json.evidence?.length, marketStatus: json.market?.status ?? 'available', chainSlot: json.blockchain?.slot ?? null };
const events = await page.request.get(baseUrl + '/api/v1/assets/TSPXcLV76s6V2zDiZQ18kBfcbnjaE2ZzNT3ga2Pd99v/events');
const versions = await page.request.get(baseUrl + '/api/v1/assets/TSPXcLV76s6V2zDiZQ18kBfcbnjaE2ZzNT3ga2Pd99v/versions');
result.history = { event: (await events.json()).data?.[0]?.conditionEffect, version: (await versions.json()).data?.[0]?.state };
const isolatedPage = await browser.newPage();
result.crossOriginDisclosure = await isolatedPage.evaluate(async url => { try { const response = await fetch(url); const body = await response.json(); return response.ok && body.asset?.id === 'spacex-prestocks-2'; } catch { return false; } }, baseUrl + '/api/v1/assets/PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh');
await isolatedPage.close();

await page.goto(baseUrl + '/developers');
await page.getByRole('region', { name: 'RightsGate disclosure for SpaceX PreStocks' }).waitFor({ timeout: 30000 });
result.integrationDisclosure = await page.getByRole('region', { name: 'RightsGate disclosure for SpaceX PreStocks' }).getByText('Direct ownership:', { exact: false }).isVisible();
result.integrationSources = await page.getByText('Inspect 3 supporting sources').isVisible();

await page.goto(baseUrl + '/');
result.marquee = await page.locator('.intelligence-ticker-track').evaluate(el => ({ animation: getComputedStyle(el).animationName, groups: el.children.length, widthsMatch: Math.abs(el.children[0].getBoundingClientRect().width - el.children[1].getBoundingClientRect().width) < 1 }));
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.goto(baseUrl + '/');
result.reducedMotion = await page.locator('.hero-art-glint').evaluate(el => getComputedStyle(el).animationName);
result.reducedMarquee = await page.locator('.intelligence-ticker-track').evaluate(el => getComputedStyle(el).animationName);
await page.request.delete(baseUrl + '/api/v1/me/notifications', { headers: { Origin: new URL(baseUrl).origin } });

await browser.close();
console.log(JSON.stringify(result, null, 2));
if (!result.skipLinkVisible || !result.skipLinkTargetsMain || !result.exactMintSearch || !result.rightsGate || !result.evidenceVisible || !result.watchlistToggle || !result.watchlistPersists || !result.comparisonMarket || !result.comparisonCaveat || !result.tesseraMintVerified || !result.openaiDoesNotLinkSpaceXMonitor || result.invalidWalletRejected !== 'Invalid Solana wallet address' || result.publicWalletHoldingRows < 1 || !result.walletExposureGroups || !result.walletCoverageVisible || !result.walletEntitlementVisible || !result.walletEvidenceAssetSpecific || result.mobileWalletOverflow || result.mobileWalletRows !== result.publicWalletHoldingRows || !result.mobileWalletMarketVisible || !result.mobileWalletDeadlineVisible || !result.noFalseDeadline || result.latestIssuerSource !== 'https://blog.tessera.pe/posts/if-tesla-becomes-spacex' || result.reviewedTimelineEvents !== 2 || !result.assessmentHistoryVisible || !result.evidenceTraceVisible || result.api.status !== 200 || !result.api.chainSlot || result.history.event !== 'context_only' || result.history.version !== 'conditions_unresolved' || !result.crossOriginDisclosure || !result.integrationDisclosure || !result.integrationSources || result.marquee.animation !== 'cinematic-ticker' || !result.marquee.widthsMatch || result.reducedMotion !== 'none' || result.reducedMarquee !== 'none') process.exitCode = 1;
