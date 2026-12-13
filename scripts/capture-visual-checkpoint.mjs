import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const base = process.env.BASE_URL ?? "http://localhost:3196";
await mkdir("artifacts", { recursive: true });
await mkdir("docs/screenshots", { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1,
  recordVideo: { dir: "artifacts", size: { width: 1440, height: 900 } }
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", error => errors.push(error.message));
await page.goto(base, { waitUntil: "domcontentloaded", timeout: 30000 });
await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
await page.waitForTimeout(5000);
await page.screenshot({ path: "docs/screenshots/cinematic-desktop-hero.png" });

async function bounds(selector) {
  return page.locator(selector).evaluate(element => ({ top: element.getBoundingClientRect().top + scrollY, height: element.getBoundingClientRect().height }));
}
async function travel(y, duration = 1200) {
  await page.evaluate(({ y, duration }) => new Promise(resolve => {
    const from = scrollY, start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      scrollTo(0, from + (y - from) * eased);
      if (p < 1) requestAnimationFrame(tick); else resolve();
    }
    requestAnimationFrame(tick);
  }), { y: Math.round(y), duration });
  await page.waitForTimeout(1000);
}
const research = await bounds(".cinematic-research");
await travel(research.top + 100);
const instrument = await bounds(".cinematic-instrument");
for (const [index, fraction] of [.04, .28, .5, .74, .96].entries()) {
  await travel(instrument.top + fraction * (instrument.height - 900));
  if ([0, 2, 4].includes(index)) await page.screenshot({ path: `docs/screenshots/cinematic-instrument-${index}.png` });
}
const evidence = await bounds(".evidence-transformation");
for (const [index, fraction] of [.04, .18, .35, .52, .68, .83, .97].entries()) {
  await travel(evidence.top + fraction * (evidence.height - 900));
  if ([0, 2, 4, 6].includes(index)) await page.screenshot({ path: `docs/screenshots/cinematic-evidence-${index}.png` });
}
const exits = await bounds(".visual-checkpoint-exits");
await travel(exits.top);
const desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const desktopCanvas = await page.locator(".instrument-webgl canvas").count();
const video = page.video();
await context.close();
if (video) await video.saveAs("artifacts/visual-checkpoint-motion.webm");

const mobile = await browser.newPage({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 1 });
mobile.on("pageerror", error => errors.push(error.message));
await mobile.goto(base, { waitUntil: "domcontentloaded", timeout: 30000 });
await mobile.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
await mobile.waitForTimeout(1000);
await mobile.screenshot({ path: "docs/screenshots/cinematic-mobile-hero.png" });
for (const [selector, name] of [[".cinematic-instrument", "instrument"], [".evidence-transformation", "evidence"]]) {
  const box = await mobile.locator(selector).evaluate(element => ({ top: element.getBoundingClientRect().top + scrollY, height: element.getBoundingClientRect().height }));
  await mobile.evaluate(y => scrollTo(0, y), Math.round(box.top + Math.min(box.height - 900, box.height * .35)));
  await mobile.waitForTimeout(700);
  await mobile.screenshot({ path: `docs/screenshots/cinematic-mobile-${name}.png` });
}
const mobileOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth - innerWidth);
await mobile.close();
await browser.close();
const result = { base, desktopOverflow, mobileOverflow, desktopCanvas, pageErrors: errors, recording: "artifacts/visual-checkpoint-motion.webm", screenshots: 11 };
await writeFile("artifacts/visual-checkpoint-verification.json", JSON.stringify(result, null, 2));
console.log(JSON.stringify(result));
if (desktopOverflow > 0 || mobileOverflow > 0 || errors.length || desktopCanvas !== 1) process.exitCode = 1;
