import { PlatformLocation } from "@angular/common";
import { paths, updateSeo } from "./seo";
import { Injectable, signal, inject, DOCUMENT } from "@angular/core";

import {
  languages,
  preferredLanguage,
  translations,
  type TranslationKey,
  type Locale,
} from "../i18n/translations";
import { formats } from "../i18n/formats";

import { business } from "./business";
import { profile, USE_DEMO_MENU } from "../menu/menu-config";

export const shop = { ...business, ...profile };
export const photos = shop.gallery.filter(
  (photo) => USE_DEMO_MENU || photo.approved,
);
export const phone =
  !USE_DEMO_MENU && shop.phoneConfirmed && /^\+?[1-9]\d{7,14}$/.test(shop.phone)
    ? shop.phone
    : "";
export const chat =
  !USE_DEMO_MENU &&
  shop.whatsappConfirmed &&
  /^[1-9]\d{7,14}$/.test(shop.whatsapp)
    ? "https://wa.me/" + shop.whatsapp
    : "";
const preference = "utenok.language";
@Injectable({ providedIn: "root" })
export class Language {
  private doc = inject(DOCUMENT);
  private location = inject(PlatformLocation, { optional: true });
  readonly onMenu = /\/menu\/?$/.test(this.location?.pathname ?? "");
  private initial = preferredLanguage(
    this.location?.pathname.split("/")[1] ?? null,
  );
  private current = signal<Locale>(this.initial);
  readonly paths = paths;
  constructor() {
    updateSeo(this.doc, this.initial, shop, this.onMenu);
  }
  readonly locale = this.current.asReadonly();
  readonly options = languages;
  readonly text = (key: TranslationKey) => translations[this.locale()][key];
  readonly money = (amount: number) => formats[this.locale()].money(amount);
  readonly date = (day: string) => formats[this.locale()].date(day);
  readonly time = (slot: string) => formats[this.locale()].time(slot);
  restore() {
    if (this.initial !== "ru") this.select(this.initial);
    else this.restorePreference();
    const location = this.doc.defaultView?.location;
    if (!this.onMenu && location?.hash === "#menu")
      location.replace(this.path() + "menu");
  }
  restorePreference() {
    try {
      this.apply(
        preferredLanguage(
          this.doc.defaultView?.localStorage.getItem(preference) ?? null,
        ),
      );
    } catch {
      this.apply(this.initial);
    }
  }
  select(locale: Locale) {
    this.apply(locale);
    try {
      this.doc.defaultView?.localStorage.setItem(preference, locale);
    } catch {
      /* Keep the preference in memory for this visit. */
    }
  }
  path(locale = this.locale()) {
    return paths[locale];
  }
  url(locale = this.locale()) {
    return this.path(locale) + (this.onMenu ? "menu" : "");
  }
  private apply(locale: Locale) {
    this.current.set(locale);
    const win = this.doc.defaultView;
    if (
      win?.history?.replaceState &&
      win.location.pathname !== this.url(locale)
    ) {
      win.history.replaceState(
        win.history.state,
        "",
        this.url(locale) + win.location.search + win.location.hash,
      );
    }
    updateSeo(this.doc, locale, shop, this.onMenu);
  }
}
