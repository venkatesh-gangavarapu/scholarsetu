"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Headphones,
  Loader2,
  MessageCircle,
  Printer,
  Volume2,
  AlertCircle,
} from "lucide-react";
import {
  buildDeterministicParentVoiceScript,
  buildDeterministicWhatsappCard,
  UI_STRINGS,
} from "@/lib/i18n/translations";
import {
  LANGUAGE_META,
  type SchemeMatchResult,
  type SupportedLanguage,
} from "@/lib/schemes/types";

interface ParentGuidePanelProps {
  match: SchemeMatchResult;
  language: SupportedLanguage;
  checklistState: Record<string, boolean>;
  onToggleChecklistItem: (itemId: string) => void;
  onChecklist100Percent?: () => void;
  onParentGuideGenerated?: () => void;
  onNspApplyClick?: () => void;
  customVoiceScript?: string;
}

export function ParentGuidePanel({
  match,
  language,
  checklistState,
  onToggleChecklistItem,
  onChecklist100Percent,
  onParentGuideGenerated,
  onNspApplyClick,
  customVoiceScript,
}: ParentGuidePanelProps) {
  const strings = UI_STRINGS[language];
  const langMeta = LANGUAGE_META[language];

  const [audioLang, setAudioLang] = useState<"hi" | "en">("hi");
  const [audioState, setAudioState] = useState<{
    key: string;
    url: string;
    voice: string;
    engine: string;
    lang: string;
  } | null>(null);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const reportedCompleteRef = useRef<Set<string>>(new Set());

  const currentAudioKey = `${match.scheme.slug}:${audioLang}`;
  const activeAudio =
    audioState && audioState.key === currentAudioKey ? audioState : null;

  // Revoke object URL on change/unmount
  useEffect(() => {
    const currentUrl = audioState?.url;
    return () => {
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [audioState?.url]);

  const whatsappText = useMemo(
    () => buildDeterministicWhatsappCard(match, language),
    [match, language]
  );

  const voiceScript = useMemo(() => {
    if (
      customVoiceScript &&
      ((language === "hi" && audioLang === "hi") ||
        (language === "en" && audioLang === "en"))
    ) {
      return customVoiceScript;
    }
    return buildDeterministicParentVoiceScript(match, audioLang);
  }, [customVoiceScript, language, audioLang, match]);

  const totalDocs = match.scheme.documents.length;
  const completedDocs = match.scheme.documents.filter(
    (doc) => Boolean(checklistState[`${match.scheme.slug}:${doc.id}`])
  ).length;
  const progressPct =
    totalDocs > 0 ? Math.round((completedDocs / totalDocs) * 100) : 0;

  useEffect(() => {
    if (
      progressPct === 100 &&
      !reportedCompleteRef.current.has(match.scheme.slug)
    ) {
      reportedCompleteRef.current.add(match.scheme.slug);
      onChecklist100Percent?.();
    }
  }, [progressPct, match.scheme.slug, onChecklist100Percent]);

  async function handleGeneratePollyVoice() {
    setLoadingAudio(true);
    setAudioError(null);
    try {
      const res = await fetch("/api/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schemeSlug: match.scheme.slug,
          language: audioLang,
        }),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        setAudioError(
          errData.error ??
            "Polly audio unavailable right now — use the Device Voice fallback below."
        );
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setAudioState({
        key: currentAudioKey,
        url,
        voice: res.headers.get("X-Polly-Voice") ?? "Kajal",
        engine: res.headers.get("X-Polly-Engine") ?? "neural",
        lang:
          res.headers.get("X-Polly-Language") ??
          (audioLang === "hi" ? "hi-IN" : "en-IN"),
      });
      onParentGuideGenerated?.();
    } catch {
      setAudioError(
        "Network error reaching /api/voice — you can still use Device Voice below."
      );
    } finally {
      setLoadingAudio(false);
    }
  }

  function handleDeviceSpeech() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setAudioError("Your browser does not support built-in speech playback.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      langMeta.pollySupported ? voiceScript : whatsappText.replace(/\*/g, "")
    );
    utterance.lang = langMeta.speechLocale;
    utterance.rate = 0.94;
    window.speechSynthesis.speak(utterance);
    onParentGuideGenerated?.();
  }

  async function handleCopyWhatsapp() {
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopied(true);
      onParentGuideGenerated?.();
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard restrictions
    }
  }

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    whatsappText
  )}`;

  return (
    <div className="space-y-6">
      {/* Print-Only Cybercafe / CSC Reference Header */}
      <div className="hidden border-b-2 border-black pb-3 print:block">
        <p className="text-xs font-bold uppercase">
          ScholarSetu — First-Gen Scholarship Application Checklist (Zero-PII)
        </p>
        <h2 className="mt-1 text-lg font-extrabold">{match.scheme.name}</h2>
        <p className="text-xs">
          Ministry: {match.scheme.ministry} · Verified: {match.scheme.lastVerifiedAt} · Official Portal: {match.scheme.applyUrl}
        </p>
      </div>

      {/* Active Scheme Header */}
      <div className="rounded-2xl border border-[#0f5c4d]/25 bg-[#0f5c4d] p-5 text-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-emerald-200 uppercase">
              Active Action Plan · {match.scheme.ministry}
            </p>
            <h3 className="mt-1 text-xl font-extrabold">{match.scheme.name}</h3>
            <p className="mt-1 text-sm text-emerald-100">
              Estimated Benefit: <strong>{match.scheme.annualBenefitLabel}</strong>
            </p>
          </div>
          <a
            href={match.scheme.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onNspApplyClick?.()}
            className="no-print inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-[#17211f] shadow-xs transition hover:bg-amber-300"
          >
            {strings.applyOnNsp}
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* Explain to My Parents Audio + WhatsApp Card */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Spoken Voice Guide */}
        <section className="rounded-2xl border border-[#e5dfd2] bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                <Headphones className="h-3.5 w-3.5" />
                &ldquo;Explain to My Parents&rdquo; Voice Note
              </span>
              <h4 className="mt-2 text-base font-bold text-[#17211f]">
                Spoken Guide for Bank &amp; Tehsil Visits
              </h4>
            </div>
          </div>

          <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
            Many first-generation parents prefer listening rather than reading
            English portal rules. Generate a short spoken voice note via{" "}
            <strong>Amazon Polly (Kajal Neural · ap-south-1)</strong> and
            forward the MP3 on WhatsApp.
          </p>

          {/* Language toggle for Polly */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-stone-700">
              Polly Audio Language:
            </span>
            <button
              type="button"
              onClick={() => setAudioLang("hi")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                audioLang === "hi"
                  ? "bg-[#0f5c4d] text-white"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200"
              }`}
            >
              हिन्दी (Hindi · hi-IN)
            </button>
            <button
              type="button"
              onClick={() => setAudioLang("en")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                audioLang === "en"
                  ? "bg-[#0f5c4d] text-white"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200"
              }`}
            >
              English (India · en-IN)
            </button>
          </div>

          {!langMeta.pollySupported && (
            <p className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900">
              Amazon Polly natively supports Hindi &amp; Indian English voices.
              Your written WhatsApp card on the right is localized in{" "}
              <strong>{langMeta.name}</strong>, and you can also play{" "}
              {langMeta.name} via Device Voice or generate a Hindi/English Polly
              MP3 here.
            </p>
          )}

          <div className="mt-4 rounded-xl bg-[#faf8f3] p-3.5 text-xs leading-relaxed text-stone-800">
            {voiceScript}
          </div>

          <div className="no-print mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleGeneratePollyVoice}
              disabled={loadingAudio}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0f5c4d] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#0a4237] disabled:opacity-60"
            >
              {loadingAudio ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
              {loadingAudio
                ? "Synthesizing with Amazon Polly..."
                : strings.playVoiceBrief}
            </button>

            <button
              type="button"
              onClick={handleDeviceSpeech}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Device Voice ({langMeta.nativeLabel})
            </button>
          </div>

          {audioError && (
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{audioError}</span>
            </p>
          )}

          {activeAudio && (
            <div className="mt-4 space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-emerald-900">
                  Ready · Amazon Polly ({activeAudio.voice} · {activeAudio.engine}{" "}
                  · {activeAudio.lang})
                </span>
                <a
                  href={activeAudio.url}
                  download={`scholarsetu-${match.scheme.slug}-${audioLang}.mp3`}
                  className="inline-flex items-center gap-1 font-semibold text-[#0f5c4d] hover:underline"
                >
                  <Download className="h-3.5 w-3.5" />
                  {strings.downloadMp3}
                </a>
              </div>
              <audio controls src={activeAudio.url} className="w-full" />
            </div>
          )}
        </section>

        {/* WhatsApp & Printable Family Action Card */}
        <section className="rounded-2xl border border-[#e5dfd2] bg-white p-5 shadow-xs">
          <h4 className="text-base font-bold text-[#17211f]">
            {strings.parentCardTitle}
          </h4>
          <p className="mt-1 text-xs text-stone-600">
            {strings.parentCardIntro} ({langMeta.nativeLabel})
          </p>

          <pre className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-stone-200 bg-[#faf8f3] p-3.5 font-sans text-xs leading-relaxed text-stone-800">
            {whatsappText}
          </pre>

          <div className="no-print mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyWhatsapp}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f5c4d] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0a4237]"
            >
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copied ? strings.copiedWhatsapp : strings.copyWhatsapp}
            </button>
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onParentGuideGenerated?.()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4" />
              {strings.shareWhatsapp}
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              <Printer className="h-4 w-4" />
              {strings.printChecklist}
            </button>
          </div>
        </section>
      </div>

      {/* Interactive Document Checklist */}
      <section className="rounded-2xl border border-[#e5dfd2] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-base font-bold text-[#17211f]">
              {strings.checklistTitle}
            </h4>
            <p className="mt-0.5 text-xs text-stone-600">
              {strings.checklistNote}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="h-2.5 w-32 overflow-hidden rounded-full bg-stone-200">
              <div
                className="h-full rounded-full bg-[#0f5c4d] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-xs font-extrabold text-[#0f5c4d]">
              {completedDocs}/{totalDocs} ({progressPct}%)
            </span>
          </div>
        </div>

        {progressPct === 100 && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-950">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
            <span>
              Checklist 100% Ready! You are fully prepared to submit on the
              official National Scholarship Portal and hand your verification
              packet to your Institute Nodal Officer (INO).
            </span>
          </div>
        )}

        <div className="mt-4 space-y-3">
          {match.scheme.documents.map((doc) => {
            const key = `${match.scheme.slug}:${doc.id}`;
            const checked = Boolean(checklistState[key]);
            return (
              <div
                key={doc.id}
                className={`rounded-xl border p-4 transition ${
                  checked
                    ? "border-emerald-300 bg-emerald-50/40"
                    : "border-stone-200 bg-white"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    id={`doc-${key}`}
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleChecklistItem(key)}
                    className="mt-1 h-4 w-4 rounded border-stone-300 accent-[#0f5c4d]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor={`doc-${key}`}
                        className={`cursor-pointer text-sm font-bold ${
                          checked
                            ? "text-emerald-900 line-through"
                            : "text-[#17211f]"
                        }`}
                      >
                        {doc.title}
                      </label>
                      <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                        {doc.issuingAuthority}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-700">
                      <strong>Why needed:</strong> {doc.whyNeeded}
                    </p>
                    <p className="mt-1 rounded-lg bg-rose-50/80 px-2.5 py-1.5 text-xs text-rose-900">
                      <strong>Rejection trap to avoid:</strong> {doc.commonTrap}
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-[#0f5c4d]">
                      <strong>First-gen tip:</strong> {doc.cscOrPortalTip}
                    </p>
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
