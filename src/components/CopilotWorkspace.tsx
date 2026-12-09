"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  HelpCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
  UserRound,
  XCircle,
  BookOpenCheck,
  AlertTriangle,
} from "lucide-react";
import { getBrowserBackend } from "@/lib/amplify/client";
import type { GroundedExplanationResponse } from "@/lib/aws/bedrock";
import { UI_STRINGS } from "@/lib/i18n/translations";
import { evaluateAllSchemes } from "@/lib/schemes/engine";
import { DEMO_PERSONAS } from "@/lib/schemes/personas";
import {
  EMPTY_PROFILE,
  INDIAN_STATES_AND_UTS,
  type CourseStream,
  type EducationStage,
  type GenderOption,
  type SchemeMatchResult,
  type SocialCategory,
  type StudentProfile,
  type SupportedLanguage,
  type TriAnswer,
} from "@/lib/schemes/types";
import { AuthModal, type AuthUserSummary } from "./AuthModal";
import { ParentGuidePanel } from "./ParentGuidePanel";
import { PreflightChecker } from "./PreflightChecker";
import { SiteHeader } from "./SiteHeader";

type ActiveTab = "intake" | "matches" | "preflight" | "parents";

const LOCAL_STORAGE_KEY = "scholarsetu_local_state_v1";

function getOrCreateSessionHash(): string {
  if (typeof window === "undefined") return "ssr-session";
  const existing = window.localStorage.getItem("scholarsetu_session_hash");
  if (existing && existing.length >= 8) return existing;
  const generated = `ss_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
  window.localStorage.setItem("scholarsetu_session_hash", generated);
  return generated;
}

function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

const INCOME_PRESETS = [
  { label: "≤ ₹1.5 Lakh", value: 150000 },
  { label: "₹1.8 Lakh", value: 180000 },
  { label: "₹2.4 Lakh", value: 240000 },
  { label: "₹4.0 Lakh", value: 400000 },
  { label: "₹6.5 Lakh", value: 650000 },
  { label: "₹9.0 Lakh+", value: 900000 },
];

export function CopilotWorkspace() {
  const [profile, setProfile] = useState<StudentProfile>(EMPTY_PROFILE);
  const [activeTab, setActiveTab] = useState<ActiveTab>("intake");
  const [selectedSchemeSlug, setSelectedSchemeSlug] = useState<string>(
    "aicte-pragati-girls"
  );
  const [expandedSchemes, setExpandedSchemes] = useState<
    Record<string, boolean>
  >({});
  const [checklistState, setChecklistState] = useState<Record<string, boolean>>(
    {}
  );
  const [explanations, setExplanations] = useState<
    Record<string, GroundedExplanationResponse>
  >({});
  const [explainingSlug, setExplainingSlug] = useState<string | null>(null);
  const [showNotEligible, setShowNotEligible] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const [syncStatus, setSyncStatus] = useState<"idle" | "saving" | "saved">(
    "idle"
  );
  const [activePersonaId, setActivePersonaId] = useState<string | null>(null);
  const [clearedPersonaNotice, setClearedPersonaNotice] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const sentEventsRef = useRef<Set<string>>(new Set());

  const language = profile.preferredLanguage;
  const strings = UI_STRINGS[language];

  const evaluation = useMemo(() => evaluateAllSchemes(profile), [profile]);

  const activeSchemeMatch: SchemeMatchResult = useMemo(() => {
    const direct = evaluation.results.find(
      (r) => r.scheme.slug === selectedSchemeSlug
    );
    if (direct) return direct;
    return (
      evaluation.likelyEligible[0] ??
      evaluation.needsInfo[0] ??
      evaluation.results[0]
    );
  }, [evaluation, selectedSchemeSlug]);

  const trackImpactEvent = useCallback(
    async (
      eventType:
        | "intake_completed"
        | "matches_viewed"
        | "preflight_passed"
        | "checklist_completed"
        | "parent_guide_generated"
        | "nsp_link_clicked",
      schemeSlug?: string
    ) => {
      const dedupeKey = `${eventType}:${schemeSlug ?? "global"}`;
      if (sentEventsRef.current.has(dedupeKey)) return;
      sentEventsRef.current.add(dedupeKey);

      try {
        await fetch("/api/impact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventType,
            language,
            schemeSlug: schemeSlug ?? null,
            sessionHash: getOrCreateSessionHash(),
          }),
        });
      } catch {
        // Non-blocking anonymous telemetry
      }
    },
    [language]
  );

  // Restore local browser state + check optional Better Auth session on mount
  useEffect(() => {
    let cancelled = false;

    async function hydrateState() {
      try {
        const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
        if (raw && !cancelled) {
          const saved = JSON.parse(raw) as {
            profile?: StudentProfile;
            checklistState?: Record<string, boolean>;
            selectedSchemeSlug?: string;
            activePersonaId?: string | null;
          };
          if (saved.profile) setProfile(saved.profile);
          if (saved.checklistState) setChecklistState(saved.checklistState);
          if (saved.selectedSchemeSlug)
            setSelectedSchemeSlug(saved.selectedSchemeSlug);
          if (typeof saved.activePersonaId === "string")
            setActivePersonaId(saved.activePersonaId);
        }
      } catch {
        // ignore corrupted local storage
      }

      const backend = getBrowserBackend();
      if (!backend || cancelled) return;

      try {
        const { data } = await backend.auth.getSession();
        const sessionUser = data?.session?.user;
        if (!sessionUser || cancelled) return;
        setUser({
          id: sessionUser.id,
          email: sessionUser.email,
          name: sessionUser.name,
        });

        const { data: planRows } = await backend
          .from("student_plans")
          .select(
            "selected_scheme_slug, preferred_language, profile_json, checklist_state"
          )
          .limit(1);

        const existing = Array.isArray(planRows) ? planRows[0] : null;
        if (existing && !cancelled) {
          if (
            existing.profile_json &&
            typeof existing.profile_json === "object"
          ) {
            setProfile((prev) => ({
              ...prev,
              ...(existing.profile_json as Partial<StudentProfile>),
              preferredLanguage:
                (existing.preferred_language as SupportedLanguage) ??
                prev.preferredLanguage,
            }));
          }
          if (
            existing.checklist_state &&
            typeof existing.checklist_state === "object"
          ) {
            setChecklistState(
              existing.checklist_state as Record<string, boolean>
            );
          }
          if (typeof existing.selected_scheme_slug === "string") {
            setSelectedSchemeSlug(existing.selected_scheme_slug);
          }
          setSyncStatus("saved");
        }
      } catch {
        // Silent fallback if backend not running locally
      }
    }

    void hydrateState();
    return () => {
      cancelled = true;
    };
  }, []);

  // Save to localStorage + debounce sync to Amplify Postgres (RLS) when signed in
  useEffect(() => {
    try {
      window.localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({
          profile,
          checklistState,
          selectedSchemeSlug,
          activePersonaId,
        })
      );
    } catch {
      // ignore storage quota errors
    }

    if (!user) return;
    const backend = getBrowserBackend();
    if (!backend) return;

    const timer = setTimeout(async () => {
      setSyncStatus("saving");
      const { error } = await backend.from("student_plans").upsert(
        {
          owner_id: user.id,
          selected_scheme_slug: selectedSchemeSlug,
          preferred_language: profile.preferredLanguage,
          profile_json: profile,
          checklist_state: checklistState,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "owner_id" }
      );
      setSyncStatus(error ? "idle" : "saved");
    }, 600);

    return () => clearTimeout(timer);
  }, [profile, checklistState, selectedSchemeSlug, activePersonaId, user]);

  function updateField<K extends keyof StudentProfile>(
    key: K,
    value: StudentProfile[K]
  ) {
    setActivePersonaId(null);
    setClearedPersonaNotice(null);
    setProfile((prev) => {
      const next = { ...prev, [key]: value };
      // Smart default: Class 11-12 automatically maps to school_11_12 stream
      if (key === "educationStage" && value === "class_11_12") {
        next.courseStream = "school_11_12";
      }
      return next;
    });
  }

  function clearSampleForOwnProfile(sourcePersonaId?: string | null) {
    const persona = DEMO_PERSONAS.find(
      (p) => p.id === (sourcePersonaId ?? activePersonaId)
    );
    setActivePersonaId(null);
    setProfile({
      ...EMPTY_PROFILE,
      preferredLanguage: profile.preferredLanguage,
    });
    setExpandedSchemes({});
    setExplanations({});
    if (persona) {
      setClearedPersonaNotice({ id: persona.id, name: persona.name });
    } else {
      setClearedPersonaNotice(null);
    }
    setActiveTab("intake");
  }

  function restorePersonaInIntake(personaId: string) {
    const persona = DEMO_PERSONAS.find((p) => p.id === personaId);
    if (!persona) return;
    setActivePersonaId(persona.id);
    setClearedPersonaNotice(null);
    setProfile({
      ...persona.profile,
      preferredLanguage: profile.preferredLanguage,
    });
  }

  function applyDemoPersona(personaId: string) {
    const persona = DEMO_PERSONAS.find((p) => p.id === personaId);
    if (!persona) return;
    setActivePersonaId(persona.id);
    setClearedPersonaNotice(null);
    const mergedProfile: StudentProfile = {
      ...persona.profile,
      preferredLanguage: profile.preferredLanguage,
    };
    setProfile(mergedProfile);
    const evalSummary = evaluateAllSchemes(mergedProfile);
    const firstMatch =
      evalSummary.likelyEligible[0] ?? evalSummary.needsInfo[0];
    if (firstMatch) {
      setSelectedSchemeSlug(firstMatch.scheme.slug);
      setExpandedSchemes({
        [firstMatch.scheme.slug]: true,
        ...(evalSummary.needsInfo[0]
          ? { [evalSummary.needsInfo[0].scheme.slug]: true }
          : {}),
      });
    }
    setActiveTab("matches");
    void trackImpactEvent("intake_completed");
    void trackImpactEvent("matches_viewed");
  }

  function handleViewMatches() {
    const firstMatch =
      evaluation.likelyEligible[0] ?? evaluation.needsInfo[0];
    if (firstMatch) {
      setSelectedSchemeSlug(firstMatch.scheme.slug);
      setExpandedSchemes((prev) => ({
        ...prev,
        [firstMatch.scheme.slug]: true,
      }));
    }
    setActiveTab("matches");
    void trackImpactEvent("intake_completed");
    void trackImpactEvent("matches_viewed");
  }

  async function handleExplainWithBedrock(schemeSlug: string) {
    setExplainingSlug(schemeSlug);
    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schemeSlug,
          language,
          profile,
        }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        explanation: GroundedExplanationResponse;
      };
      setExplanations((prev) => ({
        ...prev,
        [schemeSlug]: data.explanation,
      }));
    } finally {
      setExplainingSlug(null);
    }
  }

  function handleSelectSchemeForPlan(schemeSlug: string) {
    setSelectedSchemeSlug(schemeSlug);
    setActiveTab("parents");
  }

  function handleToggleChecklistItem(itemKey: string) {
    setChecklistState((prev) => ({
      ...prev,
      [itemKey]: !prev[itemKey],
    }));
  }

  const profileCompleteness = useMemo(() => {
    let filled = 0;
    if (profile.educationStage) filled += 1;
    if (profile.annualFamilyIncome !== null) filled += 1;
    if (profile.category) filled += 1;
    if (profile.gender) filled += 1;
    if (profile.domicileState) filled += 1;
    if (profile.courseStream) filled += 1;
    return Math.round((filled / 6) * 100);
  }, [profile]);

  function renderSchemeCard(match: SchemeMatchResult) {
    const isExpanded = Boolean(expandedSchemes[match.scheme.slug]);
    const grounded = explanations[match.scheme.slug];
    const isExplaining = explainingSlug === match.scheme.slug;

    const statusPill =
      match.overallStatus === "LIKELY_ELIGIBLE" ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {strings.likelyEligible} ({match.metCount}/{match.totalRules})
        </span>
      ) : match.overallStatus === "NEEDS_INFO" ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950">
          <HelpCircle className="h-3.5 w-3.5" />
          {strings.needsInfo} ({match.metCount}/{match.totalRules} met)
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-900">
          <XCircle className="h-3.5 w-3.5" />
          {strings.notEligible} ({match.notMetCount} blocker
          {match.notMetCount > 1 ? "s" : ""})
        </span>
      );

    return (
      <article
        key={match.scheme.slug}
        className={`rounded-2xl border bg-white p-5 shadow-xs transition ${
          match.overallStatus === "LIKELY_ELIGIBLE"
            ? "border-emerald-300/90"
            : match.overallStatus === "NEEDS_INFO"
              ? "border-amber-300/90"
              : "border-[#e5dfd2]"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {statusPill}
              <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700">
                {match.scheme.ministry}
              </span>
              <span className="text-[11px] text-stone-500">
                Verified {match.scheme.lastVerifiedAt}
              </span>
            </div>
            <h3 className="mt-2 text-lg font-extrabold text-[#17211f]">
              {match.scheme.name}
            </h3>
            <p className="mt-1 text-sm font-semibold text-[#0f5c4d]">
              {match.scheme.annualBenefitLabel}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              {match.scheme.summary}
            </p>
          </div>
        </div>

        {/* First-Gen Insight Strip */}
        <div className="mt-3 rounded-xl bg-[#faf8f3] px-3.5 py-2.5 text-xs text-stone-800">
          <strong className="text-[#0f5c4d]">First-Gen Tip: </strong>
          {match.scheme.firstGenTip}
        </div>

        {/* Action Row */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setExpandedSchemes((prev) => ({
                ...prev,
                [match.scheme.slug]: !prev[match.scheme.slug],
              }))
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-800 hover:bg-stone-50"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-4 w-4" /> Hide Rule-by-Rule Breakdown
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" /> Inspect {match.totalRules}{" "}
                Cited Rules
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleExplainWithBedrock(match.scheme.slug)}
            disabled={isExplaining}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950 hover:bg-amber-100 disabled:opacity-60"
          >
            {isExplaining ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {isExplaining
              ? "Explaining with Bedrock..."
              : "Explain Simply (AWS Bedrock)"}
          </button>

          {match.overallStatus !== "NOT_ELIGIBLE" && (
            <button
              type="button"
              onClick={() => handleSelectSchemeForPlan(match.scheme.slug)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f5c4d] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0a4237]"
            >
              Build Checklist &amp; Parent Guide
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}

          <a
            href={match.scheme.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#0f5c4d] hover:underline"
          >
            {strings.officialSource}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Grounded AI Explanation Box */}
        {grounded && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/50 p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-amber-950">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                Plain-Language Explanation (Grounded in Official Clauses)
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-stone-600">
                {grounded.source === "bedrock-cached"
                  ? `Amazon Bedrock · Cached in Amplify Postgres${grounded.cacheHits ? ` (hit #${grounded.cacheHits})` : ""}`
                  : grounded.source === "bedrock"
                    ? `Amazon Bedrock · ${grounded.modelId}`
                    : "Deterministic Grounded Template"}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#17211f]">
              {grounded.plainLanguageSummary}
            </p>
            <p className="mt-2 font-medium text-amber-950">
              <strong>Still unknown / to verify:</strong>{" "}
              {grounded.whatIsUnknown}
            </p>
          </div>
        )}

        {/* Rule-by-Rule Deterministic Breakdown */}
        {isExpanded && (
          <div className="mt-4 space-y-2.5 border-t border-stone-200 pt-4">
            <h4 className="text-xs font-extrabold tracking-wide text-stone-600 uppercase">
              Deterministic Rule-by-Rule Evaluation (Zero Hallucination)
            </h4>
            {match.ruleEvaluations.map((rule) => (
              <div
                key={rule.ruleId}
                className={`rounded-xl border p-3 text-xs ${
                  rule.status === "MET"
                    ? "border-emerald-200 bg-emerald-50/40"
                    : rule.status === "NEEDS_INFO"
                      ? "border-amber-200 bg-amber-50/50"
                      : "border-rose-200 bg-rose-50/40"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="font-bold text-[#17211f]">{rule.label}</div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      rule.status === "MET"
                        ? "bg-emerald-100 text-emerald-900"
                        : rule.status === "NEEDS_INFO"
                          ? "bg-amber-100 text-amber-950"
                          : "bg-rose-100 text-rose-900"
                    }`}
                  >
                    {rule.status === "MET"
                      ? strings.ruleMet
                      : rule.status === "NEEDS_INFO"
                        ? strings.ruleNeedsInfo
                        : strings.ruleNotMet}
                  </span>
                </div>
                <div className="mt-1.5 grid gap-1 text-stone-700 sm:grid-cols-2">
                  <p>
                    <strong>Your answer:</strong> {rule.studentValueSummary}
                  </p>
                  <p>
                    <strong>Rule requires:</strong> {rule.requiredSummary}
                  </p>
                </div>
                <p className="mt-1 text-stone-700">
                  <strong>Evidence needed:</strong> {rule.evidenceNeeded}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-600">
                  <span>Citation: {rule.clauseRef}</span>
                  <a
                    href={rule.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#0f5c4d] hover:underline"
                  >
                    Verify on official portal
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                {/* Inline quick-answer buttons for tri-state NEEDS_INFO rules */}
                {rule.status === "NEEDS_INFO" &&
                  (rule.fieldKey === "class12Percentile80Plus" ||
                    rule.fieldKey === "isNotifiedTopInstitution" ||
                    rule.fieldKey === "hasBenchmarkDisability" ||
                    rule.fieldKey === "isOrphanOrCovidOrMartyrWard" ||
                    rule.fieldKey === "hasAnotherCentralScholarship") && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-amber-200/80 pt-2">
                      <span className="font-semibold text-amber-950">
                        Answer now to resolve:
                      </span>
                      {(["yes", "no"] as TriAnswer[]).map((ans) => (
                        <button
                          key={ans}
                          type="button"
                          onClick={() => updateField(rule.fieldKey, ans)}
                          className="rounded-lg border border-amber-400 bg-white px-2.5 py-1 text-xs font-bold text-amber-950 hover:bg-amber-100"
                        >
                          {ans === "yes" ? "Yes" : "No"}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}
          </div>
        )}
      </article>
    );
  }

  return (
    <div className="min-h-screen">
      <SiteHeader
        activePath="/"
        language={language}
        onLanguageChange={(lang) => updateField("preferredLanguage", lang)}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        syncStatus={syncStatus}
      />

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
        {language !== "en" && (
          <div className="no-print mb-4 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-950">
            <strong>Bilingual Clarity:</strong> Official NSP scheme names, rule
            citations, and portal terms (<em>OTR</em>, <em>NPCI DBT</em>,{" "}
            <em>INO</em>) stay in English so you can match them verbatim on{" "}
            <strong>scholarships.gov.in</strong>, while your Parent Action Card
            and Bedrock explanations adapt to your chosen language.
          </div>
        )}

        {/* Compact Civic Hero */}
        <section className="no-print rounded-3xl border border-[#e5dfd2] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f5c4d]/10 px-3 py-1 text-xs font-bold text-[#0f5c4d]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {strings.badge}
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#17211f] sm:text-4xl sm:leading-tight">
                {strings.heroTitle}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
                {strings.heroSubtitle}
              </p>
            </div>

            {/* Live Quick Stats */}
            <div className="grid shrink-0 grid-cols-2 gap-3 sm:w-72">
              <div className="rounded-2xl border border-[#e5dfd2] bg-[#faf8f3] p-3.5">
                <p className="text-2xl font-extrabold text-[#0f5c4d]">10</p>
                <p className="text-xs font-semibold text-stone-700">
                  Verified NSP &amp; AICTE Schemes
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5dfd2] bg-[#faf8f3] p-3.5">
                <p className="text-2xl font-extrabold text-amber-700">6</p>
                <p className="text-xs font-semibold text-stone-700">
                  Indian Languages + Polly Voice
                </p>
              </div>
              <div className="col-span-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
                <strong>No login required.</strong> 100% deterministic rule
                citations + optional Amplify Better Auth sync.
              </div>
            </div>
          </div>

          {/* One-Click Demo Personas Bar */}
          <div className="mt-6 border-t border-[#efe9dc] pt-5">
            <p className="text-xs font-extrabold tracking-wide text-stone-600 uppercase">
              {strings.demoHeading}
            </p>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {DEMO_PERSONAS.map((persona) => {
                const isActive = activePersonaId === persona.id;
                return (
                  <button
                    key={persona.id}
                    type="button"
                    onClick={() => applyDemoPersona(persona.id)}
                    className={`group rounded-2xl border p-3.5 text-left transition ${
                      isActive
                        ? "border-[#0f5c4d] bg-[#0f5c4d]/5 ring-2 ring-[#0f5c4d]/20"
                        : "border-[#e5dfd2] bg-[#faf8f3]/70 hover:border-[#0f5c4d]/50 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#17211f]">
                        <UserRound className="h-3.5 w-3.5 text-[#0f5c4d]" />
                        {persona.name}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-[#0f5c4d]" />
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-[#0f5c4d]">
                      {persona.tagline}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-stone-600">
                      {persona.story}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4-Step Mobile-First Workflow Stepper */}
        <div className="no-print mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(
            [
              { id: "intake", label: strings.stepIntake },
              {
                id: "matches",
                label: `${strings.stepMatches} (${evaluation.likelyEligible.length})`,
              },
              { id: "preflight", label: strings.stepPreflight },
              { id: "parents", label: strings.stepParents },
            ] as Array<{ id: ActiveTab; label: string }>
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id === "intake" && activePersonaId) {
                    clearSampleForOwnProfile(activePersonaId);
                    return;
                  }
                  setActiveTab(tab.id);
                  if (tab.id === "matches") {
                    void trackImpactEvent("matches_viewed");
                  }
                }}
                className={`rounded-2xl border px-3 py-3 text-left text-xs font-bold transition sm:text-sm ${
                  active
                    ? "border-[#0f5c4d] bg-[#0f5c4d] text-white shadow-xs"
                    : "border-[#e5dfd2] bg-white text-stone-700 hover:border-[#0f5c4d]/40"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: PLAIN-LANGUAGE INTAKE */}
        {activeTab === "intake" && (
          <section className="mt-6 rounded-3xl border border-[#e5dfd2] bg-white p-5 shadow-xs sm:p-7">
            {clearedPersonaNotice && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-xs text-emerald-950">
                <span>
                  Cleared sample profile (
                  <strong>{clearedPersonaNotice.name}</strong>) so you can enter
                  your own details cleanly.
                </span>
                <button
                  type="button"
                  onClick={() =>
                    restorePersonaInIntake(clearedPersonaNotice.id)
                  }
                  className="font-bold text-[#0f5c4d] underline hover:text-[#0a4237]"
                >
                  Restore sample instead
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-[#17211f]">
                  Tell us about your studies (Plain Language · Zero Jargon)
                </h2>
                <p className="mt-1 text-xs text-stone-600">
                  Leave anything &ldquo;Not sure yet&rdquo; — ScholarSetu will
                  show you exactly which schemes depend on that answer.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#0f5c4d]/10 px-3 py-1 text-xs font-bold text-[#0f5c4d]">
                  Profile {profileCompleteness}% filled
                </span>
                {profileCompleteness > 0 && (
                  <button
                    type="button"
                    onClick={() => clearSampleForOwnProfile(null)}
                    className="rounded-xl border border-stone-300 px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                  >
                    Clear Form
                  </button>
                )}
              </div>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {/* Q1: Education Stage */}
              <div>
                <label className="block text-sm font-bold text-[#17211f]">
                  1. What class or year are you entering?
                </label>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(
                    [
                      { id: "class_11_12", label: "Class 11 or Class 12" },
                      {
                        id: "ug_first_year",
                        label: "1st-Year UG Degree (B.Tech / B.Sc / B.A)",
                      },
                      {
                        id: "diploma_first_year",
                        label: "1st-Year Polytechnic / Tech Diploma",
                      },
                      { id: "other", label: "Other Year / PG" },
                    ] as Array<{ id: EducationStage; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField("educationStage", opt.id)}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                        profile.educationStage === opt.id
                          ? "border-[#0f5c4d] bg-[#0f5c4d] text-white"
                          : "border-stone-300 bg-white text-stone-800 hover:border-[#0f5c4d]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q2: Course Stream */}
              <div>
                <label className="block text-sm font-bold text-[#17211f]">
                  2. What kind of course / institution?
                </label>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(
                    [
                      {
                        id: "technical_aicte",
                        label: "AICTE Technical (B.Tech / Diploma / B.Pharm)",
                      },
                      {
                        id: "general_ug",
                        label: "General UG (B.A / B.Sc / B.Com / BBA)",
                      },
                      {
                        id: "school_11_12",
                        label: "Senior Secondary School (Class 11–12)",
                      },
                      { id: "other", label: "Other / Not Sure" },
                    ] as Array<{ id: CourseStream; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField("courseStream", opt.id)}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                        profile.courseStream === opt.id
                          ? "border-[#0f5c4d] bg-[#0f5c4d] text-white"
                          : "border-stone-300 bg-white text-stone-800 hover:border-[#0f5c4d]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q3: Annual Family Income */}
              <div>
                <label className="block text-sm font-bold text-[#17211f]">
                  3. Total annual family income (from all sources)
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {INCOME_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() =>
                        updateField("annualFamilyIncome", preset.value)
                      }
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                        profile.annualFamilyIncome === preset.value
                          ? "border-[#0f5c4d] bg-[#0f5c4d] text-white"
                          : "border-stone-300 bg-[#faf8f3] text-stone-800 hover:border-[#0f5c4d]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="text-xs font-semibold text-stone-600">
                    Exact ₹/year:
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={5000000}
                    step={10000}
                    value={profile.annualFamilyIncome ?? ""}
                    onChange={(e) => {
                      const raw = e.target.value;
                      updateField(
                        "annualFamilyIncome",
                        raw === "" ? null : Math.max(0, Number(raw))
                      );
                    }}
                    placeholder="e.g., 180000"
                    className="w-44 rounded-xl border border-stone-300 px-3 py-1.5 text-sm font-semibold focus:border-[#0f5c4d] focus:outline-none"
                  />
                </div>
              </div>

              {/* Q4: Category */}
              <div>
                <label className="block text-sm font-bold text-[#17211f]">
                  4. Social Category (as on your certificate)
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(
                    [
                      { id: "general", label: "General" },
                      { id: "ews", label: "EWS" },
                      { id: "obc", label: "OBC" },
                      { id: "ebc_dnt", label: "EBC / DNT" },
                      { id: "sc", label: "SC" },
                      { id: "st", label: "ST" },
                      { id: "minority", label: "Minority" },
                      { id: "unsure", label: "Not sure yet" },
                    ] as Array<{ id: SocialCategory; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField("category", opt.id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        profile.category === opt.id
                          ? "border-[#0f5c4d] bg-[#0f5c4d] text-white"
                          : "border-stone-300 bg-white text-stone-800 hover:border-[#0f5c4d]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q5: Gender */}
              <div>
                <label className="block text-sm font-bold text-[#17211f]">
                  5. Gender (unlocks dedicated schemes like AICTE Pragati)
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(
                    [
                      { id: "female", label: "Female" },
                      { id: "male", label: "Male" },
                      { id: "other", label: "Other" },
                      { id: "prefer_not_to_say", label: "Prefer not to say" },
                    ] as Array<{ id: GenderOption; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField("gender", opt.id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        profile.gender === opt.id
                          ? "border-[#0f5c4d] bg-[#0f5c4d] text-white"
                          : "border-stone-300 bg-white text-stone-800 hover:border-[#0f5c4d]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q6: Domicile State */}
              <div>
                <label className="block text-sm font-bold text-[#17211f]">
                  6. Home / Permanent Domicile State
                </label>
                <p className="text-[11px] text-stone-500">
                  Use your permanent home state (not your college hostel state).
                </p>
                <select
                  value={profile.domicileState ?? ""}
                  onChange={(e) =>
                    updateField("domicileState", e.target.value || null)
                  }
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm font-medium focus:border-[#0f5c4d] focus:outline-none"
                >
                  <option value="">Select your home state / UT...</option>
                  {INDIAN_STATES_AND_UTS.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Tri-State Special Criteria */}
            <div className="mt-6 rounded-2xl border border-[#e5dfd2] bg-[#faf8f3] p-4">
              <h3 className="text-sm font-bold text-[#17211f]">
                7. Four Quick Checks (Select &ldquo;Not Sure&rdquo; if you need
                to verify later)
              </h3>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {(
                  [
                    {
                      key: "class12Percentile80Plus",
                      label:
                        "Scored above 80th percentile in Class 12 Board? (Needed for PM-USP CSSS)",
                    },
                    {
                      key: "isNotifiedTopInstitution",
                      label:
                        "Admitted to a notified Top Class School/College (IIT/NIT/AIIMS/NLU/notified school)?",
                    },
                    {
                      key: "hasBenchmarkDisability",
                      label:
                        "Have a certified benchmark disability (≥ 40%)? (Unlocks AICTE Saksham)",
                    },
                    {
                      key: "isOrphanOrCovidOrMartyrWard",
                      label:
                        "Orphan, COVID-19 bereaved parent(s), or Armed Forces/CAPF martyr ward? (AICTE Swanath)",
                    },
                  ] as Array<{
                    key:
                      | "class12Percentile80Plus"
                      | "isNotifiedTopInstitution"
                      | "hasBenchmarkDisability"
                      | "isOrphanOrCovidOrMartyrWard";
                    label: string;
                  }>
                ).map((item) => (
                  <div
                    key={item.key}
                    className="rounded-xl border border-[#e5dfd2] bg-white p-3"
                  >
                    <p className="text-xs font-semibold text-stone-800">
                      {item.label}
                    </p>
                    <div className="mt-2 flex gap-1.5">
                      {(["yes", "no", "unsure"] as TriAnswer[]).map((ans) => (
                        <button
                          key={ans}
                          type="button"
                          onClick={() => updateField(item.key, ans)}
                          className={`flex-1 rounded-lg border py-1.5 text-xs font-bold transition ${
                            profile[item.key] === ans
                              ? "border-[#0f5c4d] bg-[#0f5c4d] text-white"
                              : "border-stone-200 bg-stone-50 text-stone-700 hover:border-[#0f5c4d]"
                          }`}
                        >
                          {ans === "yes"
                            ? "Yes"
                            : ans === "no"
                              ? "No"
                              : "Not sure"}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-stone-600">
                Live rule preview:{" "}
                <strong className="text-emerald-800">
                  {evaluation.likelyEligible.length} Likely Eligible
                </strong>{" "}
                ·{" "}
                <strong className="text-amber-800">
                  {evaluation.needsInfo.length} Needs 1–2 Answers
                </strong>
              </div>
              <button
                type="button"
                onClick={handleViewMatches}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#0f5c4d] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#0a4237]"
              >
                {strings.startBtn}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {/* TAB 2: EXPLAINED MATCHES */}
        {activeTab === "matches" && (
          <section className="mt-6 space-y-6">
            {activePersonaId && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0f5c4d]/25 bg-[#0f5c4d]/5 px-4 py-3 text-xs text-[#17211f]">
                <span>
                  Exploring sample student:{" "}
                  <strong>
                    {
                      DEMO_PERSONAS.find((p) => p.id === activePersonaId)
                        ?.name
                    }
                  </strong>
                  . Ready to check your own scholarships?
                </span>
                <button
                  type="button"
                  onClick={() => clearSampleForOwnProfile(activePersonaId)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f5c4d] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0a4237]"
                >
                  Clear Sample &amp; Fill My Own Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Summary Strip */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="text-xs font-bold text-emerald-800 uppercase">
                  {strings.likelyEligible}
                </p>
                <p className="mt-1 text-2xl font-extrabold text-emerald-950">
                  {`${evaluation.likelyEligible.length} ${
                    evaluation.likelyEligible.length === 1 ? "scheme" : "schemes"
                  }`}
                </p>
                <p className="mt-0.5 text-xs text-emerald-900">
                  Top single-scheme value:{" "}
                  <strong>
                    {evaluation.highestSingleSchemeValueInr > 0
                      ? `${formatInr(evaluation.highestSingleSchemeValueInr)}/yr`
                      : "Answer profile to check"}
                  </strong>
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                <p className="text-xs font-bold text-amber-900 uppercase">
                  {strings.needsInfo}
                </p>
                <p className="mt-1 text-2xl font-extrabold text-amber-950">
                  {`${evaluation.needsInfo.length} ${
                    evaluation.needsInfo.length === 1 ? "scheme" : "schemes"
                  }`}
                </p>
                <p className="mt-0.5 text-xs text-amber-900">
                  {evaluation.unlockableValueInr > 0
                    ? `Up to ${formatInr(evaluation.unlockableValueInr)}/yr waiting on 1–2 answers`
                    : "All answers resolved!"}
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5dfd2] bg-white p-4">
                <p className="text-xs font-bold text-stone-600 uppercase">
                  Important NSP Rule
                </p>
                <p className="mt-1 text-sm font-bold text-[#17211f]">
                  Pick Your Single Highest-Value Scheme
                </p>
                <p className="mt-0.5 text-xs text-stone-600">
                  Central schemes disallow double-claiming. Compare benefits,
                  then run the Rejection Pre-Check before submitting.
                </p>
              </div>
            </div>

            {/* Inline Quick-Unlock Banner */}
            {evaluation.topUnlockQuestions.length > 0 && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                  <div className="flex-1">
                    <h3 className="text-sm font-extrabold text-amber-950">
                      Answer {evaluation.topUnlockQuestions.length} quick
                      question
                      {evaluation.topUnlockQuestions.length > 1 ? "s" : ""} to
                      clarify{" "}
                      {formatInr(evaluation.unlockableValueInr)}/yr in
                      additional schemes
                    </h3>
                    <div className="mt-2 space-y-2">
                      {evaluation.topUnlockQuestions.slice(0, 2).map((q) => (
                        <div
                          key={q.fieldKey}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 text-xs"
                        >
                          <span className="font-semibold text-stone-800">
                            {q.question}
                          </span>
                          {(q.fieldKey === "class12Percentile80Plus" ||
                            q.fieldKey === "isNotifiedTopInstitution" ||
                            q.fieldKey === "hasBenchmarkDisability" ||
                            q.fieldKey === "isOrphanOrCovidOrMartyrWard" ||
                            q.fieldKey === "hasAnotherCentralScholarship") ? (
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => updateField(q.fieldKey, "yes")}
                                className="rounded-lg bg-[#0f5c4d] px-3 py-1 font-bold text-white"
                              >
                                Yes
                              </button>
                              <button
                                type="button"
                                onClick={() => updateField(q.fieldKey, "no")}
                                className="rounded-lg border border-stone-300 px-3 py-1 font-bold text-stone-700"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setActiveTab("intake")}
                              className="rounded-lg border border-[#0f5c4d] px-2.5 py-1 font-bold text-[#0f5c4d]"
                            >
                              Answer in Profile
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Likely Eligible Section */}
            {evaluation.likelyEligible.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-emerald-950">
                  Likely Eligible Schemes ({evaluation.likelyEligible.length})
                </h2>
                {evaluation.likelyEligible.map(renderSchemeCard)}
              </div>
            )}

            {/* Needs Info Section */}
            {evaluation.needsInfo.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-amber-950">
                  Needs 1–2 Answers ({evaluation.needsInfo.length})
                </h2>
                {evaluation.needsInfo.map(renderSchemeCard)}
              </div>
            )}

            {/* Collapsible Not Eligible Section (transparent rule audit) */}
            {evaluation.notEligible.length > 0 && (
              <div className="rounded-2xl border border-[#e5dfd2] bg-white p-4">
                <button
                  type="button"
                  onClick={() => setShowNotEligible((v) => !v)}
                  className="flex w-full items-center justify-between text-left text-sm font-bold text-stone-700"
                >
                  <span>
                    Not Eligible Right Now ({evaluation.notEligible.length}{" "}
                    schemes — inspect exact blocking rules)
                  </span>
                  {showNotEligible ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {showNotEligible && (
                  <div className="mt-4 space-y-4">
                    {evaluation.notEligible.map(renderSchemeCard)}
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: ZERO-PII REJECTION PRE-FLIGHT */}
        {activeTab === "preflight" && (
          <section className="mt-6">
            <PreflightChecker
              onPreflightPass={() => void trackImpactEvent("preflight_passed")}
            />
          </section>
        )}

        {/* TAB 4: PARENT GUIDE & INTERACTIVE CHECKLIST */}
        {activeTab === "parents" && activeSchemeMatch && (
          <section className="mt-6 space-y-4">
            {/* Scheme selector pill bar if multiple schemes are matched/needs-info */}
            {evaluation.likelyEligible.length + evaluation.needsInfo.length >
              1 && (
              <div className="no-print flex flex-wrap items-center gap-2 rounded-2xl border border-[#e5dfd2] bg-white p-3">
                <span className="text-xs font-bold text-stone-600">
                  Viewing plan for:
                </span>
                {[...evaluation.likelyEligible, ...evaluation.needsInfo].map(
                  (item) => (
                    <button
                      key={item.scheme.slug}
                      type="button"
                      onClick={() => setSelectedSchemeSlug(item.scheme.slug)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        activeSchemeMatch.scheme.slug === item.scheme.slug
                          ? "bg-[#0f5c4d] text-white"
                          : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                      }`}
                    >
                      {item.scheme.shortName}
                    </button>
                  )
                )}
              </div>
            )}

            <ParentGuidePanel
              match={activeSchemeMatch}
              language={language}
              checklistState={checklistState}
              onToggleChecklistItem={handleToggleChecklistItem}
              onChecklist100Percent={() =>
                void trackImpactEvent(
                  "checklist_completed",
                  activeSchemeMatch.scheme.slug
                )
              }
              onParentGuideGenerated={() =>
                void trackImpactEvent(
                  "parent_guide_generated",
                  activeSchemeMatch.scheme.slug
                )
              }
              onNspApplyClick={() =>
                void trackImpactEvent(
                  "nsp_link_clicked",
                  activeSchemeMatch.scheme.slug
                )
              }
              customVoiceScript={
                explanations[activeSchemeMatch.scheme.slug]?.parentVoiceScript
              }
            />
          </section>
        )}

        {/* Transparent Disclaimer & Ledger Links Footer */}
        <footer className="no-print mt-12 rounded-2xl border border-[#e5dfd2] bg-white p-5 text-xs text-stone-600">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-3xl leading-relaxed">
              <strong>Disclaimer:</strong> ScholarSetu is an independent,
              open-source educational co-pilot — not an official government
              website. Final eligibility, cutoffs, and awards are determined
              solely by the official{" "}
              <a
                href="https://scholarships.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#0f5c4d] underline"
              >
                National Scholarship Portal (scholarships.gov.in)
              </a>{" "}
              and respective Ministries. Built on AWS Amplify Gen 3
              (PostgreSQL 17, Better Auth, PostgREST RLS), Amazon Bedrock, and
              Amazon Polly.
            </p>
            <div className="flex gap-3 font-semibold text-[#0f5c4d]">
              <Link href="/schemes" className="inline-flex items-center gap-1 hover:underline">
                <BookOpenCheck className="h-3.5 w-3.5" />
                Inspect All 10 Rule Sets
              </Link>
              <Link href="/impact" className="hover:underline">
                Live Impact &amp; Cost Ledger →
              </Link>
            </div>
          </div>
        </footer>
      </main>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        user={user}
        onAuthChange={setUser}
      />
    </div>
  );
}
