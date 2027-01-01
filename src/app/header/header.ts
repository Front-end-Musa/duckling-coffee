import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  output,
  afterNextRender,
  signal,
  viewChild,
} from "@angular/core";
import { Language, shop } from "../core/shop";
import { Basket } from "../basket/basket";
import { Icon } from "../shared/icon";

@Component({
  selector: "shop-header",
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: "./header.css",
  host: {
    "[class.over-hero]": "!language.onMenu",
    "(window:hashchange)": "updateFragment()",
    "(keydown.escape)": "dismiss()",
    "(focusout)": "handleFocus($event)",
    "(document:click)": "handleOutside($event)",
  },
  template: ` <header class="wrap">
    <a
      class="brand"
      [href]="language.paths[language.locale()] + '#top'"
      (click)="open.set(false)"
    >
      <img
        class="brand-image"
        [src]="language.onMenu ? 'logo.svg' : 'logo-light.svg'"
        width="760"
        height="220"
        [alt]="shop.name"
      />
    </a>
    <button
      #trigger
      class="mobile"
      aria-controls="main-nav"
      [attr.aria-expanded]="open()"
      [attr.aria-label]="t('navigation')"
      (click)="open.set(!open())"
    >
      @if (open()) {
        ×
      } @else {
        <ui-icon name="menu" />
      }
    </button>
    <nav
      id="main-nav"
      [class.open]="open()"
      [attr.aria-label]="t('mainNav')"
      (click)="open.set(false)"
    >
      <a
        [href]="language.path() + 'menu'"
        [attr.aria-current]="language.onMenu ? 'page' : null"
        >{{ t("menu") }}</a
      >
      <a
        [href]="language.path() + '#about'"
        [attr.aria-current]="fragment() === '#about' ? 'location' : null"
        >{{ t("about") }}</a
      >
      <a
        [href]="language.path() + '#location'"
        [attr.aria-current]="fragment() === '#location' ? 'location' : null"
        >{{ t("contact") }}</a
      >
    </nav>
    <div class="lang" role="group" [attr.aria-label]="t('language')">
      @for (option of language.options; track option.code) {
        <a
          [href]="language.url(option.code)"
          [attr.hreflang]="option.code"
          [attr.lang]="option.code"
          [attr.aria-label]="option.label + ' · ' + option.name"
          [attr.aria-current]="
            language.locale() === option.code ? 'page' : null
          "
          (click)="switchLanguage($event, option.code)"
        >
          {{ option.label }}
        </a>
      }
    </div>
    <select
      class="compact-language"
      #languagePicker
      [attr.aria-label]="t('language')"
      (change)="
        language.select(language.options[languagePicker.selectedIndex].code)
      "
    >
      @for (option of language.options; track option.code) {
        <option
          [attr.lang]="option.code"
          [selected]="language.locale() === option.code"
          [value]="option.code"
        >
          {{ option.label }}
        </option>
      }
    </select>
    <button class="cart" (click)="open.set(false); basketRequested.emit()">
      <ui-icon name="bag" /><span>{{ t("basket") }}</span>
      @for (count of [basket.count()]; track count) {
        <b class="basket-count">{{ count }}</b>
      }
    </button>
  </header>`,
})
export class Header {
  shop = shop;
  fragment = signal("");
  constructor() {
    afterNextRender(() => this.updateFragment());
  }
  updateFragment() {
    this.fragment.set(window.location.hash);
  }
  language = inject(Language);
  t = this.language.text;
  basket = inject(Basket);
  open = signal(false);
  basketRequested = output<void>();
  private element = inject(ElementRef<HTMLElement>);
  private trigger =
    viewChild.required<ElementRef<HTMLButtonElement>>("trigger");
  switchLanguage(event: MouseEvent, locale: Parameters<Language["select"]>[0]) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
      return;
    event.preventDefault();
    this.language.select(locale);
  }
  dismiss() {
    if (this.open()) {
      this.open.set(false);
      this.trigger().nativeElement.focus();
    }
  }
  handleFocus(event: FocusEvent) {
    if (
      event.relatedTarget &&
      !this.element.nativeElement.contains(event.relatedTarget as Node)
    )
      this.open.set(false);
  }
  handleOutside(event: MouseEvent) {
    if (
      this.open() &&
      !this.element.nativeElement.contains(event.target as Node)
    )
      this.open.set(false);
  }
}
