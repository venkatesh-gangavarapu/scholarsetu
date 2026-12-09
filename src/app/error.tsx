"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf8f3] px-4">
      <div className="w-full max-w-md rounded-3xl border border-[#e5dfd2] bg-white p-7 text-center shadow-sm">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-xl font-extrabold text-[#17211f]">
          Something interrupted ScholarSetu
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Your browser-saved scholarship answers are safe. Try reloading this
          view or returning to the main co-pilot.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f5c4d] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0a4237]"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-xl border border-stone-300 px-4 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
          >
            Go to Co-Pilot
          </Link>
        </div>
      </div>
    </div>
  );
}
