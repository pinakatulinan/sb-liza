import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 pb-12 pt-40 text-center">
      <h1 className="font-display text-5xl">Page not found</h1>
      <p className="mt-3 text-lg text-forest-900/70">That page doesn&apos;t exist or has moved.</p>
      <Link href="/shop" className="mt-8 inline-flex h-12 items-center rounded-full bg-leaf-500 px-6 font-semibold text-forest-950">
        Go to the shop
      </Link>
    </div>
  );
}
