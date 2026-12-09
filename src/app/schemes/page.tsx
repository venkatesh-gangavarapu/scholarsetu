import Link from "next/link";
import { ArrowLeft, CheckCircle2, ExternalLink, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { VERIFIED_SCHEMES } from "@/lib/schemes/catalog";

export const metadata = {
  title: "Verified NSP Rule Ledger — ScholarSetu",
  description:
    "Auditable ledger of all 10 verified Indian National Scholarship Portal (NSP) & AICTE schemes, income caps, atomic deterministic rules, and official source links.",
};

export default function SchemesLedgerPage() {
  return (
    <div className="min-h-screen bg-[#faf8f3]">
      <SiteHeader activePath="/schemes" />

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
              <ShieldCheck className="h-3.5 w-3.5" />
              Deterministic Eligibility Source of Truth · Academic Cycle 2026–27
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-[#17211f] sm:text-3xl">
              Verified NSP &amp; AICTE Rule Ledger ({VERIFIED_SCHEMES.length}{" "}
              Schemes)
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm text-stone-600">
              Every eligibility decision in ScholarSetu is computed
              deterministically from these versioned, cited clauses — never
              guessed by an LLM. Click any source link to inspect the official
              portal guidelines.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f5c4d] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0a4237]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Co-Pilot
          </Link>
        </div>

        <div className="mt-6 space-y-5">
          {VERIFIED_SCHEMES.map((scheme, idx) => (
            <article
              key={scheme.slug}
              className="rounded-2xl border border-[#e5dfd2] bg-white p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-lg bg-[#0f5c4d] px-2 py-0.5 font-extrabold text-white">
                      #{idx + 1}
                    </span>
                    <span className="font-bold text-[#0f5c4d]">
                      {scheme.ministry}
                    </span>
                    <span className="text-stone-500">
                      · Last Verified: {scheme.lastVerifiedAt}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-extrabold text-[#17211f]">
                    {scheme.name}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-amber-800">
                    {scheme.annualBenefitLabel}
                  </p>
                </div>
                <a
                  href={scheme.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#0f5c4d]/30 bg-[#0f5c4d]/5 px-3 py-1.5 text-xs font-bold text-[#0f5c4d] hover:bg-[#0f5c4d]/10"
                >
                  Official Portal Guidelines
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-stone-600">
                {scheme.summary}
              </p>

              <div className="mt-4 grid gap-2.5 md:grid-cols-2">
                {scheme.rules.map((rule) => (
                  <div
                    key={rule.id}
                    className="rounded-xl border border-stone-200 bg-[#faf8f3] p-3 text-xs"
                  >
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0f5c4d]" />
                      <div>
                        <p className="font-bold text-[#17211f]">{rule.label}</p>
                        <p className="mt-0.5 text-stone-600">
                          {rule.requiredSummary}
                        </p>
                        <p className="mt-1 text-[11px] text-stone-500">
                          <strong>Evidence:</strong> {rule.evidenceNeeded} ·{" "}
                          <strong>Ref:</strong> {rule.clauseRef}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
