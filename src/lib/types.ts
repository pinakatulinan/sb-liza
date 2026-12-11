export type Category = "barley" | "drinks" | "beauty" | "essentials";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Category;
  size: string | null;
  price: number;
  short_description: string;
  description: string;
  benefits: string[];
  /** What the AI voice reads aloud when a customer opens this product. */
  voice_script: string;
  image_url: string | null;
  /** Hex colour used for the generated pack art when there is no photo yet. */
  accent: string;
  is_featured: boolean;
  is_active: boolean;
  /** How many are on hand. Empty = not counted, so it can always be ordered. */
  stock?: number | null;
  sort_order: number;
}

export type DeliveryMethod = "delivery" | "pickup";
export type PaymentMethod = "cod" | "gcash" | "maya";

export const PAYMENT_LABELS: Record<PaymentMethod, string> = { cod: "Cash", gcash: "GCash", maya: "Maya" };
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "completed"
  | "cancelled";

export interface OrderItem {
  id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  code: string;
  customer_name: string;
  phone: string;
  email: string | null;
  address: string | null;
  city: string | null;
  notes: string | null;
  delivery_method: DeliveryMethod;
  payment_method: PaymentMethod;
  status: OrderStatus;
  subtotal: number;
  shipping_fee: number;
  total: number;
  created_at: string;
  completed_at?: string | null;
  order_items?: OrderItem[];
}

export const CATEGORY_LABELS: Record<Category, string> = {
  barley: "Santé Barley",
  drinks: "Special Drinks",
  beauty: "Beauty",
  essentials: "Essentials",
};
