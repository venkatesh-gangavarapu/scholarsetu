import { VERIFIED_SCHEMES } from "./catalog";
import {
  NORTH_EAST_STATES,
  type OverallMatchStatus,
  type RuleEvaluation,
  type RuleStatus,
  type SchemeMatchResult,
  type SchemeRuleDefinition,
  type StudentProfile,
  type VerifiedScheme,
} from "./types";

function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function summarizeStudentField(
  profile: StudentProfile,
  fieldKey: keyof StudentProfile
): string {
  const val = profile[fieldKey];
  if (val === null || val === undefined || val === "") {
    return "Not answered yet";
  }
  switch (fieldKey) {
    case "annualFamilyIncome":
      return typeof val === "number" ? `${formatInr(val)} / year` : "Not answered yet";
    case "educationStage": {
      const map: Record<string, string> = {
        class_11_12: "Class 11 or 12",
        ug_first_year: "1st-year Undergraduate Degree",
        diploma_first_year: "1st-year Polytechnic / Technical Diploma",
        other: "Other education stage",
      };
      return map[String(val)] ?? String(val);
    }
    case "category": {
      const map: Record<string, string> = {
        general: "General",
        ews: "General (EWS)",
        obc: "OBC",
        ebc_dnt: "EBC / DNT",
        sc: "Scheduled Caste (SC)",
        st: "Scheduled Tribe (ST)",
        minority: "Minority",
        unsure: "Not sure yet",
      };
      return map[String(val)] ?? String(val);
    }
    case "gender": {
      const map: Record<string, string> = {
        female: "Female",
        male: "Male",
        other: "Other",
        prefer_not_to_say: "Prefer not to say",
      };
      return map[String(val)] ?? String(val);
    }
    case "courseStream": {
      const map: Record<string, string> = {
        school_11_12: "School (Class 11–12)",
        technical_aicte: "AICTE Technical Degree / Diploma",
        general_ug: "General UG (B.A. / B.Sc. / B.Com / etc.)",
        other: "Other course",
      };
      return map[String(val)] ?? String(val);
    }
    case "class12Percentile80Plus":
    case "isNotifiedTopInstitution":
    case "hasBenchmarkDisability":
    case "isOrphanOrCovidOrMartyrWard":
    case "hasAnotherCentralScholarship": {
      if (val === "yes") return "Yes";
      if (val === "no") return "No";
      return "Not sure yet";
    }
    default:
      return String(val);
  }
}

export function evaluateRule(
  profile: StudentProfile,
  rule: SchemeRuleDefinition
): RuleEvaluation {
  const rawValue = profile[rule.fieldKey];
  let status: RuleStatus = "NEEDS_INFO";

  switch (rule.operator) {
    case "max_income": {
      if (typeof rawValue !== "number" || Number.isNaN(rawValue)) {
        status = "NEEDS_INFO";
      } else {
        const cap = Number(rule.expectedValue);
        status = rawValue <= cap ? "MET" : "NOT_MET";
      }
      break;
    }
    case "in_list": {
      if (
        rawValue === null ||
        rawValue === undefined ||
        rawValue === "unsure" ||
        rawValue === "prefer_not_to_say"
      ) {
        status = "NEEDS_INFO";
      } else {
        const allowed = Array.isArray(rule.expectedValue)
          ? rule.expectedValue
          : [String(rule.expectedValue)];
        status = allowed.includes(String(rawValue)) ? "MET" : "NOT_MET";
      }
      break;
    }
    case "in_ner_states": {
      if (!rawValue || typeof rawValue !== "string") {
        status = "NEEDS_INFO";
      } else {
        status = (NORTH_EAST_STATES as readonly string[]).includes(rawValue)
          ? "MET"
          : "NOT_MET";
      }
      break;
    }
    case "equals_yes": {
      if (rawValue === "yes") {
        status = "MET";
      } else if (rawValue === "no") {
        status = "NOT_MET";
      } else {
        status = "NEEDS_INFO";
      }
      break;
    }
    case "equals_no": {
      if (rawValue === "no") {
        status = "MET";
      } else if (rawValue === "yes") {
        status = "NOT_MET";
      } else {
        status = "NEEDS_INFO";
      }
      break;
    }
  }

  return {
    ruleId: rule.id,
    fieldKey: rule.fieldKey,
    label: rule.label,
    status,
    studentValueSummary: summarizeStudentField(profile, rule.fieldKey),
    requiredSummary: rule.requiredSummary,
    whyItMatters: rule.whyItMatters,
    clauseRef: rule.clauseRef,
    sourceUrl: rule.sourceUrl,
    evidenceNeeded: rule.evidenceNeeded,
    unlockQuestion: rule.unlockQuestion,
  };
}

export function evaluateScheme(
  profile: StudentProfile,
  scheme: VerifiedScheme
): SchemeMatchResult {
  const ruleEvaluations = scheme.rules.map((rule) => evaluateRule(profile, rule));
  const metCount = ruleEvaluations.filter((r) => r.status === "MET").length;
  const needsInfoCount = ruleEvaluations.filter(
    (r) => r.status === "NEEDS_INFO"
  ).length;
  const notMetCount = ruleEvaluations.filter((r) => r.status === "NOT_MET").length;

  let overallStatus: OverallMatchStatus;
  if (notMetCount > 0) {
    overallStatus = "NOT_ELIGIBLE";
  } else if (needsInfoCount > 0) {
    overallStatus = "NEEDS_INFO";
  } else {
    overallStatus = "LIKELY_ELIGIBLE";
  }

  const missingFields = ruleEvaluations
    .filter((r) => r.status === "NEEDS_INFO")
    .map((r) => ({
      fieldKey: r.fieldKey,
      question: r.unlockQuestion,
      ruleLabel: r.label,
    }));

  return {
    scheme,
    overallStatus,
    metCount,
    needsInfoCount,
    notMetCount,
    totalRules: ruleEvaluations.length,
    estimatedAnnualValueInr: scheme.estimatedAnnualValueInr,
    ruleEvaluations,
    missingFields,
  };
}

const STATUS_PRIORITY: Record<OverallMatchStatus, number> = {
  LIKELY_ELIGIBLE: 0,
  NEEDS_INFO: 1,
  NOT_ELIGIBLE: 2,
};

export interface EvaluationSummary {
  results: SchemeMatchResult[];
  likelyEligible: SchemeMatchResult[];
  needsInfo: SchemeMatchResult[];
  notEligible: SchemeMatchResult[];
  highestSingleSchemeValueInr: number;
  unlockableValueInr: number;
  topUnlockQuestions: Array<{
    fieldKey: keyof StudentProfile;
    question: string;
    unlocksSchemeCount: number;
    maxUnlockValueInr: number;
  }>;
}

export function evaluateAllSchemes(
  profile: StudentProfile,
  schemes: VerifiedScheme[] = VERIFIED_SCHEMES
): EvaluationSummary {
  const results = schemes
    .map((scheme) => evaluateScheme(profile, scheme))
    .sort((a, b) => {
      const statusDiff =
        STATUS_PRIORITY[a.overallStatus] - STATUS_PRIORITY[b.overallStatus];
      if (statusDiff !== 0) return statusDiff;
      return b.estimatedAnnualValueInr - a.estimatedAnnualValueInr;
    });

  const likelyEligible = results.filter(
    (r) => r.overallStatus === "LIKELY_ELIGIBLE"
  );
  const needsInfo = results.filter((r) => r.overallStatus === "NEEDS_INFO");
  const notEligible = results.filter((r) => r.overallStatus === "NOT_ELIGIBLE");

  const highestSingleSchemeValueInr = likelyEligible.reduce(
    (max, item) => Math.max(max, item.estimatedAnnualValueInr),
    0
  );

  const unlockableValueInr = needsInfo.reduce(
    (max, item) => Math.max(max, item.estimatedAnnualValueInr),
    0
  );

  // Aggregate unique unanswered questions across NEEDS_INFO schemes
  const questionMap = new Map<
    keyof StudentProfile,
    { question: string; count: number; maxValue: number }
  >();
  for (const item of needsInfo) {
    for (const missing of item.missingFields) {
      const existing = questionMap.get(missing.fieldKey);
      if (existing) {
        existing.count += 1;
        existing.maxValue = Math.max(
          existing.maxValue,
          item.estimatedAnnualValueInr
        );
      } else {
        questionMap.set(missing.fieldKey, {
          question: missing.question,
          count: 1,
          maxValue: item.estimatedAnnualValueInr,
        });
      }
    }
  }

  const topUnlockQuestions = Array.from(questionMap.entries())
    .map(([fieldKey, info]) => ({
      fieldKey,
      question: info.question,
      unlocksSchemeCount: info.count,
      maxUnlockValueInr: info.maxValue,
    }))
    .sort(
      (a, b) =>
        b.unlocksSchemeCount - a.unlocksSchemeCount ||
        b.maxUnlockValueInr - a.maxUnlockValueInr
    );

  return {
    results,
    likelyEligible,
    needsInfo,
    notEligible,
    highestSingleSchemeValueInr,
    unlockableValueInr,
    topUnlockQuestions,
  };
}
