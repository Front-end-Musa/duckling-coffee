import { PhotoSet } from "../shared/photo-set";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { Language, shop, photos } from "../core/shop";
import { Visit } from "./visit";
import { Menu } from "../menu/menu";

@Component({
  selector: "shop-home",
  imports: [PhotoSet, Visit, Menu],
  styleUrl: "./hero.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <main>
    <section class="hero" aria-label="{{ shop.name }}">
      @if (photos.length) {
        <div class="photo">
          <picture>
            <source
              type="image/avif"
              [attr.srcset]="photos[0].src | photoSet: 'avif'"
              sizes="100vw"
            />
            <img
              [attr.srcset]="photos[0].src | photoSet: 'webp'"
              [src]="photos[0].src"
              [alt]="photos[0].alt[lang.locale()]"
              width="1916"
              height="3282"
              fetchpriority="high"
            />
          </picture>
          @if (shop.notices && !photos[0].approved) {
            <span class="image-note">{{
              shop.notices.illustrations[lang.locale()]
            }}</span>
          }
          @if (photos[0].src === "cafe-interior.webp") {
            <span class="ai-enhanced" role="note">{{ t("aiEnhanced") }}</span>
          }
        </div>
      }
      <div class="hero-content">
        <p class="city">
          {{ shop.city[lang.locale()] }} · {{ shop.complex[lang.locale()] }}
        </p>
        <h1>
          {{ shop.wordmark[0] }} <em>{{ shop.wordmark[1] }}</em>
        </h1>
        <p class="hero-description">{{ t("intro") }}</p>
        <a class="hero-menu" [href]="'#menu'">{{ t("seeMenu") }} ↓</a>
      </div>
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
}
