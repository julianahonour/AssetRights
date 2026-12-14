import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.env.BASE_URL ?? "http://localhost:3200";
await mkdir("artifacts/expanded", { recursive: true });
const browser = await chromium.launch({ headless: true });
const errors = [];
const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
desktop.on("pageerror", error => errors.push(error.message));
await desktop.goto(base, { waitUntil: "domcontentloaded", timeout: 30000 });
await desktop.waitForTimeout(2000);
const positions = [
  ["hero", ".cinematic-hero", .05],
  ["instrument", ".cinematic-instrument", .5],
  ["comparison", ".cine-comparison", .2],
  ["chapters", ".cine-chapters", .52],
  ["evidence", ".evidence-transformation", .97],
  ["center", ".cine-center", .18],
  ["rightsgate", ".cine-gate", .16],
  ["coverage", ".cine-coverage", .1],
  ["activity", ".cine-activity", .1],
  ["closing", ".cinematic-closing", .1]
];
for (const [name, selector, fraction] of positions) {
  const box = await desktop.locator(selector).evaluate(element => ({ top: element.getBoundingClientRect().top + scrollY, height: element.getBoundingClientRect().height }));
  await desktop.evaluate(y => scrollTo(0, y), Math.round(box.top + Math.max(0, box.height - 900) * fraction));
  await desktop.waitForTimeout(700);
  await desktop.screenshot({ path: `artifacts/expanded/desktop-${name}.png` });
}
const desktopOverflow = await desktop.evaluate(() => document.documentElement.scrollWidth - innerWidth);
await desktop.screenshot({ path: "artifacts/expanded/desktop-full.png", fullPage: true });
await desktop.close();

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "no-preference" });
mobile.on("pageerror", error => errors.push(error.message));
await mobile.goto(base, { waitUntil: "domcontentloaded", timeout: 30000 });
await mobile.waitForTimeout(900);
for (const [name, selector] of [["hero", ".cinematic-hero"], ["comparison", ".cine-comparison"], ["chapters", ".cine-chapters"], ["center", ".cine-center"], ["rightsgate", ".cine-gate"], ["closing", ".cinematic-closing"]]) {
  const top = await mobile.locator(selector).evaluate(element => element.getBoundingClientRect().top + scrollY);
  await mobile.evaluate(y => scrollTo(0, y), Math.round(top));
  await mobile.waitForTimeout(450);
  await mobile.screenshot({ path: `artifacts/expanded/mobile-${name}.png` });
}
const mobileOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth - innerWidth);
await mobile.screenshot({ path: "artifacts/expanded/mobile-full.png", fullPage: true });
await browser.close();
console.log(JSON.stringify({ base, desktopOverflow, mobileOverflow, errors, sections: positions.length }));
if (desktopOverflow > 0 || mobileOverflow > 0 || errors.length) process.exitCode = 1;
