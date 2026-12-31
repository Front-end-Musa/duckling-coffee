import type { Profile } from "../core/profile";
import type { MenuCatalog } from "../core/menu.models";

// Public data only. Record owner approval outside the repository before enabling each flag.
export const approvals = {
  business: false,
  branding: false,
  menu: false,
  hours: false,
  photos: false,
};
export const USE_DEMO_MENU = false;
export const profile: Profile = {
  phone: "",
  phoneConfirmed: false,
  whatsapp: "",
  whatsappConfirmed: false,
  pickupSchedule: null,
  openingHours: null,
  gallery: [],
  testimonials: [],
  rating: null,
  notices: null,
};
export const catalog: MenuCatalog = { categories: [], products: [] };
export const widths = new Map<string, number[]>();
