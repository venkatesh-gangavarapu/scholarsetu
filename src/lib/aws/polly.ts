import {
  PollyClient,
  SynthesizeSpeechCommand,
  type Engine,
  type LanguageCode,
  type VoiceId,
} from "@aws-sdk/client-polly";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";

export interface PollyAudioResult {
  audioBuffer: Buffer;
  contentType: string;
  voiceId: string;
  engine: string;
  languageCode: string;
}

const MAX_SCRIPT_CHARS = 1400;

export async function synthesizeParentVoiceMp3(params: {
  text: string;
  language: "en" | "hi";
}): Promise<PollyAudioResult> {
  const region =
    process.env.POLLY_REGION ?? process.env.AWS_REGION ?? "ap-south-1";
  const safeText = params.text.trim().slice(0, MAX_SCRIPT_CHARS);

  const client = new PollyClient({
    region,
    credentials: fromNodeProviderChain(),
  });

  const languageCode: LanguageCode = params.language === "hi" ? "hi-IN" : "en-IN";

  // Prefer Kajal (Neural bilingual en-IN / hi-IN), gracefully fall back to Aditi (Standard bilingual)
  const attempts: Array<{ voiceId: VoiceId; engine: Engine }> = [
    { voiceId: "Kajal", engine: "neural" },
    { voiceId: "Aditi", engine: "standard" },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    try {
      const response = await client.send(
        new SynthesizeSpeechCommand({
          OutputFormat: "mp3",
          Text: safeText,
          TextType: "text",
          VoiceId: attempt.voiceId,
          Engine: attempt.engine,
          LanguageCode: languageCode,
        })
      );

      if (!response.AudioStream) {
        throw new Error("Empty Polly AudioStream");
      }

      const bytes = await response.AudioStream.transformToByteArray();
      return {
        audioBuffer: Buffer.from(bytes),
        contentType: response.ContentType ?? "audio/mpeg",
        voiceId: attempt.voiceId,
        engine: attempt.engine,
        languageCode,
      };
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Amazon Polly synthesis failed");
}
