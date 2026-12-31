import { existsSync, lstatSync, readFileSync, readdirSync } from "node:fs";

const text = (value) => typeof value === "string" && value.trim().length > 0;
const translated = (value) =>
  ["ru", "kk", "en"].every((lang) => text(value?.[lang]));
const validNumber = (value) =>
  /^[1-9]\d{7,14}$/.test(value) && !/^(\d)\1+$/.test(value);
const price = (value) => Number.isSafeInteger(value) && value >= 0;
const unique = (list, key = "id") =>
  list.length > 0 &&
  list.every((x) => text(x[key])) &&
  new Set(list.map((x) => x[key])).size === list.length;
function hours(pair) {
  if (pair === null) return true;
  const time = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  return (
    Array.isArray(pair) &&
    pair.length === 2 &&
    time.test(pair[0]) &&
    (time.test(pair[1]) || pair[1] === "24:00") &&
    pair[0] < pair[1]
  );
}
export function validSchedule(s) {
  return (
    !!s &&
    s.weekly?.length === 7 &&
    s.weekly.some(Boolean) &&
    s.weekly.every(hours) &&
    !!s.exceptions &&
    Object.entries(s.exceptions).every(
      ([day, h]) =>
        /^\d{4}-\d\d-\d\d$/.test(day) &&
        Number.isFinite(Date.parse(day)) &&
        new Date(day).toISOString().startsWith(day) &&
        hours(h),
    ) &&
    Number.isInteger(s.preparationMinutes) &&
    s.preparationMinutes >= 0 &&
    Number.isInteger(s.intervalMinutes) &&
    s.intervalMinutes > 0
  );
}

export function productionIssues(
  { approvals, profile: p, catalog: c, USE_DEMO_MENU, widths },
  business,
  origin,
) {
  const issues = [];
  const check = (ok, reason) => {
    if (!ok) issues.push(reason);
  };
  check(
    !USE_DEMO_MENU && p.notices === null && !widths.size,
    "Remove demo settings",
  );
  check(
    origin &&
      !/(^|\.)(?:example\.(?:com|net|org)|invalid|test|localhost|example|pages\.dev)$/.test(
        new URL(origin).hostname,
      ) &&
      /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/.test(origin),
    "Set SITE_ORIGIN to the approved HTTPS domain",
  );
  for (const key of ["business", "branding", "menu", "hours", "photos"])
    check(approvals[key] === true, "Owner approval missing for " + key);
  check(
    [business.city, business.street, business.complex].every(translated) &&
      business.seats > 0,
    "Check multilingual address and seating",
  );
  check(
    business.map === "https://2gis.kz/astana/geo/70000001120124235" &&
      business.reviews ===
        "https://2gis.kz/astana/firm/70000001120124235/tab/reviews" &&
      business.instagram === "https://instagram.com/utyonok.coffee.astana",
    "Verify business destinations",
  );
  check(
    p.whatsappConfirmed && validNumber(p.whatsapp),
    "Supply verified WhatsApp digits",
  );
  check(
    (!p.phone && !p.phoneConfirmed) ||
      (p.phoneConfirmed && validNumber(p.phone.replace(/^\+/, ""))),
    "Remove or confirm the optional phone",
  );
  check(
    translated(p.openingHours) && validSchedule(p.pickupSchedule),
    "Supply confirmed public hours and pickup schedule",
  );
  check(
    p.testimonials.every((r) => r.approved && text(r.author) && text(r.text)) &&
      (!p.rating ||
        (p.rating.approved &&
          Date.parse(p.rating.validUntil) > Date.now() &&
          p.rating.value >= 1 &&
          p.rating.value <= 5)),
    "Remove unapproved reviews or expired ratings",
  );
  check(
    unique(p.gallery, "src") &&
      p.gallery.every((g) => g.approved && translated(g.alt)),
    "Provide approved gallery photos and translated alt text",
  );
  check(
    unique(c.categories) && c.categories.every((x) => translated(x.name)),
    "Define unique translated categories",
  );
  check(
    unique(c.products) &&
      unique(c.products, "slug") &&
      c.products.some((x) => x.available),
    "Provide unique products and at least one available item",
  );
  for (const product of c.products) {
    const id = product.id;
    check(
      product.demo === false &&
        !/^demo-/i.test(id) &&
        !/^demo-/i.test(product.slug),
      "Demo product " + id,
    );
    check(
      c.categories.some((x) => x.id === product.categoryId) &&
        translated(product.name) &&
        translated(product.description) &&
        product.ingredients.every(translated) &&
        product.allergens.every(translated),
      "Check category and translations for " + id,
    );
    check(
      unique(product.sizes) &&
        product.sizes.every(
          (x) => translated(x.label) && price(x.priceKzt) && x.priceKzt > 0,
        ),
      "Check sizes and prices for " + id,
    );
    for (const group of [
      product.customization?.milk,
      product.customization?.syrup,
    ]) {
      if (group)
        check(
          translated(group.label) &&
            unique(group.options) &&
            group.options.every((x) => translated(x.name) && price(x.priceKzt)),
          "Check options for " + id,
        );
    }
    const shots = product.customization?.espressoShots;
    if (shots)
      check(
        translated(shots.label) &&
          price(shots.priceEachKzt) &&
          price(shots.max),
        "Check shots for " + id,
      );
    if (product.extras?.length)
      check(
        product.extras.every((x) => price(x.priceKzt) && translated(x.name)),
        "Check extras for " + id,
      );
  }
  return issues;
}

export function approvedImages({ profile, catalog }) {
  const files = new Set([
    ...profile.gallery.map((x) => x.src),
    ...catalog.products.map((x) => x.image),
  ]);
  for (const path of files) {
    if (
      !/^photos\/[a-zA-Z0-9_-]+\.(webp|avif)$/.test(path) ||
      !existsSync(path) ||
      !lstatSync(path).isFile()
    )
      throw Error("Missing or invalid approved image: " + path);
    const bytes = readFileSync(path);
    for (const demo of readdirSync("public", { recursive: true }).filter(
      (name) => /\.(webp|avif)$/.test(name),
    )) {
      if (bytes.equals(readFileSync("public/" + demo)))
        throw Error("Sample photo reused as " + path);
    }
    if (
      path.endsWith(".webp")
        ? bytes.toString("ascii", 8, 12) !== "WEBP"
        : bytes.toString("ascii", 4, 12) !== "ftypavif"
    )
      throw Error("Incorrect image format: " + path);
  }
  return files;
}
