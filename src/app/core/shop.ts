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
  private initial = preferredLanguage(
    this.location?.pathname.split("/")[1] ?? null,
  );
  private current = signal<Locale>(this.initial);
  readonly paths = paths;
  constructor() {
    updateSeo(this.doc, this.initial, shop);
  }
  readonly locale = this.current.asReadonly();
  readonly options = languages;
  readonly text = (key: TranslationKey) => translations[this.locale()][key];
  readonly money = (amount: number) => formats[this.locale()].money(amount);
  readonly date = (day: string) => formats[this.locale()].date(day);
  readonly time = (slot: string) => formats[this.locale()].time(slot);
  restore() {
    if (this.initial !== "ru") {
      this.select(this.initial);
      return;
    }
    let locale: Locale = "ru";
    try {
      locale = preferredLanguage(
        this.doc.defaultView?.localStorage.getItem(preference) ?? null,
      );
    } catch {
      /* Storage is optional. */
    }
    this.apply(locale);
  }
  select(locale: Locale) {
    this.apply(locale);
    try {
      this.doc.defaultView?.localStorage.setItem(preference, locale);
    } catch {
      /* Keep the preference in memory for this visit. */
    }
  }
  private apply(locale: Locale) {
    this.current.set(locale);
    const win = this.doc.defaultView;
    if (win?.history?.replaceState && win.location.pathname !== paths[locale]) {
      win.history.replaceState(
        win.history.state,
        "",
        paths[locale] + win.location.search + win.location.hash,
      );
    }
    updateSeo(this.doc, locale, shop);
  }
}
