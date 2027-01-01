import { computed, inject, Injectable, signal } from "@angular/core";
import { Subject } from "rxjs";
import { choices, itemText } from "../preorder/message";
import { Language } from "../core/shop";
import type {
  MenuProduct,
  ConfiguredMenuItem,
  ProductConfiguration,
} from "../core/menu.models";
import { configureProduct } from "../core/menu-configuration";
import { MenuRepository } from "../menu/menu.repository";

import { USE_DEMO_MENU } from "../menu/menu-config";
export const basketKey = USE_DEMO_MENU ? "utenok.demo.basket" : "utenok.basket";
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type BasketLine = ConfiguredMenuItem & { key: string };
function identity(c: ProductConfiguration) {
  return JSON.stringify([
    c.productId,
    c.sizeId,
    c.milkId,
    c.syrupId,
    c.espressoShots,
    c.notes,
  ]);
}

@Injectable({ providedIn: "root" })
export class Basket {
  private lang = inject(Language);
  private menu = inject(MenuRepository);
  private state = signal<ReadonlyMap<string, ConfiguredMenuItem>>(new Map());
  private storage?: Store;
  private session?: Store;
  readonly recentAddition = signal<{
    name: MenuProduct["name"];
    quantity: number;
  } | null>(null);
  readonly editRequested = new Subject<BasketLine>();
  readonly notice = signal<"changed" | "storage" | "limit" | null>(null);
  readonly lines = computed(() =>
    Array.from(this.state(), ([key, item]) => ({ ...item, key })),
  );
  readonly count = computed(() =>
    this.lines().reduce((sum, line) => sum + line.configuration.quantity, 0),
  );
  readonly subtotal = computed(() =>
    this.lines().reduce(
      (sum, line) => sum + line.configuration.quantity * line.unitPriceKzt,
      0,
    ),
  );
  readonly total = computed(() => this.subtotal());

  summary(line: ConfiguredMenuItem) {
    const locale = this.lang.locale();
    return [line.size.label[locale], ...choices(line, locale)].join(" · ");
  }
  readonly order = computed(() => itemText(this.lines(), this.lang.locale()));

  validate() {
    const next = new Map<string, ConfiguredMenuItem>();
    let changed = false;
    for (const line of this.lines()) {
      const current = this.resolve(line.configuration);
      if (!current) {
        changed = true;
        continue;
      }
      if (
        current.unitPriceKzt !== line.unitPriceKzt ||
        current.product !== line.product
      )
        changed = true;
      next.set(line.key, current);
    }
    if (changed) {
      this.commit(next);
      this.notice.set("changed");
    }
    return !changed && next.size > 0;
  }

  private resolve(c: ProductConfiguration) {
    if (
      !c ||
      typeof c.notes !== "string" ||
      c.notes.length > 160 ||
      [c.milkId, c.syrupId].some(
        (id) => id !== undefined && (typeof id !== "string" || !id),
      )
    )
      return;
    const product = this.menu.catalog.products.find(
      (p) => p.id === c.productId,
    );
    if (!product) return;
    const result = configureProduct(product, {
      productId: c.productId,
      sizeId: c.sizeId,
      milkId: c.milkId,
      syrupId: c.syrupId,
      espressoShots: c.espressoShots,
      quantity: c.quantity,
      notes: c.notes.trim(),
    });
    if (
      result.valid &&
      Number.isSafeInteger(result.item.unitPriceKzt) &&
      result.item.unitPriceKzt >= 0
    )
      return result.item;
    return;
  }
  private merge(
    next: Map<string, ConfiguredMenuItem>,
    item: ConfiguredMenuItem,
  ) {
    const key = identity(item.configuration);
    const quantity =
      (next.get(key)?.configuration.quantity ?? 0) +
      item.configuration.quantity;
    if (quantity > 99) return false;
    next.set(key, {
      ...item,
      configuration: { ...item.configuration, quantity },
    });
    return true;
  }
  add(item: ConfiguredMenuItem) {
    return this.save(item);
  }
  edit(key: string, item: ConfiguredMenuItem) {
    return this.save(item, key);
  }
  private save(item: ConfiguredMenuItem, key?: string) {
    const next = new Map(this.state());
    if (key !== undefined && !next.delete(key)) return false;
    const resolved = this.resolve(item.configuration);
    if (!resolved) {
      this.notice.set("changed");
      return false;
    }
    if (!this.merge(next, resolved)) {
      this.notice.set("limit");
      return false;
    }
    this.commit(next);
    return true;
  }
  change(key: string, delta: number) {
    const item = this.state().get(key);
    if (!item || !Number.isInteger(delta)) return;
    const quantity = item.configuration.quantity + delta;
    if (quantity <= 0) this.remove(key);
    else
      this.edit(key, {
        ...item,
        configuration: { ...item.configuration, quantity },
      });
  }
  remove(key: string) {
    const next = new Map(this.state());
    if (next.delete(key)) this.commit(next);
  }
  clear() {
    this.notice.set(null);
    this.commit(new Map());
  }

  resume() {
    if (!this.storage || this.notice() === "storage") return;
    const storage = this.storage;
    this.storage = undefined;
    this.state.set(new Map());
    this.restore(storage, this.session);
  }
  restore(storage: Store, session?: Store) {
    if (this.storage) return;
    this.storage = storage;
    this.session = session;
    let raw;
    try {
      raw = storage.getItem(basketKey);
    } catch {
      this.notice.set("storage");
      return;
    }
    if (!raw) {
      if (this.count()) this.commit(new Map(this.state()));
      return;
    }
    const next = new Map<string, ConfiguredMenuItem>();
    try {
      const data = JSON.parse(raw);
      if (data.version !== 1 || !Array.isArray(data.items))
        throw Error("Unsupported basket");
      let notes: string[] = [];
      try {
        const saved = JSON.parse(session?.getItem(basketKey) ?? "null");
        if (saved?.revision === data.revision && Array.isArray(saved?.notes))
          notes = saved.notes;
      } catch {
        this.notice.set("storage");
      }
      for (const [index, row] of data.items.entries()) {
        const item = this.resolve({ ...row, notes: notes[index] ?? "" });
        if (!item || !this.merge(next, item)) this.notice.set("changed");
      }
    } catch {
      this.notice.set("changed");
      next.clear();
    }
    for (const item of this.state().values()) this.merge(next, item);
    this.commit(next);
  }
  private commit(next: Map<string, ConfiguredMenuItem>) {
    this.state.set(next);
    if (this.notice() === "limit") this.notice.set(null);
    if (!this.storage) return;
    try {
      if (!next.size) {
        this.storage.removeItem(basketKey);
        this.session?.removeItem(basketKey);
        return;
      }
      const revision = Array.from(
        crypto.getRandomValues(new Uint32Array(4)),
      ).join("-");
      const items = this.lines().map(
        ({ configuration: { notes, ...fields } }) => fields,
      );
      this.storage.setItem(
        basketKey,
        JSON.stringify({ version: 1, revision, items }),
      );
      const notes = this.lines().map((line) => line.configuration.notes);
      if (notes.some(Boolean))
        this.session?.setItem(basketKey, JSON.stringify({ revision, notes }));
      else this.session?.removeItem(basketKey);
    } catch {
      this.notice.set("storage");
    }
  }
}
