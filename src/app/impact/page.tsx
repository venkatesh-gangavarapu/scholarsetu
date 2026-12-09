import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Database,
  DollarSign,
  Headphones,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { getServerBackend } from "@/lib/amplify/client";
import { VERIFIED_SCHEMES } from "@/lib/schemes/catalog";
import { LANGUAGE_META, type SupportedLanguage } from "@/lib/schemes/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Live Impact & Architecture Cost Ledger — ScholarSetu",
  description:
    "Privacy-preserving anonymous impact funnel powered by AWS Amplify Gen 3 PostgreSQL 17 RLS & SECURITY DEFINER RPC, plus live operating cost transparency.",
};

interface ImpactStats {
  source: "amplify-postgres" | "standalone-preview";
  intake_completed: number;
  matches_viewed: number;
  preflight_passed: number;
  checklist_completed: number;
  parent_guide_generated: number;
  nsp_link_clicked: number;
  unique_sessions: number;
  by_language: Record<string, number>;
  cached_explanations: number;
  cache_total_hits: number;
}

async function loadImpactStats(): Promise<ImpactStats> {
  const empty: ImpactStats = {
    source: "standalone-preview",
    intake_completed: 0,
    matches_viewed: 0,
    preflight_passed: 0,
    checklist_completed: 0,
    parent_guide_generated: 0,
    nsp_link_clicked: 0,
    unique_sessions: 0,
    by_language: {},
    cached_explanations: 0,
    cache_total_hits: 0,
  };

  const backend = getServerBackend();
  if (!backend) return empty;

  try {
    const [{ data, error }, cacheRes] = await Promise.all([
      backend.rpc("get_impact_summary"),
      backend.rpc("get_cache_summary"),
    ]);
    if (error || !data) return empty;
    const row = Array.isArray(data) ? data[0] : data;
    const cacheRow = Array.isArray(cacheRes.data)
      ? cacheRes.data[0]
      : cacheRes.data;
    return {
      source: "amplify-postgres",
      intake_completed: Number(row?.intake_completed ?? 0),
      matches_viewed: Number(row?.matches_viewed ?? 0),
      preflight_passed: Number(row?.preflight_passed ?? 0),
      checklist_completed: Number(row?.checklist_completed ?? 0),
      parent_guide_generated: Number(row?.parent_guide_generated ?? 0),
      nsp_link_clicked: Number(row?.nsp_link_clicked ?? 0),
      unique_sessions: Number(row?.unique_sessions ?? 0),
      by_language:
        row?.by_language && typeof row.by_language === "object"
          ? (row.by_language as Record<string, number>)
          : {},
      cached_explanations: Number(cacheRow?.cached_entries ?? 0),
      cache_total_hits: Number(cacheRow?.total_hits ?? 0),
    };
  } catch {
    return empty;
  }
}

export default async function ImpactPage() {
  const stats = await loadImpactStats();
  const completionRate =
    stats.intake_completed > 0
      ? Math.round((stats.checklist_completed / stats.intake_completed) * 100)
      : 0;

  const funnelCards = [
    {
      label: "Intakes Completed",
      value: stats.intake_completed,
      desc: "First-gen students who completed eligibility intake",
    },
    {
      label: "Explained Matches Viewed",
      value: stats.matches_viewed,
      desc: "Rule-by-rule cited matches inspected",
    },
    {
      label: "Zero-PII Pre-Flight Passed",
      value: stats.preflight_passed,
      desc: "Name & income certificate traps verified clean",
    },
    {
      label: "100% Checklists Completed",
      value: stats.checklist_completed,
      desc: "Primary #social-good readiness metric",
    },
    {
      label: "Parent Guides Generated",
      value: stats.parent_guide_generated,
      desc: "Polly voice briefs or WhatsApp family cards created",
    },
    {
      label: "Official NSP Portal Clicks",
      value: stats.nsp_link_clicked,
      desc: "Students routed directly to scholarships.gov.in",
    },
  ];

  return (
    <div className="min-h-screen bg-[#faf8f3]">
      <SiteHeader activePath="/impact" />

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f5c4d]/10 px-3 py-1 text-xs font-bold text-[#0f5c4d]">
              <BarChart3 className="h-3.5 w-3.5" />
              Public #social-good Telemetry · Zero PII Collected
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-[#17211f] sm:text-3xl">
              Live Impact &amp; Cost Transparency Ledger
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm text-stone-600">
              Measuring whether first-generation students move from confusion to
              a <strong>complete, rejection-proof document checklist</strong>.
              Data is aggregated via a PostgreSQL <code>SECURITY DEFINER</code>{" "}
              RPC over an insert-only anonymous event table — no student names,
              emails, or Aadhaar numbers ever touch the database.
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

        {/* Data Source Status */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e5dfd2] bg-white px-4 py-3 text-xs">
          <div className="flex items-center gap-2 font-semibold text-stone-800">
            <Database className="h-4 w-4 text-[#0f5c4d]" />
            <span>
              PostgreSQL 17 Backend Status:{" "}
              <strong
                className={
                  stats.source === "amplify-postgres"
                    ? "text-emerald-700"
                    : "text-amber-700"
                }
              >
                {stats.source === "amplify-postgres"
                  ? "Connected (Live Amplify Gen 3 RPC)"
                  : "Standalone Preview Mode (connects automatically on Amplify deploy)"}
              </strong>
            </span>
          </div>
          <span className="font-semibold text-stone-600">
            Unique Anonymous Sessions: {stats.unique_sessions} · Checklist
            Completion Rate: {completionRate}%
          </span>
        </div>

        {/* Funnel Grid */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {funnelCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-[#e5dfd2] bg-white p-5 shadow-xs"
            >
              <p className="text-xs font-bold tracking-wide text-stone-500 uppercase">
                {card.label}
              </p>
              <p className="mt-2 text-3xl font-extrabold text-[#0f5c4d]">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-stone-600">{card.desc}</p>
            </div>
          ))}
        </div>

        {/* Language Breakdown + Verified Scheme Stats */}
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#e5dfd2] bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#17211f]">
              <ShieldCheck className="h-5 w-5 text-[#0f5c4d]" />
              Language Reach &amp; Scheme Audit Rigor
            </h2>
            <div className="mt-3 space-y-2 text-xs text-stone-700">
              <p>
                <strong>Verified NSP / AICTE Schemes:</strong>{" "}
                {VERIFIED_SCHEMES.length} schemes covering{" "}
                {VERIFIED_SCHEMES.reduce((sum, s) => sum + s.rules.length, 0)}{" "}
                auditable deterministic clauses (all verified{" "}
                {VERIFIED_SCHEMES[0].lastVerifiedAt}).
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(Object.keys(LANGUAGE_META) as SupportedLanguage[]).map(
                  (code) => (
                    <div
                      key={code}
                      className="rounded-xl border border-stone-200 bg-[#faf8f3] p-2.5"
                    >
                      <p className="font-bold text-[#17211f]">
                        {LANGUAGE_META[code].nativeLabel}
                      </p>
                      <p className="text-[11px] text-stone-600">
                        Events: {stats.by_language[code] ?? 0}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>
          </section>

          {/* Transparent AWS Operating Cost Breakdown */}
          <section className="rounded-2xl border border-[#e5dfd2] bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#17211f]">
              <DollarSign className="h-5 w-5 text-amber-600" />
              What ScholarSetu Costs to Run (ap-south-1)
            </h2>
            <p className="mt-1 text-xs text-stone-600">
              Built for long-term sustainability on AWS Amplify Gen 3&apos;s
              free tier and pay-per-use serverless AI:
            </p>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-[#faf8f3] px-3 py-2">
                <span className="flex items-center gap-1.5 font-semibold text-stone-800">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                  AWS Amplify Gen 3 (Next.js SSR + Postgres 17 + Better Auth)
                </span>
                <span className="font-extrabold text-emerald-800">
                  $0.00 / mo
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#faf8f3] px-3 py-2">
                <span className="flex items-center gap-1.5 font-semibold text-stone-800">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                  Amazon Bedrock (Nova Micro · ~1,000 sessions/mo)
                </span>
                <span className="font-extrabold text-stone-800">
                  &lt; $0.05 / mo
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#faf8f3] px-3 py-2">
                <span className="flex items-center gap-1.5 font-semibold text-stone-800">
                  <Headphones className="h-3.5 w-3.5 text-[#0f5c4d]" />
                  Amazon Polly (Kajal Neural · Free Tier / cached briefs)
                </span>
                <span className="font-extrabold text-stone-800">
                  $0.00 – $0.35 / mo
                </span>
              </div>
            </div>
            <p className="mt-3 text-[11px] font-semibold text-[#0f5c4d]">
              Estimated total for 1,000 first-gen student sessions/month: $0.00
              – $0.40 USD. Live Bedrock Postgres cache:{" "}
              <strong>{stats.cached_explanations}</strong> cached explanation
              {stats.cached_explanations === 1 ? "" : "s"} serving{" "}
              <strong>{stats.cache_total_hits}</strong> total hit
              {stats.cache_total_hits === 1 ? "" : "s"}.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
