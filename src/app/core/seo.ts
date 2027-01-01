import { languages, translations, type Locale } from "../i18n/translations";
import { USE_DEMO_MENU } from "../menu/menu-config";
import type { shop as business } from "./shop";

declare const SITE_ORIGIN: string;
declare const ENABLE_INDEXING: boolean;
const origin = typeof SITE_ORIGIN === "string" ? SITE_ORIGIN : "";
const indexable =
  !!origin &&
  !USE_DEMO_MENU &&
  typeof ENABLE_INDEXING !== "undefined" &&
  ENABLE_INDEXING;
const locales = { ru: "ru_KZ", kk: "kk_KZ", en: "en_KZ" };
export const paths = { ru: "/", kk: "/kk/", en: "/en/" };

export function updateSeo(
  doc: Document,
  locale: Locale,
  shop: typeof business,
  menu = false,
) {
  const copy = translations[locale];
  const suffix = menu ? "menu" : "";
  const title = menu
    ? copy.menu + " — " + shop.name
    : shop.name + " — " + copy.title;
  const url = origin + paths[locale] + suffix;
  doc.documentElement.lang = locale;
  doc.title = title;
  doc
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", copy.description);
  doc
    .querySelector('meta[name="robots"]')
    ?.setAttribute("content", indexable ? "index,follow" : "noindex,nofollow");
  if (!doc.head) return;
  doc.head.querySelectorAll("[data-cafe-seo]").forEach((node) => node.remove());
  const add = (
    tag: "script" | "meta" | "link",
    attributes: Record<string, string>,
  ) => {
    const node = doc.createElement(tag);
    node.setAttribute("data-cafe-seo", "");
    for (const [name, value] of Object.entries(attributes))
      node.setAttribute(name, value);
    doc.head.appendChild(node);
    return node;
  };
  if (locale === "kk") {
    add("link", {
      rel: "preload",
      as: "font",
      type: "font/woff2",
      crossorigin: "",
      href: "/fonts/source-serif-4-cyrillic-ext-wght-normal.woff2",
    });
  }
  add("link", { rel: "canonical", href: url });
  for (const { code } of languages) {
    add("link", {
      rel: "alternate",
      hreflang: code,
      href: origin + paths[code] + suffix,
    });
    if (code !== locale)
      add("meta", { property: "og:locale:alternate", content: locales[code] });
  }
  add("link", {
    rel: "alternate",
    hreflang: "x-default",
    href: origin + "/" + suffix,
  });
  for (const [key, content] of Object.entries({
    title,
    description: copy.description,
    type: "website",
    url,
    site_name: shop.name,
    locale: locales[locale],
    image: origin + "/social.png",
    "image:width": "1200",
    "image:height": "630",
    "image:type": "image/png",
    "image:alt": shop.name + " · " + shop.city[locale],
  }))
    add("meta", { property: "og:" + key, content });
  const schema = {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    ...(origin
      ? {
          "@id": origin + "/#cafe",
          url: origin + "/",
          logo: origin + "/icon-512.png",
        }
      : {}),
    name: shop.name,
    address: {
      "@type": "PostalAddress",
      streetAddress: shop.street[locale],
      addressLocality: shop.city[locale],
      addressCountry: "KZ",
    },
    hasMap: shop.map,
    sameAs: [shop.instagram],
  };
  add("script", { type: "application/ld+json" }).textContent = JSON.stringify(
    schema,
  ).replace(/</g, "\\u003c");
}
