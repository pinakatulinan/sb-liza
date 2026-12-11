import type { Product } from "./types";

export interface ProductPhoto {
  src: string;
  alt: string;
}

const photos = (slug: string, ...list: [file: string, alt: string][]): ProductPhoto[] =>
  list.map(([file, alt]) => ({ src: `/products/${slug}/${file}.webp`, alt }));

/**
 * Background-free product photos kept in /public/products, keyed by product slug.
 * The first one is the main picture unless a Photo URL is set in /admin.
 */
export const PRODUCT_PHOTOS: Record<string, ProductPhoto[]> = {
  "sante-barley-canister-stevia": photos(
    "sante-barley-canister-stevia",
    ["front", "Front"],
    ["top", "Front and lid"],
    ["directions", "Directions for use"],
    ["nutrition", "Nutrition facts"],
    ["manufacturer", "Manufacturer details"],
  ),
  "sante-barley-sachets-stevia": photos(
    "sante-barley-sachets-stevia",
    ["front", "Front"],
    ["ingredients", "Ingredients"],
    ["info", "Product information"],
    ["directions", "Directions for use"],
  ),
  "sante-barley-canister-pure": photos(
    "sante-barley-canister-pure",
    ["front", "Front"],
    ["top", "Front and lid"],
    ["directions", "Directions for use"],
    ["nutrition", "Nutrition facts"],
    ["manufacturer", "Manufacturer details"],
  ),
  "sante-barley-sachets-10": photos(
    "sante-barley-sachets-10",
    ["front", "Front"],
    ["info", "Product information"],
    ["nutrition", "Nutrition facts"],
    ["directions", "Directions for use"],
  ),
  "fusion-coffee": photos(
    "fusion-coffee",
    ["front", "Front"],
    ["nutrition", "Nutrition facts"],
    ["preparation", "How to prepare"],
    ["manufacturer", "Manufacturer details"],
  ),
  "boost-coffee": photos(
    "boost-coffee",
    ["front", "Front"],
    ["nutrition", "Nutrition facts"],
    ["preparation", "How to prepare"],
    ["manufacturer", "Manufacturer details"],
  ),
  "choco-barley": photos(
    "choco-barley",
    ["front", "Front"],
    ["instructions", "How to prepare"],
    ["nutrition", "Nutrition facts"],
    ["about", "About this product"],
  ),
  "fit-n-trim": photos(
    "fit-n-trim",
    ["front", "Front"],
    ["about", "About this product"],
    ["nutrition", "Nutrition facts"],
    ["manufacturer", "Manufacturer details"],
  ),
  "daily-c-plus": photos(
    "daily-c-plus",
    ["front", "Front"],
    ["formulation", "Formulation and dosage"],
    ["precautions", "Precautions and storage"],
    ["manufacturer", "Manufacturer details"],
  ),
  "natureal-toothpaste": photos(
    "natureal-toothpaste",
    ["front", "Front"],
    ["side", "Side of the box"],
    ["ingredients", "Ingredients"],
  ),
};

/** Every picture of a product, main one first. */
export function getProductPhotos(p: Pick<Product, "slug" | "name" | "image_url">): ProductPhoto[] {
  const list = PRODUCT_PHOTOS[p.slug] ?? [];
  if (!p.image_url || list.some((x) => x.src === p.image_url)) return list;
  return [{ src: p.image_url, alt: p.name }, ...list];
}
