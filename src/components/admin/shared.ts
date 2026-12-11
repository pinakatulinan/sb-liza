import type { Order } from "@/lib/types";

export const NOT_INSTALLED =
  "Stock and sales aren't set up yet. Run the file supabase/inventory.sql in Supabase first.";

/** Sales your mom typed in herself, instead of orders from the website. */
export const isManualSale = (o: Order) => o.code.startsWith("SALE-");

/** The day an order counts as a sale. */
export const saleDate = (o: Order) => new Date(o.completed_at ?? o.created_at);
