import { NextResponse } from "next/server";
import { z } from "zod";
import { synthesizeParentVoiceMp3 } from "@/lib/aws/polly";

const VoiceRequestSchema = z.object({
  text: z.string().min(10).max(1400),
  language: z.enum(["en", "hi"]),
  schemeSlug: z.string().max(80).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = VoiceRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid voice request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await synthesizeParentVoiceMp3({
      text: parsed.data.text,
      language: parsed.data.language,
    });

    const slugSafe = (parsed.data.schemeSlug ?? "scholarship").replace(
      /[^a-z0-9-]/gi,
      ""
    );

    return new NextResponse(new Uint8Array(result.audioBuffer), {
      status: 200,
      headers: {
        "Content-Type": result.contentType,
        "Content-Disposition": `inline; filename="scholarsetu-${slugSafe}-${parsed.data.language}.mp3"`,
        "Cache-Control": "public, max-age=3600",
        "X-Polly-Voice": result.voiceId,
        "X-Polly-Engine": result.engine,
        "X-Polly-Language": result.languageCode,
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
