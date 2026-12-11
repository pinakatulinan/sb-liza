import { shop } from "./config";
import type { DeliveryMethod } from "./types";

/** Shared by the checkout page and the orders API so both always agree. */
export function shippingFor(subtotal: number, method: DeliveryMethod) {
  if (method === "pickup" || subtotal === 0) return 0;
  if (shop.freeShippingMin > 0 && subtotal >= shop.freeShippingMin) return 0;
  return shop.shippingFee;
}
