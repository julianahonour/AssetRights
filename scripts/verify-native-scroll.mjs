import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const output = process.env.QA_OUTPUT ?? "/tmp/assetrights-scroll-qa";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

try {
  const widths = (process.env.QA_WIDTHS ?? "1920,1440,1280,768,430,390,360").split(",").map(Number);
  for (const width of widths) {
    const touch = width <= 768;
    const height = touch ? 840 : 900;
    const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch });
    const cdp = await page.context().newCDPSession(page);
    await page.goto(base, { waitUntil: "commit", timeout: 90_000 });
    await page.getByRole("heading", { name: "Know what you buy. Understand what you own.", exact: true, level: 1 }).waitFor();
    await page.evaluate(() => Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 3000))]));
    await page.evaluate(async () => {
      const art = new Image();
      art.src = "/visuals/instrument.webp";
      await art.decode();
    });
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${output}/hero-${width}.png`, timeout: 60_000 });
    const geometry = await page.evaluate(() => ({
      hero: Math.round(document.querySelector(".cinematic-hero").offsetHeight),
      viewport: innerWidth,
      sections: [...document.querySelectorAll("main > section")].map(el => [el.className.split(" ")[0], el.offsetTop, el.offsetHeight, getComputedStyle(el.firstElementChild).position]),
      max: document.documentElement.scrollHeight - innerHeight
    }));
    assert.equal(geometry.viewport, width);
    assert.ok(geometry.sections.every(([name, , size, position]) => position !== "sticky" && (!["cinematic-instrument", "cine-chapters", "evidence-transformation"].includes(name) || size < height * 2)), JSON.stringify(geometry.sections));

    await page.evaluate(() => {
      window.scrollTrace = [];
      window.seenSections = new Set();
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) window.seenSections.add(entry.target.className.split(" ")[0]);
        }
      });
      document.querySelectorAll("main > section").forEach(section => observer.observe(section));
      const sample = () => {
        window.scrollTrace.push([performance.now(), scrollY, document.documentElement.scrollHeight]);
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    const position = () => page.evaluate(() => scrollY);
    async function gesture(direction, distance, fast = false) {
      if (!touch) {
        await page.mouse.move(width - 32, height / 2);
        await page.mouse.wheel(0, distance * direction);
      } else {
        const x = Math.round(width * .45);
        const start = direction > 0 ? height - 138 : 140;
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: start }] });
        const steps = fast ? 4 : 12;
        for (let step = 1; step <= steps; step++) {
          await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: start - direction * distance * step / steps }] });
          if (!fast) await page.waitForTimeout(16);
        }
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      }
      await page.waitForTimeout(touch ? 320 : 160);
    }
    async function observedGesture(direction, distance, fast) {
      const initial = await position();
      await page.evaluate(() => { window.scrollTrace.length = 0; });
      await gesture(direction, distance, fast);
      if (await position() === initial && ((direction > 0 && initial < await maxScroll() - 3) || (direction < 0 && initial > 3))) {
        await gesture(direction, distance, fast);
      }
      if (initial > 3 || direction > 0) {
        for (let attempt = 0; attempt < 8 && await position() === initial; attempt++) {
          await page.waitForTimeout(75);
        }
      }
      const final = await position();
      const trace = await page.evaluate(() => window.scrollTrace.map(row => row[1]));
      assert.ok(trace.every((value, index) => index === 0 || (value - trace[index - 1]) * direction >= -3), `Unexpected scroll reversal at ${width}: ${trace}`);
      return [initial, final];
    }
    const maxScroll = () => page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    await observedGesture(1, 160, false);
    assert.ok(await position() > 0);
    await observedGesture(-1, 110, false);
    const seen = new Set();
    let instrumentCaptured = false;
    let canvas = false;
    let splitChanged = false;
    let firstSplit;
    for (let i = 0; i < 48; i++) {
      const y = await position();
      const visible = await page.evaluate(() => {
        const stage = document.querySelector(".instrument-stage");
        return {
          sections: [...document.querySelectorAll("main > section")].filter(el => el.getBoundingClientRect().top < innerHeight && el.getBoundingClientRect().bottom > 0).map(el => el.className.split(" ")[0]),
          canvas: !!stage.querySelector(".model-ready"),
          split: stage.style.getPropertyValue("--split")
        };
      });
      visible.sections.forEach(name => seen.add(name));
      canvas ||= visible.canvas;
      if (firstSplit === undefined) firstSplit = visible.split;
      splitChanged ||= firstSplit !== visible.split;
      if ((width === 1440 || width === 390) && visible.sections.includes("cinematic-instrument") && visible.canvas && !instrumentCaptured) {
        await page.screenshot({ path: `${output}/instrument-${width}.png` });
        instrumentCaptured = true;
      }
      if (y >= await maxScroll() - 3) break;
      const [start, end] = await observedGesture(1, touch ? 380 : 650, true);
      assert.ok(end > start || end >= await maxScroll() - 3, `Downward progress stalled at ${width}/${start}`);
    }
    assert.ok(await position() >= await maxScroll() - 3, `Footer not reached at ${width}`);
    for (const name of await page.evaluate(() => [...window.seenSections])) seen.add(name);
    assert.equal(seen.size, geometry.sections.length, `Section skipped at ${width}: ${[...seen]}`);
    assert.ok(splitChanged, `Instrument progress did not change at ${width}`);
    for (let i = 0; i < 48 && await position() > 3; i++) {
      const [start, end] = await observedGesture(-1, touch ? 465 : 1050, true);
      assert.ok(end < start, `Upward progress stalled at ${width}/${start}`);
    }
    assert.ok(await position() <= 3);
    await observedGesture(1, 200, false);
    const y = await position();
    await cdp.send("Emulation.setVisibleSize", { width, height: height - 64 });
    await page.setViewportSize({ width, height: height - 64 });
    await page.waitForTimeout(400);
    assert.ok(Math.abs(await position() - y) <= 3, `Unexpected toolbar-size jump at ${width}`);
    await page.keyboard.press("Control+Home");
    await page.keyboard.press("Tab");
    await page.getByRole("link", { name: "Skip to main content" }).focus();
    await page.keyboard.press("Enter");
    assert.equal(new URL(page.url()).hash, "#main-content");

    if (touch) {
      await page.getByText("Menu", { exact: true }).tap();
      const menu = page.getByRole("navigation", { name: "Mobile navigation" });
      await menu.waitFor();
      await menu.getByRole("link", { name: "Compare" }).tap();
      await page.waitForURL("**/compare");
      await page.getByRole("heading", { level: 1, name: /Same underlying asset/ }).waitFor({ timeout: 60_000 });
      assert.equal(await menu.isVisible(), false);
      await page.goBack({ waitUntil: "commit" });
      await page.waitForURL(url => url.pathname === "/", { timeout: 60_000 });
      await page.getByRole("heading", { level: 1, name: /Know what you buy/ }).waitFor();
    }
    await page.getByRole("button", { name: "Contractual clause" }).click();
    assert.equal(await page.getByRole("button", { name: "Contractual clause" }).getAttribute("aria-pressed"), "true");
    await page.getByRole("button", { name: /Redemption$/, exact: false }).filter({ hasText: "04" }).click();
    await page.getByRole("heading", { name: "Redemption", exact: true }).waitFor();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForTimeout(160);
    assert.equal(await page.locator(".intelligence-ticker-track").evaluate(el => getComputedStyle(el).animationName), "none");
    await page.getByRole("button", { name: "Holder assessment" }).click();
    await page.locator(".theatre-result").getByText("No verified deadline").waitFor();
    console.log(JSON.stringify({ width, input: touch ? "CDP touch events" : "Playwright wheel", heroHeight: geometry.hero, documentScrollRange: geometry.max, sectionsReached: seen.size, canvas, splitChanged, footerAndBack: true, viewportResize: true, reducedMotion: true }));
    await page.close();
  }
} finally {
  await browser.close();
}
