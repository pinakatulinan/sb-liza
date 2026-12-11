import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/product/ShopView";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Shop" };
export const revalidate = 60;

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <div className="mx-auto max-w-6xl px-6 pb-12 pt-32 sm:pt-40">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf-700">Shop</span>
      <h1 className="mt-3 font-display text-[clamp(2.4rem,6vw,4.2rem)] leading-[1.05]">All Santé products</h1>
      <p className="mt-3 max-w-xl text-lg text-forest-900/70">
        Tap any product to open it — our narrator will explain what it is and how to use it.
      </p>
      <Suspense>
        <ShopView products={products} />
      </Suspense>
    </div>
  );
}
