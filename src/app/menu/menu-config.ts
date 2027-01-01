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
  ["cafe-interior.webp", [320, 480, 768, 1916]],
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
    { src: "cafe-interior.webp", alt: demoText.cafeInterior, approved: true },
    { src: "cafe-wall.webp", alt: demoText.cafeWall, approved: true },
  ],
};
