import Link from "next/link";
import { ArrowLeft, BookOpenCheck, GraduationCap } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf8f3] px-4">
      <div className="w-full max-w-md rounded-3xl border border-[#e5dfd2] bg-white p-7 text-center shadow-sm">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0f5c4d] text-white">
          <GraduationCap className="h-6 w-6" />
        </span>
        <p className="mt-3 text-xs font-bold tracking-wider text-amber-700 uppercase">
          404 · Page Not Found
        </p>
        <h1 className="mt-1 text-xl font-extrabold text-[#17211f]">
          We couldn&apos;t find that ScholarSetu page
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Start your deterministic NSP scholarship check or inspect all 10
          verified central and AICTE rule sets below.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f5c4d] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0a4237]"
          >
            <ArrowLeft className="h-4 w-4" />
            Open Co-Pilot
          </Link>
          <Link
            href="/schemes"
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-4 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
          >
            <BookOpenCheck className="h-4 w-4" />
            Verified Rule Ledger
          </Link>
        </div>
      </div>
    </div>
  );
}
