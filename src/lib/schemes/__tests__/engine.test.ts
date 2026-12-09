import { describe, expect, it } from "vitest";
import { VERIFIED_SCHEMES } from "../catalog";
import { evaluateAllSchemes } from "../engine";
import { DEMO_PERSONAS } from "../personas";
import { EMPTY_PROFILE, type StudentProfile } from "../types";

describe("Deterministic Tri-State Scholarship Rule Engine", () => {
  it("contains 10 carefully verified NSP/AICTE schemes with citations", () => {
    expect(VERIFIED_SCHEMES).toHaveLength(10);
    for (const scheme of VERIFIED_SCHEMES) {
      expect(scheme.rules.length).toBeGreaterThanOrEqual(4);
      expect(scheme.documents.length).toBeGreaterThanOrEqual(5);
      expect(scheme.officialUrl).toMatch(/^https:\/\//);
      for (const rule of scheme.rules) {
        expect(rule.clauseRef.length).toBeGreaterThan(5);
        expect(rule.sourceUrl).toMatch(/^https:\/\//);
      }
    }
  });

  it("evaluates Asha (Maharashtra Girl, OBC, 1st-yr Tech UG) with Likely Eligible + Needs Info + Not Eligible", () => {
    const asha = DEMO_PERSONAS.find((p) => p.id === "asha-maharashtra")!;
    const summary = evaluateAllSchemes(asha.profile);

    const eligibleSlugs = summary.likelyEligible.map((r) => r.scheme.slug);
    const needsInfoSlugs = summary.needsInfo.map((r) => r.scheme.slug);

    expect(eligibleSlugs).toContain("aicte-pragati-girls");
    expect(eligibleSlugs).toContain("pm-usp-csss");
    expect(needsInfoSlugs).toContain("pm-yasasvi-college");
    expect(summary.highestSingleSchemeValueInr).toBe(50000);
    expect(summary.topUnlockQuestions.length).toBeGreaterThanOrEqual(1);
    expect(summary.topUnlockQuestions[0].fieldKey).toBe(
      "isNotifiedTopInstitution"
    );
  });

  it("evaluates Rohan (Assam 1st-yr B.Sc.) for Ishan Uday NER + PM-USP CSSS", () => {
    const rohan = DEMO_PERSONAS.find((p) => p.id === "rohan-assam")!;
    const summary = evaluateAllSchemes(rohan.profile);
    const eligibleSlugs = summary.likelyEligible.map((r) => r.scheme.slug);

    expect(eligibleSlugs).toContain("ishan-uday-ner");
    expect(eligibleSlugs).toContain("pm-usp-csss");
    expect(eligibleSlugs).not.toContain("aicte-pragati-girls");
  });

  it("evaluates Kavita (UP Class 11 SC) for Post-Matric SC and excludes UG-only schemes", () => {
    const kavita = DEMO_PERSONAS.find((p) => p.id === "kavita-up")!;
    const summary = evaluateAllSchemes(kavita.profile);
    const eligibleSlugs = summary.likelyEligible.map((r) => r.scheme.slug);

    expect(eligibleSlugs).toEqual(["post-matric-sc"]);
  });

  it("evaluates Ram Prasad (Andhra Pradesh General 1st-yr B.Sc.) for PM-USP CSSS", () => {
    const ramPrasad = DEMO_PERSONAS.find((p) => p.id === "ram-prasad-andhra")!;
    const summary = evaluateAllSchemes(ramPrasad.profile);
    const eligibleSlugs = summary.likelyEligible.map((r) => r.scheme.slug);

    expect(eligibleSlugs).toEqual(["pm-usp-csss"]);
  });

  it("enforces exact income ceiling boundaries deterministically", () => {
    const baseProfile: StudentProfile = {
      ...EMPTY_PROFILE,
      educationStage: "ug_first_year",
      courseStream: "general_ug",
      category: "general",
      gender: "male",
      domicileState: "Karnataka",
      class12Percentile80Plus: "yes",
      isNotifiedTopInstitution: "no",
      hasBenchmarkDisability: "no",
      isOrphanOrCovidOrMartyrWard: "no",
      hasAnotherCentralScholarship: "no",
    };

    const atCap = evaluateAllSchemes({
      ...baseProfile,
      annualFamilyIncome: 450000,
    });
    expect(atCap.likelyEligible.map((s) => s.scheme.slug)).toContain(
      "pm-usp-csss"
    );

    const overCap = evaluateAllSchemes({
      ...baseProfile,
      annualFamilyIncome: 450001,
    });
    expect(overCap.likelyEligible.map((s) => s.scheme.slug)).not.toContain(
      "pm-usp-csss"
    );
  });
});
