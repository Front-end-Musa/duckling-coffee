import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { configureProduct } from "../src/app/core/menu-configuration";
import { DEMO_MENU } from "../src/app/menu/demo-menu.data";

const cappuccino = DEMO_MENU.products[0];
const americano = DEMO_MENU.products[1];
const config = (
  productId: string,
  patch: Partial<Parameters<typeof configureProduct>[1]> = {},
) => ({
  productId,
  sizeId: "300",
  espressoShots: 0,
  quantity: 1,
  notes: "",
  ...patch,
});

describe("product configuration pricing", () => {
  it("calculates selected size, milk, syrup and extra shots", () => {
    const result = configureProduct(
      cappuccino,
      config(cappuccino.id, {
        sizeId: "400",
        milkId: "oat",
        syrupId: "vanilla",
        espressoShots: 2,
        quantity: 2,
      }),
    );
    assert.equal(result.valid, true);
    if (result.valid)
      assert.equal(
        result.item.unitPriceKzt * result.item.configuration.quantity,
        5200,
      );
  });

  it("accepts products without customisation and prices only their size", () => {
    const result = configureProduct(
      DEMO_MENU.products[3],
      config(DEMO_MENU.products[3].id, { sizeId: "90" }),
    );
    assert.equal(result.valid, true);
    if (result.valid) assert.equal(result.item.unitPriceKzt, 1000);
  });

  it("rejects choices not offered for a product", () => {
    const result = configureProduct(
      americano,
      config(americano.id, { sizeId: "250", milkId: "oat" }),
    );
    assert.deepEqual(result, { valid: false, reason: "milk" });
  });

  it("rejects invalid size, shot count and quantity", () => {
    assert.equal(
      configureProduct(cappuccino, config(cappuccino.id, { sizeId: "huge" }))
        .valid,
      false,
    );
    assert.equal(
      configureProduct(
        americano,
        config(americano.id, { sizeId: "250", espressoShots: 3 }),
      ).valid,
      false,
    );
    assert.equal(
      configureProduct(
        americano,
        config(americano.id, { sizeId: "250", quantity: 0 }),
      ).valid,
      false,
    );
  });

  it("rejects unavailable products", () => {
    assert.equal(
      configureProduct(
        { ...cappuccino, available: false },
        config(cappuccino.id),
      ).valid,
      false,
    );
  });
});
