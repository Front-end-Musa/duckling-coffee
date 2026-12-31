import type { Locale } from "./translations";

const locales = { ru: "ru-KZ", kk: "kk-KZ", en: "en-GB" };
function createFormats(locale: Locale) {
  const tag = locales[locale];
  const date = new Intl.DateTimeFormat(tag, {
    day: "2-digit",
    month: locale === "en" ? "short" : "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });
  const time = new Intl.DateTimeFormat(tag, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  });
  const number = new Intl.NumberFormat(tag, {
    useGrouping: true,
    maximumFractionDigits: 0,
  });
  // Slots already represent Astana wall time. Keep their fields on every device.
  return {
    date: (day: string) => date.format(new Date(day + "T00:00Z")),
    time: (slot: string) => time.format(new Date(slot.replace(" ", "T") + "Z")),
    money: (amount: number) => number.format(amount) + "\u00a0₸",
  };
}
export const formats = {
  ru: createFormats("ru"),
  kk: createFormats("kk"),
  en: createFormats("en"),
};
export function pickupLabel(slot: string, locale: Locale) {
  const format = formats[locale];
  return format.date(slot.slice(0, 10)) + " · " + format.time(slot);
}
