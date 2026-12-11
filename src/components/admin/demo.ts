import { SEED_PRODUCTS } from "@/lib/seed-products";
import type { Order, OrderStatus, Product } from "@/lib/types";

/** Sample data for practice mode, used only until Supabase is connected. */
export const DEMO_PRODUCTS: Product[] = SEED_PRODUCTS;

function demoOrder(
  n: number,
  hoursAgo: number,
  status: OrderStatus,
  customer: Pick<Order, "customer_name" | "delivery_method" | "payment_method" | "address" | "notes">,
  lines: [slug: string, quantity: number][],
): Order {
  const order_items = lines.map(([slug, quantity], i) => {
    const p = SEED_PRODUCTS.find((x) => x.slug === slug)!;
    return { id: `demo-${n}-${i}`, product_name: p.name, unit_price: p.price, quantity, line_total: p.price * quantity };
  });
  const subtotal = order_items.reduce((t, i) => t + i.line_total, 0);
  const shipping_fee = customer.delivery_method === "delivery" ? 100 : 0;
  return {
    id: `demo-${n}`,
    code: `SAMPLE-${n}`,
    phone: "0900 000 0000",
    email: null,
    city: null,
    ...customer,
    status,
    subtotal,
    shipping_fee,
    total: subtotal + shipping_fee,
    created_at: new Date(Date.now() - hoursAgo * 3_600_000).toISOString(),
    order_items,
  };
}

export const makeDemoOrders = (): Order[] => [
  demoOrder(1, 0.2, "pending", { customer_name: "Sample Customer A", delivery_method: "delivery", payment_method: "gcash", address: "123 Sample Street", notes: "Please call before delivery" }, [["sante-barley-canister-stevia", 1], ["choco-barley", 2]]),
  demoOrder(2, 3, "pending", { customer_name: "Sample Customer B", delivery_method: "pickup", payment_method: "cod", address: null, notes: null }, [["natureal-toothpaste", 1]]),
  demoOrder(3, 26, "confirmed", { customer_name: "Sample Customer C", delivery_method: "delivery", payment_method: "cod", address: "456 Example Road", notes: null }, [["fusion-coffee", 3]]),
  demoOrder(4, 50, "completed", { customer_name: "Sample Customer D", delivery_method: "pickup", payment_method: "gcash", address: null, notes: null }, [["sante-barley-sachets-stevia", 1]]),
];
