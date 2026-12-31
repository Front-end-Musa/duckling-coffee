export type LocalizedText = Readonly<{ ru: string; kk: string; en: string }>;
export type MenuCategoryId =
  | "coffee"
  | "cold-drinks"
  | "tea"
  | "lemonades"
  | "milkshakes"
  | "bakery"
  | "desserts";
export interface MenuCategory {
  id: MenuCategoryId;
  name: LocalizedText;
  order: number;
}
export interface MenuSize {
  id: string;
  label: LocalizedText;
  priceKzt: number;
}
export interface MenuExtra {
  id: string;
  name: LocalizedText;
  priceKzt: number;
}
export interface ProductChoiceGroup {
  id: string;
  label: LocalizedText;
  required: boolean;
  options: readonly MenuExtra[];
}
export interface MenuCustomization {
  milk?: ProductChoiceGroup;
  syrup?: ProductChoiceGroup;
  espressoShots?: { label: LocalizedText; max: number; priceEachKzt: number };
}
export interface MenuProduct {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  categoryId: MenuCategoryId;
  image: string;
  sizes: readonly MenuSize[];
  extras?: readonly MenuExtra[];
  customization?: MenuCustomization;
  ingredients: readonly LocalizedText[];
  allergens: readonly LocalizedText[];
  available: boolean;
  featured: boolean;
  order: number;
  demo: boolean;
}
export interface MenuCatalog {
  categories: readonly MenuCategory[];
  products: readonly MenuProduct[];
}
export interface ProductConfiguration {
  productId: string;
  sizeId: string;
  milkId?: string;
  syrupId?: string;
  espressoShots: number;
  quantity: number;
  notes: string;
}
export interface ConfiguredMenuItem {
  product: MenuProduct;
  size: MenuSize;
  configuration: ProductConfiguration;
  unitPriceKzt: number;
}
