import { describe, expect, it } from "vitest";
import {
  checkIncomeCertificate,
  checkNameConsistency,
} from "../checker";

describe("Zero-PII Rejection-Trap Pre-Flight Checker", () => {
  it("passes exact name matches ignoring extra spaces and case", () => {
    const result = checkNameConsistency({
      aadhaarName: "Asha Ramesh Patil",
      marksheetName: "  ASHA  RAMESH PATIL ",
      bankName: "asha ramesh patil",
    });
    expect(result.status).toBe("PASS");
  });

  it("warns on middle-name omissions or initials", () => {
    const result = checkNameConsistency({
      aadhaarName: "Asha Patil",
      marksheetName: "Asha Ramesh Patil",
      bankName: "A. R. Patil",
    });
    expect(result.status).toBe("WARN");
    expect(result.details.some((d) => d.includes("Single-letter initials"))).toBe(
      true
    );
  });

  it("fails expired income certificates and non-revenue signing authorities", () => {
    const expired = checkIncomeCertificate({
      issueDateIso: "2024-06-01",
      authority: "tehsildar_revenue",
      referenceDateIso: "2026-12-09",
    });
    expect(expired.status).toBe("FAIL");

    const sarpanch = checkIncomeCertificate({
      issueDateIso: "2026-10-01",
      authority: "sarpanch_councillor",
      referenceDateIso: "2026-12-09",
    });
    expect(sarpanch.status).toBe("FAIL");

    const valid = checkIncomeCertificate({
      issueDateIso: "2026-09-15",
      authority: "tehsildar_revenue",
      referenceDateIso: "2026-12-09",
    });
    expect(valid.status).toBe("PASS");
  });
});
