import {
  ApplicationConfig,
  afterRenderEffect,
  viewChild,
  afterNextRender,
  signal,
  ChangeDetectionStrategy,
  Component,
  inject,
} from "@angular/core";
import {
  provideClientHydration,
  withEventReplay,
} from "@angular/platform-browser";
import { provideRouter, RouterOutlet } from "@angular/router";
import { Home } from "./home/home";
import { Language, shop, photos, phone, chat } from "./core/shop";
import { Header } from "./header/header";

import { BasketPanel } from "./basket/panel";
import { Basket } from "./basket/basket";

export const config: ApplicationConfig = {
  providers: [
    provideRouter(["", "kk", "en"].map((path) => ({ path, component: Home }))),
    provideClientHydration(withEventReplay()),
  ],
};
@Component({
  selector: "shop-root",
  styleUrl: "./footer.css",
  imports: [RouterOutlet, Header, BasketPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <shop-header (basketRequested)="requested.set(true)" />
    <router-outlet />
    <footer>
      @let locale = lang.locale();
      <div class="wrap foot">
        <a class="brand" [href]="lang.paths[lang.locale()] + '#top'"
          ><img width="44" height="44" src="duck.svg" alt="" />{{
            shop.name
          }}</a
        >
        <div
          class="sitemap"
          role="navigation"
          [attr.aria-label]="t('navigation')"
        >
          <a [href]="lang.paths[lang.locale()] + '#menu'">{{ t("menu") }}</a
          ><a [href]="lang.paths[lang.locale()] + '#about'">{{ t("about") }}</a>
          @if (hasGallery) {
            <a [href]="lang.paths[lang.locale()] + '#gallery'">{{
              t("gallery")
            }}</a>
          }
          <a [href]="lang.paths[lang.locale()] + '#reviews'">{{
            t("reviews")
          }}</a
          ><a [href]="lang.paths[lang.locale()] + '#location'">{{
            t("contact")
          }}</a>
        </div>
        <div class="reach">
          <a [href]="shop.map"
            >{{ shop.city[locale] }}, {{ shop.street[locale] }} ↗</a
          >
          <a [href]="shop.instagram">Instagram ↗</a>
          @if (phone) {
            <a [href]="'tel:' + phone">{{ phone }}</a>
          }
          @if (chat) {
            <a [href]="chat">WhatsApp ↗</a>
          }
        </div>
        <small>© {{ year() }} {{ shop.name }}</small>
      </div>
    </footer>
    @defer (when requested() || basket.count() > 0) {
      <basket-panel #panel />
    } @error {
      <p role="alert" class="panel-error">{{ t("basketError") }}</p>
    }`,
})
export class App {
  readonly basket = inject(Basket);
  readonly requested = signal(false);
  private readonly panel = viewChild<BasketPanel>("panel");
  shop = shop;
  phone = phone;
  chat = chat;
  hasGallery = photos.length > 0;
  private yearFormat = new Intl.DateTimeFormat("en", {
    year: "numeric",
    timeZone: "Asia/Almaty",
  });
  year = signal(this.yearFormat.format(new Date()));
  lang = inject(Language);
  t = this.lang.text;
  constructor() {
    const basket = this.basket;
    afterRenderEffect(() => {
      const panel = this.panel();
      if (this.requested() && panel) {
        this.requested.set(false);
        panel.show();
      }
    });
    afterNextRender(() => {
      this.year.set(this.yearFormat.format(new Date()));
      this.lang.restore();
      let session: Storage | undefined;
      try {
        session = window.sessionStorage;
      } catch {
        basket.notice.set("storage");
      }
      try {
        basket.restore(window.localStorage, session);
      } catch {
        basket.notice.set("storage");
      }
    });
  }
}
