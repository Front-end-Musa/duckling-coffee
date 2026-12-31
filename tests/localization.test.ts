import "@angular/compiler";
import { demoText } from "../src/app/i18n/demo";
import { DOCUMENT, Injector, runInInjectionContext } from "@angular/core";
import { it } from "node:test";
import assert from "node:assert/strict";
import { Language } from "../src/app/core/shop";
import {
  languages,
  translations,
  type TranslationKey,
} from "../src/app/i18n/translations";
import { formats, pickupLabel } from "../src/app/i18n/formats";
import { preorderMessage } from "../src/app/preorder/message";
import { DEMO_MENU } from "../src/app/menu/demo-menu.data";
import { configureProduct } from "../src/app/core/menu-configuration";

it("all locales match Russian keys and placeholders and contain nonblank text", () => {
  const keys = Object.keys(translations.ru).sort() as TranslationKey[];
  for (const { code } of languages) {
    const table = translations[code];
    assert.deepEqual(Object.keys(table).sort(), keys);
    for (const key of keys) {
      if (!table[key].trim()) throw Error(code + "." + key + " is empty");
      assert.deepEqual(
        table[key].match(/\{\w+\}/g),
        translations.ru[key].match(/\{\w+\}/g),
      );
    }
  }
});
it("defaults to Russian, restores the preference and updates document language", () => {
  let stored = "invalid";
  const doc = {
    documentElement: { lang: "" },
    title: "",
    querySelector: () => null,
    defaultView: {
      localStorage: {
        getItem: () => stored,
        setItem: (_: string, value: string) => (stored = value),
      },
    },
  };
  const injector = Injector.create({
    providers: [{ provide: DOCUMENT, useValue: doc }],
  });
  const create = () => runInInjectionContext(injector, () => new Language());
  const lang = create();
  lang.restore();
  assert.equal(lang.locale(), "ru");
  for (const { code } of languages) {
    lang.select(code);
    const next = create();
    next.restore();
    assert.equal(next.locale(), code);
    assert.equal(doc.documentElement.lang, code);
    assert.equal(doc.title.startsWith("Утенок coffee"), true);
    assert.equal(next.text("basket"), translations[code].basket);
  }
});
it("uses localized KZT grouping and preserves Astana pickup time", () => {
  for (const { code } of languages) {
    assert.equal(
      formats[code].money(1500).replace(/\s/g, " "),
      code === "en" ? "1,500 ₸" : "1 500 ₸",
    );
    assert.equal(pickupLabel("2027-01-02 10:30", code).endsWith("10:30"), true);
  }
});
it("generates an English order with localized choices, size and pickup details", () => {
  const product = DEMO_MENU.products[0];
  const result = configureProduct(product, {
    productId: product.id,
    sizeId: "300",
    quantity: 1,
    milkId: "oat",
    syrupId: "vanilla",
    espressoShots: 1,
    notes: "warm",
  });
  if (!result.valid) throw Error(result.reason);
  const message = preorderMessage(
    [result.item],
    "en",
    "2027-01-02 10:30",
    "Alex",
    "Two cups",
  );
  for (const phrase of [
    "Cappuccino",
    "300 ml",
    "Milk: Oat",
    "Syrup: Vanilla",
    "Extra shots",
    "Request: warm",
    "Pickup time: 02 Jan 2027 · 10:30",
    "Name: Alex",
    "Order notes: Two cups",
    "Thank you!",
  ])
    assert.equal(message.includes(phrase), true);
  assert.equal(/[А-я₸]/.test(message), false);
});

it("includes nonblank demo content in each locale", () => {
  for (const row of Object.values(demoText)) {
    for (const { code } of languages)
      assert.equal(row[code].trim().length > 0, true);
  }
});
