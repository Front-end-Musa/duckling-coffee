import { resolve, sep } from "node:path";
const root = resolve("dist/utenok/browser");
export async function shopPage(
  browser,
  width,
  reducedMotion = "reduce",
  device = {},
) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    hasTouch: width <= 768,
    reducedMotion,
    ...device,
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  // Navigation and responsive candidate changes can cancel in-flight downloads.
  page.on("requestfailed", (r) => {
    const reason = r.failure()?.errorText ?? "";
    if (!/ABORTED|cancelled|canceled|interrupted/i.test(reason))
      errors.push([r.url(), reason]);
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.route("**/*", async (route) => {
    const u = new URL(route.request().url());
    const path = resolve(
      root,
      "." +
        u.pathname +
        (u.pathname.endsWith("/")
          ? "index.html"
          : u.pathname.endsWith("/menu")
            ? "/index.html"
            : ""),
    );
    if (u.origin !== "http://localhost" || !path.startsWith(root + sep))
      return route.abort();
    try {
      await route.fulfill({ path });
    } catch {
      errors.push(u.pathname);
      await route.abort();
    }
  });
  await page.goto("http://localhost/");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  return { page, errors };
}
