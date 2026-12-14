import { chromium } from "@playwright/test";
import { copyFile, mkdir } from "node:fs/promises";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3203";
await mkdir("artifacts/final", { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: "artifacts/final", size: { width: 1440, height: 900 } } });
const page = await context.newPage();
const errors = [];
page.on("pageerror", error => errors.push(error.message));
await page.goto(base, { waitUntil: "domcontentloaded", timeout: 45000 });
await page.waitForTimeout(3000);

async function travel(selector, fraction, duration = 4000) {
  const target = await page.locator(selector).evaluate((element, f) => {
    const box = element.getBoundingClientRect();
    return Math.round(box.top + scrollY + Math.max(0, box.height - innerHeight) * f);
  }, fraction);
  const start = await page.evaluate(() => scrollY);
  const steps = Math.max(12, Math.round(duration / 180));
  for (let step = 1; step <= steps; step++) {
    const t = step / steps;
    const eased = t * t * (3 - 2 * t);
    await page.evaluate(y => scrollTo(0, y), Math.round(start + (target - start) * eased));
    await page.waitForTimeout(duration / steps);
  }
}

await travel(".cinematic-research", 0, 2700);
await travel(".cinematic-instrument", .04, 3200);
await travel(".cinematic-instrument", .9, 8400);
await travel(".cine-comparison", .14, 3900);
await page.locator(".cine-instrument").nth(1).click();
await page.waitForTimeout(1700);
await travel(".cine-chapters", .04, 2600);
await travel(".cine-chapters", .95, 9400);
await travel(".evidence-transformation", .04, 2500);
await travel(".evidence-transformation", .96, 9600);
await travel(".cine-center", .3, 3200);
await page.getByRole("tab", { name: /Wallet Intelligence/ }).click();
await page.waitForTimeout(1800);
await page.getByRole("tab", { name: /Entitlement Monitor/ }).click();
await page.waitForTimeout(1600);
await travel(".cine-gate", .2, 3400);
await page.locator("#cine-gate-mint").selectOption({ index: 1 });
await page.waitForTimeout(2000);
await travel(".cine-coverage", .1, 2800);
await travel(".cine-activity", .22, 3000);
await page.mouse.move(10, 100);
await page.waitForTimeout(2200);
await travel(".cinematic-closing", .3, 3600);
await page.waitForTimeout(2700);

const video = page.video();
await context.close();
const original = await video.path();
await copyFile(original, "artifacts/final/assetrights-complete-site.webm");
await browser.close();
console.log(JSON.stringify({ base, recording: "artifacts/final/assetrights-complete-site.webm", errors }));
if (errors.length) process.exitCode = 1;
