export type SupportedLanguage = "en" | "hi" | "mr" | "ta" | "te" | "bn";

export type EducationStage =
  | "class_11_12"
  | "ug_first_year"
  | "diploma_first_year"
  | "other";

export type SocialCategory =
  | "general"
  | "ews"
  | "obc"
  | "ebc_dnt"
  | "sc"
  | "st"
  | "minority"
  | "unsure";

export type GenderOption = "female" | "male" | "other" | "prefer_not_to_say";

export type CourseStream =
  | "school_11_12"
  | "technical_aicte"
  | "general_ug"
  | "other";

export type TriAnswer = "yes" | "no" | "unsure";

export interface StudentProfile {
  educationStage: EducationStage | null;
  annualFamilyIncome: number | null; // Annual family income in INR
  category: SocialCategory | null;
  gender: GenderOption | null;
  domicileState: string | null;
  courseStream: CourseStream | null;
  class12Percentile80Plus: TriAnswer;
  isNotifiedTopInstitution: TriAnswer;
  hasBenchmarkDisability: TriAnswer;
  isOrphanOrCovidOrMartyrWard: TriAnswer;
  hasAnotherCentralScholarship: TriAnswer;
  preferredLanguage: SupportedLanguage;
}

export type RuleStatus = "MET" | "NEEDS_INFO" | "NOT_MET";

export type OverallMatchStatus =
  | "LIKELY_ELIGIBLE"
  | "NEEDS_INFO"
  | "NOT_ELIGIBLE";

export type RuleOperator =
  | "max_income"
  | "in_list"
  | "equals_yes"
  | "equals_no"
  | "in_ner_states";

export interface SchemeRuleDefinition {
  id: string;
  fieldKey: keyof StudentProfile;
  operator: RuleOperator;
  expectedValue: string | number | string[];
  label: string;
  requiredSummary: string;
  whyItMatters: string;
  clauseRef: string;
  sourceUrl: string;
  evidenceNeeded: string;
  unlockQuestion: string;
}

export interface SchemeDocumentItem {
  id: string;
  title: string;
  issuingAuthority: string;
  whyNeeded: string;
  commonTrap: string;
  cscOrPortalTip: string;
  mandatory: boolean;
}

export interface VerifiedScheme {
  slug: string;
  name: string;
  shortName: string;
  ministry: string;
  portalName: string;
  officialUrl: string;
  applyUrl: string;
  lastVerifiedAt: string;
  academicCycle: string;
  annualBenefitLabel: string;
  estimatedAnnualValueInr: number;
  summary: string;
  firstGenTip: string;
  rules: SchemeRuleDefinition[];
  documents: SchemeDocumentItem[];
  rejectionTraps: string[];
}

export interface RuleEvaluation {
  ruleId: string;
  fieldKey: keyof StudentProfile;
  label: string;
  status: RuleStatus;
  studentValueSummary: string;
  requiredSummary: string;
  whyItMatters: string;
  clauseRef: string;
  sourceUrl: string;
  evidenceNeeded: string;
  unlockQuestion: string;
}

export interface SchemeMatchResult {
  scheme: VerifiedScheme;
  overallStatus: OverallMatchStatus;
  metCount: number;
  needsInfoCount: number;
  notMetCount: number;
  totalRules: number;
  estimatedAnnualValueInr: number;
  ruleEvaluations: RuleEvaluation[];
  missingFields: Array<{
    fieldKey: keyof StudentProfile;
    question: string;
    ruleLabel: string;
  }>;
}

export interface DemoPersona {
  id: string;
  name: string;
  tagline: string;
  story: string;
  profile: StudentProfile;
}

export const NORTH_EAST_STATES = [
  "Arunachal Pradesh",
  "Assam",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Sikkim",
  "Tripura",
] as const;

export const INDIAN_STATES_AND_UTS = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi (NCT)",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu & Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Other UT (Chandigarh / Andaman / Lakshadweep / DNHDD)",
] as const;

export const LANGUAGE_META: Record<
  SupportedLanguage,
  {
    name: string;
    nativeLabel: string;
    pollySupported: boolean;
    pollyVoice?: "Kajal" | "Aditi";
    pollyLanguageCode?: "en-IN" | "hi-IN";
    speechLocale: string;
  }
> = {
  en: {
    name: "English (India)",
    nativeLabel: "English",
    pollySupported: true,
    pollyVoice: "Kajal",
    pollyLanguageCode: "en-IN",
    speechLocale: "en-IN",
  },
  hi: {
    name: "Hindi",
    nativeLabel: "हिन्दी",
    pollySupported: true,
    pollyVoice: "Kajal",
    pollyLanguageCode: "hi-IN",
    speechLocale: "hi-IN",
  },
  mr: {
    name: "Marathi",
    nativeLabel: "मराठी",
    pollySupported: false,
    speechLocale: "mr-IN",
  },
  ta: {
    name: "Tamil",
    nativeLabel: "தமிழ்",
    pollySupported: false,
    speechLocale: "ta-IN",
  },
  te: {
    name: "Telugu",
    nativeLabel: "తెలుగు",
    pollySupported: false,
    speechLocale: "te-IN",
  },
  bn: {
    name: "Bengali",
    nativeLabel: "বাংলা",
    pollySupported: false,
    speechLocale: "bn-IN",
  },
};

export const EMPTY_PROFILE: StudentProfile = {
  educationStage: null,
  annualFamilyIncome: null,
  category: null,
  gender: null,
  domicileState: null,
  courseStream: null,
  class12Percentile80Plus: "unsure",
  isNotifiedTopInstitution: "unsure",
  hasBenchmarkDisability: "no",
  isOrphanOrCovidOrMartyrWard: "no",
  hasAnotherCentralScholarship: "no",
  preferredLanguage: "en",
};
