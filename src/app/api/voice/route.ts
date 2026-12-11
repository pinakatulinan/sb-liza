import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getProductBySlug } from "@/lib/products";
import { getAdminClient } from "@/lib/supabase/server";
import { VOICE_RECORDINGS } from "@/lib/voice-recordings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKET = "voice";

/**
 * GET /api/voice?slug=<product-slug>
 *
 * Returns the narration mp3 for a product. The text always comes from the
 * database (never from the request), so nobody can use your ElevenLabs key
 * to read arbitrary text.
 *
 * Each script is generated ONCE, saved to Supabase Storage, and every later
 * request is redirected to the cached file. Editing a product's voice script
 * in /admin changes the hash, so a fresh recording is made automatically.
 *
 * Without ElevenLabs it plays the ready-made recording in /public/voice. If the
 * script has no recording it responds 503 and the browser's own voice is used.
 */
export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug")?.slice(0, 120);
  if (!slug) return NextResponse.json({ error: "missing slug" }, { status: 400 });

  const product = await getProductBySlug(slug);
  if (!product || !product.voice_script.trim()) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  const modelId = process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2";
  if (!apiKey || !voiceId) {
    // No ElevenLabs: use the recording made for this exact script, if any.
    const scriptHash = createHash("sha1").update(product.voice_script).digest("hex").slice(0, 12);
    if (VOICE_RECORDINGS[slug] === scriptHash) return redirectTo(`/voice/${slug}-${scriptHash}.mp3`);
    return NextResponse.json({ error: "tts_not_configured" }, { status: 503 });
  }

  const hash = createHash("sha1")
    .update(`${product.voice_script}|${voiceId}|${modelId}`)
    .digest("hex")
    .slice(0, 12);
  const fileName = `${slug}-${hash}.mp3`;

  const storage = getAdminClient()?.storage.from(BUCKET);

  // 1. Serve from cache if we already recorded this exact script.
  if (storage) {
    const { data: files } = await storage.list("", { search: fileName, limit: 1 });
    if (files?.some((f) => f.name === fileName)) {
      return redirectTo(storage.getPublicUrl(fileName).data.publicUrl);
    }
  }

  // 2. Otherwise generate it with ElevenLabs.
  const tts = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: product.voice_script,
        model_id: modelId,
        voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.25 },
      }),
    },
  );

  if (!tts.ok) {
    console.error("[voice] ElevenLabs error", tts.status, await tts.text());
    return NextResponse.json({ error: "tts_failed" }, { status: 502 });
  }

  const audio = Buffer.from(await tts.arrayBuffer());

  // 3. Save for next time, then serve.
  if (storage) {
    const { error } = await storage.upload(fileName, audio, {
      contentType: "audio/mpeg",
      cacheControl: "31536000",
      upsert: true,
    });
    if (!error) return redirectTo(storage.getPublicUrl(fileName).data.publicUrl);
    console.error("[voice] cache upload failed:", error.message);
  }

  return new NextResponse(new Uint8Array(audio), {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=3600" },
  });
}

function redirectTo(url: string) {
  // Plain Response: NextResponse.redirect() rejects relative URLs.
  return new Response(null, {
    status: 302,
    headers: { Location: url, "Cache-Control": "public, max-age=300" },
  });
}
