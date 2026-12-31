import type { LocalizedText } from "./menu.models";
import type { Locale } from "../i18n/translations";
import type { Schedule } from "../preorder/schedule";

export interface Profile {
  phone: string;
  phoneConfirmed: boolean;
  whatsapp: string;
  whatsappConfirmed: boolean;
  pickupSchedule: Schedule | null;
  openingHours: LocalizedText | null;
  gallery: { src: string; alt: LocalizedText; approved: boolean }[];
  testimonials: {
    author: string;
    text: string;
    locale: Locale;
    approved: boolean;
  }[];
  rating: { value: number; approved: boolean; validUntil: string } | null;
  notices: Record<
    "demoMenu" | "demoItem" | "demoPrices" | "preview" | "illustrations",
    LocalizedText
  > | null;
}
