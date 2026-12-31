import { PhotoSet } from "../shared/photo-set";
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { Language, shop, photos } from "../core/shop";
import { Icon } from "../shared/icon";
import { Visit } from "./visit";
import { Menu } from "../menu/menu";
@Component({
  selector: "shop-home",
  imports: [PhotoSet, Icon, Menu, Visit],
  styleUrl: "./hero.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <main>
    <section class="hero wrap">
      <div class="intro">
        <div class="city">
          <ui-icon name="pin" />{{ shop.city[lang.locale()] }} ·
          {{ shop.complex[lang.locale()] }}
        </div>
        <h1>
          {{ shop.wordmark[0] }} <em>{{ shop.wordmark[1] }}</em>
        </h1>
        <p>
          {{ t("intro") }}
        </p>
        <div class="actions">
          <a class="primary" [href]="lang.paths[lang.locale()] + '#menu'"
            >{{ t("seeMenu") }}<ui-icon name="arrow"
          /></a>
          <a class="map" [href]="shop.map"
            ><ui-icon name="pin" />{{ t("directions") }}</a
          >
        </div>
      </div>
      @if (photos.length) {
        <div class="photo">
          <picture>
            <source
              type="image/avif"
              [attr.srcset]="photos[slide()].src | photoSet: 'avif'"
              sizes="(max-width: 700px) 90vw, (max-width: 1422px) 47vw, 657px" />
            <img
              sizes="(max-width: 700px) 90vw, (max-width: 1422px) 47vw, 657px"
              [attr.srcset]="photos[slide()].src | photoSet: 'webp'"
              [src]="photos[slide()].src"
              [alt]="photos[slide()].alt[lang.locale()]"
              width="1254"
              height="1254"
              fetchpriority="high"
          /></picture>

          @if (photos.length > 1) {
            <div class="slides">
              <span aria-hidden="true"
                >0{{ slide() + 1 }} / 0{{ photos.length }}</span
              >
              <button [attr.aria-label]="t('previous')" (click)="move(-1)">
                <ui-icon name="arrow" />
              </button>
              <button [attr.aria-label]="t('next')" (click)="move(1)">
                <ui-icon name="arrow" />
              </button>
            </div>
          }
        </div>
      }
    </section>
    <shop-menu />
    <shop-visit />
  </main>`,
})
export class Home {
  shop = shop;
  photos = photos;
  lang = inject(Language);
  t = this.lang.text;
  slide = signal(0);
  move(delta: number) {
    const n = photos.length;
    this.slide.update((i) => (i + n + delta) % n);
  }
}
