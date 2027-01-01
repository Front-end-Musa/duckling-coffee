import { chromium } from "playwright";
import { shopPage } from "./browser.mjs";
const stage = process.argv[2] || "after",
  before = stage === "before";
const browser = await chromium.launch();
try {
  for (const width of [390, 1440]) {
    const { page: p, errors } = await shopPage(browser, width);
    await p.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    const click = (s) => p.locator(s).first().click();
    const shot = async (name) => {
      await p.evaluate(() =>
        Promise.all(
          [...document.images]
            .filter(
              (i) =>
                i.getBoundingClientRect().top < innerHeight && i.offsetWidth,
            )
            .map((i) => i.decode().catch(() => {})),
        ),
      );
      await p.screenshot({
        path: "test-results/" + stage + "/" + width + "-" + name + ".jpg",
        quality: 88,
      });
    };
    await shot("home");
    if (width === 390) {
      await click(".mobile");
      await shot("navigation");
      await p.keyboard.press("Escape");
    }
    if (before) {
      await click(".slides button:last-child");
      await click(".slides button");
      await p.evaluate(() => document.querySelector("#menu").scrollIntoView());
      for (const b of await p.locator(".category-pill").all()) {
        await b.click();
        console.log(await b.innerText(), await p.locator(".menu-card").count());
      }
      await click(".category-pill");
    } else await click(".hero-menu");
    await p.waitForSelector(".menu-card");
    await shot("menu");
    await click(".menu-detail");
    await p.locator("[name=size]").last().check();
    await p.locator("[name=milk]").last().check();
    await click(".extra-options summary");
    await shot("config");
    await click(".dialog-add");
    await p
      .locator(".menu-card")
      .filter({ hasText: "Круассан" })
      .locator(".quick-add")
      .click();
    if (before) await click(".quick-add");
    await click(".cart");
    await p.waitForSelector(".drawer[open]");
    console.log(await p.innerText(".contents"));
    await shot("basket");
    await click(".counter button:last-child");
    await click(".links button:last-child");
    await click(".checkout .primary");
    await shot("checkout");
    await click(".checkout .primary");
    await shot("draft");
    console.log(errors);
    await p.close();
  }
} finally {
  await browser.close();
}
