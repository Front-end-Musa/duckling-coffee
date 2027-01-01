import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { productionIssues, approvedImages } from "./release.mjs";

const mode = process.argv[2] ?? "demo";
assert(
  ["demo", "production", "check"].includes(mode) && process.argv.length <= 3,
  "Choose build:demo, check:production or build:production",
);
const production = mode !== "demo";
const release = mode === "production";
const output = production ? "dist/production" : "dist/utenok";
if (mode !== "check") rmSync(output, { recursive: true, force: true });
const configured = process.env.SITE_ORIGIN?.trim();
const site = configured ? new URL(configured) : null;
if (
  site &&
  (site.protocol !== "https:" ||
    site.username ||
    site.password ||
    site.href !== site.origin + "/")
)
  throw Error(
    "SITE_ORIGIN must be an HTTPS origin without credentials, path, query or fragment",
  );
const origin = site?.origin ?? "";
for (const file of readdirSync("src", { recursive: true }).filter((name) =>
  /\.(ts|html)$/.test(name),
)) {
  const source = readFileSync(join("src", file), "utf8");
  assert(
    !/console\.(log|debug|trace)\s*\(|\bdebugger\s*;|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:apiKey|password|accessToken|secret)\s*[:=]\s*["'][^"']+["']/i.test(
      source,
    ),
    "Review debug output or credential in " + file,
  );
}
const index = release && process.env.ENABLE_INDEXING === "true";
let images = [];
let owner;
if (production) {
  owner = await import("../src/app/menu/menu-config.production.ts");
  const { business } = await import("../src/app/core/business.ts");
  const issues = productionIssues(owner, business, origin);
  if (process.env.ENABLE_INDEXING !== "true")
    issues.push("Set ENABLE_INDEXING=true only for the approved launch");
  try {
    images = approvedImages(owner);
  } catch (error) {
    issues.push(error.message);
  }
  if (issues.length) {
    console.error("Production release blocked\n- " + issues.join("\n- "));
    if (release) process.exit(1);
  }
}
mkdirSync("dist", { recursive: true });
const stage = mkdtempSync("dist/.build-");
const root = join(stage, "browser");
const read = (path) => readFileSync(join(root, path), "utf8");
const write = (path, data) => writeFileSync(join(root, path), data);
const routes = ["/", "/kk/", "/en/"].flatMap((home) => [home, home + "menu"]);
try {
  execFileSync(
    process.execPath,
    [
      "node_modules/@angular/cli/bin/ng.js",
      "build",
      "--configuration",
      production ? "production" : "demo",
      "--output-path",
      stage,
      "--define",
      "SITE_ORIGIN=" + JSON.stringify(origin),
      "--define",
      "ENABLE_INDEXING=" + index,
    ],
    { stdio: "inherit" },
  );
  rmSync(join(root, "index.csr.html"), { force: true });
  if (images.size) {
    mkdirSync(join(root, "photos"));
    for (const file of images) copyFileSync(file, join(root, file));
  }
  const urls = index
    ? routes.map((path) => "  <url><loc>" + origin + path + "</loc></url>")
    : [];
  write(
    "sitemap.xml",
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls,
      "</urlset>",
      "",
    ].join("\n"),
  );
  write(
    "robots.txt",
    "User-agent: *\nAllow: /\n" +
      (index ? "Sitemap: " + origin + "/sitemap.xml\n" : ""),
  );
  write(
    "_headers",
    [
      "/*",
      "  X-Content-Type-Options: nosniff",
      "  Referrer-Policy: strict-origin-when-cross-origin",
      "  Permissions-Policy: camera=(), microphone=(), geolocation=()",
      "  X-Frame-Options: DENY",
      ...(index
        ? [
            "https://:project.pages.dev/*",
            "  X-Robots-Tag: noindex",
            "https://:version.:project.pages.dev/*",
            "  X-Robots-Tag: noindex",
          ]
        : ["  X-Robots-Tag: noindex, nofollow"]),
      "/fonts/*",
      "  Cache-Control: public, max-age=604800",
      "",
    ].join("\n"),
  );
  for (const path of routes) {
    const menu = path.endsWith("/menu");
    const html = read(path.slice(1) + (menu ? "/index.html" : "index.html"));
    const lang = path.replace(/menu$/, "").split("/")[1] || "ru";
    assert(
      html.includes('lang="' + lang + '"') &&
        html.includes('rel="canonical" href="' + origin + path + '"') &&
        html.includes("CafeOrCoffeeShop"),
      "SEO missing on " + path,
    );
    assert(
      html.includes(
        'name="robots" content="' +
          (index ? "index,follow" : "noindex,nofollow") +
          '"',
      ),
      "Wrong indexing mode",
    );

    assert.equal(
      html.includes('class="demo-note"'),
      !production,
      "Wrong catalogue mode",
    );
    if (!production)
      assert(!html.includes('href="https://wa.me/'), "WhatsApp in demo");
    if (release) {
      assert(
        html.includes('href="https://wa.me/' + owner.profile.whatsapp + '"'),
        "WhatsApp missing",
      );
      assert(
        html.includes('class="menu-card') &&
          (menu || html.includes('class="photo"')),
        "Missing products or hero",
      );
    }
    for (const [, value] of html.matchAll(/\s(?:src|href)="([^"]+)"/g)) {
      if (value.startsWith("https://") || value.startsWith("tel:")) continue;
      const [file, id] = value.split("#");
      if (id)
        assert(
          (file ? read(file.slice(1) + "index.html") : html).includes(
            'id="' + id + '"',
          ),
          "Missing fragment " + id,
        );
      assert(
        existsSync(join(root, file, file.endsWith("/") ? "index.html" : "")),
        "Missing file " + file,
      );
    }
    for (const [, value] of html.matchAll(/\ssrcset="([^"]+)"/g)) {
      for (const item of value.split(","))
        assert(
          existsSync(join(root, item.trim().split(" ")[0])),
          "Missing responsive photo " + item,
        );
    }
  }
  for (const file of [
    "404.html",
    "logo.svg",
    "logo-light.svg",
    "logo-mark.svg",
    "cafe-interior.webp",
    "cafe-wall.webp",
    "apple-touch-icon.png",
    "icon-192.png",
    "icon-512.png",
    "social.png",
    "manifest.webmanifest",
  ])
    assert(existsSync(join(root, file)), file);
  for (const icon of JSON.parse(read("manifest.webmanifest")).icons)
    assert(existsSync(join(root, icon.src)), icon.src);
  for (const file of readdirSync(root).filter((name) =>
    name.endsWith(".css"),
  )) {
    for (const [, url] of read(file).matchAll(/url\(["']?(\/fonts\/[^"')]+)/g))
      assert(existsSync(join(root, url)), url);
  }
  if (production) {
    for (const file of readdirSync(root, { recursive: true })) {
      assert(
        !/^(responsive|hero\.webp|story\d|item\d)/.test(file),
        "Sample asset " + file,
      );
      if (/\.(js|html)$/.test(file))
        assert(
          !/demo-(cappuccino|americano|iced-latte|croissant)|Sample menu ·|Illustrative images for the demo|hero\.webp|story[01]\.webp|item[0-3]\.webp/.test(
            read(file),
          ),
          "Sample data in " + file,
        );
    }
  }
  if (mode === "check")
    console.log(
      "Production compilation and isolation checks passed. Temporary noindex build discarded. This is not launch approval.",
    );
  else {
    renameSync(stage, output);
    console.log("Verified " + mode + " output in " + output + "/browser");
  }
} finally {
  rmSync(stage, { recursive: true, force: true });
}
