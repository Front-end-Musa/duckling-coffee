import assert from "node:assert/strict";
import { chromium, webkit, devices } from "playwright";
import { shopPage } from "./browser.mjs";

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch(
    engine === webkit && process.env.WEBKIT_PATH
      ? { executablePath: process.env.WEBKIT_PATH }
      : {},
  );
  try {
    const { page, errors } = await shopPage(
      browser,
      390,
      "no-preference",
      devices["iPhone 12"],
    );
    const shot = async (name) => {
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth === innerWidth,
        ),
      );
      await page.screenshot({
        path: "test-results/" + engine.name() + "-phone-" + name + ".jpg",
        quality: 85,
        scale: "css",
      });
    };
    await page.tap(".actions .primary");
    await page.waitForURL("**/menu");
    await page.waitForSelector(".category-pill.active");
    await page.tap(".menu-card:first-child .product-copy");
    await page.waitForSelector("dialog[open]");
    await page.tap(".product-dialog .close");
    await page.tap(".menu-card:first-child .quick-add");
    await page.tap("label:has(input[value='400'])");
    await page.tap("label:has(input[value=oat])");
    await page.waitForFunction(
      () =>
        document.querySelector(".dialog-add").innerText.replace(/\D/g, "") ===
        "1800",
    );
    await page.tap(".dialog-add");
    await page.waitForSelector(".floating");
    await page
      .locator(".menu-card")
      .filter({ hasText: "Круассан" })
      .locator(".quick-add")
      .tap();
    await page.waitForFunction(
      () =>
        document.querySelector(".floating b").innerText.replace(/\D/g, "") ===
        "2800",
    );
    await shot("added");
    await page.tap(".floating");
    await page.waitForSelector(".drawer[open]");
    assert.equal(await page.locator(".drawer article").count(), 2);
    await page.clock.setFixedTime(new Date("2027-01-01T14:52:00Z"));
    await page.tap(".checkout .primary");
    await page.waitForSelector(".pick");
    assert.match(await page.innerText(".pick b"), /01.01.2027.*20:15/);
    await page.fill(".preorder textarea", "Test");
    await page.tap(".checkout .primary");
    await page.waitForSelector(".preorder pre");
    assert.doesNotMatch(await page.innerText(".preorder pre"), /₸/);
    await shot("preview");
    assert.deepEqual(errors, []);
    console.log(engine.name(), "iPhone 12 emulation passed");
  } finally {
    await browser.close();
  }
}
