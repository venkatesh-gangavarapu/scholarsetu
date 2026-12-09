import { NextResponse } from "next/server";
import { z } from "zod";
import { synthesizeParentVoiceMp3 } from "@/lib/aws/polly";
import { buildDeterministicParentVoiceScript } from "@/lib/i18n/translations";
import { getSchemeBySlug } from "@/lib/schemes/catalog";
import { evaluateScheme } from "@/lib/schemes/engine";
import { EMPTY_PROFILE } from "@/lib/schemes/types";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

/**
 * Security-hardened Parent Voice API:
 * Never accepts arbitrary client text (prevents open TTS abuse).
 * Only synthesizes server-generated parent briefs for our 10 curated NSP schemes
 * in supported Amazon Polly Indian voices (hi-IN / en-IN) = 20 bounded clips max.
 */
const VoiceRequestSchema = z.object({
  schemeSlug: z.string().min(2).max(80),
  language: z.enum(["en", "hi"]),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit({
      key: `voice:${ip}`,
      maxRequests: 15,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many audio requests. Please wait a moment and retry." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json();
    const parsed = VoiceRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            "Invalid voice request. Provide a verified schemeSlug and supported language ('hi' or 'en').",
        },
        { status: 400 }
      );
    }

    const scheme = getSchemeBySlug(parsed.data.schemeSlug);
    if (!scheme) {
      return NextResponse.json(
        { error: "Unknown scholarship scheme slug." },
        { status: 404 }
      );
    }

    // Generate script strictly server-side from verified scheme metadata
    const match = evaluateScheme(EMPTY_PROFILE, scheme);
    const scriptText = buildDeterministicParentVoiceScript(
      match,
      parsed.data.language
    );

    const result = await synthesizeParentVoiceMp3({
      text: scriptText,
      language: parsed.data.language,
    });

    const slugSafe = scheme.slug.replace(/[^a-z0-9-]/gi, "");

    return new NextResponse(new Uint8Array(result.audioBuffer), {
      status: 200,
      headers: {
        "Content-Type": result.contentType,
        "Content-Disposition": `inline; filename="scholarsetu-${slugSafe}-${parsed.data.language}.mp3"`,
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
        "X-Polly-Voice": result.voiceId,
        "X-Polly-Engine": result.engine,
        "X-Polly-Language": result.languageCode,
        "X-ScholarSetu-Script-Source": "server-curated-bounded",
      },
    });
  } catch (err) {
    console.warn(
      "[/api/voice Polly unavailable]",
      err instanceof Error ? err.message : err
    );
    return NextResponse.json(
      {
        error:
          "Amazon Polly audio synthesis is unavailable in this environment. Use your device's built-in speech playback or WhatsApp card below.",
        fallback: "web-speech",
      },
      { status: 503 }
    );
  }
}
