import type {
  ConfiguredMenuItem,
  MenuProduct,
  ProductConfiguration,
} from "./menu.models.ts";

export type ConfigurationResult =
  { valid: true; item: ConfiguredMenuItem } | { valid: false; reason: string };

export function configureProduct(
  product: MenuProduct,
  configuration: ProductConfiguration,
): ConfigurationResult {
  if (!product.available) return { valid: false, reason: "unavailable" };
  if (configuration.productId !== product.id)
    return { valid: false, reason: "product" };
  const size = product.sizes.find(
    (candidate) => candidate.id === configuration.sizeId,
  );
  if (!size) return { valid: false, reason: "size" };
  const milkGroup = product.customization?.milk;
  const syrupGroup = product.customization?.syrup;
  const milk = configuration.milkId
    ? milkGroup?.options.find((option) => option.id === configuration.milkId)
    : undefined;
  const syrup = configuration.syrupId
    ? syrupGroup?.options.find((option) => option.id === configuration.syrupId)
    : undefined;
  if (configuration.milkId && !milk) return { valid: false, reason: "milk" };
  if (configuration.syrupId && !syrup) return { valid: false, reason: "syrup" };
  if (milkGroup?.required && !milk)
    return { valid: false, reason: "milk-required" };
  if (syrupGroup?.required && !syrup)
    return { valid: false, reason: "syrup-required" };
  const shots = product.customization?.espressoShots;
  if (
    !Number.isInteger(configuration.espressoShots) ||
    configuration.espressoShots < 0 ||
    configuration.espressoShots > (shots?.max ?? 0)
  )
    return { valid: false, reason: "shots" };
  if (
    !Number.isInteger(configuration.quantity) ||
    configuration.quantity < 1 ||
    configuration.quantity > 99
  )
    return { valid: false, reason: "quantity" };
  const prices = [
    size.priceKzt,
    milk?.priceKzt ?? 0,
    syrup?.priceKzt ?? 0,
    shots?.priceEachKzt ?? 0,
  ];
  if (prices.some((price) => !Number.isSafeInteger(price) || price < 0))
    return { valid: false, reason: "price" };
  const unitPriceKzt =
    size.priceKzt +
    (milk?.priceKzt ?? 0) +
    (syrup?.priceKzt ?? 0) +
    configuration.espressoShots * (shots?.priceEachKzt ?? 0);
  if (!Number.isSafeInteger(unitPriceKzt * configuration.quantity))
    return { valid: false, reason: "price" };
  return { valid: true, item: { product, size, configuration, unitPriceKzt } };
}
