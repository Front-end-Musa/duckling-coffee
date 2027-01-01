import { Menu } from "../menu/menu";
import { PhotoSet } from "../shared/photo-set";
import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  inject,
  signal,
} from "@angular/core";
import { Language, shop, photos, phone, chat } from "../core/shop";
import { Icon } from "../shared/icon";

@Component({
  selector: "shop-visit",
  imports: [PhotoSet, Icon, Menu],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: "./visit.html",
  styleUrl: "./visit.css",
})
export class Visit {
  lang = inject(Language);
  t = this.lang.text;
  shop = shop;
  phone = phone;
  chat = chat;
  photos = photos.slice(1);
  reviews = shop.testimonials.filter((r) => r.approved);
  rating = signal<number | null>(null);
  constructor() {
    afterNextRender(() => {
      const rating = shop.rating;
      if (
        rating?.approved &&
        rating.value >= 1 &&
        rating.value <= 5 &&
        Date.parse(rating.validUntil) > Date.now()
      )
        this.rating.set(rating.value);
    });
  }
  current = signal(0);
  private start?: Touch;
  move(step: number) {
    this.current.update(
      (index) => (index + step + this.photos.length) % this.photos.length,
    );
  }
  begin(event: TouchEvent) {
    this.start = event.touches.length === 1 ? event.touches[0] : undefined;
  }
  end(event: TouchEvent) {
    const start = this.start;
    this.start = undefined;
    if (!start || event.touches.length) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (
      Math.abs(dx) > 45 &&
      Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5
    )
      this.move(dx < 0 ? 1 : -1);
  }
}
