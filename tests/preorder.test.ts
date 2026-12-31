import { demoSchedule } from "../src/app/menu/menu-config";
import { it } from "node:test";
import assert from "node:assert/strict";
import {
  pickupSlots,

  Schedule,
} from "../src/app/preorder/schedule";
import { preorderMessage, whatsappLink } from "../src/app/preorder/message";
import { DEMO_MENU } from "../src/app/menu/demo-menu.data";
import { configureProduct } from "../src/app/core/menu-configuration";

function slots(iso: string, changes: Partial<Schedule> = {}) {
  return pickupSlots(new Date(iso), { ...demoSchedule, ...changes });
}
it("uses Almaty dates and allows preparation only after opening", () => {
  assert.equal(slots("2026-12-31T20:00:00Z")[0], "2027-01-01 08:30");
});
it("rounds up partial minutes without losing an exact slot", () => {
  assert.equal(slots("2027-01-01T05:10:00Z")[0], "2027-01-01 10:30");
  assert.equal(slots("2027-01-01T05:10:01Z")[0], "2027-01-01 10:45");
});
it("excludes closing time, respects weekly closures and overrides", () => {
  const weekly = demoSchedule.weekly.slice();
  weekly[6] = null;
  const result = slots("2027-01-01T15:40:00Z", {
    weekly,
    exceptions: { "2027-01-03": null, "2027-01-04": ["10:00", "10:45"] },
  });
  assert.deepEqual(result.slice(0, 2), [
    "2027-01-04 10:30",
    "2027-01-05 08:30",
  ]);
});
it("can open on an exceptional date even if normally closed", () => {
  assert.deepEqual(
    slots("2027-01-01T00:00:00Z", {
      weekly: [],
      exceptions: { "2027-01-03": ["11:00", "11:31"] },
    }),
    ["2027-01-03 11:30"],
  );
});
it("handles a closed week and invalid scheduling settings", () => {
  for (const changes of [
    { weekly: [] },
    { intervalMinutes: 0 },
    { preparationMinutes: -1 },
  ])
    assert.deepEqual(slots("2027-01-01T00:00:00Z", changes), []);
});
const slot = "2027-01-02 10:30";
function latte() {
  const product = DEMO_MENU.products[2];
  const result = configureProduct(product, {
    productId: product.id,
    sizeId: "400",
    quantity: 2,
    notes: "",
    espressoShots: 0,
  });
  if (!result.valid) throw Error(result.reason);
  return result.item;
}
it("formats numbered Russian items, date and optional details without prices", () => {
  const item = latte();
  assert.equal(item.unitPriceKzt * item.configuration.quantity, 3000);
  assert.equal(
    preorderMessage([item], "ru", slot, " Муса ", " Без трубочки "),
    "Здравствуйте! Хочу оформить заказ навынос.\n\n1. Айс-латте — 400 мл × 2\n\nВремя самовывоза: 02.01.2027 · 10:30\nИмя: Муса\nК заказу: Без трубочки\n\nСпасибо!",
  );
});
it("localizes items and omits blank fields in Kazakh", () => {
  const text = preorderMessage([latte(), latte()], "kk", slot, "  ", "");
  assert.equal(text.includes("2. Мұзды латте"), true);
  assert.equal(text.includes("Алып кету уақыты"), true);
  assert.equal(/Аты:|тілек:|₸/.test(text), false);
});
it("blocks missing pickup, empty orders and missing recipients", () => {
  assert.equal(preorderMessage([], "ru", slot, "", ""), "");
  assert.equal(preorderMessage([latte()], "ru", "", "", ""), "");
  assert.equal(whatsappLink("", true, false, "message"), null);
});
