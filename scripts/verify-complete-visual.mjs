import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3203";
await mkdir("artifacts/final", { recursive: true });
const browser = await chromium.launch({ headless: true });
const findings = { base, errors: [], responsive: [], checks: {} };
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("pageerror", error => findings.errors.push(error.message));
await page.goto(base, { waitUntil: "domcontentloaded", timeout: 45000 });
await page.locator(".cinematic-hero h1").waitFor();
findings.checks.hero = await page.locator(".cinematic-hero h1").innerText();

const ticker = page.locator(".intelligence-ticker-track");
const tickerStart = await ticker.evaluate(element => getComputedStyle(element).transform);
await page.waitForTimeout(900);
const tickerEnd = await ticker.evaluate(element => getComputedStyle(element).transform);
findings.checks.tickerMoves = tickerStart !== tickerEnd;

await page.locator(".cine-instrument").nth(1).click();
findings.checks.comparison = await page.locator(".cine-comparison-disclosure h3").innerText();
await page.getByRole("tab", { name: /Wallet Intelligence/ }).click();
findings.checks.gallery = await page.locator(".cine-center-monitor img").getAttribute("src");

const gate = page.locator("asset-rights-gate");
await gate.waitFor({ timeout: 15000 });
await page.waitForFunction(() => document.querySelector("asset-rights-gate")?.shadowRoot?.querySelector("h2")?.textContent?.includes("SpaceX"), { timeout: 20000 });
findings.checks.rightsGateInitial = await gate.evaluate(element => element.shadowRoot?.querySelector("h2")?.textContent);
await page.locator("#cine-gate-mint").selectOption({ index: 1 });
await page.waitForFunction(() => document.querySelector("asset-rights-gate")?.shadowRoot?.querySelector("h2")?.textContent?.includes("Tessera"), { timeout: 20000 });
findings.checks.rightsGateChanged = await gate.evaluate(element => element.shadowRoot?.querySelector("h2")?.textContent);
findings.checks.rightsGateEvidence = await gate.evaluate(element => element.shadowRoot?.querySelectorAll("details a").length);

const carousel = page.locator(".cine-activity-track");
await carousel.evaluate(element => scrollTo(0, element.getBoundingClientRect().top + scrollY - innerHeight / 2));
await page.mouse.move(0, 90);
await page.waitForTimeout(250);
findings.checks.evidenceAnimation = await carousel.evaluate(element => ({ name: getComputedStyle(element).animationName, state: getComputedStyle(element).animationPlayState, visible: element.getBoundingClientRect().top < innerHeight }));
const carouselStart = await carousel.evaluate(element => getComputedStyle(element).transform);
await page.waitForTimeout(900);
const carouselEnd = await carousel.evaluate(element => getComputedStyle(element).transform);
findings.checks.evidenceMoves = carouselStart !== carouselEnd;

const journey = page.locator(".cine-chapters");
const journeyBox = await journey.evaluate(element => ({ y: element.getBoundingClientRect().top + scrollY, height: element.clientHeight }));
await page.evaluate(y => scrollTo(0, y), journeyBox.y + journeyBox.height * .55);
await page.waitForTimeout(450);
findings.checks.chapterAtMidScroll = await page.locator(".cine-chapter-copy h2").innerText();

for (const width of [360, 390, 768, 1280, 1440, 1920]) {
  const view = await browser.newPage({ viewport: { width, height: width < 800 ? 844 : 900 }, reducedMotion: "reduce" });
  view.on("pageerror", error => findings.errors.push(`${width}: ${error.message}`));
  await view.goto(base, { waitUntil: "domcontentloaded", timeout: 45000 });
  await view.waitForTimeout(250);
  findings.responsive.push(await view.evaluate(() => ({ width: innerWidth, overflow: document.documentElement.scrollWidth - innerWidth, headlineVisible: !!document.querySelector(".cinematic-hero h1") })));
  if (width === 390) {
    findings.checks.reducedCarouselAnimation = await view.locator(".cine-activity-track").evaluate(element => getComputedStyle(element).animationName);
    findings.checks.mobileGallerySource = await view.locator(".cine-center-monitor picture source").getAttribute("srcset");
  }
  await view.close();
}
for (const route of ["/assets", "/assets/tessera-spacex-tokenized-share", "/compare", "/wallet", "/monitor", "/evidence", "/developers", "/rightsgate-integration-example.html"]) {
  const response = await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  findings.checks[`route ${route}`] = response?.status();
}
await browser.close();
console.log(JSON.stringify(findings, null, 2));
const failed = findings.errors.length || !findings.checks.tickerMoves || !findings.checks.evidenceMoves || !findings.checks.rightsGateEvidence || findings.responsive.some(item => item.overflow > 0 || !item.headlineVisible) || Object.entries(findings.checks).some(([key, value]) => key.startsWith("route ") && value !== 200);
if (failed) process.exitCode = 1;
