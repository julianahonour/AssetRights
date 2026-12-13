import { chromium } from "@playwright/test";

const base = process.env.BASE_URL ?? "http://localhost:3197";
const browser = await chromium.launch({ headless: true });
const results = [];

for (const width of [360, 390, 768, 1280, 1440, 1920]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(base, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.locator(".cinematic-instrument").scrollIntoViewIfNeeded();
  const instrumentVisible = await page.locator("#instrument-title").isVisible();
  await page.locator(".evidence-transformation").scrollIntoViewIfNeeded();
  const evidenceVisible = await page.locator(".evidence-transformation-title").isVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  results.push({ width, overflow, instrumentVisible, evidenceVisible, errors });
  await page.close();
}

const reduced = await browser.newPage({ viewport: { width: 390, height: 900 }, reducedMotion: "reduce" });
await reduced.goto(base, { waitUntil: "domcontentloaded", timeout: 30000 });
const reducedInstrumentHeight = await reduced.locator(".cinematic-instrument").evaluate(element => Math.round(element.getBoundingClientRect().height));
const reducedEvidenceHeight = await reduced.locator(".evidence-transformation").evaluate(element => Math.round(element.getBoundingClientRect().height));
results.push({ reducedMotion: true, reducedInstrumentHeight, reducedEvidenceHeight });
await browser.close();

console.log(JSON.stringify(results));
if (results.some(result => (result.overflow ?? 0) > 0 || result.errors?.length || result.instrumentVisible === false || result.evidenceVisible === false)) process.exitCode = 1;
