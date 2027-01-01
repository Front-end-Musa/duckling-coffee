import { PhotoSet } from "../shared/photo-set";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { Language, shop, photos } from "../core/shop";
import { Icon } from "../shared/icon";
import { Visit } from "./visit";

@Component({
  selector: "shop-home",
  imports: [PhotoSet, Icon, Visit],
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
          <a class="primary" [href]="lang.path() + 'menu'"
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
              [attr.srcset]="photos[0].src | photoSet: 'avif'"
              sizes="(max-width: 700px) 90vw, (max-width: 1422px) 49vw, 680px" />
            <img
              sizes="(max-width: 700px) 90vw, (max-width: 1422px) 49vw, 680px"
              [attr.srcset]="photos[0].src | photoSet: 'webp'"
              [src]="photos[0].src"
              [alt]="photos[0].alt[lang.locale()]"
              width="1254"
              height="1254"
              fetchpriority="high"
          /></picture>
        </div>
      }
    </section>

    <shop-visit />
  </main>`,
})
export class Home {
  shop = shop;
  photos = photos;
  lang = inject(Language);
  t = this.lang.text;
}
