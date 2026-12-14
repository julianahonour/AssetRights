import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.env.BASE_URL ?? "http://localhost:3201";
await mkdir("artifacts/workspaces", { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
const errors = [];
page.on("pageerror", error => errors.push(error.message));
for (const [name, route, y] of [
  ["assets", "/assets", 260],
  ["assessment", "/assets/tessera-spacex-tokenized-share", 315],
  ["wallet", "/wallet", 480],
  ["monitor", "/monitor", 325],
  ["evidence", "/evidence", 295]
]) {
  await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  if (name === "wallet") {
    await page.getByRole("button", { name: "Use a verified public address" }).click();
    await page.getByRole("button", { name: "Check wallet" }).click();
    await page.getByRole("heading", { name: "Supported holdings" }).waitFor({ timeout: 45000 });
  }
  await page.evaluate(value => scrollTo(0, value), y);
  await page.waitForTimeout(750);
  await page.screenshot({ path: `artifacts/workspaces/${name}.png` });
}
await page.close();
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
mobile.on("pageerror", error => errors.push(error.message));
for (const [name, route, y] of [
  ["assets", "/assets", 330],
  ["assessment", "/assets/tessera-spacex-tokenized-share", 420],
  ["wallet", "/wallet", 620],
  ["monitor", "/monitor", 440],
  ["evidence", "/evidence", 410]
]) {
  await mobile.goto(base + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  if (name === "wallet") {
    await mobile.getByRole("button", { name: "Use a verified public address" }).click();
    await mobile.getByRole("button", { name: "Check wallet" }).click();
    await mobile.getByRole("heading", { name: "Supported holdings" }).waitFor({ timeout: 45000 });
  }
  await mobile.evaluate(value => scrollTo(0, value), y);
  await mobile.waitForTimeout(500);
  await mobile.screenshot({ path: `artifacts/workspaces/mobile-${name}.png` });
}
await browser.close();
console.log(JSON.stringify({ base, captured: 10, errors }));
if (errors.length) process.exitCode = 1;
