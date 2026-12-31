import type { ConfiguredMenuItem } from "../core/menu.models";
import { pickupLabel } from "../i18n/formats";

import { translations, type Locale } from "../i18n/translations";
export function choices(line: ConfiguredMenuItem, locale: Locale) {
  const c = line.configuration;
  const parts: string[] = [];
  for (const group of ["milk", "syrup"] as const) {
    const choices = line.product.customization?.[group];
    const option = choices?.options.find(
      (o) => o.id === (group === "milk" ? c.milkId : c.syrupId),
    );
    if (choices && option)
      parts.push(choices.label[locale] + ": " + option.name[locale]);
  }
  if (c.espressoShots)
    parts.push(translations[locale].shortShots + " × " + c.espressoShots);
  return parts;
}
export function itemText(lines: readonly ConfiguredMenuItem[], locale: Locale) {
  return lines
    .map((line, i) => {
      const c = line.configuration;
      const details = choices(line, locale);
      if (c.notes) details.push(translations[locale].request + ": " + c.notes);
      return [
        i +
          1 +
          ". " +
          line.product.name[locale] +
          " — " +
          line.size.label[locale] +
          " × " +
          c.quantity,
        ...details,
      ].join("\n   ");
    })
    .join("\n\n");
}
export function preorderMessage(
  lines: readonly ConfiguredMenuItem[],
  locale: Locale,
  slot: string,
  name: string,
  notes: string,
) {
  if (!lines.length || !slot) return "";
  const copy = translations[locale];
  return [
    copy.greeting,
    itemText(lines, locale),
    [
      copy.pickupTime + ": " + pickupLabel(slot, locale),
      name.trim() && copy.name + ": " + name.trim(),
      notes.trim() && copy.orderComment + ": " + notes.trim(),
    ]
      .filter(Boolean)
      .join("\n"),
    copy.thanks,
  ].join("\n\n");
}

export function whatsappLink(
  number: string,
  confirmed: boolean,
  demo: boolean,
  message: string,
) {
  if (
    !confirmed ||
    demo ||
    !message ||
    !/^\d{8,15}$/.test(number) ||
    number.startsWith("0")
  )
    return null;
  const chat = "https://wa.me/" + number;
  const url =
    chat +
    "?text=" +
    encodeURIComponent(
      Array.from(message, (char) =>
        /^[\ud800-\udfff]$/.test(char) ? "�" : char,
      ).join(""),
    );
  // Conservative URL budget for browser-to-app handoff. Never truncate a draft.
  return url.length > 2000
    ? { url: chat, manual: true }
    : { url, manual: false };
}
