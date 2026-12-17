"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileWarning,
  RotateCcw,
  Shield,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  checkIncomeCertificate,
  checkNameConsistency,
  NSP_SURVIVAL_STEPS,
  type IncomeCertAuthority,
} from "@/lib/preflight/checker";

interface PreflightCheckerProps {
  onPreflightPass?: () => void;
}

export function PreflightChecker({ onPreflightPass }: PreflightCheckerProps) {
  const [aadhaarName, setAadhaarName] = useState("");
  const [marksheetName, setMarksheetName] = useState("");
  const [bankName, setBankName] = useState("");

  const [issueDate, setIssueDate] = useState("");
  const [authority, setAuthority] =
    useState<IncomeCertAuthority>("tehsildar_revenue");

  const [checkedTraps, setCheckedTraps] = useState<Record<string, boolean>>({});
  const [reportedPass, setReportedPass] = useState(false);

  const nameFinding = useMemo(
    () => checkNameConsistency({ aadhaarName, marksheetName, bankName }),
    [aadhaarName, marksheetName, bankName]
  );

  const incomeFinding = useMemo(
    () =>
      checkIncomeCertificate({
        issueDateIso: issueDate,
        authority,
      }),
    [issueDate, authority]
  );

  const trapDoneCount = Object.values(checkedTraps).filter(Boolean).length;

  function triggerPassTelemetryIfReady(
    nextNameStatus: string,
    nextIncomeStatus: string
  ) {
    if (
      !reportedPass &&
      nextNameStatus === "PASS" &&
      nextIncomeStatus === "PASS"
    ) {
      setReportedPass(true);
      onPreflightPass?.();
    }
  }

  function loadMismatchDemo() {
    setAadhaarName("Asha Patil");
    setMarksheetName("Asha Ramesh Patil");
    setBankName("A. R. Patil");
    setIssueDate("2025-05-15");
    setAuthority("sarpanch_councillor");
  }

  function loadCleanDemo() {
    setAadhaarName("Asha Ramesh Patil");
    setMarksheetName("Asha Ramesh Patil");
    setBankName("Asha Ramesh Patil");
    setIssueDate("2026-09-20");
    setAuthority("tehsildar_revenue");
    triggerPassTelemetryIfReady("PASS", "PASS");
  }

  function clearInputs() {
    setAadhaarName("");
    setMarksheetName("");
    setBankName("");
    setIssueDate("");
    setAuthority("tehsildar_revenue");
    setCheckedTraps({});
  }

  const hasAnyInput = Boolean(
    aadhaarName ||
      marksheetName ||
      bankName ||
      issueDate ||
      trapDoneCount > 0 ||
      authority !== "tehsildar_revenue"
  );

  function statusBadge(status: "PASS" | "WARN" | "FAIL" | "INCOMPLETE") {
    switch (status) {
      case "PASS":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" /> Ready
          </span>
        );
      case "WARN":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
            <AlertTriangle className="h-3.5 w-3.5" /> Fix Recommended
          </span>
        );
      case "FAIL":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
            <XCircle className="h-3.5 w-3.5" /> High Rejection Risk
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-600">
            Waiting for input
          </span>
        );
    }
  }

  return (
    <div className="space-y-6">
      {/* Privacy Banner */}
      <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div>
            <h3 className="text-sm font-bold text-emerald-950">
              Zero-PII On-Device Rejection Pre-Flight Check
            </h3>
            <p className="mt-0.5 text-xs text-emerald-900">
              First-gen NSP applications usually fail due to document traps, not
              eligibility. Every check below runs{" "}
              <strong>100% inside your browser</strong> — ScholarSetu never
              transmits or saves your name, Aadhaar, or certificate details.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={loadMismatchDemo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-50"
          >
            <FileWarning className="h-3.5 w-3.5" />
            Demo: Common Traps
          </button>
          <button
            type="button"
            onClick={loadCleanDemo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Demo: Valid Match
          </button>
          <button
            type="button"
            onClick={clearInputs}
            disabled={!hasAnyInput}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Inputs
          </button>
        </div>
      </div>

      {/* Two interactive zero-PII validators */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* 1. Name Consistency Validator */}
        <section className="rounded-2xl border border-[#e5dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-[#17211f]">
                1. Three-Document Name Match Check
              </h4>
              <p className="mt-0.5 text-xs text-stone-600">
                Catches missing middle names &amp; initials that break NSP OTR
                and PFMS bank validation.
              </p>
            </div>
            {statusBadge(nameFinding.status)}
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Exact Name on Aadhaar Card
              </label>
              <input
                type="text"
                value={aadhaarName}
                onChange={(e) => {
                  const val = e.target.value;
                  setAadhaarName(val);
                  const next = checkNameConsistency({
                    aadhaarName: val,
                    marksheetName,
                    bankName,
                  });
                  triggerPassTelemetryIfReady(next.status, incomeFinding.status);
                }}
                placeholder="e.g., Asha Ramesh Patil"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#0f5c4d] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Exact Name on Class 10 Marksheet
              </label>
              <input
                type="text"
                value={marksheetName}
                onChange={(e) => {
                  const val = e.target.value;
                  setMarksheetName(val);
                  const next = checkNameConsistency({
                    aadhaarName,
                    marksheetName: val,
                    bankName,
                  });
                  triggerPassTelemetryIfReady(next.status, incomeFinding.status);
                }}
                placeholder="e.g., Asha Ramesh Patil"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#0f5c4d] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Exact Name on Bank Passbook
              </label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => {
                  const val = e.target.value;
                  setBankName(val);
                  const next = checkNameConsistency({
                    aadhaarName,
                    marksheetName,
                    bankName: val,
                  });
                  triggerPassTelemetryIfReady(next.status, incomeFinding.status);
                }}
                placeholder="e.g., Asha Ramesh Patil"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#0f5c4d] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-[#faf8f3] p-3.5 text-xs">
            <p className="font-bold text-[#17211f]">{nameFinding.headline}</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-stone-700">
              {nameFinding.details.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
            <p className="mt-2 font-semibold text-[#0f5c4d]">
              Next step: {nameFinding.actionStep}
            </p>
          </div>
        </section>

        {/* 2. Income Certificate Validator */}
        <section className="rounded-2xl border border-[#e5dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-[#17211f]">
                2. Income Certificate Freshness &amp; Authority Check
              </h4>
              <p className="mt-0.5 text-xs text-stone-600">
                Verifies validity window and whether your signing authority is
                accepted on NSP.
              </p>
            </div>
            {statusBadge(incomeFinding.status)}
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Certificate Issue Date
              </label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setIssueDate(val);
                  const next = checkIncomeCertificate({
                    issueDateIso: val,
                    authority,
                  });
                  triggerPassTelemetryIfReady(nameFinding.status, next.status);
                }}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#0f5c4d] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Who Signed / Issued Your Income Certificate?
              </label>
              <select
                value={authority}
                onChange={(e) => {
                  const val = e.target.value as IncomeCertAuthority;
                  setAuthority(val);
                  const next = checkIncomeCertificate({
                    issueDateIso: issueDate,
                    authority: val,
                  });
                  triggerPassTelemetryIfReady(nameFinding.status, next.status);
                }}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#0f5c4d] focus:outline-none"
              >
                <option value="tehsildar_revenue">
                  Tehsildar / Naib Tehsildar / Revenue Officer (e-District)
                </option>
                <option value="sdm_collector">
                  SDM / Sub-Divisional Officer / District Collector
                </option>
                <option value="sarpanch_councillor">
                  Sarpanch / Gram Pradhan / Ward Councillor
                </option>
                <option value="notary_affidavit">
                  Notary Affidavit / Self-Declaration Only
                </option>
                <option value="unsure">Not sure — need to inspect stamp</option>
              </select>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-[#faf8f3] p-3.5 text-xs">
            <p className="font-bold text-[#17211f]">{incomeFinding.headline}</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-stone-700">
              {incomeFinding.details.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
            <p className="mt-2 font-semibold text-[#0f5c4d]">
              Next step: {incomeFinding.actionStep}
            </p>
          </div>
        </section>
      </div>

      {/* 3. Universal 5-Step NSP Survival Sequence */}
      <section className="rounded-2xl border border-[#e5dfd2] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-base font-bold text-[#17211f]">
              3. The 5-Step NSP Anti-Rejection Sequence
            </h4>
            <p className="mt-0.5 text-xs text-stone-600">
              Complete these in order — especially Aadhaar biometric unlock
              (Error 904), NPCI DBT seeding, and Institute Nodal Officer (INO)
              verification.
            </p>
          </div>
          <span className="rounded-full bg-[#0f5c4d]/10 px-3 py-1 text-xs font-bold text-[#0f5c4d]">
            {trapDoneCount} / {NSP_SURVIVAL_STEPS.length} Verified
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {NSP_SURVIVAL_STEPS.map((step) => {
            const done = Boolean(checkedTraps[step.id]);
            return (
              <div
                key={step.id}
                className={`rounded-xl border p-4 transition ${
                  done
                    ? "border-emerald-300 bg-emerald-50/40"
                    : "border-stone-200 bg-white"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    id={`trap-${step.id}`}
                    type="checkbox"
                    checked={done}
                    onChange={() =>
                      setCheckedTraps((prev) => ({
                        ...prev,
                        [step.id]: !prev[step.id],
                      }))
                    }
                    className="mt-1 h-4 w-4 rounded border-stone-300 accent-[#0f5c4d]"
                  />
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor={`trap-${step.id}`}
                      className="cursor-pointer text-sm font-bold text-[#17211f]"
                    >
                      Step {step.order}: {step.title}
                    </label>
                    <p className="mt-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-950">
                      {step.trapWarning}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-700">
                      {step.exactAction}
                    </p>
                    <a
                      href={step.officialHelpUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0f5c4d] hover:underline"
                    >
                      Open Official NSP Portal
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
