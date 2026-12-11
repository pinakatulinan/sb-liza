import { SEED_PRODUCTS } from "./seed-products";
import { getPublicClient } from "./supabase/server";
import { PRODUCT_PHOTOS } from "./product-photos";
import type { Product } from "./types";

const normalize = (p: Product): Product => ({
  ...p,
  image_url: p.image_url || PRODUCT_PHOTOS[p.slug]?.[0].src || null,
  price: Number(p.price),
  benefits: Array.isArray(p.benefits) ? p.benefits : [],
});

export async function getProducts(): Promise<Product[]> {
  const db = getPublicClient();
  if (!db) return SEED_PRODUCTS;
  const { data, error } = await db
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("[products] falling back to seed data:", error.message);
    return SEED_PRODUCTS;
  }
  return (data as Product[]).map(normalize);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const db = getPublicClient();
  if (!db) return SEED_PRODUCTS.find((p) => p.slug === slug) ?? null;
  const { data, error } = await db
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) {
    console.error("[products]", error.message);
    return SEED_PRODUCTS.find((p) => p.slug === slug) ?? null;
  }
  return data ? normalize(data as Product) : null;
}
