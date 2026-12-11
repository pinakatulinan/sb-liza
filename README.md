# Santé Barley Reseller Shop

A responsive, animated e-commerce site for an independent Santé reseller. When a customer
taps any product, an **AI narrator** reads out what it is and what it's good for, with live
captions that light up word by word.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15** (App Router, TypeScript) | Fast pages, SEO, API routes built in, deploys to Vercel with no config |
| Styling | **Tailwind CSS v4** | Design tokens in one place (`src/app/globals.css`) |
| Animation | **Motion** (`motion/react`) + **Lenis** | Shared-element transitions, spring physics, buttery smooth scrolling |
| State | **Zustand** | Tiny cart store saved to localStorage; one global narrator |
| Database / auth / files | **Supabase** | Postgres with row-level security, admin login, storage for voice + photos |
| AI voice | **ElevenLabs** TTS → cached in Supabase Storage | Natural voice, and each script is paid for **once**, then served free from cache |
| Fallback voice | Browser Web Speech API | Site still talks even with no API key |
| Validation | **Zod** | Every order is checked and re-priced on the server |
| Hosting | **Vercel** | Push to GitHub → live |

## What's included

- **Home** — animated hero, best-sellers, "why barley", how-to-order steps
- **Shop** — category filters with a sliding pill, search, 3D tilt cards
- **Quick view** — tap a card: it expands into a modal *and* the narrator starts speaking
- **Product page** — full details, big "Hear about this product" button, captions
- **Cart drawer** — slide-in cart, free-delivery progress bar
- **Checkout** — no account needed; delivery or pickup; Cash, GCash or Maya
- **Order confirmation** — order number + GCash/Maya instructions
- **/admin dashboard** — live orders (new ones appear automatically), status updates,
  sales stats, and product editing: price, stock, best-seller, photo, and **what the narrator says**
- Respects "reduce motion" settings; large tap targets and captions for older customers

## Setup (about 20 minutes)

### 1. Install and run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open http://localhost:3000. The shop already works with built-in sample products and the
browser voice. Ordering needs step 2.

### 2. Supabase
1. Create a project at supabase.com.
2. **SQL Editor → New query** → paste all of `supabase/schema.sql` → **Run**.
   This creates tables, security rules, storage buckets and the 10 products.
3. **Project Settings → API** → copy the URL, `anon` key and `service_role` key into `.env.local`.
4. Make Mom an admin: **Authentication → Users → Add user** (email + password), then run:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'mom@example.com';
   ```
5. Sign in at `/admin`.

### 3. AI voice (ElevenLabs)
1. Create an account at elevenlabs.io → **API Keys** → create a key.
2. Pick a warm voice in the Voice Library, copy its **Voice ID**.
3. Set `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID`.
   `eleven_multilingual_v2` also handles Tagalog/Taglish scripts if you write them that way.

How it works: `/api/voice?slug=…` reads the script **from the database** (so nobody can
abuse your key with their own text), generates audio once, saves it to the `voice` bucket,
and redirects every later request to the saved file. Editing a script in `/admin` creates
a new recording automatically. 10 products ≈ 3,000 characters total — within the free tier.

### 4. Deploy to Vercel
1. Push this folder to a GitHub repo.
2. vercel.com → **Add New Project** → import the repo.
3. Paste every variable from `.env.local` into **Environment Variables** → **Deploy**.

## Before going live — checklist
- [ ] **Set real prices** in `/admin` (the seeded prices are placeholders)
- [ ] **Check every description and voice script against the product packaging**
- [ ] Upload real product photos: Supabase **Storage → product-images**, copy the public URL,
      paste it into the product's Photo URL in `/admin`
- [ ] Fill in shop name, Messenger link, phone and GCash details in the env variables
- [ ] Keep the FDA disclaimer (already in the footer and narration) — supplements in the PH
      can't make therapeutic claims
- [ ] Check what your Santé reseller agreement says about using product names and photos online

## Where to change things
| Want to change… | File |
|---|---|
| Colours, fonts, animation timing | `src/app/globals.css` |
| Home page sections | `src/app/page.tsx`, `src/components/home/*` |
| Delivery fee rules | `.env` + `src/lib/pricing.ts` |
| Narrator behaviour (voice choice, fallback) | `src/lib/voice.ts` |
| Product fallback data (before Supabase) | `src/lib/seed-products.ts` |

## Ideas for v2
- PayMongo for online GCash/card payments
- SMS/Messenger notification to Mom when an order comes in (Supabase database webhook)
- Generate voice scripts with an LLM from the product description, in English or Taglish
