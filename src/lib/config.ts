const num = (v: string | undefined, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) && v !== "" && v !== undefined ? n : fallback;
};

export const shop = {
  name: process.env.NEXT_PUBLIC_SHOP_NAME || "Liza's Sante Barley Shop",
  city: process.env.NEXT_PUBLIC_SHOP_CITY || "Philippines",
  messengerUrl: process.env.NEXT_PUBLIC_MESSENGER_URL || "",
  facebookUrl: process.env.NEXT_PUBLIC_FACEBOOK_URL || "https://www.facebook.com/liza.moreno.566",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "09482914956",
  gcashName: process.env.NEXT_PUBLIC_GCASH_NAME || "",
  gcashNumber: process.env.NEXT_PUBLIC_GCASH_NUMBER || "09482914956",
  mayaName: process.env.NEXT_PUBLIC_MAYA_NAME || "",
  mayaNumber: process.env.NEXT_PUBLIC_MAYA_NUMBER || "09482914956",
  shippingFee: num(process.env.NEXT_PUBLIC_SHIPPING_FEE, 100),
  freeShippingMin: num(process.env.NEXT_PUBLIC_FREE_SHIPPING_MIN, 0),
};

export const supabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

/** Philippine FDA-required wording for food supplements. */
export const FDA_DISCLAIMER =
  "Mahalagang Paalala: Ang mga produktong ito ay hindi gamot at hindi dapat gamiting panggamot sa anumang uri ng sakit. No approved therapeutic claims.";
