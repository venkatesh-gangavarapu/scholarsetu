export interface NameMatchInput {
  aadhaarName: string;
  marksheetName: string;
  bankName: string;
}

export interface NameMatchFinding {
  status: "PASS" | "WARN" | "FAIL" | "INCOMPLETE";
  headline: string;
  details: string[];
  actionStep: string;
}

function normalizeWhitespace(input: string): string {
  return input.trim().replace(/\s+/g, " ");
}

function normalizeCanonical(input: string): string {
  return normalizeWhitespace(input).toLowerCase();
}

export function checkNameConsistency(input: NameMatchInput): NameMatchFinding {
  const aadhaar = normalizeWhitespace(input.aadhaarName);
  const marksheet = normalizeWhitespace(input.marksheetName);
  const bank = normalizeWhitespace(input.bankName);

  if (!aadhaar || !marksheet || !bank) {
    return {
      status: "INCOMPLETE",
      headline: "Enter all three names to check for rejection traps",
      details: [
        "This check runs 100% inside your browser — ScholarSetu never sends or saves your name or Aadhaar details.",
      ],
      actionStep:
        "Copy the exact spelling printed on your Aadhaar card, Class 10 marksheet, and bank passbook.",
    };
  }

  const aNorm = normalizeCanonical(aadhaar);
  const mNorm = normalizeCanonical(marksheet);
  const bNorm = normalizeCanonical(bank);

  if (aNorm === mNorm && mNorm === bNorm) {
    return {
      status: "PASS",
      headline: "Exact name match across Aadhaar, Marksheet, and Bank Passbook",
      details: [
        "All three documents share the exact same name sequence and spelling.",
        "This avoids the #1 automated PFMS / OTR demographic mismatch rejection.",
      ],
      actionStep:
        "You are safe to proceed to NSP OTR e-KYC using this exact spelling.",
    };
  }

  const details: string[] = [];
  const hasInitialPattern = (str: string) => /\b[a-zA-Z]\.?(\s|$)/.test(str);

  if (aNorm !== mNorm) {
    details.push(
      `Aadhaar ("${aadhaar}") differs from Class 10 Marksheet ("${marksheet}"). NSP demographic e-KYC compares Aadhaar directly against your board record.`
    );
  }
  if (aNorm !== bNorm) {
    details.push(
      `Aadhaar ("${aadhaar}") differs from Bank Passbook ("${bank}"). PFMS bank validation may stall DBT transfer if the account name mismatches.`
    );
  }
  if (
    hasInitialPattern(aadhaar) ||
    hasInitialPattern(marksheet) ||
    hasInitialPattern(bank)
  ) {
    details.push(
      "Single-letter initials detected (e.g., 'K. Sharma' vs 'Kavita Sharma'). Expand initials consistently on Aadhaar/Bank to match your Class 10 marksheet."
    );
  }

  const aTokens = new Set(aNorm.split(" "));
  const mTokens = new Set(mNorm.split(" "));
  const sharesFirstOrLast =
    Array.from(aTokens).some((t) => mTokens.has(t) && t.length > 2);

  return {
    status: sharesFirstOrLast ? "WARN" : "FAIL",
    headline: sharesFirstOrLast
      ? "Partial name mismatch detected — high risk of NSP / PFMS rejection"
      : "Major name mismatch across documents — fix before OTR submission",
    details,
    actionStep:
      "Treat your Class 10 Marksheet as the master spelling. Update Aadhaar at an Aadhaar Seva Kendra (takes 5–10 days) and request a matching bank passbook name update BEFORE locking your NSP OTR.",
  };
}

export type IncomeCertAuthority =
  | "tehsildar_revenue"
  | "sdm_collector"
  | "sarpanch_councillor"
  | "notary_affidavit"
  | "unsure";

export interface IncomeCertInput {
  issueDateIso: string; // YYYY-MM-DD
  authority: IncomeCertAuthority;
  referenceDateIso?: string;
}

export interface IncomeCertFinding {
  status: "PASS" | "WARN" | "FAIL" | "INCOMPLETE";
  headline: string;
  details: string[];
  actionStep: string;
}

export function checkIncomeCertificate(
  input: IncomeCertInput
): IncomeCertFinding {
  if (!input.issueDateIso) {
    return {
      status: "INCOMPLETE",
      headline: "Select your income certificate issue date",
      details: ["Checks validity window and issuing authority privately on your device."],
      actionStep: "Look at the 'Date of Issue' printed at the bottom or top-right of your certificate.",
    };
  }

  const issued = new Date(input.issueDateIso);
  const now = input.referenceDateIso
    ? new Date(input.referenceDateIso)
    : new Date();

  if (Number.isNaN(issued.getTime())) {
    return {
      status: "FAIL",
      headline: "Invalid issue date",
      details: ["Please enter a valid calendar date."],
      actionStep: "Check the issue date on your income certificate.",
    };
  }

  const ageDays = Math.floor(
    (now.getTime() - issued.getTime()) / (1000 * 60 * 60 * 24)
  );
  const details: string[] = [];
  let status: "PASS" | "WARN" | "FAIL" = "PASS";

  if (ageDays < 0) {
    status = "FAIL";
    details.push("Issue date is in the future — please double-check the date.");
  } else if (ageDays > 365) {
    status = "FAIL";
    details.push(
      `Certificate is ${Math.floor(ageDays / 30)} months old (> 1 year). Most states and NSP schemes require an income certificate issued within the last 12 months (or current financial year).`
    );
  } else if (ageDays > 300) {
    status = "WARN";
    details.push(
      `Certificate is ~${Math.floor(ageDays / 30)} months old and approaching 1-year expiry before verification closes.`
    );
  } else {
    details.push(
      `Issued ${ageDays} days ago — well within the typical 1-year NSP validity window.`
    );
  }

  if (
    input.authority === "sarpanch_councillor" ||
    input.authority === "notary_affidavit"
  ) {
    status = "FAIL";
    details.push(
      "Signed by Sarpanch / Ward Councillor / Notary Affidavit — NSP rejects these! It must be issued by a competent State Revenue Authority (Tehsildar, Naib Tehsildar, Revenue Officer, or SDM)."
    );
  } else if (input.authority === "unsure") {
    if (status === "PASS") status = "WARN";
    details.push(
      "Verify the stamp/digital signature says Tehsildar, Naib Tehsildar, Revenue Officer, or SDM (with a verifiable e-District barcode/ID)."
    );
  } else {
    details.push("Issued by a recognized competent revenue authority.");
  }

  const actionStep =
    status === "PASS"
      ? "Keep the digitally signed PDF ready (under 200 KB) for NSP upload and carry a printout for INO verification."
      : "Apply immediately for a fresh Tehsildar / e-District Income Certificate via your local Common Service Centre (CSC) so it arrives before the portal closes.";

  const headline =
    status === "PASS"
      ? "Income certificate looks NSP-ready"
      : status === "WARN"
        ? "Check income certificate authority / upcoming expiry"
        : "High rejection risk: refresh your income certificate before applying";

  return { status, headline, details, actionStep };
}

export interface NspTrapStep {
  id: string;
  order: number;
  title: string;
  trapWarning: string;
  exactAction: string;
  officialHelpUrl: string;
}

export const NSP_SURVIVAL_STEPS: NspTrapStep[] = [
  {
    id: "otr-biometrics",
    order: 1,
    title: "Generate 14-digit NSP OTR (with Biometrics Unlocked)",
    trapWarning:
      "Trap: If your Aadhaar biometrics are locked in mAadhaar, AadhaarFaceRD fails with Error 904.",
    exactAction:
      "Register on scholarships.gov.in -> OTR, install 'AadhaarFaceRD' + 'NSP OTR' on Android, unlock biometrics temporarily in mAadhaar, scan your face — or complete biometric OTR at any CSC for ₹30.",
    officialHelpUrl: "https://scholarships.gov.in/",
  },
  {
    id: "npci-seeding",
    order: 2,
    title: "Confirm NPCI DBT Bank Seeding (Not Just Aadhaar KYC)",
    trapWarning:
      "Trap: Bank staff often link Aadhaar for KYC only. Without NPCI DBT mapping, PFMS scholarship transfers bounce.",
    exactAction:
      "Visit your bank branch with Aadhaar + passbook and request 'NPCI DBT Mapper Seeding'. Then verify active status using 'Check Bank Account (Aadhaar Linked)' on scholarships.gov.in.",
    officialHelpUrl: "https://scholarships.gov.in/",
  },
  {
    id: "documents-bundle",
    order: 3,
    title: "Gather Digitally Verifiable Certificates (Matching Spelling)",
    trapWarning:
      "Trap: Uploading blurry phone photos, expired income certificates, or mismatched spellings triggers silent defects.",
    exactAction:
      "Prepare Tehsildar Income Certificate, Caste/Domicile Certificate (if applicable), Class 10/12 marksheets, and college fee receipt as clean PDFs (< 200 KB each).",
    officialHelpUrl: "https://scholarships.gov.in/All-Scholarships",
  },
  {
    id: "online-submit",
    order: 4,
    title: "Submit ONE Best-Fit Scheme Application on NSP",
    trapWarning:
      "Trap: Applying to two overlapping central schemes (e.g., CSSS + AICTE Pragati) can cancel both under non-duplication rules.",
    exactAction:
      "Log in with your 14-digit OTR on scholarships.gov.in, double-check your AISHE/UDISE institute code, pick the highest-value eligible scheme, upload documents, and download the Final Submission PDF.",
    officialHelpUrl: "https://scholarships.gov.in/",
  },
  {
    id: "ino-verification",
    order: 5,
    title: "Complete Institute Nodal Officer (INO) Verification",
    trapWarning:
      "Trap: First-gen students think clicking 'Final Submit' finishes the process — unverified forms automatically expire.",
    exactAction:
      "Print your submitted NSP application + fee receipt + certificates and hand them to your college/school's Institute Nodal Officer (INO) at least 5 days before the institute verification deadline. Track 'Verified by INO' status online.",
    officialHelpUrl: "https://scholarships.gov.in/",
  },
];
