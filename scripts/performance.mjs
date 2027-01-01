import { firefox, chromium, webkit } from "playwright";
import { shopPage } from "./browser.mjs";
import assert from "node:assert/strict";
const engine = process.argv[2] ?? "firefox";
const browser = await { firefox, chromium, webkit }[engine].launch();
try {
  console.log(
    engine,
    browser.version(),
    "local routed build, normal motion, DPR 1",
  );
  for (const width of [390, 1440]) {
    for (let run = 1; run <= 3; run++) {
      const { page, errors } = await shopPage(browser, width, "no-preference");
      await page.waitForFunction(
        () => document.querySelector(".photo img").naturalWidth > 0,
      );
      const sample = await page.evaluate(async () => {
        const lcp = [],
          events = [],
          shifts = [];
        const watch = (type, entries, options = {}) => {
          if (!PerformanceObserver.supportedEntryTypes.includes(type)) return;
          new PerformanceObserver((list) =>
            entries.push(...list.getEntries()),
          ).observe({ type, buffered: true, ...options });
        };
        watch("layout-shift", shifts);
        watch("largest-contentful-paint", lcp);
        watch("event", events, { durationThreshold: 16 });
        // Let entrance animations and the final LCP candidate settle.
        await new Promise((resolve) => setTimeout(resolve, 1000));
        window.eventsForAudit = events;
        return {
          hero: document.querySelector(".photo img").currentSrc,
          cls: shifts
            .filter((s) => !s.hadRecentInput)
            .reduce((total, s) => total + s.value, 0),
          lcpMs: lcp.at(-1)?.startTime,
          element: lcp.at(-1)?.element?.tagName,
          paints: performance
            .getEntriesByType("paint")
            .map((p) => [p.name, p.startTime]),
        };
      });
      await page.click(".menu-detail");
      await page.waitForSelector(".product-dialog[open]");
      await page.click(".choice:nth-child(2)");
      await page.click(".dialog-add");
      await page.click(".cart");
      await page.waitForSelector(".drawer[open]");
      await page.click(".dismiss");
      await page.waitForTimeout(400);
      const slowest = await page.evaluate(
        () =>
          window.eventsForAudit
            .filter((e) => e.interactionId)
            .sort((a, b) => b.duration - a.duration)
            .map((e) => ({
              ms: e.duration,
              event: e.name,
              target: e.target?.className,
            }))[0],
      );
      console.log(
        width,
        run,
        JSON.stringify(sample),
        "slowest observed event",
        slowest ?? "n/a",
      );
      assert.deepEqual(errors, []);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
