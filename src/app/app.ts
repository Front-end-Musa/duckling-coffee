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
import { cafeZone } from "./preorder/schedule";
import { Menu } from "./menu/menu";
import { Home } from "./home/home";
import { Language, shop, phone, chat } from "./core/shop";
import { Header } from "./header/header";

import { BasketPanel } from "./basket/panel";
import { Basket } from "./basket/basket";

export const config: ApplicationConfig = {
  providers: [
    provideRouter(
      ["", "kk/", "en/"].flatMap((prefix) => [
        { path: prefix + "menu", component: Menu },
        {
          path: prefix.slice(0, -1),
          component: Home,
          pathMatch: "full" as const,
        },
      ]),
    ),
    provideClientHydration(withEventReplay()),
  ],
};
@Component({
  selector: "shop-root",
  host: { "(window:pageshow)": "resume($event)" },
  styleUrl: "./footer.css",
  imports: [RouterOutlet, Header, BasketPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <shop-header (basketRequested)="requested.set(true)" />
    <router-outlet />
    <footer>
      <div class="wrap foot">
        <a class="brand" [href]="lang.paths[lang.locale()] + '#top'"
          ><img width="44" height="44" src="duck.svg" alt="" />{{
            shop.name
          }}</a
        >
        <a [href]="lang.path() + 'menu'">{{ t("menu") }}</a>
        @if (phone) {
          <a [href]="'tel:' + phone">{{ phone }}</a>
        }
        @if (chat) {
          <a [href]="chat">WhatsApp</a>
        }
        <small>© {{ year() }} {{ shop.name }}</small>
      </div>
    </footer>
    <basket-panel #panel />`,
})
export class App {
  readonly basket = inject(Basket);
  readonly requested = signal(false);
  private readonly panel = viewChild<BasketPanel>("panel");
  shop = shop;
  phone = phone;
  chat = chat;

  private yearFormat = new Intl.DateTimeFormat("en", {
    year: "numeric",
    timeZone: cafeZone,
  });
  year = signal(this.yearFormat.format(new Date()));
  lang = inject(Language);
  t = this.lang.text;
  resume(event: PageTransitionEvent) {
    if (event.persisted) {
      this.lang.restorePreference();
      this.basket.resume();
    }
  }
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
