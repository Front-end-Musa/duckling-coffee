import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { shopPage } from "./browser.mjs";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const widths = [320, 375, 390, 430, 768, 1024, 1440, 1920];
const engines = { firefox, chromium, webkit, chrome: chromium };
const output = "test-results";
await mkdir(output, { recursive: true });
for (const engine of process.argv.length > 2
  ? process.argv.slice(2)
  : ["firefox", "chromium", "webkit"]) {
  let browser;
  try {
    browser = await engines[engine].launch(
      engine === "chrome" ? { channel: "chrome" } : {},
    );
    console.log(engine, browser.version());
    const { page: p, errors } = await shopPage(browser, 390);
    const loc = (s) => p.locator(s).first();
    const click = (s) => loc(s).click();
    const key = (k) => p.keyboard.press(k);
    const wait = (s) => loc(s).waitFor();
    const overflow = async (label) => {
      const issues = await p.evaluate(() =>
        [
          document.documentElement,
          ...document.querySelectorAll(
            "header, .menu-card, .product-buy, .hero, .foot, dialog[open], dialog[open] .contents, dialog[open] .checkout, .custom-content",
          ),
        ]
          .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
          .map((el) => [
            el.className || el.tagName,
            el.scrollWidth,
            el.clientWidth,
          ]),
      );
      if (issues.length) errors.push([label, issues]);
    };
    const audit = async (label) => {
      if (!(await p.evaluate(() => !!window.axe)))
        await p.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
      const issues = await p.evaluate(async () =>
        (
          await window.axe.run({
            runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
          })
        ).violations.map((v) => [
          v.id,
          v.nodes.length,
          v.nodes.map((n) => n.target),
          v.nodes[0].failureSummary,
        ]),
      );
      if (issues.length) errors.push([label, issues]);
    };
    for (const lang of ["ru", "kk", "en"]) {
      if (lang !== "ru") {
        if (await loc(".compact-language").isVisible())
          await p.selectOption(".compact-language", lang);
        else await click('.lang a[lang="' + lang + '"]');
        await wait('html[lang="' + lang + '"]');
      }
      for (const width of widths) {
        await p.setViewportSize({ width, height: width <= 430 ? 800 : 960 });
        await p.evaluate(() => document.fonts.ready.then(() => true));
        await p.waitForFunction(
          () => document.querySelector(".photo img").naturalWidth > 0,
        );
        await overflow(lang + width);
        const header = await p.evaluate(() =>
          Array.from(document.querySelector("header").children)
            .filter(
              (el) =>
                getComputedStyle(el).visibility === "visible" && el.clientWidth,
            )
            .map((el) => el.getBoundingClientRect())
            .sort((a, b) => a.left - b.left)
            .every((r, i, arr) => !i || r.left >= arr[i - 1].right - 1),
        );
        if (!header) errors.push([lang, width, "header overlap"]);
        if (lang === "ru" || width === 320) {
          await loc(".spread").scrollIntoViewIfNeeded();
          await p.waitForFunction(() =>
            [...document.querySelectorAll(".spread img")].every(
              (img) => img.naturalWidth,
            ),
          );
          await p.evaluate(() => window.scrollTo(0, 0));
          await p.screenshot({
            path: output + "/" + engine + lang + width + ".png",
            fullPage: true,
          });
        }
      }
      console.log(lang, "layout checked");
      await audit(lang);
    }
    await p.reload();
    await wait("html[lang=en]");
    assert.equal(
      await loc(".map").getAttribute("href"),
      "https://2gis.kz/astana/geo/70000001120124235",
    );
    assert.equal(
      await loc("#location .primary").getAttribute("href"),
      await loc(".map").getAttribute("href"),
    );
    assert.equal(
      await loc(".contacts a").getAttribute("href"),
      "https://instagram.com/utyonok.coffee.astana",
    );
    assert.equal(
      await loc("#reviews a").getAttribute("href"),
      "https://2gis.kz/astana/firm/70000001120124235/tab/reviews",
    );
    assert(
      await p.evaluate(() =>
        [...document.querySelectorAll('a[href*="#"]')].every((a) =>
          document.getElementById(a.hash.slice(1)),
        ),
      ),
    );
    await click(".lang a[lang=ru]");
    await click('nav a[href$="#menu"]');
    await p.waitForURL("**/#menu");
    await loc(".menu-detail").focus();
    await key("Enter");
    await wait(".product-dialog[open]");
    await overflow("desktop product");
    await audit("desktop product");
    await key("Escape");
    assert(
      await loc(".menu-detail").evaluate((el) => el === document.activeElement),
    );
    await click(".cart");
    await wait(".empty");
    await key("Escape");
    await p.setViewportSize({ width: 320, height: 740 });
    await p.selectOption(".compact-language", "kk");
    await wait("html[lang=kk]");
    await p.selectOption(".compact-language", "ru");
    await wait("html[lang=ru]");
    await audit("mobile");
    await p.tap(".mobile");
    await wait("nav.open");
    await key("Escape");
    assert(
      await loc(".mobile").evaluate((el) => el === document.activeElement),
    );
    await p.tap(".category-pill:nth-child(4)");
    await wait(".menu-empty");
    await click(".category-pill:nth-child(2)");
    assert.equal(await p.locator(".menu-card").count(), 2);
    await click(".category-pill");
    await p.tap(".menu-detail");
    await wait(".product-dialog[open]");
    await overflow("config");
    await audit("config");
    await p.screenshot({ path: output + "/" + engine + "config.png" });
    await p.locator("[name=size]").last().click();
    await p.screenshot({ path: output + "/" + engine + "config2.png" });
    assert(await p.locator("[name=size]").last().isChecked());
    await p.locator("[name=milk]").last().check();
    await p.locator("[name=syrup]").nth(1).check();
    await click(".option-group .stepper button:last-of-type");
    await click(".quantity button:last-of-type");
    await p.fill(".notes-label textarea", "test note");
    await click(".dialog-add");
    await wait(".floating");
    await p.reload();
    await wait(".floating");
    await click(".floating");
    await wait(".drawer[open]");
    const total = async (value) =>
      assert.equal(
        Number((await loc(".total b").innerText()).replace(/\D/g, "")),
        value,
      );
    await total(4600);
    await overflow("basket");
    await audit("basket");
    await click(".counter button:last-child");
    await total(6900);
    await click(".counter button:first-child");
    await click(".links button");
    assert.equal(await p.inputValue(".notes-label textarea"), "test note");
    await p.fill(".notes-label textarea", "edited");
    await click(".dialog-add");
    await wait(".drawer .notes");
    await click(".checkout .primary");
    await wait(".pick");
    await overflow("pickup");
    await audit("pickup");
    await p.locator(".pick").last().click();
    await wait(".schedule");
    assert(await loc(".checkout .primary").isDisabled());
    await p.locator(".schedule select").last().selectOption({ index: 1 });
    assert(await loc(".checkout .primary").isEnabled());
    await click(".pick");
    await p.fill(".preorder input[autocomplete]", "QA");
    await p.fill(".preorder textarea", "pickup note");
    await click(".checkout .primary");
    await wait(".preorder pre");
    const message = await loc(".preorder pre").innerText();
    for (const term of [
      "edited",
      "400",
      "× 2",
      "Овсяное",
      "Ваниль",
      "QA",
      "pickup note",
    ])
      assert(message.includes(term), message);
    assert.doesNotMatch(message, /₸|KZT|test note/);
    assert.equal(await p.locator('a[href^="https://wa.me"]').count(), 0);
    await overflow("review");
    await audit("review");
    await p.evaluate(() =>
      Object.defineProperty(navigator, "clipboard", { value: undefined }),
    );
    await click(".checkout button.primary");
    assert.equal(await p.inputValue(".preorder textarea[readonly]"), message);
    await key("Escape");
    await click(".cart");
    await click(".clear");
    await click(".confirm .primary");
    await wait(".empty");
    await key("Escape");
    await click(".quick-add");
    await click(".quick-add");
    await click(".cart");
    await total(2400);
    assert.equal(await p.locator(".drawer article").count(), 1);
    await key("Escape");
    await click(".spread button");
    await key("ArrowRight");
    await wait('.viewer img[src="story0.webp"]');
    await loc(".viewer img").evaluate((img) => {
      // Synthetic swipe for the gesture handler, independent of device hardware.
      for (const [type, x] of [
        ["touchstart", 240],
        ["touchend", 48],
      ]) {
        const e = new Event(type, { bubbles: true });
        const touch = { clientX: x, clientY: 150 };
        Object.assign(e, {
          touches: type === "touchstart" ? [touch] : [],
          changedTouches: [touch],
        });
        img.dispatchEvent(e);
      }
    });
    await wait('.viewer img[src="story1.webp"]');
    await audit("viewer");
    await key("Escape");
    assert(
      await loc(".spread button").evaluate(
        (el) => el === document.activeElement,
      ),
    );
    console.log("flow complete", JSON.stringify(errors));
    assert.deepEqual(errors, []);
  } catch (e) {
    console.error(engine, e.message.slice(0, 1200));
    process.exitCode = 1;
  } finally {
    await browser?.close();
  }
}
