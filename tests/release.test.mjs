import { test } from "node:test";
import assert from "node:assert/strict";
import {
  approvedImages,
  productionIssues,
  validSchedule,
} from "../scripts/release.mjs";
import { business } from "../src/app/core/business.ts";
import * as source from "../src/app/menu/menu-config.production.ts";

const hours = {
  weekly: Array(7).fill(["09:00", "16:00"]),
  exceptions: {},
  preparationMinutes: 15,
  intervalMinutes: 10,
};
test("validates weekly openings and exceptional dates", () => {
  assert(validSchedule({ ...hours, exceptions: { "2028-02-29": null } }));
  for (const patch of [
    { exceptions: { "2027-02-29": null } },
    { intervalMinutes: 0 },
    { weekly: Array(7).fill(null) },
    { weekly: Array(7).fill(["19:00", "09:00"]) },
    { weekly: Array(6).fill(null) },
  ])
    assert(!validSchedule({ ...hours, ...patch }));
});
test("fails closed on unapproved settings even with a domain", () => {
  const invalid = {
    ...source,
    approvals: {},
    USE_DEMO_MENU: true,
    profile: {
      ...source.profile,
      whatsapp: "",
      pickupSchedule: null,
      gallery: [],
    },
    catalog: { categories: [], products: [] },
  };
  const issues = productionIssues(invalid, business, "https://example.org");
  for (const term of [
    "domain",
    "approval",
    "WhatsApp",
    "hours",
    "gallery",
    "products",
    "demo settings",
  ])
    assert(
      issues.some((issue) => issue.includes(term)),
      term,
    );
});
test("blocks demo products and fractional prices", () => {
  const invalid = {
    ...source,
    catalog: {
      categories: [],
      products: [
        {
          demo: true,
          id: "demo-item",
          slug: "sample",
          ingredients: [],
          allergens: [],
          sizes: [{ id: "x", priceKzt: 10.5 }],
        },
      ],
    },
  };
  const issues = productionIssues(invalid, business, "");
  assert(issues.some((issue) => issue.includes("Demo product")));
  assert(issues.some((issue) => issue.includes("sizes and prices")));
});
test("rejects unlisted, missing and unsafe images", () => {
  for (const src of [
    "cafe-interior.webp",
    "../public/cafe-interior.webp",
    "photos/../cafe-interior.webp",
    "photos/missing-image.webp",
  ]) {
    assert.throws(() =>
      approvedImages({
        profile: { gallery: [{ src }] },
        catalog: { products: [] },
      }),
    );
  }
});
