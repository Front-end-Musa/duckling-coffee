import { pickupLabel } from "../i18n/formats";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from "@angular/core";
import { Basket } from "./basket";
import { pickupSlots } from "../preorder/schedule";
import { preorderMessage, whatsappLink } from "../preorder/message";
import { Language, shop } from "../core/shop";
import { Icon } from "../shared/icon";
import { USE_DEMO_MENU } from "../menu/menu-config";

@Component({
  selector: "basket-panel",
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: "./panel.css",
  templateUrl: "./panel.html",
})
export class BasketPanel {
  dialog = viewChild.required<ElementRef<HTMLDialogElement>>("dialog");
  basket = inject(Basket);
  lang = inject(Language);
  t = this.lang.text;
  money = this.lang.money;
  notices = shop.notices;
  step = signal<"basket" | "pickup" | "review">("basket");
  schedule = shop.pickupSchedule ?? {
    weekly: [],
    exceptions: {},
    preparationMinutes: 0,
    intervalMinutes: 1,
  };
  previewOnly =
    USE_DEMO_MENU ||
    !shop.pickupSchedule ||
    !shop.whatsappConfirmed ||
    !/^[1-9]\d{7,14}$/.test(shop.whatsapp);
  slots = signal<string[]>([]);
  days = computed(() =>
    Array.from(new Set(this.slots().map((slot) => slot.slice(0, 10)))),
  );
  date = signal("");
  times = computed(() =>
    this.slots().filter((slot) => slot.startsWith(this.date() + " ")),
  );
  selected = signal("");
  earliest = signal(true);
  pickup = computed(() =>
    this.earliest() ? this.slots()[0] : this.selected(),
  );
  valid = computed(() => this.slots().includes(this.pickup()));
  name = signal("");
  notes = signal("");
  label = (slot: string) => pickupLabel(slot, this.lang.locale());
  message = signal("");
  private reviewedLines?: ReturnType<Basket["lines"]>;
  reviewedSlot = "";
  copied = signal("");
  manual = signal(false);
  link = computed(() =>
    whatsappLink(
      shop.whatsapp,
      shop.whatsappConfirmed,
      this.previewOnly,
      this.message(),
    ),
  );
  expired = signal(false);
  private timer?: ReturnType<typeof setInterval>;
  private heading = viewChild.required<ElementRef<HTMLElement>>("heading");
  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }
  stop() {
    clearInterval(this.timer);
  }
  browse() {
    if (!this.lang.onMenu) window.location.assign(this.lang.path() + "menu");
  }
  show() {
    this.basket.recentAddition.set(null);
    this.step.set("basket");
    this.dialog().nativeElement.showModal();
  }
  go(step: "basket" | "pickup" | "review") {
    this.stop();
    this.dialog().nativeElement.querySelector(".contents")?.scrollTo(0, 0);
    this.step.set(step);
    this.heading().nativeElement.focus();
    if (step === "basket") return;
    this.refresh();
    this.timer = setInterval(() => this.refresh(), 15000);
  }
  refresh() {
    this.slots.set(pickupSlots(new Date(), this.schedule));
    if (!this.days().includes(this.date())) this.date.set(this.days()[0] ?? "");
    if (this.step() === "review" && !this.slots().includes(this.reviewedSlot)) {
      this.expired.set(true);
      this.step.set("pickup");
      this.heading().nativeElement.focus();
    }
  }
  begin() {
    if (!this.basket.validate()) return;
    this.expired.set(false);
    this.go("pickup");
    if (!this.days().includes(this.date())) this.date.set(this.days()[0] ?? "");
  }
  review() {
    this.refresh();
    if (!this.valid()) return;
    if (!this.basket.validate()) {
      this.go("basket");
      return;
    }
    this.reviewedSlot = this.pickup();
    this.reviewedLines = this.basket.lines();
    this.message.set(
      preorderMessage(
        this.basket.lines(),
        this.lang.locale(),
        this.reviewedSlot,
        this.name(),
        this.notes(),
      ),
    );
    this.copied.set("");
    this.manual.set(false);
    this.go("review");
  }
  ready() {
    this.refresh();
    if (this.step() !== "review") return false;
    if (!this.basket.validate() || this.reviewedLines !== this.basket.lines()) {
      this.go("basket");
      return false;
    }
    return true;
  }
  copying = signal(false);
  async copy() {
    if (this.copying() || !this.ready()) return;
    this.copying.set(true);
    const order = this.message();
    try {
      await navigator.clipboard.writeText(order);
      this.copied.set(order);
    } catch {
      this.manual.set(true);
    } finally {
      this.copying.set(false);
    }
  }
}
