import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerAdminBackend } from "@/lib/amplify/server-admin";
import {
  generateGroundedExplanation,
  type GroundedExplanationResponse,
} from "@/lib/aws/bedrock";
import { buildDeterministicWhatsappCard } from "@/lib/i18n/translations";
import { getSchemeBySlug } from "@/lib/schemes/catalog";
import { evaluateScheme } from "@/lib/schemes/engine";
import type {
  SchemeMatchResult,
  StudentProfile,
  SupportedLanguage,
} from "@/lib/schemes/types";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const ProfileSchema = z.object({
  educationStage: z
    .enum(["class_11_12", "ug_first_year", "diploma_first_year", "other"])
    .nullable(),
  annualFamilyIncome: z.number().min(0).max(50000000).nullable(),
  category: z
    .enum([
      "general",
      "ews",
      "obc",
      "ebc_dnt",
      "sc",
      "st",
      "minority",
      "unsure",
    ])
    .nullable(),
  gender: z.enum(["female", "male", "other", "prefer_not_to_say"]).nullable(),
  domicileState: z.string().max(80).nullable(),
  courseStream: z
    .enum(["school_11_12", "technical_aicte", "general_ug", "other"])
    .nullable(),
  class12Percentile80Plus: z.enum(["yes", "no", "unsure"]),
  isNotifiedTopInstitution: z.enum(["yes", "no", "unsure"]),
  hasBenchmarkDisability: z.enum(["yes", "no", "unsure"]),
  isOrphanOrCovidOrMartyrWard: z.enum(["yes", "no", "unsure"]),
  hasAnotherCentralScholarship: z.enum(["yes", "no", "unsure"]),
  preferredLanguage: z.enum(["en", "hi", "mr", "ta", "te", "bn"]),
});

const ExplainRequestSchema = z.object({
  schemeSlug: z.string().min(2).max(80),
  language: z.enum(["en", "hi", "mr", "ta", "te", "bn"]).optional(),
  profile: ProfileSchema,
});

function buildDeterministicCacheKey(
  match: SchemeMatchResult,
  language: SupportedLanguage
): string {
  const ruleSignature = match.ruleEvaluations
    .map((r) => `${r.ruleId}:${r.status}`)
    .join("|");
  const raw = `v1|${match.scheme.slug}|${match.overallStatus}|${language}|${ruleSignature}`;
  return createHash("sha256").update(raw).digest("hex").slice(0, 48);
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit({
      key: `explain:${ip}`,
      maxRequests: 25,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many explanation requests. Please wait a moment and retry." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json();
    const parsed = ExplainRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const scheme = getSchemeBySlug(parsed.data.schemeSlug);
    if (!scheme) {
      return NextResponse.json({ error: "Scheme not found" }, { status: 404 });
    }

    const profile: StudentProfile = parsed.data.profile;
    const language: SupportedLanguage =
      parsed.data.language ?? profile.preferredLanguage ?? "en";

    // Always evaluate deterministically server-side — never trust client verdict
    const match = evaluateScheme(profile, scheme);
    const cacheKey = buildDeterministicCacheKey(match, language);

    // 1. Check Amplify PostgreSQL 17 explanation_cache via SigV4 admin client
    const adminBackend = getServerAdminBackend();
    if (adminBackend) {
      try {
        const { data: cached } = await adminBackend
          .from("explanation_cache")
          .select(
            "model_id, plain_language_summary, what_is_unknown, parent_voice_script, hit_count"
          )
          .eq("cache_key", cacheKey)
          .maybeSingle();

        if (cached && typeof cached.plain_language_summary === "string") {
          const nextHitCount = Number(cached.hit_count ?? 1) + 1;
          void adminBackend
            .from("explanation_cache")
            .update({
              hit_count: nextHitCount,
              last_hit_at: new Date().toISOString(),
            })
            .eq("cache_key", cacheKey);

          const cachedExplanation: GroundedExplanationResponse = {
            source: "bedrock-cached",
            modelId: String(cached.model_id ?? "apac.amazon.nova-micro-v1:0"),
            cacheHits: nextHitCount,
            plainLanguageSummary: cached.plain_language_summary,
            whatIsUnknown: String(cached.what_is_unknown ?? ""),
            parentVoiceScript: String(cached.parent_voice_script ?? ""),
            whatsappCard: buildDeterministicWhatsappCard(match, language),
            citations: match.ruleEvaluations.map((r) => ({
              clauseRef: r.clauseRef,
              sourceUrl: r.sourceUrl,
            })),
          };

          return NextResponse.json(
            { match, explanation: cachedExplanation },
            { headers: { "X-ScholarSetu-Cache": "HIT" } }
          );
        }
      } catch (cacheErr) {
        console.warn(
          "[/api/explain cache read skipped]",
          cacheErr instanceof Error ? cacheErr.message : cacheErr
        );
      }
    }

    // 2. Cache miss: invoke Amazon Bedrock grounded strictly in deterministic clauses
    const explanation = await generateGroundedExplanation(match, language);

    // 3. Persist genuine Bedrock explanations to Amplify Postgres 17 via SigV4
    if (adminBackend && explanation.source === "bedrock") {
      try {
        await adminBackend.from("explanation_cache").upsert(
          {
            cache_key: cacheKey,
            scheme_slug: match.scheme.slug,
            language,
            overall_status: match.overallStatus,
            model_id: explanation.modelId,
            plain_language_summary: explanation.plainLanguageSummary,
            what_is_unknown: explanation.whatIsUnknown,
            parent_voice_script: explanation.parentVoiceScript,
            hit_count: 1,
            last_hit_at: new Date().toISOString(),
          },
          { onConflict: "cache_key" }
        );
      } catch (cacheWriteErr) {
        console.warn(
          "[/api/explain cache write skipped]",
          cacheWriteErr instanceof Error ? cacheWriteErr.message : cacheWriteErr
        );
      }
    }

    return NextResponse.json(
      { match, explanation },
      { headers: { "X-ScholarSetu-Cache": "MISS" } }
    );
  } catch (err) {
    console.error("[/api/explain]", err);
    return NextResponse.json(
      { error: "Unable to generate grounded explanation right now." },
      { status: 500 }
    );
  }
}
