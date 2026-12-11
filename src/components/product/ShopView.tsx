"use client";

import { motion } from "motion/react";
import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { CATEGORY_LABELS, type Category, type Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductGrid } from "./ProductGrid";

const FILTERS: { key: Category | "all"; label: string }[] = [
  { key: "all", label: "All" },
  ...(Object.keys(CATEGORY_LABELS) as Category[]).map((k) => ({ key: k, label: CATEGORY_LABELS[k] })),
];

export function ShopView({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const active = (params.get("c") as Category | null) ?? "all";
  const [q, setQ] = useState("");

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    return products.filter(
      (p) =>
        (active === "all" || p.category === active) &&
        (!term || p.name.toLowerCase().includes(term) || p.short_description.toLowerCase().includes(term)),
    );
  }, [products, active, q]);

  // Skip categories that have nothing to show.
  const filters = FILTERS.filter((f) => f.key === "all" || products.some((p) => p.category === f.key));

  const setFilter = (key: string) => {
    const next = new URLSearchParams(params);
    if (key === "all") next.delete("c");
    else next.set("c", key);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  return (
    <>
      <div className="sticky top-20 z-30 -mx-6 mt-10 flex flex-col gap-3 bg-cream-50/85 px-6 py-3 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none]">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "relative shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors",
                active === f.key ? "text-forest-950" : "text-forest-900 hover:bg-cream-100",
              )}
            >
              {active === f.key && (
                <motion.span
                  layoutId="filter-pill"
                  className="absolute inset-0 rounded-full bg-leaf-500"
                  transition={{ type: "spring", stiffness: 400, damping: 34 }}
                />
              )}
              <span className="relative">{f.label}</span>
            </button>
          ))}
        </div>
        <label className="relative block sm:w-64">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-forest-900/50" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products"
            className="h-11 w-full rounded-full bg-cream-100 pl-11 pr-4 outline-none ring-1 ring-forest-900/10 transition focus:bg-white focus:ring-leaf-500"
          />
        </label>
      </div>

      <div className="mt-10">
        {visible.length ? (
          <ProductGrid products={visible} />
        ) : (
          <p className="py-20 text-center text-forest-900/60">No products match your search.</p>
        )}
      </div>
    </>
  );
}
