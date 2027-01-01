import { PhotoSet } from "../shared/photo-set";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  afterNextRender,
  inject,
  signal,
  viewChild,
  ElementRef,
  DestroyRef,
} from "@angular/core";

import { Language } from "../core/shop";
import {
  MenuCategoryId,
  MenuProduct,
  ProductConfiguration,
} from "../core/menu.models";
import { Basket } from "../basket/basket";
import { MenuRepository } from "./menu.repository";
import { profile } from "./menu-config";
import { configureProduct } from "../core/menu-configuration";

@Component({
  selector: "shop-menu",
  imports: [PhotoSet],
  styleUrl: "./menu.css",
  host: { "[attr.role]": "featured()? null : 'main'" },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <section
      id="menu"
      class="menu-section wrap"
      aria-labelledby="menu-title"
    >
      <div class="menu-heading">
        <div>
          @if (featured()) {
            <h2 id="menu-title">{{ t("featured") }}</h2>
          } @else {
            <h1 id="menu-title">{{ t("menu") }}</h1>
          }
        </div>
        @if (notices) {
          <p class="demo-note" role="note">
            {{ notices.demoMenu[lang.locale()] }}
          </p>
        }
      </div>
      @if (!featured() && categories().length > 1) {
        <div
          class="category-rail"
          role="group"
          [attr.aria-label]="t('categories')"
        >
          <button
            class="category-pill"
            [class.active]="selectedCategory() === null"
            [attr.aria-pressed]="selectedCategory() === null"
            (click)="filter(null, $event)"
          >
            {{ t("all") }}
          </button>
          @for (category of categories(); track category.id) {
            <button
              class="category-pill"
              [class.active]="selectedCategory() === category.id"
              [attr.aria-pressed]="selectedCategory() === category.id"
              (click)="filter(category.id, $event)"
            >
              {{ category.name[lang.locale()] }}
            </button>
          }
        </div>
      }
      @if (visible().length) {
        <div class="menu-grid">
          @for (product of visible(); track product.id) {
            <article class="menu-card" [class.unavailable]="!product.available">
              <button
                class="menu-detail"
                [disabled]="!product.available"
                (click)="open(product)"
              >
                <span class="menu-image-wrap"
                  ><picture>
                    <source
                      type="image/avif"
                      [attr.srcset]="product.image | photoSet: 'avif'"
                      [attr.sizes]="
                        featured()
                          ? '(max-width:760px) 38vw, (max-width:1422px) 30vw, 410px'
                          : '(max-width:760px) 38vw, (max-width:1100px) 44vw, (max-width:1422px) 21vw, 305px'
                      " />
                    <img
                      [attr.sizes]="
                        featured()
                          ? '(max-width:760px) 38vw, (max-width:1422px) 30vw, 410px'
                          : '(max-width:760px) 38vw, (max-width:1100px) 44vw, (max-width:1422px) 21vw, 305px'
                      "
                      [attr.srcset]="product.image | photoSet: 'webp'"
                      [src]="product.image"
                      alt=""
                      decoding="async"
                      width="640"
                      height="560"
                      [attr.loading]="
                        featured() || $index > 3 ? 'lazy' : 'eager'
                      "
                  /></picture>
                  @if (!product.available) {
                    <span class="availability">{{ t("soldOut") }}</span>
                  }
                  @if (notices) {
                    <span class="image-note">{{
                      notices.illustrations[lang.locale()]
                    }}</span>
                  }
                </span>
                <span class="product-copy"
                  ><strong>{{ product.name[lang.locale()] }}</strong
                  ><span class="product-desc">{{
                    product.description[lang.locale()]
                  }}</span></span
                >
              </button>
              <div class="product-buy">
                @let name = product.name[lang.locale()];
                @let line = simpleLines().get(product.id);
                <div class="price">
                  <strong class="product-price">{{ price(product) }}</strong>
                  <span class="product-size">{{
                    product.sizes[0].label[lang.locale()]
                  }}</span>
                </div>
                @if (configurable(product)) {
                  <button
                    class="quick-add"
                    [disabled]="!product.available"
                    [attr.aria-label]="t('choose') + ' ' + name"
                    (click)="open(product)"
                  >
                    {{ t("choose") }}
                  </button>
                } @else if (line) {
                  <div class="stepper">
                    <button
                      [attr.aria-label]="t('minus') + ' ' + name"
                      (click)="adjust(line.key, -1, $event)"
                    >
                      −
                    </button>
                    <span>{{ line.configuration.quantity }}</span>
                    <button
                      [attr.aria-label]="t('plus') + ' ' + name"
                      [disabled]="line.configuration.quantity >= 99"
                      (click)="adjust(line.key, 1, $event)"
                    >
                      +
                    </button>
                  </div>
                } @else {
                  <button
                    class="quick-add"
                    [disabled]="!product.available"
                    [attr.aria-label]="t('add') + ' ' + name"
                    (click)="quickAdd(product, $event)"
                  >
                    {{ t("add") }}
                  </button>
                }
              </div>
            </article>
          }
        </div>
      } @else {
        <div class="menu-empty">
          <p>
            {{ t("noProducts") }}
          </p>
        </div>
      }
      @if (featured()) {
        <a class="primary more" [href]="lang.path() + 'menu'"
          >{{ t("fullMenu") }} →</a
        >
      }
    </section>
    <div class="visually-hidden" role="status">
      {{ t("basket") }} · {{ basket.count() }} ·
      {{ lang.money(basket.total()) }}
    </div>
    <div role="status" aria-atomic="true" class="add-feedback">
      @if (added(); as item) {
        <span
          >{{ t("added") }} · {{ item.name[lang.locale()] }} ×
          {{ item.quantity }}</span
        >
      }
    </div>
    <dialog
      #productDialog
      class="product-dialog"
      aria-labelledby="product-title"
      (pointerdown)="rememberBackdrop($event)"
      (click)="
        backdrop && $event.target === productDialog
          ? productDialog.close()
          : null
      "
      (close)="closed()"
    >
      <button
        #closeButton
        class="close"
        [attr.aria-label]="t('close')"
        (click)="productDialog.close()"
      >
        ×
      </button>
      @if (selected(); as product) {
        <div class="custom-layout">
          <div class="dialog-photo">
            <img
              class="dialog-image"
              [src]="product.image"
              [alt]="product.name[lang.locale()]"
              width="640"
              height="560"
            />
            @if (notices) {
              <span class="image-note">{{
                notices.illustrations[lang.locale()]
              }}</span>
            }
          </div>
          <div class="custom-content">
            <h2 id="product-title">
              {{ product.name[lang.locale()] }}
            </h2>
            <p>{{ product.description[lang.locale()] }}</p>
            @if (notices) {
              <small class="demo-note">{{
                notices.demoPrices[lang.locale()]
              }}</small>
            }
            @if (product.sizes.length > 1) {
              <fieldset class="option-group">
                <legend>{{ t("size") }}</legend>
                <div class="choice-grid">
                  @for (size of product.sizes; track size.id) {
                    <label class="choice" [class.chosen]="sizeId() === size.id"
                      ><input
                        type="radio"
                        name="size"
                        [value]="size.id"
                        [checked]="sizeId() === size.id"
                        (change)="sizeId.set(size.id)"
                      /><span>{{ size.label[lang.locale()] }}</span
                      ><b>{{ lang.money(size.priceKzt) }}</b></label
                    >
                  }
                </div>
              </fieldset>
            } @else {
              <p>{{ product.sizes[0].label[lang.locale()] }}</p>
            }
            @if (product.customization?.milk; as milk) {
              <fieldset class="option-group">
                <legend>{{ milk.label[lang.locale()] }}</legend>
                <div class="choice-grid">
                  @if (!milk.required) {
                    <label class="choice" [class.chosen]="!milkId()"
                      ><input
                        type="radio"
                        name="milk"
                        [checked]="!milkId()"
                        (change)="milkId.set(undefined)"
                      />{{ t("standard") }}</label
                    >
                  }
                  @for (option of milk.options; track option.id) {
                    <label
                      class="choice"
                      [class.chosen]="milkId() === option.id"
                      ><input
                        type="radio"
                        name="milk"
                        [value]="option.id"
                        [checked]="milkId() === option.id"
                        (change)="milkId.set(option.id)"
                      /><span>{{ option.name[lang.locale()] }}</span>
                      @if (option.priceKzt) {
                        <b>+{{ lang.money(option.priceKzt) }}</b>
                      }
                    </label>
                  }
                </div>
              </fieldset>
            }
            <details class="extra-options">
              <summary>{{ t("moreOptions") }}</summary>
              @if (product.customization?.syrup; as syrup) {
                <fieldset class="option-group">
                  <legend>{{ syrup.label[lang.locale()] }}</legend>
                  <div class="choice-grid">
                    @if (!syrup.required) {
                      <label class="choice" [class.chosen]="!syrupId()">
                        <input
                          type="radio"
                          name="syrup"
                          [checked]="!syrupId()"
                          (change)="syrupId.set(undefined)"
                        />
                        {{ t("noSyrup") }}
                      </label>
                    }
                    @for (option of syrup.options; track option.id) {
                      <label
                        class="choice"
                        [class.chosen]="syrupId() === option.id"
                      >
                        <input
                          type="radio"
                          name="syrup"
                          [value]="option.id"
                          [checked]="syrupId() === option.id"
                          (change)="syrupId.set(option.id)"
                        />
                        <span>{{ option.name[lang.locale()] }}</span>
                        @if (option.priceKzt) {
                          <b>+{{ lang.money(option.priceKzt) }}</b>
                        }
                      </label>
                    }
                  </div>
                </fieldset>
              }
              @if (product.customization?.espressoShots; as shots) {
                <fieldset class="option-group">
                  <legend>{{ shots.label[lang.locale()] }}</legend>
                  <div class="stepper">
                    <button
                      [disabled]="shotCount() === 0"
                      (click)="shotCount.update((n) => n - 1)"
                      [attr.aria-label]="t('lessShot')"
                    >
                      −
                    </button>
                    <span>{{ shotCount() }}</span>
                    <button
                      [disabled]="shotCount() >= shots.max"
                      (click)="shotCount.update((n) => n + 1)"
                      [attr.aria-label]="t('moreShot')"
                    >
                      +
                    </button>
                    <small
                      >+{{ lang.money(shots.priceEachKzt) }} /
                      {{ t("shot") }}</small
                    >
                  </div>
                </fieldset>
              }
              <label class="notes-label"
                >{{ t("itemNotes") }}
                <textarea
                  rows="2"
                  maxlength="160"
                  [value]="notes()"
                  (input)="notes.set($any($event.target).value)"
                  [placeholder]="t('example')"
                ></textarea>
              </label>
            </details>
            @if (saveError()) {
              <p role="alert">
                {{
                  basket.notice() === "limit" ? t("limit") : t("unavailable")
                }}
              </p>
            }
          </div>
        </div>
        <div class="custom-footer">
          <div class="stepper quantity">
            <button
              [disabled]="quantity() <= 1"
              (click)="quantity.update((n) => n - 1)"
              [attr.aria-label]="t('decrease')"
            >
              −</button
            ><span>{{ quantity() }}</span
            ><button
              [disabled]="quantity() >= 99"
              (click)="quantity.update((n) => n + 1)"
              [attr.aria-label]="t('increase')"
            >
              +
            </button>
          </div>
          <button
            class="primary dialog-add"
            [disabled]="!valid()"
            (click)="save(product, productDialog)"
          >
            {{ editingKey() ? t("save") : t("addToBasket") }}
            · {{ lang.money(total()) }}
          </button>
        </div>
      }
    </dialog>`,
})
export class Menu {
  featured = input(false);
  backdrop = false;
  // Returning false from a pointerdown binding cancels native tap activation in WebKit.
  rememberBackdrop(event: PointerEvent): void {
    this.backdrop = event.target === event.currentTarget;
  }
  lang = inject(Language);
  t = this.lang.text;
  basket = inject(Basket);
  private repository = inject(MenuRepository);
  notices = profile.notices;
  selectedCategory = signal<MenuCategoryId | null>(null);
  selected = signal<MenuProduct | null>(null);
  sizeId = signal("");
  milkId = signal<string | undefined>(undefined);
  syrupId = signal<string | undefined>(undefined);
  shotCount = signal(0);
  quantity = signal(1);
  notes = signal("");
  editingKey = signal<string | null>(null);
  private returnFocus = signal<HTMLElement | null>(null);
  private dialog =
    viewChild.required<ElementRef<HTMLDialogElement>>("productDialog");
  private closeButton =
    viewChild.required<ElementRef<HTMLButtonElement>>("closeButton");
  categories = computed(() =>
    this.repository.catalog.categories
      .filter((category) =>
        this.repository.catalog.products.some(
          (p) => p.available && p.categoryId === category.id,
        ),
      )
      .sort((a, b) => a.order - b.order),
  );
  visible = computed(() =>
    this.featured()
      ? this.repository.catalog.products
          .filter((p) => p.available)
          .sort(
            (a, b) =>
              Number(b.featured) - Number(a.featured) || a.order - b.order,
          )
          .slice(0, 3)
      : this.repository.catalog.products
          .filter(
            (p) =>
              this.selectedCategory() === null ||
              p.categoryId === this.selectedCategory(),
          )
          .sort((a, b) => a.order - b.order),
  );
  configuration = computed<ProductConfiguration | null>(() => {
    const p = this.selected();
    return p
      ? {
          productId: p.id,
          sizeId: this.sizeId(),
          milkId: this.milkId(),
          syrupId: this.syrupId(),
          espressoShots: this.shotCount(),
          quantity: this.quantity(),
          notes: this.notes().trim(),
        }
      : null;
  });
  result = computed(() => {
    const p = this.selected(),
      c = this.configuration();
    return p && c ? configureProduct(p, c) : null;
  });
  valid = computed(() => this.result()?.valid === true);
  total = computed(() => {
    const result = this.result();
    return result?.valid ? result.item.unitPriceKzt * this.quantity() : 0;
  });
  readonly added = this.basket.recentAddition;
  private feedbackTimer?: ReturnType<typeof setTimeout>;
  private confirmAdd(product: MenuProduct, quantity: number) {
    clearTimeout(this.feedbackTimer);

    this.added.set({
      name: product.name,
      quantity,
    });
    this.feedbackTimer = setTimeout(() => this.added.set(null), 1800);
  }
  simpleLines = computed(
    () =>
      new Map(
        this.basket
          .lines()
          .filter(
            (line) =>
              !line.configuration.notes && !this.configurable(line.product),
          )
          .map((line) => [line.product.id, line]),
      ),
  );
  configurable(p: MenuProduct) {
    return (
      p.sizes.length > 1 ||
      !!(
        p.customization?.milk ||
        p.customization?.syrup ||
        p.customization?.espressoShots
      )
    );
  }
  price(p: MenuProduct) {
    const base = Math.min(...p.sizes.map((s) => s.priceKzt));
    const options = p.customization;
    const groups = [options?.milk, options?.syrup];
    const minimum =
      base +
      groups.reduce(
        (sum, g) =>
          sum +
          (g?.required ? Math.min(...g.options.map((o) => o.priceKzt)) : 0),
        0,
      );
    const varies =
      p.sizes.some((s) => s.priceKzt !== base) ||
      !!options?.espressoShots?.priceEachKzt ||
      groups.some((g) =>
        g?.options.some(
          (o) => o.priceKzt !== (g.required ? g.options[0].priceKzt : 0),
        ),
      );
    const amount = this.lang.money(minimum);
    if (!varies) return amount;
    return this.lang.locale() === "kk"
      ? amount + " " + this.t("from")
      : this.t("from") + " " + amount;
  }
  filter(id: MenuCategoryId | null, event: Event) {
    this.selectedCategory.set(id);
    const button = event.currentTarget as HTMLElement;
    const rail = button.parentElement!;
    rail.scrollLeft =
      button.offsetLeft - (rail.clientWidth - button.clientWidth) / 2;
    history.replaceState({ ...history.state, category: id }, "");
  }
  adjust(key: string, delta: number, event: Event) {
    this.added.set(null);
    this.basket.change(key, delta);
    this.keepFocus(event);
  }
  private keepFocus(event: Event) {
    const button = event.currentTarget as HTMLElement;
    const parent = button.closest(".product-buy");
    if (button.matches(":focus-visible"))
      requestAnimationFrame(() => {
        if (!button.isConnected)
          parent
            ?.querySelector<HTMLElement>("button:last-child")
            ?.focus({ preventScroll: true });
      });
  }
  constructor() {
    afterNextRender(() => {
      if (!this.featured()) {
        this.selectedCategory.set(
          this.categories().find((c) => c.id === history.state?.category)?.id ??
            null,
        );
        requestAnimationFrame(() => {
          const rail = document.querySelector<HTMLElement>(".category-rail");
          if (rail)
            rail.scrollLeft =
              rail.querySelector<HTMLElement>(".active")?.offsetLeft ?? 0;
        });
      }
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.feedbackTimer));
    this.basket.editRequested
      .pipe(takeUntilDestroyed())
      .subscribe((line) => this.open(line.product, line.key));
  }
  saveError = signal(false);
  quickAdd(product: MenuProduct, event: Event) {
    this.keepFocus(event);
    const result = configureProduct(product, {
      productId: product.id,
      sizeId: product.sizes[0].id,
      espressoShots: 0,
      quantity: 1,
      notes: "",
    });
    if (!result.valid || !this.basket.add(result.item)) this.open(product);
    else this.confirmAdd(product, 1);
  }
  open(product: MenuProduct, key?: string) {
    this.added.set(null);
    this.saveError.set(false);
    this.selected.set(product);
    this.returnFocus.set(document.activeElement as HTMLElement);
    this.editingKey.set(key ?? null);
    const line = key
      ? this.basket.lines().find((item) => item.key === key)
      : undefined;
    const c = line?.configuration;
    this.sizeId.set(c?.sizeId ?? product.sizes[0].id);
    this.milkId.set(c?.milkId);
    this.syrupId.set(c?.syrupId);
    this.shotCount.set(c?.espressoShots ?? 0);
    this.quantity.set(c?.quantity ?? 1);
    this.notes.set(c?.notes ?? "");
    this.dialog().nativeElement.showModal();
    this.dialog()
      .nativeElement.querySelectorAll(".custom-layout,.custom-content")
      .forEach((el) => el.scrollTo(0, 0));
    queueMicrotask(() => this.closeButton().nativeElement.focus());
  }
  save(product: MenuProduct, dialog: HTMLDialogElement) {
    const result = this.result();
    if (!dialog.open || !result?.valid) return;
    const key = this.editingKey();
    if (
      !(key ? this.basket.edit(key, result.item) : this.basket.add(result.item))
    ) {
      this.saveError.set(true);
      return;
    }
    dialog.close();
    if (!key) this.confirmAdd(product, this.quantity());
  }
  closed() {
    if (this.dialog().nativeElement.open) return;
    this.editingKey.set(null);
    const trigger = this.returnFocus();
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    else document.querySelector<HTMLElement>(".drawer[open] .dismiss")?.focus();
    this.returnFocus.set(null);
  }
}
