import { createAmazonBedrock } from "@ai-sdk/amazon-bedrock";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";
import { generateText } from "ai";
import {
  buildDeterministicParentVoiceScript,
  buildDeterministicWhatsappCard,
} from "../i18n/translations";
import {
  LANGUAGE_META,
  type SchemeMatchResult,
  type SupportedLanguage,
} from "../schemes/types";

export interface GroundedExplanationResponse {
  source: "bedrock" | "bedrock-cached" | "deterministic-fallback";
  modelId: string;
  cacheHits?: number;
  plainLanguageSummary: string;
  whatIsUnknown: string;
  parentVoiceScript: string;
  whatsappCard: string;
  citations: Array<{ clauseRef: string; sourceUrl: string }>;
}

function getBedrockModel() {
  const region =
    process.env.BEDROCK_REGION ?? process.env.AWS_REGION ?? "ap-south-1";
  const modelId =
    process.env.BEDROCK_MODEL_ID ??
    process.env.AI_MODEL_ID ??
    "apac.amazon.nova-micro-v1:0";

  const provider = createAmazonBedrock({
    region,
    credentialProvider: fromNodeProviderChain(),
  });

  return { model: provider(modelId), modelId, region };
}

function buildFallbackExplanation(
  match: SchemeMatchResult,
  language: SupportedLanguage
): GroundedExplanationResponse {
  const metLabels = match.ruleEvaluations
    .filter((r) => r.status === "MET")
    .map((r) => r.label);
  const unknownLabels = match.ruleEvaluations
    .filter((r) => r.status === "NEEDS_INFO")
    .map((r) => r.label);
  const failedLabels = match.ruleEvaluations
    .filter((r) => r.status === "NOT_MET")
    .map((r) => r.label);

  let plainLanguageSummary: string;
  if (match.overallStatus === "LIKELY_ELIGIBLE") {
    plainLanguageSummary =
      language === "hi"
        ? `आपके उत्तरों के आधार पर आप ${match.scheme.shortName} के सभी ${match.totalRules} मुख्य नियमों (${metLabels.join("; ")}) को पूरा करते हैं। आधिकारिक NSP पोर्टल पर आवेदन करने से पहले अपने दस्तावेज़ों और NPCI बैंक सीडिंग की जांच करें।`
        : `Based strictly on our verified rule check, you meet all ${match.totalRules} eligibility rules for ${match.scheme.shortName} (${metLabels.join("; ")}). ${match.scheme.firstGenTip}`;
  } else if (match.overallStatus === "NEEDS_INFO") {
    plainLanguageSummary =
      language === "hi"
        ? `आपने ${match.scheme.shortName} के ${match.metCount}/${match.totalRules} नियम पूरे कर लिए हैं। अंतिम पात्रता जानने के लिए अभी ${match.needsInfoCount} जानकारी की पुष्टि करनी बाकी है।`
        : `You already satisfy ${match.metCount} of ${match.totalRules} rules for ${match.scheme.shortName}, with zero disqualifying blockers so far. Confirming the remaining ${match.needsInfoCount} item(s) will clarify whether you can claim ${match.scheme.annualBenefitLabel}.`;
  } else {
    plainLanguageSummary =
      language === "hi"
        ? `अभी ${match.scheme.shortName} के लिए ${match.notMetCount} अनिवार्य नियम (${failedLabels.join("; ")}) पूरे नहीं हो रहे हैं। ऊपर दिए गए 'संभावित रूप से योग्य' विकल्पों पर ध्यान दें।`
        : `Right now ${match.scheme.shortName} is blocked by ${match.notMetCount} fixed rule(s): ${failedLabels.join("; ")}. Focus first on schemes marked Likely Eligible, and keep this scheme in mind if your course stage or eligibility changes next year.`;
  }

  const whatIsUnknown =
    unknownLabels.length > 0
      ? language === "hi"
        ? `अभी पुष्टि बाकी है: ${unknownLabels.join(" | ")}`
        : `Still to confirm: ${unknownLabels.join(" | ")}`
      : language === "hi"
        ? "सभी प्रमुख पात्रता नियम जांच लिए गए हैं — अब केवल दस्तावेज़ सत्यापन (INO और NPCI) बाकी है।"
        : "All core eligibility criteria are answered — only official document verification, NPCI bank seeding, and INO sign-off remain.";

  const voiceLang: "en" | "hi" = language === "hi" ? "hi" : "en";

  return {
    source: "deterministic-fallback",
    modelId: "deterministic-rules-v1",
    plainLanguageSummary,
    whatIsUnknown,
    parentVoiceScript: buildDeterministicParentVoiceScript(match, voiceLang),
    whatsappCard: buildDeterministicWhatsappCard(match, language),
    citations: match.ruleEvaluations.map((r) => ({
      clauseRef: r.clauseRef,
      sourceUrl: r.sourceUrl,
    })),
  };
}

export async function generateGroundedExplanation(
  match: SchemeMatchResult,
  language: SupportedLanguage
): Promise<GroundedExplanationResponse> {
  const fallback = buildFallbackExplanation(match, language);

  // Skip Bedrock if explicitly disabled (e.g. offline CI tests)
  if (process.env.DISABLE_BEDROCK === "1") {
    return fallback;
  }

  const langInfo = LANGUAGE_META[language];
  const ruleFacts = match.ruleEvaluations
    .map(
      (r) =>
        `- [${r.status}] ${r.label} | Student: ${r.studentValueSummary} | Required: ${r.requiredSummary} | Evidence: ${r.evidenceNeeded} | Citation: ${r.clauseRef}`
    )
    .join("\n");

  const instructions = [
    "You are ScholarSetu, a calm, trustworthy scholarship co-pilot for first-generation Indian students.",
    "STRICT SAFETY RULE: Eligibility has ALREADY been decided by a deterministic rule engine.",
    "NEVER contradict the rule statuses provided below, NEVER invent new eligibility rules, NEVER promise guaranteed scholarship approval, and NEVER ask for Aadhaar numbers or sensitive personal data.",
    `Respond strictly as valid JSON with keys: "plainLanguageSummary" (2-3 simple sentences in ${langInfo.name}), "whatIsUnknown" (1-2 simple sentences in ${langInfo.name} explaining what still needs confirmation or document verification), and "parentVoiceScript" (a warm 55-75 word spoken script in ${language === "hi" ? "simple spoken Hindi (Devanagari)" : "simple Indian English"} addressed to a student's parents explaining the 3 practical steps: Tehsildar income certificate, bank NPCI DBT seeding, and matching name spelling + INO submission).`,
    "Do not wrap JSON in markdown code fences.",
  ].join("\n");

  const prompt = [
    `Scheme: ${match.scheme.name} (${match.scheme.ministry})`,
    `Overall deterministic verdict: ${match.overallStatus}`,
    `Estimated benefit: ${match.scheme.annualBenefitLabel}`,
    `First-gen context: ${match.scheme.firstGenTip}`,
    `Rule-by-rule verified evaluation:`,
    ruleFacts,
    `Top rejection traps: ${match.scheme.rejectionTraps.join(" | ")}`,
  ].join("\n");

  try {
    const { model, modelId } = getBedrockModel();
    const { text } = await generateText({
      model,
      instructions,
      prompt,
      temperature: 0.2,
      maxOutputTokens: 650,
    });

    const cleaned = text
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    const parsed = JSON.parse(cleaned) as Partial<{
      plainLanguageSummary: string;
      whatIsUnknown: string;
      parentVoiceScript: string;
    }>;

    if (
      typeof parsed.plainLanguageSummary === "string" &&
      parsed.plainLanguageSummary.length > 20
    ) {
      return {
        source: "bedrock",
        modelId,
        plainLanguageSummary: parsed.plainLanguageSummary.trim(),
        whatIsUnknown:
          typeof parsed.whatIsUnknown === "string" &&
          parsed.whatIsUnknown.trim().length > 5
            ? parsed.whatIsUnknown.trim()
            : fallback.whatIsUnknown,
        parentVoiceScript:
          typeof parsed.parentVoiceScript === "string" &&
          parsed.parentVoiceScript.trim().length > 30
            ? parsed.parentVoiceScript.trim()
            : fallback.parentVoiceScript,
        whatsappCard: fallback.whatsappCard,
        citations: fallback.citations,
      };
    }

    return fallback;
  } catch (err) {
    console.warn("[ScholarSetu Bedrock fallback]", err instanceof Error ? err.message : err);
    return fallback;
  }
}
