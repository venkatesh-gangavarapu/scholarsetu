import { NextResponse } from "next/server";
import { z } from "zod";
import { generateGroundedExplanation } from "@/lib/aws/bedrock";
import { getSchemeBySlug } from "@/lib/schemes/catalog";
import { evaluateScheme } from "@/lib/schemes/engine";
import type { StudentProfile, SupportedLanguage } from "@/lib/schemes/types";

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

export async function POST(request: Request) {
  try {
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
    const explanation = await generateGroundedExplanation(match, language);

    return NextResponse.json({ match, explanation });
  } catch (err) {
    console.error("[/api/explain]", err);
    return NextResponse.json(
      { error: "Unable to generate grounded explanation right now." },
      { status: 500 }
    );
  }
}
