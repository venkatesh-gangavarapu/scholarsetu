"use client";

import Link from "next/link";
import { BookOpenCheck, Cloud, Globe, GraduationCap, BarChart3 } from "lucide-react";
import { LANGUAGE_META, type SupportedLanguage } from "@/lib/schemes/types";
import type { AuthUserSummary } from "./AuthModal";

interface SiteHeaderProps {
  activePath: "/" | "/schemes" | "/impact";
  language?: SupportedLanguage;
  onLanguageChange?: (lang: SupportedLanguage) => void;
  user?: AuthUserSummary | null;
  onOpenAuth?: () => void;
  syncStatus?: "idle" | "saving" | "saved";
}

export function SiteHeader({
  activePath,
  language = "en",
  onLanguageChange,
  user,
  onOpenAuth,
  syncStatus,
}: SiteHeaderProps) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#e5dfd2] bg-[#faf8f3]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f5c4d] text-white shadow-xs">
            <GraduationCap className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-base font-extrabold tracking-tight text-[#17211f]">
              ScholarSetu
            </span>
            <span className="block text-[11px] font-medium text-stone-600">
              First-Gen NSP Co-Pilot
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 text-xs font-semibold sm:text-sm">
          <Link
            href="/"
            className={`rounded-xl px-3 py-1.5 transition ${
              activePath === "/"
                ? "bg-[#0f5c4d] text-white"
                : "text-stone-700 hover:bg-stone-200/60"
            }`}
          >
            Co-Pilot
          </Link>
          <Link
            href="/schemes"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 transition ${
              activePath === "/schemes"
                ? "bg-[#0f5c4d] text-white"
                : "text-stone-700 hover:bg-stone-200/60"
            }`}
          >
            <BookOpenCheck className="h-3.5 w-3.5" />
            Rule Ledger
          </Link>
          <Link
            href="/impact"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 transition ${
              activePath === "/impact"
                ? "bg-[#0f5c4d] text-white"
                : "text-stone-700 hover:bg-stone-200/60"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Impact
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {onLanguageChange && (
            <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#d8d0c0] bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 shadow-2xs">
              <Globe className="h-3.5 w-3.5 text-[#0f5c4d]" />
              <span className="sr-only">Preferred language</span>
              <select
                value={language}
                onChange={(e) =>
                  onLanguageChange(e.target.value as SupportedLanguage)
                }
                className="bg-transparent focus:outline-none"
              >
                {(Object.keys(LANGUAGE_META) as SupportedLanguage[]).map(
                  (code) => (
                    <option key={code} value={code}>
                      {LANGUAGE_META[code].nativeLabel} ({code.toUpperCase()})
                    </option>
                  )
                )}
              </select>
            </label>
          )}

          {onOpenAuth && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0f5c4d]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#0f5c4d] shadow-2xs transition hover:bg-[#0f5c4d]/5"
            >
              <Cloud className="h-3.5 w-3.5" />
              {user
                ? syncStatus === "saving"
                  ? "Syncing..."
                  : `${user.name || "Saved"} · Synced`
                : "Save Plan"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
