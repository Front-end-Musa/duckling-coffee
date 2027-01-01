import "@angular/compiler";
import { Injector, runInInjectionContext } from "@angular/core";
import { it } from "node:test";
import assert from "node:assert/strict";
import { Basket, basketKey } from "../src/app/basket/basket";
import { preorderMessage, whatsappLink } from "../src/app/preorder/message";
import { Language } from "../src/app/core/shop";
import { MenuRepository } from "../src/app/menu/menu.repository";
import { DEMO_MENU } from "../src/app/menu/demo-menu.data";
import { configureProduct } from "../src/app/core/menu-configuration";
import type { ProductConfiguration } from "../src/app/core/menu.models";

const cap = DEMO_MENU.products[0];
function create(products = DEMO_MENU.products) {
  const injector = Injector.create({
    providers: [
      {
        provide: Language,
        useValue: { locale: () => "ru" },
      },
      { provide: MenuRepository, useValue: { catalog: { products } } },
    ],
  });
  return runInInjectionContext(injector, () => new Basket());
}
function drink(patch: Partial<ProductConfiguration> = {}) {
  const result = configureProduct(cap, {
    productId: cap.id,
    sizeId: "300",
    quantity: 1,
    notes: "",
    espressoShots: 0,
    ...patch,
  });
  if (!result.valid) throw Error(result.reason);
  return result.item;
}
class Memory {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}
it("starts empty, merges equal orders and calculates current prices", () => {
  const b = create();
  assert.equal(b.count(), 0);
  b.add({ ...drink(), unitPriceKzt: 1 });
  b.add(drink({ quantity: 2 }));
  assert.equal(b.lines().length, 1);
  assert.equal(b.count(), 3);
  assert.equal(b.subtotal(), 3600);
  assert.equal(b.total(), 3600);
});
it("separates different sizes, milk, syrup, espresso and notes", () => {
  const b = create();
  for (const patch of [
    {},
    { sizeId: "400" },
    { milkId: "oat" },
    { syrupId: "vanilla" },
    { espressoShots: 1 },
    { notes: "warm" },
  ])
    b.add(drink(patch));
  assert.equal(b.lines().length, 6);
});
it("increases, decreases, removes at zero and supports explicit removal", () => {
  const b = create();
  b.add(drink());
  const key = b.lines()[0].key;
  b.change(key, 1);
  assert.equal(b.total(), 2400);
  b.change(key, -1);
  assert.equal(b.count(), 1);
  b.change(key, -1);
  assert.equal(b.count(), 0);
  b.add(drink());
  b.remove(key);
  assert.equal(b.total(), 0);
  assert.equal(b.edit(key, drink()), false);
});
it("edits quantity in place, then merges into matching configuration", () => {
  const b = create();
  b.add(drink({ quantity: 3 }));
  b.add(drink({ milkId: "oat" }));
  const key = b.lines()[0].key;
  b.edit(key, drink({ quantity: 2 }));
  assert.equal(b.count(), 3);
  b.edit(key, drink({ milkId: "oat", quantity: 2 }));
  assert.equal(b.lines().length, 1);
  assert.equal(b.total(), 4500);
});
it("rejects invalid changes and overflowing merges atomically", () => {
  const b = create();
  b.add(drink({ quantity: 99 }));
  b.add(drink({ notes: "second" }));
  const key = b.lines()[1].key;
  assert.equal(b.edit(key, drink()), false);
  assert.equal(b.count(), 100);
  assert.equal(b.lines().length, 2);
  b.change(key, 0.1);
  assert.equal(b.count(), 100);
});
it("restores selections and session notes, excludes private text and prices from local storage", () => {
  const local = new Memory(),
    session = new Memory(),
    b = create();
  b.restore(local, session);
  b.add(drink({ milkId: "oat", notes: "customer@example.com", quantity: 2 }));
  const raw = local.getItem(basketKey)!;
  assert.equal(raw.includes("customer"), false);
  assert.equal(raw.includes("price"), false);
  const refreshed = create();
  refreshed.restore(local, session);
  assert.equal(refreshed.order(), b.order());
  assert.equal(refreshed.total(), 3000);
  const reopened = create();
  reopened.restore(local, new Memory());
  assert.equal(reopened.lines()[0].configuration.notes, "");
  reopened.clear();
  assert.equal(local.getItem(basketKey), null);
  assert.equal(reopened.count(), 0);
});
it("reprices restored lines and drops unavailable products", () => {
  const storage = new Memory();
  const b = create();
  b.restore(storage);
  b.add(drink());
  const revised = create([
    { ...cap, sizes: [{ ...cap.sizes[0], priceKzt: 1780 }] },
  ]);
  revised.restore(storage);
  assert.equal(revised.total(), 1780);
  const closed = create([{ ...cap, available: false }]);
  closed.restore(storage);
  assert.equal(closed.count(), 0);
  assert.equal(closed.notice(), "changed");
  assert.equal(closed.add(drink()), false);
});
it("recovers from invalid JSON, unsupported versions and malformed rows", () => {
  for (const raw of [
    "{",
    "null",
    '{"version":2,"items":[]}',
    '{"version":1,"items":[null,{}]}',
  ]) {
    const storage = new Memory();
    storage.setItem(basketKey, raw);
    const b = create();
    b.restore(storage);
    assert.equal(b.count(), 0);
    assert.equal(b.notice(), "changed");
    b.add(drink());
    assert.equal(b.count(), 1);
  }
});
it("keeps valid rows when options or sizes disappear", () => {
  const local = new Memory();
  const b = create();
  b.restore(local);
  b.add(drink());
  b.add(drink({ sizeId: "400" }));
  b.add(drink({ milkId: "oat" }));
  const revised = create([
    { ...cap, sizes: [cap.sizes[0]], customization: undefined },
  ]);
  revised.restore(local);
  assert.equal(revised.count(), 1);
  assert.equal(revised.notice(), "changed");
});
it("continues in memory when storage is blocked", () => {
  const b = create();
  const storage = new Memory();
  storage.getItem = () => {
    throw Error();
  };
  storage.setItem = () => {
    throw Error();
  };
  b.restore(storage);
  b.add(drink());
  assert.equal(b.count(), 1);
  assert.equal(b.notice(), "storage");
});
it("shares the complete price-free edited order with WhatsApp", () => {
  const fixture = "77000000000";
  const b = create();
  b.add(drink());
  b.edit(
    b.lines()[0].key,
    drink({
      sizeId: "400",
      milkId: "oat",
      syrupId: "vanilla",
      espressoShots: 2,
      quantity: 2,
      notes: "без сахара & лёд",
    }),
  );
  const text = preorderMessage(b.lines(), "ru", "2027-01-01 10:30", "Муса", "");
  for (const part of ["400 мл", "Овсяное", "Ваниль", "× 2", "без сахара & лёд"])
    assert.equal(text.includes(part), true);
  assert.equal(/₸|5200|2600/.test(text), false);
  const destination = whatsappLink(fixture, true, false, text);
  assert.equal(new URL(destination!.url).searchParams.get("text"), text);
  assert.equal(b.count(), 2);
  assert.equal(whatsappLink(fixture, false, false, text), null);
  assert.equal(whatsappLink(fixture, true, true, text), null);
  const long = whatsappLink(fixture, true, false, text.repeat(30));
  assert.equal(long?.manual, true);
  assert.equal(long?.url.includes("?"), false);
  b.clear();
  assert.equal(b.validate(), false);
});
it("rejects fractional catalogue prices", () => {
  const basket = create([
    { ...cap, sizes: [{ ...cap.sizes[0], priceKzt: 1.5 }] },
  ]);
  assert.equal(basket.add(drink()), false);
  assert.equal(basket.total(), 0);
});
it("persists edits, decrements and removals without duplicating a restored basket", () => {
  const local = new Memory(),
    session = new Memory();
  const first = create();
  first.restore(local, session);
  first.add(drink());
  first.add(drink({ milkId: "oat" }));
  first.edit(
    first.lines()[0].key,
    drink({ quantity: 4, syrupId: "vanilla", notes: "test" }),
  );
  first.remove(first.lines().find((line) => line.configuration.milkId)!.key);
  first.change(first.lines()[0].key, -1);
  const next = create();
  next.restore(local, session);
  next.restore(local, session);
  assert.equal(next.count(), 3);
  assert.equal(next.total(), 4200);
  assert.equal(next.order(), first.order());
  next.clear();
  assert.equal(session.getItem(basketKey), null);
});

it("replaces a cached page's basket on return, including a cleared basket", () => {
  const storage = new Memory(),
    session = new Memory();
  const home = create(),
    menu = create();
  home.restore(storage, session);
  home.add(drink());
  menu.restore(storage, session);
  menu.add(drink({ notes: "warm" }));
  home.resume();
  assert.equal(home.count(), 2);
  assert.equal(home.lines()[1].configuration.notes, "warm");
  menu.clear();
  home.resume();
  assert.equal(home.count(), 0);
});
