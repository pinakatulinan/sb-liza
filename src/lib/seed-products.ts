import { PRODUCT_PHOTOS } from "./product-photos";
import type { Product } from "./types";

/**
 * Fallback catalogue so the site runs before Supabase is connected.
 * Once Supabase is set up, products are read from the `products` table
 * (supabase/schema.sql seeds the same rows) and edited from /admin.
 *
 * Prices are the SRPs on the 2026 Santé pricelist (assets/products/price-listing).
 */
const DISCLAIMER =
  " Reminder: this is a food supplement, not a medicine, and it has no approved therapeutic claims.";

type Seed = Omit<Product, "id" | "is_active" | "image_url">;

const seeds: Seed[] = [
  {
    slug: "sante-barley-canister-stevia",
    name: "Santé Barley Canister with Stevia",
    category: "barley",
    size: "200 g",
    price: 2800,
    short_description: "Pure New Zealand barley grass, lightly sweetened with stevia.",
    description:
      "Santé's best-seller in a family-size canister. Made from young barley grass grown in New Zealand and sweetened with stevia instead of sugar, so it's easy to enjoy every day.",
    benefits: [
      "Young barley grass from New Zealand",
      "Naturally contains chlorophyll, vitamins and minerals",
      "Sweetened with stevia, not sugar",
      "Mixes easily with water, milk or juice",
    ],
    voice_script:
      "Hi! This is the Santé Barley Canister with Stevia. It's made from young barley grass grown in New Zealand, a natural source of chlorophyll, vitamins and minerals. It's sweetened with stevia instead of sugar, so it tastes good without the guilt. Just mix it with water, milk or juice, following the directions on the pack, and make it part of your daily routine." +
      DISCLAIMER,
    accent: "#4f9a37",
    is_featured: true,
    sort_order: 1,
  },
  {
    slug: "sante-barley-sachets-stevia",
    name: "Santé Barley Powder Sachets with Stevia",
    category: "barley",
    size: "3 g × 30 sachets",
    price: 2100,
    short_description: "The same barley goodness in grab-and-go sachets.",
    description:
      "Thirty single-serve sachets of Santé Barley with stevia. Perfect for work, school or travel: tear, mix and drink anywhere.",
    benefits: [
      "Pre-measured single servings",
      "Easy to carry to work or school",
      "Sweetened with stevia",
      "One month's supply in one box",
    ],
    voice_script:
      "Meet Santé Barley Powder in handy sachets. You get thirty single servings of New Zealand barley grass, sweetened with stevia. Just tear one open, mix it with water, and enjoy it at home, at work, or on the go. It's the easiest way to keep your daily barley habit." +
      DISCLAIMER,
    accent: "#3f8a3a",
    is_featured: true,
    sort_order: 2,
  },
  {
    slug: "sante-barley-canister-pure",
    name: "Santé Barley Canister, No Added Sweetener",
    category: "barley",
    size: "200 g",
    price: 2800,
    short_description: "100% barley grass with nothing added. Great for the health-conscious.",
    description:
      "For those who want their barley pure. No sweetener at all — just young New Zealand barley grass powder.",
    benefits: [
      "No added sweetener",
      "Pure young barley grass powder",
      "Good for people watching their sugar",
      "Family-size 200 g canister",
    ],
    voice_script:
      "This is Santé Barley with no added sweetener. It's pure young barley grass from New Zealand, with nothing else added. If you're watching your sugar or simply like the natural taste, this one is for you. Mix it with water or your favourite drink, following the directions on the pack." +
      DISCLAIMER,
    accent: "#2f7a4a",
    is_featured: true,
    sort_order: 3,
  },
  {
    slug: "fusion-coffee",
    name: "Santé Fusion Coffee",
    category: "drinks",
    size: "15 g × 10 sachets",
    price: 450,
    short_description: "A smooth instant coffee from Santé's special drinks line.",
    description:
      "Start your morning with Santé Fusion Coffee, an instant coffee mix in convenient sachets. Check the pack for the full ingredient list.",
    benefits: [
      "Instant — just add hot water",
      "Ten single-serve sachets",
      "Part of Santé's special drinks line",
    ],
    voice_script:
      "Love your morning coffee? Try Santé Fusion Coffee. It comes in ten easy sachets: just add hot water, stir, and enjoy a smooth cup any time of day. Please check the pack for the full ingredients." +
      DISCLAIMER,
    accent: "#7a4a2a",
    is_featured: true,
    sort_order: 5,
  },
  {
    slug: "boost-coffee",
    name: "Santé Boost Coffee",
    category: "drinks",
    size: "15 g × 10 sachets",
    price: 500,
    short_description: "An instant coffee mix for busy days.",
    description:
      "Santé Boost Coffee in ten sachets, made for busy mornings and long afternoons. Check the pack for the full ingredient list.",
    benefits: [
      "Instant — just add hot water",
      "Ten single-serve sachets",
      "Easy to bring to the office",
    ],
    voice_script:
      "This is Santé Boost Coffee, made for busy days. Each box has ten sachets, so you can bring one to work, to school, or anywhere you go. Just add hot water and enjoy. Please check the pack for the full ingredients." +
      DISCLAIMER,
    accent: "#5a3420",
    is_featured: false,
    sort_order: 6,
  },
  {
    slug: "beauty-collagen",
    name: "Santé Beauty Barley + Collagen Drink",
    category: "beauty",
    size: null,
    price: 1400,
    short_description: "A collagen drink from Santé's beauty line.",
    description:
      "A collagen drink mix from Santé Beauty, designed to fit into your daily self-care routine. Check the pack for serving directions.",
    benefits: [
      "Part of the Santé Beauty line",
      "Easy drink mix",
      "Fits your daily self-care routine",
    ],
    voice_script:
      "Say hello to Santé Beauty Collagen. It's a collagen drink mix from Santé's beauty line, made to fit easily into your daily self-care routine. Just follow the serving directions on the pack." +
      DISCLAIMER,
    accent: "#d0708a",
    is_featured: true,
    sort_order: 11,
  },
  {
    slug: "fit-n-trim",
    name: "Santé Fit N Trim",
    category: "drinks",
    size: "7 g × 10 sachets",
    price: 770,
    short_description: "A specialty drink in single sachets.",
    description:
      "Santé Fit N Trim specialty drink, in ten single-serve sachets. Pair it with a balanced diet and regular exercise.",
    benefits: [
      "Ten single-serve sachets",
      "Easy to prepare",
      "Best with a balanced diet and exercise",
    ],
    voice_script:
      "This is Santé Fit N Trim, a specialty drink that comes in ten easy sachets. Enjoy it as part of a balanced diet and an active lifestyle. Just follow the directions on the pack." +
      DISCLAIMER,
    accent: "#e08a2e",
    is_featured: false,
    sort_order: 8,
  },
  {
    slug: "moments-sanitary-napkin",
    name: "Moments Anion Day Pads",
    category: "essentials",
    size: "10 pads",
    price: 250,
    short_description: "Everyday comfort from Santé Essentials.",
    description: "Moments sanitary napkins for everyday comfort and confidence.",
    benefits: ["Ten pads per pack", "Designed for everyday comfort"],
    voice_script:
      "These are Moments Sanitary Napkins from Santé Essentials. Each pack has ten pads designed for everyday comfort, so you can go about your day with confidence.",
    accent: "#8f7ad1",
    is_featured: false,
    sort_order: 12,
  },
  {
    slug: "moments-anion-night-pad",
    name: "Moments Anion Night Pads",
    category: "essentials",
    size: "5 pads",
    price: 200,
    short_description: "Longer pads made for overnight use.",
    description: "Moments Anion Night Pads, made for overnight protection.",
    benefits: ["Five pads per pack", "Made for overnight use"],
    voice_script:
      "These are Moments Anion Night Pads from Santé Essentials. They're made for overnight use, so you can rest easy. Each pack has five pads.",
    accent: "#4d5fb3",
    is_featured: false,
    sort_order: 13,
  },
  {
    slug: "moments-pantyliners",
    name: "Moments Anion Pantyliners",
    category: "essentials",
    size: "30 pads",
    price: 300,
    short_description: "Light, everyday freshness.",
    description: "Moments pantyliners for light, everyday freshness.",
    benefits: ["Thirty liners per pack", "Light and comfortable"],
    voice_script:
      "These are Moments Pantyliners from Santé Essentials. Thirty light, comfortable liners for everyday freshness.",
    accent: "#b678c4",
    is_featured: false,
    sort_order: 14,
  },
  {
    slug: "sante-barley-sachets-10",
    name: "Santé Barley Powder, 10 Sachets",
    category: "barley",
    size: "3 g × 10 sachets",
    price: 740,
    short_description: "A smaller box of barley sachets with stevia.",
    description:
      "Ten single-serve sachets of certified organic New Zealand barley grass powder with stevia. For adults only; not intended for children, pregnant or lactating women.",
    benefits: ["Ten single-serve sachets", "Organic barley grass from New Zealand", "Sweetened with stevia", "Gluten-free"],
    voice_script:
      "This is Santé Barley Powder in a box of ten sachets. It's organic barley grass from New Zealand, with stevia. Mix one sachet into a glass of cold water, stir, and drink it right away. It's for adults only, and not for children, pregnant or lactating women." +
      DISCLAIMER,
    accent: "#2f9a3f",
    is_featured: true,
    sort_order: 4,
  },
  {
    slug: "choco-barley",
    name: "Santé Choco Barley",
    category: "drinks",
    size: "15 g × 10 sachets",
    price: 450,
    short_description: "A smooth and creamy chocolate drink mix with barley.",
    description:
      "A chocolate drink mix with organic New Zealand barley grass powder. Enjoy it hot or cold. May contain milk and milk proteins. Not recommended for pregnant or lactating women.",
    benefits: ["Smooth and creamy chocolate", "Enjoy it hot or iced", "With organic barley grass powder", "Ten single-serve sachets"],
    voice_script:
      "This is Santé Choco Barley, a smooth and creamy chocolate drink with barley grass from New Zealand. For a hot drink, add hot water to one sachet and stir. For a cold one, dissolve it in a little warm water, then add cold water. It may contain milk, and it's not recommended for pregnant or lactating women.",
    accent: "#a9713a",
    is_featured: true,
    sort_order: 7,
  },
  {
    slug: "daily-c-plus",
    name: "Santé Daily-C Plus",
    category: "essentials",
    size: "100 capsules",
    price: 1050,
    short_description: "Non-acidic vitamin C with zinc, in vegetable capsules.",
    description:
      "Ascorbic acid (as sodium ascorbate) 500 mg with zinc 10 mg, in vegetable capsules. This is a registered medicine: read the leaflet and follow the label or your doctor's advice. Keep out of reach of children.",
    benefits: ["500 mg vitamin C per capsule", "10 mg zinc per capsule", "Non-acidic (sodium ascorbate)", "100 vegetable capsules"],
    voice_script:
      "This is Santé Daily-C Plus. Each vegetable capsule has five hundred milligrams of non-acidic vitamin C and ten milligrams of zinc. There are one hundred capsules in a box. Please read the leaflet, and follow the label or your doctor's advice. Keep it out of reach of children.",
    accent: "#e8702a",
    is_featured: false,
    sort_order: 9,
  },
  {
    slug: "natureal-toothpaste",
    name: "Santé Naturéal Toothpaste, Fresh Mint",
    category: "essentials",
    size: "100 mL",
    price: 450,
    short_description: "Fresh mint toothpaste with barley, aloe vera and tea tree oil.",
    description:
      "A fresh mint toothpaste with barley, aloe vera, tea tree oil and chamomile extracts. SLS-free, paraben-free and fluoride-free.",
    benefits: ["Fresh mint flavour", "With barley, aloe vera and chamomile", "SLS-free and paraben-free", "Fluoride-free"],
    voice_script:
      "This is Santé Naturéal Toothpaste in fresh mint. It's made with barley, aloe vera, tea tree oil and chamomile extracts, and it has no SLS, parabens or fluoride. Brush after each meal, or at least twice a day.",
    accent: "#2f9a5f",
    is_featured: true,
    sort_order: 10,
  },
];

/** Not for sale yet. Delete a line here to bring that product back. */
const HIDDEN = new Set([
  "beauty-collagen",
  "moments-sanitary-napkin",
  "moments-anion-night-pad",
  "moments-pantyliners",
]);

export const SEED_PRODUCTS: Product[] = seeds.filter((s) => !HIDDEN.has(s.slug)).map((s) => ({
  ...s,
  id: s.slug,
  image_url: PRODUCT_PHOTOS[s.slug]?.[0].src ?? null,
  is_active: true,
})).sort((a, b) => a.sort_order - b.sort_order);
