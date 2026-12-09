import type { DemoPersona } from "./types";

export const DEMO_PERSONAS: DemoPersona[] = [
  {
    id: "asha-maharashtra",
    name: "Asha · 1st-yr B.Tech (Maharashtra)",
    tagline: "Girl · OBC · ₹1.8L/yr · 84% in Class 12",
    story:
      "First in her family to enter engineering college. Unsure whether her institute is on the notified Top Class list — shows Matched, Needs Info, and Not Met rules together.",
    profile: {
      educationStage: "ug_first_year",
      annualFamilyIncome: 180000,
      category: "obc",
      gender: "female",
      domicileState: "Maharashtra",
      courseStream: "technical_aicte",
      class12Percentile80Plus: "yes",
      isNotifiedTopInstitution: "unsure",
      hasBenchmarkDisability: "no",
      isOrphanOrCovidOrMartyrWard: "no",
      hasAnotherCentralScholarship: "no",
      preferredLanguage: "hi",
    },
  },
  {
    id: "rohan-assam",
    name: "Rohan · 1st-yr B.Sc. (Assam)",
    tagline: "North East · General · ₹2.2L/yr · Studying in Delhi",
    story:
      "First-gen student from Assam studying B.Sc. outside the North East. Qualifies for UGC Ishan Uday (₹8,000/mo) and PM-USP CSSS — needs help picking the higher-value scheme.",
    profile: {
      educationStage: "ug_first_year",
      annualFamilyIncome: 220000,
      category: "general",
      gender: "male",
      domicileState: "Assam",
      courseStream: "general_ug",
      class12Percentile80Plus: "yes",
      isNotifiedTopInstitution: "no",
      hasBenchmarkDisability: "no",
      isOrphanOrCovidOrMartyrWard: "no",
      hasAnotherCentralScholarship: "no",
      preferredLanguage: "en",
    },
  },
  {
    id: "kavita-up",
    name: "Kavita · Class 11 (Uttar Pradesh)",
    tagline: "SC · ₹1.6L/yr · Government Inter College",
    story:
      "Class 11 student preparing her very first NSP application with her father. Matches Post-Matric SC and needs a Hindi voice walkthrough for Tehsildar income certificate & NPCI bank seeding.",
    profile: {
      educationStage: "class_11_12",
      annualFamilyIncome: 160000,
      category: "sc",
      gender: "female",
      domicileState: "Uttar Pradesh",
      courseStream: "school_11_12",
      class12Percentile80Plus: "no",
      isNotifiedTopInstitution: "no",
      hasBenchmarkDisability: "no",
      isOrphanOrCovidOrMartyrWard: "no",
      hasAnotherCentralScholarship: "no",
      preferredLanguage: "hi",
    },
  },
];
