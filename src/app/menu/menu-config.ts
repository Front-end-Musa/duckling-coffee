import { DEMO_MENU } from "./demo-menu.data";
import { demoText } from "../i18n/demo";
import type { Profile } from "../core/profile";
import type { Schedule } from "../preorder/schedule";

export const USE_DEMO_MENU = true;
export const catalog = DEMO_MENU;
export const demoSchedule: Schedule = {
  weekly: Array.from({ length: 7 }, () => ["08:00", "21:00"] as const),
  exceptions: {},
  preparationMinutes: 20,
  intervalMinutes: 15,
};
export const widths = new Map<string, number[]>([
  ["hero.webp", [320, 480, 768, 1254]],
  ["story0.webp", [320, 764]],
  ["story1.webp", [320, 764]],
  ...[0, 1, 2, 3].map((i): [string, number[]] => [`item${i}.webp`, [320, 621]]),
]);
export const profile: Profile = {
  phone: "",
  phoneConfirmed: false,
  whatsapp: "",
  whatsappConfirmed: false,
  pickupSchedule: demoSchedule,
  openingHours: null,
  testimonials: [],
  rating: null,
  notices: demoText,
  gallery: [
    { src: "hero.webp", alt: demoText.duckCup, approved: false },
    { src: "story0.webp", alt: demoText.pour, approved: false },
    { src: "story1.webp", alt: demoText.pastry, approved: false },
    { src: "item1.webp", alt: demoText.iced, approved: false },
  ],
};
